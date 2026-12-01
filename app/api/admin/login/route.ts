import { z } from "zod";
import { AdminAuthError, loginAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
});

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid login details." }, { status: 400 });
  }

  try {
    const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const identity = await loginAdmin(parsed.data.email, parsed.data.password, address);
    return Response.json(identity, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Howaski login failed");
    return Response.json({ error: "Login is temporarily unavailable." }, { status: 500 });
  }
}
