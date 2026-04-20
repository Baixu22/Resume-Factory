import { useTranslations } from "@/i18n/compat/client";
import Logo from "@/components/shared/Logo";

export default function Footer() {
  const t = useTranslations("home");

  return (
    <footer className="py-12 md:py-16 border-t border-el-border dark:border-el-dark-border bg-white dark:bg-el-dark-bg">
      <div className="container mx-auto px-6 max-w-[1100px]">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Logo size={24} />
            <span className="font-sans text-[14px] font-semibold tracking-[0.08em] text-foreground" style={{ fontFeatureSettings: '"kern" 1' }}>
              {t("footer.title") || "曼巴简历"}
            </span>
          </div>

          <div className="text-[13px] text-el-warm-gray dark:text-el-dark-warm tracking-[0.13px]">
            <p>{t("footer.copyright")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
