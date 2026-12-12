// ----------------------------------------------
// 1. RETRO SYNTH AUDIO (Web Audio API - No external files)
// ----------------------------------------------
class RetroAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playEat() {
    if (!this.enabled) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Ignore audio block errors
    }
  }

  playGameOver() {
    if (!this.enabled) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.35);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch {
      // Ignore audio block errors
    }
  }
}

// ----------------------------------------------
// 2. THEME MANAGER (Device-aware + manual toggle)
// ----------------------------------------------
class ThemeManager {
  constructor() {
    this.html = document.documentElement;
    this.toggleBtn = document.getElementById("themeToggle");
    this.settingsThemeIcon = document.getElementById("settingsThemeIcon");
    this.settingsThemeSub = document.getElementById("settingsThemeSub");

    this.applyTheme(this.getPreferredTheme());

    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", (e) => {
        this.applyTheme(e.matches ? "dark" : "light");
      });

    this.toggleBtn.addEventListener("click", () => {
      this.applyTheme(this.html.classList.contains("dark") ? "light" : "dark");
    });
  }

  getPreferredTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  applyTheme(theme) {
    if (theme === "dark") {
      this.html.classList.add("dark");
      this.settingsThemeIcon.className =
        "fas fa-moon text-amber-400 w-4 text-center";
      this.settingsThemeSub.textContent = "Dark Arcade Mode";
    } else {
      this.html.classList.remove("dark");
      this.settingsThemeIcon.className =
        "fas fa-sun text-amber-500 w-4 text-center";
      this.settingsThemeSub.textContent = "Light Daylight Mode";
    }
  }
}

// ----------------------------------------------
// 3. PROFILE MANAGER (Syncs HUD & Settings Avatar)
// ----------------------------------------------
class ProfileManager {
  constructor() {
    this.hudProfilePic = document.getElementById("hudProfilePic");
    this.settingsProfilePic = document.getElementById("settingsProfilePic");
    this.hudUsername = document.getElementById("hudUsername");
    this.usernameInput = document.getElementById("usernameInput");

    this.syncProfile(this.usernameInput.value);

    this.usernameInput.addEventListener("input", (e) => {
      this.syncProfile(e.target.value);
    });
  }

  syncProfile(name) {
    const trimmed = name.trim();
    const displayName = trimmed || "PlayerOne";
    this.hudUsername.textContent = displayName;

    if (!trimmed) {
      this.hudProfilePic.textContent = "PL";
      this.settingsProfilePic.textContent = "PL";
      return;
    }

    const parts = trimmed.split(/\s+/);
    let initials = "";
    if (parts.length >= 2) {
      initials = parts[0].charAt(0) + parts[1].charAt(0);
    } else {
      const single = parts[0];
      initials = single.length >= 2 ? single.substring(0, 2) : single.charAt(0);
    }
    const formatted = initials.toUpperCase();
    this.hudProfilePic.textContent = formatted;
    this.settingsProfilePic.textContent = formatted;
  }
}

// ----------------------------------------------
// 4. SNAKE GAME ENTITIES & ORCHESTRATOR (OOP)
// ----------------------------------------------
const GRID_SIZE = 20;

const DIFFICULTY_SPEEDS = {
  easy: 200,
  medium: 140,
  hard: 95,
  veryhard: 65,
};

const DIFFICULTY_LABELS = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  veryhard: "Very Hard",
};

class Apple {
  constructor(gridSize) {
    this.gridSize = gridSize;
    this.position = { x: 0, y: 0 };
    this.randomize();
  }

  randomize() {
    this.position = {
      x: Math.floor(Math.random() * this.gridSize),
      y: Math.floor(Math.random() * this.gridSize),
    };
  }
}

class Snake {
  constructor(gridSize) {
    this.gridSize = gridSize;
    this.reset();
  }

