"use client"

import * as React from "react"
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"

import { cn } from "@/lib/utils"
import { LiquidFilters } from "@/components/ui/liquid-button"

const AlertDialog = AlertDialogPrimitive.Root

const AlertDialogTrigger = AlertDialogPrimitive.Trigger

const AlertDialogPortal = AlertDialogPrimitive.Portal

const AlertDialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    className={cn(
      "fixed inset-0 z-50 bg-black/60 backdrop-blur-[6px]",
      "data-[state=open]:animate-dialog-overlay-in data-[state=closed]:animate-dialog-overlay-out",
      className
    )}
    {...props}
    ref={ref}
  />
))
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>
>(({ className, ...props }, ref) => (
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <LiquidFilters />
    <AlertDialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4",
        "border border-border/40 bg-background/95 backdrop-blur-xl",
        "p-6 shadow-2xl shadow-black/[0.08]",
        "data-[state=open]:animate-dialog-content-in data-[state=closed]:animate-dialog-content-out",
        "sm:rounded-2xl",
        className
      )}
      {...props}
    />
  </AlertDialogPortal>
))
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName

const AlertDialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-2 text-center sm:text-left",
      className
    )}
    {...props}
  />
)
AlertDialogHeader.displayName = "AlertDialogHeader"

const AlertDialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    )}
    {...props}
  />
)
AlertDialogFooter.displayName = "AlertDialogFooter"

const AlertDialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold", className)}
    {...props}
  />
))
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName

const AlertDialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
AlertDialogDescription.displayName =
  AlertDialogPrimitive.Description.displayName

const AlertDialogAction = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, children, ...props }, ref) => (
  <AlertDialogPrimitive.Action
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center rounded-full px-5 h-10",
      "bg-primary text-primary-foreground font-medium text-sm",
      "transition-all duration-200 active:scale-[0.97]",
      "hover:bg-primary/90",
      className
    )}
    {...props}
  >
    {children}
  </AlertDialogPrimitive.Action>
))
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName

const AlertDialogCancel = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, children, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center rounded-full px-5 h-10",
      "border border-border bg-background text-foreground font-medium text-sm",
      "transition-all duration-200 active:scale-[0.97]",
      "hover:bg-accent hover:text-accent-foreground",
      className
    )}
    {...props}
  >
    {children}
  </AlertDialogPrimitive.Cancel>
))
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName

/* ==========================================
   AlertDialogLiquidFooter
   ==========================================
   
   Drop-in replacement for AlertDialogFooter + Action + Cancel.
   Renders a LiquidButtonGroup with:
   - Flex-squeeze hover (one widens, other shrinks)
   - Character float animation (up/down staggered)
   - Background fill slide-in on hover
   - SVG turbulence noise distortion on edges
   
   Uses Radix AlertDialogPrimitive.Action/Cancel internally
   to ensure proper dialog close behavior.
*/

interface AlertDialogLiquidFooterProps {
  className?: string;
  variant?: "primary" | "destructive";
  cancelText: string;
  actionText: string;
  onCancelClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onActionClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  actionProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  cancelProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
}

