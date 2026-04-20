import { createFileRoute } from "@tanstack/react-router";
import DiffMatchPatch from "diff-match-patch";

export const Route = createFileRoute("/api/resume/diff")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { oldContent, newContent } = body as {
            oldContent: string;
            newContent: string;
          };

          if (!oldContent || !newContent) {
            return Response.json(
              { error: "oldContent and newContent are required" },
              { status: 400 },
            );
          }

          const dmp = new DiffMatchPatch();
          const diffs = dmp.diff_main(oldContent, newContent);
          dmp.diff_cleanupSemantic(diffs);

          // 生成 HTML 格式的差异视图
          const htmlDiff = dmp.diff_prettyHtml(diffs);

          // 统计变更
          let added = 0;
          let removed = 0;
          for (const [op, text] of diffs) {
            if (op === 1) added += text.length;
            if (op === -1) removed += text.length;
          }

          return Response.json({
            success: true,
            data: {
              diffs: diffs.map(([op, text]: [number, string]) => ({
                operation: op === 1 ? "added" : op === -1 ? "removed" : "unchanged",
                text,
              })),
              htmlDiff,
              stats: {
                addedChars: added,
                removedChars: removed,
                changePercent: oldContent.length > 0
                  ? Math.round(((added + removed) / oldContent.length) * 100)
                  : 0,
              },
            },
          });
        } catch (error) {
          console.error("Diff error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
