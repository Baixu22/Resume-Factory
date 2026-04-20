import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { hashPassword } from "@/lib/crypto/password";

export const Route = createFileRoute("/api/device/password/set")({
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
            .prepare("SELECT * FROM device_bindings WHERE uuid = ?")
            .get(uuid) as { id: string } | undefined;

          if (!device) {
            return Response.json(
              { error: "Device not bound" },
              { status: 404 },
            );
          }

          const hashedPassword = await hashPassword(password);

          db.prepare(
            "UPDATE device_bindings SET secondary_password_hash = ? WHERE uuid = ?",
          ).run(hashedPassword, uuid);

          return Response.json({ success: true });
        } catch (error) {
          console.error("Password set error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
