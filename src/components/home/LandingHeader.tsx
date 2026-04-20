import { useState } from "react";
import { useTranslations } from "@/i18n/compat/client";
import { Menu, X } from "lucide-react";

import PillButton from "@/components/shared/PillButton";
import GoDashboard from "./GoDashboard";
import ScrollHeader from "./client/ScrollHeader";
import MobileMenu from "./client/MobileMenu";
import LogoPill from "./client/LogoPill";
import NavControls from "./client/NavControls";

export default function LandingHeader() {
  const t = useTranslations("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <ScrollHeader>
        <div className="mx-auto max-w-[1100px] px-5 md:px-8">
          {/* Flex layout: left/right blocks are width-determined by content,
              but locked in place by justify-between so they never push each other.
              Both sides use fixed-width content containers to prevent locale-shift. */}
          <div className="flex items-center justify-between h-[60px]">
            {/* Left — Logo Pill (fixed-width content) */}
            <div className="shrink-0">
              <LogoPill />
            </div>

            {/* Right — Desktop controls */}
            <div className="hidden md:flex items-center shrink-0 gap-3">
              <NavControls />

              <GoDashboard>
                <PillButton variant="primary" size="sm" className="min-w-[96px]">
                  {t("header.startButton")}
                </PillButton>
              </GoDashboard>
            </div>

            {/* Right — Mobile menu button */}
            <div className="flex md:hidden shrink-0">
              <button
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors duration-200"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle menu"
              >
                {isMenuOpen ? (
                  <X className="w-[18px] h-[18px] text-foreground" />
                ) : (
                  <Menu className="w-[18px] h-[18px] text-foreground" />
                )}
              </button>
            </div>
          </div>
        </div>
      </ScrollHeader>

      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        buttonText={t("header.startButton")}
      />
    </>
  );
}
