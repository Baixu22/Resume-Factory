import * as React from "react";
import { Separator } from "./separator";
import { cn } from "@/lib/utils";

/**
 * 语义区分隔符
 * -----------------------------------------------------------------------------
 * 专用于 Header / Toolbar 中分隔不同语义区（身份区 / 状态区 / 工具区 / 行动区）。
 *
 * 规范：
 *  - 高度：24px（h-6），与工具按钮内容高度对齐
 *  - 两侧外边距：8px（mx-2），保证不与相邻按钮粘连
 *  - 颜色：沿用 border token，自动适配 light/dark
 *
 * 示例：
 *  <div className="flex items-center">
 *    <StatusCapsule />
 *    <SemanticSeparator />
 *    <FileMenu />
 *    <AIMenu />
 *    <SemanticSeparator />
 *    <Button>导出 PDF</Button>
 *  </div>
 */
export const SemanticSeparator = React.forwardRef<
  React.ElementRef<typeof Separator>,
  React.ComponentPropsWithoutRef<typeof Separator>
>(({ className, ...props }, ref) => (
  <Separator
    ref={ref}
    orientation="vertical"
    className={cn("h-6 mx-2", className)}
    {...props}
  />
));

SemanticSeparator.displayName = "SemanticSeparator";
