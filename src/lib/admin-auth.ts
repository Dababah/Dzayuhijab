import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { withTransaction, getDatabasePool } from "./db";

const ADMIN_COOKIE = "dzayu-admin";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export type AdminIdentity = {
  id: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN";
};

export class AdminAuthError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "AdminAuthError";
  }
}

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function loginAdmin(email: string, password: string, address: string) {
  const configuredEmail = process.env.HOWASKI_ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.HOWASKI_ADMIN_PASSWORD;
  if (!configuredEmail || !configuredPassword) {
    throw new AdminAuthError("Howaski admin credentials are not configured.", 503);
  }

  const emailMatches = timingSafeEqual(
    createHash("sha256").update(email.trim().toLowerCase()).digest(),
    createHash("sha256").update(configuredEmail).digest(),
  );
  const passwordMatches = timingSafeEqual(
    createHash("sha256").update(password).digest(),
    createHash("sha256").update(configuredPassword).digest(),
  );
  if (!emailMatches || !passwordMatches) {
    const limiter = await getDatabasePool().query<{ count: number }>(
      `INSERT INTO "RateLimit" ("id", "scope", "identifier", "count", "windowStart", "updatedAt")
       VALUES ($1, 'admin-login', $2, 1, NOW(), NOW())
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
      [randomUUID(), hash(address)],
    );
    if ((limiter.rows[0]?.count ?? 0) > 5) {
      throw new AdminAuthError("Too many login attempts.", 429);
    }
    throw new AdminAuthError("Invalid admin credentials.", 401);
  }

  const session = await withTransaction(async (client) => {
    const inserted = await client.query<{ id: string; email: string; role: string }>(
      `INSERT INTO "User" ("id", "email", "name", "role", "createdAt", "updatedAt")
       VALUES ($1, $2, 'Dzayu Owner', 'OWNER', NOW(), NOW())
       ON CONFLICT ("email") DO NOTHING
       RETURNING "id", "email", "role"`,
      [randomUUID(), configuredEmail],
    );
    const user =
      inserted.rows[0] ??
      (
        await client.query<{ id: string; email: string; name: string; role: string }>(
          `SELECT "id", "email", "name", "role" FROM "User" WHERE "email" = $1`,
          [configuredEmail],
        )
      ).rows[0];
    if (!user || (user.role !== "OWNER" && user.role !== "ADMIN")) {
      throw new AdminAuthError("This account is not authorized for Howaski.", 403);
    }

    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await client.query(
      `INSERT INTO "Session" ("id", "userId", "token", "expiresAt")
       VALUES ($1, $2, $3, $4)`,
      [randomUUID(), user.id, hash(token), expiresAt],
    );
    await client.query(
      `INSERT INTO "AuditLog" ("id", "actorId", "action", "entityType", "entityId", "source")
       VALUES ($1, $2, 'ADMIN_LOGIN', 'User', $3, 'WEB')`,
      [randomUUID(), user.id, user.id],
    );
    return {
      token,
      expiresAt,
      identity: {
        id: user.id,
        email: user.email,
        name: "name" in user ? user.name : "Dzayu Owner",
        role: user.role as AdminIdentity["role"],
      },
    };
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: session.expiresAt,
  });
  return session.identity;
}

export async function getAdminSession(): Promise<AdminIdentity | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  const session = await getDatabasePool().query<AdminIdentity>(
    `SELECT u."id", u."email", u."name", u."role"
       FROM "Session" s
       JOIN "User" u ON u."id" = s."userId"
      WHERE s."token" = $1
        AND s."revokedAt" IS NULL
        AND s."expiresAt" > NOW()
        AND u."role" IN ('OWNER', 'ADMIN')`,
    [hash(token)],
  );
  return session.rows[0] ?? null;
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (token) {
    await getDatabasePool().query(
      `UPDATE "Session" SET "revokedAt" = NOW() WHERE "token" = $1 AND "revokedAt" IS NULL`,
      [hash(token)],
    );
  }
  cookieStore.delete(ADMIN_COOKIE);
}
