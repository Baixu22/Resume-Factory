"use client";

import { useState, useEffect, useRef } from "react";

interface AnimatedFeatureProps {
  children: React.ReactNode;
  delay?: number;
}

/**
 * SSR-safe entrance animation for page sections.
 *
 * Strategy:
 * - On first page load: use IntersectionObserver to trigger CSS animation when visible.
 * - On locale/route changes (component remounts): show content immediately, no animation.
 *
 * IMPORTANT: Always renders a <div> wrapper to keep DOM structure consistent,
 * which prevents React insertBefore errors during route transitions.
 */

// Module-level flag: set after the first AnimatedFeature triggers on initial page load.
let _pageInitialized = false;

export default function AnimatedFeature({ children, delay = 0 }: AnimatedFeatureProps) {
  const skipAnimation = _pageInitialized;
  const [visible, setVisible] = useState(skipAnimation);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Already initialized (locale switch etc.) — show content immediately
    if (_pageInitialized) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          _pageInitialized = true;

          if (delay > 0) {
            setTimeout(() => setVisible(true), delay * 1000);
          } else {
            setVisible(true);
          }
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  // Always render a <div> wrapper to keep DOM structure stable
  return (
    <div
      ref={ref}
      className={
        skipAnimation
          ? "" // No animation class — just a plain wrapper
          : visible
            ? "animate-[feature-in_0.6s_cubic-bezier(0.16,1,0.3,1)_both]"
            : "opacity-0"
      }
      style={delay > 0 && visible && !skipAnimation ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
