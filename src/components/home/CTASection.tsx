import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/i18n/compat/client";
import PillButton from "@/components/shared/PillButton";
import AnimatedFeature from "./client/AnimatedFeature";
import GoDashboard from "./GoDashboard";
import { useState, useEffect } from "react";
import type { ComponentType } from "react";

interface LanyardProps {
  position?: [number, number, number];
  gravity?: [number, number, number];
  fov?: number;
  transparent?: boolean;
}

// Singleton promise to ensure rapier WASM is only initialized once
let rapierInitPromise: Promise<void> | null = null;

async function ensureRapierInit() {
  if (!rapierInitPromise) {
    rapierInitPromise = import("@dimforge/rapier3d-compat").then(async (r) => {
      if (!r.World) {
        await r.init();
      }
    });
  }
  return rapierInitPromise;
}

export default function CTASection() {
  const t = useTranslations("home");
  const [Lanyard, setLanyard] = useState<ComponentType<LanyardProps> | null>(null);

  useEffect(() => {
    let cancelled = false;
    ensureRapierInit()
      .then(() => {
        if (cancelled) return;
        return import("@/components/Lanyard/Lanyard");
      })
      .then((mod) => {
        if (!cancelled && mod) {
          setLanyard(() => mod.default);
        }
      })
      .catch(() => {
        // Silently handle rapier WASM init failures (e.g. unsupported browser)
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="relative overflow-hidden bg-el-light dark:bg-el-dark-surface" style={{ minHeight: '580px' }}>
      {/* Lanyard 3D canvas - absolute positioned to fill entire section */}
      <div className="absolute top-0 left-0 right-0 bottom-0 z-0">
        {Lanyard ? (
          <Lanyard position={[0, 0, 20]} gravity={[0, -40, 0]} transparent={true} />
        ) : (
          <div className="w-full h-full flex items-start justify-center pt-4">
            <div className="w-32 h-44 rounded-xl bg-gray-200/50 dark:bg-gray-700/30 animate-pulse" />
          </div>
        )}
      </div>

      {/* Content layer - above canvas, pointer-events-none on container, auto on interactive children */}
      <div className="container mx-auto px-6 relative z-10 pointer-events-none">
        <div className="flex flex-col md:flex-row items-start gap-8 md:gap-8">
          {/* Left: Text content - restore pointer events */}
          <div className="flex-1 max-w-[540px] pt-24 md:pt-36 md:pl-8 pb-8 md:pb-12 pointer-events-auto">
            <AnimatedFeature>
              <div className="flex flex-col items-center md:items-start">
                <h2 className="text-[36px] md:text-[48px] font-display font-light tracking-[-0.96px] leading-[1.08] text-foreground mb-6">
                  {t("cta.title")}
                </h2>

                <p className="text-[18px] text-el-dark-gray dark:text-el-dark-muted mb-12 max-w-[480px] leading-[1.60] tracking-[0.18px]">
                  {t("cta.description")}
                </p>

                <GoDashboard>
                  <PillButton variant="secondary" size="lg" className="shadow-warm">
                    {t("cta.button")}
                    <ArrowRight className="w-4 h-4" />
                  </PillButton>
                </GoDashboard>
              </div>
            </AnimatedFeature>
          </div>

          {/* Right spacer - no pointer events, clicks pass through to canvas */}
          <div className="flex-1 hidden md:block" />
        </div>
      </div>
    </section>
  );
}
