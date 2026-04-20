import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useLocation,
  useRouterState
} from "@tanstack/react-router";
import appCss from "../app/globals.css?url";
import appFontCss from "../app/font.css?url";
import { NextIntlClientProvider } from "@/i18n/compat/client";
import { useEffect, Component, type ReactNode, type ErrorInfo } from "react";
import zhMessages from "@/i18n/locales/zh.json";
import enMessages from "@/i18n/locales/en.json";
import { Providers } from "@/app/providers";
import { ClientToaster } from "@/components/ui/client-sonner";
import { getPreferredLocale } from "@/i18n/runtime";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      },
      { title: "Resume Factory" }
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss
      },
      {
        rel: "stylesheet",
        href: appFontCss
      }
    ]
  }),
  component: RootComponent,
  notFoundComponent: RootNotFound
});

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[RootErrorBoundary]", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center p-8">
          <div className="text-center space-y-4 max-w-lg">
            <p className="text-2xl font-bold text-destructive">渲染错误</p>
            <div className="bg-muted p-4 rounded-lg text-left">
              <p className="text-sm font-mono text-destructive break-all">
                {this.state.error?.message}
              </p>
              {this.state.error?.stack && (
                <pre className="text-xs text-muted-foreground mt-2 overflow-auto max-h-48">
                  {this.state.error.stack.split('\n').slice(0, 8).join('\n')}
                </pre>
              )}
            </div>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              重新加载
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function RootComponent() {
  const pathname = useLocation({
    select: (location) => location.pathname
  });
  const routerState = useRouterState();
  const locale = getPreferredLocale(pathname);
  const messages = locale === "en" ? enMessages : zhMessages;

  useEffect(() => {
    // 诊断：打印路由状态
    console.log("[RootComponent] pathname:", pathname, "status:", routerState.status, "matchedRoutes:", routerState.matches?.map((m: any) => m.routeId));
  }, [pathname, routerState.status]);

  useEffect(() => {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000`;
  }, [locale]);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <HeadContent />
        <link rel="icon" href="/favicon.ico?v=2" />
        <link rel="icon" href="/icon.png" />
      </head>
      <body>
        <NextIntlClientProvider
          locale={locale}
          messages={messages}
          timeZone="Asia/Shanghai"
        >
          <RootErrorBoundary>
            <Providers>
              <Outlet />
              <ClientToaster position="top-center" richColors />
            </Providers>
          </RootErrorBoundary>
        </NextIntlClientProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootNotFound() {
  const location = useLocation();
  const currentPath = location.pathname;

  // 自动修复带 locale 前缀的 /app/ 路径
  // 例如 /zh/app/dashboard -> /app/dashboard
  useEffect(() => {
    const localePrefixPattern = /^\/(zh|en)(\/app\/.*)$/;
    const match = currentPath.match(localePrefixPattern);
    if (match) {
      const correctPath = match[2];
      console.log(`[NotFound] Redirecting ${currentPath} -> ${correctPath}`);
      window.location.replace(correctPath);
    }
  }, [currentPath]);

  // 检查是否是 locale 前缀导致的 404
  const localePrefixPattern = /^\/(zh|en)(\/app\/.*)$/;
  const match = currentPath.match(localePrefixPattern);
  const isLocalePrefixIssue = !!match;
  const correctedPath = match ? match[2] : null;

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4 p-8">
        <p className="text-2xl font-bold text-destructive">页面不存在</p>
        <p className="text-muted-foreground">
          当前路径: <code className="bg-muted px-2 py-1 rounded text-sm">{currentPath}</code>
        </p>
        {isLocalePrefixIssue && correctedPath && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 text-sm">
            <p className="font-medium text-amber-700 dark:text-amber-400">
              检测到路径包含语言前缀
            </p>
            <p className="text-amber-600 dark:text-amber-500 mt-1">
              正在自动跳转到: <code className="bg-muted px-1 rounded">{correctedPath}</code>
            </p>
          </div>
        )}
        <a href="/app/dashboard/resumes" className="inline-block mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
          前往 Dashboard
        </a>
      </div>
    </main>
  );
}
