"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface WatermarkOverlayProps {
  /** 是否显示水印 */
  visible?: boolean;
  /** 水印文字，默认使用当前时间 */
  text?: string;
  /** 字体大小 */
  fontSize?: number;
  /** 透明度 */
  opacity?: number;
  /** 旋转角度（度） */
  rotate?: number;
  /** 水平间距 */
  gapX?: number;
  /** 垂直间距 */
  gapY?: number;
  /** z-index 层级 */
  zIndex?: number;
}

/**
 * 水印覆盖层组件
 *
 * 用于分享页面时在简历预览上叠加水印，
 * 防止截图/录屏泄露简历内容。
 * 支持自定义文字、大小、透明度、旋转角度等。
 */
export function WatermarkOverlay({
  visible = true,
  text,
  fontSize = 14,
  opacity = 0.08,
  rotate = -22,
  gapX = 180,
  gapY = 120,
  zIndex = 10,
}: WatermarkOverlayProps) {
  // 使用当前时间作为默认水印文本
  const watermarkText = useMemo(() => {
    if (text) return text;
    const now = new Date();
    return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }, [text]);

  if (!visible) return null;

  // 计算水印网格的行数和列数
  // 假设容器足够大，生成一个大的重复图案
  const patternId = useMemo(() => `watermark-pattern-${Math.random().toString(36).slice(2, 9)}`, []);

  // SVG 宽高需要能容纳旋转后的文字
  // 估算：对角线长度
  const svgWidth = Math.max(gapX * 2, 600);
  const svgHeight = Math.max(gapY * 3, 400);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{ zIndex }}
      aria-hidden="true"
    >
      {/* SVG 背景水印模式 */}
      <svg
        width={svgWidth}
        height={svgHeight}
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full"
        style={{ opacity }}
      >
        <defs>
          <pattern
            id={patternId}
            x={0}
            y={0}
            width={gapX}
            height={gapY}
            patternUnits="userSpaceOnUse"
          >
            <g transform={`rotate(${rotate}, ${gapX / 2}, ${gapY / 2})`}>
              <text
                x={gapX / 2}
                y={gapY / 2}
                fill="currentColor"
                fontSize={fontSize}
                fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                textAnchor="middle"
                dominantBaseline="middle"
                letterSpacing={2}
              >
                {watermarkText}
              </text>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {/* CSS fallback：如果 SVG 不支持时使用 div 网格 */}
      <style>{`
        .watermark-grid-item {
          position: absolute;
          white-space: nowrap;
          user-select: none;
          pointer-events: none;
          color: currentColor;
          font-size: ${fontSize}px;
          letter-spacing: 2px;
          transform: rotate(${rotate}deg);
          opacity: ${opacity};
        }
      `}</style>
    </div>
  );
}

/**
 * 轻量级文字水印（用于打印/PDF 导出场景）
 */
export function TextWatermark({
  text,
  fontSize = 48,
  opacity = 0.06,
}: Pick<WatermarkOverlayProps, "text" | "fontSize" | "opacity">) {
  const watermarkText =
    text ||
    (() => {
      const now = new Date();
      return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    })();

  return (
    <div
      className={cn(
        "fixed inset-0 pointer-events-none select-none flex items-center justify-center",
        "z-50 print:block",
      )}
      aria-hidden="true"
      style={{ opacity }}
    >
      <span
        className="whitespace-nowrap break-keep text-muted-foreground/40 font-mono tracking-widest"
        style={{ fontSize: `${fontSize}px` }}
      >
        {watermarkText}
      </span>
    </div>
  );
}
