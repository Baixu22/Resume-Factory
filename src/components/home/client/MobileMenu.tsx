
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "@/i18n/compat/client";
import { Sun, Moon } from "lucide-react";
import PillButton from "@/components/shared/PillButton";
import ThemeToggle from "@/components/shared/ThemeToggle";
import LanguageSwitch from "@/components/shared/LanguageSwitch";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  buttonText: string;
  extraItems?: Array<{
    icon: React.ReactNode;
    label: string;
    component: React.ReactNode;
  }>;
}

export default function MobileMenu({
  isOpen,
  onClose,
  buttonText,
  extraItems = [],
}: MobileMenuProps) {
  const t = useTranslations("home");
  const locale = useLocale();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 top-[56px] z-50 md:hidden px-4 pt-2"
        >
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 top-[56px] bg-black/[0.02] dark:bg-black/[0.3] backdrop-blur-sm"
            onClick={onClose}
          />

          <div className="relative bg-white/90 dark:bg-el-dark-bg/90 backdrop-blur-2xl rounded-2xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_8px_40px_-12px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_40px_-12px_rgba(0,0,0,0.5)] overflow-hidden">
            {/* Inner top refraction */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 dark:via-white/10 to-transparent" />

            <nav className="px-6 py-5 flex flex-col gap-4">
              <div className="flex items-center justify-center gap-3 py-1">
                <LanguageSwitch />
                <div className="w-px h-4 bg-black/[0.06] dark:bg-white/[0.08]" />
                <ThemeToggle>
                  <div className="w-8 h-8 relative cursor-pointer rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors duration-200">
                    <Sun className="h-[1rem] w-[1rem] absolute inset-0 m-auto rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
                    <Moon className="h-[1rem] w-[1rem] absolute inset-0 m-auto rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
                  </div>
                </ThemeToggle>
              </div>

              {extraItems && extraItems.length > 0 && (
                <div className="flex flex-col items-center justify-center gap-2">
                  {extraItems.map((item, index) => (
                    <div key={index}>{item.component}</div>
                  ))}
                </div>
              )}

              <PillButton
                variant="primary"
                size="default"
                className="w-full py-4"
                asChild
              >
                <a href={`/app/dashboard`} onClick={onClose}>
                  {buttonText}
                </a>
              </PillButton>
            </nav>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
