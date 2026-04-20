import React from "react";

interface P { className?: string }

/* Solar linear icons for settings — monochrome, stroke-based */
export const IconSidebar = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 11c0-3.771 0-5.657 1.172-6.828S6.229 3 10 3h4c3.771 0 5.657 0 6.828 1.172S22 7.229 22 11v2c0 3.771 0 5.657-1.172 6.828S17.771 21 14 21h-4c-3.771 0-5.657 0-6.828-1.172S2 16.771 2 13z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M15 21V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconPalette = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 6a4 4 0 1 1 8 0v12a4 4 0 0 1-8 0z" stroke="currentColor" strokeWidth="1.5" />
    <path d="m10 8.243 3.313-3.314a4 4 0 0 1 5.657 5.657L9.306 20.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M6 22h12a4 4 0 0 0 0-8h-2.5M7 18a1 1 0 1 1-2 0 1 1 0 0 1 2 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconCloudSync = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M6.286 19C3.919 19 2 17.104 2 14.765s1.919-4.236 4.286-4.236q.427.001.83.08m7.265-2.582a5.8 5.8 0 0 1 1.905-.321c.654 0 1.283.109 1.87.309m-11.04 2.594a5.6 5.6 0 0 1-.354-1.962C6.762 5.528 9.32 3 12.476 3c2.94 0 5.361 2.194 5.68 5.015m-11.04 2.594a4.3 4.3 0 0 1 1.55.634m9.49-3.228C20.392 8.78 22 10.881 22 13.353c0 2.707-1.927 4.97-4.5 5.52" />
      <path strokeLinejoin="round" d="M12 22v-6m0 6 2-2m-2 2-2-2" />
    </g>
  </svg>
);

export const IconServer = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 18c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C3.602 15 4.068 15 5 15h14c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C22 16.602 22 17.068 22 18s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C20.398 21 19.932 21 19 21H5c-.932 0-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C2 19.398 2 18.932 2 18zm0-6c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C3.602 9 4.068 9 5 9h14c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C22 10.602 22 11.068 22 12s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C20.398 15 19.932 15 19 15H5c-.932 0-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C2 13.398 2 12.932 2 12zm0-6c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C3.602 3 4.068 3 5 3h14c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C22 4.602 22 5.068 22 6s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C20.398 9 19.932 9 19 9H5c-.932 0-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C2 7.398 2 6.932 2 6z" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="5" cy="6" r="1" fill="currentColor" /><circle cx="5" cy="18" r="1" fill="currentColor" />
  </svg>
);

export const IconKeyboard = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M7 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0m0 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m0-3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m0 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3-3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m0 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3-3a1 1 0 1 1-2 0 1 1 0 0 1 2 0m0 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0" fill="currentColor" />
    <path d="M2 11c0-2.828 0-4.243.879-5.121C3.757 5 5.172 5 8 5h8c2.828 0 4.243 0 5.121.879C22 6.757 22 8.172 22 11v2c0 2.828 0 4.243-.879 5.121C20.243 19 18.828 19 16 19H8c-2.828 0-4.243 0-5.121-.879C2 17.243 2 15.828 2 13z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7 16h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconInfoCircle = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 17v-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="8" r="1" fill="currentColor" />
  </svg>
);

export const IconDock = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 18c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C3.602 16 4.068 16 5 16h14c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C22 16.602 22 17.068 22 18s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C20.398 20 19.932 20 19 20H5c-.932 0-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C2 18.398 2 17.932 2 18z" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="8" cy="18" r="1" fill="currentColor" /><circle cx="12" cy="18" r="1" fill="currentColor" /><circle cx="16" cy="18" r="1" fill="currentColor" />
  </svg>
);

export const IconSun = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconMoon = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M21.543 12.607A9 9 0 1 1 11.393 2.457a7 7 0 0 0 10.15 10.15z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconMonitor = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 10c0-3.771 0-5.657 1.172-6.828S6.229 2 10 2h4c3.771 0 5.657 0 6.828 1.172S22 6.229 22 10s0 5.657-1.172 6.828S17.771 18 14 18h-4c-3.771 0-5.657 0-6.828-1.172S2 13.771 2 10z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 18v4m-4 0h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconDownload = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2v12m0 0-3.5-3.5M12 14l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2 17l.621 2.485A2 2 0 0 0 4.561 21h14.878a2 2 0 0 0 1.94-1.515L22 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconUpload = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 14V2m0 0L8.5 5.5M12 2l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2 17l.621 2.485A2 2 0 0 0 4.561 21h14.878a2 2 0 0 0 1.94-1.515L22 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconTrash = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M20 5H4m16 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 5m4 0V3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconFolder = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 7c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C3.602 4 4.068 4 5 4h3.434c.418 0 .627 0 .816.056.164.05.314.133.44.245.145.128.242.306.436.662L11 7h8c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C22 8.602 22 9.068 22 10v7c0 .932 0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C20.398 19 19.932 19 19 19H5c-.932 0-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C2 18.398 2 17.932 2 17z" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const IconReset = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 3v5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSparkles = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2l1.09 4.41a2 2 0 0 0 1.5 1.5L19 9l-4.41 1.09a2 2 0 0 0-1.5 1.5L12 16l-1.09-4.41a2 2 0 0 0-1.5-1.5L5 9l4.41-1.09a2 2 0 0 0 1.5-1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 18l.5 2 .5.5.5-.5.5-2-.5-2-.5-.5-.5.5zm10-2l.75 3 .75.75.75-.75.75-3-.75-3-.75-.75-.75.75z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconArrowLeft = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconLayout = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 8c0-2.828 0-4.243.879-5.121C4.757 2 6.172 2 9 2h6c2.828 0 4.243 0 5.121.879C21 3.757 21 5.172 21 8v8c0 2.828 0 4.243-.879 5.121C19.243 22 17.828 22 15 22H9c-2.828 0-4.243 0-5.121-.879C3 20.243 3 18.828 3 16z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 12h18" stroke="currentColor" strokeWidth="1.5" /><path d="M12 2v20" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const IconEye = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const IconFileText = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 2v6h6M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconDevice = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 18h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconLock = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="16" r="1" fill="currentColor" />
  </svg>
);

export const IconUnlock = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 11V7a4 4 0 0 1 7.83-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="12" cy="16" r="1" fill="currentColor" />
  </svg>
);

export const IconShield = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconFingerprint = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 10a2 2 0 0 0-2 2v4a6 6 0 0 1-5.5 5.98c-.13.01-.27.02-.4.02A8 8 0 1 1 17 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12 10v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M8.5 10a3.5 3.5 0 0 0 7 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconHistory = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 3v5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconShare = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="m8.59 13.51 6.83 3.98M15.41 6.51 8.59 10.49" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const IconCamera = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="13" r="3" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const IconBotMessage = ({ className }: P) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2a2 2 0 0 1 2 2v1h3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h3V4a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 14s.5 1 3 1 3-1 3-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="9" cy="11" r="1" fill="currentColor" />
    <circle cx="15" cy="11" r="1" fill="currentColor" />
  </svg>
);
