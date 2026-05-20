import React from "react";
import { GameState, Difficulty, ThemeId, ThemeColors, Direction } from "../types";
import { THEMES } from "../utils/themes";
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ShieldCheck, Settings
} from "lucide-react";

interface ControlsProps {
  gameState: GameState;
  difficulty: Difficulty;
  selectedThemeId: ThemeId;
  theme: ThemeColors;
  soundEnabled: boolean;
  onStart: () => void;
  onPause: () => void;
  onRestart: () => void;
  onDifficultyChange: (diff: Difficulty) => void;
  onThemeChange: (themeId: ThemeId) => void;
  onSoundToggle: () => void;
  onDirectionClick: (dir: Direction) => void;
  currentDirection: Direction;
}

export default function Controls({
  gameState,
  difficulty,
  selectedThemeId,
  theme,
  soundEnabled,
  onStart,
  onPause,
  onRestart,
  onDifficultyChange,
  onThemeChange,
  onSoundToggle,
  onDirectionClick,
  currentDirection,
}: ControlsProps) {
  const isPlaying = gameState === "PLAYING";
  const isPaused = gameState === "PAUSED";
  const isGameOver = gameState === "GAME_OVER";
  const isIdle = gameState === "IDLE";

  return (
    <div className="w-full flex flex-col gap-6" id="controls-panel">
      {/* Primary Actions Card */}
      <div className={`p-5 rounded-2xl border ${theme.cardBg} backdrop-blur-sm shadow-lg transition-all duration-300`}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <h4 className="text-sm font-extrabold tracking-wider uppercase text-slate-300">Console Core</h4>
          </div>
          
          {/* Sound Toggle Button */}
          <button
            id="sound-toggle"
            onClick={onSoundToggle}
            className={`p-2 cursor-pointer rounded-lg border transition-all duration-200 ${
              soundEnabled 
                ? "bg-slate-800 border-slate-700 text-slate-300 hover:text-emerald-400" 
                : "bg-red-950/20 border-red-900/30 text-rose-500"
            }`}
            title={soundEnabled ? "Mute Game Sounds" : "Unmute Game Sounds"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {/* Start / Pause / Restart Row */}
        <div className="grid grid-cols-2 gap-3" id="main-actions">
          {isIdle && (
            <button
              id="btn-play"
              onClick={onStart}
              className="col-span-2 py-3.5 cursor-pointer rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Power On
            </button>
          )}

          {isPlaying && (
            <button
              id="btn-pause"
              onClick={onPause}
              className="py-3 cursor-pointer rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-extrabold text-sm uppercase tracking-wider hover:bg-slate-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          )}

          {isPaused && (
            <button
              id="btn-resume"
              onClick={onStart}
              className="py-3 cursor-pointer rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm uppercase tracking-wider hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Resume
            </button>
          )}

          {(isPlaying || isPaused) && (
            <button
              id="btn-restart"
              onClick={onRestart}
              className="py-3 cursor-pointer rounded-xl bg-red-650 text-white font-extrabold text-sm uppercase tracking-wider hover:bg-red-600 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          )}

          {isGameOver && (
            <button
              id="btn-restart-gameover"
              onClick={onRestart}
              className="col-span-2 py-3.5 cursor-pointer rounded-xl bg-red-600 text-white font-extrabold text-sm uppercase tracking-wider shadow-lg hover:bg-red-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reboot Simulator
            </button>
          )}
        </div>
      </div>

      {/* Preset configurations & Themes */}
      <div className={`p-5 rounded-2xl border ${theme.cardBg} backdrop-blur-sm shadow-md transition-all duration-300`}>
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-4 h-4 text-slate-400" />
          <h4 className="text-sm font-extrabold tracking-wider uppercase text-slate-300">Customizations</h4>
        </div>

        {/* Speed Dial Settings (only changeable if NOT currently playing for fair score metrics) */}
        <div className="mb-5">
          <p className="text-slate-400 text-xs font-semibold mb-2">Difficulty Speed</p>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950/80 rounded-xl" id="difficulty-pills">
            {(["EASY", "MEDIUM", "HARD"] as Difficulty[]).map((level) => (
              <button
                key={level}
                id={`diff-btn-${level.toLowerCase()}`}
                disabled={isPlaying}
                onClick={() => onDifficultyChange(level)}
                className={`py-2 cursor-pointer text-xs font-extrabold uppercase rounded-lg transition-all ${
                  isPlaying ? "opacity-60 cursor-not-allowed" : ""
                } ${
                  difficulty === level
                    ? level === "HARD"
                      ? "bg-red-600 text-white"
                      : level === "MEDIUM"
                      ? "bg-amber-500 text-slate-950"
                      : "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
          {isPlaying && (
            <p className="text-[10px] text-slate-500 mt-1.5">Mute/Pause before styling difficulty</p>
          )}
        </div>

        {/* Palette Theme Selector */}
        <div>
          <p className="text-slate-400 text-xs font-semibold mb-2">Console Aspect Palette</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" id="theme-selector">
            {(Object.keys(THEMES) as ThemeId[]).map((tId) => {
              const th = THEMES[tId];
              const isSelected = selectedThemeId === tId;
              return (
                <button
                  key={tId}
                  id={`theme-btn-${tId.toLowerCase()}`}
                  onClick={() => onThemeChange(tId)}
                  className={`flex flex-col items-center p-2 rounded-xl border transition-all cursor-pointer text-center ${
                    isSelected 
                      ? "bg-slate-950/90 border-slate-500 shadow-md transform scale-102" 
                      : "bg-slate-950/40 border-transparent hover:border-slate-800"
                  }`}
                >
                  {/* Miniature colored circle */}
                  <div className="flex gap-0.5 w-6 h-6 rounded-full overflow-hidden border border-slate-800 mb-1 pointer-events-none">
                    <div className="flex-1" style={{ backgroundColor: th.snakeHead }} />
                    <div className="flex-1" style={{ backgroundColor: th.food }} />
                    <div className="flex-1" style={{ backgroundColor: th.boardBg }} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 truncate w-full">
                    {th.name.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tactile D-PAD Overlay */}
      <div className={`p-4 rounded-2xl border ${theme.cardBg} backdrop-blur-sm flex flex-col items-center shadow-lg transition-all duration-300`}>
        <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-3.5">
          Mobile Grid Navigation
        </span>

        <div className="relative w-36 h-36" id="tactile-controller">
          {/* Top Button */}
          <button
            id="dpad-up"
            onClick={() => onDirectionClick("UP")}
            className={`absolute top-0 left-12 w-12 h-12 cursor-pointer flex items-center justify-center rounded-xl bg-slate-800 border-2 transition-all ${
              currentDirection === "UP" && isPlaying
                ? "border-emerald-500 text-emerald-400 bg-slate-700 shadow-inner"
                : "border-slate-700 text-slate-400 active:bg-slate-700 hover:text-white"
            }`}
          >
            <ArrowUp className="w-5 h-5" />
          </button>

          {/* Left Button */}
          <button
            id="dpad-left"
            onClick={() => onDirectionClick("LEFT")}
            className={`absolute top-12 left-0 w-12 h-12 cursor-pointer flex items-center justify-center rounded-xl bg-slate-800 border-2 transition-all ${
              currentDirection === "LEFT" && isPlaying
                ? "border-emerald-500 text-emerald-400 bg-slate-700 shadow-inner"
                : "border-slate-700 text-slate-400 active:bg-slate-700 hover:text-white"
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Center Hub */}
          <div className="absolute top-12 left-12 w-12 h-12 bg-slate-900 border-2 border-slate-800 rounded-xl flex items-center justify-center text-slate-700 select-none">
            <div className="w-4 h-4 rounded-full bg-slate-800 animate-pulse pointer-events-none" />
          </div>

          {/* Right Button */}
          <button
            id="dpad-right"
            onClick={() => onDirectionClick("RIGHT")}
            className={`absolute top-12 right-0 w-12 h-12 cursor-pointer flex items-center justify-center rounded-xl bg-slate-800 border-2 transition-all ${
              currentDirection === "RIGHT" && isPlaying
                ? "border-emerald-500 text-emerald-400 bg-slate-700 shadow-inner"
                : "border-slate-700 text-slate-400 active:bg-slate-700 hover:text-white"
            }`}
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Bottom Button */}
          <button
            id="dpad-down"
            onClick={() => onDirectionClick("DOWN")}
            className={`absolute bottom-0 left-12 w-12 h-12 cursor-pointer flex items-center justify-center rounded-xl bg-slate-800 border-2 transition-all ${
              currentDirection === "DOWN" && isPlaying
                ? "border-emerald-500 text-emerald-400 bg-slate-700 shadow-inner"
                : "border-slate-700 text-slate-400 active:bg-slate-700 hover:text-white"
            }`}
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-3">Tactile touch buttons mapping</p>
      </div>
    </div>
  );
}
