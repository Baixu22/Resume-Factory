import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { generateId } from "@/lib/crypto/uuid";

export const Route = createFileRoute("/api/visit")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();

          // 支持两种模式：
          // 1. 批量同步：{ uuid, visits: VisitRecord[] }
          // 2. 单条记录：{ uuid, visit_date, visit_count?, client_id? }
          if (body.visits && Array.isArray(body.visits)) {
            // 批量同步模式
            const { uuid, visits } = body as {
              uuid: string;
              visits: Array<{
                id?: string;
                uuid?: string;
                visit_date: string;
                visit_count?: number;
                client_id?: string;
              }>;
            };

            if (!uuid || visits.length === 0) {
              return Response.json(
                { error: "uuid and visits array are required" },
                { status: 400 },
              );
            }

            // 事务外预编译，复用已编译语句，避免每条记录重复编译
            const selectStmt = db.prepare(
              "SELECT id FROM visit_logs WHERE uuid = ? AND visit_date = ?",
            );
            const updateStmt = db.prepare(
              "UPDATE visit_logs SET visit_count = visit_count + ?, updated_at = datetime('now'), client_id = ? WHERE id = ?",
            );
            const insertStmt = db.prepare(
              "INSERT INTO visit_logs (id, uuid, visit_date, visit_count, client_id) VALUES (?, ?, ?, ?, ?)",
            );

            let synced = 0;
            const insertMany = db.transaction((records: typeof visits) => {
              for (const record of records) {
                const recordUuid = record.uuid || uuid;
                const existingResult = selectStmt.get(recordUuid, record.visit_date) as
                  | { id: string }
                  | undefined;

                if (existingResult) {
                  updateStmt.run(record.visit_count || 1, record.client_id || null, existingResult.id);
                } else {
                  insertStmt.run(generateId(), recordUuid, record.visit_date, record.visit_count || 1, record.client_id || null);
                }
                synced++;
              }
            });

            insertMany(visits);

            return Response.json({
              success: true,
              synced,
            });
          }

          // 单条记录模式
          const { uuid, visit_date, visit_count, client_id } = body as {
            uuid: string;
            visit_date: string;
            visit_count?: number;
            client_id?: string;
          };

          if (!uuid || !visit_date) {
            return Response.json(
              { error: "uuid and visit_date are required" },
              { status: 400 },
            );
          }

          const existingResult = db
            .prepare(
              "SELECT * FROM visit_logs WHERE uuid = ? AND visit_date = ?",
            )
            .get(uuid, visit_date) as
            | { id: string; visit_count: number }
            | undefined;

          if (existingResult) {
            db.prepare(
              "UPDATE visit_logs SET visit_count = visit_count + ?, updated_at = datetime('now'), client_id = ? WHERE id = ?",
            ).run(visit_count || 1, client_id || null, existingResult.id);

            return Response.json({
              success: true,
              action: "updated",
              id: existingResult.id,
            });
          }

          const id = generateId();
          db.prepare(
            `INSERT INTO visit_logs (id, uuid, visit_date, visit_count, client_id)
             VALUES (?, ?, ?, ?, ?)`,
          ).run(id, uuid, visit_date, visit_count || 1, client_id || null);

          return Response.json({
            success: true,
            action: "created",
            id,
          });
        } catch (error) {
          console.error("Visit POST error:", error);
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

          const visits = db
            .prepare(
              "SELECT * FROM visit_logs WHERE uuid = ? ORDER BY visit_date DESC",
            )
            .all(uuid);

          return Response.json({ visits });
        } catch (error) {
          console.error("Visit GET error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
