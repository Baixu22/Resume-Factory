'use client';

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/i18n/compat/client";
import { useDeviceBinding } from "@/hooks/useDeviceBinding";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogLiquidFooter,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  getFileHandle,
  getConfig,
  storeFileHandle,
  storeConfig,
  verifyPermission,
} from "@/utils/fileSystem";
import { useNavModeStore } from "@/store/useNavModeStore";
import {
  useHotkeyStore,
  HOTKEY_DEFINITIONS,
  keyComboToString,
  isSystemConflict,
  findConflictingHotkey,
  eventToKeyCombo,
  type HotkeyAction,
} from "@/store/useHotkeyStore";
import { motion, AnimatePresence, type Variants } from "motion/react";
import {
  IconSidebar,
  IconPalette,
  IconCloudSync,
  IconServer,
  IconKeyboard,
  IconDock,
  IconSun,
  IconMoon,
  IconMonitor,
  IconDownload,
  IconTrash,
  IconFolder,
  IconReset,
  IconSparkles,
  IconArrowLeft,
  IconLayout,
  IconEye,
  IconFileText,
  IconDevice,
  IconLock,
  IconUnlock,
  IconShield,
  IconFingerprint,
  IconHistory,
  IconShare,
  IconCamera,
  IconBotMessage,
} from "./SettingsIcons";
import "./settings.css";

/* ─── Easing ─── */
const easeOutQuart: [number, number, number, number] = [0.25, 1, 0.5, 1];
const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* ─── Staggered entrance for sections ─── */
const sectionVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.02 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 140, damping: 20 },
  },
};