  reset() {
    const mid = Math.floor(this.gridSize / 2);
    this.body = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    this.direction = "right";
    this.nextDirection = "right";
    this.grow = false;
  }

  setDirection(dir) {
    const opposite = {
      up: "down",
      down: "up",
      left: "right",
      right: "left",
    };
    if (dir && opposite[dir] !== this.direction) {
      this.nextDirection = dir;
    }
  }

  move() {
    this.direction = this.nextDirection;
    const head = { ...this.body[0] };

    switch (this.direction) {
      case "right":
        head.x++;
        break;
      case "left":
        head.x--;
        break;
      case "up":
        head.y--;
        break;
      case "down":
        head.y++;
        break;
    }

    if (
      head.x < 0 ||
      head.x >= this.gridSize ||
      head.y < 0 ||
      head.y >= this.gridSize
    ) {
      return false;
    }

    const bodyToCheck = this.grow ? this.body : this.body.slice(0, -1);
    if (bodyToCheck.some((seg) => seg.x === head.x && seg.y === head.y)) {
      return false;
    }

    this.body.unshift(head);
    if (this.grow) {
      this.grow = false;
    } else {
      this.body.pop();
    }
    return true;
  }

  eatApple(apple) {
    const head = this.body[0];
    if (head.x === apple.position.x && head.y === apple.position.y) {
      this.grow = true;
      return true;
    }
    return false;
  }

  occupies(x, y) {
    return this.body.some((seg) => seg.x === x && seg.y === y);
  }
}

class Score {
  constructor(initial = 0) {
    this.value = initial;
    this.highScore = this.loadHighScore();
  }

  loadHighScore() {
    try {
      return parseInt(localStorage.getItem("pixelSnakeHighScore"), 10) || 0;
    } catch {
      return 0;
    }
  }

  saveHighScore() {
    try {
      localStorage.setItem("pixelSnakeHighScore", String(this.highScore));
    } catch {
      // Ignore storage errors
    }
  }

  add(points) {
    this.value += points;
    if (this.value > this.highScore) {
      this.highScore = this.value;
      this.saveHighScore();
    }
  }

  reset() {
    this.value = 0;
  }

  resetHighScore() {
    this.highScore = 0;
    this.saveHighScore();
  }
}

class Game {
  constructor(canvasId, audio, difficulty = "medium") {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext("2d");
    this.audio = audio;
    this.gridSize = GRID_SIZE;
    this.cellSize = 24;
    this.score = new Score(0);
    this.snake = new Snake(this.gridSize);
    this.apple = new Apple(this.gridSize);
    this.difficulty = difficulty;
    this.showGrid = true;

    // States: 'ready' | 'playing' | 'paused' | 'gameover'
    this.state = "ready";
    this.intervalId = null;
    this.settingsOpen = false;
    this.wasPlayingBeforeSettings = false;

    // DOM References
    this.scoreDisplay = document.getElementById("scoreDisplay");
    this.highScoreDisplay = document.getElementById("highScoreDisplay");
    this.settingsHighScore = document.getElementById("settingsHighScore");
    this.hudDifficultyLabel = document.getElementById("hudDifficultyLabel");
    this.pauseBtn = document.getElementById("pauseBtn");
    this.pauseIcon = document.getElementById("pauseIcon");
    this.pauseBtnText = document.getElementById("pauseBtnText");

    this.placeApple();
    this.resizeCanvas();
    this.initReadyState();
  }

  // Responsive full-viewport square canvas sizing
  resizeCanvas() {
    const arena = document.getElementById("arenaWrapper");
    if (!arena) return;
    const availW = arena.clientWidth - 24;
    const availH = arena.clientHeight - 16;
    const rawSize = Math.max(240, Math.min(availW, availH, 760));
    // Snap to clean multiple of GRID_SIZE (20) for crisp pixel cells
    const snappedSize = Math.floor(rawSize / this.gridSize) * this.gridSize;

    this.canvas.width = snappedSize;
    this.canvas.height = snappedSize;
    this.cellSize = snappedSize / this.gridSize;
    this.draw();
  }

