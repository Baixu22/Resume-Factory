"use client";

import React, { useState, useCallback, useRef, useEffect, ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type PillButtonVariant = "primary" | "secondary";

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillButtonVariant;
  size?: "sm" | "default" | "lg";
  asChild?: boolean;
  children: React.ReactNode;
}

const sizeMap = {
  sm: "h-9 px-4 text-[13px]",
  default: "h-10 px-5 text-[14px]",
  lg: "h-12 px-8 text-[15px]",
};

/**
 * Render children as identical char-wrapped structure for both text layers.
 */
function renderCharWrapped(children: ReactNode, animated: boolean, isHovered: boolean): ReactNode {
  const result: ReactNode[] = [];
  let keyIdx = 0;
  let isFirstElement = true;

  React.Children.forEach(children, (child) => {
    if (typeof child === "string") {
      const chars = child.split("");
      const midPoint = (chars.length - 1) / 2;

      chars.forEach((char, i) => {
        if (!animated) {
          result.push(
            <span key={`c-${keyIdx++}`} className="inline-block">
              {char === " " ? "\u00A0" : char}
            </span>
          );
        } else {
          const distanceFromCenter = Math.abs(i - midPoint);
          const delay = isHovered ? `${distanceFromCenter * 35}ms` : "0ms";
          result.push(
            <span
              key={`c-${keyIdx++}`}
              className="inline-block"
              style={{
                transition: `transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}`,
                transform: isHovered ? "translateY(0)" : "translateY(100%)",
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
      });
    } else if (React.isValidElement(child)) {
      const mlClass = isFirstElement ? "" : "ml-2";
      isFirstElement = false;

      if (!animated) {
        result.push(
          <span key={`e-${keyIdx++}`} className={`inline-flex ${mlClass}`}>
            {child}
          </span>
        );
      } else {
        result.push(
          <span
            key={`e-${keyIdx++}`}
            className={`inline-flex ${mlClass}`}
            style={{
              transition: "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.04s",
              transform: isHovered ? "translateY(0)" : "translateY(100%)",
            }}
          >
            {child}
          </span>
        );
      }
    }
  });

  return result;
}

/**
 * PillButton - Hover animation matching test.html "Obsidian Assembly":
 *
 * Hover: overlay height 0%→100% (bottom to top), text rises char-by-char
 * Leave: overlay forms ellipse top, then shrinks down (faster: 0.25s)
 */
const PillButton = React.forwardRef<HTMLButtonElement, PillButtonProps>(
  ({ variant = "primary", size = "default", className, children, disabled, asChild = false, ...props }, ref) => {
    const [isHovered, setIsHovered] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const handleMouseEnter = useCallback(() => {
      if (disabled) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsHovered(true);
    }, [disabled]);

    const handleMouseLeave = useCallback(() => {
      if (disabled) return;
      setIsHovered(false);
      timerRef.current = setTimeout(() => {}, 400);
    }, [disabled]);

    useEffect(() => {
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }, []);

    const isPrimary = variant === "primary";

    // Faster leave animation: height 0.25s, smaller delay 0.08s
    const overlayStyle: React.CSSProperties = isHovered
      ? {
          height: "100%",
          borderRadius: "0",
          transition: "height 0.5s cubic-bezier(0.77, 0, 0.175, 1), border-radius 0.25s ease-out",
        }
      : {
          height: "0%",
          borderRadius: "50% 50% 0 0 / 45% 45% 0 0",
          transition: [
            "height 0.25s cubic-bezier(0.55, 0, 0.95, 0.45) 0.08s",
            "border-radius 0.15s ease-out 0s",
          ].join(", "),
        };

    const overlayTextStyle: React.CSSProperties = isHovered
      ? {
          transform: "translateY(0)",
          transition: "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }
      : {
          transform: "translateY(100%)",
          transition: "transform 0.2s cubic-bezier(0.55, 0, 0.98, 0.52) 0.05s",
        };

    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(
          "relative overflow-hidden rounded-[9999px] font-medium tracking-[0.14px]",
          "inline-flex items-center justify-center whitespace-nowrap",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          "active:scale-[0.97] transition-transform duration-150",
          isPrimary
            ? "bg-foreground text-background dark:bg-el-dark-text dark:text-el-dark-bg"
            : "bg-el-warm-stone dark:bg-el-dark-surface text-foreground dark:text-el-dark-text border border-el-border/60 dark:border-el-dark-border/60",
          sizeMap[size],
          className
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        disabled={disabled}
        {...props}
      >
        <span
          className={cn(
            "relative z-[1] flex items-center justify-center w-full",
            isPrimary
              ? "text-background dark:text-el-dark-bg"
              : "text-foreground dark:text-el-dark-text"
          )}
        >
          {renderCharWrapped(children, false, false)}
        </span>

        <span
          className={cn(
            "absolute bottom-0 left-0 w-full z-[2]",
            "flex items-center justify-center overflow-hidden",
            isPrimary
              ? "bg-white dark:bg-el-dark-bg"
              : "bg-foreground dark:bg-el-dark-text"
          )}
          style={overlayStyle}
          aria-hidden="true"
        >
          <span
            className={cn(
              "flex items-center justify-center w-full",
              isPrimary
                ? "text-foreground dark:text-el-dark-bg"
                : "text-background dark:text-el-dark-bg"
            )}
            style={overlayTextStyle}
          >
            {renderCharWrapped(children, true, isHovered)}
          </span>
        </span>
      </Comp>
    );
  }
);

PillButton.displayName = "PillButton";

export default PillButton;
