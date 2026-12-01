import { getAdminSession } from "@/lib/admin-auth";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const identity = await getAdminSession();
    if (!identity) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const pool = getDatabasePool();
    const [metrics, pendingOrders, variants] = await Promise.all([
      pool.query<{
        revenue: string;
        ordersToday: number;
        pendingPayments: number;
        availableUnits: number;
      }>(
        `SELECT
           COALESCE((
             SELECT SUM(o."subtotal" - o."discount")
               FROM "Order" o
              WHERE o."paymentStatus" = 'PAID'
                AND o."paidAt" >= (date_trunc('day', NOW() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta')
           ), 0)::text AS "revenue",
           (SELECT COUNT(*)::int
              FROM "Order" o
             WHERE o."createdAt" >= (date_trunc('day', NOW() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta')
           ) AS "ordersToday",
           (SELECT COUNT(*)::int FROM "Order" o
             WHERE o."paymentStatus" = 'PENDING' AND o."expiresAt" > NOW()
           ) AS "pendingPayments",
           COALESCE((
             SELECT SUM(bi."onHand" - bi."reservedQty")
               FROM "BatchInventory" bi
               JOIN "Batch" b ON b."id" = bi."batchId"
              WHERE b."status" = 'ACTIVE'
           ), 0)::int AS "availableUnits"`,
      ),
      pool.query<{
        id: string;
        orderNumber: string;
        customerName: string;
        totalPayable: string;
        expiresAt: Date;
        expectedAmount: string;
      }>(
        `SELECT o."id", o."orderNumber", o."customerName", o."totalPayable",
                o."expiresAt", p."expectedAmount"
           FROM "Order" o
           LEFT JOIN "PaymentRecord" p ON p."orderId" = o."id"
          WHERE o."paymentStatus" = 'PENDING' AND o."expiresAt" > NOW()
          ORDER BY o."expiresAt" ASC
          LIMIT 50`,
      ),
      pool.query<{
        id: string;
        productName: string;
        motif: string;
        available: number;
      }>(
        `SELECT v."id", p."name" AS "productName", v."motif",
                COALESCE(SUM(bi."onHand" - bi."reservedQty"), 0)::int AS "available"
           FROM "ProductVariant" v
           JOIN "Product" p ON p."id" = v."productId"
           LEFT JOIN "Batch" b ON b."status" = 'ACTIVE'
           LEFT JOIN "BatchInventory" bi ON bi."variantId" = v."id" AND bi."batchId" = b."id"
          WHERE v."isActive" = TRUE AND p."isActive" = TRUE
          GROUP BY v."id", p."name", v."motif"
          ORDER BY p."name", v."motif"`,
      ),
    ]);

    return Response.json(
      {
        metrics: {
          revenue: Number(metrics.rows[0]?.revenue ?? 0),
          ordersToday: metrics.rows[0]?.ordersToday ?? 0,
          pendingPayments: metrics.rows[0]?.pendingPayments ?? 0,
          availableUnits: metrics.rows[0]?.availableUnits ?? 0,
        },
        pendingOrders: pendingOrders.rows.map((order) => ({
          ...order,
          totalPayable: Number(order.totalPayable),
          expectedAmount: Number(order.expectedAmount),
        })),
        variants: variants.rows,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    console.error("Howaski summary query failed");
    return Response.json({ error: "Dashboard data is temporarily unavailable." }, { status: 500 });
  }
}
