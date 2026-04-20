import { useTranslations } from "@/i18n/compat/client";
import { cn } from "@/lib/utils";

interface NewsAlertProps {
  className?: string;
}

export default function NewsAlert({ className }: NewsAlertProps) {
  const t = useTranslations("home");

  return (
    <div
      className={cn(
        "relative inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-[9999px]",
        "bg-white dark:bg-el-dark-surface",
        "shadow-card",
        "border border-el-border/50 dark:border-el-dark-border/50",
        "hover:shadow-outline-ring transition-all duration-200 cursor-pointer",
        className
      )}
    >
      <span className="text-el-dark-gray dark:text-el-dark-muted tracking-[0.14px] whitespace-nowrap">
        {t("news.content")}
      </span>
    </div>
  );
}
