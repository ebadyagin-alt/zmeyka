import React from "react";
import { GameStats, ThemeColors } from "../types";
import { Trophy, Apple, Zap, Flame } from "lucide-react";

interface ScoreBoardProps {
  stats: GameStats;
  theme: ThemeColors;
  difficulty: "EASY" | "MEDIUM" | "HARD";
}

export default function ScoreBoard({ stats, theme, difficulty }: ScoreBoardProps) {
  // Speed multiplier label helper
  const getMultiplier = () => {
    switch (difficulty) {
      case "HARD":
        return "x2.0";
      case "MEDIUM":
        return "x1.5";
      case "EASY":
      default:
        return "x1.0";
    }
  };

  return (
    <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-3 mb-6" id="score-board">
      {/* Current Score Block */}
      <div 
        className={`flex flex-col p-4 rounded-2xl border ${theme.cardBg} transition-all duration-300 shadow-md backdrop-blur-sm`}
        id="stat-score"
      >
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
          <Zap className="w-3.5 h-3.5 text-yellow-400" />
          <span>Current Score</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={`text-3xl font-black ${theme.textPrimary} tracking-tight`}>
            {stats.score}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">
            {getMultiplier()}
          </span>
        </div>
      </div>

      {/* High Score Block */}
      <div 
        className={`flex flex-col p-4 rounded-2xl border ${theme.cardBg} transition-all duration-300 shadow-md backdrop-blur-sm`}
        id="stat-highscore"
      >
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
          <Trophy className="w-3.5 h-3.5 text-amber-500" />
          <span>High Score</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-amber-500 tracking-tight">
            {stats.highScore}
          </span>
        </div>
      </div>

      {/* Food Consumption Stats */}
      <div 
        className={`flex flex-col p-4 rounded-2xl border ${theme.cardBg} transition-all duration-300 shadow-md backdrop-blur-sm`}
        id="stat-food"
      >
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
          <Apple className="w-3.5 h-3.5 text-red-500" />
          <span>Food Eaten</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={`text-3xl font-black ${theme.textPrimary} tracking-tight`}>
            {stats.foodEaten}
          </span>
          <span className="text-xs text-slate-500 font-medium">apples</span>
        </div>
      </div>

      {/* Speed / Difficulty Level Block */}
      <div 
        className={`flex flex-col p-4 rounded-2xl border ${theme.cardBg} transition-all duration-300 shadow-md backdrop-blur-sm`}
        id="stat-difficulty"
      >
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
          <Flame className="w-3.5 h-3.5 text-orange-500" />
          <span>Rhythm Speed</span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`text-lg font-extrabold tracking-tight capitalize ${
            difficulty === "HARD" ? "text-red-400" : difficulty === "MEDIUM" ? "text-amber-400" : "text-emerald-400"
          }`}>
            {difficulty.toLowerCase()}
          </span>
          <span className="w-2 h-2 rounded-full relative flex">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              difficulty === "HARD" ? "bg-red-500" : difficulty === "MEDIUM" ? "bg-amber-500" : "bg-emerald-500"
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              difficulty === "HARD" ? "bg-red-500" : difficulty === "MEDIUM" ? "bg-amber-500" : "bg-emerald-500"
            }`}></span>
          </span>
        </div>
      </div>
    </div>
  );
}