  placeApple() {
    let attempts = 0;
    while (
      this.snake.occupies(this.apple.position.x, this.apple.position.y) &&
      attempts < 500
    ) {
      this.apple.randomize();
      attempts++;
    }
  }

  handleDirectionInput(dir) {
    if (this.settingsOpen) return;
    if (this.state === "ready") {
      this.snake.setDirection(dir);
      this.resume();
      return;
    }
    if (this.state === "playing") {
      this.snake.setDirection(dir);
    }
  }

  initReadyState() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
    this.state = "ready";
    this.score.reset();
    this.updateScoreDisplay();
    this.snake.reset();
    this.apple.randomize();
    this.placeApple();
    this.updateStatusUI();
    this.draw();
  }

  resume() {
    if (this.state === "playing" || this.state === "gameover") return;
    this.state = "playing";
    this.updateStatusUI();
    this.draw();
    const speed = DIFFICULTY_SPEEDS[this.difficulty] || 140;
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => this.tick(), speed);
  }

  pause() {
    if (this.state !== "playing") return;
    this.state = "paused";
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
    this.updateStatusUI();
    this.draw();
  }

  togglePause() {
    if (this.state === "playing") {
      this.pause();
    } else if (this.state === "ready" || this.state === "paused") {
      this.resume();
    }
  }

  restart(autoStart = true) {
    this.initReadyState();
    if (autoStart) {
      this.resume();
    }
  }

  setDifficulty(diff) {
    this.difficulty = diff;
    this.hudDifficultyLabel.textContent = DIFFICULTY_LABELS[diff] || "Medium";
    this.initReadyState();
  }

  tick() {
    if (this.state !== "playing") return;

    const moved = this.snake.move();
    if (!moved) {
      this.endGame();
      return;
    }

    if (this.snake.eatApple(this.apple)) {
      this.score.add(2);
      this.audio.playEat();
      this.updateScoreDisplay();
      this.placeApple();
    }

    this.draw();
  }

  endGame() {
    if (this.state === "gameover") return;
    this.state = "gameover";
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
    this.audio.playGameOver();
    this.updateStatusUI();
    this.draw();
  }

  updateScoreDisplay() {
    this.scoreDisplay.textContent = this.score.value;
    this.highScoreDisplay.textContent = this.score.highScore;
    if (this.settingsHighScore) {
      this.settingsHighScore.textContent = this.score.highScore;
    }
  }

  updateStatusUI() {
    if (this.state === "ready") {
      this.pauseIcon.className = "fas fa-play";
      this.pauseBtnText.textContent = "Start";
    } else if (this.state === "playing") {
      this.pauseIcon.className = "fas fa-pause";
      this.pauseBtnText.textContent = "Pause";
    } else if (this.state === "paused") {
      this.pauseIcon.className = "fas fa-play";
      this.pauseBtnText.textContent = "Resume";
    } else if (this.state === "gameover") {
      this.pauseIcon.className = "fas fa-rotate-right";
      this.pauseBtnText.textContent = "Retry";
    }
  }

  drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  draw() {
    const ctx = this.ctx;
    const cs = this.cellSize;
    const size = this.gridSize;
    const isDark = document.documentElement.classList.contains("dark");

    // 1. Arena Background
    ctx.fillStyle = isDark ? "#090d16" : "#f1f5f9";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 2. Optional Subtle Checkerboard Grid
    if (this.showGrid) {
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          if ((row + col) % 2 === 0) {
            ctx.fillStyle = isDark
              ? "rgba(30, 41, 59, 0.28)"
              : "rgba(226, 232, 240, 0.55)";
            ctx.fillRect(col * cs, row * cs, cs, cs);
          }
        }
      }
    }

    // 3. Apple Rendering (Scaled to cell size)
    const applePos = this.apple.position;
    const ax = applePos.x * cs;
    const ay = applePos.y * cs;
    const pad = Math.max(2, cs * 0.14);

    ctx.save();
    ctx.shadowColor = isDark
      ? "rgba(244, 63, 94, 0.65)"
      : "rgba(225, 29, 72, 0.35)";
    ctx.shadowBlur = Math.max(8, cs * 0.45);
    ctx.fillStyle = isDark ? "#fb7185" : "#e11d48";
    this.drawRoundedRect(
      ctx,
      ax + pad,
      ay + pad + 1,
      cs - pad * 2,
      cs - pad * 2,
      Math.max(4, cs * 0.28),
    );
    ctx.restore();

    // Apple Leaf & Highlight
    ctx.fillStyle = isDark ? "#34d399" : "#10b981";
    ctx.fillRect(
      ax + cs * 0.5,
      ay + Math.max(1, cs * 0.05),
      Math.max(3, cs * 0.18),
      Math.max(2, cs * 0.14),
    );
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.fillRect(
      ax + cs * 0.26,
      ay + cs * 0.28,
      Math.max(2, cs * 0.14),
      Math.max(2, cs * 0.14),
    );

    // 4. Snake Rendering
    this.snake.body.forEach((seg, idx) => {
      const isHead = idx === 0;
      const sx = seg.x * cs;
      const sy = seg.y * cs;
      const segPad = Math.max(1, cs * 0.06);

      if (isHead) {
        ctx.fillStyle = isDark ? "#34d399" : "#059669";
      } else {
        ctx.fillStyle = isDark
          ? idx % 2 === 0
            ? "#10b981"
            : "#059669"
          : idx % 2 === 0
            ? "#10b981"
            : "#047857";
      }

      this.drawRoundedRect(
        ctx,
        sx + segPad,
        sy + segPad,
        cs - segPad * 2,
        cs - segPad * 2,
        isHead ? Math.max(5, cs * 0.28) : Math.max(3, cs * 0.18),
      );

      // Directional Eyes on Head
      if (isHead) {
        ctx.fillStyle = isDark ? "#020617" : "#ffffff";
        const dir = this.snake.direction;
        const eyeSize = Math.max(2.5, cs * 0.14);
        const near = cs * 0.22;
        const far = cs * 0.64;
        let eye1 = { x: sx + near, y: sy + near };
        let eye2 = { x: sx + near, y: sy + far };

        if (dir === "right") {
          eye1 = { x: sx + far, y: sy + near };
          eye2 = { x: sx + far, y: sy + far };
        } else if (dir === "left") {
          eye1 = { x: sx + near, y: sy + near };
          eye2 = { x: sx + near, y: sy + far };
        } else if (dir === "up") {
          eye1 = { x: sx + near, y: sy + near };
          eye2 = { x: sx + far, y: sy + near };
        } else if (dir === "down") {
          eye1 = { x: sx + near, y: sy + far };
          eye2 = { x: sx + far, y: sy + far };
        }

        ctx.fillRect(eye1.x, eye1.y, eyeSize, eyeSize);
        ctx.fillRect(eye2.x, eye2.y, eyeSize, eyeSize);
      }
    });

    // 5. State Overlays (Responsive Font Scaling)
    if (this.state !== "playing") {
      ctx.fillStyle = isDark
        ? "rgba(9, 13, 22, 0.78)"
        : "rgba(248, 250, 252, 0.84)";
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      const titlePx = Math.max(14, Math.floor(this.canvas.width * 0.045));
      const subPx = Math.max(11, Math.floor(this.canvas.width * 0.03));

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (this.state === "ready") {
        ctx.font = `${titlePx}px "Press Start 2P", monospace`;
        ctx.fillStyle = isDark ? "#34d399" : "#059669";
        ctx.fillText("PRESS START", cx, cy - titlePx);

        ctx.font = `600 ${subPx}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
        ctx.fillText(
          "Press Arrow Keys, WASD, Swipe, or Start",
          cx,
          cy + titlePx * 0.9,
        );
      } else if (this.state === "paused") {
        ctx.font = `${titlePx}px "Press Start 2P", monospace`;
        ctx.fillStyle = isDark ? "#60a5fa" : "#2563eb";
        ctx.fillText("PAUSED", cx, cy - titlePx * 0.8);

        ctx.font = `600 ${subPx}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
        ctx.fillText(
          "Press Space or Resume to continue",
          cx,
          cy + titlePx * 0.9,
        );
      } else if (this.state === "gameover") {
        ctx.font = `${titlePx}px "Press Start 2P", monospace`;
        ctx.fillStyle = isDark ? "#fb7185" : "#e11d48";
        ctx.fillText("GAME OVER", cx, cy - titlePx * 1.4);

        ctx.font = `${Math.floor(titlePx * 0.65)}px "Press Start 2P", monospace`;
        ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
        ctx.fillText(`SCORE: ${this.score.value}`, cx, cy + titlePx * 0.2);

        ctx.font = `600 ${subPx}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isDark ? "#94a3b8" : "#475569";
        ctx.fillText(
          "Press Space or Retry to play again",
          cx,
          cy + titlePx * 1.6,
        );
      }
    }
  }

  destroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}

// ----------------------------------------------
// 5. BOOTSTRAP, SETTINGS MODAL & SWIPE GESTURES
// ----------------------------------------------
window.addEventListener("load", () => {
  const audio = new RetroAudio();
  new ThemeManager();
  new ProfileManager();

  const game = new Game("gameCanvas", audio, "medium");

  // --- Settings Modal Controller ---
  const settingsModal = document.getElementById("settingsModal");
  const openSettingsBtn = document.getElementById("openSettingsBtn");
  const hudProfileBtn = document.getElementById("hudProfileBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const resumeFromSettingsBtn = document.getElementById(
    "resumeFromSettingsBtn",
  );
  const settingsRestartBtn = document.getElementById("settingsRestartBtn");

  function openSettings() {
    if (game.settingsOpen) return;
    game.settingsOpen = true;
    game.wasPlayingBeforeSettings = game.state === "playing";
    if (game.state === "playing") {
      game.pause();
    }
    game.updateScoreDisplay();
    settingsModal.classList.remove("hidden");
  }

  function closeSettings(resumeIfWasPlaying = true) {
    if (!game.settingsOpen) return;
    game.settingsOpen = false;
    settingsModal.classList.add("hidden");
    if (
      resumeIfWasPlaying &&
      game.wasPlayingBeforeSettings &&
      game.state === "paused"
    ) {
      game.resume();
    }
    game.wasPlayingBeforeSettings = false;
  }

  openSettingsBtn.addEventListener("click", openSettings);
  hudProfileBtn.addEventListener("click", openSettings);
  closeSettingsBtn.addEventListener("click", () => closeSettings(true));
  resumeFromSettingsBtn.addEventListener("click", () => closeSettings(true));

  // Clicking backdrop outside the settings card closes it
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) {
      closeSettings(true);
    }
  });

  settingsRestartBtn.addEventListener("click", () => {
    game.wasPlayingBeforeSettings = false;
    closeSettings(false);
    game.restart(true);
  });

  // --- Difficulty Pill Buttons inside Settings ---
  const diffButtons = document.querySelectorAll(".diff-option");
  function updateDifficultyButtons(selectedDiff) {
    diffButtons.forEach((btn) => {
      const isSelected = btn.getAttribute("data-diff") === selectedDiff;
      btn.className =
        "diff-option py-2.5 px-3 rounded-xl border text-xs font-bold transition-all " +
        (isSelected
          ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400");
    });
  }
  updateDifficultyButtons("medium");

  diffButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const diff = btn.getAttribute("data-diff");
      if (diff) {
        updateDifficultyButtons(diff);
        game.setDifficulty(diff);
        game.wasPlayingBeforeSettings = false;
      }
    });
  });

  // --- Sound & Grid Toggles inside Settings ---
  const soundToggle = document.getElementById("soundToggle");
  const soundIcon = document.getElementById("soundIcon");
  soundToggle.addEventListener("change", (e) => {
    audio.enabled = e.target.checked;
    soundIcon.className = audio.enabled
      ? "fas fa-volume-high text-emerald-500 w-4 text-center"
      : "fas fa-volume-xmark text-slate-400 w-4 text-center";
  });

  const gridToggle = document.getElementById("gridToggle");
  const crtOverlay = document.getElementById("crtOverlay");
  gridToggle.addEventListener("change", (e) => {
    game.showGrid = e.target.checked;
    crtOverlay.style.display = e.target.checked ? "block" : "none";
    game.draw();
  });

  // --- Reset High Score Button ---
  const resetHighScoreBtn = document.getElementById("resetHighScoreBtn");
  resetHighScoreBtn.addEventListener("click", () => {
    game.score.resetHighScore();
    game.updateScoreDisplay();
  });

  // --- Top HUD Pause / Play / Retry Button ---
  document.getElementById("pauseBtn").addEventListener("click", () => {
    if (game.state === "gameover") {
      game.restart(true);
    } else {
      game.togglePause();
    }
  });

  // --- Mobile D-Pad Controls ---
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dir = btn.getAttribute("data-dir");
      if (dir) game.handleDirectionInput(dir);
    });
  });

  // --- Touch Swipe Gestures on Game Arena ---
  let touchStartX = 0;
  let touchStartY = 0;
  const arenaWrapper = document.getElementById("arenaWrapper");

  arenaWrapper.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    },
    { passive: true },
  );

  arenaWrapper.addEventListener(
    "touchend",
    (e) => {
      if (game.settingsOpen || e.changedTouches.length === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (Math.max(absX, absY) < 24) return; // Ignore tiny taps
      if (absX > absY) {
        game.handleDirectionInput(dx > 0 ? "right" : "left");
      } else {
        game.handleDirectionInput(dy > 0 ? "down" : "up");
      }
    },
    { passive: true },
  );

  // --- Global Keyboard Controls ---
  window.addEventListener("keydown", (e) => {
    const key = e.key;

    // Escape toggles the Settings Overlay
    if (key === "Escape") {
      e.preventDefault();
      if (game.settingsOpen) {
        closeSettings(true);
      } else {
        openSettings();
      }
      return;
    }

    // Ignore gameplay keys while Settings modal is open or typing in an input
    if (game.settingsOpen) {
      if (
        key === "Enter" &&
        document.activeElement &&
        document.activeElement.tagName === "INPUT"
      ) {
        document.activeElement.blur();
      }
      return;
    }

    if (
      document.activeElement &&
      ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
    ) {
      return;
    }

    const preventKeys = [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      " ",
    ];
    if (preventKeys.includes(key)) {
      e.preventDefault();
    }

    if (key === " " || key === "p" || key === "P") {
      if (game.state === "gameover") {
        game.restart(true);
      } else {
        game.togglePause();
      }
      return;
    }

    if (key === "r" || key === "R") {
      game.restart(true);
      return;
    }

    const keyMap = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
      W: "up",
      S: "down",
      A: "left",
      D: "right",
    };

    if (keyMap[key]) {
      game.handleDirectionInput(keyMap[key]);
    }
  });

  // --- Responsive Viewport Resize & Theme Observer ---
  window.addEventListener("resize", () => {
    game.resizeCanvas();
  });

  const observer = new MutationObserver(() => {
    game.draw();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  window.addEventListener("beforeunload", () => {
    game.destroy();
    observer.disconnect();
  });
});
