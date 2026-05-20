import React, { useState, useEffect, useRef, useCallback } from "react";
import { Point, Direction, GameState, Difficulty, ThemeId, GameStats } from "./types";
import { THEMES } from "./utils/themes";
import { sounds } from "./utils/audio";
import ScoreBoard from "./components/ScoreBoard";
import GameBoard from "./components/GameBoard";
import Controls from "./components/Controls";
import { Trophy, ShieldAlert, Sparkles, Gamepad2, Volume2 } from "lucide-react";

const GRID_SIZE = 20;

// Initial snake starts in the center, crawling upwards
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 9 },
  { x: 10, y: 10 },
  { x: 10, y: 11 },
];

const INITIAL_DIRECTION: Direction = "UP";

const DIFFICULTY_SPEEDS: Record<Difficulty, number> = {
  EASY: 170,
  MEDIUM: 110,
  HARD: 70,
};

const generateFood = (snake: Point[], gridSize: number): Point => {
  let attempts = 0;
  while (attempts < 1000) {
    const newFood = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
    const isOccupied = snake.some((seg) => seg.x === newFood.x && seg.y === newFood.y);
    if (!isOccupied) {
      return newFood;
    }
    attempts++;
  }
  return { x: 3, y: 3 }; // fallback
};

export default function App() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>(() => generateFood(INITIAL_SNAKE, GRID_SIZE));
  const [gameState, setGameState] = useState<GameState>("IDLE");
  const [difficulty, setDifficulty] = useState<Difficulty>("MEDIUM");
  const [themeId, setThemeId] = useState<ThemeId>("CLASSIC_DARK");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Persistent High Score logic
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("snake_arcade_highScore");
      return saved ? parseInt(saved, 10) : 0;
    } catch (_) {
      return 0;
    }
  });

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0, // sync'd below
    foodEaten: 0,
    currentStreak: 0,
  });

  // Keep stats in sync with live highScore state
  useEffect(() => {
    setStats((prev) => ({ ...prev, highScore }));
  }, [highScore]);

  // Keep track of the actual direction the snake moved last tick in order to prevent reverse-collision crash bugs
  const lastMovedDirRef = useRef<Direction>(INITIAL_DIRECTION);

  // Set audio enabled on change
  useEffect(() => {
    sounds.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // Reset Game parameters
  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    lastMovedDirRef.current = INITIAL_DIRECTION;
    const newFood = generateFood(INITIAL_SNAKE, GRID_SIZE);
    setFood(newFood);
    setStats((prev) => ({
      ...prev,
      score: 0,
      foodEaten: 0,
      currentStreak: 0,
    }));
    setGameState("IDLE");
  }, []);

  const handleStart = useCallback(() => {
    if (gameState === "IDLE" || gameState === "PAUSED") {
      sounds.playStart();
      setGameState("PLAYING");
    }
  }, [gameState]);

  const handlePause = useCallback(() => {
    if (gameState === "PLAYING") {
      setGameState("PAUSED");
    }
  }, [gameState]);

  const handleRestart = useCallback(() => {
    sounds.playStart();
    resetGame();
    setTimeout(() => {
      setGameState("PLAYING");
    }, 100);
  }, [resetGame]);

  const handleDirectionChange = useCallback((newDir: Direction) => {
    const lastDir = lastMovedDirRef.current;
    
    // Prevent reverse directions
    if (newDir === "UP" && lastDir === "DOWN") return;
    if (newDir === "DOWN" && lastDir === "UP") return;
    if (newDir === "LEFT" && lastDir === "RIGHT") return;
    if (newDir === "RIGHT" && lastDir === "LEFT") return;

    sounds.playMove();
    setDirection(newDir);
  }, []);

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser default scrolling behavior with playable keys
      const controlledKeys = [
        "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
        "KeyW", "KeyS", "KeyA", "KeyD", "Space"
      ];
      if (controlledKeys.includes(e.code) || controlledKeys.includes(e.key)) {
        e.preventDefault();
      }

      if (gameState === "GAME_OVER") {
        if (e.code === "Space" || e.code === "Enter") {
          handleRestart();
        }
        return;
      }

      if (gameState === "IDLE") {
        if (e.code === "Space" || e.code === "Enter" || e.key.startsWith("Arrow") || ["KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) {
          handleStart();
        }
      }

      switch (e.code) {
        // Arrow triggers
        case "ArrowUp":
          handleDirectionChange("UP");
          break;
        case "ArrowDown":
          handleDirectionChange("DOWN");
          break;
        case "ArrowLeft":
          handleDirectionChange("LEFT");
          break;
        case "ArrowRight":
          handleDirectionChange("RIGHT");
          break;

        // WASD triggers
        case "KeyW":
          handleDirectionChange("UP");
          break;
        case "KeyS":
          handleDirectionChange("DOWN");
          break;
        case "KeyA":
          handleDirectionChange("LEFT");
          break;
        case "KeyD":
          handleDirectionChange("RIGHT");
          break;

        // Pause/Resume trigger
        case "Space":
          if (gameState === "PLAYING") {
            handlePause();
          } else if (gameState === "PAUSED") {
            handleStart();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, handleStart, handlePause, handleRestart, handleDirectionChange]);

  // Main game tick loop action
  useEffect(() => {
    if (gameState !== "PLAYING") return;

    const intervalTime = DIFFICULTY_SPEEDS[difficulty];

    const tick = () => {
      setSnake((currentSnake) => {
        const head = currentSnake[0];
        let newHead = { ...head };

        // Save last direction that actually moved
        lastMovedDirRef.current = direction;

        switch (direction) {
          case "UP":
            newHead.y -= 1;
            break;
          case "DOWN":
            newHead.y += 1;
            break;
          case "LEFT":
            newHead.x -= 1;
            break;
          case "RIGHT":
            newHead.x += 1;
            break;
        }

        // Hitting outer walls leads to simulation failure
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          sounds.playGameOver();
          setGameState("GAME_OVER");
          return currentSnake;
        }

        // Hitting self leads to failure
        // The tail moves out of the cell simultaneously, so checking segments exclude tail unless snake grows
        const selfCollision = currentSnake.some((seg) => seg.x === newHead.x && seg.y === newHead.y);
        if (selfCollision) {
          sounds.playGameOver();
          setGameState("GAME_OVER");
          return currentSnake;
        }

        const newSnake = [newHead, ...currentSnake];

        // Check if snake has eaten the food
        if (newHead.x === food.x && newHead.y === food.y) {
          // Play delicious synthesized feeding sound
          sounds.playEat();

          // Increment food stats
          setStats((prev) => {
            const pointsMultiplier = difficulty === "HARD" ? 20 : difficulty === "MEDIUM" ? 15 : 10;
            const newScore = prev.score + pointsMultiplier;
            const absoluteHighScore = Math.max(newScore, prev.highScore);

            // Commit high score changes to standard persistence
            if (newScore > prev.highScore) {
              localStorage.setItem("snake_arcade_highScore", absoluteHighScore.toString());
              setHighScore(absoluteHighScore);
            }

            return {
              ...prev,
              score: newScore,
              foodEaten: prev.foodEaten + 1,
              highScore: absoluteHighScore,
            };
          });

          // Generate next clean spot for food
          setFood(generateFood(newSnake, GRID_SIZE));
        } else {
          // Remove tail last item to maintain length
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const timer = setInterval(tick, intervalTime);
    return () => clearInterval(timer);
  }, [gameState, direction, food, difficulty]);

  const currentTheme = THEMES[themeId];

  return (
    <div className={`min-h-screen ${currentTheme.background} text-slate-100 flex flex-col justify-between py-6 px-4 sm:px-6 md:px-12 transition-all duration-500 font-sans`}>
      {/* Decorative Outer header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between border-b border-white/5 pb-4 mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <Gamepad2 className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-wider uppercase text-white flex items-center gap-1.5">
              Retro Console
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Arcade Edition v1.0</p>
          </div>
        </div>

        {/* Action badges */}
        <div className="flex items-center gap-2">
          {highScore > 0 ? (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1.5 select-none">
              <Trophy className="w-3.5 h-3.5" />
              <span>Record: {highScore}</span>
            </div>
          ) : (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1.5 select-none animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Board</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Single Page structural container */}
      <main className="max-w-5xl w-full mx-auto flex-grow flex flex-col justify-center py-4">
        {/* Core Statistic dashboard row */}
        <ScoreBoard stats={stats} theme={currentTheme} difficulty={difficulty} />

        {/* Flex section container matching desktop vs mobile layout nicely */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-2">
          
          {/* Game Playing canvas (left wide) */}
          <div className="lg:col-span-7 flex items-center justify-center">
            <GameBoard
              snake={snake}
              food={food}
              direction={direction}
              gameState={gameState}
              gridSize={GRID_SIZE}
              theme={currentTheme}
              score={stats.score}
              highScore={stats.highScore}
              onStart={handleStart}
              onRestart={handleRestart}
            />
          </div>

          {/* Interactive controls and overlays (right narrow) */}
          <div className="lg:col-span-5">
            <Controls
              gameState={gameState}
              difficulty={difficulty}
              selectedThemeId={themeId}
              theme={currentTheme}
              soundEnabled={soundEnabled}
              currentDirection={direction}
              onStart={handleStart}
              onPause={handlePause}
              onRestart={handleRestart}
              onDifficultyChange={setDifficulty}
              onThemeChange={setThemeId}
              onSoundToggle={() => setSoundEnabled((prev) => !prev)}
              onDirectionClick={handleDirectionChange}
            />
          </div>
        </div>
      </main>

      {/* Quick footer helpful tips */}
      <footer className="max-w-5xl w-full mx-auto text-center border-t border-white/5 pt-4 mt-6">
        <p className="text-xs text-slate-500 font-medium">
          Control with <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold text-[10px]">↑/↓/←/→</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold text-[10px]">W/A/S/D</kbd>. Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold text-[10px]">Space</kbd> to Pause.
        </p>
      </footer>
    </div>
  );
}
