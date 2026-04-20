import type { Config } from "tailwindcss";
const { heroui } = require("@heroui/react");

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    "./node_modules/streamdown/dist/*.js"
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px"
      }
    },
    extend: {
      screens: {
        '3xl': '1920px',
      },
      fontFamily: {
        display: ["Inter", "PingFang SC", "system-ui", "sans-serif"],
        serif: ["Newsreader", "serif"],
        sans: ["Inter", "PingFang SC", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      colors: {
        baseFont: "#212529",
        subtitleFont: "#212529",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))"
        },
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))"
        },
        // ElevenLabs Design System - Warm Restrained Elegance
        el: {
          white: "#ffffff",
          light: "#f5f5f5",
          "near-white": "#f6f6f6",
          "warm-stone": "rgba(245, 242, 239, 0.8)",
          "warm-stone-solid": "#f5f2ef",
          black: "#000000",
          "dark-gray": "#4e4e4e",
          "warm-gray": "#777169",
          border: "#e5e5e5",
          "border-subtle": "rgba(0, 0, 0, 0.05)",
          "near-black": "#292524",
          // Dark mode
          "dark-bg": "#0a0a0a",
          "dark-surface": "#141414",
          "dark-border": "#2a2a2a",
          "dark-text": "#f0f0f0",
          "dark-muted": "#a0a0a0",
          "dark-warm": "#8a8580",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      keyframes: {
        "header-in": {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "logo-in": {
          "0%": { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" }
        },
        "nav-controls-in": {
          "0%": { opacity: "0", transform: "translateY(-4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "feature-in": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" }
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" }
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        },
        "fade-out": {
          "0%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(0.98)" }
        },
        "dialog-overlay-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        "dialog-overlay-out": {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" }
        },
        "dialog-content-in": {
          "0%": {
            opacity: "0",
            transform: "translate(-50%, -48%) scale(0.96)"
          },
          "100%": {
            opacity: "1",
            transform: "translate(-50%, -50%) scale(1)"
          }
        },
        "dialog-content-out": {
          "0%": {
            opacity: "1",
            transform: "translate(-50%, -50%) scale(1)"
          },
          "100%": {
            opacity: "0",
            transform: "translate(-50%, -48%) scale(0.96)"
          }
        },
        "sheet-slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" }
        },
        "sheet-slide-out-right": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(100%)" }
        },
        "sheet-slide-in-left": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" }
        },
        "sheet-slide-out-left": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" }
        },
        "sheet-slide-in-top": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(0)" }
        },
        "sheet-slide-out-top": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-100%)" }
        },
        "sheet-slide-in-bottom": {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" }
        },
        "sheet-slide-out-bottom": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(100%)" }
        },
        "toast-in": {
          "0%": {
            opacity: "0",
            transform: "translateY(calc(100% + 24px)) scale(0.95)"
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0) scale(1)"
          }
        },
        "toast-out": {
          "0%": {
            opacity: "1",
            transform: "translateY(0) scale(1)"
          },
          "100%": {
            opacity: "0",
            transform: "translateY(calc(100% + 24px)) scale(0.95)"
          }
        },
        "toast-swipe-out": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(calc(100% + 24px))" }
        }
      },
      animation: {
        "header-in": "header-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "logo-in": "logo-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both",
        "nav-controls-in": "nav-controls-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-out": "fade-out 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "dialog-overlay-in": "dialog-overlay-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        "dialog-overlay-out": "dialog-overlay-out 0.2s cubic-bezier(0.32, 0, 0.67, 0)",
        "dialog-content-in": "dialog-content-in 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "dialog-content-out": "dialog-content-out 0.2s cubic-bezier(0.32, 0, 0.67, 0)",
        "sheet-slide-in-right": "sheet-slide-in-right 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        "sheet-slide-out-right": "sheet-slide-out-right 0.3s cubic-bezier(0.32, 0, 0.67, 0)",
        "sheet-slide-in-left": "sheet-slide-in-left 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        "sheet-slide-out-left": "sheet-slide-out-left 0.3s cubic-bezier(0.32, 0, 0.67, 0)",
        "sheet-slide-in-top": "sheet-slide-in-top 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        "sheet-slide-out-top": "sheet-slide-out-top 0.3s cubic-bezier(0.32, 0, 0.67, 0)",
        "sheet-slide-in-bottom": "sheet-slide-in-bottom 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        "sheet-slide-out-bottom": "sheet-slide-out-bottom 0.3s cubic-bezier(0.32, 0, 0.67, 0)",
        "toast-in": "toast-in 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "toast-out": "toast-out 0.25s cubic-bezier(0.32, 0, 0.67, 0)",
        "toast-swipe-out": "toast-swipe-out 0.35s cubic-bezier(0.32, 0, 0.67, 0)"
      }
    }
  },
  plugins: [require("tailwindcss-animate"), heroui()]
} satisfies Config;

export default config;
