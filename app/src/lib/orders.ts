import { createHash, randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import type { PoolClient } from "@neondatabase/serverless";
import { withTransaction } from "./db";

const checkoutInputSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1).max(100),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(10),
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    phone: z.string().trim().regex(/^[+0-9][0-9\s()-]{7,19}$/),
    province: z.string().trim().min(2).max(100),
    city: z.string().trim().min(2).max(100),
    district: z.string().trim().min(2).max(100),
    address: z.string().trim().min(8).max(500),
  }),
});

export type CheckoutInput = z.infer<typeof checkoutInputSchema>;

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code = "checkout_error",
  ) {
    super(message);
    this.name = "CheckoutError";
  }
}

type CheckoutResult = {
  orderNumber: string;
  trackingToken: string;
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  totalPayable: number;
  expiresAt: string;
};

type VariantRow = {
  id: string;
  productId: string;
  productName: string;
};

type InventoryRow = {
  id: string;
  variantId: string;
  onHand: number;
  reservedQty: number;
  unitCost: string;
};

function assertCheckoutInput(input: unknown): CheckoutInput {
  const parsed = checkoutInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new CheckoutError("Periksa kembali data pesanan dan pengiriman.", 400, "invalid_checkout");
  }

  const quantities = new Map<string, number>();
  for (const item of parsed.data.items) {
    const quantity = (quantities.get(item.variantId) ?? 0) + item.quantity;
    if (quantity > 20) {
      throw new CheckoutError("Maksimal 20 produk untuk setiap motif.", 400, "invalid_checkout");
    }
    quantities.set(item.variantId, quantity);
  }

  return {
    ...parsed.data,
    items: [...quantities].map(([variantId, quantity]) => ({ variantId, quantity })),
  };
}

function makeOrderNumber() {
  return `DZY-${randomBytes(6).toString("hex").toUpperCase()}`;
}

function makeTrackingToken() {
  return randomBytes(24).toString("base64url");
}

async function releaseExpiredReservations(client: PoolClient) {
  const expired = await client.query<{
    reservationId: string;
    inventoryId: string;
    quantity: number;
    orderId: string;
  }>(
    `SELECT sr."id" AS "reservationId",
            sr."batchInventoryId" AS "inventoryId",
            sr."qty" AS "quantity",
            oi."orderId"
       FROM "StockReservation" sr
       JOIN "OrderItem" oi ON oi."id" = sr."orderItemId"
       JOIN "Order" o ON o."id" = oi."orderId"
      WHERE sr."status" = 'ACTIVE'
        AND o."paymentStatus" = 'PENDING'
        AND o."expiresAt" <= NOW()
      FOR UPDATE OF sr SKIP LOCKED`,
  );

  const orderIds = new Set<string>();
  for (const reservation of expired.rows) {
    const released = await client.query(
      `UPDATE "BatchInventory"
          SET "reservedQty" = "reservedQty" - $1,
              "version" = "version" + 1
        WHERE "id" = $2 AND "reservedQty" >= $1`,
      [reservation.quantity, reservation.inventoryId],
    );
    if (released.rowCount !== 1) {
      throw new Error("RESERVATION_INVARIANT_VIOLATION");
    }
    await client.query(
      `UPDATE "StockReservation" SET "status" = 'RELEASED' WHERE "id" = $1`,
      [reservation.reservationId],
    );
    await client.query(
      `UPDATE "OrderItemAllocation"
          SET "status" = 'RELEASED'
        WHERE "orderItemId" IN (
          SELECT "id" FROM "OrderItem" WHERE "orderId" = $1
        )
          AND "batchInventoryId" = $2 AND "status" = 'ACTIVE'`,
      [reservation.orderId, reservation.inventoryId],
    );
    orderIds.add(reservation.orderId);
  }

  if (orderIds.size > 0) {
    await client.query(
      `UPDATE "Order"
          SET "paymentStatus" = 'EXPIRED', "updatedAt" = NOW()
        WHERE "id" = ANY($1::text[]) AND "paymentStatus" = 'PENDING'`,
      [[...orderIds]],
    );
  }
}

