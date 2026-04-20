"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/compat/client";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { getLocaleFromPathname, replacePathLocale } from "@/i18n/runtime";

const localeLabel: Record<string, string> = {
  zh: "中",
  en: "EN",
};

/** Base selector for translatable text elements */
const TEXT_SELECTOR =
  "h1, h2, h3, h4, h5, h6, p, a, li, label, summary, dt, dd, blockquote, td, th";

/** Elements to exclude — they keep their shape during locale switch */
const EXCLUDE_SELECTOR = "button, a[role='button'], [data-locale-skip]";

/** Get text elements excluding interactive elements (buttons, etc.) */
function getTextElements(container: HTMLElement): Element[] {
  const all = container.querySelectorAll(TEXT_SELECTOR);
  const excludeSet = new Set(container.querySelectorAll(EXCLUDE_SELECTOR));
  // Also add children of excluded elements
  const skipSet = new Set<Element>();
  excludeSet.forEach((el) => {
    skipSet.add(el);
    el.querySelectorAll("*").forEach((child) => skipSet.add(child));
  });
  return Array.from(all).filter((el) => !skipSet.has(el));
}

export default function LanguageSwitch() {
  const locale = useLocale();
  const navigate = useNavigate();
  const pathname = useLocation({
    select: (location) => location.pathname,
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const nextLocale = locale === "zh" ? "en" : "zh";

  const handleSwitch = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    const container = document.getElementById("landing-content");
    if (!container) {
      doNavigate();
      setIsTransitioning(false);
      return;
    }

    const textEls = getTextElements(container);

    // Step 1: Animate text elements — fade out with blur
    const exitAnimations: Animation[] = [];
    textEls.forEach((el, i) => {
      const delay = Math.min(i * 3, 40);
      const anim = (el as HTMLElement).animate(
        [
          { opacity: 1, filter: "blur(0px)" },
          { opacity: 0, filter: "blur(4px)" },
        ],
        {
          duration: 160,
          delay,
          easing: "ease-in",
          fill: "forwards",
        }
      );
      exitAnimations.push(anim);
    });

    // Step 2: When the last animation finishes, navigate
    const lastAnim = exitAnimations[exitAnimations.length - 1];
    if (lastAnim) {
      lastAnim.onfinish = () => {
        // Cancel ALL exit animations before navigating so React finds
        // a clean DOM tree (fill:forwards keeps synthetic styles alive
        // which can cause insertBefore errors during route transition)
        exitAnimations.forEach((a) => a.cancel());
        doNavigate();
      };
    } else {
      doNavigate();
    }
  }, [isTransitioning, nextLocale, pathname, navigate]);

  const doNavigate = useCallback(() => {
    // Set flag so the enter animation knows to play
    sessionStorage.setItem("locale-switching", "1");
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000`;
    const currentPathLocale = getLocaleFromPathname(pathname);
    if (currentPathLocale) {
      navigate({ to: replacePathLocale(pathname, nextLocale) });
    }
  }, [nextLocale, pathname, navigate]);

  // When locale changes (new page mounted), play enter animation
  useEffect(() => {
    const fromLocaleSwitch = sessionStorage.getItem("locale-switching");
    if (!fromLocaleSwitch) {
      setIsTransitioning(false);
      return;
    }

    sessionStorage.removeItem("locale-switching");

    const container = document.getElementById("landing-content");
    if (!container) {
      setIsTransitioning(false);
      return;
    }

    const textEls = getTextElements(container);

    // Cancel any lingering exit animations
    textEls.forEach((el) => {
      const animations = (el as HTMLElement).getAnimations();
      animations.forEach((a) => a.cancel());
    });

    // Step 3: Animate text elements — fade in with blur
    const enterAnimations: Animation[] = [];
    textEls.forEach((el, i) => {
      const delay = Math.min(i * 3, 40);
      const anim = (el as HTMLElement).animate(
        [
          { opacity: 0, filter: "blur(4px)" },
          { opacity: 1, filter: "blur(0px)" },
        ],
        {
          duration: 240,
          delay,
          easing: "ease-out",
          fill: "forwards",
        }
      );
      enterAnimations.push(anim);
    });

    // Clean up when last animation finishes
    const lastAnim = enterAnimations[enterAnimations.length - 1];
    if (lastAnim) {
      lastAnim.onfinish = () => {
        // Cancel all to remove fill:forwards, letting elements return to natural state
        enterAnimations.forEach((a) => a.cancel());
        setIsTransitioning(false);
      };
    } else {
      setIsTransitioning(false);
    }
  }, [locale]);

  return (
    <button
      onClick={handleSwitch}
      disabled={isTransitioning}
      className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-semibold tracking-wide text-foreground/60 hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.07] dark:active:bg-white/[0.09] transition-colors duration-150 outline-none select-none disabled:opacity-50 disabled:pointer-events-none"
      aria-label={`Switch to ${nextLocale === "zh" ? "Chinese" : "English"}`}
    >
      {localeLabel[locale]}
    </button>
  );
}
