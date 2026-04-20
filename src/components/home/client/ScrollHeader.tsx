"use client";

import { useState, useEffect } from "react";
import { useScroll, useSpring } from "framer-motion";

// Module-level flag: shared across all header components in the same JS runtime.
// Prevents entrance animations from replaying on route/locale changes.
let _headerAnimated = false;

export function hasHeaderAnimated() {
  return _headerAnimated;
}

export function markHeaderAnimated() {
  _headerAnimated = true;
}

interface ScrollHeaderProps {
  children: React.ReactNode;
}

export default function ScrollHeader({ children }: ScrollHeaderProps) {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  const smoothScrollY = useSpring(scrollY, { stiffness: 200, damping: 30 });

  useEffect(() => {
    if (!_headerAnimated) {
      setShouldAnimate(true);
      _headerAnimated = true;
    }

    const unsubscribe = smoothScrollY.on("change", (latest) => {
      setIsScrolled(latest > 10);
    });

    return () => {
      unsubscribe();
    };
  }, [smoothScrollY]);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-out ${
        shouldAnimate ? "animate-[header-in_0.6s_cubic-bezier(0.16,1,0.3,1)_both]" : ""
      } ${
        isScrolled
          ? "bg-white/80 dark:bg-el-dark-bg/85 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70 dark:supports-[backdrop-filter]:bg-el-dark-bg/80 border-b border-black/[0.04] dark:border-white/[0.06] shadow-[0_1px_0_0_rgba(0,0,0,0.03),0_2px_12px_-4px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_0_0_rgba(255,255,255,0.03),0_2px_12px_-4px_rgba(0,0,0,0.3)]"
          : "bg-transparent border-b border-transparent shadow-none"
      }`}
    >
      {/* Inner refraction edge — visible only when scrolled */}
      <div
        className={`absolute inset-x-0 top-0 h-px transition-opacity duration-300 ${
          isScrolled
            ? "opacity-100 bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent"
            : "opacity-0"
        }`}
      />
      {children}
    </header>
  );
}