async function applyRateLimit(client: PoolClient, identifier: string) {
  const result = await client.query<{ count: number }>(
    `INSERT INTO "RateLimit" ("id", "scope", "identifier", "count", "windowStart", "updatedAt")
     VALUES ($1, 'website-checkout', $2, 1, NOW(), NOW())
     ON CONFLICT ("scope", "identifier") DO UPDATE
       SET "count" = CASE
             WHEN "RateLimit"."windowStart" <= NOW() - INTERVAL '15 minutes' THEN 1
             ELSE "RateLimit"."count" + 1
           END,
           "windowStart" = CASE
             WHEN "RateLimit"."windowStart" <= NOW() - INTERVAL '15 minutes' THEN NOW()
             ELSE "RateLimit"."windowStart"
           END,
           "updatedAt" = NOW()
     RETURNING "count"`,
    [randomBytes(16).toString("hex"), identifier],
  );

  if (result.rows[0]?.count > 8) {
    throw new CheckoutError("Terlalu banyak percobaan. Silakan coba lagi nanti.", 429, "rate_limited");
  }
}

async function reserveUniqueCode(client: PoolClient) {
  await client.query("SELECT pg_advisory_xact_lock($1)", [928374]);
  const used = await client.query<{ uniqueCode: number }>(
    `SELECT DISTINCT "uniqueCode"
       FROM "Order"
      WHERE "createdAt" >= NOW() - INTERVAL '24 hours'`,
  );
  const unavailable = new Set(used.rows.map((row) => row.uniqueCode));
  const available = Array.from({ length: 999 }, (_, index) => index + 1).filter(
    (code) => !unavailable.has(code),
  );

  if (available.length === 0) {
    throw new CheckoutError("Kode pembayaran sedang penuh. Coba kembali beberapa saat lagi.", 503, "retry_later");
  }

  return available[randomInt(available.length)];
}

async function reserveInventory(
  client: PoolClient,
  orderItemId: string,
  variantId: string,
  quantity: number,
  expiresAt: Date,
) {
  const inventories = await client.query<InventoryRow>(
    `SELECT bi."id", bi."variantId", bi."onHand", bi."reservedQty", bi."unitCost"
       FROM "BatchInventory" bi
       JOIN "Batch" b ON b."id" = bi."batchId"
      WHERE bi."variantId" = $1
        AND b."status" = 'ACTIVE'
        AND bi."onHand" > bi."reservedQty"
      ORDER BY b."startDate" ASC, bi."createdAt" ASC
      FOR UPDATE OF bi`,
    [variantId],
  );
  const available = inventories.rows.reduce(
    (sum, inventory) => sum + inventory.onHand - inventory.reservedQty,
    0,
  );

  if (available < quantity) {
    throw new CheckoutError("Stok motif ini tidak mencukupi. Perbarui keranjang Anda.", 409, "stock_unavailable");
  }

  let remaining = quantity;
  let totalCost = 0;
  const allocations: Array<{ inventory: InventoryRow; quantity: number }> = [];

  for (const inventory of inventories.rows) {
    if (remaining === 0) break;
    const reservedQuantity = Math.min(
      remaining,
      inventory.onHand - inventory.reservedQty,
    );
    if (reservedQuantity < 1) continue;

    const update = await client.query(
      `UPDATE "BatchInventory"
          SET "reservedQty" = "reservedQty" + $1,
              "version" = "version" + 1
        WHERE "id" = $2
          AND "onHand" - "reservedQty" >= $1`,
      [reservedQuantity, inventory.id],
    );
    if (update.rowCount !== 1) {
      throw new CheckoutError("Stok baru saja berubah. Silakan coba kembali.", 409, "stock_unavailable");
    }

    await client.query(
      `INSERT INTO "StockReservation" ("id", "batchInventoryId", "orderItemId", "qty", "status", "expiresAt")
       VALUES ($1, $2, $3, $4, 'ACTIVE', $5)`,
      [randomBytes(16).toString("hex"), inventory.id, orderItemId, reservedQuantity, expiresAt],
    );
    await client.query(
      `INSERT INTO "OrderItemAllocation"
        ("id", "orderItemId", "batchInventoryId", "qty", "unitCostSnapshot", "unitPriceSnapshot", "status")
       VALUES ($1, $2, $3, $4, $5, 0, 'ACTIVE')`,
      [
        randomBytes(16).toString("hex"),
        orderItemId,
        inventory.id,
        reservedQuantity,
        inventory.unitCost,
      ],
    );
    totalCost += Number(inventory.unitCost) * reservedQuantity;
    allocations.push({ inventory, quantity: reservedQuantity });
    remaining -= reservedQuantity;
  }

  return {
    unitCostSnapshot: Math.round(totalCost / quantity),
    allocations,
  };
}