/* ─── Theme option ─── */
const ThemeOption = ({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <motion.button
    onClick={onClick}
    className={`s-theme-opt ${active ? "active" : ""}`}
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.96 }}
    transition={{ type: "spring", stiffness: 400, damping: 25 }}
  >
    <motion.div
      className={`s-theme-opt__icon ${active ? "active" : ""}`}
      animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={active ? { duration: 0.4, ease: easeOutQuart } : {}}
    >
      <Icon />
    </motion.div>
    <AnimatePresence mode="wait">
      <motion.span
        key={active ? "active" : "inactive"}
        className="s-theme-opt__label"
        initial={{ y: 4, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -4, opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        {label}
      </motion.span>
    </AnimatePresence>
  </motion.button>
);

/* ─── Nav mode option ─── */
const NavOption = ({
  icon: Icon,
  label,
  description,
  active,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  description: string;
  active: boolean;
  onClick: () => void;
}) => (
  <motion.button
    onClick={onClick}
    className={`s-nav-opt ${active ? "active" : ""}`}
    whileHover={{ scale: 1.01, x: 2 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: "spring", stiffness: 400, damping: 25 }}
  >
    <div className="s-nav-opt__left">
      <motion.div
        className={`s-nav-opt__icon ${active ? "active" : ""}`}
        animate={active ? { rotate: [0, -8, 8, 0] } : { rotate: 0 }}
        transition={active ? { duration: 0.4, ease: easeOutQuart } : {}}
      >
        <Icon />
      </motion.div>
      <div className="s-nav-opt__text">
        <div className="s-nav-opt__label">{label}</div>
        <div className="s-nav-opt__desc">{description}</div>
      </div>
    </div>
    <AnimatePresence>
      {active && (
        <motion.div
          layoutId="nav-dot"
          className="s-nav-opt__dot"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        />
      )}
    </AnimatePresence>
  </motion.button>
);

/* ─── Shortcut Row ─── */
const ShortcutRow = ({
  actionId,
  label,
  icon: Icon,
}: {
  actionId: HotkeyAction;
  label: string;
  icon: React.ElementType;
}) => {
  const [recording, setRecording] = useState(false);
  const [flash, setFlash] = useState(false);
  const [shake, setShake] = useState(false);
  const getCombo = useHotkeyStore((s) => s.getCombo);
  const setOverride = useHotkeyStore((s) => s.setOverride);
  const resetOverride = useHotkeyStore((s) => s.resetOverride);
  const overrides = useHotkeyStore((s) => s.overrides);
  const combo = getCombo(actionId);
  const displayStr = keyComboToString(combo);
  const isModified = !!overrides[actionId];
  const sysConflict = isSystemConflict(combo);
  const hotkeyConflict = findConflictingHotkey(combo, actionId, overrides);
  const t = useTranslations();

  // Trigger shake on conflict appearance
  useEffect(() => {
    if (sysConflict || hotkeyConflict) {
      setShake(true);
      const t = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(t);
    }
  }, [sysConflict, hotkeyConflict]);

  useEffect(() => {
    if (!recording) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
      if (e.key === "Escape" && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) {
        setRecording(false);
        return;
      }
      const newCombo = eventToKeyCombo(e);
      setOverride(actionId, newCombo);
      setRecording(false);
      // Flash feedback on successful record
      setFlash(true);
      setTimeout(() => setFlash(false), 600);
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [recording, actionId, setOverride]);

  return (
    <motion.div
      className={`s-shortcut-row ${shake ? "shake" : ""}`}
      initial={false}
      animate={recording ? { scale: [1, 1.01, 1] } : {}}
      transition={{ duration: 0.8, repeat: recording ? Infinity : 0, ease: "easeInOut" }}
    >
      <div className="s-shortcut-row__left">
        <motion.div
          className="s-shortcut-row__icon"
          animate={recording ? { scale: [1, 1.15, 1] } : {}}
          transition={{ duration: 0.6, repeat: recording ? Infinity : 0, ease: "easeInOut" }}
        >
          <Icon />
        </motion.div>
        <span className="s-shortcut-row__label">{label}</span>
      </div>
      <div className="s-shortcut-row__right">
        <AnimatePresence>
          {(sysConflict || hotkeyConflict) && (
            <motion.span
              className="s-shortcut-conflict"
              title={sysConflict ? t("dashboard.device.systemConflict") : t("dashboard.device.hotkeyConflict").replace("{label}", hotkeyConflict?.labelKey || "")}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              !
            </motion.span>
          )}
        </AnimatePresence>
        <motion.button
          onClick={() => setRecording(true)}
          onBlur={() => setRecording(false)}
          className={`s-shortcut-key ${recording ? "recording" : ""} ${isModified ? "modified" : ""} ${flash ? "flash" : ""}`}
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.95 }}
          layout
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={recording ? "rec" : displayStr}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12 }}
            >
              {recording ? "..." : displayStr}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <AnimatePresence>
          {isModified && (
            <motion.button
              onClick={() => {
                resetOverride(actionId);
              }}
              className="s-shortcut-reset"
              title="Reset"
              initial={{ opacity: 0, scale: 0.5, x: -8 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.5, x: -8 }}
              whileHover={{ scale: 1.15, rotate: -90 }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              <IconReset />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

/* ─── Storage Stats ─── */
const StorageStats = ({ t }: { t: (key: string) => string }) => {
  const [stats, setStats] = useState({ count: 0, size: 0 });

  useEffect(() => {
    const data = localStorage.getItem("resume-storage");
    if (data) {
      try {
        const parsed = JSON.parse(data);
        const count = Object.keys(parsed.resumes || {}).length;
        const sizeBytes = new Blob([data]).size;
        setStats({ count, size: sizeBytes });
      } catch {
        setStats({ count: 0, size: data.length * 2 });
      }
    }
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const usagePercent = Math.min(100, (stats.size / (5 * 1024 * 1024)) * 100);

  return (
    <motion.div
      className="s-storage-stats"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="s-storage-stats__row">
        <span className="s-storage-stats__label">{t("dashboard.settings.storage.resumeCount")}</span>
        <span className="s-storage-stats__value">{stats.count}</span>
      </div>
      <div className="s-storage-stats__row">
        <span className="s-storage-stats__label">{t("dashboard.settings.storage.spaceUsed")}</span>
        <span className="s-storage-stats__value">{formatSize(stats.size)}</span>
      </div>
      <div className="s-storage-bar">
        <motion.div
          className="s-storage-bar__fill"
          initial={{ width: 0 }}
          animate={{ width: `${usagePercent}%` }}
          transition={{ duration: 0.8, ease: easeOutQuart }}
          style={usagePercent > 80 ? { background: "hsl(var(--destructive))" } : undefined}
        />
      </div>
      <div className="s-storage-stats__hint">{t("dashboard.settings.storage.hint")}</div>
    </motion.div>
  );
};

/* ─── Data action ─── */
const DataAction = ({
  icon: Icon,
  label,
  variant = "default",
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  variant?: "default" | "danger";
  onClick: () => void;
}) => (
  <motion.button
    className={`s-data-action ${variant}`}
    onClick={onClick}
    whileHover={{ x: 3, scale: 1.005 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: "spring", stiffness: 400, damping: 25 }}
  >
    <motion.div
      className="s-data-action__icon"
      whileHover={{ scale: 1.12 }}
    >
      <Icon />
    </motion.div>
    <span className="s-data-action__label">{label}</span>
    {variant === "danger" && <span className="s-data-action__badge">!</span>}
  </motion.button>
);

/* ─── Password Strength Indicator ─── */
const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const t = useTranslations();
  const getStrength = (pwd: string): { score: number; label: string; color: string } => {
    if (!pwd) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 2) return { score, label: t("dashboard.device.weak"), color: "hsl(var(--destructive))" };
    if (score <= 3) return { score, label: t("dashboard.device.medium"), color: "hsl(var(--warning))" };
    return { score, label: t("dashboard.device.strong"), color: "hsl(var(--success))" };
  };

  const { score, label, color } = getStrength(password);

  if (!password) return null;

  return (
    <motion.div
      className="s-password-strength"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="s-password-strength__bar">
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="s-password-strength__segment"
            animate={{
              backgroundColor: i <= score ? color : "hsl(var(--muted))",
            }}
            transition={{ duration: 0.2 }}
          />
        ))}
      </div>
      <span className="s-password-strength__label" style={{ color }}>
        {label}
      </span>
    </motion.div>
  );
};

