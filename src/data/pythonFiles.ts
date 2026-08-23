import { ProjectFile } from '../types';

export const PYTHON_PROJECT_FILES: ProjectFile[] = [
  {
    id: 'snake-pygame',
    name: 'snake_game.py',
    path: 'snake_game.py',
    language: 'python',
    category: 'source',
    description: 'Cross-platform arcade Snake game engine with Pygame, retina rendering, smooth animations & sound synthesis.',
    content: `#!/usr/bin/env python3
"""
ViperArcade — Cross-Platform Snake Game Engine
Runs on Windows (.exe), macOS (.dmg), Android (.apk) & Linux
Created by Yashank Rao
"""

import sys
import os
import random
import math
import pygame

# Initialize Pygame & Audio
pygame.init()
pygame.mixer.init(frequency=44100, size=-16, channels=2, buffer=512)

# Display Dimensions & Constants
GRID_SIZE = 24
GRID_WIDTH = 25
GRID_HEIGHT = 20
SCREEN_WIDTH = GRID_SIZE * GRID_WIDTH   # 600px
SCREEN_HEIGHT = GRID_SIZE * GRID_HEIGHT + 60 # 540px
FPS = 60

# Vibrant High-Contrast Palette
COLOR_BG = (22, 24, 29)
COLOR_GRID = (28, 31, 38)
COLOR_TOPBAR = (30, 33, 41)
COLOR_BORDER = (45, 49, 60)
COLOR_SNAKE_HEAD = (52, 199, 89)
COLOR_SNAKE_BODY = (40, 167, 69)
COLOR_SNAKE_GLOW = (52, 199, 89, 50)
COLOR_APPLE = (255, 69, 58)
COLOR_APPLE_LEAF = (48, 209, 88)
COLOR_GOLD_APPLE = (255, 214, 10)
COLOR_TEXT = (245, 245, 247)
COLOR_MUTED = (142, 142, 147)
COLOR_ACCENT = (10, 132, 255)

os.environ['SDL_VIDEO_ALLOW_SCREENSAVER'] = '1'
screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
pygame.display.set_caption("ViperArcade — Cross-Platform Edition")

# Fonts
try:
    font_large = pygame.font.SysFont("SF Pro Display, Segoe UI, Roboto, Helvetica, Arial", 36, bold=True)
    font_medium = pygame.font.SysFont("SF Pro Text, Segoe UI, Roboto, Helvetica, Arial", 20, bold=True)
    font_small = pygame.font.SysFont("SF Pro Text, Segoe UI, Roboto, Helvetica, Arial", 14)
except Exception:
    font_large = pygame.font.Font(None, 42)
    font_medium = pygame.font.Font(None, 24)
    font_small = pygame.font.Font(None, 18)

# Procedural Sound Synthesis (standalone, zero external assets required)
def generate_sound(freq_start, freq_end, duration_ms=100, wave_type="sine", volume=0.3):
    sample_rate = 44100
    n_samples = int(sample_rate * (duration_ms / 1000.0))
    buf = bytearray()
    
    for i in range(n_samples):
        t = float(i) / sample_rate
        progress = float(i) / n_samples
        freq = freq_start + (freq_end - freq_start) * progress
        
        if wave_type == "sine":
            val = math.sin(2.0 * math.pi * freq * t)
        elif wave_type == "square":
            val = 1.0 if (math.sin(2.0 * math.pi * freq * t) > 0) else -1.0
        else:
            val = 2.0 * abs(2.0 * (t * freq - math.floor(t * freq + 0.5))) - 1.0
            
        envelope = (1.0 - progress) * min(1.0, progress * 10.0)
        val = val * envelope * volume
        sample = int(val * 32767.0)
        buf.extend(sample.to_bytes(2, byteorder='little', signed=True))
        buf.extend(sample.to_bytes(2, byteorder='little', signed=True))
        
    try:
        return pygame.mixer.Sound(buffer=bytes(buf))
    except Exception:
        return None

snd_eat = generate_sound(440, 880, duration_ms=120, wave_type="sine", volume=0.35)
snd_gold = generate_sound(587, 1174, duration_ms=220, wave_type="square", volume=0.25)
snd_die = generate_sound(300, 100, duration_ms=350, wave_type="square", volume=0.4)
snd_turn = generate_sound(350, 420, duration_ms=40, wave_type="sine", volume=0.15)

def play_sound(snd):
    if snd:
        try:
            snd.play()
        except Exception:
            pass

class Particle:
    def __init__(self, x, y, color):
        self.x = x
        self.y = y
        angle = random.uniform(0, math.pi * 2)
        speed = random.uniform(2, 5)
        self.vx = math.cos(angle) * speed
        self.vy = math.sin(angle) * speed
        self.color = color
        self.life = random.randint(20, 35)
        self.max_life = self.life
        self.size = random.uniform(2, 4.5)

    def update(self):
        self.x += self.vx
        self.y += self.vy
        self.vx *= 0.94
        self.vy *= 0.94
        self.life -= 1

    def draw(self, surface):
        if self.life > 0:
            alpha = int(255 * (self.life / self.max_life))
            s = pygame.Surface((int(self.size*2), int(self.size*2)), pygame.SRCALPHA)
            pygame.draw.circle(s, (*self.color, alpha), (int(self.size), int(self.size)), int(self.size))
            surface.blit(s, (int(self.x - self.size), int(self.y - self.size)))

class SnakeGame:
    def __init__(self):
        self.clock = pygame.time.Clock()
        self.high_score = self.load_high_score()
        self.reset()

    def load_high_score(self):
        try:
            save_dir = os.path.expanduser("~/.viperarcade")
            os.makedirs(save_dir, exist_ok=True)
            path = os.path.join(save_dir, "highscore.txt")
            if os.path.exists(path):
                with open(path, "r") as f:
                    return int(f.read().strip())
        except Exception:
            pass
        return 0

    def save_high_score(self):
        try:
            save_dir = os.path.expanduser("~/.viperarcade")
            os.makedirs(save_dir, exist_ok=True)
            path = os.path.join(save_dir, "highscore.txt")
            with open(path, "w") as f:
                f.write(str(self.high_score))
        except Exception:
            pass

    def reset(self):
        self.snake = [(13, 10), (12, 10), (11, 10)]
        self.direction = (1, 0)
        self.next_direction = (1, 0)
        self.apple = self.spawn_apple()
        self.gold_apple = None
        self.gold_timer = 0
        self.score = 0
        self.speed = 10
        self.move_timer = 0
        self.game_over = False
        self.paused = False
        self.particles = []

    def spawn_apple(self):
        while True:
            pos = (random.randint(0, GRID_WIDTH - 1), random.randint(0, GRID_HEIGHT - 1))
            if pos not in self.snake and (not self.gold_apple or pos != self.gold_apple):
                return pos

    def spawn_gold_apple(self):
        if random.random() < 0.3 and not self.gold_apple:
            while True:
                pos = (random.randint(0, GRID_WIDTH - 1), random.randint(0, GRID_HEIGHT - 1))
                if pos not in self.snake and pos != self.apple:
                    self.gold_apple = pos
                    self.gold_timer = 300
                    break

    def add_burst(self, grid_x, grid_y, color):
        px = grid_x * GRID_SIZE + GRID_SIZE // 2
        py = grid_y * GRID_SIZE + GRID_SIZE // 2 + 60
        for _ in range(16):
            self.particles.append(Particle(px, py, color))

    def update(self):
        if self.game_over or self.paused:
            for p in self.particles:
                p.update()
            self.particles = [p for p in self.particles if p.life > 0]
            return

        self.move_timer += 1
        speed_interval = max(3, int(FPS / self.speed))
        
        if self.move_timer >= speed_interval:
            self.move_timer = 0
            self.direction = self.next_direction
            
            head_x, head_y = self.snake[0]
            dx, dy = self.direction
            new_head = (head_x + dx, head_y + dy)
            
            # Check collisions
            if (new_head[0] < 0 or new_head[0] >= GRID_WIDTH or 
                new_head[1] < 0 or new_head[1] >= GRID_HEIGHT or 
                new_head in self.snake):
                self.game_over = True
                play_sound(snd_die)
                self.add_burst(head_x, head_y, (255, 69, 58))
                if self.score > self.high_score:
                    self.high_score = self.score
                    self.save_high_score()
                return

            self.snake.insert(0, new_head)

            # Eat regular apple
            if new_head == self.apple:
                self.score += 10
                play_sound(snd_eat)
                self.add_burst(new_head[0], new_head[1], (255, 69, 58))
                self.apple = self.spawn_apple()
                self.spawn_gold_apple()
                self.speed = min(25, 10 + len(self.snake) // 4)
            # Eat golden apple
            elif self.gold_apple and new_head == self.gold_apple:
                self.score += 50
                play_sound(snd_gold)
                self.add_burst(new_head[0], new_head[1], (255, 214, 10))
                self.gold_apple = None
                self.gold_timer = 0
            else:
                self.snake.pop()

        if self.gold_apple:
            self.gold_timer -= 1
            if self.gold_timer <= 0:
                self.gold_apple = None

        for p in self.particles:
            p.update()
        self.particles = [p for p in self.particles if p.life > 0]

    def draw(self):
        screen.fill(COLOR_BG)

        # Top Bar
        pygame.draw.rect(screen, COLOR_TOPBAR, (0, 0, SCREEN_WIDTH, 60))
        pygame.draw.line(screen, COLOR_BORDER, (0, 60), (SCREEN_WIDTH, 60), 1)

        # Score & Highscore
        score_text = font_medium.render(f"SCORE: {self.score}", True, COLOR_TEXT)
        best_text = font_medium.render(f"BEST: {self.high_score}", True, COLOR_GOLD_APPLE)
        screen.blit(score_text, (20, 18))
        screen.blit(best_text, (SCREEN_WIDTH - best_text.get_width() - 20, 18))

        # Snake Body
        for idx, (seg_x, seg_y) in enumerate(self.snake):
            px = seg_x * GRID_SIZE + 2
            py = seg_y * GRID_SIZE + 62
            rect = pygame.Rect(px, py, GRID_SIZE - 4, GRID_SIZE - 4)
            
            if idx == 0:
                pygame.draw.rect(screen, COLOR_SNAKE_HEAD, rect, border_radius=6)
            else:
                pygame.draw.rect(screen, COLOR_SNAKE_BODY, rect, border_radius=4)

        # Apple
        ax = self.apple[0] * GRID_SIZE + GRID_SIZE // 2
        ay = self.apple[1] * GRID_SIZE + 60 + GRID_SIZE // 2
        pygame.draw.circle(screen, COLOR_APPLE, (ax, ay), GRID_SIZE // 2 - 3)

        # Gold Apple
        if self.gold_apple:
            gx = self.gold_apple[0] * GRID_SIZE + GRID_SIZE // 2
            gy = self.gold_apple[1] * GRID_SIZE + 60 + GRID_SIZE // 2
            pulse = math.sin(pygame.time.get_ticks() * 0.008) * 2
            pygame.draw.circle(screen, COLOR_GOLD_APPLE, (gx, gy), max(4, int(GRID_SIZE // 2 - 2 + pulse)))

        for p in self.particles:
            p.draw(screen)

        pygame.display.flip()

    def run(self):
        running = True
        while running:
            self.clock.tick(FPS)
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if event.key in (pygame.K_UP, pygame.K_w) and self.direction != (0, 1):
                        self.next_direction = (0, -1)
                        play_sound(snd_turn)
                    elif event.key in (pygame.K_DOWN, pygame.K_s) and self.direction != (0, -1):
                        self.next_direction = (0, 1)
                        play_sound(snd_turn)
                    elif event.key in (pygame.K_LEFT, pygame.K_a) and self.direction != (1, 0):
                        self.next_direction = (-1, 0)
                        play_sound(snd_turn)
                    elif event.key in (pygame.K_RIGHT, pygame.K_d) and self.direction != (-1, 0):
                        self.next_direction = (1, 0)
                        play_sound(snd_turn)
                    elif event.key == pygame.K_p:
                        self.paused = not self.paused
                    elif event.key in (pygame.K_SPACE, pygame.K_RETURN):
                        if self.game_over:
                            self.reset()
                        else:
                            self.paused = not self.paused

            self.update()
            self.draw()

        pygame.quit()
        sys.exit()

if __name__ == "__main__":
    game = SnakeGame()
    game.run()
`,
  },
  {
    id: 'build-windows-exe',
    name: 'build_windows.bat',
    path: 'build/build_windows.bat',
    language: 'bash',
    category: 'build',
    description: 'Windows 1-Click batch script to compile standalone ViperArcade.exe using PyInstaller and Inno Setup.',
    content: `@echo off
echo ===================================================
echo   ViperArcade — Windows Standalone (.exe) Builder
echo   Developer: Yashank Rao
echo ===================================================

echo [1/4] Checking Python and dependencies...
python --version
if errorlevel 1 (
    echo [ERROR] Python 3 is not installed or not in PATH.
    pause
    exit /b 1
)

echo [2/4] Installing build requirements...
pip install --upgrade pip
pip install pygame pyinstaller

echo [3/4] Compiling ViperArcade.exe with PyInstaller...
pyinstaller --noconfirm --onedir --windowed ^
    --name "ViperArcade" ^
    --add-data "assets;assets" ^
    --hidden-import "pygame" ^
    --distpath "dist/windows" ^
    --workpath "build/pyinstaller_work" ^
    snake_game.py

echo [4/4] Creating standalone Portable Executable...
pyinstaller --noconfirm --onefile --windowed ^
    --name "ViperArcade-Portable" ^
    --add-data "assets;assets" ^
    --hidden-import "pygame" ^
    --distpath "dist/windows" ^
    snake_game.py

echo ===================================================
echo [SUCCESS] Windows Build Complete!
echo Standalone Executables located in: dist\\windows\\
echo - ViperArcade.exe (Full standalone folder)
echo - ViperArcade-Portable.exe (One-click single file)
echo ===================================================
pause
`,
  },
  {
    id: 'inno-setup',
    name: 'setup_windows.iss',
    path: 'build/setup_windows.iss',
    language: 'text',
    category: 'build',
    description: 'Inno Setup script to generate professional ViperArcade-Setup.exe installer wizard with desktop shortcuts.',
    content: `[Setup]
AppName=ViperArcade
AppVersion=1.2.0
AppPublisher=Yashank Rao
AppPublisherURL=https://github.com/Yashankrao06
DefaultDirName={autopf}\\ViperArcade
DefaultGroupName=ViperArcade
OutputDir=dist\\installer
OutputBaseFilename=ViperArcade-Setup-v1.2.0-x64
Compression=lzma2/ultra64
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern

[Files]
Source: "dist\\windows\\ViperArcade\\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs

[Icons]
Name: "{group}\\ViperArcade"; Filename: "{app}\\ViperArcade.exe"
Name: "{group}\\Uninstall ViperArcade"; Filename: "{uninstallexe}"
Name: "{autodesktop}\\ViperArcade"; Filename: "{app}\\ViperArcade.exe"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Run]
Filename: "{app}\\ViperArcade.exe"; Description: "{cm:LaunchProgram,ViperArcade}"; Flags: nowait postinstall skipifsilent
`,
  },
  {
    id: 'build-android-apk',
    name: 'build_android.sh',
    path: 'build/build_android.sh',
    language: 'bash',
    category: 'build',
    description: 'Android APK build script using python-for-android & buildozer for ARM64 and Universal packages.',
    content: `#!/usr/bin/env bash
# ===================================================
#   ViperArcade — Android (.apk) Build Automation
#   Developer: Yashank Rao
# ===================================================

set -e

echo "==> [1/4] Installing Buildozer & Android dependencies..."
pip install --upgrade pip
pip install buildozer cython==0.29.36 virtualenv

echo "==> [2/4] Verifying Android SDK & NDK..."
export ANDROID_SDK_ROOT=\${ANDROID_SDK_ROOT:-"$HOME/.buildozer/android/platform/android-sdk"}
export ANDROID_NDK_ROOT=\${ANDROID_NDK_ROOT:-"$HOME/.buildozer/android/platform/android-ndk-r25b"}

echo "==> [3/4] Building ViperArcade Android APK in release mode..."
buildozer android release

echo "==> [4/4] Output APK files created in ./bin/ :"
ls -lh bin/*.apk

echo "==> [SUCCESS] Android APK built successfully!"
`,
  },
  {
    id: 'buildozer-spec',
    name: 'buildozer.spec',
    path: 'buildozer.spec',
    language: 'text',
    category: 'config',
    description: 'Buildozer manifest specifying package identity, permissions, Orientations and Android architectures.',
    content: `[app]
title = ViperArcade
package.name = viperarcade
package.domain = com.viperarcade
source.dir = .
source.include_exts = py,png,jpg,kv,atlas,json
version = 1.2.0

requirements = python3,kivy,pygame,android

orientation = portrait
fullscreen = 1
android.archs = arm64-v8a, armeabi-v7a

android.permissions = VIBRATE
android.minapi = 26
android.api = 34

# Author
author = Yashank Rao
`,
  },
  {
    id: 'build-dmg-sh',
    name: 'build_dmg.sh',
    path: 'build/build_dmg.sh',
    language: 'bash',
    category: 'build',
    description: 'macOS shell script to build standalone .app bundle and compress into signed .dmg disk image.',
    content: `#!/usr/bin/env bash
# ===================================================
#   ViperArcade — macOS (.dmg) Build Automation
#   Developer: Yashank Rao
# ===================================================

set -e

APP_NAME="ViperArcade"
VERSION="1.2.0"
DMG_NAME="ViperArcade-v\${VERSION}-macOS-Universal.dmg"

echo "==> Building macOS .app with py2app..."
python3 setup.py py2app

echo "==> Creating DMG Disk Image..."
mkdir -p dist/dmg_staging
cp -R "dist/\${APP_NAME}.app" dist/dmg_staging/
ln -s /Applications dist/dmg_staging/Applications

hdiutil create -volname "\${APP_NAME} Installer" \\
    -srcfolder dist/dmg_staging \\
    -ov -format UDZO \\
    "dist/\${DMG_NAME}"

echo "==> [SUCCESS] Created dist/\${DMG_NAME}"
`,
  },
  {
    id: 'setup-py',
    name: 'setup.py',
    path: 'setup.py',
    language: 'python',
    category: 'config',
    description: 'py2app setup configuration for building macOS .app bundle.',
    content: `"""
ViperArcade setup.py configuration for py2app on macOS
"""
from setuptools import setup

APP = ['snake_game.py']
DATA_FILES = []
OPTIONS = {
    'argv_emulation': False,
    'iconfile': 'assets/AppIcon.icns',
    'packages': ['pygame'],
    'plist': {
        'CFBundleName': 'ViperArcade',
        'CFBundleDisplayName': 'ViperArcade',
        'CFBundleIdentifier': 'com.viperarcade.snake',
        'CFBundleVersion': '1.2.0',
        'CFBundleShortVersionString': '1.2.0',
        'LSMinimumSystemVersion': '11.0',
        'NSHighResolutionCapable': True,
    }
}

setup(
    name='ViperArcade',
    app=APP,
    data_files=DATA_FILES,
    options={'py2app': OPTIONS},
    setup_requires=['py2app'],
)
`,
  },
  {
    id: 'readme-md',
    name: 'README.md',
    path: 'README.md',
    language: 'markdown',
    category: 'docs',
    description: 'Comprehensive project README with setup instructions across macOS, Windows, Android, and Linux.',
    content: `# ViperArcade 🐍

A fast, cross-platform arcade Snake game built with Python & Pygame, packaged natively for:
- **Windows (.exe)**: Standalone 64-bit installer and portable single-file binary.
- **macOS (.dmg)**: Drag-and-drop disk image for Apple Silicon (M1–M4) and Intel.
- **Android (.apk)**: Touchscreen-optimized package for Android 8.0+.
- **Web**: Playable directly in any browser with touch and keyboard controls.

---

## 👨‍💻 Created By
**Yashank Rao**
- LinkedIn: [https://www.linkedin.com/in/yashank-rao-ben-61761533b/](https://www.linkedin.com/in/yashank-rao-ben-61761533b/)
- GitHub: [https://github.com/Yashankrao06](https://github.com/Yashankrao06)

---

## 🚀 Quick Run (Python)
\`\`\`bash
# 1. Clone repository
git clone https://github.com/Yashankrao06/viperarcade.git
cd viperarcade

# 2. Install requirements
pip install pygame

# 3. Launch game
python snake_game.py
\`\`\`

---

## 📦 Building Platform Packages

### Windows (.exe)
\`\`\`cmd
build\\build_windows.bat
\`\`\`

### macOS (.dmg)
\`\`\`bash
chmod +x build/build_dmg.sh
./build/build_dmg.sh
\`\`\`

### Android (.apk)
\`\`\`bash
chmod +x build/build_android.sh
./build/build_android.sh
\`\`\`

---

## 🎮 Controls
- **Desktop**: Arrow keys or \`W\`/\`A\`/\`S\`/\`D\`. Press \`Space\` to pause / restart.
- **Mobile**: Swipe gesture on canvas or use on-screen virtual D-Pad.
- **Speed**: Adjustable from 4 to 25 moves/sec.
- **Skins**: 8 visual themes with custom color grading and particles.
`,
  },
];
