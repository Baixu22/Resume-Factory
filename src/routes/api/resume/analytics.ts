import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";

export const Route = createFileRoute("/api/resume/analytics")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const uuid = url.searchParams.get("uuid");

          initServerDatabase();
          const db = getServerDatabase();

          const query = uuid
            ? `SELECT sl.id, sl.token, sl.current_views, sl.max_views,
                      sl.created_at, sl.expires_at, sl.is_active,
                      r.title AS resume_title
               FROM share_links sl
               LEFT JOIN resumes r ON r.id = sl.resume_id
               WHERE r.uuid = ?
               ORDER BY sl.current_views DESC`
            : `SELECT sl.id, sl.token, sl.current_views, sl.max_views,
                      sl.created_at, sl.expires_at, sl.is_active,
                      r.title AS resume_title
               FROM share_links sl
               LEFT JOIN resumes r ON r.id = sl.resume_id
               ORDER BY sl.current_views DESC
               LIMIT 50`;

          const links = uuid
            ? (db.prepare(query).all(uuid) as any[])
            : (db.prepare(query).all() as any[]);

          const totalViews = links.reduce(
            (sum: number, l: any) => sum + (l.current_views || 0),
            0,
          );

          return Response.json({
            links: links.map((l) => ({
              id: l.id,
              token: l.token,
              name: null,
              resumeTitle: l.resume_title || "未命名简历",
              currentViews: l.current_views || 0,
              maxViews: l.max_views || null,
              createdAt: l.created_at,
              expiresAt: l.expires_at || null,
              isActive: !!l.is_active,
              usagePercent:
                l.max_views && l.max_views > 0
                  ? Math.min(100, Math.round((l.current_views / l.max_views) * 100))
                  : null,
            })),
            totalViews,
            totalLinks: links.length,
          });
        } catch (err) {
          console.error("[analytics] Error:", err);
          return Response.json({ error: "internal_error" }, { status: 500 });
        }
      },
    },
  },
});
