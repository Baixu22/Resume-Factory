import { useMemo, useRef } from "react";

const MM_TO_PX = 3.78;
const A4_HEIGHT_PX = 297 * MM_TO_PX;
// 最多只允许缩小到 90%，保证文字可读性和美观
const MIN_SCALE = 0.9;
// 当 scaleFactor 与 1 的差距小于此值时，直接 snap 到 1，避免无意义的微小缩放导致抽搐
const SCALE_SNAP_THRESHOLD = 0.02;

interface UseAutoOnePageOptions {
  contentHeight: number;
  pagePadding: number;
  enabled: boolean;
}

interface UseAutoOnePageResult {
  scaleFactor: number;
  isScaled: boolean;
  /** 内容过多，即使缩放到下限也无法完美一页 */
  cannotFit: boolean;
}

export function useAutoOnePage({
  contentHeight,
  pagePadding,
  enabled,
}: UseAutoOnePageOptions): UseAutoOnePageResult {
  // Keep the last stable scaleFactor to prevent jitter (oscillation between two close values)
  const lastStableScaleRef = useRef(1);

  return useMemo(() => {
    if (!enabled || contentHeight <= 0) {
      lastStableScaleRef.current = 1;
      return { scaleFactor: 1, isScaled: false, cannotFit: false };
    }

    // A4 可用内容高度 = A4 总高度 - 上下页边距
    const availableHeight = A4_HEIGHT_PX - 2 * pagePadding;

    // 实际内容高度（去掉 #resume-preview 的上下 padding）
    const actualContentHeight = contentHeight - 2 * pagePadding;

    if (actualContentHeight <= availableHeight) {
      // 内容未超出一页，不需要缩放
      lastStableScaleRef.current = 1;
      return { scaleFactor: 1, isScaled: false, cannotFit: false };
    }

    const idealScale = availableHeight / actualContentHeight;

    // Snap to 1 if the scale is very close — prevents micro-oscillation
    let finalScale: number;
    if (idealScale >= 1 - SCALE_SNAP_THRESHOLD) {
      finalScale = 1;
    } else if (idealScale >= MIN_SCALE) {
      finalScale = idealScale;
    } else {
      finalScale = MIN_SCALE;
    }

    const isScaled = finalScale < 1;
    const cannotFit = idealScale < MIN_SCALE;

    // Stability check: if the new scale is very close to the last stable scale,
    // keep the last one to prevent layout thrashing
    const lastStable = lastStableScaleRef.current;
    if (isScaled && lastStable < 1 && Math.abs(finalScale - lastStable) < 0.005) {
      finalScale = lastStable;
    } else {
      lastStableScaleRef.current = finalScale;
    }

    return { scaleFactor: finalScale, isScaled, cannotFit };
  }, [contentHeight, pagePadding, enabled]);
}