export async function createOrder(input: unknown, clientAddress: string, idempotencyKey: string) {
  const checkout = assertCheckoutInput(input);
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(idempotencyKey)) {
    throw new CheckoutError("Kunci permintaan tidak valid. Muat ulang halaman checkout.", 400, "invalid_checkout");
  }

  const clientHash = createHash("sha256").update(clientAddress).digest("hex");

  return withTransaction(async (client) => {
    const idempotency = await client.query<{ response: CheckoutResult | null }>(
      `INSERT INTO "IdempotencyKey" ("id", "scope", "key")
       VALUES ($1, 'website-checkout', $2)
       ON CONFLICT ("scope", "key") DO NOTHING`,
      [randomBytes(16).toString("hex"), idempotencyKey],
    );
    const existing = await client.query<{ response: CheckoutResult | null }>(
      `SELECT "response" FROM "IdempotencyKey"
        WHERE "scope" = 'website-checkout' AND "key" = $1
        FOR UPDATE`,
      [idempotencyKey],
    );
    if (idempotency.rowCount === 0 && existing.rows[0]?.response) {
      return existing.rows[0].response;
    }

    await applyRateLimit(client, clientHash);
    await releaseExpiredReservations(client);

    const variants = await client.query<VariantRow>(
      `SELECT v."id", v."productId", p."name" AS "productName"
         FROM "ProductVariant" v
         JOIN "Product" p ON p."id" = v."productId"
        WHERE v."id" = ANY($1::text[])
          AND v."isActive" = TRUE
          AND p."isActive" = TRUE`,
      [checkout.items.map((item) => item.variantId)],
    );
    if (variants.rows.length !== checkout.items.length) {
      throw new CheckoutError("Salah satu produk sudah tidak tersedia.", 409, "product_unavailable");
    }

    const productIds = [...new Set(variants.rows.map((variant) => variant.productId))];
    if (productIds.length !== 1) {
      throw new CheckoutError("Produk di keranjang tidak dapat digabungkan.", 400, "invalid_checkout");
    }
    const totalQuantity = checkout.items.reduce((sum, item) => sum + item.quantity, 0);
    const tier = await client.query<{ price: string }>(
      `SELECT "price"
         FROM "PricingTier"
        WHERE "productId" = $1 AND "minQty" <= $2
        ORDER BY "minQty" DESC
        LIMIT 1`,
      [productIds[0], totalQuantity],
    );
    if (!tier.rows[0]) {
      throw new CheckoutError("Harga produk belum dikonfigurasi.", 503, "pricing_unavailable");
    }

    const unitPrice = Number(tier.rows[0].price);
    const subtotal = unitPrice * totalQuantity;
    const shippingCost = 18000;
    const uniqueCode = await reserveUniqueCode(client);
    const totalPayable = subtotal + shippingCost + uniqueCode;
    const expiresAt = new Date(Date.now() + 6 * 60 * 60 * 1000);
    const orderNumber = makeOrderNumber();
    const trackingToken = makeTrackingToken();
    const orderId = randomBytes(16).toString("hex");

    await client.query(
      `INSERT INTO "Order"
        ("id", "orderNumber", "trackingToken", "channel", "paymentStatus", "fulfillmentStatus",
         "customerName", "customerPhone", "subtotal", "discount", "uniqueCode", "uniqueCodeAmount",
         "totalPayable", "expiresAt", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'WEBSITE', 'PENDING', 'UNFULFILLED',
               $4, $5, $6, $7, $8, $8, $9, $10, NOW(), NOW())`,
      [
        orderId,
        orderNumber,
        trackingToken,
        checkout.customer.name,
        checkout.customer.phone,
        subtotal,
        189000 * totalQuantity - subtotal,
        uniqueCode,
        totalPayable,
        expiresAt,
      ],
    );

    const variantMap = new Map(variants.rows.map((variant) => [variant.id, variant]));
    for (const item of checkout.items) {
      const variant = variantMap.get(item.variantId);
      if (!variant) {
        throw new CheckoutError("Salah satu produk sudah tidak tersedia.", 409, "product_unavailable");
      }

      const orderItemId = randomBytes(16).toString("hex");
      await client.query(
        `INSERT INTO "OrderItem"
          ("id", "orderId", "variantId", "qty", "unitPriceSnapshot", "unitCostSnapshot", "discountSnapshot")
         VALUES ($1, $2, $3, $4, $5, 0, 0)`,
        [orderItemId, orderId, item.variantId, item.quantity, unitPrice],
      );
      const costSnapshot = await reserveInventory(
        client,
        orderItemId,
        item.variantId,
        item.quantity,
        expiresAt,
      );
      await client.query(
        `UPDATE "OrderItem" SET "unitCostSnapshot" = $1 WHERE "id" = $2`,
        [costSnapshot.unitCostSnapshot, orderItemId],
      );
      for (const allocation of costSnapshot.allocations) {
        await client.query(
          `UPDATE "OrderItemAllocation"
              SET "unitPriceSnapshot" = $1
            WHERE "orderItemId" = $2 AND "batchInventoryId" = $3`,
          [unitPrice, orderItemId, allocation.inventory.id],
        );
      }
    }

    await client.query(
      `INSERT INTO "PaymentRecord"
        ("id", "orderId", "method", "expectedAmount", "receivedAmount", "paymentReference")
       VALUES ($1, $2, 'QRIS', $3, 0, $4)`,
      [randomBytes(16).toString("hex"), orderId, totalPayable, orderNumber],
    );
    await client.query(
      `INSERT INTO "Shipment"
        ("id", "orderId", "recipientName", "phone", "province", "city", "district",
         "address", "shippingCost")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        randomBytes(16).toString("hex"),
        orderId,
        checkout.customer.name,
        checkout.customer.phone,
        checkout.customer.province,
        checkout.customer.city,
        checkout.customer.district,
        checkout.customer.address,
        shippingCost,
      ],
    );

    const response: CheckoutResult = {
      orderNumber,
      trackingToken,
      subtotal,
      shippingCost,
      uniqueCode,
      totalPayable,
      expiresAt: expiresAt.toISOString(),
    };
    await client.query(
      `UPDATE "IdempotencyKey"
          SET "response" = $1::jsonb
        WHERE "scope" = 'website-checkout' AND "key" = $2`,
      [JSON.stringify(response), idempotencyKey],
    );

    return response;
  });
}

export async function trackOrder(orderNumber: string, trackingToken: string) {
  return withTransaction(async (client) => {
    const order = await client.query<{
      orderNumber: string;
      paymentStatus: string;
      fulfillmentStatus: string;
      totalPayable: string;
      expiresAt: Date;
      createdAt: Date;
      shippingStatus: string;
      trackingNumber: string | null;
    }>(
      `SELECT o."orderNumber", o."paymentStatus", o."fulfillmentStatus",
              o."totalPayable", o."expiresAt", o."createdAt",
              s."status" AS "shippingStatus", s."trackingNumber"
         FROM "Order" o
         LEFT JOIN "Shipment" s ON s."orderId" = o."id"
        WHERE o."orderNumber" = $1 AND o."trackingToken" = $2`,
      [orderNumber, trackingToken],
    );
    if (!order.rows[0]) {
      throw new CheckoutError("Pesanan tidak ditemukan.", 404);
    }

    const lines = await client.query<{
      name: string;
      motif: string;
      quantity: number;
    }>(
      `SELECT p."name", v."motif", oi."qty" AS "quantity"
         FROM "OrderItem" oi
         JOIN "ProductVariant" v ON v."id" = oi."variantId"
         JOIN "Product" p ON p."id" = v."productId"
         JOIN "Order" o ON o."id" = oi."orderId"
        WHERE o."orderNumber" = $1 AND o."trackingToken" = $2
        ORDER BY p."name", v."motif"`,
      [orderNumber, trackingToken],
    );

    return {
      ...order.rows[0],
      totalPayable: Number(order.rows[0].totalPayable),
      items: lines.rows,
    };
  });
}
