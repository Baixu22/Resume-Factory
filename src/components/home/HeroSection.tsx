"use client";

import { useTranslations } from "@/i18n/compat/client";
import { lazy, Suspense, memo, useEffect, useRef, useState, useCallback } from "react";
import PillButton from "@/components/shared/PillButton";
import { ArrowRight, Play } from "lucide-react";
import ScrollBackground from "./client/ScrollBackground";
import AnimatedFeature from "./client/AnimatedFeature";
import HeroRollingTitle from "./client/HeroRollingTitle";
import GoDashboard from "./GoDashboard";
import { useDatabase } from "@/components/DatabaseProvider";
import { VisitService } from "@/lib/services/VisitService";
import { saveClientDatabase } from "@/lib/database/client/init";

/* Ribbons uses WebGL (ogl) — only load on client */
const Ribbons = lazy(() => import("@/components/Ribbons/Ribbons"));

/* ─────────────────────────── Fold Showcase (i18n) ─────────────────────────── */
interface FoldTexts {
  stamp: string;
  footerLeft: string;
  backText: string;
  titleLine1: string;
  titleLine2: string;
  titleLine3: string;
  subtitle: string;
  producerLabel: string;
  workshopName: string;
  statusLabel: string;
  statusValue: string;
  mobileTitle: string;
}

