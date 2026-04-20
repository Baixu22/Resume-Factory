"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslations } from "@/i18n/compat/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Share2,
  Link2,
  Copy,
  Check,
  Shield,
  Clock,
  Eye,
  Download,
  Lock,
  Unlock,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ShareLinkModalProps {
  resumeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ShareLinkData {
  token: string;
  shareUrl: string;
  expiresAt?: string | null;
  password?: string;
  maxViews?: number;
  allowDownload?: boolean;
  showWatermark?: boolean;
  currentViews?: number;
  isActive?: boolean;
  createdAt?: string;
}

export function ShareLinkModal({ resumeId, open, onOpenChange }: ShareLinkModalProps) {
  const t = useTranslations("shareLink");

  const [step, setStep] = useState<"config" | "result">("config");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // 配置项
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [expiresIn, setExpiresIn] = useState(0); // 0 = 永不过期
  const [maxViews, setMaxViews] = useState<number | undefined>(undefined);
  const [allowDownload, setAllowDownload] = useState(false);
  const [showWatermark, setShowWatermark] = useState(true);

  // 结果
  const [shareResult, setShareResult] = useState<{
    token: string;
    shareUrl: string;
    expiresAt?: string | null;
  } | null>(null);

  // 已有链接列表
  const [existingLinks, setExistingLinks] = useState<ShareLinkData[]>([]);
  const [showLinksList, setShowLinksList] = useState(false);
  const linksSectionRef = useRef<HTMLDivElement | null>(null);

  const handleCreateShare = useCallback(async () => {
    if (password && password !== confirmPassword) {
      toast.error(t("passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/resume/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId,
          password: password || undefined,
          expiresIn: expiresIn || undefined,
          maxViews: maxViews || undefined,
          allowDownload,
          showWatermark,
        }),
      });

      const data = await response.json();

      if (data.success && data.data) {
        setShareResult(data.data);
        setStep("result");
        toast.success(t("createSuccess"));
      } else {
        toast.error(data.error || t("createFailed"));
      }
    } catch (err) {
      console.error("[ShareLink] Create failed:", err);
      toast.error(t("createFailed"));
    } finally {
      setLoading(false);
    }
  }, [
    resumeId,
    password,
    confirmPassword,
    expiresIn,
    maxViews,
    allowDownload,
    showWatermark,
    t,
  ]);

  const handleCopyLink = useCallback(async () => {
    if (!shareResult?.shareUrl) return;

    const fullUrl = `${window.location.origin}${shareResult.shareUrl}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copyFailed"));
    }
  }, [shareResult, t]);

  const loadExistingLinks = useCallback(async () => {
    try {
      const response = await fetch(`/api/resume/share?resumeId=${resumeId}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setExistingLinks(data.data);
      }
    } catch (err) {
      console.error("[ShareLink] Load links failed:", err);
    }
  }, [resumeId]);

  const handleShowLinks = useCallback(() => {
    if (showLinksList) {
      setShowLinksList(false);
      return;
    }

    setShowLinksList(true);
    void loadExistingLinks();
  }, [showLinksList, loadExistingLinks]);

  useEffect(() => {
    if (!showLinksList) return;

    const timer = window.setTimeout(() => {
      linksSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [showLinksList, existingLinks.length]);

  const handleDeleteLink = useCallback(
    async (token: string) => {
      try {
        const response = await fetch(
          `/api/resume/share?token=${encodeURIComponent(token)}`,
          { method: "DELETE" }
        );
        const data = await response.json();
        if (data.success) {
          setExistingLinks((prev) =>
            prev.filter((l) => l.token !== token)
          );
          toast.success(t("deleteSuccess"));
        }
      } catch {
        toast.error(t("deleteFailed"));
      }
    },
    [t],
  );

  const handleClose = useCallback(() => {
    // 重置状态
    setStep("config");
    setPassword("");
    setConfirmPassword("");
    setExpiresIn(0);
    setMaxViews(undefined);
    setAllowDownload(false);
    setShowWatermark(true);
    setShareResult(null);
    setShowLinksList(false);
    onOpenChange(false);
  }, [onOpenChange]);

  const formatExpiryDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-[680px] h-[88vh] max-h-[88vh] overflow-hidden flex flex-col border-border/60 bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--muted)/0.18)_100%)] shadow-[0_28px_90px_-40px_rgba(15,23,42,0.42)] [&>button]:right-4 [&>button]:top-4 [&>button]:z-30 [&>button]:rounded-full [&>button]:border [&>button]:border-border/60 [&>button]:bg-background/88 [&>button]:p-1 [&>button]:text-foreground/70 [&>button]:shadow-sm [&>button]:backdrop-blur-md [&>button]:transition-colors hover:[&>button]:bg-background [&>button:hover]:text-foreground dark:[&>button]:bg-background/78">
        <DialogHeader className="relative overflow-hidden rounded-2xl border border-border/50 bg-[linear-gradient(135deg,hsl(var(--background))_0%,hsl(var(--muted)/0.28)_100%)] px-5 py-5">
          <div className="pointer-events-none absolute right-0 top-0 h-28 w-28 bg-[radial-gradient(circle,rgba(99,102,241,0.14),transparent_72%)]" />
          <DialogTitle className="relative flex items-center gap-3 text-[1.05rem] tracking-tight">
            <div className="rounded-xl bg-primary/10 p-2.5 ring-1 ring-inset ring-primary/10">
              <Share2 className="h-5 w-5 text-primary" />
            </div>
            <div className="space-y-1">
              <div>{t("title")}</div>
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground/70">
                {t("shareCenter")}
              </div>
            </div>
          </DialogTitle>
          <DialogDescription className="relative mt-3 max-w-[540px] text-sm leading-6 text-muted-foreground/82">
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        {step === "config" ? (
          <>
            <ScrollArea className="min-h-0 flex-1 px-1 pr-4">
              <div className="space-y-6 py-4 pb-10">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-border/60 bg-background/72 px-4 py-3 shadow-sm shadow-black/[0.03]">
                    <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                      {t("passwordProtect")}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-foreground">
                      {password ? t("passwordProtected") : t("notEnabled")}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-background/72 px-4 py-3 shadow-sm shadow-black/[0.03]">
                    <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                      {t("expiry")}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-foreground">
                      {expiresIn === 0 ? t("never") : expiresIn === 86400 ? "24h" : expiresIn === 604800 ? "7d" : "30d"}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-background/72 px-4 py-3 shadow-sm shadow-black/[0.03]">
                    <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                      {t("maxViews")}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-foreground">
                      {maxViews ?? "∞"}
                    </div>
                  </div>
                </div>

                {/* 密码保护 */}
                <div className="space-y-3 rounded-2xl border border-border/55 bg-background/65 p-4 shadow-sm shadow-black/[0.02]">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    {password ? (
                      <Lock className="h-4 w-4 text-primary" />
                    ) : (
                      <Unlock className="h-4 w-4 text-muted-foreground" />
                    )}
                    {t("passwordProtect")}
                  </Label>
                  <Input
                    type="password"
                    placeholder={t("passwordPlaceholder")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-muted/50"
                  />
                  {password && (
                    <Input
                      type="password"
                      placeholder={t("confirmPasswordPlaceholder")}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={cn(
                        "bg-muted/50",
                        confirmPassword &&
                        password !== confirmPassword &&
                        "border-red-300 focus:border-red-500",
                      )}
                    />
                  )}
                  {password &&
                    confirmPassword &&
                    password !== confirmPassword && (
                      <p className="text-xs text-red-500">{t("passwordMismatch")}</p>
                    )}
                </div>

                <Separator />

                {/* 有效期 */}
                <div className="space-y-3">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    {t("expiry")}
                  </Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { label: t("never"), value: 0 },
                      { label: "24h", value: 86400 },
                      { label: "7d", value: 604800 },
                      { label: "30d", value: 2592000 },
                    ].map((opt) => (
                      <Button
                        key={opt.value}
                        variant={
                          expiresIn === opt.value ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setExpiresIn(opt.value)}
                        className="text-xs"
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* 最大访问次数 */}
                <div className="space-y-3 rounded-2xl border border-border/55 bg-background/65 p-4 shadow-sm shadow-black/[0.02]">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                    {t("maxViews")}
                  </Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { label: "∞", value: undefined },
                      { label: "10", value: 10 },
                      { label: "50", value: 50 },
                      { label: "100", value: 100 },
                    ].map((opt) => (
                      <Button
                        key={opt.label}
                        type="button"
                        variant={maxViews === opt.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setMaxViews(opt.value)}
                        className="text-xs"
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/20 px-3 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                        {t("customLimit")}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {t("maxViewsPlaceholder")}
                      </div>
                    </div>
                    <div className="w-28 shrink-0">
                      <Input
                        type="number"
                        placeholder="∞"
                        min={1}
                        value={maxViews ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          setMaxViews(v ? Number(v) : undefined);
                        }}
                        className="h-10 bg-background/80 text-center"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* 开关选项 */}
                <div className="space-y-4 rounded-2xl border border-border/55 bg-background/65 p-4 shadow-sm shadow-black/[0.02]">
                  {/* 允许下载 */}
                  <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-muted/20 shadow-sm shadow-black/[0.02]">
                    <div className="flex items-center gap-3">
                      <Download className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{t("allowDownload")}</p>
                        <p className="text-xs text-muted-foreground">
                          {t("allowDownloadDesc")}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={allowDownload}
                      onCheckedChange={setAllowDownload}
                    />
                  </div>

                  {/* 显示水印 */}
                  <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-muted/20 shadow-sm shadow-black/[0.02]">
                    <div className="flex items-center gap-3">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          {t("showWatermark")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t("showWatermarkDesc")}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={showWatermark}
                      onCheckedChange={setShowWatermark}
                    />
                  </div>
                </div>

                {showLinksList && (
                  <div ref={linksSectionRef} className="space-y-3 rounded-[22px] border border-border/55 bg-[linear-gradient(180deg,hsl(var(--background)/0.84),hsl(var(--muted)/0.16))] p-3.5 shadow-sm shadow-black/[0.03]">
                    <div className="flex items-center justify-between gap-3 px-1">
                      <div>
                        <div className="text-sm font-semibold text-foreground">{t("viewLinks")}</div>
                        <div className="text-xs text-muted-foreground">
                          {existingLinks.length > 0 ? `${existingLinks.length} ${t("active")}` : t("hideLinks")}
                        </div>
                      </div>
                      {existingLinks.length > 0 && (
                        <Badge variant="secondary" className="h-6 px-2 text-[10px]">
                          {existingLinks.length}
                        </Badge>
                      )}
                    </div>

                    {existingLinks.length > 0 ? (
                      <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                        {existingLinks.map((link) => (
                          <div
                            key={link.token}
                            className="flex flex-col gap-3 rounded-2xl border border-border/55 bg-background/88 p-3.5 text-sm shadow-sm shadow-black/[0.02] sm:flex-row sm:items-start sm:justify-between"
                          >
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <Badge
                                  variant={link.isActive === false ? "secondary" : "default"}
                                  className="text-[10px]"
                                >
                                  {link.isActive === false ? t("disabled") : t("active")}
                                </Badge>
                                {link.password && (
                                  <Badge variant="secondary" className="gap-1 text-[10px]">
                                    <Lock className="h-3 w-3 text-amber-500" />
                                    {t("passwordProtected")}
                                  </Badge>
                                )}
                                {link.currentViews != null && link.maxViews && (
                                  <span className="text-xs text-muted-foreground">
                                    {link.currentViews}/{link.maxViews} {t("views")}
                                  </span>
                                )}
                                {link.expiresAt && (
                                  <span className="text-xs text-muted-foreground break-words">
                                    {t("expiresAt")}: {formatExpiryDate(link.expiresAt)}
                                  </span>
                                )}
                              </div>
                              <div className="rounded-xl border border-border/40 bg-muted/18 px-3 py-2.5 font-mono text-xs text-muted-foreground break-all leading-5">
                                {window.location.origin}/share/{link.token}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 self-end sm:self-start">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => window.open(`/share/${link.token}`, "_blank")}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteLink(link.token)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-border/60 bg-background/70 px-4 py-6 text-center text-sm text-muted-foreground">
                        {t("viewLinks")}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </ScrollArea>

            <Separator />

            <DialogFooter className="gap-2 border-t border-border/50 bg-background/92 px-1 pt-4 pb-1 backdrop-blur-sm flex-wrap sm:flex-nowrap">
              <Button
                variant="outline"
                onClick={() => handleShowLinks()}
                className="mr-auto w-full sm:w-auto"
              >
                <Link2 className="h-4 w-4 mr-2" />
                {showLinksList ? t("hideLinks") : t("viewLinks")}
                {existingLinks.length > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px]">
                    {existingLinks.length}
                  </Badge>
                )}
              </Button>
              <Button variant="ghost" onClick={handleClose}>
                {t("cancel")}
              </Button>
              <Button onClick={handleCreateShare} disabled={loading}>
                {loading ? t("creating") : (
                  <>
                    <Share2 className="h-4 w-4 mr-2" />
                    {t("create")}
                  </>
                )}
              </Button>
            </DialogFooter>

          </>
        ) : (
          <>
            <ScrollArea className="min-h-0 flex-1 px-1 pr-4">
              <div className="py-8 pb-10 space-y-4">
                <div className="w-16 h-16 bg-green-50 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                  <Check className="h-8 w-8 text-green-500 dark:text-green-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">{t("createdTitle")}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t("createdDesc")}
                  </p>
                </div>
                {/* 链接显示 */}
                <div className="w-full rounded-[22px] border border-border/60 bg-[linear-gradient(180deg,hsl(var(--background)/0.82),hsl(var(--muted)/0.16))] p-4 text-left shadow-sm shadow-black/[0.03]">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground/75">
                      <Link2 className="h-3.5 w-3.5" />
                      <span>{t("copyLink")}</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleCopyLink} className="h-8 gap-1.5 px-2.5">
                      {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                      {copied ? t("copied") : t("copyLink")}
                    </Button>
                  </div>
                  <div className="rounded-xl bg-background/88 border border-border/55 px-3 py-3 font-mono text-sm break-all leading-6 select-all cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" onClick={handleCopyLink}>
                    <span className="text-primary/80">
                      {window.location.origin}
                      {shareResult?.shareUrl}
                    </span>
                  </div>
                </div>
                {/* 链接信息摘要 */}
                {shareResult && (
                  <div className="grid w-full grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border/60 bg-background/72 px-3 py-3 text-left shadow-sm shadow-black/[0.02]">
                      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                        {t("passwordProtect")}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-foreground">
                        {password ? t("passwordProtected") : t("notEnabled")}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-background/72 px-3 py-3 text-left shadow-sm shadow-black/[0.02]">
                      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                        {t("expiry")}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-foreground truncate">
                        {shareResult.expiresAt ? formatExpiryDate(shareResult.expiresAt) : t("never")}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-background/72 px-3 py-3 text-left shadow-sm shadow-black/[0.02]">
                      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                        {t("maxViews")}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-foreground">
                        {maxViews ? `${maxViews} ${t("viewsMax")}` : "∞"}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-background/72 px-3 py-3 text-left shadow-sm shadow-black/[0.02]">
                      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                        {t("showWatermark")}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-foreground">
                        {showWatermark ? t("watermarkOn") : t("notEnabled")}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <DialogFooter className="border-t border-border/50 bg-background/92 px-1 pt-4 pb-1 backdrop-blur-sm">
              <Button
                variant="outline"
                onClick={() => {
                  setStep("config");
                  setShareResult(null);
                }}
              >
                {t("createAnother")}
              </Button>
              <Button onClick={handleClose}>{t("done")}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
