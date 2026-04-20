import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { generateId } from "@/lib/crypto/uuid";
import { hashPassword, verifyPassword } from "@/lib/crypto/password";

export const Route = createFileRoute("/api/device/bind")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();
          const { uuid, password } = body as {
            uuid: string;
            password?: string;
          };

          if (!uuid) {
            return Response.json(
              { error: "uuid is required" },
              { status: 400 },
            );
          }

          const existing = db
            .prepare("SELECT * FROM device_bindings WHERE uuid = ?")
            .get(uuid) as { id: string } | undefined;

          if (existing) {
            return Response.json(
              { error: "Device already bound" },
              { status: 409 },
            );
          }

          const id = generateId();
          const hashedPassword = password
            ? await hashPassword(password)
            : null;

          db.prepare(
            `INSERT INTO device_bindings (id, uuid, secondary_password_hash, is_active)
             VALUES (?, ?, ?, 1)`,
          ).run(id, uuid, hashedPassword);

          return Response.json({
            success: true,
            id,
            hasPassword: !!password,
          });
        } catch (error) {
          console.error("Device bind error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },

      GET: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const { searchParams } = new URL(request.url);
          const uuid = searchParams.get("uuid");

          if (!uuid) {
            return Response.json(
              { error: "uuid parameter is required" },
              { status: 400 },
            );
          }

          const device = db
            .prepare(
              "SELECT id, uuid, secondary_password_hash, created_at, last_login_at, is_active FROM device_bindings WHERE uuid = ?",
            )
            .get(uuid) as
            | {
                id: string;
                uuid: string;
                secondary_password_hash: string | null;
                created_at: string;
                last_login_at: string | null;
                is_active: number;
              }
            | undefined;

          if (!device) {
            return Response.json(
              { error: "Device not found" },
              { status: 404 },
            );
          }

          return Response.json({
            id: device.id,
            uuid: device.uuid,
            hasPassword: !!device.secondary_password_hash,
            createdAt: device.created_at,
            lastLoginAt: device.last_login_at,
            isActive: !!device.is_active,
          });
        } catch (error) {
          console.error("Device bind GET error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
