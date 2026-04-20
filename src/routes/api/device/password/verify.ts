import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { verifyPassword } from "@/lib/crypto/password";

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 分钟

export const Route = createFileRoute("/api/device/password/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();
          const { uuid, password } = body as {
            uuid: string;
            password: string;
          };

          if (!uuid || !password) {
            return Response.json(
              { error: "uuid and password are required" },
              { status: 400 },
            );
          }

          const device = db
            .prepare(
              "SELECT secondary_password_hash, failed_attempts, locked_until FROM device_bindings WHERE uuid = ?",
            )
            .get(uuid) as
            | { secondary_password_hash: string | null; failed_attempts: number | null; locked_until: string | null }
            | undefined;

          if (!device) {
            return Response.json({ valid: false, reason: "device_not_found" });
          }

          if (!device.secondary_password_hash) {
            return Response.json({ valid: false, reason: "no_password_set" });
          }

          // 检查是否处于锁定期
          if (device.locked_until && new Date(device.locked_until) > new Date()) {
            return Response.json(
              { valid: false, reason: "rate_limited" },
              { status: 429 },
            );
          }

          const isValid = await verifyPassword(password, device.secondary_password_hash);

          if (isValid) {
            db.prepare(
              "UPDATE device_bindings SET last_login_at = datetime('now'), failed_attempts = 0, locked_until = NULL WHERE uuid = ?",
            ).run(uuid);
          } else {
            const newAttempts = (device.failed_attempts || 0) + 1;
            if (newAttempts >= MAX_ATTEMPTS) {
              const lockUntil = new Date(Date.now() + LOCK_DURATION_MS).toISOString();
              db.prepare(
                "UPDATE device_bindings SET failed_attempts = ?, locked_until = ? WHERE uuid = ?",
              ).run(newAttempts, lockUntil, uuid);
            } else {
              db.prepare(
                "UPDATE device_bindings SET failed_attempts = ? WHERE uuid = ?",
              ).run(newAttempts, uuid);
            }
          }

          return Response.json({ valid: isValid });
        } catch (error) {
          console.error("Password verify error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
