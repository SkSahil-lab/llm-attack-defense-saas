import { hashPassword } from "better-auth/crypto";
import { applyD1Migrations } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";

const testEnv = env as typeof env & {
  DB: D1Database;
  TEST_MIGRATIONS: Parameters<typeof applyD1Migrations>[1];
};

const baseUrl = "http://localhost:5173";
const testEmail = "alpha.owner@traceveil.test";
const testPassword = "Traceveil-Local-Password!2026";

async function request(path: string, init?: RequestInit) {
  return exports.default.fetch(`${baseUrl}${path}`, init);
}

async function seedCredentialUser() {
  const now = Date.now();
  const userId = crypto.randomUUID();
  const passwordHash = await hashPassword(testPassword);

  await testEnv.DB.prepare(
    `INSERT INTO user (id, name, email, email_verified, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
    .bind(userId, "Alpha Owner Test", testEmail, 1, now, now)
    .run();

  await testEnv.DB.prepare(
    `INSERT INTO account
       (id, account_id, provider_id, user_id, password, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      crypto.randomUUID(),
      testEmail,
      "credential",
      userId,
      passwordHash,
      now,
      now,
    )
    .run();

  return userId;
}

describe("TRACEVEIL Better Auth integration", () => {
  beforeAll(async () => {
    await applyD1Migrations(testEnv.DB, testEnv.TEST_MIGRATIONS);
  });

  it("rejects public account creation", async () => {
    const response = await request("/api/auth/sign-up/email", {
      method: "POST",
      headers: { "content-type": "application/json",
        origin: baseUrl },
      body: JSON.stringify({
        name: "Unapproved User",
        email: "signup.blocked@traceveil.test",
        password: testPassword,
      }),
    });

    expect(response.ok).toBe(false);
    const user = await testEnv.DB.prepare(
      "SELECT id FROM user WHERE email = ?",
    )
      .bind("signup.blocked@traceveil.test")
      .first();
    expect(user).toBeNull();
  });

  it("rejects invalid credentials without creating a session", async () => {
    const response = await request("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json",
        origin: baseUrl },
      body: JSON.stringify({
        email: "unknown@traceveil.test",
        password: "Incorrect-Password!2026",
      }),
    });

    expect(response.ok).toBe(false);
    const sessions = await testEnv.DB.prepare(
      "SELECT id FROM session",
    ).all();
    expect(sessions.results).toHaveLength(0);
  });

  it("creates, retrieves and revokes a real D1-backed session", async () => {
    const userId = await seedCredentialUser();
    const signIn = await request("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json",
        origin: baseUrl },
      body: JSON.stringify({ email: testEmail, password: testPassword }),
    });

    expect(signIn.status).toBe(200);
    const setCookie = signIn.headers.get("set-cookie");
    expect(setCookie).toBeTruthy();
    const cookie = setCookie!.split(";")[0];

    const sessionResponse = await request("/api/auth/get-session", {
      headers: { cookie },
    });
    expect(sessionResponse.status).toBe(200);
    const sessionPayload = (await sessionResponse.json()) as {
      session: { userId: string } | null;
      user: { id: string; email: string } | null;
    };
    expect(sessionPayload.user?.id).toBe(userId);
    expect(sessionPayload.user?.email).toBe(testEmail);
    expect(sessionPayload.session?.userId).toBe(userId);

    const signOut = await request("/api/auth/sign-out", {
      method: "POST",
      headers: { cookie, "content-type": "application/json",
        origin: baseUrl },
      body: JSON.stringify({}),
    });
    expect(signOut.ok).toBe(true);

    const afterSignOut = await request("/api/auth/get-session", {
      headers: { cookie },
    });
    expect(afterSignOut.status).toBe(200);
    const revokedPayload = (await afterSignOut.json()) as {
      session: unknown;
      user: unknown;
    };
    expect(revokedPayload.session).toBeNull();
    expect(revokedPayload.user).toBeNull();

    const storedSession = await testEnv.DB.prepare(
      "SELECT id FROM session WHERE user_id = ?",
    )
      .bind(userId)
      .first();
    expect(storedSession).toBeNull();
  });
});
