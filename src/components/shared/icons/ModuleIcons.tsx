import React from "react";

interface IconProps {
  size?: number;
  className?: string;
  active?: boolean;
}

/**
 * Resume Module Icons
 * Style matches SidebarIcons: clean lines, subtle fills, monochromatic with opacity layers
 */

// Basic/Personal Info: User card with lines
export const IconBasic: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="9" cy="8" r="3"
      className={active ? "fill-foreground/70" : "fill-muted-foreground/70"} />
    <path d="M3 18c0-3 2.5-5 6-5s6 2 6 5"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" strokeLinecap="round" />
    <rect x="17" y="5" width="4" height="1.5" rx="0.5"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"} />
    <rect x="17" y="9" width="3" height="1.5" rx="0.5"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"} />
    <rect x="17" y="13" width="4" height="1.5" rx="0.5"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"} />
  </svg>
);

// Experience: Briefcase
export const IconExperience: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="7" width="18" height="13" rx="2"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" />
    <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" strokeLinecap="round" />
    <line x1="3" y1="12" x2="21" y2="12"
      className={active ? "stroke-foreground/50" : "stroke-muted-foreground/50"}
      strokeWidth="1" />
    <rect x="10" y="10.5" width="4" height="3" rx="0.5"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"} />
  </svg>
);

// Skills: Lightning / Zap
export const IconSkills: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
      className={active ? "fill-foreground" : "fill-muted-foreground"} />
    <path d="M18.5 14l1 3 2.5 1-2.5 1-1 3-1-3-2.5-1 2.5-1 1-3z"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"} />
  </svg>
);

// Education: Graduation cap
export const IconEducation: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 3L2 9l10 6 10-6L12 3z"
      className={active ? "fill-foreground/70" : "fill-muted-foreground/70"} />
    <path d="M6 11v5c0 2 2.5 4 6 4s6-2 6-4v-5"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" strokeLinecap="round" />
    <line x1="20" y1="9" x2="20" y2="17"
      className={active ? "stroke-foreground/60" : "stroke-muted-foreground/60"}
      strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="20" cy="17.5" r="1"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"} />
  </svg>
);

// Projects: Rocket
export const IconProjects: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2C12 2 7 7 7 13l5 5 5-5c0-6-5-11-5-11z"
      className={active ? "fill-foreground/70" : "fill-muted-foreground/70"} />
    <circle cx="12" cy="10" r="2"
      className={active ? "fill-foreground" : "fill-muted-foreground"} />
    <path d="M5 16l-2 4 4-2"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"} />
    <path d="M19 16l2 4-4-2"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"} />
  </svg>
);

// Self Evaluation: Chat bubble
export const IconSelfEval: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H8l-4 4v-4H5a2 2 0 01-2-2V5z"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" />
    <rect x="7" y="7" width="6" height="1.5" rx="0.5"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"} />
    <rect x="7" y="11" width="10" height="1.5" rx="0.5"
      className={active ? "fill-foreground/40" : "fill-muted-foreground/40"} />
  </svg>
);

// Certificates: Trophy/Award
export const IconCertificates: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="9" r="6"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" />
    <path d="M12 3v2M12 13v2M7 9H5M19 9h-2"
      className={active ? "stroke-foreground/60" : "stroke-muted-foreground/60"}
      strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="9" r="2"
      className={active ? "fill-foreground/60" : "fill-muted-foreground/60"} />
    <path d="M9 15l-1 6 4-2 4 2-1-6"
      className={active ? "stroke-foreground/60" : "stroke-muted-foreground/60"}
      strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

// Custom Section: Plus in box
export const IconCustom: React.FC<IconProps> = ({ size = 18, className, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="3" width="18" height="18" rx="3"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="1.5" />
    <line x1="12" y1="8" x2="12" y2="16"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="2" strokeLinecap="round" />
    <line x1="8" y1="12" x2="16" y2="12"
      className={active ? "stroke-foreground" : "stroke-muted-foreground"}
      strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Map of module id -> icon component
 */
export const MODULE_ICONS: Record<string, React.FC<IconProps>> = {
  basic: IconBasic,
  experience: IconExperience,
  skills: IconSkills,
  education: IconEducation,
  projects: IconProjects,
  selfEvaluation: IconSelfEval,
  certificates: IconCertificates,
  custom: IconCustom,
};

/**
 * Get icon component by module id.
 * Falls back to IconCustom for unknown modules.
 */
export const getModuleIcon = (moduleId: string): React.FC<IconProps> => {
  if (moduleId.startsWith("custom")) return IconCustom;
  return MODULE_ICONS[moduleId] || IconCustom;
};
