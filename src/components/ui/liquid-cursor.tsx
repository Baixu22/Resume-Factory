"use client";

import { useEffect, useRef, useCallback } from "react";
import gsap from "gsap";

/* ==========================================
   LiquidThresholdCursor

   Faithful port of the original liquid cursor demo.
   A small dot cursor that expands into a blob when hovering
   over [data-liquid-hover] elements, with stretchy viscous
   drag-out and elastic snap-back.

   Usage:
   1. Add <LiquidCursor /> once in your layout root
   2. Add data-liquid-hover to any element you want the effect on
   3. Add a child <div data-liquid-hover-bounds /> for the hit area
   ========================================== */

interface Vec2 {
  x: number;
  y: number;
}

function vec2(x: number, y: number): Vec2 {
  return { x, y };
}

function lerpVec(current: Vec2, target: Vec2, amount: number): Vec2 {
  return {
    x: current.x + (target.x - current.x) * amount,
    y: current.y + (target.y - current.y) * amount,
  };
}

function subVec(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

function cloneVec(v: Vec2): Vec2 {
  return { x: v.x, y: v.y };
}

export default function LiquidCursor() {
  const ballRef = useRef<HTMLDivElement>(null);

  // All mutable state in a single ref to avoid re-renders
  const stateRef = useRef({
    pointer: vec2(-300, -300),

    position: {
      previous: vec2(-300, -300),
      current: vec2(-300, -300),
      target: vec2(-300, -300),
      lerpAmount: 0.16,
    },

    scale: {
      currentX: 0.01,
      currentY: 0.01,
      targetX: 0.01,
      targetY: 0.01,
      lerpAmount: 0.14,
    },

    size: {
      current: 8,
      target: 8,
      lerpAmount: 0.16,
    },

    activeHost: null as HTMLElement | null,
    state: "idle" as "idle" | "hover" | "drag-out",
    rotation: 0,

    disconnectThreshold: 92,
    hoverPull: 0.18,
    dragPull: 0.45,
    hostMoveStrength: 0.12,
    iconMoveStrength: 0.08,

    tickerFn: null as (() => void) | null,
    boundPointerMove: null as ((e: PointerEvent) => void) | null,
    boundResize: null as (() => void) | null,
    boundEnterFns: new Map() as Map<HTMLElement, (e: PointerEvent) => void>,
    observer: null as MutationObserver | null,
  });

  const getMetrics = useCallback((host: HTMLElement) => {
    const rect = host.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return { rect, cx, cy };
  }, []);

  const forceResetHost = useCallback((host: HTMLElement) => {
    const icon = host.querySelector("svg, [data-liquid-icon]");
    host.classList.remove("is-active", "is-dragging");
    gsap.set(host, { x: 0, y: 0, scale: 1 });
    if (icon) gsap.set(icon, { x: 0, y: 0 });
  }, []);

  const disconnect = useCallback(() => {
    const s = stateRef.current;
    if (!s.activeHost) return;

    const host = s.activeHost;
    const icon = host.querySelector("svg, [data-liquid-icon]");

    host.classList.remove("is-active", "is-dragging");

    gsap.to(host, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.9,
      ease: "elastic.out(1, 0.35)",
    });

    if (icon) {
      gsap.to(icon, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
      });
    }

    gsap.to(s.scale, {
      targetX: 0.01,
      targetY: 0.01,
      duration: 0.42,
      ease: "expo.out",
    });

    gsap.to(s.size, {
      target: 8,
      duration: 0.42,
      ease: "expo.out",
    });

    const el = ballRef.current;
    if (el) {
      gsap.to(el, {
        opacity: 1,
        duration: 0.26,
        delay: 0.12,
        ease: "power2.out",
      });
    }

    s.activeHost = null;
    s.state = "idle";
  }, []);

  const updateInteraction = useCallback(() => {
    const s = stateRef.current;
    if (!s.activeHost) return;

    const host = s.activeHost;
    const icon = host.querySelector("svg, [data-liquid-icon]");
    const { rect, cx, cy } = getMetrics(host);

    const dx = s.pointer.x - cx;
    const dy = s.pointer.y - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const hoverLimit = Math.max(rect.width, rect.height) * 0.72;
    const disconnectDistance = hoverLimit + s.disconnectThreshold;

    if (distance <= hoverLimit) {
      s.state = "hover";
      host.classList.add("is-active");
      host.classList.remove("is-dragging");
    } else if (distance > hoverLimit && distance < disconnectDistance) {
      s.state = "drag-out";
      host.classList.add("is-dragging");
      host.classList.remove("is-active");
    } else {
      disconnect();
      return;
    }

    const isDraggingOut = s.state === "drag-out";
    const pull = isDraggingOut ? s.dragPull : s.hoverPull;

    s.position.target.x = cx + dx * pull;
    s.position.target.y = cy + dy * pull;

    const dragProgress = gsap.utils.clamp(
      0,
      1,
      (distance - hoverLimit) / s.disconnectThreshold
    );

    s.size.target =
      Math.max(rect.width, rect.height) * (1.35 + dragProgress * 0.08);

    const hostOffsetX = dx * s.hostMoveStrength * (isDraggingOut ? 1.2 : 1);
    const hostOffsetY = dy * s.hostMoveStrength * (isDraggingOut ? 1.2 : 1);

    gsap.to(host, {
      x: hostOffsetX,
      y: hostOffsetY,
      scale: isDraggingOut ? 1.01 : 1.02,
      duration: 0.28,
      ease: "power3.out",
      overwrite: true,
    });

    if (icon) {
      const iconOffsetX = dx * s.iconMoveStrength * (isDraggingOut ? 1.4 : 1);
      const iconOffsetY = dy * s.iconMoveStrength * (isDraggingOut ? 1.4 : 1);

      gsap.to(icon, {
        x: iconOffsetX,
        y: iconOffsetY,
        duration: 0.22,
        ease: "power2.out",
        overwrite: true,
      });
    }

    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const stretchAmount = isDraggingOut
      ? Math.pow(Math.min(dragProgress, 1), 2) * 0.8
      : Math.pow(Math.min(distance / hoverLimit, 1), 2) * 0.4;

    s.scale.targetX = 1 + stretchAmount;
    s.scale.targetY = 1 - stretchAmount * 0.4;

    const el = ballRef.current;
    if (el) {
      gsap.to(el, {
        rotate: angle,
        duration: 0.3,
        ease: "power2.out",
        overwrite: true,
      });
    }
  }, [getMetrics, disconnect]);

  const activateHost = useCallback(
    (host: HTMLElement, x: number, y: number) => {
      const s = stateRef.current;
      if (s.activeHost && s.activeHost !== host) {
        forceResetHost(s.activeHost);
      }

      s.activeHost = host;
      s.state = "hover";

      host.classList.add("is-active");
      host.classList.remove("is-dragging");

      const { rect, cx, cy } = getMetrics(host);
      const baseSize = Math.max(rect.width, rect.height) * 1.35;

      s.position.current.x = x;
      s.position.current.y = y;
      s.position.previous.x = x;
      s.position.previous.y = y;
      s.position.target.x = cx;
      s.position.target.y = cy;

      s.size.current = 24;
      s.size.target = baseSize;

      s.scale.currentX = 0.35;
      s.scale.currentY = 0.35;
      s.scale.targetX = 1;
      s.scale.targetY = 1;

      const el = ballRef.current;
      if (el) {
        gsap.killTweensOf(el);
        gsap.to(el, {
          opacity: 1,
          duration: 0.16,
          ease: "power2.out",
        });
      }

      gsap.to(host, {
        scale: 1.02,
        duration: 0.22,
        ease: "power2.out",
      });

      updateInteraction();
    },
    [getMetrics, forceResetHost, updateInteraction]
  );

  // Bind a single host element's pointerenter
  const bindHost = useCallback(
    (host: HTMLElement) => {
      const s = stateRef.current;
      if (s.boundEnterFns.has(host)) return;

      const bounds = host.querySelector<HTMLElement>("[data-liquid-hover-bounds]");
      const onEnter = (event: PointerEvent) => {
        activateHost(host, event.clientX, event.clientY);
      };

      if (bounds) {
        bounds.addEventListener("pointerenter", onEnter as EventListener);
      } else {
        host.addEventListener("pointerenter", onEnter as EventListener);
      }
      s.boundEnterFns.set(host, onEnter);
    },
    [activateHost]
  );

  const unbindHost = useCallback((host: HTMLElement) => {
    const s = stateRef.current;
    const fn = s.boundEnterFns.get(host);
    if (!fn) return;

    const bounds = host.querySelector<HTMLElement>("[data-liquid-hover-bounds]");
    if (bounds) bounds.removeEventListener("pointerenter", fn as EventListener);
    else host.removeEventListener("pointerenter", fn as EventListener);
    s.boundEnterFns.delete(host);
  }, []);

  useEffect(() => {
    const s = stateRef.current;
    const el = ballRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    // Pointer move handler
    const onPointerMove = (event: PointerEvent) => {
      s.pointer.x = event.clientX;
      s.pointer.y = event.clientY;

      if (!s.activeHost) {
        s.position.target.x = event.clientX;
        s.position.target.y = event.clientY;
        s.scale.targetX = 0.01;
        s.scale.targetY = 0.01;
        s.size.target = 8;

        gsap.to(el, {
          opacity: 1,
          duration: 0.15,
          ease: "power2.out",
        });
        return;
      }
      updateInteraction();
    };

    // Initial bind for elements already in the DOM
    document.querySelectorAll("[data-liquid-hover]").forEach((hostEl) => {
      bindHost(hostEl as HTMLElement);
    });

    // MutationObserver: auto-bind on dynamically added elements
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (let i = 0; i < mutation.addedNodes.length; i++) {
          const node = mutation.addedNodes[i];
          if (node instanceof HTMLElement) {
            if (node.hasAttribute("data-liquid-hover")) {
              bindHost(node);
            }
            node.querySelectorAll?.("[data-liquid-hover]").forEach((child) => {
              bindHost(child as HTMLElement);
            });
          }
        }
        for (let i = 0; i < mutation.removedNodes.length; i++) {
          const node = mutation.removedNodes[i];
          if (node instanceof HTMLElement) {
            if (node.hasAttribute("data-liquid-hover")) {
              unbindHost(node);
            }
            node.querySelectorAll?.("[data-liquid-hover]").forEach((child) => {
              unbindHost(child as HTMLElement);
            });
            // If the active host was removed, disconnect
            if (
              s.activeHost &&
              (node === s.activeHost || node.contains(s.activeHost))
            ) {
              s.activeHost = null;
              s.state = "idle";
            }
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    s.observer = observer;

    window.addEventListener("pointermove", onPointerMove);
    s.boundPointerMove = onPointerMove;

    const onResize = () => {
      if (s.activeHost) updateInteraction();
    };
    window.addEventListener("resize", onResize);
    s.boundResize = onResize;

    // Render loop
    const render = () => {
      // Guard: skip if ball element is no longer in the DOM
      if (!el.isConnected) return;
      s.position.current = lerpVec(
        s.position.current,
        s.position.target,
        s.position.lerpAmount
      );

      s.scale.currentX = gsap.utils.interpolate(
        s.scale.currentX,
        s.scale.targetX,
        s.scale.lerpAmount
      );

      s.scale.currentY = gsap.utils.interpolate(
        s.scale.currentY,
        s.scale.targetY,
        s.scale.lerpAmount
      );

      s.size.current = gsap.utils.interpolate(
        s.size.current,
        s.size.target,
        s.size.lerpAmount
      );

      const delta = subVec(s.position.current, s.position.previous);
      s.position.previous = cloneVec(s.position.current);

      gsap.set(el, {
        x: s.position.current.x,
        y: s.position.current.y,
        width: s.size.current,
        height: s.size.current,
        scaleX: s.scale.currentX,
        scaleY: s.scale.currentY,
      });
    };

    s.tickerFn = render;
    gsap.ticker.add(render);

    return () => {
      if (s.tickerFn) {
        gsap.ticker.remove(s.tickerFn);
        s.tickerFn = null;
      }
      if (s.observer) {
        s.observer.disconnect();
        s.observer = null;
      }

      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      // Kill all pending gsap tweens on the ball element
      if (el) gsap.killTweensOf(el);

      // Unbind all hosts
      s.boundEnterFns.forEach((fn, host) => {
        const bounds = host.querySelector<HTMLElement>("[data-liquid-hover-bounds]");
        if (bounds) bounds.removeEventListener("pointerenter", fn as EventListener);
        else host.removeEventListener("pointerenter", fn as EventListener);
      });
      s.boundEnterFns.clear();

      // Reset active host — kill tweens on it too
      if (s.activeHost) {
        gsap.killTweensOf(s.activeHost);
        forceResetHost(s.activeHost);
        s.activeHost = null;
      }
      s.state = "idle";
    };
  }, [activateHost, updateInteraction, disconnect, forceResetHost, getMetrics, bindHost, unbindHost]);

  return (
    <div
      ref={ballRef}
      className="liquid-cursor-ball"
      aria-hidden="true"
    />
  );
}
