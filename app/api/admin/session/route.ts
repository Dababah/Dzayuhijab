import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
    return Response.json(session, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Howaski session check failed");
    return Response.json({ error: "Session check unavailable." }, { status: 500 });
  }
}
