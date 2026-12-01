import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { withTransaction } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const inventorySchema = z.object({
  variantId: z.string().min(1).max(100),
  quantity: z.number().int().min(1).max(50000),
  unitCost: z.number().int().min(1).max(10000000),
  batchName: z.string().trim().min(2).max(100),
  batchCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9-]{2,31}$/),
});

export async function POST(request: Request) {
  const identity = await getAdminSession();
  if (!identity) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = inventorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Periksa kembali data stok dan batch." }, { status: 400 });
  }

  try {
    const result = await withTransaction(async (client) => {
      const variant = await client.query<{ id: string }>(
        `SELECT v."id"
           FROM "ProductVariant" v
           JOIN "Product" p ON p."id" = v."productId"
          WHERE v."id" = $1 AND v."isActive" = TRUE AND p."isActive" = TRUE`,
        [parsed.data.variantId],
      );
      if (!variant.rows[0]) {
        throw new Error("VARIANT_NOT_FOUND");
      }

      const batchId = randomUUID();
      const inventoryId = randomUUID();
      await client.query(
        `INSERT INTO "Batch" ("id", "name", "code", "startDate", "status", "source")
         VALUES ($1, $2, $3, NOW(), 'ACTIVE', 'MANUAL_OPENING')`,
        [batchId, parsed.data.batchName, parsed.data.batchCode],
      );
      await client.query(
        `INSERT INTO "BatchInventory"
          ("id", "batchId", "variantId", "onHand", "reservedQty", "initialQty", "unitCost", "version")
         VALUES ($1, $2, $3, $4, 0, $4, $5, 0)`,
        [
          inventoryId,
          batchId,
          parsed.data.variantId,
          parsed.data.quantity,
          parsed.data.unitCost,
        ],
      );
      await client.query(
        `INSERT INTO "StockMovement"
          ("id", "batchInventoryId", "type", "qty", "reason", "referenceType", "referenceId", "actorId")
         VALUES ($1, $2, 'PURCHASE_IN', $3, 'Initial stock receipt', 'OPENING_STOCK', $4, $5)`,
        [randomUUID(), inventoryId, parsed.data.quantity, batchId, identity.id],
      );
      await client.query(
        `INSERT INTO "AuditLog" ("id", "actorId", "action", "entityType", "entityId", "after", "source")
         VALUES ($1, $2, 'INVENTORY_RECEIVED', 'BatchInventory', $3, $4::jsonb, 'WEB')`,
        [
          randomUUID(),
          identity.id,
          inventoryId,
          JSON.stringify({
            batchCode: parsed.data.batchCode,
            quantity: parsed.data.quantity,
            unitCost: parsed.data.unitCost,
          }),
        ],
      );
      return { inventoryId, batchId };
    });

    return Response.json(result, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && error.message === "VARIANT_NOT_FOUND") {
      return Response.json({ error: "Motif produk tidak ditemukan." }, { status: 404 });
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return Response.json({ error: "Kode batch sudah digunakan." }, { status: 409 });
    }
    console.error("Inventory intake failed");
    return Response.json({ error: "Stok belum dapat dicatat." }, { status: 500 });
  }
}
