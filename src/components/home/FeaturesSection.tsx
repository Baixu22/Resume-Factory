"use client";

import { useTranslations } from "@/i18n/compat/client";
import { lazy, Suspense, useState, useEffect } from "react";
import { ScrollStackItem } from "@/components/ScrollStack/ScrollStack";
import Image from "@/lib/image";

/* ── Lazy-load ScrollStack (depends on Lenis / browser APIs) ── */
const ScrollStack = lazy(() => import("@/components/ScrollStack/ScrollStack"));

/** Client-only wrapper: avoids SSR for ScrollStack (uses Lenis + browser APIs) */
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <>{children}</>;
}

/* ── Card definitions ── */
const cards = [
  { key: "ai", image: "/features/svg/polish.svg" },
  { key: "storage", image: "/features/svg/local-storage.svg" },
  { key: "preview", image: "/features/svg/export-formats.svg" },
  { key: "templates", image: "/features/svg/template-switch.svg" },
  { key: "sync", image: "/features/svg/resume-generate.svg" },
  { key: "analytics", image: "/features/svg/skills-chart.svg" },
  { key: "security", image: "/features/svg/ai-writing.svg" },
] as const;

type CardKey = (typeof cards)[number]["key"];

export default function FeaturesSection() {
  const t = useTranslations("home");

  return (
    <section className="py-24 md:py-32 bg-el-light dark:bg-el-dark-surface overflow-hidden">
      <div className="container mx-auto px-6 max-w-[1100px]">
        {/* ── Section header ── */}
        <div className="text-center mb-16 md:mb-20">
          <div className="font-mono text-[12px] font-medium text-el-warm-gray dark:text-el-dark-warm mb-3">
            01 / Features
          </div>
          <h2 className="text-[36px] md:text-[48px] font-display font-light tracking-tight leading-[1.17] text-foreground mb-6">
            {t("features.title")}
          </h2>
          <p className="text-[18px] text-el-dark-gray dark:text-el-dark-muted max-w-[520px] mx-auto leading-[1.60] tracking-[0.18px]">
            {t("features.subtitle")}
          </p>
        </div>

        {/* ── Scroll-driven feature cards ── */}
        <ClientOnly>
          <Suspense fallback={null}>
            <ScrollStack
              useWindowScroll
              itemDistance={80}
              itemScale={0.04}
              itemStackDistance={24}
              stackPosition="15%"
              scaleEndPosition="8%"
              baseScale={0.88}
              className="max-w-[960px] mx-auto"
            >
              {cards.map((card) => (
                <ScrollStackItem key={card.key}>
                  <FeatureCard cardKey={card.key} image={card.image} t={t} />
                </ScrollStackItem>
              ))}
            </ScrollStack>
          </Suspense>
        </ClientOnly>
      </div>
    </section>
  );
}

/* ── Individual feature card ── */
function FeatureCard({
  cardKey,
  image,
  t,
}: {
  cardKey: CardKey;
  image: string;
  t: ReturnType<typeof useTranslations>;
}) {
  const badge = t(`features.${cardKey}.badge` as Parameters<typeof t>[0]);
  const title = t(`features.${cardKey}.title` as Parameters<typeof t>[0]);
  const description = t(
    `features.${cardKey}.description` as Parameters<typeof t>[0]
  );

  /* Collect sidebar-style items */
  const items: { title: string; desc?: string }[] = [];
  let i = 1;
  while (true) {
    try {
      const itemTitle = t(
        `features.${cardKey}.item${i}` as Parameters<typeof t>[0]
      );
      if (!itemTitle || itemTitle === `features.${cardKey}.item${i}`) break;
      let desc: string | undefined;
      try {
        const d = t(
          `features.${cardKey}.item${i}_description` as Parameters<typeof t>[0]
        );
        desc = d === `features.${cardKey}.item${i}_description` ? undefined : d;
      } catch {
        /* no description */
      }
      items.push({ title: itemTitle, desc });
    } catch {
      break;
    }
    i++;
  }

  return (
    <div
      className="
        mx-auto rounded-lg shadow-lg overflow-hidden
        bg-[#F7F5F0] dark:bg-[#1e1e1e]
        border border-[#E5E2DB] dark:border-[#333]
        cursor-default
      "
      style={{ height: "100%" }}
    >
      <div className="flex h-full">
        {/* ── Left: Text content ── */}
        <div className="flex-1 flex flex-col justify-center px-10 py-10 md:px-14 md:py-12">
          {/* Badge */}
          <span
            className="
              inline-block self-start
              text-[11px] font-semibold tracking-[0.08em] uppercase
              px-3 py-1 rounded-full
              bg-[#E8E5DE] dark:bg-[#2a2a2a]
              text-[#6B6560] dark:text-[#999]
              mb-5
            "
          >
            {badge}
          </span>

          {/* Title */}
          <h3
            className="
              text-[26px] md:text-[32px] font-display font-semibold
              text-[#1A1A1A] dark:text-[#E8E8E8]
              leading-[1.2] tracking-[-0.02em]
              mb-4
            "
          >
            {title}
          </h3>

          {/* Description */}
          <p
            className="
              text-[14px] md:text-[15px] leading-[1.7]
              text-[#6B6560] dark:text-[#999]
              max-w-[420px] mb-6
            "
          >
            {description}
          </p>

          {/* Feature items */}
          {items.length > 0 && (
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span
                    className="
                      mt-[6px] w-[5px] h-[5px] rounded-full shrink-0
                      bg-[#9E9890] dark:bg-[#666]
                    "
                  />
                  <div>
                    <span className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#ddd]">
                      {item.title}
                    </span>
                    {item.desc && (
                      <span className="text-[12px] text-[#8A8580] dark:text-[#777] ml-1.5">
                        — {item.desc}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: SVG illustration ── */}
        <div
          className="
            hidden md:flex
            w-[320px] lg:w-[380px] shrink-0
            items-center justify-center
            bg-[#EDEAE4] dark:bg-[#252525]
            border-l border-[#E5E2DB] dark:border-[#333]
            relative
          "
        >
          {/* Subtle decorative circle */}
          <div
            className="
              absolute top-8 right-8 w-[120px] h-[120px] rounded-full
              bg-[#E0DDD6] dark:bg-[#2e2e2e] opacity-60
            "
          />
          <div
            className="
              relative z-[1] w-[200px] h-[200px] lg:w-[240px] lg:h-[240px]
            "
          >
            <Image
              src={image}
              alt={title}
              fill
              className="object-contain p-4"
              sizes="380px"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
