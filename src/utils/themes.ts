import { ThemeColors, ThemeId } from "../types";

export const THEMES: Record<ThemeId, ThemeColors> = {
  CLASSIC_DARK: {
    name: "Classic Slate",
    background: "bg-slate-900",
    boardBg: "#0f172a", // Slate 900
    gridLine: "#1e293b", // Slate 800
    snakeHead: "#10b981", // Emerald 500
    snakeBody: "#059669", // Emerald 600
    snakeTail: "#047857", // Emerald 700
    food: "#ef4444", // Red 500
    foodGlow: "rgba(239, 68, 68, 0.4)",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    cardBg: "bg-slate-800/55 border-slate-700/50",
    textPrimary: "text-slate-100",
  },
  MATRIX_GREEN: {
    name: "Matrix Mono",
    background: "bg-black",
    boardBg: "#000000",
    gridLine: "#052e16", // Green 950
    snakeHead: "#22c55e", // Green 500
    snakeBody: "#16a34a", // Green 600
    snakeTail: "#15803d", // Green 700
    food: "#22c55e", // Monochromatic green food
    foodGlow: "rgba(34, 197, 94, 0.5)",
    accent: "text-green-500 bg-green-950/20 border-green-500/30",
    cardBg: "bg-neutral-950 border-emerald-950/70",
    textPrimary: "text-green-400",
  },
  NEON_BLUE: {
    name: "Cyber Neon",
    background: "bg-zinc-950",
    boardBg: "#09090b", // Zinc 950
    gridLine: "#18181b", // Zinc 900
    snakeHead: "#06b6d4", // Cyan 500
    snakeBody: "#0891b2", // Cyan 600
    snakeTail: "#0e7490", // Cyan 700
    food: "#ec4899", // Pink 500
    foodGlow: "rgba(236, 72, 153, 0.4)",
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/25",
    cardBg: "bg-zinc-900/60 border-zinc-800/60",
    textPrimary: "text-zinc-100",
  },
  AMBER_GOLD: {
    name: "Amber Console",
    background: "bg-amber-950/40",
    boardBg: "#170f03", // Very deep amber/brown
    gridLine: "#2d1b04",
    snakeHead: "#f59e0b", // Amber 500
    snakeBody: "#d97706", // Amber 600
    snakeTail: "#b45309", // Amber 700
    food: "#fbbf24", // Gold Yellow
    foodGlow: "rgba(245, 158, 11, 0.35)",
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    cardBg: "bg-amber-950/20 border-amber-900/35",
    textPrimary: "text-amber-100",
  },
  RETRO_RED: {
    name: "Crimson Velvet",
    background: "bg-zinc-900",
    boardBg: "#1c1917", // Stone 900
    gridLine: "#292524", // Stone 800
    snakeHead: "#ef4444", // Red 500
    snakeBody: "#dc2626", // Red 600
    snakeTail: "#b91c1c", // Red 700
    food: "#fbbf24", // Honey Amber
    foodGlow: "rgba(251, 191, 36, 0.45)",
    accent: "text-red-400 bg-red-500/10 border-red-500/20",
    cardBg: "bg-stone-900 border-stone-800/70",
    textPrimary: "text-stone-100",
  },
};
