import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Shield,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  ArrowLeft,
} from "lucide-react";
import { WatermarkOverlay } from "@/components/shared/WatermarkOverlay";
import ResumeTemplateComponent from "@/components/templates";
import { getTemplateById } from "@/lib/templatePreview";
import type { ResumeData } from "@/types/resume";

export const Route = createFileRoute("/share/$token")({
  component: SharePage,
});

function SharePage() {
  const { token } = Route.useParams();

  const [status, setStatus] = useState<
    "loading" | "password_required" | "success" | "error"
  >("loading");
  const [resumeData, setResumeData] = useState<{
    id: string;
    title: string | null;
    content: string;
  } | null>(null);
  const [watermarkConfig, setWatermarkConfig] = useState<{
    text: string;
    position: string;
  } | null>(null);
  const [allowDownload, setAllowDownload] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [viewCount, setViewCount] = useState<number>(0);
  const parsedResume = useMemo(() => {
    if (!resumeData?.content) return null;
    try {
      return JSON.parse(resumeData.content) as ResumeData;
    } catch {
      return null;
    }
  }, [resumeData?.content]);
  const template = useMemo(
    () => getTemplateById(parsedResume?.templateId || undefined),
    [parsedResume?.templateId]
  );

  useEffect(() => {
    loadShareData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const loadShareData = async (pwd?: string) => {
    setStatus("loading");
    setErrorMsg("");
    try {
      const url = `/api/resume/share/${encodeURIComponent(token)}${pwd ? `?pwd=${encodeURIComponent(pwd)}` : ""}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.success && data.data) {
        setResumeData(data.data.resume);
        setWatermarkConfig(data.data.watermark || null);
        setAllowDownload(data.data.allowDownload || false);
        setStatus("success");
      } else if (data.error === "password_required") {
        setStatus("password_required");
        if (pwd) setErrorMsg("密码错误，请重试");
      } else if (data.error === "expired") {
        setStatus("error");
        setErrorMsg("此分享链接已过期");
      } else if (data.error === "max_views") {
        setStatus("error");
        setErrorMsg("此分享链接已达到最大访问次数");
      } else {
        setStatus("error");
        setErrorMsg(data.error || "分享链接无效或已失效");
      }
    } catch (err) {
      console.error("[SharePage] Load failed:", err);
      setStatus("error");
      setErrorMsg("加载失败，请稍后重试");
    }
  };

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    loadShareData(password);
  };

  // 加载状态
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">正在加载简历...</p>
        </div>
      </div>
    );
  }

  // 密码验证状态
  if (status === "password_required") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="bg-card border rounded-2xl p-8 shadow-lg space-y-6 text-center">
            <div className="w-16 h-16 bg-amber-50 dark:bg-amber-900/20 rounded-full flex items-center justify-center mx-auto">
              <Lock className="h-8 w-8 text-amber-500" />
            </div>

            <div className="space-y-1">
              <h1 className="text-xl font-semibold">需要密码访问</h1>
              <p className="text-sm text-muted-foreground">
                此简历设置了密码保护，请输入访问密码
              </p>
            </div>

            <form onSubmit={handleVerifyPassword} className="space-y-3">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="输入访问密码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  {errorMsg}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={!password}>
                <Unlock className="h-4 w-4 mr-2" />
                验证并查看
              </Button>
            </form>

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 错误状态
  if (status === "error") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="bg-card border rounded-2xl p-8 shadow-lg space-y-6 text-center">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>

            <div className="space-y-1">
              <h1 className="text-xl font-semibold">无法访问</h1>
              <p className="text-sm text-muted-foreground">{errorMsg}</p>
            </div>

            <Link to="/">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                返回首页
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 成功 - 显示简历内容
  return (
    <div className="min-h-screen bg-background relative">
      {/* 导航栏 */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              返回首页
            </Link>
            {watermarkConfig && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Shield className="h-3 w-3" />
                受保护
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {resumeData?.title || "共享简历"}
            </span>
            {allowDownload && resumeData?.content && (
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                onClick={() => {
                  const blob = new Blob([resumeData.content], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `resume-${resumeData.id}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <Download className="h-3.5 w-3.5" />
                下载
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* 简历内容区 */}
      <main className="max-w-4xl mx-auto px-4 py-8 relative">
        {/* 水印覆盖层 */}
        <WatermarkOverlay
          visible={!!watermarkConfig}
          text={watermarkConfig?.text}
          opacity={0.06}
          rotate={-22}
        />

        {/* 简历渲染区域 */}
        <div className="bg-card border rounded-xl shadow-sm p-8 sm:p-12 min-h-[600px] relative z-[5]">
          {resumeData?.content ? (
            parsedResume ? (
              <div
                className="mx-auto w-full bg-white overflow-hidden"
                style={{
                  padding: `${template.spacing.contentPadding}px`,
                  fontFamily: parsedResume.globalSettings?.fontFamily,
                }}
              >
                <ResumeTemplateComponent data={parsedResume} template={template} />
              </div>
            ) : (
              <pre className="whitespace-pre-wrap text-sm">{resumeData.content}</pre>
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground space-y-3">
              <FileText className="h-12 w-12 opacity-30" />
              <p>暂无简历内容</p>
            </div>
          )}
        </div>
      </main>

      {/* 页脚信息 */}
      <footer className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between text-xs text-muted-foreground">
        <span>Powered by Resume Factory</span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          共享预览
        </span>
      </footer>
    </div>
  );
}
