import { z } from "zod";
import { CheckoutError, trackOrder } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const trackingSchema = z.object({
  orderNumber: z.string().regex(/^DZY-[A-F0-9]{12}$/),
  trackingToken: z.string().min(24).max(100),
});

export async function POST(request: Request) {
  const parsed = trackingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Nomor pesanan atau token tidak valid." }, { status: 400 });
  }

  try {
    const order = await trackOrder(parsed.data.orderNumber, parsed.data.trackingToken);
    return Response.json(order, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Order tracking failed");
    return Response.json({ error: "Status pesanan belum dapat dimuat." }, { status: 500 });
  }
}