// SVG displacement animation hook
function useLiquidAnimation() {
  const actionScaleRef = React.useRef(0);
  const cancelScaleRef = React.useRef(0);
  const actionTargetRef = React.useRef(0);
  const cancelTargetRef = React.useRef(0);
  const framesRef = React.useRef(0);
  const animRef = React.useRef<number>(0);

  React.useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const animate = () => {
      framesRef.current += 3;
      const rad = Math.PI / 180;
      const bfx = 0.005 + 0.001 * Math.cos(framesRef.current * rad);
      const bfy = 0.01 + 0.005 * Math.sin(framesRef.current * rad);

      [
        { id: "liquid-filter-action", scale: actionScaleRef, target: actionTargetRef },
        { id: "liquid-filter-cancel", scale: cancelScaleRef, target: cancelTargetRef },
      ].forEach(({ id, scale, target }) => {
        const filterEl = document.getElementById(id);
        if (!filterEl) return;
        const displace = filterEl.querySelector("feDisplacementMap");
        const turbulence = filterEl.querySelector("feTurbulence");
        if (displace) {
          const diff = target.current - scale.current;
          if (Math.abs(diff) > 0.5) scale.current += diff * 0.12;
          else scale.current = target.current;
          displace.setAttribute("scale", String(Math.round(scale.current)));
        }
        if (turbulence) {
          turbulence.setAttribute("baseFrequency", `${bfx.toFixed(4)} ${bfy.toFixed(4)}`);
        }
      });

      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return {
    onActionEnter: () => { actionTargetRef.current = 30; },
    onActionLeave: () => { actionTargetRef.current = 0; },
    onCancelEnter: () => { cancelTargetRef.current = 30; },
    onCancelLeave: () => { cancelTargetRef.current = 0; },
  };
}

function renderChars(text: string, charClass: string, charAltClass: string) {
  const chars = text.split("").map((char, i) => (
    <span
      key={i}
      className={charClass}
      style={{ "--char-index": i, "--char-total": text.length } as React.CSSProperties}
    >
      {char === " " ? "\u00A0" : char}
    </span>
  ));

  const altChars = text.split("").map((char, i) => (
    <span
      key={i}
      className={charAltClass}
      style={{ "--char-index": i, "--char-total": text.length } as React.CSSProperties}
    >
      {char === " " ? "\u00A0" : char}
    </span>
  ));

  return { chars, altChars };
}

function AlertDialogLiquidFooter({
  className,
  variant = "primary",
  cancelText,
  actionText,
  onCancelClick,
  onActionClick,
  actionProps,
  cancelProps,
}: AlertDialogLiquidFooterProps) {
  const liquid = useLiquidAnimation();
  const cancelContent = renderChars(cancelText, "liquid-btn-group__char", "liquid-btn-group__char-alt");
  const actionContent = renderChars(actionText, "liquid-btn-group__char", "liquid-btn-group__char-alt");

  const variantClass = variant === "destructive"
    ? "liquid-btn-group__item--destructive"
    : "liquid-btn-group__item--primary";

  return (
    <div className={cn("liquid-btn-group", className)}>
      {/* Cancel Button */}
      <AlertDialogPrimitive.Cancel asChild onClick={onCancelClick} {...cancelProps}>
        <button
          type="button"
          className={cn("liquid-btn-group__item", "liquid-btn-group__item--cancel")}
          onMouseEnter={liquid.onCancelEnter}
          onMouseLeave={liquid.onCancelLeave}
        >
          <span className="liquid-btn-group__btn">
            {/* Background fill */}
            <span className="liquid-btn-group__fill" aria-hidden="true" />
            {/* Stripe decoration */}
            <span className="liquid-btn-group__stripe" aria-hidden="true" />
            {/* Text: initial layer (floats up on hover) */}
            <span className="liquid-btn-group__chars" aria-hidden="true">
              {cancelContent.chars}
            </span>
            {/* Text: alt layer (floats in from below on hover) */}
            <span className="liquid-btn-group__chars-alt" aria-hidden="true">
              {cancelContent.altChars}
            </span>
            {/* SVG noise overlay */}
            <svg className="liquid-btn-group__noise" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true">
              <rect width="200" height="50" filter="url(#liquid-filter-cancel)" fill="hsl(var(--foreground))" opacity="0.06" />
            </svg>
          </span>
        </button>
      </AlertDialogPrimitive.Cancel>

      {/* Action Button */}
      <AlertDialogPrimitive.Action asChild onClick={onActionClick} {...actionProps}>
        <button
          type="button"
          className={cn("liquid-btn-group__item", variantClass)}
          onMouseEnter={liquid.onActionEnter}
          onMouseLeave={liquid.onActionLeave}
        >
          <span className="liquid-btn-group__btn">
            {/* Background fill */}
            <span className="liquid-btn-group__fill" aria-hidden="true" />
            {/* Text: initial layer (floats up on hover) */}
            <span className="liquid-btn-group__chars" aria-hidden="true">
              {actionContent.chars}
            </span>
            {/* Text: alt layer (floats in from below on hover) */}
            <span className="liquid-btn-group__chars-alt" aria-hidden="true">
              {actionContent.altChars}
            </span>
            {/* SVG noise overlay */}
            <svg className="liquid-btn-group__noise" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true">
              <rect
                width="200"
                height="50"
                filter="url(#liquid-filter-action)"
                fill={variant === "destructive" ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
                opacity="0.06"
              />
            </svg>
          </span>
        </button>
      </AlertDialogPrimitive.Action>
    </div>
  )
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogLiquidFooter,
}
