import React, { useEffect, useRef, useState } from "react";
import { Point, Direction, GameState, ThemeColors } from "../types";
import { Play, RotateCcw, AlertTriangle } from "lucide-react";

interface GameBoardProps {
  snake: Point[];
  food: Point;
  direction: Direction;
  gameState: GameState;
  gridSize: number; // e.g. 20 (20x20 grid)
  theme: ThemeColors;
  score: number;
  highScore: number;
  onStart: () => void;
  onRestart: () => void;
}

export default function GameBoard({
  snake,
  food,
  direction,
  gameState,
  gridSize,
  theme,
  score,
  highScore,
  onStart,
  onRestart,
}: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pulseScale, setPulseScale] = useState(1);

  // Simple food animation/pulse effect
  useEffect(() => {
    let animId: number;
    let start: number | null = null;
    
    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const pulse = 1 + 0.12 * Math.sin(progress / 180);
      setPulseScale(pulse);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Main canvas rendering effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const logicalSize = 600; // Fixed high-resolution canvas grid
    canvas.width = logicalSize;
    canvas.height = logicalSize;
    const cellSize = logicalSize / gridSize;

    // 1. Draw Board Background
    ctx.fillStyle = theme.boardBg;
    ctx.fillRect(0, 0, logicalSize, logicalSize);

    // 2. Draw Subtle Grid Lines
    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = 1;
    for (let i = 1; i < gridSize; i++) {
      const pos = i * cellSize;
      // Vertical gridline
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, logicalSize);
      ctx.stroke();

      // Horizontal gridline
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(logicalSize, pos);
      ctx.stroke();
    }

    // 3. Draw Food (Glow + Apple/Cherry representation)
    const foodX = food.x * cellSize + cellSize / 2;
    const foodY = food.y * cellSize + cellSize / 2;
    const baseFoodRadius = cellSize * 0.4;
    const foodRadius = baseFoodRadius * (gameState === "PLAYING" ? pulseScale : 1);

    // Food radial glowing halo
    const glowGradient = ctx.createRadialGradient(
      foodX,
      foodY,
      foodRadius * 0.2,
      foodX,
      foodY,
      foodRadius * 2.5
    );
    glowGradient.addColorStop(0, theme.food);
    glowGradient.addColorStop(0.3, theme.foodGlow);
    glowGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(foodX, foodY, foodRadius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Actual food body
    ctx.fillStyle = theme.food;
    ctx.beginPath();
    ctx.arc(foodX, foodY, foodRadius, 0, Math.PI * 2);
    ctx.fill();

    // Food leaf / stem
    ctx.strokeStyle = "#22c55e"; // bright green stem
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(foodX, foodY - foodRadius * 0.8);
    ctx.quadraticCurveTo(
      foodX + foodRadius * 0.5,
      foodY - foodRadius * 1.5,
      foodX + foodRadius * 0.4,
      foodY - foodRadius * 1.6
    );
    ctx.stroke();

    // Food specular highlight (3D shine dot)
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.arc(foodX - foodRadius * 0.3, foodY - foodRadius * 0.3, foodRadius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // 4. Draw Snake
    snake.forEach((segment, idx) => {
      const isHead = idx === 0;
      const isTail = idx === snake.length - 1;

      const segX = segment.x * cellSize;
      const segY = segment.y * cellSize;
      const offset = 2.5; // Padding inside cell for segmentation look
      const innerSize = cellSize - offset * 2;
      const centerX = segX + cellSize / 2;
      const centerY = segY + cellSize / 2;

      if (isHead) {
        // Draw head segment with standard color
        ctx.fillStyle = theme.snakeHead;
        
        // Rounded rectangle for head facing the direction
        ctx.beginPath();
        const r = cellSize * 0.35; // corner radius
        
        // Define head corners
        let tl = r, tr = r, bl = r, br = r;
        if (direction === "UP") { bl = offset; br = offset; }
        else if (direction === "DOWN") { tl = offset; tr = offset; }
        else if (direction === "LEFT") { tr = offset; br = offset; }
        else if (direction === "RIGHT") { tl = offset; bl = offset; }

        ctx.roundRect?.(segX + offset, segY + offset, innerSize, innerSize, [tl, tr, br, bl]);
        ctx.fill();

        // DRAW EYES
        ctx.fillStyle = "#ffffff";
        const eyeRadius = cellSize * 0.12;
        const pupilRadius = cellSize * 0.06;
        let leftEye = { x: 0, y: 0 };
        let rightEye = { x: 0, y: 0 };

        // Relative offsets based on direction
        if (direction === "UP") {
          leftEye = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.3 };
          rightEye = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.3 };
        } else if (direction === "DOWN") {
          leftEye = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.7 };
          rightEye = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.7 };
        } else if (direction === "LEFT") {
          leftEye = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.3 };
          rightEye = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.7 };
        } else if (direction === "RIGHT") {
          leftEye = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.3 };
          rightEye = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.7 };
        }

        // Draw left eye base
        ctx.beginPath();
        ctx.arc(leftEye.x, leftEye.y, eyeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Draw right eye base
        ctx.beginPath();
        ctx.arc(rightEye.x, rightEye.y, eyeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Draw pupils
        ctx.fillStyle = "#1e293b";
        let pOffsetLeft = { x: 0, y: 0 };
        let pOffsetRight = { x: 0, y: 0 };

        // Adjust pupil gaze toward direction
        if (direction === "UP") { pOffsetLeft = { x: 0, y: -1 }; pOffsetRight = { x: 0, y: -1 }; }
        else if (direction === "DOWN") { pOffsetLeft = { x: 0, y: 1 }; pOffsetRight = { x: 0, y: 1 }; }
        else if (direction === "LEFT") { pOffsetLeft = { x: -1, y: 0 }; pOffsetRight = { x: -1, y: 0 }; }
        else if (direction === "RIGHT") { pOffsetLeft = { x: 1, y: 0 }; pOffsetRight = { x: 1, y: 0 }; }

        ctx.beginPath();
        ctx.arc(leftEye.x + pOffsetLeft.x, leftEye.y + pOffsetLeft.y, pupilRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(rightEye.x + pOffsetRight.x, rightEye.y + pOffsetRight.y, pupilRadius, 0, Math.PI * 2);
        ctx.fill();

      } else {
        // Draw body or tail structure with subtle gradient transitions
        const factor = idx / snake.length; // 0 (near head) to 1 (at tail)
        ctx.fillStyle = isTail ? theme.snakeTail : theme.snakeBody;
        
        ctx.beginPath();
        // Give body pieces nicely rounded corners
        const bodyRadius = Math.max(2, (cellSize / 2) - offset - (factor * 3));
        ctx.roundRect?.(
          segX + offset + (factor * 1.5), 
          segY + offset + (factor * 1.5), 
          innerSize - (factor * 3), 
          innerSize - (factor * 3), 
          bodyRadius
        );
        ctx.fill();
      }
    });

  }, [snake, food, direction, gameState, gridSize, theme, pulseScale]);

  return (
    <div 
      ref={containerRef} 
      className="relative w-full aspect-square max-w-[460px] mx-auto rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-950 bg-slate-950 transition-all duration-300 transform"
      id="game-board-container"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block object-contain"
        id="game-canvas"
      />

      {/* Dynamic Overlays triggered by GameState */}
      {gameState === "IDLE" && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-[3px] flex flex-col items-center justify-center text-center p-6 transition-all duration-300">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-5 animate-pulse">
            <Play className="w-8 h-8 text-emerald-400 fill-emerald-400 translate-x-0.5" />
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-white mb-2">Classic Arcade Ready</h3>
          <p className="text-slate-400 text-sm max-w-[280px] mb-8 leading-relaxed">
            Control the snake using <span className="text-white font-semibold">Arrow Keys</span> or WASD. Play carefully!
          </p>
          <button
            id="start-overlay-btn"
            onClick={onStart}
            className="px-6 py-3 cursor-pointer rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold tracking-wider uppercase text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all"
          >
            Launch Game
          </button>
        </div>
      )}

      {gameState === "PAUSED" && (
        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-6">
          <div className="px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 mb-4">
            <span className="text-indigo-400 font-bold tracking-widest text-xs uppercase">Suspended</span>
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-white mb-1">Game Paused</h3>
          <p className="text-slate-300 text-xs mt-1">Press SPACE to resume</p>
        </div>
      )}

      {gameState === "GAME_OVER" && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-[4px] flex flex-col items-center justify-center text-center p-6">
          <div className="w-14 h-14 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-red-500 mb-1">Crash Detected</h3>
          <p className="text-slate-400 text-xs mb-6 uppercase tracking-wider">Game Over</p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-[260px] bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl mb-8">
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wide">Final Score</p>
              <p className="text-xl font-black text-white">{score}</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wide">High Score</p>
              <p className="text-xl font-black text-emerald-400">{highScore}</p>
            </div>
          </div>

          <button
            id="restart-overlay-btn"
            onClick={onRestart}
            className="flex items-center gap-2 cursor-pointer px-6 py-3 rounded-xl bg-red-600 text-white font-bold tracking-wide text-xs hover:bg-red-500 active:scale-95 transition-all shadow-md shadow-red-900/20"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
