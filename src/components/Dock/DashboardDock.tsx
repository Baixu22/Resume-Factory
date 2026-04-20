'use client';

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type SpringOptions,
  AnimatePresence
} from 'motion/react';
import React, { Children, cloneElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from '@/lib/navigation';
import { useTranslations } from '@/i18n/compat/client';
import { IconResumes, IconTemplates, IconSettings, IconAI, IconAnalytics } from '@/components/shared/icons/SidebarIcons';

import './DashboardDock.css';

export type DockItemData = {
  icon: React.ReactNode;
  label: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  className?: string;
};

type DockItemProps = {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  spring: SpringOptions;
  distance: number;
  baseItemSize: number;
  magnification: number;
};

function DockItem({
  children,
  className = '',
  onClick,
  mouseX,
  spring,
  distance,
  magnification,
  baseItemSize
}: DockItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isHovered = useMotionValue(0);

  const mouseDistance = useTransform(mouseX, val => {
    const rect = ref.current?.getBoundingClientRect() ?? {
      x: 0,
      width: baseItemSize
    };
    return val - rect.x - baseItemSize / 2;
  });

  const targetSize = useTransform(mouseDistance, [-distance, 0, distance], [baseItemSize, magnification, baseItemSize]);
  const size = useSpring(targetSize, spring);

  return (
    <motion.div
      ref={ref}
      style={{
        width: size,
        height: size
      }}
      onHoverStart={() => isHovered.set(1)}
      onHoverEnd={() => isHovered.set(0)}
      onFocus={() => isHovered.set(1)}
      onBlur={() => isHovered.set(0)}
      onClick={onClick}
      className={`dashboard-dock-item ${className}`}
      tabIndex={0}
      role="button"
      aria-haspopup="true"
    >
      {Children.map(children, child =>
        React.isValidElement(child)
          ? cloneElement(child as React.ReactElement<{ isHovered?: ReturnType<typeof useMotionValue<number>> }>, { isHovered })
          : child
      )}
    </motion.div>
  );
}

type DockLabelProps = {
  className?: string;
  children: React.ReactNode;
  isHovered?: ReturnType<typeof useMotionValue<number>>;
};

function DockLabel({ children, className = '', isHovered }: DockLabelProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isHovered) return;
    const unsubscribe = isHovered.on('change', latest => {
      setIsVisible(latest === 1);
    });
    return () => unsubscribe();
  }, [isHovered]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: 1, y: -10 }}
          exit={{ opacity: 0, y: 0 }}
          transition={{ duration: 0.2 }}
          className={`dashboard-dock-label ${className}`}
          role="tooltip"
          style={{ x: '-50%' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type DockIconProps = {
  className?: string;
  children: React.ReactNode;
  isHovered?: ReturnType<typeof useMotionValue<number>>;
};

function DockIcon({ children, className = '' }: DockIconProps) {
  return <div className={`dashboard-dock-icon ${className}`}>{children}</div>;
}

const AUTO_HIDE_DELAY = 2000;

export default function DashboardDock() {
  const t = useTranslations('dashboard');
  const router = useRouter();
  const pathname = usePathname();

  const [visible, setVisible] = useState(true);
  const [dockHovered, setDockHovered] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const items: DockItemData[] = useMemo(() => [
    {
      icon: <IconResumes size={42} active={pathname === '/app/dashboard/resumes'} />,
      label: t('sidebar.resumes'),
      onClick: () => router.push('/app/dashboard/resumes'),
      active: pathname === '/app/dashboard/resumes'
    },
    {
      icon: <IconTemplates size={42} active={pathname === '/app/dashboard/templates'} />,
      label: t('sidebar.templates'),
      onClick: () => router.push('/app/dashboard/templates'),
      active: pathname === '/app/dashboard/templates'
    },
    {
      icon: <IconAI size={42} active={pathname === '/app/dashboard/ai'} />,
      label: t('sidebar.ai'),
      onClick: () => router.push('/app/dashboard/ai'),
      active: pathname === '/app/dashboard/ai'
    },
    {
      icon: <IconAnalytics size={42} active={pathname === '/app/dashboard/analytics'} />,
      label: t('sidebar.analytics'),
      onClick: () => router.push('/app/dashboard/analytics'),
      active: pathname === '/app/dashboard/analytics'
    },
    {
      icon: <IconSettings size={42} active={pathname === '/app/dashboard/settings'} />,
      label: t('sidebar.settings'),
      onClick: () => router.push('/app/dashboard/settings'),
      active: pathname === '/app/dashboard/settings'
    }
  ], [pathname, router, t]);

  // Auto-hide logic
  const startHideTimer = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (!dockHovered) {
        setVisible(false);
      }
    }, AUTO_HIDE_DELAY);
  }, [dockHovered]);

  const cancelHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  // Start hide timer on mount and when dock is not hovered
  useEffect(() => {
    if (!dockHovered) {
      startHideTimer();
    } else {
      cancelHideTimer();
    }
    return () => cancelHideTimer();
  }, [dockHovered, startHideTimer, cancelHideTimer]);

  // Detect mouse near bottom edge to show dock
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const threshold = 60;
      if (e.clientY >= window.innerHeight - threshold) {
        setVisible(true);
        cancelHideTimer();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [cancelHideTimer]);

  const mouseX = useMotionValue(Infinity);
  const spring = { mass: 0.1, stiffness: 150, damping: 12 };
  const magnification = 96;
  const distance = 200;
  const panelHeight = 92;
  const baseItemSize = 68;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="dashboard-dock-container"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <motion.div
            onMouseMove={({ pageX }) => mouseX.set(pageX)}
            onMouseEnter={() => {
              setDockHovered(true);
              cancelHideTimer();
            }}
            onMouseLeave={() => {
              setDockHovered(false);
              mouseX.set(Infinity);
            }}
            className="dashboard-dock-panel"
            role="toolbar"
            aria-label="Application dock"
          >
            {items.map((item, index) => (
              <DockItem
                key={index}
                onClick={item.onClick}
                className={item.className}
                mouseX={mouseX}
                spring={spring}
                distance={distance}
                magnification={magnification}
                baseItemSize={baseItemSize}
              >
                <DockIcon>{item.icon}</DockIcon>
                <DockLabel>{item.label}</DockLabel>
              </DockItem>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
