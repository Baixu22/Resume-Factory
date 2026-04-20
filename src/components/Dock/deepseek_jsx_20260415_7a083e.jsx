// CursorCross.jsx
import { useEffect, useRef, useCallback } from 'react';

/**
 * 高级感圆叉光标组件
 * 
 * @param {Object} props
 * @param {string[]} [props.activeSelectors] - CSS选择器数组，匹配的元素会触发自定义光标
 * @param {React.RefObject[]} [props.activeRefs] - React ref 数组，对应的DOM元素会触发自定义光标
 * @param {boolean} [props.enabled=true] - 是否启用自定义光标
 * @param {number} [props.smoothFactor=0.24] - 跟随平滑系数 (0-1)
 * 
 * @example
 * // 用法1: 使用CSS选择器
 * <CursorCross activeSelectors={['.card', '#special-button']} />
 * 
 * @example
 * // 用法2: 使用ref
 * const ref1 = useRef(null);
 * const ref2 = useRef(null);
 * <CursorCross activeRefs={[ref1, ref2]} />
 * 
 * @example
 * // 组合使用
 * <CursorCross 
 *   activeSelectors={['.hero']} 
 *   activeRefs={[modalRef]} 
 * />
 */
const CursorCross = ({
  activeSelectors = [],
  activeRefs = [],
  enabled = true,
  smoothFactor = 0.24
}) => {
  // Refs
  const cursorFollowRef = useRef(null);
  const cursorAddonRef = useRef(null);
  const strokeMask1Ref = useRef(null);
  const strokeMask2Ref = useRef(null);
  
  const mousePos = useRef({ x: 0, y: 0 });
  const renderPos = useRef({ x: 0, y: 0 });
  const rafId = useRef(null);
  
  const isActive = useRef(false);               // 是否有任意激活区域被hover
  const activeElements = useRef(new Set());     // 当前实际监听的DOM元素集合
  
  const animRefs = useRef({
    circle: null,
    stroke1: null,
    stroke2: null,
    enterTimer: null,
    leaveTimer: null
  });

  // 常量
  const STROKE_FULL_WIDTH = 28; // 与CSS保持一致

  // --- 工具函数 ---
  const lerp = (a, b, t) => a + (b - a) * t;

  const cancelAnim = (anim) => {
    if (anim) anim.cancel();
    return null;
  };

  const getScaleFromTransform = (transform, fallback = 1) => {
    if (!transform || transform === 'none') return fallback;
    const match = transform.match(/^matrix\((.+)\)$/);
    if (!match) return fallback;
    const values = match[1].split(',').map(Number);
    return Math.sqrt(values[0] * values[0] + values[1] * values[1]) || fallback;
  };

  // --- 动画函数 (依赖DOM元素ref) ---
  const animateCircle = useCallback((show) => {
    const circle = cursorAddonRef.current;
    if (!circle) return;
    
    const anims = animRefs.current;
    anims.circle = cancelAnim(anims.circle);
    
    const computed = getComputedStyle(circle);
    const fromOpacity = parseFloat(computed.opacity) || 0;
    const fromScale = getScaleFromTransform(computed.transform, 0.72);
    
    if (show) {
      anims.circle = circle.animate(
        [
          { transform: `translate(-50%, -50%) scale(${fromScale})`, opacity: fromOpacity },
          { transform: `translate(-50%, -50%) scale(1.14)`, opacity: 1, offset: 0.68 },
          { transform: `translate(-50%, -50%) scale(1)`, opacity: 1 }
        ],
        { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
      );
      anims.circle.onfinish = () => {
        circle.style.transform = 'translate(-50%, -50%) scale(1)';
        circle.style.opacity = '1';
      };
    } else {
      anims.circle = circle.animate(
        [
          { transform: `translate(-50%, -50%) scale(${fromScale})`, opacity: fromOpacity },
          { transform: `translate(-50%, -50%) scale(0.72)`, opacity: 0 }
        ],
        { duration: 220, easing: 'cubic-bezier(.32,.02,.67,.98)', fill: 'forwards' }
      );
      anims.circle.onfinish = () => {
        circle.style.transform = 'translate(-50%, -50%) scale(0.72)';
        circle.style.opacity = '0';
      };
    }
  }, []);

  const animateStroke = useCallback((maskEl, show, delay = 0) => {
    if (!maskEl) return null;
    
    const computed = getComputedStyle(maskEl);
    const fromWidth = parseFloat(computed.width) || 0;
    const fromOpacity = parseFloat(computed.opacity) || 0;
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
  }, [STROKE_FULL_WIDTH]);

  const showCross = useCallback(() => {
    const mask1 = strokeMask1Ref.current;
    const mask2 = strokeMask2Ref.current;
    const anims = animRefs.current;
    
    anims.stroke1 = cancelAnim(anims.stroke1);
    anims.stroke2 = cancelAnim(anims.stroke2);
    
    anims.stroke1 = animateStroke(mask1, true, 0);
    anims.stroke2 = animateStroke(mask2, true, 110);
    
    if (anims.stroke1) anims.stroke1.onfinish = () => {
      mask1.style.width = `${STROKE_FULL_WIDTH}px`;
      mask1.style.opacity = '1';
    };
    if (anims.stroke2) anims.stroke2.onfinish = () => {
      mask2.style.width = `${STROKE_FULL_WIDTH}px`;
      mask2.style.opacity = '1';
    };
  }, [animateStroke, STROKE_FULL_WIDTH]);

  const hideCross = useCallback(() => {
    const mask1 = strokeMask1Ref.current;
    const mask2 = strokeMask2Ref.current;
    const anims = animRefs.current;
    
    anims.stroke1 = cancelAnim(anims.stroke1);
    anims.stroke2 = cancelAnim(anims.stroke2);
    
    anims.stroke2 = animateStroke(mask2, false, 0);
    anims.stroke1 = animateStroke(mask1, false, 70);
    
    if (anims.stroke1) anims.stroke1.onfinish = () => {
      mask1.style.width = '0px';
      mask1.style.opacity = '0';
    };
    if (anims.stroke2) anims.stroke2.onfinish = () => {
      mask2.style.width = '0px';
      mask2.style.opacity = '0';
    };
  }, [animateStroke]);

  // --- 进入/离开处理 ---
  const handleEnter = useCallback(() => {
    const anims = animRefs.current;
    clearTimeout(anims.enterTimer);
    clearTimeout(anims.leaveTimer);
    
    isActive.current = true;
    animateCircle(true);
    
    anims.enterTimer = setTimeout(() => {
      if (isActive.current) showCross();
    }, 120);
  }, [animateCircle, showCross]);

  const handleLeave = useCallback(() => {
    const anims = animRefs.current;
    clearTimeout(anims.enterTimer);
    clearTimeout(anims.leaveTimer);
    
    isActive.current = false;
    hideCross();
    
    anims.leaveTimer = setTimeout(() => {
      if (!isActive.current) animateCircle(false);
    }, 120);
  }, [animateCircle, hideCross]);

  // --- 渲染循环 (鼠标跟随) ---
  const renderLoop = useCallback(() => {
    renderPos.current.x = lerp(renderPos.current.x, mousePos.current.x, smoothFactor);
    renderPos.current.y = lerp(renderPos.current.y, mousePos.current.y, smoothFactor);
    
    if (cursorFollowRef.current) {
      cursorFollowRef.current.style.transform = 
        `translate3d(${renderPos.current.x}px, ${renderPos.current.y}px, 0)`;
    }
    
    rafId.current = requestAnimationFrame(renderLoop);
  }, [smoothFactor]);

  // --- 鼠标移动 ---
  const handleMouseMove = useCallback((e) => {
    mousePos.current.x = e.clientX;
    mousePos.current.y = e.clientY;
  }, []);

  // --- 初始化/清理激活元素监听 ---
  useEffect(() => {
    if (!enabled) return;
    
    // 收集所有激活元素
    const elements = new Set();
    
    // 通过选择器收集
    activeSelectors.forEach(selector => {
      try {
        document.querySelectorAll(selector).forEach(el => elements.add(el));
      } catch (e) {
        console.warn(`CursorCross: 无效的选择器 "${selector}"`);
      }
    });
    
    // 通过ref收集
    activeRefs.forEach(ref => {
      if (ref?.current) elements.add(ref.current);
    });
    
    // 移除旧监听
    activeElements.current.forEach(el => {
      el.removeEventListener('mouseenter', handleEnter);
      el.removeEventListener('mouseleave', handleLeave);
    });
    
    // 添加新监听
    elements.forEach(el => {
      el.addEventListener('mouseenter', handleEnter);
      el.addEventListener('mouseleave', handleLeave);
    });
    
    activeElements.current = elements;
    
    // 如果当前鼠标正悬停在某个激活元素上，需要立即激活光标（处理初始化时的状态）
    const hoveredActive = Array.from(elements).some(el => el.matches(':hover'));
    if (hoveredActive && !isActive.current) {
      handleEnter();
    }
    
    return () => {
      activeElements.current.forEach(el => {
        el.removeEventListener('mouseenter', handleEnter);
        el.removeEventListener('mouseleave', handleLeave);
      });
      activeElements.current.clear();
    };
  }, [enabled, activeSelectors, activeRefs, handleEnter, handleLeave]);

  // --- 全局鼠标监听 & 渲染循环 ---
  useEffect(() => {
    if (!enabled) return;
    
    // 初始化鼠标位置为窗口中心
    mousePos.current.x = window.innerWidth / 2;
    mousePos.current.y = window.innerHeight / 2;
    renderPos.current.x = mousePos.current.x;
    renderPos.current.y = mousePos.current.y;
    
    window.addEventListener('mousemove', handleMouseMove);
    rafId.current = requestAnimationFrame(renderLoop);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
      
      // 清理动画
      const anims = animRefs.current;
      clearTimeout(anims.enterTimer);
      clearTimeout(anims.leaveTimer);
      cancelAnim(anims.circle);
      cancelAnim(anims.stroke1);
      cancelAnim(anims.stroke2);
    };
  }, [enabled, handleMouseMove, renderLoop]);

  // --- 注入样式 (使用<style>标签，确保只注入一次) ---
  useEffect(() => {
    const styleId = 'cursor-cross-styles';
    if (document.getElementById(styleId)) return;
    
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* CursorCross 组件样式 */
      .cursor-cross-follow {
        position: fixed;
        left: 0;
        top: 0;
        width: 0;
        height: 0;
        pointer-events: none;
        z-index: 9999;
        will-change: transform;
      }
      
      .cursor-cross-addon {
        position: absolute;
        left: 0;
        top: 0;
        width: 56px;
        height: 56px;
        transform: translate(-50%, -50%) scale(0.72);
        transform-origin: center center;
        opacity: 0;
        will-change: transform, opacity;
        filter: drop-shadow(0 10px 16px rgba(0,0,0,0.3));
      }
      
      .cursor-cross-circle {
        position: absolute;
        inset: 0;
        border-radius: 999px;
        background: rgba(6, 6, 6, 0.78);
        backdrop-filter: blur(8px) saturate(200%);
        box-shadow: 
          0 0 0 1.5px rgba(255, 255, 255, 0.6),
          0 0 0 3.5px rgba(255, 255, 255, 0.04),
          inset 0 0 0 1px rgba(255, 255, 255, 0.35),
          inset 0 10px 16px rgba(0, 0, 0, 0.6),
          0 22px 36px -10px rgba(0, 0, 0, 0.9);
        transition: box-shadow 0.2s;
      }
      
      .cursor-cross-x {
        position: absolute;
        inset: 0;
      }
      
      .cursor-cross-stroke-mask {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 28px;
        height: 6px;
        overflow: hidden;
        opacity: 0;
        will-change: width, opacity;
      }
      
      .cursor-cross-stroke-mask-1 {
        transform: translate(-50%, -50%) rotate(45deg);
        transform-origin: center center;
      }
      
      .cursor-cross-stroke-mask-2 {
        transform: translate(-50%, -50%) rotate(-45deg);
        transform-origin: center center;
      }
      
      .cursor-cross-stroke-line {
        position: absolute;
        left: 0;
        top: 50%;
        width: 28px;
        height: 5.5px;
        transform: translateY(-50%);
        border-radius: 999px;
        background: linear-gradient(
          180deg,
          rgba(255, 255, 255, 1) 0%,
          rgba(245, 245, 245, 0.98) 45%,
          rgba(230, 230, 230, 0.96) 100%
        );
        box-shadow: 
          0 0 10px rgba(255, 255, 255, 0.5),
          0 3px 8px rgba(0, 0, 0, 0.4),
          inset 0 -1px 2px rgba(0,0,0,0.2),
          inset 0 1px 2px rgba(255,255,255,0.8);
        border: 0.5px solid rgba(255,255,255,0.3);
      }
      
      .cursor-cross-addon::after {
        content: '';
        position: absolute;
        inset: -6px;
        border-radius: 999px;
        background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.12) 0%, transparent 75%);
        pointer-events: none;
        opacity: 0.7;
        z-index: -1;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      // 组件卸载时不删除样式，避免多个实例问题（样式全局唯一）
    };
  }, []);

  // 如果禁用，不渲染任何内容
  if (!enabled) return null;

  return (
    <div className="cursor-cross-follow" ref={cursorFollowRef}>
      <div className="cursor-cross-addon" ref={cursorAddonRef}>
        <div className="cursor-cross-circle" />
        <div className="cursor-cross-x">
          <div 
            className="cursor-cross-stroke-mask cursor-cross-stroke-mask-1" 
            ref={strokeMask1Ref}
          >
            <div className="cursor-cross-stroke-line" />
          </div>
          <div 
            className="cursor-cross-stroke-mask cursor-cross-stroke-mask-2" 
            ref={strokeMask2Ref}
          >
            <div className="cursor-cross-stroke-line" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CursorCross;