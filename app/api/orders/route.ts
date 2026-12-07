import { createHash } from "node:crypto";
import { createOrder, CheckoutError } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const idempotencyKey = request.headers.get("Idempotency-Key") ?? "";
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientAddress = forwardedFor?.split(",")[0]?.trim() || "unknown";

  try {
    let input: unknown;
    try {
      input = await request.json();
    } catch {
      return Response.json({ code: "invalid_checkout" }, { status: 400 });
    }
    const order = await createOrder(input, clientAddress, idempotencyKey);
    return Response.json(order, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return Response.json({ code: error.code }, { status: error.status });
    }

    const reference = createHash("sha256")
      .update(`${Date.now()}-${Math.random()}`)
      .digest("hex")
      .slice(0, 10);
    console.error(`Order creation failed (${reference})`, error);
    return Response.json(
      { error: "Pesanan belum dapat dibuat. Silakan coba kembali.", reference },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
