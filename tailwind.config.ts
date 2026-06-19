import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#04060c",
        deep: "#070b15",
        surface: "#0d131f",
        elevated: "#131a28",
        prime: { DEFAULT: "#00e6a8", dim: "rgba(0,230,168,.55)", glow: "rgba(0,230,168,.15)" },
        water: "#5eb3ff",
        flow: "#d946ef",
        heat: "#ff7849",
        crit: "#ef4444",
        warn: "#fbbf24",
        muted: "#94a3b8",
        faint: "#5a6478",
        line: "rgba(120,145,180,.09)",
        lineStrong: "rgba(120,145,180,.18)",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "JetBrains Mono", "SF Mono", "Menlo", "Consolas", "monospace"],
      },
      animation: {
        pulse: "pulse 3s ease-in-out infinite",
        blink: "blink 1.6s ease-in-out infinite",
        ping: "ping 2.4s cubic-bezier(0,0,0.2,1) infinite",
        rot: "rot 60s linear infinite",
        draw: "draw 4s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        pulse: {
          "0%,100%": { transform: "scale(1)", opacity: "0.4" },
          "50%": { transform: "scale(1.15)", opacity: "0.05" },
        },
        blink: { "50%": { opacity: "0.3" } },
        ping: {
          "0%": { transform: "scale(.6)", opacity: "0.7" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
        rot: { to: { transform: "rotate(360deg)" } },
        draw: {
          "0%": { strokeDashoffset: "200", opacity: "0" },
          "20%": { opacity: "1" },
          "70%": { strokeDashoffset: "0", opacity: "1" },
          "100%": { strokeDashoffset: "-200", opacity: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
