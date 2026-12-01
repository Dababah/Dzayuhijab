import { logoutAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST() {
  try {
    await logoutAdmin();
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Howaski logout failed");
    return Response.json({ error: "Logout is temporarily unavailable." }, { status: 500 });
  }
}
