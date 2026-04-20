/**
 * Design Tokens
 * -----------------------------------------------------------------------------
 * 统一的视觉系统基础常量，供所有 UI 模块复用。
 *
 * 使用原则：
 *  1. 组件中不再硬编码间距/尺寸/颜色，全部从此文件引入
 *  2. 扩展新 Token 时，需在此文件集中声明并附注释
 *  3. 动效时长使用 MOTION.* 毫秒常量，在 framer-motion / transition-duration 中统一
 *
 * 对应规划文档：docs/UX_Refactor_Plan.md § 三
 */

// -----------------------------------------------------------------------------
// SPACING · 间距系统（Tailwind gap-*）
// -----------------------------------------------------------------------------
export const SPACING = {
  /** 4px - 紧密图标组（Grammar/Theme/Layout 连排） */
  tight: "gap-1",
  /** 8px - 同语义组内按钮 */
  normal: "gap-2",
  /** 16px - 区内松散排列 */
  wide: "gap-4",
  /** 24px - 语义区之间 */
  section: "gap-6",
} as const;

export type SpacingKey = keyof typeof SPACING;

// -----------------------------------------------------------------------------
// SIZE · 尺寸层级（Tailwind h-*）
// -----------------------------------------------------------------------------
export const SIZE = {
  /** 40px - 主 CTA（PDF 导出） */
  primaryCTA: "h-10",
  /** 36px - 次 CTA（分享）、标题输入 */
  secondaryCTA: "h-9",
  /** 32px - 工具按钮、下拉触发器 */
  tool: "h-8",
  /** 24px - Dropdown item icon、状态胶囊内图标 */
  micro: "h-6",
  /** Tap target minimum (Apple HIG) */
  tapTargetMin: 44,
} as const;

export type SizeKey = keyof typeof SIZE;

// -----------------------------------------------------------------------------
// SEMANTIC_COLORS · 语义色彩（Tailwind 色名，含 light/dark）
// -----------------------------------------------------------------------------
export const SEMANTIC_COLORS = {
  /** AI 功能身份色：紫色（Notion AI / Copilot / Linear Magic 共识） */
  ai: {
    text: "text-violet-600 dark:text-violet-400",
    border: "border-violet-200 dark:border-violet-900",
    borderHover: "hover:border-violet-400 dark:hover:border-violet-700",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    bgHover: "hover:bg-violet-50 dark:hover:bg-violet-950/30",
    icon: "text-violet-500 dark:text-violet-400",
    solid: "bg-violet-500 text-white hover:bg-violet-600",
  },
  /** 成功态 */
  success: {
    text: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    dot: "bg-emerald-500",
    icon: "text-emerald-500 dark:text-emerald-400",
  },
  /** 警告态 */
  warning: {
    text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    dot: "bg-amber-500",
    icon: "text-amber-500 dark:text-amber-400",
  },
  /** 危险态 */
  danger: {
    text: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    dot: "bg-rose-500",
    icon: "text-rose-500 dark:text-rose-400",
  },
  /** 中性工具态 */
  neutral: {
    text: "text-muted-foreground",
    dot: "bg-muted-foreground",
    icon: "text-muted-foreground",
  },
} as const;

export type SemanticColor = keyof typeof SEMANTIC_COLORS;

// -----------------------------------------------------------------------------
// MOTION · 动效时长（毫秒）
// -----------------------------------------------------------------------------
export const MOTION = {
  /** 150ms - 悬停颜色/阴影变化 */
  hover: 150,
  /** 200ms - 图标微交互（旋转/缩放） */
  interact: 200,
  /** 300ms - Dropdown / Popover 展开 */
  popover: 300,
  /** 400ms - Panel / Drawer 滑入 */
  panel: 400,
} as const;

/** 动效缓动曲线（Framer Motion easing array） */
export const EASING = {
  /** Tailwind ease-out */
  easeOut: [0, 0, 0.2, 1] as [number, number, number, number],
  /** Tailwind ease-in-out */
  easeInOut: [0.4, 0, 0.2, 1] as [number, number, number, number],
  /** 舒缓展开（Popover / Drawer 推荐） */
  smooth: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
} as const;

// -----------------------------------------------------------------------------
// Z_INDEX · 层级（防止遮挡 Dockview 拖拽手柄）
// -----------------------------------------------------------------------------
export const Z_INDEX = {
  dockview: 1,
  header: 10,
  dropdown: 50,
  popover: 60,
  dialog: 100,
  toast: 9999,
} as const;

// -----------------------------------------------------------------------------
// STATUS_PRIORITY · 状态优先级（颜色冒泡用）
// -----------------------------------------------------------------------------
export const STATUS_PRIORITY = {
  success: 0,
  warning: 1,
  danger: 2,
} as const;

export type StatusLevel = keyof typeof STATUS_PRIORITY;

/** 合并多个状态，返回最严重等级 */
export function maxStatusLevel(...levels: StatusLevel[]): StatusLevel {
  return levels.reduce<StatusLevel>((max, cur) => {
    return STATUS_PRIORITY[cur] > STATUS_PRIORITY[max] ? cur : max;
  }, "success");
}
