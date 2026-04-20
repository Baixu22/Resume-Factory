import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";

export const Route = createFileRoute("/api/visit/stats")({
  server: {
    handlers: {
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

          const totalResult = db
            .prepare(
              "SELECT COALESCE(SUM(visit_count), 0) as total FROM visit_logs WHERE uuid = ?",
            )
            .get(uuid) as { total: number };

          const today = new Date().toISOString().split("T")[0];
          const todayResult = db
            .prepare(
              "SELECT visit_count FROM visit_logs WHERE uuid = ? AND visit_date = ?",
            )
            .get(uuid, today) as
            | { visit_count: number }
            | undefined;

          const unsyncedResult = db
            .prepare(
              "SELECT COUNT(*) as count FROM visit_logs WHERE synced = 0",
            )
            .get() as { count: number };

          const recentVisits = db
            .prepare(
              "SELECT visit_date, visit_count FROM visit_logs WHERE uuid = ? ORDER BY visit_date DESC LIMIT 7",
            )
            .all(uuid);

          return Response.json({
            totalVisits: totalResult?.total || 0,
            todayVisits: todayResult?.visit_count || 0,
            unsyncedCount: unsyncedResult?.count || 0,
            recentVisits,
          });
        } catch (error) {
          console.error("Visit stats error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
