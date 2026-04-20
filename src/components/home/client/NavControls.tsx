"use client";

import ThemeToggle from "@/components/shared/ThemeToggle";
import LanguageSwitch from "@/components/shared/LanguageSwitch";
import { Sun, Moon } from "lucide-react";

export default function NavControls() {
  return (
    <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06]">
      <LanguageSwitch />

      {/* Divider */}
      <div className="w-px h-4 bg-black/[0.06] dark:bg-white/[0.08] mx-0.5" />

      <ThemeToggle>
        <div className="w-8 h-8 relative cursor-pointer rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors duration-200">
          <Sun className="h-[1rem] w-[1rem] absolute inset-0 m-auto rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
          <Moon className="h-[1rem] w-[1rem] absolute inset-0 m-auto rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
        </div>
      </ThemeToggle>
    </div>
  );
}