function FolderShowcase({ t }: { t: ReturnType<typeof useTranslations> }) {
  const fold = t.raw("hero.fold") as unknown as FoldTexts;

  return (
    <div className="relative flex items-center justify-center [perspective:1500px] [transform-style:preserve-3d] py-20 px-4">
      {/* ── Wrapper for positioning both layers ── */}
      <div className="relative w-[420px] h-[540px] hidden sm:block">

        {/* Document Preview – right/back layer */}
        <div
          className="absolute top-6 left-1/2 w-[360px] min-h-[500px] rounded-lg bg-white p-8 sm:p-9 z-0"
          style={{
            boxShadow: "-10px 20px 45px rgba(0,0,0,.2), 0 4px 15px rgba(0,0,0,.08)",
            transform: "rotateY(-8deg) rotate(3deg) translateX(0%) translateY(30px) translateZ(-100px)",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Stamp circle */}
          <div
            className="absolute top-7 right-7 w-[85px] h-[85px] border-2 border-dashed border-stone-300 rounded-full flex items-center justify-center text-[8px] leading-[1.5] tracking-wider text-stone-400 uppercase"
            style={{ transform: "rotate(12deg)" }}
            dangerouslySetInnerHTML={{ __html: fold.stamp }}
          />

          {/* Skeleton header */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b-[1.5px] border-stone-100">
            <div className="w-[46px] h-[46px] rounded-full bg-gradient-to-br from-stone-200 to-stone-300 shrink-0" />
            <div className="flex-1">
              <div className="h-[18px] w-[65%] bg-gradient-to-r from-stone-700 to-stone-500 rounded mb-2" />
              <div className="h-[9px] w-[45%] bg-gradient-to-r from-stone-300 via-stone-200 to-transparent rounded-[3px]" />
            </div>
          </div>

          {/* About section */}
          <SkeletonSection />
          {/* Experience section */}
          <SkeletonSection hasItems>
            <SkeletonItem />
            <SkeletonItem longLine />
          </SkeletonSection>
          {/* Education section */}
          <SkeletonSection hasItems>
            <SkeletonItem />
          </SkeletonSection>
          {/* Skills section */}
          <div className="mb-7">
            <div className="inline-block h-[10px] w-[60px] bg-gradient-to-r from-stone-300 via-stone-200 to-transparent rounded-[3px] mb-3" />
            <div className="flex flex-wrap gap-2">
              {[55, 70, 50, 62].map((w, i) => (
                <div key={i} className="h-[18px] rounded-[10px] bg-stone-100" style={{ width: w }} />
              ))}
            </div>
          </div>

          {/* Footer note */}
          <div className="absolute bottom-4 left-8 right-8 pt-3 border-t border-stone-100 flex justify-between text-[8px] tracking-widest uppercase text-stone-300">
            <span>{fold.footerLeft}</span>
            <span>&#128206;</span>
          </div>
        </div>

        {/* Folder Back – dark green layer */}
        <div
          className="absolute top-[-22px] left-1/2 w-[400px] h-[520px] rounded-xl z-[1]"
          style={{
            background: "linear-gradient(135deg,#2d4a3e 0%,#1a3329 100%)",
            transform: "rotateY(15deg) translateX(-30%) translateZ(-70px)",
            boxShadow: "-12px 18px 40px rgba(0,0,0,.3), inset 0 0 30px rgba(255,255,255,.05)",
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className="absolute right-7 top-1/2 -translate-y-1/2 text-white/30 text-[11px] tracking-[3px] uppercase [writing-mode:vertical-rl] [text-orientation:mixed]"
            dangerouslySetInnerHTML={{ __html: fold.backText }}
          />
        </div>

        {/* Folder Main – tan front layer */}
        <div
          className="absolute top-0 left-0 w-full h-full rounded-[14px] z-[3] flex flex-col items-center pt-20"
          style={{
            background: "linear-gradient(145deg,#d4b896 0%,#c4a57a 100%)",
            transform: "rotateY(-4deg)",
            boxShadow: "0 30px 70px rgba(0,0,0,.28), 0 12px 35px rgba(0,0,0,.18), inset 0 2px 0 rgba(255,255,255,.2), inset 0 -3px 10px rgba(0,0,0,.06)",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Handle */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[140px] h-[85px] bg-[#f5f3ef] rounded-b-[44px]" style={{ boxShadow: "inset 0 6px 18px rgba(0,0,0,.08)" }}>
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[48px] h-[7px] bg-[#d4c5b0] rounded-sm" />
          </div>

          {/* Title area */}
          <h2 className="text-left self-start ml-2.5 mt-3 font-serif text-[44px] font-medium text-[#3d3428] leading-[1.15] tracking-tight">
            {fold.titleLine1}<br />{fold.titleLine2}<br />{fold.titleLine3}
          </h2>
          <p className="self-start ml-2.5 mt-1.5 font-serif text-[17px] text-[#5a4d3a]">{fold.subtitle}</p>

          {/* Document icon (CSS-only) */}
          <div className="mt-7 mx-auto w-[50px] h-[64px] border-2 border-[#8b7760] rounded relative opacity-55">
            <div className="absolute top-4 left-3 right-3 h-[2px] bg-[#8b7760]" style={{ boxShadow: "0 8px 0 #8b7760, 0 16px 0 #8b7760, 0 24px 0 #8b7760" }} />
            <div className="absolute bottom-3 right-3 w-[14px] h-[14px] border-2 border-[#8b7760] rounded-full" />
          </div>

          {/* Workshop info */}
          <p className="font-serif text-[15px] text-[#6d5d47] italic mt-5">{fold.producerLabel}</p>
          <p className="font-serif text-[26px] text-[#3d3428] italic mt-0.5 leading-snug">{fold.workshopName}</p>

          {/* Status sticker */}
          <div
            className="absolute bottom-[100px] left-[28px] bg-[#f0ede8] px-6 py-4"
            style={{
              transform: "rotate(-7deg)",
              boxShadow: "0 5px 18px rgba(0,0,0,.14)",
              border: "1px solid #e0ddd6",
            }}
          >
            <p className="text-[8px] tracking-[1.5px] uppercase text-stone-500 mb-1.5">{fold.statusLabel}</p>
            <p className="text-[18px] font-bold text-stone-800 tracking-wide">{fold.statusValue}</p>
          </div>

        </div>
      </div>

      {/* ── Mobile fallback: simple stacked view ── */}
      <div className="sm:hidden w-full max-w-[380px]">
        <div className="rounded-[14px] bg-gradient-to-br from-[#d4b896] to-[#c4a57a] p-8 pt-16 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[72px] bg-[#f5f3ef] rounded-b-[40px]" style={{ boxShadow: "inset 0 5px 15px rgba(0,0,0,.08)" }} />

          <h2 className="font-serif text-[36px] font-medium text-[#3d3428] leading-[1.15] tracking-tight">
            {fold.mobileTitle}
          </h2>
          <p className="font-serif text-[16px] text-[#5a4d3a] mt-1">{fold.subtitle}</p>
          <p className="font-serif text-[15px] text-[#6d5d47] italic mt-5">{fold.producerLabel} &middot; {fold.workshopName}</p>

          <div className="mt-6 bg-[#f0ede8] inline-block px-5 py-3 rounded rotate-[-3deg] shadow">
            <p className="text-[8px] tracking-[1.5px] uppercase text-stone-500">{fold.statusLabel}</p>
            <p className="text-[17px] font-bold text-stone-800">{fold.statusValue}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton helpers ── */
function SkeletonSection({ children, hasItems: _hasItems }: { children?: React.ReactNode; hasItems?: boolean }) {
  return (
    <div className="mb-6">
      <div className="inline-block h-[10px] w-[60px] bg-gradient-to-r from-stone-300 via-stone-200 to-transparent rounded-[3px] mb-3" />
      {children || (
        <>
          <div className="h-[8px] w-full bg-gradient-to-r from-[#e0dbd4] via-[#e8e4df] to-[#f0ede9] rounded-[3px] mb-2" />
          <div className="h-[8px] w-[90%] bg-gradient-to-r from-[#e0dbd4] via-[#e8e4df] to-[#f0ede9] rounded-[3px] mb-2" />
          <div className="h-[8px] w-[72%] bg-gradient-to-r from-[#e0dbd4] via-[#e8e4df] to-[#f0ede9] rounded-[3px]" />
        </>
      )}
    </div>
  );
}

function SkeletonItem({ longLine = false }: { longLine?: boolean }) {
  return (
    <div className="mb-4 pl-3 border-l-2 border-stone-100">
      <div className="flex justify-between items-center mb-1.5">
        <div className="h-[10px] w-[45%] bg-gradient-to-r from-[#c5bfb5] to-[#d4cfc5] rounded-[3px]" />
        <div className="h-[8px] w-[27%] bg-gradient-to-r from-stone-300 to-stone-200 rounded-[3px]" />
      </div>
      <div className={`h-[8px] ${longLine ? "w-[75%]" : "w-[52%]"} bg-gradient-to-r from-[#e0dbd4] via-[#e8e4df] to-[#f0ede9] rounded-[3px] mb-1.5`} />
      <div className="h-[8px] w-[88%] bg-gradient-to-r from-[#e0dbd4] via-[#e8e4df] to-[#f0ede9] rounded-[3px]" />
      {!longLine && <div className="h-[8px] w-[48%] bg-gradient-to-r from-[#e0dbd4] via-[#e8e4df] to-[#f0ede9] rounded-[3px]" />}
    </div>
  );
}

/* ════════════════════ Visit Stats — Fire Edition ════════════════════ */

const POLL_INTERVAL = 30_000; // 30 秒轮询一次

/** 数字滚筒动画组件 — 逐位滚动，像老式计数器 */
function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const prevRef = useRef(value);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (value === prevRef.current || !containerRef.current) return;

    const from = prevRef.current;
    const to = value;
    prevRef.current = value;

    const duration = 800;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic — 起步快、结尾缓，像机械计数器
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);

      if (containerRef.current) {
        containerRef.current.textContent = String(current);
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }, [value]);

  return (
    <span ref={containerRef} className={className}>
      {value}
    </span>
  );
}

const VisitStatsFire = memo(function VisitStatsFire() {
  const { dbReady, deviceUuid } = useDatabase();
  const [stats, setStats] = useState({ today: 0, total: 0 });
  const initialized = useRef(false);
  const t = useTranslations("home");

  /** 从服务端获取全局统计并更新 state */
  const fetchGlobalStats = useCallback(async () => {
    try {
      const serverStats = await VisitService.getServerStats(undefined, true);
      if (serverStats) {
        setStats({ today: serverStats.todayVisits, total: serverStats.totalVisits });
      }
    } catch {
      // 静默失败，保持当前值
    }
  }, []);

  // 初始化：记录 + 同步 + 首次获取
  useEffect(() => {
    if (!dbReady || !deviceUuid || initialized.current) return;
    initialized.current = true;

    (async () => {
      try {
        // 1. 客户端记录本次访问
        VisitService.recordVisit(deviceUuid);
        saveClientDatabase();

        // 2. 同步到服务端
        try {
          await VisitService.syncToServer(deviceUuid);
          saveClientDatabase();
        } catch (syncErr) {
          console.warn("[VisitStatsFire] Sync to server failed:", syncErr);
        }

        // 3. 优先从服务端获取全局统计数据（所有设备汇总）
        const serverStats = await VisitService.getServerStats(undefined, true);
        if (serverStats) {
          setStats({ today: serverStats.todayVisits, total: serverStats.totalVisits });
        } else {
          // 服务端不可用时回退到客户端数据
          const result = VisitService.getVisitStats(deviceUuid);
          setStats({ today: result.todayVisits, total: result.totalVisits });
        }
      } catch (err) {
        console.error("[VisitStatsFire] Init failed:", err);
        // 回退到客户端数据
        try {
          const result = VisitService.getVisitStats(deviceUuid);
          setStats({ today: result.todayVisits, total: result.totalVisits });
        } catch {
          // 完全失败，保持初始值 0
        }
      }
    })();
  }, [dbReady, deviceUuid]);

  // 轮询：定时从服务端刷新全局统计
  useEffect(() => {
    if (!dbReady || !deviceUuid) return;

    const timer = setInterval(() => {
      fetchGlobalStats();
    }, POLL_INTERVAL);

    return () => clearInterval(timer);
  }, [dbReady, deviceUuid, fetchGlobalStats]);

  // 页面重新可见时立即刷新（用户切回标签页）
  useEffect(() => {
    if (!dbReady || !deviceUuid) return;

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        fetchGlobalStats();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [dbReady, deviceUuid, fetchGlobalStats]);

  return (
    <div
      className="flex items-center gap-4 lg:gap-5 justify-center lg:justify-start mt-2 animate-[visit-in_0.6s_cubic-bezier(0.25,1,0.5,1)_0.55s_both]"
    >
      {/* Fire GIF 装饰 */}
      <div
        className="relative w-12 h-12 lg:w-14 lg:h-14 shrink-0 animate-[fire-pop_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.7s_both]"
      >
        <img
          src="/Fire.gif"
          alt="🔥"
          className="w-full h-full object-contain drop-shadow-[0_2px_8px_rgba(251,146,60,0.4)]"
          draggable={false}
        />
      </div>

      {/* 数据区 */}
      <div className="flex items-baseline gap-5 lg:gap-7">
        {/* 今日访问 */}
        <div className="flex items-baseline gap-1.5">
          <AnimatedNumber
            value={stats.today}
            className="text-3xl lg:text-[40px] font-bold tracking-tight tabular-nums inline-block
              bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500
              bg-clip-text text-transparent
              dark:from-orange-400 dark:via-amber-400 dark:to-yellow-400"
          />
          <span className="text-[13px] font-medium text-stone-500 dark:text-stone-400 whitespace-nowrap">
            {t("hero.todayVisits")}
          </span>
        </div>

        {/* 分隔线 */}
        <div className="w-px h-5 bg-stone-300/60 dark:bg-stone-600/40" />

        {/* 累计访问 */}
        <div className="flex items-baseline gap-1.5">
          <AnimatedNumber
            value={stats.total}
            className="text-xl lg:text-2xl font-semibold tracking-tight tabular-nums inline-block text-stone-700 dark:text-stone-300"
          />
          <span className="text-[12px] text-stone-400 dark:text-stone-500 whitespace-nowrap">
            {t("hero.totalVisits")}
          </span>
        </div>
      </div>
    </div>
  );
});

/* ════════════════════ HERO SECTION ════════════════════ */

export default function HeroSection() {
  const t = useTranslations("home");

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-white dark:bg-el-dark-bg py-28 pb-24">
      <ScrollBackground />

      {/* Ribbons mouse trail effect - fixed fullscreen, highest layer */}
      <div className="fixed inset-0 pointer-events-none" style={{ overflow: "hidden", zIndex: 9999 }}>
        <Suspense fallback={null}>
          <Ribbons
            baseThickness={2}
            colors={["#8A95A3"]}
            speedMultiplier={0.44}
            maxAge={400}
            enableFade
            enableShaderEffect={false}
          />
        </Suspense>
      </div>

      {/* Subtle background blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 opacity-25 pointer-events-none">
        <div className="absolute top-20 left-10 w-80 h-80 bg-el-warm-stone-solid/30 dark:bg-el-warm-gray/10 rounded-full blur-[120px] animate-blob" />
        <div className="absolute bottom-40 right-10 w-[450px] h-[450px] bg-el-warm-stone-solid/20 dark:bg-el-warm-gray/5 rounded-full blur-[150px] animate-blob animation-delay-2000" />
      </div>

      {/* ── Two-column layout: text LEFT | fold RIGHT ── */}
      <div className="container relative z-10 mx-auto px-6 lg:px-10 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-8 items-center max-w-7xl mx-auto">

          {/* ── Left column: Text content (shifted left) ── */}
          <AnimatedFeature>
            <div className="lg:text-left lg:pr-8 xl:pr-12 text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-el-warm-stone-solid/60 dark:bg-el-dark-surface border border-el-border dark:border-el-dark-border text-el-dark-gray dark:text-el-dark-muted mb-10">
                <span className="text-[13px] font-medium tracking-[0.14px]">{t("hero.badge")}</span>
              </div>

              {/* Rolling title */}
              <HeroRollingTitle />

              {/* Subtitle */}
              <p className="text-[18px] md:text-[20px] text-el-dark-gray dark:text-el-dark-muted mb-6 max-w-[480px] lg:max-w-none mx-auto lg:mx-0 leading-[1.60] tracking-[0.18px]">
                {t("hero.subtitle")}
              </p>

              {/* ── Visit Stats with Fire (独立于 AnimatedFeature，避免动画重置) ── */}
              <div className="mb-8">
                <VisitStatsFire />
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-4">
                <GoDashboard>
                  <PillButton variant="primary" size="lg">
                    {t("hero.cta")}
                    <ArrowRight className="w-4 h-4" />
                  </PillButton>
                </GoDashboard>

                <GoDashboard type="templates">
                  <PillButton variant="secondary" size="lg" className="shadow-warm">
                    <Play className="w-4 h-4 fill-current" />
                    {t("hero.secondary")}
                  </PillButton>
                </GoDashboard>
              </div>
            </div>
          </AnimatedFeature>

          {/* ── Right column: Fold showcase ── */}
          <AnimatedFeature delay={0.25}>
            <FolderShowcase t={t} />
          </AnimatedFeature>
        </div>
      </div>
    </section>
  );
}
