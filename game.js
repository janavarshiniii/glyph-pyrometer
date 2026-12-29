(() => {
  'use strict';

  // Logical coordinate system (scales cleanly to any viewport)
  const WORLD_W = 1280;
  const WORLD_H = 720;

  // Glyph charge types (distinct shape + color for readability)
  const CHARGES = [
    { id: 0, name: 'Solar',    glyph: '◈', color: '#f5a623', dark: '#8f5500', glow: 'rgba(245, 166, 35, 0.55)' },
    { id: 1, name: 'Vellum',   glyph: '⬡', color: '#2dc4b6', dark: '#0c5c55', glow: 'rgba(45, 196, 182, 0.55)' },
    { id: 2, name: 'Cinnabar', glyph: '△', color: '#e05a3a', dark: '#6e1e0c', glow: 'rgba(224, 90, 58, 0.55)' }
  ];

  // Handcrafted Sandstone Monolith Courts
  const LEVELS = [
    {
      roman: 'I',
      name: 'Sunlit Forecourt',
      goalEtches: 4,
      windMax: 0,
      windPeriod: 0,
      playerStart: { x: 220, y: 580 },
      platforms: [
        { x: 0, y: 640, w: 1280, h: 80, kind: 'floor' },
        { x: 430, y: 465, w: 420, h: 24, kind: 'ledge' },
        { x: 180, y: 530, w: 180, h: 24, kind: 'ledge' },
        { x: 920, y: 530, w: 180, h: 24, kind: 'ledge' },
      ],
      pillars: [
        { x: 350, y: 460, w: 34, h: 180 },
        { x: 896, y: 460, w: 34, h: 180 }
      ],
      kilns: [
        {
          id: 0,
          x: 640, y: 360, w: 220, h: 105,
          targetMin: 35, targetMax: 70, heat: 48,
          targetCharge: 0, // Solar filament target for basic matching
          railY: 445, railX1: 550, railX2: 730,
          nodes: [1, 2] // two-node introductory pyrometer
        }
      ]
    },
    {
      roman: 'II',
      name: 'Twin Obelisk Court',
      goalEtches: 9,
      windMax: 310,
      windPeriod: 5.2,
      playerStart: { x: 640, y: 575 },
      platforms: [
        { x: 0, y: 640, w: 1280, h: 80, kind: 'floor' },
        { x: 60, y: 505, w: 360, h: 24, kind: 'ledge' },
        { x: 860, y: 505, w: 360, h: 24, kind: 'ledge' },
        { x: 440, y: 375, w: 400, h: 24, kind: 'ledge' },
        { x: 140, y: 270, w: 260, h: 24, kind: 'ledge' },
        { x: 880, y: 270, w: 260, h: 24, kind: 'ledge' },
      ],
      pillars: [
        { x: 435, y: 455, w: 36, h: 185 },
        { x: 809, y: 455, w: 36, h: 185 },
        { x: 622, y: 220, w: 36, h: 155 }
      ],
      kilns: [
        {
          id: 0,
          x: 240, y: 400, w: 195, h: 105,
          targetMin: 42, targetMax: 66, heat: 54,
          targetCharge: 0, // Solar
          railY: 485, railX1: 80, railX2: 400,
          nodes: [0, 2, 1, 0, 2]
        },
        {
          id: 1,
          x: 1040, y: 400, w: 195, h: 105,
          targetMin: 42, targetMax: 66, heat: 52,
          targetCharge: 1, // Vellum
          railY: 485, railX1: 880, railX2: 1200,
          nodes: [1, 0, 2, 1, 0]
        },
        {
          id: 2,
          x: 640, y: 270, w: 205, h: 105,
          targetMin: 40, targetMax: 65, heat: 58,
          targetCharge: 2, // Cinnabar
          railY: 355, railX1: 470, railX2: 810,
          nodes: [2, 1, 0, 2]
        }
      ]
    },
    {
      roman: 'III',
      name: 'High Kiln Sanctum',
      goalEtches: 10,
      windMax: 320,
      windPeriod: 4.8,
      strictUniqueRail: true, // identical charges must never share the same rail
      playerStart: { x: 120, y: 575 },
      platforms: [
        { x: 0, y: 640, w: 1280, h: 80, kind: 'floor' },
        { x: 80, y: 505, w: 300, h: 24, kind: 'ledge' },
        { x: 490, y: 490, w: 300, h: 24, kind: 'ledge' },
        { x: 900, y: 505, w: 300, h: 24, kind: 'ledge' },
        { x: 250, y: 360, w: 300, h: 24, kind: 'ledge' },
        { x: 730, y: 360, w: 300, h: 24, kind: 'ledge' },
        { x: 460, y: 230, w: 360, h: 24, kind: 'ledge' },
      ],
      pillars: [
        { x: 410, y: 455, w: 32, h: 185 },
        { x: 838, y: 455, w: 32, h: 185 },
        { x: 624, y: 310, w: 32, h: 180 }
      ],
      kilns: [
        {
          id: 0,
          x: 400, y: 255, w: 175, h: 105,
          targetMin: 42, targetMax: 66, heat: 55,
          targetCharge: 0,
          railY: 340, railX1: 275, railX2: 525,
          nodes: [0, 1, 2]
        },
        {
          id: 1,
          x: 880, y: 255, w: 175, h: 105,
          targetMin: 42, targetMax: 66, heat: 52,
          targetCharge: 1,
          railY: 340, railX1: 755, railX2: 1005,
          nodes: [1, 2, 0]
        },
        {
          id: 2,
          x: 640, y: 385, w: 190, h: 105,
          targetMin: 38, targetMax: 64, heat: 58,
          targetCharge: 2,
          railY: 470, railX1: 515, railX2: 765,
          nodes: [2, 0, 1]
        }
      ]
    }
  ];

  // --- Audio Engine (procedural Web Audio) ---
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    tone(freq, dur, type = 'sine', vol = 0.08, slideTo = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    }
    jump() { this.tone(240, 0.13, 'triangle', 0.06, 460); }
    land() { this.tone(110, 0.07, 'sine', 0.05, 65); }
    etch() {
      this.tone(520, 0.16, 'triangle', 0.08, 780);
      setTimeout(() => this.tone(780, 0.18, 'sine', 0.06, 1040), 55);
    }
    match() {
      this.tone(587, 0.14, 'triangle', 0.09, 784);
      setTimeout(() => this.tone(880, 0.22, 'sine', 0.08, 1175), 60);
    }
    mismatch() {
      this.tone(190, 0.18, 'sawtooth', 0.07, 145);
    }
    shift() { this.tone(320, 0.1, 'sine', 0.06, 260); }
    overload() {
      this.tone(160, 0.28, 'sawtooth', 0.09, 68);
      this.tone(220, 0.22, 'square', 0.04, 90);
    }
    win() {
      [440, 554, 659, 880].forEach((f, i) =>
        setTimeout(() => this.tone(f, 0.28, 'triangle', 0.08), i * 85)
      );
    }
    fail() {
      [260, 220, 175].forEach((f, i) =>
        setTimeout(() => this.tone(f, 0.32, 'sawtooth', 0.07, f * 0.8), i * 110)
      );
    }
  }

  // --- DOM refs ---
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud');
  const coreHint = document.getElementById('core-hint');
  const coreHintText = document.getElementById('core-hint-text');
  const controlsBar = document.getElementById('controls-bar');
  const touchControls = document.getElementById('touch-controls');

  const overlayTitle = document.getElementById('overlay-title');
  const overlayClear = document.getElementById('overlay-clear');
  const overlayFail = document.getElementById('overlay-fail');
  const overlayHowto = document.getElementById('overlay-howto');
  const overlayLevels = document.getElementById('overlay-levels');
  const overlaySettings = document.getElementById('overlay-settings');

  const hudLevel = document.getElementById('hud-level');
  const hudEtched = document.getElementById('hud-etched');
  const hudScore = document.getElementById('hud-score');
  const hudWindArrow = document.getElementById('hud-wind-arrow');
  const hudWindFill = document.getElementById('hud-wind-fill');
  const hudCores = document.getElementById('hud-cores');

  const btnStart = document.getElementById('btn-start');
  const btnStartL2 = document.getElementById('btn-start-l2');
  const btnStartL3 = document.getElementById('btn-start-l3');
  const btnNext = document.getElementById('btn-next');
  const btnRetry = document.getElementById('btn-retry');
  const btnHome = document.getElementById('btn-home');
  const btnLevels = document.getElementById('btn-levels');
  const btnHowto = document.getElementById('btn-howto');
  const btnSettings = document.getElementById('btn-settings');
  const btnMute = document.getElementById('btn-mute');
  const btnRestart = document.getElementById('btn-restart');

  const pickL1 = document.getElementById('pick-l1');
  const pickL2 = document.getElementById('pick-l2');
  const pickL3 = document.getElementById('pick-l3');

  let level2Unlocked = localStorage.getItem('glyph_pyrometer_l2_unlocked') === '1';
  let level3Unlocked = localStorage.getItem('glyph_pyrometer_l3_unlocked') === '1';

  function syncUnlockUI() {
    if (btnStartL2) {
      btnStartL2.disabled = !level2Unlocked;
      btnStartL2.textContent = level2Unlocked ? 'Stage II' : '🔒 Stage II';
    }
    if (btnStartL3) {
      btnStartL3.disabled = !level3Unlocked;
      btnStartL3.textContent = level3Unlocked ? 'Stage III' : '🔒 Stage III';
    }
    if (pickL2) {
      pickL2.disabled = !level2Unlocked;
      pickL2.querySelector('span').textContent = level2Unlocked
        ? 'Twin Obelisk Court · Rail Positioning'
        : '🔒 Twin Obelisk Court · Rail Positioning';
    }
    if (pickL3) {
      pickL3.disabled = !level3Unlocked;
      pickL3.querySelector('span').textContent = level3Unlocked
        ? 'High Kiln Sanctum · Multi-Node'
        : '🔒 High Kiln Sanctum · Multi-Node';
    }
  }
  syncUnlockUI();

  const sfx = new SoundEngine();

  // --- Game state ---
  let mode = 'title'; // 'title' | 'playing' | 'clear' | 'fail'
  let levelIdx = 0;
  let level = null;
  let score = 0;
  let etchedCount = 0;
  let cores = 3;
  let time = 0;
  let shake = 0;

  let wind = 0;          // current wind force (-windMax .. +windMax)
  let windTarget = 0;
  let windTimer = 0;

  let player = null;
  let kilns = [];
  let particles = [];
  let dust = [];
  let floatTexts = [];
  let arcs = [];

  // Input state
  const keys = {};
  const touch = { left: false, right: false, jump: false };

  function resizeCanvas() {
    canvas.width = WORLD_W;
    canvas.height = WORLD_H;
  }
  resizeCanvas();

  function spawnDustField() {
    dust = [];
    for (let i = 0; i < 65; i++) {
      dust.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * (WORLD_H - 80),
        r: 1 + Math.random() * 2.2,
        speed: 18 + Math.random() * 35,
        alpha: 0.18 + Math.random() * 0.35
      });
    }
  }

  function addParticles(x, y, color, count = 14, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9
      });
    }
  }

  function addFloatText(x, y, text, color = '#fff6e5') {
    floatTexts.push({ x, y, text, color, life: 1.05 });
  }

  function loadLevel(idx, keepScore = false) {
    levelIdx = idx;
    const def = LEVELS[levelIdx];
    level = def;
    if (!keepScore) score = 0;
    etchedCount = 0;
    cores = 3;
    time = 0;
    shake = 0;
    wind = 0;
    windTarget = 0;
    windTimer = 1.6;
    particles = [];
    floatTexts = [];
    arcs = [];
    spawnDustField();

    player = {
      x: def.playerStart.x,
      y: def.playerStart.y,
      w: 30,
      h: 46,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      coyote: 0,
      jumpBuf: 0,
      sheltered: false,
      invuln: 0
    };

      kilns = def.kilns.map(k => ({
      id: k.id,
      x: k.x,
      y: k.y,
      w: k.w,
      h: k.h,
      targetMin: k.targetMin,
      targetMax: k.targetMax,
      heat: k.heat,
      targetCharge: typeof k.targetCharge === 'number' ? k.targetCharge : null,
      railY: k.railY,
      railX1: k.railX1,
      railX2: k.railX2,
      nodes: k.nodes.map((charge, i) => ({
        charge,
        etched: false,
        pulse: 0,
        flash: 0,
        idx: i
      })),
      cracks: 0,
      overloadCd: 0,
      feedbackColor: null,
      feedbackTimer: 0
    }));

    // Check End Goal Portal collision once unlocked
    if (etchedCount >= level.goalEtches) {
      const g = getGoalPortal();
      if (
        player.x + player.w > g.x &&
        player.x < g.x + g.w &&
        player.y + player.h > g.y &&
        player.y < g.y + g.h
      ) {
        score += cores * 200;
        updateHUD();
        triggerClear();
        return;
      }
    }

    updateHUD();
  }

  function startGame() {
    sfx.ensure();
    loadLevel(0, false);
    mode = 'playing';
    overlayTitle.classList.add('hidden');
    overlayClear.classList.add('hidden');
    overlayFail.classList.add('hidden');
    hud.classList.remove('hidden');
    coreHint?.classList.remove('hidden');
    controlsBar.classList.remove('hidden');
    touchControls.classList.remove('hidden');
  }

  function nextCourt() {
    sfx.ensure();
    if (levelIdx + 1 < LEVELS.length) {
      loadLevel(levelIdx + 1, true);
      mode = 'playing';
      overlayClear.classList.add('hidden');
    } else {
      loadLevel(0, false);
      mode = 'playing';
      overlayClear.classList.add('hidden');
    }
  }

  function retryCourt() {
    sfx.ensure();
    loadLevel(levelIdx, false);
    mode = 'playing';
    overlayFail.classList.add('hidden');
  }

  function updateHUD() {
    hudLevel.textContent = `${level.roman} / III`;
    hudEtched.textContent = `${etchedCount} / ${level.goalEtches}`;
    hudScore.textContent = `${score}`;
    hudCores.textContent = '♥'.repeat(Math.max(0, cores)) + '♡'.repeat(Math.max(0, 3 - cores));

    const wRatio = level.windMax > 0 ? Math.min(1, Math.abs(wind) / level.windMax) : 0;
    hudWindFill.style.width = `${Math.round(wRatio * 100)}%`;
    if (level.windMax === 0) hudWindArrow.textContent = '0';
    else if (Math.abs(wind) < 18) hudWindArrow.textContent = '·';
    else hudWindArrow.textContent = wind > 0 ? '→' : '←';

    // Update top-right core match hint box
    if (coreHintText && kilns.length > 0) {
      if (etchedCount >= level.goalEtches) {
        coreHintText.textContent = 'EXIT GATE OPEN →';
        coreHintText.style.color = '#f5b942';
      } else {
        const near = findNearestNode();
        const activeKiln = near ? near.kiln : kilns[0];
        if (activeKiln.targetCharge !== null) {
          const tch = CHARGES[activeKiln.targetCharge];
          coreHintText.textContent = `Match ${tch.glyph} ${tch.name.toUpperCase()} (E)`;
          coreHintText.style.color = tch.color;
        } else {
          coreHintText.textContent = 'Balance kiln heat (E)';
          coreHintText.style.color = '#f6e7c8';
        }
      }
    }
  }

  function getGoalPortal() {
    return { x: WORLD_W - 95, y: 540, w: 66, h: 100 };
  }

  function maybeOpenGoal(pos) {
    if (etchedCount === level.goalEtches && mode === 'playing') {
      sfx.win();
      addParticles(getGoalPortal().x + 33, getGoalPortal().y + 50, '#f5b942', 26, 200);
      addFloatText(pos ? pos.x : WORLD_W / 2, pos ? pos.y - 42 : 300, 'GATE OPEN! →', '#f5b942');
    }
  }
  function getNodeWorldPos(kiln, i) {
    const n = kiln.nodes.length;
    const span = kiln.railX2 - kiln.railX1;
    const step = n > 1 ? span / (n - 1) : 0;
    return {
      x: kiln.railX1 + step * i,
      y: kiln.railY
    };
  }

  function findNearestNode() {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    let best = null;
    let bestDist = 78;
    for (const k of kilns) {
      for (let i = 0; i < k.nodes.length; i++) {
        const p = getNodeWorldPos(k, i);
        const d = Math.hypot(px - p.x, py - p.y);
        if (d < bestDist) {
          bestDist = d;
          best = { kiln: k, index: i, pos: p };
        }
      }
    }
    return best;
  }

  function checkAdjacencyOverload(kiln) {
    if (kiln.overloadCd > 0) return false;
    const strict = level && level.strictUniqueRail;
    for (let i = 0; i < kiln.nodes.length; i++) {
      for (let j = i + 1; j < (strict ? kiln.nodes.length : Math.min(i + 2, kiln.nodes.length)); j++) {
        if (kiln.nodes[i].charge === kiln.nodes[j].charge) {
          // Arc overload!
          const p1 = getNodeWorldPos(kiln, i);
          const p2 = getNodeWorldPos(kiln, j);
          arcs.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, life: 0.48 });
          kiln.overloadCd = 1.1;
          kiln.heat = Math.min(100, kiln.heat + 26);
          kiln.nodes[i].flash = 0.6;
          kiln.nodes[j].flash = 0.6;
          shake = 12;
          sfx.overload();
          addParticles((p1.x + p2.x) / 2, p1.y, '#ff4757', 22, 220);
          addFloatText((p1.x + p2.x) / 2, p1.y - 34, strict ? 'DUPLICATE ON RAIL!' : 'ARC OVERLOAD!', '#ff6b78');
          damageCore('Identical charges shared the same rail.');
          return true;
        }
      }
    }
    return false;
  }

  function damageCore(reason) {
    if (player.invuln > 0) return;
    cores -= 1;
    player.invuln = 0.9;
    shake = Math.max(shake, 14);
    updateHUD();
    if (cores <= 0) {
      triggerFail('CORE MELTED', reason);
    }
  }

  function triggerFail(title, desc) {
    mode = 'fail';
    sfx.fail();
    document.getElementById('fail-title').textContent = title;
    document.getElementById('fail-desc').textContent = desc;
    document.getElementById('fail-score').textContent = `${score}`;
    document.getElementById('fail-level').textContent = level.roman;
    overlayFail.classList.remove('hidden');
  }

  function triggerClear() {
    mode = 'clear';
    sfx.win();
    const isFinal = levelIdx + 1 >= LEVELS.length;
    if (levelIdx === 0) {
      level2Unlocked = true;
      localStorage.setItem('glyph_pyrometer_l2_unlocked', '1');
      syncUnlockUI();
    } else if (levelIdx === 1) {
      level3Unlocked = true;
      localStorage.setItem('glyph_pyrometer_l3_unlocked', '1');
      syncUnlockUI();
    }
    const nextStageRoman = levelIdx === 0 ? 'II' : 'III';
    document.getElementById('clear-title').textContent = isFinal ? 'SANCTUM MASTERED' : `STAGE ${nextStageRoman} UNLOCKED`;
    document.getElementById('clear-desc').textContent = isFinal
      ? 'All three monolith court stages etched, regulated, and preserved against the eroding desert winds.'
      : `All required rail arrangements in ${level.name} completed! Stage ${nextStageRoman} is now unlocked.`;
    document.getElementById('clear-score').textContent = `${score}`;
    document.getElementById('clear-cores').textContent = `${cores}`;
    btnNext.textContent = isFinal ? 'Play Again' : `Enter Stage ${nextStageRoman}`;
    overlayClear.classList.remove('hidden');
  }

  // Action: Etch / cycle a specific node (defaults to nearest node)
  function doEtch(targetHit = null) {
    if (mode !== 'playing') return;
    const hit = targetHit || findNearestNode();
    if (!hit) return;
    const { kiln, index, pos } = hit;
    const node = kiln.nodes[index];

    // Pick next charge
    const nextCharge = (node.charge + 1) % CHARGES.length;
    node.charge = nextCharge;
    node.pulse = 1;

    // Check if this causes two identical charges to touch on the same rail
    const overloaded = checkAdjacencyOverload(kiln);
    if (!overloaded) {
      // If this kiln specifies a target filament color (Level 1), check match!
      if (kiln.targetCharge !== null) {
        if (nextCharge === kiln.targetCharge) {
          const mid = (kiln.targetMin + kiln.targetMax) / 2;
          kiln.heat += (mid - kiln.heat) * 0.55;
          kiln.heat = Math.max(10, Math.min(95, kiln.heat));
          kiln.feedbackColor = '#2dc4b6';
          kiln.feedbackTimer = 0.65;

          etchedCount += 1;
          score += 50;
          sfx.match();
          addParticles(pos.x, pos.y, CHARGES[nextCharge].color, 22, 190);
          addFloatText(pos.x, pos.y - 32, 'MATCHED! +50', '#2dc4b6');

          // Cycle to a new target filament color for the next match
          kiln.targetCharge = (kiln.targetCharge + 1) % CHARGES.length;

          if (etchedCount >= level.goalEtches) {
            maybeOpenGoal(pos);
          }
        } else {
          // Incorrect filament color feedback
          kiln.heat = Math.min(98, kiln.heat + 7);
          kiln.feedbackColor = '#ff4757';
          kiln.feedbackTimer = 0.5;
          node.flash = 0.5;
          sfx.mismatch();
          addParticles(pos.x, pos.y, '#ff4757', 10, 120);
          addFloatText(pos.x, pos.y - 30, `NEED ${CHARGES[kiln.targetCharge].name.toUpperCase()}`, '#ff6b78');
        }
        updateHUD();
        return;
      }

      // Safe etching regulates the kiln heat toward target midpoint & awards score
      const mid = (kiln.targetMin + kiln.targetMax) / 2;
      const diff = mid - kiln.heat;
      kiln.heat += diff * 0.48;
      // Add slight thermal energy based on charge
      if (nextCharge === 0) kiln.heat += 3;
      if (nextCharge === 1) kiln.heat -= 3;
      kiln.heat = Math.max(10, Math.min(98, kiln.heat));

      etchedCount += 1;
      const inBand = kiln.heat >= kiln.targetMin && kiln.heat <= kiln.targetMax;
      const pts = inBand ? 50 : 30;
      score += pts;
      sfx.etch();
      addParticles(pos.x, pos.y, CHARGES[nextCharge].color, 18, 170);
      addFloatText(pos.x, pos.y - 30, inBand ? `ETCHED +${pts}` : `TUNED +${pts}`, CHARGES[nextCharge].color);

      if (etchedCount >= level.goalEtches) {
        score += cores * 200;
        updateHUD();
        triggerClear();
        return;
      }
    }
    // Check End Goal Portal collision once unlocked
    if (etchedCount >= level.goalEtches) {
      const g = getGoalPortal();
      if (
        player.x + player.w > g.x &&
        player.x < g.x + g.w &&
        player.y + player.h > g.y &&
        player.y < g.y + g.h
      ) {
        score += cores * 200;
        updateHUD();
        triggerClear();
        return;
      }
    }

    updateHUD();
  }

  // Action: Move node between different rails (on multi-rail stages) or shift along rail
  function doShift() {
    if (mode !== 'playing') return;
    const hit = findNearestNode();
    if (!hit) return;
    const { kiln, index, pos } = hit;

    if (kilns.length > 1) {
      const targetKiln = kilns[(kiln.id + 1) % kilns.length];
      const srcNode = kiln.nodes[index];
      const dstIdx = Math.min(index, targetKiln.nodes.length - 1);
      const dstNode = targetKiln.nodes[dstIdx];

      // Swap node charges across rails
      const tmp = srcNode.charge;
      srcNode.charge = dstNode.charge;
      dstNode.charge = tmp;
      srcNode.pulse = 0.9;
      dstNode.pulse = 0.9;
      sfx.shift();

      const dstPos = getNodeWorldPos(targetKiln, dstIdx);
      addParticles(pos.x, pos.y, '#e0b97e', 10, 120);
      addParticles(dstPos.x, dstPos.y, CHARGES[dstNode.charge].color, 12, 130);
      addFloatText(pos.x, pos.y - 28, 'MOVED RAIL →', '#f6e7c8');

      // Incorrect positioning disrupts kiln regulation
      const ov1 = checkAdjacencyOverload(kiln);
      const ov2 = checkAdjacencyOverload(targetKiln);
      if (!ov1 && !ov2 && targetKiln.targetCharge !== null && dstNode.charge === targetKiln.targetCharge) {
        const mid = (targetKiln.targetMin + targetKiln.targetMax) / 2;
        targetKiln.heat += (mid - targetKiln.heat) * 0.45;
        targetKiln.feedbackColor = '#2dc4b6';
        targetKiln.feedbackTimer = 0.5;
        etchedCount += 1;
        score += 50;
        sfx.match();
        addFloatText(dstPos.x, dstPos.y - 30, 'RAIL MATCH +50', '#2dc4b6');
        targetKiln.targetCharge = (targetKiln.targetCharge + 1) % CHARGES.length;
        if (etchedCount >= level.goalEtches) {
          score += cores * 200;
          updateHUD();
          triggerClear();
          return;
        }
      }
      updateHUD();
      return;
    }

    const last = kiln.nodes.pop();
    kiln.nodes.unshift(last);
    kiln.nodes.forEach(n => { n.pulse = 0.7; });
    sfx.shift();
    const mid = (kiln.targetMin + kiln.targetMax) / 2;
    kiln.heat += (mid - kiln.heat) * 0.35;
    addParticles(pos.x, pos.y, '#e0b97e', 12, 110);
    addFloatText(pos.x, pos.y - 28, 'RAIL SHIFTED', '#f6e7c8');
    checkAdjacencyOverload(kiln);
    // Check End Goal Portal collision once unlocked
    if (etchedCount >= level.goalEtches) {
      const g = getGoalPortal();
      if (
        player.x + player.w > g.x &&
        player.x < g.x + g.w &&
        player.y + player.h > g.y &&
        player.y < g.y + g.h
      ) {
        score += cores * 200;
        updateHUD();
        triggerClear();
        return;
      }
    }

    updateHUD();
  }

  // One-button action: jump + etch nearest node if in range
  function oneButtonAction() {
    if (mode !== 'playing' || !player) return;
    player.jumpBuf = 0.14;
    if (findNearestNode()) {
      doEtch();
    }
  }

  function getNodeAtPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const wx = ((clientX - rect.left) / rect.width) * WORLD_W;
    const wy = ((clientY - rect.top) / rect.height) * WORLD_H;
    for (const k of kilns) {
      for (let i = 0; i < k.nodes.length; i++) {
        const p = getNodeWorldPos(k, i);
        if (Math.hypot(wx - p.x, wy - p.y) <= 32) {
          return { kiln: k, index: i, pos: p };
        }
      }
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    const clickedNode = getNodeAtPointer(e.clientX, e.clientY);
    if (clickedNode) {
      e.preventDefault();
      doEtch(clickedNode);
    }
  });

  // --- Input Handling ---
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    const wasDown = !!keys[e.code];
    keys[e.code] = true;

    if (e.code === 'KeyM') {
      sfx.muted = !sfx.muted;
      btnMute.textContent = sfx.muted ? '🔇' : '🔊';
    }
    if (e.code === 'KeyR' && mode === 'playing') {
      loadLevel(levelIdx, false);
    }
    if (mode === 'playing' && !wasDown) {
      if (e.code === 'Space') {
        oneButtonAction();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        player.jumpBuf = 0.14;
      }
      if (e.code === 'KeyE' || e.code === 'KeyJ') doEtch();
      if (e.code === 'KeyQ' || e.code === 'KeyK') doShift();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    // Variable jump height cut
    if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && player && player.vy < -220) {
      player.vy *= 0.55;
    }
  });

  // Buttons
  btnStart.addEventListener('click', startGame);
  btnStartL2?.addEventListener('click', () => {
    if (!level2Unlocked) return;
    sfx.ensure();
    loadLevel(1, false);
    mode = 'playing';
    overlayTitle.classList.add('hidden');
    overlayClear.classList.add('hidden');
    overlayFail.classList.add('hidden');
    hud.classList.remove('hidden');
    coreHint?.classList.remove('hidden');
    controlsBar.classList.remove('hidden');
    touchControls.classList.remove('hidden');
  });
  btnStartL3?.addEventListener('click', () => {
    if (!level3Unlocked) return;
    sfx.ensure();
    loadLevel(2, false);
    mode = 'playing';
    overlayTitle.classList.add('hidden');
    overlayClear.classList.add('hidden');
    overlayFail.classList.add('hidden');
    hud.classList.remove('hidden');
    coreHint?.classList.remove('hidden');
    controlsBar.classList.remove('hidden');
    touchControls.classList.remove('hidden');
  });
  btnNext.addEventListener('click', nextCourt);
  btnRetry.addEventListener('click', retryCourt);
  btnRestart.addEventListener('click', () => {
    if (mode === 'playing' || mode === 'fail') loadLevel(levelIdx, false);
  });
  btnMute.addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    btnMute.textContent = sfx.muted ? '🔇' : '🔊';
    const stateEl = document.getElementById('settings-audio-state');
    if (stateEl) stateEl.textContent = sfx.muted ? 'Muted' : 'On';
  });

  function closeModals() {
    overlayHowto?.classList.add('hidden');
    overlayLevels?.classList.add('hidden');
    overlaySettings?.classList.add('hidden');
  }

  function goHome() {
    closeModals();
    mode = 'title';
    overlayClear.classList.add('hidden');
    overlayFail.classList.add('hidden');
    overlayTitle.classList.remove('hidden');
    hud.classList.add('hidden');
    coreHint?.classList.add('hidden');
    controlsBar.classList.add('hidden');
    touchControls.classList.add('hidden');
  }

  function launchStage(idx) {
    sfx.ensure();
    closeModals();
    loadLevel(idx, false);
    mode = 'playing';
    overlayTitle.classList.add('hidden');
    overlayClear.classList.add('hidden');
    overlayFail.classList.add('hidden');
    hud.classList.remove('hidden');
    coreHint?.classList.remove('hidden');
    controlsBar.classList.remove('hidden');
    touchControls.classList.remove('hidden');
  }

  btnHome?.addEventListener('click', goHome);
  btnHowto?.addEventListener('click', () => { closeModals(); overlayHowto?.classList.remove('hidden'); });
  document.getElementById('btn-title-howto')?.addEventListener('click', () => { closeModals(); overlayHowto?.classList.remove('hidden'); });
  document.getElementById('btn-close-howto')?.addEventListener('click', closeModals);

  btnLevels?.addEventListener('click', () => { closeModals(); syncUnlockUI(); overlayLevels?.classList.remove('hidden'); });
  document.getElementById('btn-title-levels')?.addEventListener('click', () => { closeModals(); syncUnlockUI(); overlayLevels?.classList.remove('hidden'); });
  document.getElementById('btn-close-levels')?.addEventListener('click', closeModals);
  pickL1?.addEventListener('click', () => launchStage(0));
  pickL2?.addEventListener('click', () => { if (level2Unlocked) launchStage(1); });
  pickL3?.addEventListener('click', () => { if (level3Unlocked) launchStage(2); });

  btnSettings?.addEventListener('click', () => { closeModals(); overlaySettings?.classList.remove('hidden'); });
  document.getElementById('btn-title-settings')?.addEventListener('click', () => { closeModals(); overlaySettings?.classList.remove('hidden'); });
  document.getElementById('btn-close-settings')?.addEventListener('click', closeModals);
  document.getElementById('btn-settings-audio')?.addEventListener('click', () => btnMute.click());
  document.getElementById('btn-settings-reset')?.addEventListener('click', () => {
    level2Unlocked = false;
    level3Unlocked = false;
    localStorage.removeItem('glyph_pyrometer_l2_unlocked');
    localStorage.removeItem('glyph_pyrometer_l3_unlocked');
    syncUnlockUI();
    closeModals();
    goHome();
  });

  // Touch buttons
  const bindHold = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); touch[key] = true; });
    el.addEventListener('pointerup', () => { touch[key] = false; });
    el.addEventListener('pointercancel', () => { touch[key] = false; });
  };
  bindHold('t-left', 'left');
  bindHold('t-right', 'right');
  document.getElementById('t-jump')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (player && mode === 'playing') player.jumpBuf = 0.14;
  });
  document.getElementById('t-etch')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    doEtch();
  });
  document.getElementById('t-shift')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    doShift();
  });

  // --- Update Loop ---
  let lastTs = 0;
  function step(ts) {
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, rawDt || 0.016));

    update(dt);
    render();
    requestAnimationFrame(step);
  }

  function update(dt) {
    time += dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 28);

    // Update dust particles regardless of mode for living desert backdrop
    const dustWind = mode === 'playing' ? wind : 48;
    for (const d of dust) {
      d.x += (d.speed + dustWind * 1.45) * dt;
      d.y += Math.sin(time * 1.8 + d.x * 0.01) * 8 * dt;
      if (d.x > WORLD_W + 10) d.x = -10;
      if (d.x < -10) d.x = WORLD_W + 10;
    }

    if (mode !== 'playing') return;

    // --- Eroding Desert Wind Cycle ---
    if (level.windMax > 0) {
      windTimer -= dt;
      if (windTimer <= 0) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        const strength = 0.45 + Math.random() * 0.55;
        windTarget = dir * level.windMax * strength;
        windTimer = level.windPeriod * (0.65 + Math.random() * 0.45);
      }
      wind += (windTarget - wind) * dt * 1.15;
    } else {
      wind = 0;
      windTarget = 0;
    }

    // --- Player Physics ---
    if (player.invuln > 0) player.invuln -= dt;

    // Check shelter behind sandstone monolith pillars
    player.sheltered = false;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    for (const pil of level.pillars) {
      if (py > pil.y && py < pil.y + pil.h) {
        if (wind > 20 && px > pil.x + pil.w && px < pil.x + pil.w + 95) player.sheltered = true;
        if (wind < -20 && px < pil.x && px > pil.x - 95) player.sheltered = true;
      }
    }

    const moveLeft = keys['KeyA'] || keys['ArrowLeft'] || touch.left;
    const moveRight = keys['KeyD'] || keys['ArrowRight'] || touch.right;
    const moveInput = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    if (moveInput !== 0) player.facing = moveInput;

    const maxSpeed = 320;
    const accel = player.grounded ? 2100 : 1400;
    const drag = player.grounded ? 1500 : 450;

    if (moveInput !== 0) {
      player.vx += moveInput * accel * dt;
    } else {
      if (Math.abs(player.vx) <= drag * dt) player.vx = 0;
      else player.vx -= Math.sign(player.vx) * drag * dt;
    }

    // Apply wind push if unsheltered
    const windEffect = player.sheltered ? 0 : wind * 0.55;
    player.vx += windEffect * dt;
    player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, player.vx));

    // Coyote time & jump buffer
    if (player.grounded) player.coyote = 0.12;
    else player.coyote = Math.max(0, player.coyote - dt);
    if (player.jumpBuf > 0) player.jumpBuf -= dt;

    if (player.jumpBuf > 0 && player.coyote > 0) {
      player.vy = -610;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuf = 0;
      sfx.jump();
      addParticles(player.x + player.w / 2, player.y + player.h, '#e0b97e', 6, 80);
    }

    // Gravity
    player.vy += 1480 * dt;
    player.vy = Math.min(900, player.vy);

    // Move X & clamp bounds
    player.x += player.vx * dt;
    if (player.x < 10) { player.x = 10; player.vx = 0; }
    if (player.x + player.w > WORLD_W - 10) { player.x = WORLD_W - 10 - player.w; player.vx = 0; }

    // Move Y & platform collisions (one-way ledges except floor)
    const prevBottom = player.y + player.h;
    const wasGrounded = player.grounded;
    player.y += player.vy * dt;
    player.grounded = false;

    for (const pl of level.platforms) {
      const overlapsX = player.x + player.w > pl.x + 2 && player.x < pl.x + pl.w - 2;
      if (!overlapsX) continue;
      if (player.vy >= 0 && prevBottom <= pl.y + 12 && player.y + player.h >= pl.y) {
        player.y = pl.y - player.h;
        player.vy = 0;
        player.grounded = true;
        if (!wasGrounded) sfx.land();
      }
    }

    // --- Kiln Zones Thermal Simulation ---
    for (const k of kilns) {
      if (k.overloadCd > 0) k.overloadCd -= dt;
      if (k.feedbackTimer > 0) k.feedbackTimer = Math.max(0, k.feedbackTimer - dt);
      // Wind fans kiln heat upward slightly when blowing strongly
      const fanHeat = Math.abs(wind) > 100 ? (Math.abs(wind) - 100) * 0.032 : 0;
      k.heat += (1.85 + fanHeat) * dt;
      k.heat = Math.max(0, Math.min(100, k.heat));

      if (k.heat >= 96) {
        k.heat = 62;
        k.cracks += 1;
        addParticles(k.x, k.y + 42, '#ff4757', 24, 210);
        addFloatText(k.x, k.y - 14, 'CORE CRACKED!', '#ff6b78');
        sfx.overload();
        damageCore('A kiln zone overheated and melted its fragile core.');
      }

      for (const n of k.nodes) {
        if (n.pulse > 0) n.pulse = Math.max(0, n.pulse - dt * 2.5);
        if (n.flash > 0) n.flash = Math.max(0, n.flash - dt * 2);
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Float texts
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y -= 42 * dt;
      f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    // Electric arcs
    for (let i = arcs.length - 1; i >= 0; i--) {
      arcs[i].life -= dt;
      if (arcs[i].life <= 0) arcs.splice(i, 1);
    }

    // Check End Goal Portal collision once unlocked
    if (etchedCount >= level.goalEtches) {
      const g = getGoalPortal();
      if (
        player.x + player.w > g.x &&
        player.x < g.x + g.w &&
        player.y + player.h > g.y &&
        player.y < g.y + g.h
      ) {
        score += cores * 200;
        updateHUD();
        triggerClear();
        return;
      }
    }

    updateHUD();
  }

  // --- Rendering ---
  function render() {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    drawBackdrop();
    if (level) {
      drawPillars();
      drawPlatforms();
      drawGoalPortal();
      drawKilns();
      drawArcs();
      drawPlayer();
    }
    drawDust();
    drawParticles();
    drawFloatTexts();

    ctx.restore();
  }

  function drawBackdrop() {
    // Twilight Starlight sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    sky.addColorStop(0, '#090d20');
    sky.addColorStop(0.38, '#172247');
    sky.addColorStop(0.75, '#2f345d');
    sky.addColorStop(1, '#5d4758');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Twinkling stars
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 43) % WORLD_W);
      const sy = ((i * 89 + 19) % 340);
      const twinkle = 0.35 + 0.55 * Math.sin(time * 2.2 + i);
      ctx.fillStyle = `rgba(255, 246, 220, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0) ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent moonlight glow
    const moonGrad = ctx.createRadialGradient(640, 150, 16, 640, 150, 190);
    moonGrad.addColorStop(0, 'rgba(255, 244, 214, 0.9)');
    moonGrad.addColorStop(0.32, 'rgba(180, 200, 255, 0.32)');
    moonGrad.addColorStop(1, 'rgba(120, 150, 240, 0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(640, 150, 190, 0, Math.PI * 2);
    ctx.fill();

    // Distant twilight monolith silhouettes
    ctx.fillStyle = 'rgba(14, 18, 38, 0.62)';
    ctx.fillRect(90, 210, 95, 430);
    ctx.beginPath(); ctx.moveTo(90, 210); ctx.lineTo(137.5, 155); ctx.lineTo(185, 210); ctx.fill();

    ctx.fillRect(1080, 190, 110, 450);
    ctx.beginPath(); ctx.moveTo(1080, 190); ctx.lineTo(1135, 130); ctx.lineTo(1190, 190); ctx.fill();

    // Glowing hanging sandstone lanterns
    [137, 1135, 310, 970].forEach((lx, i) => {
      const ly = i < 2 ? 255 : 190 + (i % 2) * 35;
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 42);
      lg.addColorStop(0, 'rgba(255, 206, 110, 0.95)');
      lg.addColorStop(0.35, 'rgba(245, 166, 35, 0.38)');
      lg.addColorStop(1, 'rgba(245, 166, 35, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 42, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant dune band
    ctx.fillStyle = 'rgba(26, 22, 42, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(320, 480, 640, 545);
    ctx.quadraticCurveTo(960, 610, 1280, 515);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.fill();
  }

  function drawPillars() {
    for (const p of level.pillars) {
      const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y);
      grad.addColorStop(0, '#6e4527');
      grad.addColorStop(0.5, '#966037');
      grad.addColorStop(1, '#4f301a');
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = 'rgba(246, 231, 200, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      // Etched obelisk notch lines
      ctx.strokeStyle = 'rgba(31, 23, 18, 0.4)';
      for (let y = p.y + 24; y < p.y + p.h - 14; y += 32) {
        ctx.beginPath();
        ctx.moveTo(p.x + 6, y);
        ctx.lineTo(p.x + p.w - 6, y);
        ctx.stroke();
      }
    }
  }

  function drawPlatforms() {
    for (const pl of level.platforms) {
      const grad = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
      if (pl.kind === 'floor') {
        grad.addColorStop(0, '#c88d50');
        grad.addColorStop(0.18, '#8a552f');
        grad.addColorStop(1, '#4a2c19');
      } else {
        grad.addColorStop(0, '#dfb074');
        grad.addColorStop(0.35, '#a46b3b');
        grad.addColorStop(1, '#5d391f');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

      // Highlight top lip
      ctx.fillStyle = 'rgba(255, 240, 205, 0.35)';
      ctx.fillRect(pl.x, pl.y, pl.w, 3);
      ctx.strokeStyle = 'rgba(42, 24, 13, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
    }
  }

  function drawGoalPortal() {
    const g = getGoalPortal();
    const open = etchedCount >= level.goalEtches;
    const cx = g.x + g.w / 2;
    const cy = g.y + g.h / 2;

    if (open) {
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 68 + Math.sin(time * 5) * 6);
      glow.addColorStop(0, 'rgba(255, 240, 175, 0.95)');
      glow.addColorStop(0.5, 'rgba(245, 166, 35, 0.48)');
      glow.addColorStop(1, 'rgba(245, 166, 35, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.fill();
    }

    // Archway
    ctx.fillStyle = open ? '#2a1d10' : '#181424';
    ctx.beginPath();
    ctx.roundRect(g.x, g.y, g.w, g.h, [33, 33, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = open ? '#f5b942' : 'rgba(224, 185, 126, 0.4)';
    ctx.lineWidth = open ? 4 : 2;
    ctx.stroke();

    // Inner portal core
    ctx.fillStyle = open ? 'rgba(245, 185, 66, 0.78)' : 'rgba(45, 52, 92, 0.55)';
    ctx.beginPath();
    ctx.roundRect(g.x + 10, g.y + 14, g.w - 20, g.h - 16, [22, 22, 2, 2]);
    ctx.fill();

    // Label above portal
    ctx.fillStyle = open ? '#f5b942' : 'rgba(246, 231, 200, 0.72)';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? 'EXIT GATE →' : `${Math.max(0, level.goalEtches - etchedCount)} LEFT`, cx, g.y - 12);
  }

  function drawKilns() {
    const nearest = findNearestNode();

    for (const k of kilns) {
      const danger = k.heat > k.targetMax;
      const ideal = k.heat >= k.targetMin && k.heat <= k.targetMax;

      // Kiln arch body
      ctx.fillStyle = '#3d2517';
      ctx.beginPath();
      ctx.roundRect(k.x - k.w / 2, k.y, k.w, k.h, [28, 28, 4, 4]);
      ctx.fill();
      const archStroke = k.feedbackTimer > 0 && k.feedbackColor
        ? k.feedbackColor
        : (danger ? '#ff4757' : ideal ? '#f5a623' : '#b88346');
      ctx.strokeStyle = archStroke;
      ctx.lineWidth = (danger || k.feedbackTimer > 0) ? 4 : 2;
      ctx.stroke();

      // Target filament badge above kiln arch (Level 1 basic filament matching)
      if (k.targetCharge !== null) {
        const tch = CHARGES[k.targetCharge];
        ctx.fillStyle = '#241710';
        ctx.beginPath();
        ctx.roundRect(k.x - 56, k.y - 28, 112, 24, 12);
        ctx.fill();
        ctx.strokeStyle = tch.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = tch.color;
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`MATCH ${tch.glyph} ${tch.name.toUpperCase()}`, k.x, k.y - 16);
      }

      // Fragile glowing core orb
      const cx = k.x;
      const cy = k.y + 44;
      const glowR = 26 + Math.sin(time * 4 + k.id) * 3;
      const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowR);
      if (danger) {
        coreGrad.addColorStop(0, '#fff4f4');
        coreGrad.addColorStop(0.5, '#ff5252');
        coreGrad.addColorStop(1, 'rgba(255, 50, 50, 0)');
      } else {
        coreGrad.addColorStop(0, '#fff9eb');
        coreGrad.addColorStop(0.45, ideal ? '#f5b942' : '#7fd8ce');
        coreGrad.addColorStop(1, 'rgba(245, 185, 66, 0)');
      }
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Alabaster core diamond
      ctx.fillStyle = danger ? '#ffb8b8' : '#fff6e5';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13);
      ctx.lineTo(cx + 11, cy);
      ctx.lineTo(cx, cy + 13);
      ctx.lineTo(cx - 11, cy);
      ctx.closePath();
      ctx.fill();

      // Pyrometer temperature bar inside arch
      const barW = k.w - 36;
      const barX = k.x - barW / 2;
      const barY = k.y + 74;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(barX, barY, barW, 8);
      // Target band
      const minX = barX + (k.targetMin / 100) * barW;
      const maxX = barX + (k.targetMax / 100) * barW;
      ctx.fillStyle = 'rgba(45, 196, 182, 0.35)';
      ctx.fillRect(minX, barY, maxX - minX, 8);
      // Current heat fill
      ctx.fillStyle = danger ? '#ff4757' : ideal ? '#f5a623' : '#e0b97e';
      ctx.fillRect(barX, barY, (k.heat / 100) * barW, 8);

      // Bronze rail
      ctx.strokeStyle = '#c78b3a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(k.railX1 - 12, k.railY);
      ctx.lineTo(k.railX2 + 12, k.railY);
      ctx.stroke();

      // Rail socket markers beneath each node position
      for (let i = 0; i < k.nodes.length; i++) {
        const p = getNodeWorldPos(k, i);
        ctx.fillStyle = '#4f301a';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rail nodes
      for (let i = 0; i < k.nodes.length; i++) {
        const n = k.nodes[i];
        const ch = CHARGES[n.charge];
        const pos = getNodeWorldPos(k, i);
        const isTarget = nearest && nearest.kiln === k && nearest.index === i;

        const r = 18 + n.pulse * 6;
        if (isTarget) {
          ctx.strokeStyle = '#fff6e5';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + 7, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Glow
        ctx.fillStyle = n.flash > 0 ? 'rgba(255, 71, 87, 0.7)' : ch.glow;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r + 4, 0, Math.PI * 2);
        ctx.fill();

        // Node body
        ctx.fillStyle = '#241710';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Glyph symbol
        ctx.fillStyle = ch.color;
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch.glyph, pos.x, pos.y + 1);

        // Clear charge label indicator beneath each node
        ctx.fillStyle = 'rgba(255, 246, 229, 0.9)';
        ctx.font = 'bold 9px system-ui, sans-serif';
        ctx.fillText(ch.name[0], pos.x, pos.y + r + 10);
      }
    }

    // Preview cross-rail transfer link when standing near a node on multi-rail stages
    if (nearest && kilns.length > 1) {
      const dstKiln = kilns[(nearest.kiln.id + 1) % kilns.length];
      const dstIdx = Math.min(nearest.index, dstKiln.nodes.length - 1);
      const dstPos = getNodeWorldPos(dstKiln, dstIdx);
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(246, 231, 200, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(nearest.pos.x, nearest.pos.y);
      ctx.lineTo(dstPos.x, dstPos.y);
      ctx.stroke();
      ctx.restore();
    }

    // Diegetic on-screen action prompt
    if (nearest && mode === 'playing') {
      const nNode = nearest.kiln.nodes[nearest.index];
      const nextCh = (nNode.charge + 1) % CHARGES.length;
      const willMatch = nearest.kiln.targetCharge !== null && nextCh === nearest.kiln.targetCharge;
      const label = willMatch
        ? 'Press E to MATCH!'
        : (kilns.length > 1 ? 'E: Cycle  ·  Q: Move Rail' : 'Press E to Change Color');
      const bw = willMatch ? 148 : (kilns.length > 1 ? 176 : 168);
      const bx = Math.max(8, Math.min(WORLD_W - bw - 8, nearest.pos.x - bw / 2));
      const by = nearest.pos.y - 54 + Math.sin(time * 6) * 2.5;

      ctx.fillStyle = willMatch ? 'rgba(12, 92, 85, 0.94)' : 'rgba(31, 23, 18, 0.9)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 24, 12);
      ctx.fill();
      ctx.strokeStyle = willMatch ? '#2dc4b6' : '#f5a623';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fff6e5';
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + bw / 2, by + 12);
    } else if (!nearest && mode === 'playing' && levelIdx === 0 && kilns.length > 0) {
      const firstPos = getNodeWorldPos(kilns[0], 0);
      const by = firstPos.y - 56 + Math.sin(time * 4.5) * 4;
      ctx.fillStyle = 'rgba(31, 23, 18, 0.86)';
      ctx.beginPath();
      ctx.roundRect(firstPos.x - 86, by, 172, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#f5a623';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#f6e7c8';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Jump here & press E', firstPos.x, by + 12);
    }
  }

  function drawArcs() {
    for (const a of arcs) {
      ctx.strokeStyle = `rgba(255, 95, 105, ${Math.min(1, a.life * 2.5)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(a.x1, a.y1);
      const midX = (a.x1 + a.x2) / 2;
      ctx.lineTo(midX, a.y1 + (Math.random() - 0.5) * 34);
      ctx.lineTo(a.x2, a.y2);
      ctx.stroke();
    }
  }

  function drawPlayer() {
    if (!player) return;
    if (player.invuln > 0 && Math.floor(time * 18) % 2 === 0) return;

    const x = player.x;
    const y = player.y;
    const w = player.w;
    const h = player.h;

    // Cloak & body
    ctx.fillStyle = '#1f1712';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 14, w - 6, h - 14, 8);
    ctx.fill();

    // Sandstone-gold sash
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(x + 5, y + 26, w - 10, 5);

    // Scarf trailing with wind
    const scarfDir = Math.abs(wind) > 25 ? Math.sign(wind) : -player.facing;
    ctx.strokeStyle = '#2dc4b6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 18);
    ctx.quadraticCurveTo(
      x + w / 2 + scarfDir * 14,
      y + 16 + Math.sin(time * 12) * 4,
      x + w / 2 + scarfDir * 24,
      y + 22
    );
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f6e7c8';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 10, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#1f1712';
    ctx.beginPath();
    ctx.arc(x + w / 2 + player.facing * 4, y + 9, 2, 0, Math.PI * 2);
    ctx.fill();

    // Shelter indicator
    if (player.sheltered) {
      ctx.fillStyle = 'rgba(45, 196, 182, 0.9)';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHELTER', x + w / 2, y - 10);
    }
  }

  function drawDust() {
    for (const d of dust) {
      ctx.fillStyle = `rgba(255, 232, 185, ${d.alpha})`;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r * (1 + Math.abs(wind) / 140), d.r * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloatTexts() {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const f of floatTexts) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  // Boot directly into living desert backdrop
  loadLevel(0, false);
  requestAnimationFrame(step);
})();
