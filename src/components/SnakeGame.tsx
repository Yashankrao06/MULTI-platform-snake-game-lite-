import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Direction, Position, Particle, GameMode, SnakeSkinId } from '../types';
import { SNAKE_SKINS } from '../data/snakeSkins';
import { WebsiteTheme } from '../data/themes';
import { sound } from '../utils/audio';
import {
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  Shield,
  Sparkles,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Palette,
  Sliders,
  X,
  Smartphone,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const GRID_SIZE = 22;
const GRID_WIDTH = 26;
const GRID_HEIGHT = 20;

interface SnakeGameProps {
  theme: WebsiteTheme;
  layout?: 'standard' | 'focus' | 'split';
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ theme, layout = 'standard' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Game state
  const [snake, setSnake] = useState<Position[]>([
    { x: 13, y: 10 },
    { x: 12, y: 10 },
    { x: 11, y: 10 },
  ]);
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const nextDirectionRef = useRef<Direction>('RIGHT');
  const [apple, setApple] = useState<Position>({ x: 18, y: 10 });
  const [goldApple, setGoldApple] = useState<Position | null>(null);
  const [goldTimer, setGoldTimer] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('macos_snake_high_score') || '0', 10);
    } catch {
      return 0;
    }
  });

  // Settings
  const [gameMode, setGameMode] = useState<GameMode>('CLASSIC');
  const [baseSpeed, setBaseSpeed] = useState<number>(10);
  const [currentSpeed, setCurrentSpeed] = useState<number>(10);
  const [selectedSkinId, setSelectedSkinId] = useState<SnakeSkinId>('classic');
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<'skins' | 'speed' | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);

  // Mobile Touch Swipe tracking state
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const activeSkin = SNAKE_SKINS.find((s) => s.id === selectedSkinId) || SNAKE_SKINS[0];

  // Sound trigger helper
  const triggerSound = useCallback(
    (type: 'eat' | 'gold' | 'die' | 'turn') => {
      if (!soundEnabled) return;
      if (type === 'eat') sound.playEat();
      else if (type === 'gold') sound.playGold();
      else if (type === 'die') sound.playDie();
      else if (type === 'turn') sound.playTurn();
    },
    [soundEnabled]
  );

  // Helper to spawn apple
  const spawnApple = useCallback((currentSnake: Position[], currentGold: Position | null): Position => {
    while (true) {
      const x = Math.floor(Math.random() * GRID_WIDTH);
      const y = Math.floor(Math.random() * GRID_HEIGHT);
      const inSnake = currentSnake.some((s) => s.x === x && s.y === y);
      const inGold = currentGold && currentGold.x === x && currentGold.y === y;
      if (!inSnake && !inGold) {
        return { x, y };
      }
    }
  }, []);

  // Helper to spawn golden apple
  const maybeSpawnGoldApple = useCallback((currentSnake: Position[], regularApple: Position): Position | null => {
    if (Math.random() < 0.28) {
      while (true) {
        const x = Math.floor(Math.random() * GRID_WIDTH);
        const y = Math.floor(Math.random() * GRID_HEIGHT);
        const inSnake = currentSnake.some((s) => s.x === x && s.y === y);
        const inApple = regularApple.x === x && regularApple.y === y;
        if (!inSnake && !inApple) {
          return { x, y };
        }
      }
    }
    return null;
  }, []);

  // Add burst particles
  const addExplosion = (gridX: number, gridY: number, color: string) => {
    const px = gridX * GRID_SIZE + GRID_SIZE / 2;
    const py = gridY * GRID_SIZE + GRID_SIZE / 2;
    const newParticles: Particle[] = [];
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 2 + Math.random() * 4.5;
      newParticles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        color,
        size: 2 + Math.random() * 3,
        alpha: 1,
        life: 25 + Math.floor(Math.random() * 12),
      });
    }
    setParticles((prev) => [...prev, ...newParticles]);
  };

  // Reset Game
  const resetGame = useCallback(() => {
    const initialSnake = [
      { x: 13, y: 10 },
      { x: 12, y: 10 },
      { x: 11, y: 10 },
    ];
    setSnake(initialSnake);
    setDirection('RIGHT');
    nextDirectionRef.current = 'RIGHT';
    const newApple = spawnApple(initialSnake, null);
    setApple(newApple);
    setGoldApple(null);
    setGoldTimer(0);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setCurrentSpeed(baseSpeed);
    setParticles([]);
  }, [spawnApple, baseSpeed]);

  // Steer Snake
  const changeDirection = useCallback(
    (newDir: Direction) => {
      const opposites: Record<Direction, Direction> = {
        UP: 'DOWN',
        DOWN: 'UP',
        LEFT: 'RIGHT',
        RIGHT: 'LEFT',
      };
      if (opposites[newDir] !== direction && opposites[newDir] !== nextDirectionRef.current) {
        if (nextDirectionRef.current !== newDir) {
          triggerSound('turn');
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(10);
            } catch {
              // ignore
            }
          }
        }
        nextDirectionRef.current = newDir;
      }
    },
    [direction, triggerSound]
  );

  // Speed change handler
  const handleSpeedChange = (newSpeed: number) => {
    setBaseSpeed(newSpeed);
    setCurrentSpeed(newSpeed);
  };

  // Keyboard handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        changeDirection('UP');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        changeDirection('DOWN');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        changeDirection('LEFT');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        changeDirection('RIGHT');
      } else if (e.key === 'p' || e.key === 'P') {
        setIsPaused((prev) => !prev);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (isGameOver) {
          resetGame();
        } else {
          setIsPaused((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, isGameOver, resetGame]);

  // Touch handlers for direct canvas touch swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        time: Date.now(),
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    // Prevent default scroll behavior while playing
    if (!isGameOver && !isPaused && touchStartRef.current) {
      if (e.cancelable) {
        e.preventDefault();
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const minSwipeDist = 18; // Low threshold for instant responsive swipe on mobile

    if (Math.max(absX, absY) > minSwipeDist) {
      if (absX > absY) {
        // Horizontal swipe
        if (dx > 0) {
          changeDirection('RIGHT');
        } else {
          changeDirection('LEFT');
        }
      } else {
        // Vertical swipe
        if (dy > 0) {
          changeDirection('DOWN');
        } else {
          changeDirection('UP');
        }
      }
    } else {
      // Tap on game canvas
      if (isGameOver) {
        resetGame();
      }
    }
    touchStartRef.current = null;
  };

  // Main game tick loop
  useEffect(() => {
    if (isGameOver || isPaused) return;

    const intervalTime = Math.max(28, Math.floor(1000 / currentSpeed));
    const timer = setInterval(() => {
      setSnake((prevSnake) => {
        const currentDir = nextDirectionRef.current;
        setDirection(currentDir);
        const head = prevSnake[0];
        let nextX = head.x;
        let nextY = head.y;

        if (currentDir === 'UP') nextY -= 1;
        else if (currentDir === 'DOWN') nextY += 1;
        else if (currentDir === 'LEFT') nextX -= 1;
        else if (currentDir === 'RIGHT') nextX += 1;

        // Wall handling based on mode
        if (gameMode === 'NO_WALLS') {
          if (nextX < 0) nextX = GRID_WIDTH - 1;
          if (nextX >= GRID_WIDTH) nextX = 0;
          if (nextY < 0) nextY = GRID_HEIGHT - 1;
          if (nextY >= GRID_HEIGHT) nextY = 0;
        } else {
          if (nextX < 0 || nextX >= GRID_WIDTH || nextY < 0 || nextY >= GRID_HEIGHT) {
            setIsGameOver(true);
            triggerSound('die');
            addExplosion(head.x, head.y, '#ff453a');
            return prevSnake;
          }
        }

        // Self collision check
        const hitSelf = prevSnake.some(
          (seg, idx) => idx !== prevSnake.length - 1 && seg.x === nextX && seg.y === nextY
        );
        if (hitSelf) {
          setIsGameOver(true);
          triggerSound('die');
          addExplosion(head.x, head.y, '#ff453a');
          return prevSnake;
        }

        const newHead = { x: nextX, y: nextY };
        const newSnake = [newHead, ...prevSnake];

        // Check if ate regular apple
        if (nextX === apple.x && nextY === apple.y) {
          const points = 10;
          setScore((s) => {
            const nextScore = s + points;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              try {
                localStorage.setItem('macos_snake_high_score', nextScore.toString());
              } catch {
                // ignore
              }
              if (s <= highScore && nextScore > highScore && nextScore >= 50) {
                confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
              }
            }
            return nextScore;
          });
          triggerSound('eat');
          addExplosion(nextX, nextY, '#ff453a');
          const nextApple = spawnApple(newSnake, goldApple);
          setApple(nextApple);

          // Golden apple spawn chance
          if (!goldApple) {
            const newGold = maybeSpawnGoldApple(newSnake, nextApple);
            if (newGold) {
              setGoldApple(newGold);
              setGoldTimer(80);
            }
          }

          // Slight progressive speed increment
          setCurrentSpeed((prev) => Math.min(28, baseSpeed + Math.floor(newSnake.length / 5)));
        } else if (goldApple && nextX === goldApple.x && nextY === goldApple.y) {
          // Ate gold apple
          const points = 50;
          setScore((s) => {
            const nextScore = s + points;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              try {
                localStorage.setItem('macos_snake_high_score', nextScore.toString());
              } catch {
                // ignore
              }
              confetti({ particleCount: 45, spread: 70, origin: { y: 0.6 } });
            }
            return nextScore;
          });
          triggerSound('gold');
          addExplosion(nextX, nextY, '#ffd60a');
          setGoldApple(null);
          setGoldTimer(0);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });

      // Countdown gold apple
      setGoldTimer((prev) => {
        if (prev <= 1) {
          setGoldApple(null);
          return 0;
        }
        return prev - 1;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [
    isGameOver,
    isPaused,
    currentSpeed,
    baseSpeed,
    apple,
    goldApple,
    gameMode,
    highScore,
    spawnApple,
    maybeSpawnGoldApple,
    triggerSound,
  ]);

  // Particle update animation loop
  useEffect(() => {
    let animId: number;
    const updateParticles = () => {
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vx: p.vx * 0.92,
            vy: p.vy * 0.92,
            life: p.life - 1,
            alpha: Math.max(0, p.life / 35),
          }))
          .filter((p) => p.life > 0)
      );
      animId = requestAnimationFrame(updateParticles);
    };
    animId = requestAnimationFrame(updateParticles);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Canvas Drawing with Theme Adaptation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = GRID_WIDTH * GRID_SIZE;
    const height = GRID_HEIGHT * GRID_SIZE;

    // High DPI scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Clear & Background with Active Theme
    ctx.fillStyle = theme.canvasBg;
    ctx.fillRect(0, 0, width, height);

    // Subtle grid lines from Active Theme
    ctx.strokeStyle = theme.canvasGrid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw Golden Apple
    if (goldApple) {
      const gx = goldApple.x * GRID_SIZE;
      const gy = goldApple.y * GRID_SIZE;
      const pulse = Math.sin(Date.now() * 0.008) * 2;
      const radius = GRID_SIZE / 2 - 2 + pulse;

      ctx.save();
      ctx.shadowColor = '#ffd60a';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      ctx.arc(gx + GRID_SIZE / 2, gy + GRID_SIZE / 2, Math.max(4, radius), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gx + GRID_SIZE / 2 - 2, gy + GRID_SIZE / 2 - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Regular Apple
    if (apple) {
      const ax = apple.x * GRID_SIZE;
      const ay = apple.y * GRID_SIZE;
      const cx = ax + GRID_SIZE / 2;
      const cy = ay + GRID_SIZE / 2 + 1;
      const r = GRID_SIZE / 2 - 3;

      ctx.save();
      ctx.shadowColor = 'rgba(255, 69, 58, 0.4)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ff453a';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Specular highlight
      ctx.fillStyle = 'rgba(255, 200, 195, 0.7)';
      ctx.beginPath();
      ctx.arc(cx - 3, cy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Apple leaf
      ctx.fillStyle = '#30d158';
      ctx.beginPath();
      ctx.ellipse(cx + 2, ay + 3, 4, 2.5, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Snake with Custom Skin
    snake.forEach((segment, idx) => {
      const sx = segment.x * GRID_SIZE + 2;
      const sy = segment.y * GRID_SIZE + 2;
      const sw = GRID_SIZE - 4;
      const sh = GRID_SIZE - 4;
      const isHead = idx === 0;

      ctx.save();
      if (isHead) {
        ctx.shadowColor = activeSkin.headGlow;
        ctx.shadowBlur = 10;
        ctx.fillStyle = activeSkin.headColor;
      } else {
        const bodyAlpha = Math.max(0.65, 1 - idx * 0.015);
        ctx.fillStyle = idx % 2 === 0 ? activeSkin.bodyColor : activeSkin.bodySecondary;
        ctx.globalAlpha = bodyAlpha;
      }

      // Rounded rectangle segment
      const radius = isHead ? 6 : 4;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, radius);
      ctx.fill();

      if (activeSkin.borderColor && !isHead) {
        ctx.strokeStyle = activeSkin.borderColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // Eyes on snake head
      if (isHead) {
        const eyeOffset = 4;
        let e1 = { x: sx + sw - eyeOffset, y: sy + eyeOffset };
        let e2 = { x: sx + sw - eyeOffset, y: sy + sh - eyeOffset };

        if (direction === 'LEFT') {
          e1 = { x: sx + eyeOffset, y: sy + eyeOffset };
          e2 = { x: sx + eyeOffset, y: sy + sh - eyeOffset };
        } else if (direction === 'UP') {
          e1 = { x: sx + eyeOffset, y: sy + eyeOffset };
          e2 = { x: sx + sw - eyeOffset, y: sy + eyeOffset };
        } else if (direction === 'DOWN') {
          e1 = { x: sx + eyeOffset, y: sy + sh - eyeOffset };
          e2 = { x: sx + sw - eyeOffset, y: sy + sh - eyeOffset };
        }

        // Eyeball
        ctx.fillStyle = activeSkin.eyeColor;
        ctx.beginPath();
        ctx.arc(e1.x, e1.y, 2.5, 0, Math.PI * 2);
        ctx.arc(e2.x, e2.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Pupil
        ctx.fillStyle = activeSkin.pupilColor;
        ctx.beginPath();
        ctx.arc(e1.x, e1.y, 1.2, 0, Math.PI * 2);
        ctx.arc(e2.x, e2.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw Particles
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }, [snake, apple, goldApple, direction, particles, activeSkin, theme]);

  return (
    <div
      ref={containerRef}
      id="snake-game-container"
      className={`flex flex-col items-center w-full mx-auto shadow-2xl rounded-2xl transition-colors duration-300 ${
        layout === 'focus' ? 'max-w-4xl' : 'max-w-2xl'
      }`}
    >
      {/* macOS Window Titlebar Frame */}
      <div
        className={`w-full ${theme.bgCardSecondary} border ${theme.borderPrimary} rounded-t-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between backdrop-blur-xl transition-colors duration-300`}
      >
        {/* macOS Traffic Lights */}
        <div className="flex items-center gap-2">
          <button
            id="btn-close-window"
            onClick={resetGame}
            className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] border border-[#e0443e] hover:brightness-110 active:brightness-90 transition-all flex items-center justify-center group cursor-pointer"
            title="Reset Game"
          >
            <span className="text-[9px] text-black font-bold opacity-0 group-hover:opacity-100">✕</span>
          </button>
          <button
            id="btn-minimize-window"
            onClick={() => setIsPaused((p) => !p)}
            className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e] border border-[#dea123] hover:brightness-110 active:brightness-90 transition-all flex items-center justify-center group cursor-pointer"
            title={isPaused ? 'Resume' : 'Pause'}
          >
            <span className="text-[9px] text-black font-bold opacity-0 group-hover:opacity-100">−</span>
          </button>
          <button
            id="btn-maximize-window"
            onClick={() => setGameMode((m) => (m === 'CLASSIC' ? 'NO_WALLS' : 'CLASSIC'))}
            className="w-3.5 h-3.5 rounded-full bg-[#27c93f] border border-[#1aab29] hover:brightness-110 active:brightness-90 transition-all flex items-center justify-center group cursor-pointer"
            title="Toggle Walls Mode"
          >
            <span className="text-[9px] text-black font-bold opacity-0 group-hover:opacity-100">+</span>
          </button>
          <span className={`ml-2 text-xs font-semibold ${theme.textSecondary} hidden sm:inline`}>
            ViperArcade — {activeSkin.name}
          </span>
        </div>

        {/* Live Score Display in Window Bar */}
        <div className="flex items-center gap-2 text-xs">
          <div
            className={`flex items-center gap-1.5 ${theme.bgCard} px-2.5 sm:px-3 py-1 rounded-lg border ${theme.borderPrimary} shadow-inner`}
          >
            <span className={`${theme.textMuted} font-semibold text-[10px] tracking-wider`}>SCORE</span>
            <span className={`${theme.textPrimary} font-bold text-xs sm:text-sm tracking-tight`}>{score}</span>
          </div>

          <div className="flex items-center gap-1 bg-amber-950/30 px-2 sm:px-2.5 py-1 rounded-lg border border-amber-600/40 shadow-inner">
            <Trophy className="w-3 h-3 text-amber-400" />
            <span className="text-amber-300 font-bold text-xs sm:text-sm tracking-tight">{highScore}</span>
          </div>

          <button
            id="btn-toggle-sound"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`p-1.5 rounded-lg hover:opacity-80 transition-colors border border-transparent ${theme.borderSecondary} cursor-pointer`}
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className={`w-4 h-4 ${theme.textMuted}`} />}
          </button>
        </div>
      </div>

      {/* Canvas Game Area Container - Touch & Swipe enabled */}
      <div
        className={`relative w-full ${theme.bgCardSecondary} border-x ${theme.borderPrimary} overflow-hidden flex items-center justify-center p-2 sm:p-3 shadow-inner select-none touch-none`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          className="rounded-xl shadow-2xl border border-slate-800/40 w-full h-auto max-w-full aspect-[26/20]"
          style={{ maxWidth: `${GRID_WIDTH * GRID_SIZE}px` }}
        />

        {/* Mobile Swipe Guidance Overlay (first 4 seconds or idle) */}
        <div className="absolute top-4 left-4 pointer-events-none md:hidden bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] text-white/80 flex items-center gap-1 border border-white/10">
          <Smartphone className="w-3 h-3 text-emerald-400" />
          <span>Swipe or tap D-pad</span>
        </div>

        {/* Game Over Modal */}
        {isGameOver && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center z-20 animate-fade-in">
            <div
              className={`${theme.bgCard} border ${theme.borderPrimary} p-5 sm:p-6 rounded-2xl shadow-2xl max-w-xs sm:max-w-sm w-full flex flex-col items-center`}
            >
              <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center mb-2 sm:mb-3">
                <span className="text-2xl">🍎</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-red-400 mb-1 tracking-tight">GAME OVER</h3>
              <p className={`text-xs sm:text-sm ${theme.textSecondary} mb-3 sm:mb-4`}>
                You collected <span className="font-bold text-white">{score / 10}</span> apples!
              </p>

              <div
                className={`grid grid-cols-2 gap-2 sm:gap-3 w-full mb-4 ${theme.bgCardSecondary} p-2.5 sm:p-3 rounded-xl border ${theme.borderPrimary}`}
              >
                <div className="text-left">
                  <div className={`text-[10px] sm:text-[11px] ${theme.textMuted} font-semibold tracking-wider`}>
                    FINAL SCORE
                  </div>
                  <div className={`text-lg sm:text-xl font-bold ${theme.textPrimary}`}>{score}</div>
                </div>
                <div className="text-left">
                  <div className={`text-[10px] sm:text-[11px] ${theme.textMuted} font-semibold tracking-wider`}>
                    HIGH SCORE
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-amber-400">{highScore}</div>
                </div>
              </div>

              <button
                id="btn-play-again"
                onClick={resetGame}
                className={`w-full ${theme.accentBg} ${theme.accentHover} text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm`}
              >
                <RotateCcw className="w-4 h-4" />
                Play Again (Tap / Space)
              </button>
            </div>
          </div>
        )}

        {/* Pause Modal Overlay */}
        {isPaused && !isGameOver && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            <div className={`${theme.bgCard} border ${theme.borderPrimary} px-6 py-4 rounded-xl shadow-2xl text-center`}>
              <h4 className={`text-base sm:text-lg font-bold ${theme.textPrimary} mb-1 flex items-center gap-2 justify-center`}>
                <Shield className="w-4 h-4 text-sky-400" />
                GAME PAUSED
              </h4>
              <p className={`text-xs ${theme.textMuted} mb-3`}>Tap Resume or press Space / P</p>
              <button
                id="btn-resume"
                onClick={() => setIsPaused(false)}
                className={`bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 mx-auto transition-colors cursor-pointer`}
              >
                <Play className="w-3.5 h-3.5" /> Resume Play
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Touch-Friendly Controller & Controls Bar */}
      <div
        className={`w-full ${theme.bgCardSecondary} border-x border-b ${theme.borderPrimary} rounded-b-2xl p-3 sm:p-4 flex flex-col gap-3 text-xs shadow-xl transition-colors duration-300`}
      >
        {/* Main Controls Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Game Mode & Customization Toggles */}
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start w-full sm:w-auto">
            <button
              id="btn-mode-classic"
              onClick={() => setGameMode('CLASSIC')}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer ${
                gameMode === 'CLASSIC'
                  ? 'bg-emerald-950/60 border-emerald-500/80 text-emerald-300 shadow-sm'
                  : `${theme.bgCard} ${theme.borderPrimary} ${theme.textMuted} hover:${theme.textPrimary}`
              }`}
            >
              Classic Walls
            </button>
            <button
              id="btn-mode-wrap"
              onClick={() => setGameMode('NO_WALLS')}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer ${
                gameMode === 'NO_WALLS'
                  ? 'bg-sky-950/60 border-sky-500/80 text-sky-300 shadow-sm'
                  : `${theme.bgCard} ${theme.borderPrimary} ${theme.textMuted} hover:${theme.textPrimary}`
              }`}
            >
              No Walls (Wrap)
            </button>

            {/* Skin Customizer Button */}
            <button
              id="btn-open-skins"
              onClick={() => setShowSettingsDrawer((d) => (d === 'skins' ? null : 'skins'))}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                showSettingsDrawer === 'skins'
                  ? 'bg-purple-950/60 border-purple-500/80 text-purple-300 shadow-sm'
                  : `${theme.bgCard} ${theme.borderPrimary} ${theme.textSecondary} hover:${theme.textPrimary}`
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-purple-400" />
              <span>Skin: {activeSkin.name}</span>
            </button>

            {/* Speed Adjuster Button */}
            <button
              id="btn-open-speed"
              onClick={() => setShowSettingsDrawer((d) => (d === 'speed' ? null : 'speed'))}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                showSettingsDrawer === 'speed'
                  ? 'bg-amber-950/60 border-amber-500/80 text-amber-300 shadow-sm'
                  : `${theme.bgCard} ${theme.borderPrimary} ${theme.textSecondary} hover:${theme.textPrimary}`
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>Speed: {baseSpeed}</span>
            </button>

            {goldApple && (
              <div className="flex items-center gap-1.5 bg-amber-950/60 border border-amber-500/60 text-amber-300 px-2.5 py-1 rounded-lg text-[11px] font-semibold animate-pulse shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Gold Apple! (+50)</span>
              </div>
            )}
          </div>
        </div>

        {/* Ergonomic Mobile Virtual D-Pad Controller */}
        <div className="pt-2 border-t border-slate-700/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={resetGame}
              className={`px-3 py-2 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} hover:opacity-80 font-semibold flex items-center gap-1.5 ${theme.textSecondary} cursor-pointer active:scale-95 transition-transform`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
            <button
              onClick={() => setIsPaused((p) => !p)}
              className={`px-3 py-2 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} hover:opacity-80 font-semibold flex items-center gap-1.5 ${theme.textSecondary} cursor-pointer active:scale-95 transition-transform`}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Shield className="w-3.5 h-3.5 text-sky-400" />}
              <span>{isPaused ? 'Play' : 'Pause'}</span>
            </button>
          </div>

          {/* Virtual D-Pad for Mobile Touch */}
          <div className="flex items-center gap-2 select-none">
            {/* Left Button */}
            <button
              id="btn-touch-left"
              onTouchStart={(e) => {
                e.preventDefault();
                changeDirection('LEFT');
              }}
              onClick={() => changeDirection('LEFT')}
              className={`w-11 h-11 sm:w-10 sm:h-10 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} active:bg-emerald-600 active:text-white ${theme.textPrimary} flex items-center justify-center font-bold shadow-md cursor-pointer transition-all active:scale-90`}
              title="Turn Left"
              aria-label="Turn Left"
            >
              <ChevronLeft className="w-6 h-6 sm:w-5 sm:h-5" />
            </button>

            {/* Up / Down Stack */}
            <div className="flex flex-col gap-1.5">
              <button
                id="btn-touch-up"
                onTouchStart={(e) => {
                  e.preventDefault();
                  changeDirection('UP');
                }}
                onClick={() => changeDirection('UP')}
                className={`w-11 h-11 sm:w-10 sm:h-10 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} active:bg-emerald-600 active:text-white ${theme.textPrimary} flex items-center justify-center font-bold shadow-md cursor-pointer transition-all active:scale-90`}
                title="Turn Up"
                aria-label="Turn Up"
              >
                <ChevronUp className="w-6 h-6 sm:w-5 sm:h-5" />
              </button>
              <button
                id="btn-touch-down"
                onTouchStart={(e) => {
                  e.preventDefault();
                  changeDirection('DOWN');
                }}
                onClick={() => changeDirection('DOWN')}
                className={`w-11 h-11 sm:w-10 sm:h-10 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} active:bg-emerald-600 active:text-white ${theme.textPrimary} flex items-center justify-center font-bold shadow-md cursor-pointer transition-all active:scale-90`}
                title="Turn Down"
                aria-label="Turn Down"
              >
                <ChevronDown className="w-6 h-6 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Right Button */}
            <button
              id="btn-touch-right"
              onTouchStart={(e) => {
                e.preventDefault();
                changeDirection('RIGHT');
              }}
              onClick={() => changeDirection('RIGHT')}
              className={`w-11 h-11 sm:w-10 sm:h-10 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} active:bg-emerald-600 active:text-white ${theme.textPrimary} flex items-center justify-center font-bold shadow-md cursor-pointer transition-all active:scale-90`}
              title="Turn Right"
              aria-label="Turn Right"
            >
              <ChevronRight className="w-6 h-6 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Drawer 1: Snake Skin Selector */}
        {showSettingsDrawer === 'skins' && (
          <div className={`${theme.bgCard} border border-purple-500/40 rounded-xl p-3.5 space-y-2.5 animate-fade-in`}>
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-2 text-xs font-bold ${theme.textPrimary}`}>
                <Palette className="w-4 h-4 text-purple-400" />
                <span>Select Snake Skin ({SNAKE_SKINS.length} Available)</span>
              </div>
              <button
                onClick={() => setShowSettingsDrawer(null)}
                className={`p-1 ${theme.textMuted} hover:${theme.textPrimary} cursor-pointer`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SNAKE_SKINS.map((skin) => {
                const isSelected = skin.id === selectedSkinId;
                return (
                  <button
                    key={skin.id}
                    id={`skin-btn-${skin.id}`}
                    onClick={() => {
                      setSelectedSkinId(skin.id);
                      triggerSound('turn');
                    }}
                    className={`p-2 rounded-lg border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? `${theme.bgCardSecondary} border-purple-500 ring-1 ring-purple-500/50 ${theme.textPrimary} shadow-md`
                        : `${theme.bgCardSecondary} ${theme.borderPrimary} ${theme.textSecondary} hover:border-slate-500 hover:${theme.textPrimary}`
                    }`}
                  >
                    <div
                      className="w-6 h-6 rounded-md flex items-center justify-center text-xs shadow-inner shrink-0"
                      style={{ backgroundColor: skin.headColor }}
                    >
                      <span>{skin.emoji}</span>
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-semibold text-[11px] truncate">{skin.name}</div>
                      <div className={`text-[10px] ${theme.textMuted} truncate`}>{skin.tagline}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Drawer 2: Speed Adjuster */}
        {showSettingsDrawer === 'speed' && (
          <div className={`${theme.bgCard} border border-amber-500/40 rounded-xl p-3.5 space-y-3 animate-fade-in`}>
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-2 text-xs font-bold ${theme.textPrimary}`}>
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>Adjust Game Speed</span>
                <span className="text-[11px] font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30">
                  {baseSpeed} moves/sec
                </span>
              </div>
              <button
                onClick={() => setShowSettingsDrawer(null)}
                className={`p-1 ${theme.textMuted} hover:${theme.textPrimary} cursor-pointer`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Slider */}
            <div className="flex items-center gap-3">
              <span className={`text-[11px] ${theme.textMuted} font-medium`}>Slow (4)</span>
              <input
                id="slider-game-speed"
                type="range"
                min="4"
                max="25"
                step="1"
                value={baseSpeed}
                onChange={(e) => handleSpeedChange(parseInt(e.target.value, 10))}
                className="flex-1 accent-amber-500 cursor-pointer h-2 bg-slate-700 rounded-lg appearance-none"
              />
              <span className={`text-[11px] ${theme.textMuted} font-medium`}>Hyper (25)</span>
            </div>

            {/* Quick Speed Presets */}
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {[
                { label: 'Chill', value: 6 },
                { label: 'Normal', value: 10 },
                { label: 'Fast', value: 15 },
                { label: 'Insane', value: 22 },
              ].map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => handleSpeedChange(preset.value)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    baseSpeed === preset.value
                      ? 'bg-amber-500 text-black shadow-sm font-bold'
                      : `${theme.bgCardSecondary} ${theme.textSecondary} hover:bg-slate-700/60`
                  }`}
                >
                  {preset.label} ({preset.value})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
