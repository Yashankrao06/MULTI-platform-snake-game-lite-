/**
 * Generates a 100% self-contained, offline-playable HTML5 Snake Arcade game file.
 * Requires ZERO installation, ZERO Python, and runs on Windows, macOS, Android, iOS, and Linux.
 */
export function generateStandaloneGameHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>ViperArcade — Standalone Offline Edition</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
    body {
      background-color: #121418;
      color: #F3F4F6;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 12px;
      overflow-x: hidden;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 600px;
      margin-bottom: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .logo-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: linear-gradient(135deg, #10B981, #06B6D4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }
    .title {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .badge {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 9999px;
      background: rgba(16, 185, 129, 0.2);
      color: #34D399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .game-card {
      background: #1A1D24;
      border: 1px solid #2E3440;
      border-radius: 16px;
      padding: 14px;
      width: 100%;
      max-width: 600px;
      box-shadow: 0 16px 32px rgba(0,0,0,0.4);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .stats-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      background: #14171D;
      padding: 8px 14px;
      border-radius: 12px;
      border: 1px solid #262B35;
      font-size: 13px;
    }
    .stat-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .stat-val {
      font-weight: 800;
      color: #34D399;
    }
    .canvas-container {
      position: relative;
      width: 100%;
      max-width: 572px;
      aspect-ratio: 26 / 20;
      background: #0E1013;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #2A303C;
      touch-action: none;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .overlay {
      position: absolute;
      inset: 0;
      background: rgba(10, 12, 16, 0.85);
      backdrop-filter: blur(4px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 20px;
      text-align: center;
    }
    .btn-primary {
      background: linear-gradient(135deg, #10B981, #059669);
      color: #fff;
      font-weight: 700;
      padding: 10px 24px;
      border-radius: 12px;
      border: none;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
      transition: all 0.2s;
    }
    .btn-primary:active {
      transform: scale(0.96);
    }
    .controls-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      gap: 8px;
    }
    .btn-icon {
      background: #242933;
      border: 1px solid #3B4252;
      color: #D8DEE9;
      padding: 8px 12px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-icon:hover {
      background: #2E3440;
    }
    /* Virtual D-Pad for Mobile / Touch */
    .dpad-container {
      display: grid;
      grid-template-columns: repeat(3, 52px);
      grid-template-rows: repeat(3, 52px);
      gap: 6px;
      margin-top: 4px;
      justify-content: center;
    }
    .dpad-btn {
      background: #232832;
      border: 1px solid #3A4250;
      border-radius: 12px;
      color: #ECEFF4;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 6px rgba(0,0,0,0.3);
      touch-action: manipulation;
    }
    .dpad-btn:active {
      background: #10B981;
      color: white;
      transform: scale(0.92);
    }
    .footer-text {
      font-size: 11px;
      color: #6B7280;
      margin-top: 14px;
      text-align: center;
    }
  </style>
</head>
<body>

  <div class="header">
    <div class="brand">
      <div class="logo-icon">🐍</div>
      <div>
        <div class="title">ViperArcade</div>
      </div>
    </div>
    <span class="badge">Standalone Offline v1.2</span>
  </div>

  <div class="game-card">
    <div class="stats-bar">
      <div class="stat-item">
        <span>Score:</span>
        <span id="score-display" class="stat-val">0</span>
      </div>
      <div class="stat-item">
        <span>High Score:</span>
        <span id="high-score-display" class="stat-val">0</span>
      </div>
      <div class="stat-item">
        <span>Speed:</span>
        <span id="speed-display" style="color:#60A5FA;font-weight:700;">10x</span>
      </div>
    </div>

    <div class="canvas-container" id="canvas-wrapper">
      <canvas id="game-canvas" width="572" height="440"></canvas>
      <div id="game-overlay" class="overlay" style="display:none;">
        <h2 id="overlay-title" style="font-size:22px; font-weight:800;">Game Over</h2>
        <p id="overlay-desc" style="font-size:13px; color:#9CA3AF;">Your final score was <b id="final-score" style="color:#34D399;">0</b></p>
        <button class="btn-primary" id="btn-restart">Play Again</button>
      </div>
    </div>

    <div class="controls-row">
      <button class="btn-icon" id="btn-pause">⏸️ Pause</button>
      <button class="btn-icon" id="btn-sound">🔊 Sound: ON</button>
      <button class="btn-icon" id="btn-speed">⚡ Speed: Normal</button>
    </div>

    <!-- Virtual D-Pad for Touch and Mobile screens -->
    <div class="dpad-container">
      <div></div>
      <button class="dpad-btn" id="dpad-up">▲</button>
      <div></div>
      <button class="dpad-btn" id="dpad-left">◀</button>
      <button class="dpad-btn" id="dpad-center" style="font-size:14px;font-weight:700;">OK</button>
      <button class="dpad-btn" id="dpad-right">▶</button>
      <div></div>
      <button class="dpad-btn" id="dpad-down">▼</button>
      <div></div>
    </div>
  </div>

  <div class="footer-text">
    Created by Yashank Rao • Windows (.exe), Android (.apk), macOS (.dmg) &amp; Offline Web
  </div>

  <script>
    (function() {
      const GRID_SIZE = 22;
      const GRID_WIDTH = 26;
      const GRID_HEIGHT = 20;

      const canvas = document.getElementById('game-canvas');
      const ctx = canvas.getContext('2d');
      const scoreDisplay = document.getElementById('score-display');
      const highScoreDisplay = document.getElementById('high-score-display');
      const speedDisplay = document.getElementById('speed-display');
      const overlay = document.getElementById('game-overlay');
      const overlayTitle = document.getElementById('overlay-title');
      const finalScore = document.getElementById('final-score');
      const btnRestart = document.getElementById('btn-restart');
      const btnPause = document.getElementById('btn-pause');
      const btnSound = document.getElementById('btn-sound');
      const btnSpeed = document.getElementById('btn-speed');

      let snake = [{ x: 13, y: 10 }, { x: 12, y: 10 }, { x: 11, y: 10 }];
      let direction = 'RIGHT';
      let nextDirection = 'RIGHT';
      let apple = { x: 18, y: 10 };
      let goldApple = null;
      let goldTimer = 0;
      let score = 0;
      let highScore = parseInt(localStorage.getItem('viper_offline_high_score') || '0', 10);
      let isGameOver = false;
      let isPaused = false;
      let soundEnabled = true;
      let speedMultiplier = 1; // 1 = normal, 1.3 = fast, 0.8 = relaxed
      let lastRenderTime = 0;
      let particles = [];

      highScoreDisplay.textContent = highScore;

      // Web Audio API Synthesizer (Zero external files needed)
      let audioCtx = null;
      function initAudio() {
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
      }

      function playTone(freqStart, freqEnd, type, duration, vol) {
        if (!soundEnabled) return;
        try {
          initAudio();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), audioCtx.currentTime + duration);
          gain.gain.setValueAtTime(vol, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        } catch(e) {}
      }

      function playSound(name) {
        if (name === 'eat') playTone(440, 880, 'sine', 0.12, 0.3);
        else if (name === 'gold') playTone(587, 1174, 'triangle', 0.22, 0.35);
        else if (name === 'die') playTone(280, 80, 'sawtooth', 0.35, 0.4);
        else if (name === 'turn') playTone(350, 420, 'sine', 0.04, 0.1);
      }

      function spawnApple() {
        while (true) {
          const x = Math.floor(Math.random() * GRID_WIDTH);
          const y = Math.floor(Math.random() * GRID_HEIGHT);
          const inSnake = snake.some(s => s.x === x && s.y === y);
          const inGold = goldApple && goldApple.x === x && goldApple.y === y;
          if (!inSnake && !inGold) return { x, y };
        }
      }

      function maybeSpawnGold() {
        if (Math.random() < 0.25 && !goldApple) {
          while (true) {
            const x = Math.floor(Math.random() * GRID_WIDTH);
            const y = Math.floor(Math.random() * GRID_HEIGHT);
            const inSnake = snake.some(s => s.x === x && s.y === y);
            const inApple = apple.x === x && apple.y === y;
            if (!inSnake && !inApple) {
              goldApple = { x, y };
              goldTimer = 100;
              break;
            }
          }
        }
      }

      function addParticles(gx, gy, color) {
        const px = gx * GRID_SIZE + GRID_SIZE / 2;
        const py = gy * GRID_SIZE + GRID_SIZE / 2;
        for (let i = 0; i < 14; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 4;
          particles.push({
            x: px, y: py,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color,
            life: 20 + Math.random() * 10,
            maxLife: 30
          });
        }
      }

      function resetGame() {
        snake = [{ x: 13, y: 10 }, { x: 12, y: 10 }, { x: 11, y: 10 }];
        direction = 'RIGHT';
        nextDirection = 'RIGHT';
        apple = spawnApple();
        goldApple = null;
        goldTimer = 0;
        score = 0;
        isGameOver = false;
        isPaused = false;
        particles = [];
        scoreDisplay.textContent = '0';
        overlay.style.display = 'none';
        btnPause.textContent = '⏸️ Pause';
      }

      function gameOver() {
        isGameOver = true;
        playSound('die');
        addParticles(snake[0].x, snake[0].y, '#EF4444');
        if (score > highScore) {
          highScore = score;
          localStorage.setItem('viper_offline_high_score', highScore.toString());
          highScoreDisplay.textContent = highScore;
          overlayTitle.textContent = '🎉 New High Score!';
        } else {
          overlayTitle.textContent = 'Game Over';
        }
        finalScore.textContent = score;
        overlay.style.display = 'flex';
      }

      function update() {
        if (isGameOver || isPaused) return;

        direction = nextDirection;
        const head = { ...snake[0] };

        if (direction === 'UP') head.y -= 1;
        else if (direction === 'DOWN') head.y += 1;
        else if (direction === 'LEFT') head.x -= 1;
        else if (direction === 'RIGHT') head.x += 1;

        // Wall collision
        if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
          gameOver();
          return;
        }

        // Self collision
        if (snake.some(s => s.x === head.x && s.y === head.y)) {
          gameOver();
          return;
        }

        snake.unshift(head);

        // Check apple
        if (head.x === apple.x && head.y === apple.y) {
          score += 10;
          scoreDisplay.textContent = score;
          playSound('eat');
          addParticles(apple.x, apple.y, '#EF4444');
          apple = spawnApple();
          maybeSpawnGold();
        } else if (goldApple && head.x === goldApple.x && head.y === goldApple.y) {
          score += 50;
          scoreDisplay.textContent = score;
          playSound('gold');
          addParticles(goldApple.x, goldApple.y, '#F59E0B');
          goldApple = null;
        } else {
          snake.pop();
        }

        // Gold apple timer
        if (goldApple) {
          goldTimer--;
          if (goldTimer <= 0) goldApple = null;
        }
      }

      function render() {
        // Clear background
        ctx.fillStyle = '#0E1013';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Grid dots
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        for (let x = 0; x < GRID_WIDTH; x++) {
          for (let y = 0; y < GRID_HEIGHT; y++) {
            ctx.fillRect(x * GRID_SIZE + GRID_SIZE / 2 - 1, y * GRID_SIZE + GRID_SIZE / 2 - 1, 2, 2);
          }
        }

        // Draw Apple
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(apple.x * GRID_SIZE + GRID_SIZE / 2, apple.y * GRID_SIZE + GRID_SIZE / 2, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // Apple leaf
        ctx.fillStyle = '#10B981';
        ctx.fillRect(apple.x * GRID_SIZE + GRID_SIZE / 2, apple.y * GRID_SIZE + 2, 3, 4);

        // Draw Gold Apple
        if (goldApple) {
          ctx.fillStyle = '#F59E0B';
          ctx.shadowColor = '#F59E0B';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(goldApple.x * GRID_SIZE + GRID_SIZE / 2, goldApple.y * GRID_SIZE + GRID_SIZE / 2, GRID_SIZE / 2 - 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Draw Snake
        snake.forEach((seg, i) => {
          if (i === 0) {
            // Head
            ctx.fillStyle = '#10B981';
            ctx.shadowColor = 'rgba(16, 185, 129, 0.4)';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.roundRect(seg.x * GRID_SIZE + 1, seg.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2, 6);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Eyes
            ctx.fillStyle = '#000';
            let e1x = seg.x * GRID_SIZE + 6, e1y = seg.y * GRID_SIZE + 6;
            let e2x = seg.x * GRID_SIZE + 14, e2y = seg.y * GRID_SIZE + 6;
            if (direction === 'DOWN') { e1y = seg.y * GRID_SIZE + 14; e2y = seg.y * GRID_SIZE + 14; }
            else if (direction === 'LEFT') { e1x = seg.x * GRID_SIZE + 6; e2x = seg.x * GRID_SIZE + 6; e1y = seg.y * GRID_SIZE + 6; e2y = seg.y * GRID_SIZE + 14; }
            else if (direction === 'RIGHT') { e1x = seg.x * GRID_SIZE + 14; e2x = seg.x * GRID_SIZE + 14; e1y = seg.y * GRID_SIZE + 6; e2y = seg.y * GRID_SIZE + 14; }
            ctx.fillRect(e1x, e1y, 3, 3);
            ctx.fillRect(e2x, e2y, 3, 3);
          } else {
            // Body gradient
            const ratio = i / snake.length;
            ctx.fillStyle = i % 2 === 0 ? '#059669' : '#047857';
            ctx.beginPath();
            ctx.roundRect(seg.x * GRID_SIZE + 2, seg.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4, 4);
            ctx.fill();
          }
        });

        // Draw Particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life--;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / p.maxLife;
          ctx.fillRect(p.x, p.y, 3, 3);
          ctx.globalAlpha = 1.0;
          if (p.life <= 0) particles.splice(i, 1);
        }
      }

      function gameLoop(currentTime) {
        window.requestAnimationFrame(gameLoop);
        const speedMs = 1000 / (10 * speedMultiplier);
        if (currentTime - lastRenderTime >= speedMs) {
          lastRenderTime = currentTime;
          update();
        }
        render();
      }

      function setDir(newDir) {
        initAudio();
        if (newDir === 'UP' && direction !== 'DOWN') { nextDirection = 'UP'; playSound('turn'); }
        else if (newDir === 'DOWN' && direction !== 'UP') { nextDirection = 'DOWN'; playSound('turn'); }
        else if (newDir === 'LEFT' && direction !== 'RIGHT') { nextDirection = 'LEFT'; playSound('turn'); }
        else if (newDir === 'RIGHT' && direction !== 'LEFT') { nextDirection = 'RIGHT'; playSound('turn'); }
      }

      // Keyboard Controls
      window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); setDir('UP'); }
        else if (['ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); setDir('DOWN'); }
        else if (['ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); setDir('LEFT'); }
        else if (['ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); setDir('RIGHT'); }
        else if (e.code === 'Space') {
          e.preventDefault();
          if (isGameOver) resetGame();
          else {
            isPaused = !isPaused;
            btnPause.textContent = isPaused ? '▶️ Resume' : '⏸️ Pause';
          }
        }
      });

      // D-Pad Controls
      document.getElementById('dpad-up').addEventListener('click', () => setDir('UP'));
      document.getElementById('dpad-down').addEventListener('click', () => setDir('DOWN'));
      document.getElementById('dpad-left').addEventListener('click', () => setDir('LEFT'));
      document.getElementById('dpad-right').addEventListener('click', () => setDir('RIGHT'));
      document.getElementById('dpad-center').addEventListener('click', () => {
        if (isGameOver) resetGame();
        else {
          isPaused = !isPaused;
          btnPause.textContent = isPaused ? '▶️ Resume' : '⏸️ Pause';
        }
      });

      // Touch Swipe Controls on Canvas
      let touchStartX = 0, touchStartY = 0;
      const canvasWrapper = document.getElementById('canvas-wrapper');
      canvasWrapper.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
      }, { passive: true });

      canvasWrapper.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) {
          setDir(dx > 0 ? 'RIGHT' : 'LEFT');
        } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 20) {
          setDir(dy > 0 ? 'DOWN' : 'UP');
        }
      }, { passive: true });

      btnRestart.addEventListener('click', resetGame);
      btnPause.addEventListener('click', () => {
        if (isGameOver) return;
        isPaused = !isPaused;
        btnPause.textContent = isPaused ? '▶️ Resume' : '⏸️ Pause';
      });

      btnSound.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        btnSound.textContent = soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
      });

      btnSpeed.addEventListener('click', () => {
        if (speedMultiplier === 1) {
          speedMultiplier = 1.35;
          btnSpeed.textContent = '⚡ Speed: Fast';
          speedDisplay.textContent = '14x';
        } else if (speedMultiplier === 1.35) {
          speedMultiplier = 0.75;
          btnSpeed.textContent = '⚡ Speed: Chill';
          speedDisplay.textContent = '7x';
        } else {
          speedMultiplier = 1;
          btnSpeed.textContent = '⚡ Speed: Normal';
          speedDisplay.textContent = '10x';
        }
      });

      // Start game
      window.requestAnimationFrame(gameLoop);
    })();
  </script>
</body>
</html>`;
}
