"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useMotionValue, useSpring, useTransform } from "framer-motion";
import { usePathname } from "@/lib/navigation";
import { useTranslations } from "@/i18n/compat/client";
import Logo from "@/components/shared/Logo";
import { hasHeaderAnimated, markHeaderAnimated } from "./ScrollHeader";

export default function LogoPill() {
  const t = useTranslations("home");
  const pathname = usePathname();
  const locale = pathname.split("/")[1];

  const ref = useRef<HTMLAnchorElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (!hasHeaderAnimated()) {
      setShouldAnimate(true);
      markHeaderAnimated();
    }
  }, []);

  // Magnetic micro-physics — only transform values, no React state re-renders
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 150, damping: 15, mass: 0.1 };
  const magnetX = useSpring(useTransform(mouseX, (v) => v * 0.15), springConfig);
  const magnetY = useSpring(useTransform(mouseY, (v) => v * 0.15), springConfig);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      mouseX.set(e.clientX - centerX);
      mouseY.set(e.clientY - centerY);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  }, [mouseX, mouseY]);

  return (
    <a
      ref={ref}
      href={`/${locale}/`}
      onClick={(e) => {
        e.preventDefault();
        window.location.href = `/${locale}/`;
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        x: magnetX,
        y: magnetY,
      }}
      className={`
        group relative
        inline-flex items-center gap-4
        pl-5 pr-7 py-2.5
        rounded-full
        bg-white/80 dark:bg-white/[0.06]
        backdrop-blur-sm
        border border-black/[0.06] dark:border-white/[0.08]
        shadow-[0_1px_2px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.7)]
        dark:shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.04)]
        transition-[box-shadow,border-color] duration-300 ease-out
        hover:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.7)]
        dark:hover:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.04)]
        hover:border-black/[0.1] dark:hover:border-white/[0.14]
        active:scale-[0.98]
        no-underline
        ${shouldAnimate ? "animate-[logo-in_0.5s_cubic-bezier(0.16,1,0.3,1)_0.1s_both]" : ""}
      `}
    >
      {/* Inner top refraction line */}
      <span
        className="absolute inset-x-[1px] top-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Hover glow ring */}
      <span
        className={`absolute inset-0 rounded-full pointer-events-none transition-opacity duration-300 ${
          isHovered
            ? "opacity-100 shadow-[inset_0_0_12px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_0_12px_rgba(255,255,255,0.04)]"
            : "opacity-0"
        }`}
        aria-hidden="true"
      />

      <Logo
        size={28}
        className="shrink-0 text-foreground transition-transform duration-300 group-hover:scale-105"
      />

      {/* Title: fixed min-width prevents layout shift between locales */}
      <span className="font-sans text-[15px] font-semibold tracking-[0.02em] text-foreground/90 transition-colors duration-200 group-hover:text-foreground min-w-[56px] whitespace-nowrap">
        {t("header.title")}
      </span>
    </a>
  );
}
