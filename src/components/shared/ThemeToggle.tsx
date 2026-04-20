"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const ThemeToggle = ({ children }: { children?: React.ReactNode }) => {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const overlayRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  const handleToggle = () => {
    if (!mounted || isTransitioning) return;

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (doc.startViewTransition) {
      // Use View Transition API for modern browsers
      const transition = doc.startViewTransition(() => {
        setTheme(isDark ? "light" : "dark");
      });

      transition.ready.then(() => {
        // Light → Dark: new (dark) view sweeps from LEFT to RIGHT
        // Dark → Light: new (light) view sweeps from RIGHT to LEFT
        document.documentElement.animate(
          {
            clipPath: isDark
              ? [
                "inset(0 0 0 100%)", // hidden from left side
                "inset(0 0% 0 0)",   // fully visible
              ]
              : [
                "inset(0 100% 0 0)", // hidden from right side
                "inset(0 0% 0 0)",   // fully visible
              ],
          },
          {
            duration: 500,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      });
    } else {
      // Fallback: overlay animation for browsers without View Transition API
      const el = overlayRef.current;
      if (!el) return;
      setIsTransitioning(true);

      if (!isDark) {
        // Light → Dark: black overlay from left to right
        el.style.backgroundColor = "#0a0a0a";
        el.style.opacity = "1";

        const slideIn = el.animate(
          [
            { transform: "translateX(-100%)" },
            { transform: "translateX(0)" },
          ],
          { duration: 500, easing: "ease-in-out", fill: "forwards" }
        );

        slideIn.onfinish = () => {
          setTheme("dark");
          requestAnimationFrame(() => {
            const fadeOut = el.animate(
              [{ opacity: 1 }, { opacity: 0 }],
              { duration: 300, easing: "ease-in-out", fill: "forwards" }
            );
            fadeOut.onfinish = () => {
              el.style.opacity = "0";
              setIsTransitioning(false);
            };
          });
        };
      } else {
        // Dark → Light: white overlay from right to left
        el.style.backgroundColor = "#ffffff";
        el.style.opacity = "1";

        const slideIn = el.animate(
          [
            { transform: "translateX(100%)" },
            { transform: "translateX(0)" },
          ],
          { duration: 500, easing: "ease-in-out", fill: "forwards" }
        );

        slideIn.onfinish = () => {
          setTheme("light");
          requestAnimationFrame(() => {
            const fadeOut = el.animate(
              [{ opacity: 1 }, { opacity: 0 }],
              { duration: 300, easing: "ease-in-out", fill: "forwards" }
            );
            fadeOut.onfinish = () => {
              el.style.opacity = "0";
              setIsTransitioning(false);
            };
          });
        };
      }
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <>
      {/* Fallback overlay for browsers without View Transition API */}
      <div
        ref={overlayRef}
        className="theme-transition-overlay"
        style={{ opacity: 0 }}
      />

      {children ? (
        <div onClick={handleToggle} className="cursor-pointer">
          {children}
        </div>
      ) : (
        <button
          onClick={handleToggle}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-background/60 shadow-[inset_0_1px_0_0_hsl(var(--background))] hover:border-foreground/30 hover:bg-accent/60 transition-all duration-200"
          aria-label="Toggle theme"
        >
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </button>
      )}
    </>
  );
};

export default ThemeToggle;
