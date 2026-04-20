"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "@/i18n/compat/client";
import RollingWord from "./RollingWord";
import RotatingText from "@/components/RotatingText/RotatingText";

const WORD_ROTATION_INTERVAL = 4500;

export default function HeroRollingTitle() {
  const t = useTranslations("home");
  const locale = useLocale();

  const wordPairs = t.raw("hero.wordPairs") as string[][];
  const titlePrefix = t("hero.titlePrefix");
  const wordConnector = t("hero.wordConnector");

  const isEn = locale === "en";

  // Unified index for synchronized rolling (only used by Chinese slot mode)
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    if (!wordPairs || wordPairs.length <= 1) return;
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % wordPairs.length);
    }, WORD_ROTATION_INTERVAL);
    return () => clearInterval(timer);
  }, [wordPairs]);

  if (!wordPairs || wordPairs.length === 0) return null;

  // ── 英文模式：两行布局，and 固定第二行左对齐 ──
  if (isEn) {
    const firstWords = wordPairs.map((pair) => pair[0]);
    const secondWords = wordPairs.map((pair) => pair[1]);

    return (
      <h1 className="text-[48px] md:text-[64px] font-display font-light tracking-[-0.96px] leading-[1.15] mb-6 text-foreground">
        {/* 第一行：前缀 + 第一个轮播词 */}
        <span className="block">
          {titlePrefix}
          <RotatingText
            texts={firstWords}
            mainClassName="text-primary"
            splitLevelClassName="overflow-hidden"
            elementLevelClassName="inline-block"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-120%", opacity: 0 }}
            staggerDuration={0.035}
            staggerFrom="first"
            transition={{ type: "spring", damping: 25, stiffness: 150 }}
            rotationInterval={WORD_ROTATION_INTERVAL}
          />
        </span>
        {/* 第二行：and + 第二个轮播词，固定左对齐 */}
        <span className="block">
          <span>{wordConnector}</span>
          <RotatingText
            texts={secondWords}
            mainClassName="text-primary"
            splitLevelClassName="overflow-hidden"
            elementLevelClassName="inline-block"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-120%", opacity: 0 }}
            staggerDuration={0.035}
            staggerFrom="first"
            transition={{ type: "spring", damping: 25, stiffness: 150 }}
            rotationInterval={WORD_ROTATION_INTERVAL}
          />
        </span>
      </h1>
    );
  }

  // ── 中文模式：使用 RollingWord 老虎机逐字滚动 ──
  return (
    <h1 className="text-[48px] md:text-[64px] font-display font-light tracking-[-0.96px] leading-[1.08] mb-6 text-foreground">
      {titlePrefix}
      <RollingWord
        words={wordPairs.map((pair) => pair[0])}
        currentIndex={wordIndex}
        highlightClassName="text-primary"
        mode="slot"
      />
      <span>{wordConnector}</span>
      <RollingWord
        words={wordPairs.map((pair) => pair[1])}
        currentIndex={wordIndex}
        highlightClassName="text-primary"
        mode="slot"
      />
    </h1>
  );
}
