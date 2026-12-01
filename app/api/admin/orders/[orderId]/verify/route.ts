import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { withTransaction } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const verificationSchema = z.object({
  receivedAmount: z.number().int().min(1).max(1000000000),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const identity = await getAdminSession();
  if (!identity) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = verificationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Masukkan jumlah pembayaran yang benar." }, { status: 400 });
  }

  try {
    const { orderId } = await params;
    const result = await withTransaction(async (client) => {
      const orderResult = await client.query<{
        id: string;
        orderNumber: string;
        paymentStatus: string;
        expiresAt: Date;
        subtotal: string;
        discount: string;
        totalPayable: string;
      }>(
        `SELECT "id", "orderNumber", "paymentStatus", "expiresAt",
                "subtotal", "discount", "totalPayable"
           FROM "Order" WHERE "id" = $1 FOR UPDATE`,
        [orderId],
      );
      const order = orderResult.rows[0];
      if (!order) return { error: "not_found" as const };
      if (order.paymentStatus !== "PENDING") return { error: "not_pending" as const };

      const payment = await client.query<{ id: string; expectedAmount: string }>(
        `SELECT "id", "expectedAmount" FROM "PaymentRecord" WHERE "orderId" = $1 FOR UPDATE`,
        [order.id],
      );
      if (!payment.rows[0]) return { error: "payment_missing" as const };
      const expected = Number(payment.rows[0]?.expectedAmount);

      if (new Date(order.expiresAt).getTime() <= Date.now()) {
        const reservations = await client.query<{
          id: string;
          batchInventoryId: string;
          qty: number;
        }>(
          `SELECT sr."id", sr."batchInventoryId", sr."qty"
             FROM "StockReservation" sr
             JOIN "OrderItem" oi ON oi."id" = sr."orderItemId"
            WHERE oi."orderId" = $1 AND sr."status" = 'ACTIVE'
            FOR UPDATE OF sr`,
          [order.id],
        );
        for (const reservation of reservations.rows) {
          const released = await client.query(
            `UPDATE "BatchInventory"
                SET "reservedQty" = "reservedQty" - $1,
                    "version" = "version" + 1
              WHERE "id" = $2 AND "reservedQty" >= $1`,
            [reservation.qty, reservation.batchInventoryId],
          );
          if (released.rowCount !== 1) {
            throw new Error("RESERVATION_INVARIANT_VIOLATION");
          }
          await client.query(
            `UPDATE "StockReservation" SET "status" = 'RELEASED' WHERE "id" = $1`,
            [reservation.id],
          );
          await client.query(
            `UPDATE "OrderItemAllocation"
                SET "status" = 'RELEASED'
              WHERE "orderItemId" IN (
                SELECT "id" FROM "OrderItem" WHERE "orderId" = $1
              )
                AND "batchInventoryId" = $2 AND "status" = 'ACTIVE'`,
            [order.id, reservation.batchInventoryId],
          );
        }
        await client.query(
          `UPDATE "Order" SET "paymentStatus" = 'EXPIRED', "updatedAt" = NOW() WHERE "id" = $1`,
          [order.id],
        );
        await client.query(
          `INSERT INTO "AuditLog" ("id", "actorId", "action", "entityType", "entityId", "source")
           VALUES ($1, $2, 'PAYMENT_REJECTED_EXPIRED', 'Order', $3, 'WEB')`,
          [randomUUID(), identity.id, order.id],
        );
        return { error: "expired" as const };
      }

      const amountMatches = parsed.data.receivedAmount === expected;
      if (!amountMatches) {
        await client.query(
          `UPDATE "PaymentRecord"
              SET "receivedAmount" = $1,
                  "verificationStatus" = 'AMOUNT_MISMATCH',
                  "verifiedAt" = NOW(),
                  "verifiedBy" = $2,
                  "proofNote" = $3
            WHERE "id" = $4`,
          [
            parsed.data.receivedAmount,
            identity.id,
            parsed.data.notes ?? null,
            payment.rows[0].id,
          ],
        );
        await client.query(
          `INSERT INTO "AuditLog" ("id", "actorId", "action", "entityType", "entityId", "after", "source")
           VALUES ($1, $2, 'PAYMENT_AMOUNT_MISMATCH', 'Order', $3, $4::jsonb, 'WEB')`,
          [
            randomUUID(),
            identity.id,
            order.id,
            JSON.stringify({ receivedAmount: parsed.data.receivedAmount, expectedAmount: expected }),
          ],
        );
        return { error: "amount_mismatch" as const, expectedAmount: expected };
      }

      const reservations = await client.query<{
        id: string;
        orderItemId: string;
        batchInventoryId: string;
        qty: number;
      }>(
        `SELECT sr."id", sr."orderItemId", sr."batchInventoryId", sr."qty"
           FROM "StockReservation" sr
           JOIN "OrderItem" oi ON oi."id" = sr."orderItemId"
          WHERE oi."orderId" = $1 AND sr."status" = 'ACTIVE'
          FOR UPDATE OF sr`,
        [order.id],
      );
      if (reservations.rows.length === 0) return { error: "reservation_missing" as const };

      await client.query(
        `UPDATE "PaymentRecord"
            SET "receivedAmount" = $1,
                "verificationStatus" = 'MATCHED',
                "verifiedAt" = NOW(),
                "verifiedBy" = $2,
                "proofNote" = $3
          WHERE "id" = $4`,
        [
          parsed.data.receivedAmount,
          identity.id,
          parsed.data.notes ?? null,
          payment.rows[0].id,
        ],
      );

      for (const reservation of reservations.rows) {
        const consumed = await client.query(
          `UPDATE "BatchInventory"
              SET "onHand" = "onHand" - $1,
                  "reservedQty" = "reservedQty" - $1,
                  "version" = "version" + 1
            WHERE "id" = $2 AND "onHand" >= $1 AND "reservedQty" >= $1`,
          [reservation.qty, reservation.batchInventoryId],
        );
        if (consumed.rowCount !== 1) {
          throw new Error("INVENTORY_CONSUMPTION_CONFLICT");
        }
        await client.query(
          `UPDATE "StockReservation" SET "status" = 'CONSUMED' WHERE "id" = $1`,
          [reservation.id],
        );
        await client.query(
          `UPDATE "OrderItemAllocation"
              SET "status" = 'CONSUMED'
            WHERE "orderItemId" = $1 AND "batchInventoryId" = $2 AND "status" = 'ACTIVE'`,
          [reservation.orderItemId, reservation.batchInventoryId],
        );
        await client.query(
          `INSERT INTO "StockMovement"
            ("id", "batchInventoryId", "type", "qty", "reason", "referenceType", "referenceId", "actorId")
           VALUES ($1, $2, 'SALE', $3, 'QRIS payment verified', 'ORDER', $4, $5)`,
          [randomUUID(), reservation.batchInventoryId, -reservation.qty, order.id, identity.id],
        );
      }

      await client.query(
        `UPDATE "Order"
            SET "paymentStatus" = 'PAID',
                "fulfillmentStatus" = 'PROCESSING',
                "paidAt" = NOW(),
                "updatedAt" = NOW()
          WHERE "id" = $1`,
        [order.id],
      );
      await client.query(
        `UPDATE "Shipment" SET "status" = 'READY' WHERE "orderId" = $1`,
        [order.id],
      );
      await client.query(
        `INSERT INTO "CashTransaction"
          ("id", "type", "category", "amount", "transactionDate", "paymentMethod",
           "referenceType", "referenceId", "orderId", "description", "createdBy")
         VALUES ($1, 'INCOME', 'ORDER_PAYMENT', $2, NOW(), 'QRIS', 'ORDER', $3, $3, $4, $5)`,
        [
          randomUUID(),
          order.totalPayable,
          order.id,
          `Payment for ${order.orderNumber}`,
          identity.id,
        ],
      );
      await client.query(
        `INSERT INTO "AuditLog" ("id", "actorId", "action", "entityType", "entityId", "after", "source")
         VALUES ($1, $2, 'PAYMENT_VERIFIED', 'Order', $3, $4::jsonb, 'WEB')`,
        [
          randomUUID(),
          identity.id,
          order.id,
          JSON.stringify({ receivedAmount: parsed.data.receivedAmount }),
        ],
      );

      return { verified: true as const };
    });

    if ("error" in result) {
      const status = result.error === "not_found" ? 404 : 409;
      return Response.json(
        {
          code: result.error,
          expectedAmount: "expectedAmount" in result ? result.expectedAmount : undefined,
        },
        { status },
      );
    }
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Manual payment verification failed");
    return Response.json({ error: "Pembayaran belum dapat diverifikasi." }, { status: 500 });
  }
}