/* ─── Device Section ─── */
const DeviceSection = () => {
  const {
    deviceUuid,
    deviceInfo,
    isBound,
    hasPassword,
    loading,
    error: deviceError,
    setPassword,
    verifyPassword,
    validatePassword,
    bindDevice,
    refresh,
  } = useDeviceBinding();
  const [passwordMode, setPasswordMode] = useState<"set" | "verify" | "change">("set");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [setting, setSetting] = useState(false);
  const [binding, setBinding] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const t = useTranslations();

  useEffect(() => {
    if (deviceInfo) {
      setPasswordMode(hasPassword ? "verify" : "set");
    }
  }, [deviceInfo, hasPassword]);

  const handleSetPassword = async () => {
    const validation = validatePassword(newPassword);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      return;
    }
    setValidationErrors([]);

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: t("dashboard.device.passwordMismatch") });
      return;
    }

    setSetting(true);
    setMessage(null);
    try {
      const success = await setPassword(newPassword);
      if (success) {
        setMessage({ type: "success", text: t("dashboard.device.passwordSetSuccess") });
        setPasswordMode("verify");
        setNewPassword("");
        setConfirmPassword("");
        if (!isBound) {
          await bindDevice();
        }
      } else {
        setMessage({ type: "error", text: t("dashboard.device.passwordSetFailed") });
      }
    } finally {
      setSetting(false);
    }
  };

  const handleVerifyPassword = async () => {
    if (!currentPassword) return;

    setVerifying(true);
    setMessage(null);
    try {
      const valid = await verifyPassword(currentPassword);
      if (valid) {
        setMessage({ type: "success", text: t("dashboard.device.verifySuccess") });
        setPasswordMode("change");
        setCurrentPassword("");
      } else {
        setMessage({ type: "error", text: t("dashboard.device.verifyFailed") });
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleBindDevice = async () => {
    setBinding(true);
    setMessage(null);
    try {
      const success = await bindDevice();
      if (success) {
        setMessage({ type: "success", text: t("dashboard.device.bindSuccess") });
        refresh();
      } else {
        setMessage({ type: "error", text: t("dashboard.device.bindFailed") });
      }
    } finally {
      setBinding(false);
    }
  };

  const shortUuid = deviceUuid ? `${deviceUuid.slice(0, 8)}...${deviceUuid.slice(-4)}` : "";

  return (
    <Section label={t("dashboard.settings.device.title") || "设备与安全"} delay={0.75}>
      <motion.div variants={sectionVariants} initial="hidden" animate="visible">
        <motion.div variants={cardVariants} className="s-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
          <div className="s-card__head">
            <motion.div className="s-card__icon" whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }}>
              <IconDevice />
            </motion.div>
            <div>
              <div className="s-card__title">{t("dashboard.settings.device.title") || "设备与安全"}</div>
              <div className="s-card__desc">{t("dashboard.settings.device.description") || "管理设备标识和二级密码，保护简历数据"}</div>
            </div>
            {isBound && (
              <motion.div
                className="s-sync-badge"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <IconShield className="s-sync-badge__icon" />
                {hasPassword ? t("dashboard.device.protected") : t("dashboard.device.bound")}
              </motion.div>
            )}
          </div>

          <div className="s-card__body">
            {loading ? (
              <div className="s-loading">{t("dashboard.device.loading")}</div>
            ) : (
              <div className="s-device-content">
                <div className="s-device-uuid">
                  <span className="s-device-uuid__label">{t("dashboard.device.uuid")}</span>
                  <div className="s-device-uuid__row">
                    <code className="s-device-uuid__value">{shortUuid}</code>
                    <motion.button
                      className="s-device-uuid__copy"
                      onClick={() => {
                        if (deviceUuid) {
                          navigator.clipboard.writeText(deviceUuid);
                          setMessage({ type: "success", text: t("dashboard.device.uuidCopied") });
                          setTimeout(() => setMessage(null), 2000);
                        }
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <IconFileText />
                    </motion.button>
                  </div>
                </div>

                {!isBound && (
                  <div className="s-form-field">
                    <motion.button
                      className="s-bind-btn"
                      onClick={handleBindDevice}
                      disabled={binding}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <IconFingerprint className="s-bind-btn__icon" />
                      {binding ? t("dashboard.device.binding") : t("dashboard.device.bindToDevice")}
                    </motion.button>
                  </div>
                )}

                <div className="s-password-section">
                  {passwordMode === "set" && (
                    <div className="s-password-form">
                      <h4 className="s-password-form__title">
                        <IconLock className="s-password-form__icon" />
                        {t("dashboard.device.setPassword")}
                      </h4>
                      <p className="s-password-form__desc">{t("dashboard.device.setPasswordDesc")}</p>
                      <div className="s-form-field">
                        <label>{t("dashboard.device.newPassword")}</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            setValidationErrors([]);
                          }}
                          placeholder={t("dashboard.device.passwordPlaceholder")}
                        />
                        <PasswordStrengthIndicator password={newPassword} />
                        {validationErrors.length > 0 && (
                          <motion.div
                            className="s-validation-errors"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            {validationErrors.map((err, i) => (
                              <span key={i} className="s-validation-error">{err}</span>
                            ))}
                          </motion.div>
                        )}
                      </div>
                      <div className="s-form-field">
                        <label>{t("dashboard.device.confirmPassword")}</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder={t("dashboard.device.confirmPasswordPlaceholder")}
                        />
                      </div>
                      <Button
                        onClick={handleSetPassword}
                        disabled={setting || !newPassword || !confirmPassword}
                      >
                        {setting ? t("dashboard.device.settingPassword") : t("dashboard.device.setPasswordBtn")}
                      </Button>
                    </div>
                  )}

                  {passwordMode === "verify" && (
                    <div className="s-password-form">
                      <h4 className="s-password-form__title">
                        <IconUnlock className="s-password-form__icon" />
                        {t("dashboard.device.verifyPassword")}
                      </h4>
                      <p className="s-password-form__desc">{t("dashboard.device.verifyPasswordDesc")}</p>
                      <div className="s-form-field">
                        <label>{t("dashboard.device.currentPassword")}</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder={t("dashboard.device.passwordPlaceholder")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleVerifyPassword();
                          }}
                        />
                      </div>
                      <div className="s-password-actions">
                        <Button onClick={handleVerifyPassword} disabled={verifying || !currentPassword}>
                          {verifying ? t("dashboard.device.verifying") : t("dashboard.device.verify")}
                        </Button>
                        <Button variant="outline" onClick={() => { setPasswordMode("change"); setCurrentPassword(""); }}>
                          {t("dashboard.device.changePassword")}
                        </Button>
                      </div>
                    </div>
                  )}

                  {passwordMode === "change" && (
                    <div className="s-password-form">
                      <h4 className="s-password-form__title">
                        <IconFingerprint className="s-password-form__icon" />
                        {t("dashboard.device.changePassword")}
                      </h4>
                      <div className="s-form-field">
                        <label>{t("dashboard.device.newPassword")}</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            setValidationErrors([]);
                          }}
                          placeholder={t("dashboard.device.passwordPlaceholder")}
                        />
                        <PasswordStrengthIndicator password={newPassword} />
                        {validationErrors.length > 0 && (
                          <motion.div
                            className="s-validation-errors"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            {validationErrors.map((err, i) => (
                              <span key={i} className="s-validation-error">{err}</span>
                            ))}
                          </motion.div>
                        )}
                      </div>
                      <div className="s-form-field">
                        <label>{t("dashboard.device.confirmPassword")}</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder={t("dashboard.device.confirmPasswordPlaceholder")}
                        />
                      </div>
                      <div className="s-password-actions">
                        <Button onClick={handleSetPassword} disabled={setting || !newPassword || !confirmPassword}>
                          {setting ? t("dashboard.device.saving") : t("dashboard.device.saveNewPassword")}
                        </Button>
                        <Button variant="outline" onClick={() => { setPasswordMode("verify"); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); }}>
                          {t("dashboard.device.back")}
                        </Button>
                      </div>
                    </div>
                  )}

                  {message && (
                    <motion.div
                      className={`s-message ${message.type}`}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {message.text}
                    </motion.div>
                  )}

                  {deviceError && (
                    <motion.div
                      className="s-message error"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {deviceError}
                    </motion.div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </Section>
  );
};

