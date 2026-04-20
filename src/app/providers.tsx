
import { ThemeProvider } from "next-themes";
import { HeroUIProvider } from "@heroui/react";
import { useLocale } from "@/i18n/compat/client";
import { DatabaseProvider } from "@/components/DatabaseProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  const locale = useLocale();

  return (
    <HeroUIProvider locale={locale}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        storageKey="resume-factory-theme"
      >
        <DatabaseProvider>
          {children}
        </DatabaseProvider>
      </ThemeProvider>
    </HeroUIProvider>
  );
}
