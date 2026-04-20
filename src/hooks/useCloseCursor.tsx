import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Hook: 在 Dialog overlay 上显示自定义圆叉光标
 * - 鼠标在 overlay（模态框外部）时显示圆叉光标
 * - 鼠标在 content（模态框内部）时恢复原生光标
 * - 需要在 DialogContent 上设置 overlayClassName="cursor-none"
 */
export function useCloseCursor(enabled: boolean) {
    const cursorFollowRef = useRef<HTMLDivElement>(null);
    const cursorAddonRef = useRef<HTMLDivElement>(null);
    const strokeMask1Ref = useRef<HTMLDivElement>(null);
    const strokeMask2Ref = useRef<HTMLDivElement>(null);

    // Inject CSS once
    useEffect(() => {
        if (document.getElementById('dm-close-cursor-styles')) return;
        const style = document.createElement('style');
        style.id = 'dm-close-cursor-styles';
        style.textContent = `
            .dm-cursor-follow {
                position: fixed; left: 0; top: 0;
                width: 0; height: 0;
                pointer-events: none; z-index: 9999;
                will-change: transform;
            }
            .dm-cursor-addon {
                position: absolute; left: 0; top: 0;
                width: 48px; height: 48px;
                transform: translate(-50%, -50%) scale(0.72);
                transform-origin: center center;
                opacity: 0;
                will-change: transform, opacity;
                filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3));
            }
            .dm-cursor-circle {
                position: absolute; inset: 0;
                border-radius: 999px;
                background: rgba(0, 0, 0, 0.82);
                backdrop-filter: blur(8px) saturate(180%);
                box-shadow:
                    0 0 0 1.5px rgba(255, 255, 255, 0.4),
                    inset 0 0 0 0.5px rgba(255, 255, 255, 0.15),
                    0 12px 28px -6px rgba(0, 0, 0, 0.65);
                transition: box-shadow 0.2s ease;
            }
            .dm-cursor-x { position: absolute; inset: 0; }
            .dm-stroke-mask {
                position: absolute; left: 50%; top: 50%;
                width: 24px; height: 5.6px;
                overflow: hidden; opacity: 0;
                will-change: width, opacity;
                border-radius: 0;
            }
            .dm-stroke-mask-1 {
                transform: translate(-50%, -50%) rotate(45deg);
                transform-origin: center center;
            }
            .dm-stroke-mask-2 {
                transform: translate(-50%, -50%) rotate(-45deg);
                transform-origin: center center;
            }
            .dm-stroke-line {
                position: absolute; left: 0; top: 50%;
                width: 24px; height: 4px;
                transform: translateY(-50%);
                border-radius: 1.5px;
                background: rgba(255, 255, 255, 0.95);
                box-shadow:
                    0 0 6px rgba(255, 255, 255, 0.35),
                    0 1px 3px rgba(0, 0, 0, 0.3);
            }
        `;
        document.head.appendChild(style);
    }, []);

    // Animation logic
    useEffect(() => {
        if (!enabled) return;

        const STROKE_FULL_WIDTH = 24;
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let renderX = mouseX;
        let renderY = mouseY;
        let isInside = false;

        let circleAnim: Animation | null = null;
        let strokeAnim1: Animation | null = null;
        let strokeAnim2: Animation | null = null;
        let enterTimer: ReturnType<typeof setTimeout> | null = null;
        let leaveTimer: ReturnType<typeof setTimeout> | null = null;
        let rafId: number;

        const lerp = (a: number, b: number, n: number) => a + (b - a) * n;

        const cancelAnim = (anim: Animation | null): Animation | null => {
            if (anim) anim.cancel();
            return null;
        };

        const getScaleFromTransform = (ts: string, fallback = 1) => {
            if (!ts || ts === 'none') return fallback;
            const match = ts.match(/^matrix\((.+)\)$/);
            if (!match) return fallback;
            const v = match[1].split(',').map(Number);
            return Math.sqrt(v[0] * v[0] + v[1] * v[1]) || fallback;
        };

        const animateCircle = (show: boolean) => {
            const addon = cursorAddonRef.current;
            if (!addon) return;
            circleAnim = cancelAnim(circleAnim);
            const cs = getComputedStyle(addon);
            const fromOpacity = parseFloat(cs.opacity) || 0;
            const fromScale = getScaleFromTransform(cs.transform, 0.72);

            if (show) {
                circleAnim = addon.animate(
                    [
                        { transform: `translate(-50%,-50%) scale(${fromScale})`, opacity: fromOpacity },
                        { transform: 'translate(-50%,-50%) scale(1.14)', opacity: 1, offset: 0.68 },
                        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }
                    ],
                    { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
                );
                circleAnim.onfinish = () => {
                    addon.style.transform = 'translate(-50%,-50%) scale(1)';
                    addon.style.opacity = '1';
                };
            } else {
                circleAnim = addon.animate(
                    [
                        { transform: `translate(-50%,-50%) scale(${fromScale})`, opacity: fromOpacity },
                        { transform: 'translate(-50%,-50%) scale(0.72)', opacity: 0 }
                    ],
                    { duration: 220, easing: 'cubic-bezier(.32,.02,.67,.98)', fill: 'forwards' }
                );
                circleAnim.onfinish = () => {
                    addon.style.transform = 'translate(-50%,-50%) scale(0.72)';
                    addon.style.opacity = '0';
                };
            }
        };

        const animateStroke = (maskEl: HTMLElement, show: boolean, delay = 0) => {
            if (!maskEl) return null;
            const cs = getComputedStyle(maskEl);
            const fromWidth = parseFloat(cs.width) || 0;
            const fromOpacity = parseFloat(cs.opacity) || 0;
            const toWidth = show ? STROKE_FULL_WIDTH : 0;
            const toOpacity = show ? 1 : 0;
            return maskEl.animate(
                [
                    { width: `${fromWidth}px`, opacity: fromOpacity },
                    { width: `${toWidth}px`, opacity: toOpacity }
                ],
                {
                    duration: show ? 260 : 210,
                    delay,
                    easing: show ? 'cubic-bezier(.25,.78,.2,1)' : 'cubic-bezier(.4,0,.7,.2)',
                    fill: 'forwards'
                }
            );
        };

        const showCross = () => {
            const m1 = strokeMask1Ref.current!;
            const m2 = strokeMask2Ref.current!;
            strokeAnim1 = cancelAnim(strokeAnim1);
            strokeAnim2 = cancelAnim(strokeAnim2);
            strokeAnim1 = animateStroke(m1, true, 0);
            strokeAnim2 = animateStroke(m2, true, 110);
            if (strokeAnim1) strokeAnim1.onfinish = () => { m1.style.width = `${STROKE_FULL_WIDTH}px`; m1.style.opacity = '1'; };
            if (strokeAnim2) strokeAnim2.onfinish = () => { m2.style.width = `${STROKE_FULL_WIDTH}px`; m2.style.opacity = '1'; };
        };

        const hideCross = () => {
            const m1 = strokeMask1Ref.current!;
            const m2 = strokeMask2Ref.current!;
            strokeAnim1 = cancelAnim(strokeAnim1);
            strokeAnim2 = cancelAnim(strokeAnim2);
            strokeAnim2 = animateStroke(m2, false, 0);
            strokeAnim1 = animateStroke(m1, false, 70);
            if (strokeAnim1) strokeAnim1.onfinish = () => { m1.style.width = '0px'; m1.style.opacity = '0'; };
            if (strokeAnim2) strokeAnim2.onfinish = () => { m2.style.width = '0px'; m2.style.opacity = '0'; };
        };

        const enterState = () => {
            if (isInside) return;
            isInside = true;
            clearTimeout(enterTimer!);
            clearTimeout(leaveTimer!);
            animateCircle(true);
            enterTimer = setTimeout(() => { if (isInside) showCross(); }, 120);
        };

        const leaveState = () => {
            if (!isInside) return;
            isInside = false;
            clearTimeout(enterTimer!);
            clearTimeout(leaveTimer!);
            hideCross();
            leaveTimer = setTimeout(() => { if (!isInside) animateCircle(false); }, 120);
        };

        const handleMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            const elUnderCursor = document.elementFromPoint(e.clientX, e.clientY);
            const overlay = document.querySelector('[data-dialog-overlay]');
            if (elUnderCursor && overlay && (elUnderCursor === overlay || overlay.contains(elUnderCursor))) {
                enterState();
            } else {
                leaveState();
            }
        };

        const renderLoop = () => {
            renderX = lerp(renderX, mouseX, 0.24);
            renderY = lerp(renderY, mouseY, 0.24);
            if (cursorFollowRef.current) {
                cursorFollowRef.current.style.transform = `translate3d(${renderX}px,${renderY}px,0)`;
            }
            rafId = requestAnimationFrame(renderLoop);
        };

        rafId = requestAnimationFrame(renderLoop);
        window.addEventListener('mousemove', handleMouseMove);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('mousemove', handleMouseMove);
            clearTimeout(enterTimer!);
            clearTimeout(leaveTimer!);
            cancelAnim(circleAnim);
            cancelAnim(strokeAnim1);
            cancelAnim(strokeAnim2);
        };
    }, [enabled]);

    // Render cursor DOM via portal
    const cursorElement = enabled ? createPortal(
        <div ref={cursorFollowRef} className="dm-cursor-follow">
            <div ref={cursorAddonRef} className="dm-cursor-addon">
                <div className="dm-cursor-circle" />
                <div className="dm-cursor-x">
                    <div ref={strokeMask1Ref} className="dm-stroke-mask dm-stroke-mask-1">
                        <div className="dm-stroke-line" />
                    </div>
                    <div ref={strokeMask2Ref} className="dm-stroke-mask dm-stroke-mask-2">
                        <div className="dm-stroke-line" />
                    </div>
                </div>
            </div>
        </div>,
        document.body
    ) : null;

    return { cursorElement };
}
