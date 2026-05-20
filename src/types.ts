export interface Point {
  x: number;
  y: number;
}

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export type GameState = "IDLE" | "PLAYING" | "PAUSED" | "GAME_OVER";

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface ThemeColors {
  name: string;
  background: string;
  boardBg: string;
  gridLine: string;
  snakeHead: string;
  snakeBody: string;
  snakeTail: string;
  food: string;
  foodGlow: string;
  accent: string;
  cardBg: string;
  textPrimary: string;
}

export type ThemeId = "CLASSIC_DARK" | "MATRIX_GREEN" | "NEON_BLUE" | "AMBER_GOLD" | "RETRO_RED";

export interface GameStats {
  score: number;
  highScore: number;
  foodEaten: number;
  currentStreak: number;
}
