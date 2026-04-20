'use client';

import { useState, useEffect, useCallback } from "react";
import type { ComponentType } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IconResumes, IconTemplates, IconSettings, IconAI, IconAnalytics } from "@/components/shared/icons/SidebarIcons";
import { usePathname, useRouter } from "@/lib/navigation";
import Logo from "@/components/shared/Logo";
import { useLocale, useTranslations } from "@/i18n/compat/client";
import { useNavModeStore } from "@/store/useNavModeStore";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import LiquidCursor from "@/components/ui/liquid-cursor";

const DashboardDock = function DockLoader() {
  const [Dock, setDock] = useState<ComponentType<{}> | null>(null);

  useEffect(() => {
    import("@/components/Dock/DashboardDock").then((mod) => {
      setDock(() => mod.default);
    });
  }, []);

  if (!Dock) return null;
  return <Dock />;
};

interface MenuItem {
  title: string;
  url?: string;
  href?: string;
  icon: any;
}

const TRANSITION_DURATION = 400;
const SIDEBAR_EXPANDED = 256;
const SIDEBAR_COLLAPSED = 64;

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const t = useTranslations("dashboard");
  const navMode = useNavModeStore((s) => s.navMode);
  const transition = useNavModeStore((s) => s.transition);
  const setNavMode = useNavModeStore((s) => s.setNavMode);
  const setTransition = useNavModeStore((s) => s.setTransition);

  const sidebarItems: MenuItem[] = [
    { title: t("sidebar.resumes"), url: "/app/dashboard/resumes", icon: IconResumes },
    { title: t("sidebar.templates"), url: "/app/dashboard/templates", icon: IconTemplates },
    { title: t("sidebar.ai"), url: "/app/dashboard/ai", icon: IconAI },
    { title: t("sidebar.analytics"), url: "/app/dashboard/analytics", icon: IconAnalytics },
    { title: t("sidebar.settings"), url: "/app/dashboard/settings", icon: IconSettings },
  ];

  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogoClick = useCallback(() => {
    // Use full page navigation to avoid AnimatePresence + React DOM reconciliation errors.
    // Client-side routing with AnimatePresence keeps exit animation nodes alive,
    // which conflicts with React unmounting during route transitions (insertBefore error).
    window.location.href = `/${locale}`;
  }, [locale]);

  // When transition ends, finalize the mode
  useEffect(() => {
    if (transition === "to-dock") {
      const timer = setTimeout(() => {
        setNavMode("dock");
        setTransition("idle");
      }, TRANSITION_DURATION);
      return () => clearTimeout(timer);
    }
    if (transition === "to-sidebar") {
      const timer = setTimeout(() => {
        setNavMode("sidebar");
        setTransition("idle");
      }, TRANSITION_DURATION);
      return () => clearTimeout(timer);
    }
  }, [transition, setNavMode, setTransition]);

  const isSidebarVisible = navMode === "sidebar" || transition === "to-sidebar";
  const isDockVisible = navMode === "dock" || transition === "to-dock";

  const transitionSec = TRANSITION_DURATION / 1000;
  const easeCurve = [0.25, 0.1, 0.25, 1] as const;

  const sidebarWidth = sidebarOpen ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED;

  return (
    <div className="flex h-screen w-full bg-background relative overflow-hidden">
      <LiquidCursor />
      {/* ====== Sidebar ====== */}
      <AnimatePresence mode="wait">
        {isSidebarVisible && (
          <motion.aside
            key="sidebar"
            className="absolute inset-y-0 left-0 z-20 flex flex-col border-r border-border/40 bg-card/50 backdrop-blur-xl overflow-hidden"
            initial={{ x: -SIDEBAR_EXPANDED, opacity: 0 }}
            animate={{ x: 0, opacity: 1, width: sidebarWidth }}
            exit={{ x: -SIDEBAR_EXPANDED, opacity: 0 }}
            transition={{ duration: transitionSec, ease: easeCurve }}
          >
            {/* Header */}
            <div className="h-16 flex items-center shrink-0 border-b border-border/40 px-4 overflow-hidden">
              <a
                href={`/${locale}`}
                className="flex items-center gap-2 no-underline cursor-pointer"
                onClick={(e) => {
                  e.preventDefault();
                  handleLogoClick();
                }}
              >
                <Logo className="hover:opacity-80 transition-opacity shrink-0" size={40} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="font-bold text-lg tracking-tight whitespace-nowrap overflow-hidden"
                    >
                      {t("sidebar.appName")}
                    </motion.span>
                  )}
                </AnimatePresence>
              </a>
            </div>

            {/* Menu items */}
            <div className="flex-1 overflow-y-auto py-4 px-3">
              <div className="space-y-1">
                {sidebarItems.map((item) => {
                  const active = pathname === item.url;
                  const IconComp = item.icon;
                  return (
                    <div
                      key={item.title}
                      onClick={() => router.push(item.url || "/")}
                      className={`flex items-center gap-3 px-2 h-12 rounded-md cursor-pointer transition-all duration-200 overflow-hidden ${active
                        ? "bg-primary/10 text-primary font-bold hover:bg-primary/20"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                    >
                      <div className="shrink-0 flex items-center justify-center w-6">
                        <IconComp size={24} active={active} />
                      </div>
                      <AnimatePresence>
                        {sidebarOpen && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className="text-sm whitespace-nowrap overflow-hidden"
                          >
                            {item.title}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

          </motion.aside>
        )}
      </AnimatePresence>

      {/* ====== Main content ====== */}
      <motion.main
        className="flex-1 flex flex-col min-w-0 relative z-10 overflow-auto"
        animate={{ marginLeft: isSidebarVisible ? sidebarWidth : 0 }}
        transition={{
          duration: transitionSec,
          ease: easeCurve
        }}
      >
        {isSidebarVisible && (
          <div className="p-2 h-16 flex items-center shrink-0">
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    data-liquid-hover
                    className="p-2 rounded-full hover:bg-accent transition-colors duration-200 active:scale-95"
                    aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                  >
                    <motion.svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      animate={{ rotate: sidebarOpen ? 0 : 180 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <motion.line
                        x1="9"
                        y1="3"
                        x2="9"
                        y2="21"
                        animate={{ opacity: sidebarOpen ? 1 : 0.3 }}
                        transition={{ duration: 0.2 }}
                      />
                      <motion.line
                        x1="9"
                        y1="9"
                        x2="21"
                        y2="9"
                        animate={{ opacity: sidebarOpen ? 1 : 0 }}
                        transition={{ duration: 0.2 }}
                      />
                      <motion.line
                        x1="9"
                        y1="15"
                        x2="21"
                        y2="15"
                        animate={{ opacity: sidebarOpen ? 1 : 0 }}
                        transition={{ duration: 0.2 }}
                      />
                    </motion.svg>
                    <div data-liquid-hover-bounds />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8} className="text-xs font-medium">
                  {sidebarOpen ? t("sidebar.collapse") : t("sidebar.expand")}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
        <div className="flex-1 overflow-auto">{children}</div>
      </motion.main>

      {/* ====== Dock ====== */}
      <AnimatePresence mode="wait">
        {isDockVisible && (
          <motion.div
            key="dock"
            className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ duration: transitionSec, ease: easeCurve }}
          >
            <div className="pointer-events-auto">
              <DashboardDock />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardLayout;
