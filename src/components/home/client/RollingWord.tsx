"use client";

import { useState, useEffect, useRef, useMemo } from "react";

interface RollingWordProps {
  words: string[];
  currentIndex: number;
  className?: string;
  highlightClassName?: string;
}

const ANIM_DURATION = 380;

/**
 * SlotRollingWord: 中文逐字老虎机翻牌效果
 * 每个字符位置是一个"插槽"，旧字在上新字在下，
 * 切换时整列向上平移，旧字滚出顶部，新字从下方滚入，
 * 从左到右依次触发，带 stagger 延迟，视觉上像波浪式翻牌。
 */
export default function RollingWord({
  words,
  currentIndex,
  className = "",
  highlightClassName = "",
}: RollingWordProps) {
  const [prevIndex, setPrevIndex] = useState(currentIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const safePrev = prevIndex % words.length;
  const safeCurr = currentIndex % words.length;
  const prevWord = words[safePrev];
  const currWord = words[safeCurr];

  const oldWord = isAnimating ? prevWord : currWord;
  const newWord = isAnimating ? currWord : currWord;

  const maxLen = Math.max(oldWord.length, newWord.length, 1);

  const stagger = useMemo(() => {
    const maxTotalStagger = 350;
    return Math.min(90, maxTotalStagger / Math.max(maxLen, 1));
  }, [maxLen]);

  const widestWord = useMemo(
    () => words.reduce((a, b) => (a.length > b.length ? a : b), ""),
    [words]
  );

  useEffect(() => {
    if (currentIndex !== prevIndex) {
      const oWord = words[prevIndex % words.length];
      const nWord = words[currentIndex % words.length];
      const len = Math.max(oWord.length, nWord.length, 1);
      const s = Math.min(90, 350 / len);
      const totalDuration = ANIM_DURATION + s * (len - 1) + 80;

      setIsAnimating(true);

      timerRef.current = setTimeout(() => {
        setPrevIndex(currentIndex);
        setIsAnimating(false);
      }, totalDuration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, prevIndex, words]);

  if (words.length <= 1) {
    return (
      <span className={`${className} ${highlightClassName}`}>
        {words[0]}
      </span>
    );
  }

  return (
    <span className={`inline-flex overflow-hidden align-bottom relative ${className}`}>
      <span className="invisible" aria-hidden="true">
        {widestWord}
      </span>
      <span className="absolute inset-0 flex items-center" aria-live="polite">
        {Array.from({ length: maxLen }).map((_, i) => {
          const oldChar = oldWord[i] || "";
          const newChar = newWord[i] || "";

          return (
            <span
              key={i}
              className="relative inline-block overflow-hidden align-bottom"
              style={{ lineHeight: "inherit" }}
            >
              <span className="invisible" aria-hidden="true">
                {oldChar || newChar || "M"}
              </span>
              <span
                className={highlightClassName}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  display: "flex",
                  flexDirection: "column",
                  lineHeight: "inherit",
                  transform: isAnimating ? "translateY(-50%)" : "translateY(0)",
                  transition: isAnimating
                    ? `transform ${ANIM_DURATION}ms cubic-bezier(0.33, 1, 0.68, 1) ${i * stagger}ms`
                    : "none",
                }}
              >
                <span style={{ lineHeight: "inherit" }}>{oldChar}</span>
                <span style={{ lineHeight: "inherit" }}>{newChar}</span>
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
