import React from "react";

interface IconProps {
  size?: number;
  className?: string;
  active?: boolean;
}

/**
 * Modern Minimalist Icons
 * Style: Clean lines, subtle fills, monochromatic with accent colors
 * Optimized for both light and dark modes
 */

// Resumes: Document with lines
export const IconResumes: React.FC<IconProps> = ({ size = 22, className, active }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect
      x="3" y="2" width="18" height="20" rx="3"
      stroke="currentColor"
      strokeWidth="1.5"
      className={active ? "text-foreground" : "text-muted-foreground"}
    />
    <rect
      x="7" y="6" width="10" height="2" rx="0.5"
      className={active ? "fill-foreground" : "fill-muted-foreground"}
    />
    <rect
      x="7" y="10" width="8" height="1.5" rx="0.5"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"}
    />
    <rect
      x="7" y="13" width="10" height="1.5" rx="0.5"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"}
    />
    <rect
      x="7" y="16" width="6" height="1.5" rx="0.5"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"}
    />
  </svg>
);

// Templates: Grid layout
export const IconTemplates: React.FC<IconProps> = ({ size = 22, className, active }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect
      x="3" y="3" width="7" height="7" rx="1.5"
      className={active ? "fill-foreground" : "fill-muted-foreground"}
    />
    <rect
      x="14" y="3" width="7" height="7" rx="1.5"
      className={active ? "fill-foreground/70" : "fill-muted-foreground/70"}
    />
    <rect
      x="3" y="14" width="7" height="7" rx="1.5"
      className={active ? "fill-foreground/70" : "fill-muted-foreground/70"}
    />
    <rect
      x="14" y="14" width="7" height="7" rx="1.5"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"}
    />
  </svg>
);

// AI: Sparkle / Magic wand
export const IconAI: React.FC<IconProps> = ({ size = 22, className, active }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Main sparkle */}
    <path
      d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
      className={active ? "fill-foreground" : "fill-muted-foreground"}
    />
    {/* Small accent sparkle */}
    <path
      d="M18 15L19 18L22 19L19 20L18 23L17 20L14 19L17 18L18 15Z"
      className={active ? "fill-foreground/50" : "fill-muted-foreground/50"}
    />
    {/* Tiny sparkle */}
    <circle
      cx="6" cy="17" r="2"
      className={active ? "fill-foreground/30" : "fill-muted-foreground/30"}
    />
  </svg>
);

// Settings: Gear / Cog
export const IconSettings: React.FC<IconProps> = ({ size = 22, className, active }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Outer gear teeth */}
    <path
      d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
      className={active ? "fill-foreground" : "fill-muted-foreground"}
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.4 2C9.82 2 9.33 2.4 9.2 2.96L8.77 4.62C8.3 4.79 7.86 5.02 7.45 5.3L5.84 4.76C5.29 4.58 4.68 4.81 4.39 5.31L3.35 7.08C3.06 7.58 3.16 8.22 3.59 8.6L4.87 9.71C4.83 9.97 4.81 10.23 4.81 10.5C4.81 10.77 4.83 11.03 4.87 11.29L3.59 12.4C3.16 12.78 3.06 13.42 3.35 13.92L4.39 15.69C4.68 16.19 5.29 16.42 5.84 16.24L7.45 15.7C7.86 15.98 8.3 16.21 8.77 16.38L9.2 18.04C9.33 18.6 9.82 19 10.4 19H12.5"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.6 19C14.18 19 14.67 18.6 14.8 18.04L15.23 16.38C15.7 16.21 16.14 15.98 16.55 15.7L18.16 16.24C18.71 16.42 19.32 16.19 19.61 15.69L20.65 13.92C20.94 13.42 20.84 12.78 20.41 12.4L19.13 11.29C19.17 11.03 19.19 10.77 19.19 10.5C19.19 10.23 19.17 9.97 19.13 9.71L20.41 8.6C20.84 8.22 20.94 7.58 20.65 7.08L19.61 5.31C19.32 4.81 18.71 4.58 18.16 4.76L16.55 5.3C16.14 5.02 15.7 4.79 15.23 4.62L14.8 2.96C14.67 2.4 14.18 2 13.6 2H11.5"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

// Analytics: Ascending bar chart
// active 态时 3 根柱子高度加强，形成"上升"视觉暗示
export const IconAnalytics: React.FC<IconProps> = ({ size = 22, className, active }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Baseline */}
    <path
      d="M3 20H21"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
    />
    {/* Bar 1 (short) */}
    <rect
      x="5"
      y={active ? 13 : 15}
      width="3.5"
      height={active ? 6 : 4}
      rx="1"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"}
      style={{ transition: "y 300ms cubic-bezier(0.25,0.1,0.25,1), height 300ms cubic-bezier(0.25,0.1,0.25,1)" }}
    />
    {/* Bar 2 (medium) */}
    <rect
      x="10.25"
      y={active ? 9 : 12}
      width="3.5"
      height={active ? 10 : 7}
      rx="1"
      className={active ? "fill-foreground/70" : "fill-muted-foreground/70"}
      style={{ transition: "y 300ms cubic-bezier(0.25,0.1,0.25,1), height 300ms cubic-bezier(0.25,0.1,0.25,1)" }}
    />
    {/* Bar 3 (tall, highlight) */}
    <rect
      x="15.5"
      y={active ? 5 : 9}
      width="3.5"
      height={active ? 14 : 10}
      rx="1"
      className={active ? "fill-foreground" : "fill-muted-foreground"}
      style={{ transition: "y 300ms cubic-bezier(0.25,0.1,0.25,1), height 300ms cubic-bezier(0.25,0.1,0.25,1)" }}
    />
  </svg>
);
