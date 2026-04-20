"use client";

import * as React from "react";

/**
 * SVG filter definitions for liquid distortion effect.
 * Placed inside each AlertDialog via AlertDialogContent.
 *
 * Two filters:
 * - liquid-filter-action: seed=13 (for confirm/action buttons)
 * - liquid-filter-cancel: seed=10 (for cancel buttons)
 *
 * The feDisplacementMap scale is animated via requestAnimationFrame
 * in AlertDialogLiquidFooter (0 → 46 on hover, 46 → 0 on leave).
 * The feTurbulence baseFrequency oscillates for organic feel.
 */
function LiquidFilters() {
  return (
    <svg
      className="pointer-events-none absolute h-0 w-0"
      aria-hidden="true"
    >
      <defs>
        <filter id="liquid-filter-action">
          <feTurbulence
            baseFrequency="0.005 0.01"
            numOctaves="1"
            result="noise"
            type="fractalNoise"
            seed="13"
          />
          <feDisplacementMap
            in2="noise"
            in="SourceGraphic"
            scale="0"
          />
        </filter>
        <filter id="liquid-filter-cancel">
          <feTurbulence
            baseFrequency="0.005 0.01"
            numOctaves="1"
            result="noise"
            type="fractalNoise"
            seed="10"
          />
          <feDisplacementMap
            in2="noise"
            in="SourceGraphic"
            scale="0"
          />
        </filter>
      </defs>
    </svg>
  );
}

export { LiquidFilters };
