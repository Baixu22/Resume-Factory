"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: cn(
            "group toast",
            "group-[.toaster]:bg-background/95 group-[.toaster]:backdrop-blur-xl",
            "group-[.toaster]:text-foreground",
            "group-[.toaster]:border-border/40",
            "group-[.toaster]:shadow-2xl group-[.toaster]:shadow-black/[0.06]",
            "group-[.toaster]:rounded-xl",
            "animate-toast-in data-[swipe=cancel]:translate-x-0 data-[swipe=end]:animate-toast-swipe-out data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]"
          ),
          description: "group-[.toast]:text-muted-foreground text-[13px]",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:rounded-full group-[.toast]:font-semibold group-[.toast]:transition-all group-[.toast]:active:scale-[0.97] group-[.toast]:overflow-hidden group-[.toast]:relative group-[.toast]:px-4 group-[.toast]:py-1.5",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:rounded-full group-[.toast]:font-medium group-[.toast]:transition-all group-[.toast]:active:scale-[0.97] group-[.toast]:overflow-hidden group-[.toast]:relative group-[.toast]:px-4 group-[.toast]:py-1.5",
          success: "group-[.toaster]:border-emerald-500/20 group-[.toaster]:bg-emerald-50/80 dark:group-[.toaster]:bg-emerald-950/40",
          error: "group-[.toaster]:border-red-500/20 group-[.toaster]:bg-red-50/80 dark:group-[.toaster]:bg-red-950/40",
          warning: "group-[.toaster]:border-amber-500/20 group-[.toaster]:bg-amber-50/80 dark:group-[.toaster]:bg-amber-950/40",
          info: "group-[.toaster]:border-blue-500/20 group-[.toaster]:bg-blue-50/80 dark:group-[.toaster]:bg-blue-950/40",
        },
      }}
      {...props}
    />
  )
}

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(" ")
}

export { Toaster }