/* ─── Section ─── */
const Section = ({ label, children, delay = 0 }: { label: string; children: React.ReactNode; delay?: number }) => (
  <motion.div
    className="s-section"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay, ease: easeOutQuart }}
  >
    <motion.h3
      className="s-section__title"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: delay + 0.1, ease: easeOutQuart }}
    >
      {label}
    </motion.h3>
    {children}
  </motion.div>
);

/* ─── Main ─── */
const SettingsPage = () => {
  const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [folderPath, setFolderPath] = useState("");
  const [mounted, setMounted] = useState(false);
  const [syncJustConnected, setSyncJustConnected] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const t = useTranslations();
  const navMode = useNavModeStore((s) => s.navMode);
  const setTransition = useNavModeStore((s) => s.setTransition);
  const { theme, setTheme } = useTheme();
  const settingsHeroStats = [
    { label: "导航模式", value: navMode === "dock" ? "Dock" : "Sidebar", icon: IconLayout },
    { label: "主题模式", value: theme === "system" ? "System" : theme === "dark" ? "Dark" : "Light", icon: IconPalette },
    { label: "同步目录", value: directoryHandle ? t("common.configured") : t("common.notConfigured"), icon: IconCloudSync },
    { label: "快捷键分组", value: "General / AI / Panel", icon: IconKeyboard },
  ];

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    (async () => {
      try {
        const handle = await getFileHandle("syncDirectory");
        const path = await getConfig("syncDirectoryPath");
        if (handle && path) {
          const hasPermission = await verifyPermission(handle);
          if (hasPermission) { setDirectoryHandle(handle as FileSystemDirectoryHandle); setFolderPath(path); }
        }
      } catch (e) { console.error(e); }
    })();
  }, []);

  const handleSelectDirectory = useCallback(async () => {
    try {
      if (!("showDirectoryPicker" in window)) { toast.error(t("dashboard.settings.sync.browserNotSupported")); return; }
      const handle = await window.showDirectoryPicker({ mode: "readwrite" });
      if (await verifyPermission(handle)) {
        setDirectoryHandle(handle);
        setFolderPath(handle.name);
        await storeFileHandle("syncDirectory", handle);
        await storeConfig("syncDirectoryPath", handle.name);
        setSyncJustConnected(true);
        setTimeout(() => setSyncJustConnected(false), 1500);
        toast.success(t("dashboard.settings.sync.connected"));
      }
    } catch (e) { console.error(e); }
  }, [t]);

  const handleRemoveDirectory = useCallback(async () => {
    try {
      setDirectoryHandle(null); setFolderPath("");
      await storeFileHandle("syncDirectory", null);
      await storeConfig("syncDirectoryPath", "");
      toast.success(t("dashboard.settings.sync.disconnected"));
    } catch (e) { console.error(e); }
  }, [t]);

  // Shortcut groups
  const generalShortcuts = HOTKEY_DEFINITIONS.filter(d => ["save", "undo", "preview", "exportPdf"].includes(d.id));
  const aiShortcuts = HOTKEY_DEFINITIONS.filter(d => ["aiPolish", "aiCopilot", "grammarCheck", "versionHistory", "aiSnapshot", "shareResume"].includes(d.id));
  const panelShortcuts = HOTKEY_DEFINITIONS.filter(d => ["goDashboard", "toggleSidePanel", "toggleEditPanel", "togglePreviewPanel"].includes(d.id));

  const shortcutIcons: Record<string, React.ElementType> = {
    save: IconFileText, undo: IconReset, preview: IconEye, exportPdf: IconDownload,
    aiPolish: IconSparkles, aiCopilot: IconBotMessage, grammarCheck: IconKeyboard,
    versionHistory: IconHistory, aiSnapshot: IconCamera, shareResume: IconShare,
    goDashboard: IconArrowLeft, toggleSidePanel: IconSidebar, toggleEditPanel: IconLayout, togglePreviewPanel: IconEye,
  };

  return (
    <div className="s-page">
      {/* Header */}
      <motion.header
        className="relative overflow-hidden rounded-[28px] border border-indigo-200/70 bg-gradient-to-br from-indigo-50/90 via-background to-background px-5 py-5 sm:px-6 sm:py-6 dark:border-indigo-900/70 dark:from-indigo-950/30 dark:via-background dark:to-background"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: easeOutQuart }}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/80">
              <IconSparkles className="h-3.5 w-3.5" />
              <span>{t("dashboard.settings.subtitle")}</span>
            </div>
            <div className="max-w-4xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {t("dashboard.settings.title")}
            </div>
            <div className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
              {t("dashboard.settings.heroDescription")}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button type="button" className="h-10 rounded-xl px-4" onClick={() => setTransition(navMode === "sidebar" ? "to-dock" : "to-sidebar")}>
                <IconLayout className="mr-2 h-4 w-4" />
                {t("dashboard.settings.toggleNavigationMode")}
              </Button>
              <Button type="button" variant="outline" className="h-10 rounded-xl px-4" onClick={handleSelectDirectory}>
                <IconCloudSync className="mr-2 h-4 w-4" />
                {directoryHandle ? t("dashboard.settings.syncDirectory.changeFolder") : t("dashboard.settings.sync.select")}
              </Button>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1.5 text-sm font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
              <IconShield className="h-4 w-4" />
              <span>{t("dashboard.settings.controlCenter")}</span>
            </div>

            <div className="grid w-full min-w-[280px] grid-cols-2 gap-3 sm:w-[340px]">
              {settingsHeroStats.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3 shadow-sm shadow-black/[0.02]">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </div>
                    <div className="mt-2 text-xl font-semibold tracking-tight text-foreground truncate">
                      {item.value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.header>

      {/* ── Appearance ── */}
      <Section label={t("dashboard.settings.navMode.themeLabel")} delay={0.15}>
        <motion.div className="s-grid-2" variants={sectionVariants} initial="hidden" animate="visible">
          <motion.div variants={cardVariants} className="s-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
            <div className="s-card__head">
              <motion.div className="s-card__icon" whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }}>
                <IconSidebar />
              </motion.div>
              <div>
                <div className="s-card__title">{t("dashboard.settings.navMode.title")}</div>
                <div className="s-card__desc">{t("dashboard.settings.navMode.description")}</div>
              </div>
            </div>
            <div className="s-card__body">
              <div className="s-nav-list">
                <NavOption icon={IconSidebar} label={t("dashboard.settings.navMode.sidebar")} description={t("dashboard.settings.navMode.sidebarDesc")} active={navMode === "sidebar"} onClick={() => setTransition("to-sidebar")} />
                <NavOption icon={IconDock} label={t("dashboard.settings.navMode.dock")} description={t("dashboard.settings.navMode.dockDesc")} active={navMode === "dock"} onClick={() => setTransition("to-dock")} />
              </div>
            </div>
          </motion.div>

          <motion.div variants={cardVariants} className="s-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
            <div className="s-card__head">
              <motion.div className="s-card__icon s-card__icon--theme" whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }}>
                <IconPalette />
              </motion.div>
              <div>
                <div className="s-card__title">{t("dashboard.settings.navMode.themeLabel")}</div>
                <div className="s-card__desc">{t("dashboard.settings.navMode.themeDesc")}</div>
              </div>
            </div>
            <div className="s-card__body">
              {mounted && (
                <motion.div
                  className="s-theme-list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <ThemeOption icon={IconSun} label={t("dashboard.settings.navMode.light")} active={theme === "light"} onClick={() => setTheme("light")} />
                  <ThemeOption icon={IconMoon} label={t("dashboard.settings.navMode.dark")} active={theme === "dark"} onClick={() => setTheme("dark")} />
                  <ThemeOption icon={IconMonitor} label={t("dashboard.settings.navMode.system")} active={theme === "system"} onClick={() => setTheme("system")} />
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </Section>

      {/* ── Storage ── */}
      <Section label={t("dashboard.settings.sync.title")} delay={0.3}>
        <motion.div className="s-grid-2" variants={sectionVariants} initial="hidden" animate="visible">
          <motion.div variants={cardVariants} className="s-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
            <div className="s-card__head">
              <motion.div className="s-card__icon s-card__icon--sync" whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }}>
                <IconCloudSync />
              </motion.div>
              <div className="s-card__head-text">
                <div className="s-card__title">{t("dashboard.settings.sync.title")}</div>
                <div className="s-card__desc">{t("dashboard.settings.sync.description")}</div>
              </div>
              <AnimatePresence>
                {directoryHandle && (
                  <motion.div
                    className="s-sync-badge"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <motion.span
                      className="s-sync-badge__dot"
                      animate={syncJustConnected
                        ? { scale: [1, 1.8, 1], opacity: [1, 0.5, 1] }
                        : { scale: [1, 1, 1], opacity: [1, 0.4, 1] }
                      }
                      transition={syncJustConnected
                        ? { duration: 0.5, repeat: 2 }
                        : { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      }
                    />
                    {t("dashboard.settings.sync.connected")}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="s-card__body">
              <div className="s-sync-row">
                <div className="s-sync-path-wrap">
                  {directoryHandle ? (
                    <motion.div
                      className="s-sync-path"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <IconFolder className="s-sync-path__icon" />
                      <span className="s-sync-path__text">{folderPath}</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      className="s-sync-empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {t("dashboard.settings.syncDirectory.noFolderConfigured")}
                    </motion.div>
                  )}
                </div>
                <div className="s-sync-actions">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                    <Button onClick={handleSelectDirectory} className="s-sync-btn">{directoryHandle ? t("dashboard.settings.syncDirectory.changeFolder") : t("dashboard.settings.sync.select")}</Button>
                  </motion.div>
                  <AnimatePresence>
                    {directoryHandle && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        whileHover={{ scale: 1.1, rotate: -5 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Button onClick={handleRemoveDirectory} variant="outline" size="icon" className="s-sync-remove" title={t("dashboard.settings.sync.removeFolder")}><IconTrash /></Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div variants={cardVariants} className="s-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
            <div className="s-card__head">
              <motion.div className="s-card__icon s-card__icon--data" whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }}>
                <IconServer />
              </motion.div>
              <div>
                <div className="s-card__title">{t("dashboard.settings.storage.title")}</div>
                <div className="s-card__desc">{t("dashboard.settings.storage.description")}</div>
              </div>
            </div>
            <div className="s-card__body">
              <StorageStats t={t} />
              <div className="s-storage-actions">
                <DataAction icon={IconDownload} label={t("dashboard.settings.storage.backup")} onClick={() => {
                  const data = localStorage.getItem("resume-storage");
                  if (data) { const b = new Blob([data], { type: "application/json" }); const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `resume-factory-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(u); toast.success(t("dashboard.settings.storage.backupSuccess")); }
                  else toast.info(t("dashboard.settings.storage.noData"));
                }} />
                <DataAction icon={IconTrash} label={t("dashboard.settings.storage.clear")} variant="danger" onClick={() => {
                  setClearConfirmOpen(true);
                }} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </Section>

      {/* ── Shortcuts ── */}
      <Section label={t("dashboard.settings.shortcuts.title")} delay={0.45}>
        <motion.div variants={sectionVariants} initial="hidden" animate="visible">
          <motion.div variants={cardVariants} className="s-card" whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
            <div className="s-card__head">
              <motion.div className="s-card__icon s-card__icon--shortcut" whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.4 }}>
                <IconKeyboard />
              </motion.div>
              <div>
                <div className="s-card__title">{t("dashboard.settings.shortcuts.title")}</div>
                <div className="s-card__desc">{t("dashboard.settings.shortcuts.description")}</div>
              </div>
            </div>
            <div className="s-card__body s-card__body--scroll">
              <motion.div
                className="s-shortcut-group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <span className="s-shortcut-group__label">{t("dashboard.device.generalShortcuts")}</span>
                {generalShortcuts.map((d, i) => (
                  <motion.div
                    key={d.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.25, ease: easeOutQuart }}
                  >
                    <ShortcutRow actionId={d.id} label={t(`dashboard.settings.shortcuts.${d.labelKey}`)} icon={shortcutIcons[d.id] || IconKeyboard} />
                  </motion.div>
                ))}
              </motion.div>
              <motion.div
                className="s-shortcut-group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
              >
                <span className="s-shortcut-group__label">{t("dashboard.device.aiShortcuts")}</span>
                {aiShortcuts.map((d, i) => (
                  <motion.div
                    key={d.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + i * 0.04, duration: 0.25, ease: easeOutQuart }}
                  >
                    <ShortcutRow actionId={d.id} label={t(`dashboard.settings.shortcuts.${d.labelKey}`)} icon={shortcutIcons[d.id] || IconKeyboard} />
                  </motion.div>
                ))}
              </motion.div>
              <motion.div
                className="s-shortcut-group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <span className="s-shortcut-group__label">{t("dashboard.device.panelShortcuts")}</span>
                {panelShortcuts.map((d, i) => (
                  <motion.div
                    key={d.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.04, duration: 0.25, ease: easeOutQuart }}
                  >
                    <ShortcutRow actionId={d.id} label={t(`dashboard.settings.shortcuts.${d.labelKey}`)} icon={shortcutIcons[d.id] || IconKeyboard} />
                  </motion.div>
                ))}
              </motion.div>
              <div className="s-shortcut-footer">
                <span className="s-shortcut-hint">{t("dashboard.device.shortcutHint")}</span>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                  <Button variant="ghost" size="sm" className="s-shortcut-resetAll" onClick={() => { useHotkeyStore.getState().resetAll(); toast.success(t("dashboard.device.resetSuccess")); }}>
                    <motion.div
                      animate={{ rotate: [0, 0, -360] }}
                      transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] }}
                      key={`reset-${Date.now()}`}
                    >
                      <IconReset className="s-shortcut-resetAll__icon" />
                    </motion.div>
                    {t("dashboard.device.resetAll")}
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </Section>

      <DeviceSection />

      {/* Clear Data Confirmation Dialog */}
      <AlertDialog open={clearConfirmOpen} onOpenChange={setClearConfirmOpen}>
        <AlertDialogContent className="sm:max-w-[420px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-lg">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <IconTrash className="h-4 w-4" />
              </div>
              {t("dashboard.settings.storage.clear")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground pt-1">
              {t("dashboard.settings.storage.clearConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogLiquidFooter
            variant="destructive"
            cancelText={t("common.cancel") || "Cancel"}
            actionText={t("dashboard.settings.storage.clear")}
            onActionClick={() => {
              localStorage.removeItem("resume-storage");
              toast.success(t("dashboard.settings.storage.clearSuccess"));
              setClearConfirmOpen(false);
            }}
          />
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const runtime = "edge";
export default SettingsPage;
