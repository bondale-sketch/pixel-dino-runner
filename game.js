(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const scoreEl = document.getElementById("scoreEl");
  const hiScoreEl = document.getElementById("hiScoreEl");
  const statusPill = document.getElementById("statusPill");
  const powerLed = document.getElementById("powerLed");
  const themeBtn = document.getElementById("themeBtn");
  const themeLabel = document.getElementById("themeLabel");
  const soundBtn = document.getElementById("soundBtn");
  const soundLabel = document.getElementById("soundLabel");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseLabel = document.getElementById("pauseLabel");
  const jumpBtn = document.getElementById("jumpBtn");
  const duckBtn = document.getElementById("duckBtn");
  const screenWrap = document.getElementById("screenWrap");

  const W = 320;
  const H = 140;
  const GROUND_Y = 114;
  const STORAGE_KEY = "pixel_dino_analog_hi_v1";

  // ---------------------------------------------------------------------------
  // Analog Color Palettes (Day & Night per theme)
  // ---------------------------------------------------------------------------
  const THEMES = [
    {
      id: "sepia",
      label: "LCD",
      day: {
        bg: "#d2c59f",
        bgBand: "#c7b992",
        ghost: "#b8aa83",
        mid: "#7d7152",
        fg: "#2f291e",
        eye: "#d2c59f",
        accent: "#9f3d32",
      },
      night: {
        bg: "#2b251c",
        bgBand: "#342d23",
        ghost: "#433a2d",
        mid: "#7b6e56",
        fg: "#d9cca6",
        eye: "#2b251c",
        accent: "#d96a53",
      },
    },
    {
      id: "olive",
      label: "DMG",
      day: {
        bg: "#9bbc0f",
        bgBand: "#8bac0f",
        ghost: "#7a9c0d",
        mid: "#306230",
        fg: "#0f380f",
        eye: "#9bbc0f",
        accent: "#306230",
      },
      night: {
        bg: "#0f380f",
        bgBand: "#174617",
        ghost: "#245424",
        mid: "#6e9817",
        fg: "#9bbc0f",
        eye: "#0f380f",
        accent: "#8bac0f",
      },
    },
    {
      id: "amber",
      label: "CRT",
      day: {
        bg: "#241606",
        bgBand: "#2d1c09",
        ghost: "#472c0e",
        mid: "#9e6218",
        fg: "#ffb238",
        eye: "#241606",
        accent: "#ff6f38",
      },
      night: {
        bg: "#140b03",
        bgBand: "#1d1105",
        ghost: "#3a220b",
        mid: "#874f13",
        fg: "#ffd275",
        eye: "#140b03",
        accent: "#ff8847",
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Hand-crafted Pixel Sprites (1 char = 1 logical pixel)
  // '#' = foreground, 'E' = eye cutout, 'M' = mid shade, 'A' = accent
  // ---------------------------------------------------------------------------
  const SPRITES = {
    dinoStand: [
      "..........########..",
      ".........##########.",
      ".........##E#######.",
      ".........##########.",
      ".........##########.",
      ".........#####......",
      ".........########...",
      ".#......######......",
      ".#.....########.....",
      ".##...##########.##.",
      ".###.###########..#.",
      ".###############....",
      "..#############.....",
      "...###########......",
      "....#########.......",
      ".....###..##........",
      ".....##...##........",
      ".....##...##........",
      ".....###..###.......",
    ],
    dinoBlink: [
      "..........########..",
      ".........##########.",
      ".........##########.",
      ".........##########.",
      ".........##########.",
      ".........#####......",
      ".........########...",
      ".#......######......",
      ".#.....########.....",
      ".##...##########.##.",
      ".###.###########..#.",
      ".###############....",
      "..#############.....",
      "...###########......",
      "....#########.......",
      ".....###..##........",
      ".....##...##........",
      ".....##...##........",
      ".....###..###.......",
    ],
    dinoRun1: [
      "..........########..",
      ".........##########.",
      ".........##E#######.",
      ".........##########.",
      ".........##########.",
      ".........#####......",
      ".........########...",
      ".#......######......",
      ".#.....########.....",
      ".##...##########.##.",
      ".###.###########..#.",
      ".###############....",
      "..#############.....",
      "...###########......",
      "....#########.......",
      ".....###..##........",
      ".....##....###......",
      ".....##.............",
      ".....###............",
    ],
    dinoRun2: [
      "..........########..",
      ".........##########.",
      ".........##E#######.",
      ".........##########.",
      ".........##########.",
      ".........#####......",
      ".........########...",
      ".#......######......",
      ".#.....########.....",
      ".##...##########.##.",
      ".###.###########..#.",
      ".###############....",
      "..#############.....",
      "...###########......",
      "....#########.......",
      ".....###..##........",
      "......###.##........",
      "..........##........",
      "..........###.......",
    ],
    dinoDead: [
      "..........########..",
      ".........##########.",
      ".........#AE#######.",
      ".........#E########.",
      ".........##########.",
      ".........#####......",
      ".........########...",
      ".#......######......",
      ".#.....########.....",
      ".##...##########.##.",
      ".###.###########..#.",
      ".###############....",
      "..#############.....",
      "...###########......",
      "....#########.......",
      ".....###..##........",
      ".....##...##........",
      ".....##...##........",
      ".....###..###.......",
    ],
    dinoDuck1: [
      "....................########..",
      "...................##########.",
      ".#......#########..##E#######.",
      ".##...###########..##########.",
      ".################..##########.",
      "..###########################.",
      "...#####################......",
      "....#################.........",
      ".....######...###.............",
      "......##.......###............",
      "......###.....................",
    ],
    dinoDuck2: [
      "....................########..",
      "...................##########.",
      ".#......#########..##E#######.",
      ".##...###########..##########.",
      ".################..##########.",
      "..###########################.",
      "...#####################......",
      "....#################.........",
      ".....######...###.............",
      ".......###.....##.............",
      "...............###............",
    ],
    cactusSmall: [
      "....##....",
      "...####...",
      "...####...",
      ".#.####...",
      "##.####.#.",
      "##.####.##",
      "##.####.##",
      "#######.##",
      ".######.##",
      "...#######",
      "...######.",
      "...####...",
      "...####...",
      "...####...",
      "...####...",
      "...####...",
    ],
    cactusTall: [
      ".....###.....",
      "....#####....",
      "....#####....",
      ".##.#####....",
      "###.#####.##.",
      "###.#####.###",
      "###.#####.###",
      "###.#####.###",
      "#########.###",
      ".########.###",
      "....#########",
      "....########.",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
      "....#####....",
    ],
    cactusCluster: [
      "....##.......###........",
      "...####.....#####...##..",
      ".#.####.....#####..####.",
      "##.####.#.#.#####..####.",
      "##.####.###.#####.#.####",
      "#######.###.#####.##.###",
      ".######.#########.######",
      "...#####.########.#####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
      "...####.....#####..####.",
    ],
    ptero1: [
      "......##..........",
      ".....####.........",
      "....######........",
      "...########.......",
      "..###E######......",
      ".################.",
      "##################",
      "......##########..",
      "........######....",
      ".........####.....",
    ],
    ptero2: [
      "......##..........",
      "....#####.........",
      "..###E#####.......",
      ".################.",
      "##################",
      "......###########.",
      "......########....",
      ".....######.......",
      ".....####.........",
      "......##..........",
    ],
    cloud: [
      ".......MMMMMM...........",
      ".....MMMMMMMMMM.........",
      "....MMMMMMMMMMMMMM......",
      "..MMMMMMMMMMMMMMMMMM....",
      ".MMMMMMMMMMMMMMMMMMMMM..",
      "MMMMMMMMMMMMMMMMMMMMMMMM",
    ],
  };

  // Tiny 3x5 pixel bitmap font for canvas overlays (SCORE / GAME OVER / PRESS JUMP)
  const PIXEL_FONT = {
    A: ["010", "101", "111", "101", "101"],
    B: ["110", "101", "110", "101", "110"],
    C: ["011", "100", "100", "100", "011"],
    D: ["110", "101", "101", "101", "110"],
    E: ["111", "100", "110", "100", "111"],
    F: ["111", "100", "110", "100", "100"],
    G: ["011", "100", "101", "101", "011"],
    H: ["101", "101", "111", "101", "101"],
    I: ["111", "010", "010", "010", "111"],
    J: ["001", "001", "001", "101", "010"],
    K: ["101", "101", "110", "101", "101"],
    L: ["100", "100", "100", "100", "111"],
    M: ["101", "111", "111", "101", "101"],
    N: ["110", "101", "101", "101", "101"],
    O: ["010", "101", "101", "101", "010"],
    P: ["110", "101", "110", "100", "100"],
    R: ["110", "101", "110", "101", "101"],
    S: ["011", "100", "010", "001", "110"],
    T: ["111", "010", "010", "010", "010"],
    U: ["101", "101", "101", "101", "111"],
    V: ["101", "101", "101", "101", "010"],
    W: ["101", "101", "111", "111", "101"],
    X: ["101", "101", "010", "101", "101"],
    Y: ["101", "101", "010", "010", "010"],
    Z: ["111", "001", "010", "100", "111"],
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"],
    "2": ["110", "001", "010", "100", "111"],
    "3": ["110", "001", "110", "001", "110"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "110", "001", "110"],
    "6": ["011", "100", "111", "101", "111"],
    "7": ["111", "001", "010", "010", "010"],
    "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "110"],
    "!": ["1", "1", "1", "0", "1"],
    ".": ["0", "0", "0", "0", "1"],
    "-": ["00", "00", "11", "00", "00"],
    ":": ["0", "1", "0", "1", "0"],
    "/": ["001", "001", "010", "100", "100"],
    " ": ["00", "00", "00", "00", "00"],
  };

  // ---------------------------------------------------------------------------
  // Analog Piezo Buzzer Synthesizer (Web Audio API)
  // ---------------------------------------------------------------------------
  class PiezoAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freqStart, freqEnd, duration, type = "square", gainPeak = 0.05, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    jump() {
      this.tone(330, 680, 0.09, "square", 0.045);
    }

    milestone() {
      this.tone(660, 660, 0.07, "square", 0.04, 0);
      this.tone(990, 990, 0.12, "square", 0.045, 0.08);
    }

    crash() {
      this.tone(240, 70, 0.22, "sawtooth", 0.055, 0);
      this.tone(150, 55, 0.24, "square", 0.04, 0.06);
    }

    click() {
      this.tone(520, 420, 0.03, "triangle", 0.03);
    }
  }

  const sfx = new PiezoAudio();

  // ---------------------------------------------------------------------------
  // Game State
  // ---------------------------------------------------------------------------
  let themeIndex = 0;
  let hiScore = Number(localStorage.getItem(STORAGE_KEY) || 0) || 0;
  let state = "ready"; // "ready" | "playing" | "paused" | "gameover"
  let score = 0;
  let distance = 0;
  let speed = 3.1;
  let spawnTimer = 40;
  let milestoneFlash = 0;
  let milestoneDisplay = 0;
  let frameTick = 0;
  let shakeTicks = 0;
  let groundOffset = 0;
  let hillOffset = 0;
  let lastTime = 0;

  const keys = {
    jumpHeld: false,
    duckHeld: false,
    jumpBuffer: 0,
  };

  const dino = {
    x: 28,
    y: GROUND_Y - SPRITES.dinoStand.length,
    vy: 0,
    onGround: true,
    ducking: false,
    animTick: 0,
    blinkTimer: 90,
  };

  const obstacles = [];
  const particles = [];
  const clouds = [
    { x: 64, y: 26, speed: 0.28 },
    { x: 185, y: 18, speed: 0.21 },
    { x: 278, y: 34, speed: 0.32 },
  ];
  const stars = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 29 + 13) % W,
    y: 12 + ((i * 19) % 48),
    phase: i * 17,
  }));

  // Ground pebble profile (deterministic analog tape feel)
  const pebbles = Array.from({ length: 48 }, (_, i) => ({
    x: i * 11,
    w: (i % 3) + 1,
    dy: (i % 4) + 2,
  }));

  // ---------------------------------------------------------------------------
  // Drawing Helpers
  // ---------------------------------------------------------------------------
  function currentPalette() {
    const theme = THEMES[themeIndex];
    const cycle = Math.floor(score / 700) % 2 === 1;
    return cycle ? theme.night : theme.day;
  }

  function drawSprite(sprite, x, y, palette, ghostOffset = true) {
    const px = Math.round(x);
    const py = Math.round(y);
    for (let row = 0; row < sprite.length; row++) {
      const line = sprite[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === ".") continue;

        if (ghostOffset && ch !== "E") {
          ctx.fillStyle = palette.ghost;
          ctx.fillRect(px + col + 1, py + row + 1, 1, 1);
        }

        if (ch === "#") ctx.fillStyle = palette.fg;
        else if (ch === "E") ctx.fillStyle = palette.eye;
        else if (ch === "M") ctx.fillStyle = palette.mid;
        else if (ch === "A") ctx.fillStyle = palette.accent;
        ctx.fillRect(px + col, py + row, 1, 1);
      }
    }
  }

  function drawPixelText(text, x, y, color, scale = 1, align = "left") {
    const upper = String(text).toUpperCase();
    let totalW = 0;
    for (let i = 0; i < upper.length; i++) {
      const glyph = PIXEL_FONT[upper[i]] || PIXEL_FONT[" "];
      totalW += glyph[0].length * scale + (i < upper.length - 1 ? scale : 0);
    }

    let cursorX = Math.round(x);
    if (align === "center") cursorX = Math.round(x - totalW / 2);
    else if (align === "right") cursorX = Math.round(x - totalW);

    const startY = Math.round(y);
    ctx.fillStyle = color;

    for (let i = 0; i < upper.length; i++) {
      const glyph = PIXEL_FONT[upper[i]] || PIXEL_FONT[" "];
      const gw = glyph[0].length;
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < gw; c++) {
          if (glyph[r][c] === "1") {
            ctx.fillRect(cursorX + c * scale, startY + r * scale, scale, scale);
          }
        }
      }
      cursorX += (gw + 1) * scale;
    }
  }

  function emitDust(x, y, count = 4, spreadX = 0.8) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() * 6 - 3),
        y: y - Math.random() * 2,
        vx: -speed * 0.35 + (Math.random() - 0.5) * spreadX,
        vy: -Math.random() * 0.9 - 0.15,
        life: 12 + Math.floor(Math.random() * 10),
        size: Math.random() > 0.65 ? 2 : 1,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Game Lifecycle & Input
  // ---------------------------------------------------------------------------
  function syncHud() {
    const sStr = String(Math.floor(score)).padStart(5, "0");
    const hStr = String(Math.floor(hiScore)).padStart(5, "0");
    scoreEl.textContent = sStr;
    hiScoreEl.textContent = hStr;

    if (state === "ready") statusPill.textContent = "READY";
    else if (state === "playing") statusPill.textContent = "RUN";
    else if (state === "paused") statusPill.textContent = "PAUSED";
    else statusPill.textContent = "GAME OVER";

    powerLed.classList.toggle("paused", state === "paused");
    pauseLabel.textContent = state === "paused" ? "RESUME" : "PAUSE";
  }

  function resetRun() {
    obstacles.length = 0;
    particles.length = 0;
    score = 0;
    distance = 0;
    speed = 3.1;
    spawnTimer = 48;
    milestoneFlash = 0;
    milestoneDisplay = 0;
    shakeTicks = 0;
    dino.vy = 0;
    dino.onGround = true;
    dino.ducking = false;
    dino.y = GROUND_Y - SPRITES.dinoStand.length;
    state = "playing";
    syncHud();
  }

  function triggerJumpPress() {
    keys.jumpHeld = true;
    keys.jumpBuffer = 7;

    if (state === "ready" || state === "gameover") {
      resetRun();
      executeJump();
      return;
    }
    if (state === "paused") {
      togglePause();
      return;
    }
    if (state === "playing" && dino.onGround) {
      executeJump();
    }
  }

  function executeJump() {
    dino.vy = -5.75;
    dino.onGround = false;
    dino.ducking = false;
    keys.jumpBuffer = 0;
    emitDust(dino.x + 8, GROUND_Y, 6, 1.3);
    sfx.jump();
  }

  function triggerJumpRelease() {
    keys.jumpHeld = false;
    // Variable jump height for responsive analog feel
    if (dino.vy < -2.3) {
      dino.vy *= 0.55;
    }
  }

  function setDuck(active) {
    keys.duckHeld = active;
    duckBtn.classList.toggle("is-active", active);
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      sfx.click();
    } else if (state === "paused") {
      state = "playing";
      lastTime = performance.now();
      sfx.click();
    }
    syncHud();
  }

  function cycleTheme() {
    themeIndex = (themeIndex + 1) % THEMES.length;
    const theme = THEMES[themeIndex];
    document.body.dataset.theme = theme.id;
    themeLabel.textContent = theme.label;
    sfx.click();
  }

  function toggleSound() {
    sfx.enabled = !sfx.enabled;
    soundLabel.textContent = sfx.enabled ? "SFX ON" : "SFX OFF";
    soundBtn.setAttribute("aria-pressed", String(sfx.enabled));
    if (sfx.enabled) sfx.click();
  }

  // Keyboard Listeners
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (!e.repeat) {
        jumpBtn.classList.add("is-active");
        triggerJumpPress();
      }
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      e.preventDefault();
      setDuck(true);
    } else if (e.code === "KeyP" || e.code === "Escape") {
      e.preventDefault();
      if (!e.repeat) togglePause();
    } else if (e.code === "KeyM") {
      if (!e.repeat) toggleSound();
    } else if (e.code === "KeyT") {
      if (!e.repeat) cycleTheme();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      jumpBtn.classList.remove("is-active");
      triggerJumpRelease();
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      setDuck(false);
    }
  });

  // Pointer / Touch Listeners
  function bindHoldButton(el, onDown, onUp) {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.classList.add("is-active");
      onDown();
    });
    const end = (e) => {
      e.preventDefault();
      el.classList.remove("is-active");
      onUp();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("pointerleave", () => {
      if (el.classList.contains("is-active")) {
        el.classList.remove("is-active");
        onUp();
      }
    });
  }

  bindHoldButton(jumpBtn, triggerJumpPress, triggerJumpRelease);
  bindHoldButton(
    duckBtn,
    () => setDuck(true),
    () => setDuck(false)
  );

  screenWrap.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    triggerJumpPress();
  });
  screenWrap.addEventListener("pointerup", () => triggerJumpRelease());

  themeBtn.addEventListener("click", () => {
    cycleTheme();
    themeBtn.blur();
  });
  soundBtn.addEventListener("click", () => {
    toggleSound();
    soundBtn.blur();
  });
  pauseBtn.addEventListener("click", () => {
    togglePause();
    pauseBtn.blur();
  });

  // ---------------------------------------------------------------------------
  // Spawning & Collision
  // ---------------------------------------------------------------------------
  function spawnObstacle() {
    const allowPtero = score >= 220;
    const roll = Math.random();

    if (allowPtero && roll < 0.27) {
      // 3 distinct lanes: low (jump), mid (duck OR jump), high (run/duck under)
      const laneHeights = [GROUND_Y - 14, GROUND_Y - 23, GROUND_Y - 33];
      const y = laneHeights[Math.floor(Math.random() * laneHeights.length)];
      obstacles.push({
        kind: "ptero",
        x: W + 12,
        y,
        w: SPRITES.ptero1[0].length,
        h: SPRITES.ptero1.length,
        speedMul: 1.12,
      });
    } else {
      const variants = [SPRITES.cactusSmall, SPRITES.cactusTall];
      if (score >= 90) variants.push(SPRITES.cactusCluster);
      const sprite = variants[Math.floor(Math.random() * variants.length)];
      obstacles.push({
        kind: "cactus",
        sprite,
        x: W + 10,
        y: GROUND_Y - sprite.length,
        w: sprite[0].length,
        h: sprite.length,
        speedMul: 1,
      });
    }

    // Fair gap proportional to speed
    const minGap = 48 + speed * 8.5;
    const maxGap = minGap + 38;
    spawnTimer = minGap + Math.random() * (maxGap - minGap);
  }

  function currentDinoSprite() {
    if (state === "gameover") return SPRITES.dinoDead;
    if (state === "ready") {
      return dino.blinkTimer < 8 ? SPRITES.dinoBlink : SPRITES.dinoStand;
    }
    if (!dino.onGround) return SPRITES.dinoStand;
    if (dino.ducking) {
      return Math.floor(dino.animTick / 6) % 2 === 0 ? SPRITES.dinoDuck1 : SPRITES.dinoDuck2;
    }
    return Math.floor(dino.animTick / 6) % 2 === 0 ? SPRITES.dinoRun1 : SPRITES.dinoRun2;
  }

  function checkCollisions() {
    const sprite = currentDinoSprite();
    const dw = sprite[0].length;
    const dh = sprite.length;

    // Slightly inset hitbox for crisp, fair feel
    const dBox = dino.ducking
      ? { x: dino.x + 4, y: dino.y + 2, w: dw - 7, h: dh - 3 }
      : { x: dino.x + 5, y: dino.y + 3, w: dw - 10, h: dh - 5 };

    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      const padX = ob.kind === "ptero" ? 3 : 2;
      const padY = ob.kind === "ptero" ? 2 : 2;
      const oBox = {
        x: ob.x + padX,
        y: ob.y + padY,
        w: ob.w - padX * 2,
        h: ob.h - padY * 2,
      };

      if (
        dBox.x < oBox.x + oBox.w &&
        dBox.x + dBox.w > oBox.x &&
        dBox.y < oBox.y + oBox.h &&
        dBox.y + dBox.h > oBox.y
      ) {
        return true;
      }
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Update Step (normalized to 60fps steps)
  // ---------------------------------------------------------------------------
  function update(dtFrames) {
    frameTick += dtFrames;
    if (shakeTicks > 0) shakeTicks = Math.max(0, shakeTicks - dtFrames);

    if (state === "ready") {
      dino.blinkTimer -= dtFrames;
      if (dino.blinkTimer <= 0) dino.blinkTimer = 110 + Math.random() * 90;
      clouds.forEach((c) => {
        c.x -= c.speed * 0.5 * dtFrames;
        if (c.x < -30) c.x = W + 12;
      });
      return;
    }

    if (state !== "playing") return;

    // Speed ramp
    speed = Math.min(7.4, 3.1 + score * 0.0028);

    // Distance & Score
    const prevHundred = Math.floor(score / 100);
    distance += speed * dtFrames;
    score = distance * 0.14;
    const newHundred = Math.floor(score / 100);
    if (newHundred > prevHundred && newHundred > 0) {
      milestoneFlash = 38;
      milestoneDisplay = newHundred * 100;
      sfx.milestone();
    }
    if (milestoneFlash > 0) milestoneFlash = Math.max(0, milestoneFlash - dtFrames);

    if (score > hiScore) {
      hiScore = Math.floor(score);
    }

    // Parallax scrolling
    groundOffset = (groundOffset + speed * dtFrames) % 528;
    hillOffset = (hillOffset + speed * 0.16 * dtFrames) % W;
    clouds.forEach((c) => {
      c.x -= (c.speed + speed * 0.07) * dtFrames;
      if (c.x < -32) {
        c.x = W + 10 + Math.random() * 35;
        c.y = 14 + Math.floor(Math.random() * 32);
      }
    });

    // Dino physics
    if (keys.jumpBuffer > 0) keys.jumpBuffer = Math.max(0, keys.jumpBuffer - dtFrames);

    dino.ducking = dino.onGround && keys.duckHeld;
    const targetH = dino.ducking ? SPRITES.dinoDuck1.length : SPRITES.dinoStand.length;

    if (!dino.onGround) {
      const gravity = keys.duckHeld ? 0.62 : 0.31;
      dino.vy += gravity * dtFrames;
      dino.y += dino.vy * dtFrames;

      const floorY = GROUND_Y - SPRITES.dinoStand.length;
      if (dino.y >= floorY) {
        dino.y = floorY;
        dino.vy = 0;
        dino.onGround = true;
        emitDust(dino.x + 8, GROUND_Y, 4, 1.0);
        if (keys.jumpBuffer > 0) {
          executeJump();
        }
      }
    } else {
      dino.y = GROUND_Y - targetH;
      dino.animTick += dtFrames * (0.9 + speed * 0.1);
      if (Math.random() < 0.18 * dtFrames) {
        emitDust(dino.x + 6, GROUND_Y, 1, 0.4);
      }
    }

    // Obstacles
    spawnTimer -= speed * dtFrames;
    if (spawnTimer <= 0) {
      spawnObstacle();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * ob.speedMul * dtFrames;
      if (ob.x + ob.w < -12) {
        obstacles.splice(i, 1);
      }
    }

    // Dust particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dtFrames;
      p.y += p.vy * dtFrames;
      p.life -= dtFrames;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Collision check
    if (checkCollisions()) {
      state = "gameover";
      dino.ducking = false;
      if (dino.onGround) {
        dino.y = GROUND_Y - SPRITES.dinoDead.length;
      }
      shakeTicks = 12;
      hiScore = Math.max(hiScore, Math.floor(score));
      localStorage.setItem(STORAGE_KEY, String(hiScore));
      sfx.crash();
    }

    syncHud();
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  function render() {
    const pal = currentPalette();
    const isNight = Math.floor(score / 700) % 2 === 1;

    ctx.save();
    if (shakeTicks > 0) {
      const mag = shakeTicks > 6 ? 2 : 1;
      ctx.translate(
        Math.round((Math.random() - 0.5) * 2 * mag),
        Math.round((Math.random() - 0.5) * 2 * mag)
      );
    }

    // Sky background with subtle analog horizontal band
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = pal.bgBand;
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);

    // Night stars & pixel crescent moon
    if (isNight) {
      stars.forEach((s) => {
        const blink = Math.floor((frameTick + s.phase) / 24) % 3 !== 0;
        if (blink) {
          ctx.fillStyle = pal.mid;
          ctx.fillRect(s.x, s.y, 1, 1);
        }
      });
      ctx.fillStyle = pal.fg;
      ctx.fillRect(264, 16, 8, 10);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(267, 17, 6, 8);
    }

    // Distant low-contrast pixel mountains
    ctx.fillStyle = pal.ghost;
    for (let repeat = 0; repeat < 2; repeat++) {
      const base = Math.round(-hillOffset + repeat * W);
      const peaks = [
        [20, 14, 34],
        [75, 19, 44],
        [150, 12, 28],
        [220, 22, 52],
        [290, 15, 36],
      ];
      for (const [px, ph, pw] of peaks) {
        for (let row = 0; row < ph; row++) {
          const span = Math.round(((row + 1) / ph) * pw);
          ctx.fillRect(base + px - Math.floor(span / 2), GROUND_Y - ph + row, span, 1);
        }
      }
    }

    // Clouds
    clouds.forEach((c) => {
      drawSprite(SPRITES.cloud, c.x, c.y, pal, false);
    });

    // Ground horizon line & analog pebbles
    ctx.fillStyle = pal.fg;
    ctx.fillRect(0, GROUND_Y, W, 2);

    ctx.fillStyle = pal.mid;
    for (let i = 0; i < pebbles.length; i++) {
      const pb = pebbles[i];
      const px = Math.round(((pb.x - groundOffset) % 528 + 528) % 528) - 20;
      if (px >= -4 && px <= W + 4) {
        ctx.fillRect(px, GROUND_Y + pb.dy + 2, pb.w, 1);
      }
    }

    // Obstacles
    obstacles.forEach((ob) => {
      if (ob.kind === "ptero") {
        const flap = Math.floor(frameTick / 8) % 2 === 0 ? SPRITES.ptero1 : SPRITES.ptero2;
        drawSprite(flap, ob.x, ob.y, pal);
      } else {
        drawSprite(ob.sprite, ob.x, ob.y, pal);
      }
    });

    // Dust particles
    ctx.fillStyle = pal.mid;
    particles.forEach((p) => {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    });

    // Dino
    drawSprite(currentDinoSprite(), dino.x, dino.y, pal);

    // Canvas HUD Score (shows flashing milestone every 100 pts)
    const showScore =
      milestoneFlash > 0
        ? Math.floor(milestoneFlash / 5) % 2 === 0
          ? String(milestoneDisplay).padStart(5, "0")
          : ""
        : String(Math.floor(score)).padStart(5, "0");

    drawPixelText(`HI ${String(Math.floor(hiScore)).padStart(5, "0")}`, W - 50, 8, pal.mid, 1, "right");
    if (showScore) {
      drawPixelText(showScore, W - 8, 8, pal.fg, 1, "right");
    }

    // State Banners
    if (state === "ready") {
      drawPixelText("PIXEL DINO RUNNER", W / 2, 42, pal.fg, 2, "center");
      if (Math.floor(frameTick / 22) % 2 === 0) {
        drawPixelText("PRESS SPACE OR JUMP TO START", W / 2, 62, pal.mid, 1, "center");
      }
    } else if (state === "paused") {
      ctx.fillStyle = pal.bg;
      ctx.fillRect(W / 2 - 48, 44, 96, 28);
      ctx.strokeStyle = pal.fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 48, 44, 96, 28);
      drawPixelText("PAUSED", W / 2, 53, pal.fg, 2, "center");
    } else if (state === "gameover") {
      drawPixelText("GAME OVER", W / 2, 42, pal.accent, 2, "center");
      drawPixelText("PRESS JUMP TO RETRY", W / 2, 60, pal.fg, 1, "center");
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Main Loop
  // ---------------------------------------------------------------------------
  function loop(now) {
    if (!lastTime) lastTime = now;
    const elapsedMs = Math.min(50, Math.max(0, now - lastTime));
    lastTime = now;
    const dtFrames = elapsedMs / (1000 / 60);

    update(dtFrames);
    render();
    requestAnimationFrame(loop);
  }

  syncHud();
  requestAnimationFrame(loop);
})();
