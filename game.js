(() => {
  'use strict';

  const WORLD_W = 1280;
  const WORLD_H = 720;

  const SHARD_TYPES = [
    { name: 'Solar',    glyph: '◈', color: '#f5a623', glow: 'rgba(245, 166, 35, 0.55)', pts: 50 },
    { name: 'Vellum',   glyph: '⬡', color: '#2dc4b6', glow: 'rgba(45, 196, 182, 0.55)', pts: 75 },
    { name: 'Cinnabar', glyph: '△', color: '#e05a3a', glow: 'rgba(224, 90, 58, 0.55)', pts: 100 }
  ];

  const STAGES = [
    {
      roman: 'I',
      name: 'Twilight Dunes',
      goalShards: 10,
      cycloneCount: 3,
      cycloneSpeed: 125,
      cycloneRadius: 34,
      maxShardsOnMap: 5
    },
    {
      roman: 'II',
      name: 'Cyclone Basin',
      goalShards: 16,
      cycloneCount: 5,
      cycloneSpeed: 165,
      cycloneRadius: 36,
      maxShardsOnMap: 6
    },
    {
      roman: 'III',
      name: 'Starlight Vortex',
      goalShards: 24,
      cycloneCount: 7,
      cycloneSpeed: 205,
      cycloneRadius: 38,
      maxShardsOnMap: 7
    }
  ];

  // --- Procedural Web Audio ---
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
    pickup(combo = 1) {
      const base = 440 + Math.min(8, combo) * 45;
      this.tone(base, 0.12, 'triangle', 0.08, base * 1.35);
    }
    magnet() {
      this.tone(520, 0.16, 'sine', 0.08, 880);
      setTimeout(() => this.tone(880, 0.2, 'triangle', 0.07, 1180), 65);
    }
    dash() {
      this.tone(260, 0.14, 'triangle', 0.07, 520);
    }
    hit() {
      this.tone(170, 0.25, 'sawtooth', 0.09, 70);
    }
    win() {
      [440, 554, 659, 880].forEach((f, i) =>
        setTimeout(() => this.tone(f, 0.24, 'triangle', 0.08), i * 80)
      );
    }
    fail() {
      [250, 200, 150].forEach((f, i) =>
        setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.07, f * 0.8), i * 100)
      );
    }
  }

  // --- DOM Refs ---
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud');
  const coreHint = document.getElementById('core-hint');
  const coreHintText = document.getElementById('core-hint-text');
  const controlsBar = document.getElementById('controls-bar');
  const touchControls = document.getElementById('touch-controls');

  const overlayTitle = document.getElementById('overlay-title');
  const overlayMenu = document.getElementById('overlay-menu');
  const overlayClear = document.getElementById('overlay-clear');
  const overlayFail = document.getElementById('overlay-fail');
  const overlayHowto = document.getElementById('overlay-howto');
  const overlayLevels = document.getElementById('overlay-levels');
  const overlaySettings = document.getElementById('overlay-settings');

  const hudLevel = document.getElementById('hud-level');
  const hudShards = document.getElementById('hud-shards');
  const hudScore = document.getElementById('hud-score');
  const hudCombo = document.getElementById('hud-combo');
  const hudDashFill = document.getElementById('hud-dash-fill');
  const hudLives = document.getElementById('hud-lives');

  const btnNextPage = document.getElementById('btn-next-page');
  const btnBackTitle = document.getElementById('btn-back-title');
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

  const sfx = new SoundEngine();

  let level2Unlocked = localStorage.getItem('sandstorm_l2_unlocked') === '1';
  let level3Unlocked = localStorage.getItem('sandstorm_l3_unlocked') === '1';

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
        ? 'Cyclone Basin · 16 Shards'
        : '🔒 Cyclone Basin · 16 Shards';
    }
    if (pickL3) {
      pickL3.disabled = !level3Unlocked;
      pickL3.querySelector('span').textContent = level3Unlocked
        ? 'Starlight Vortex · 24 Shards'
        : '🔒 Starlight Vortex · 24 Shards';
    }
  }
  syncUnlockUI();

  // --- Game State ---
  let mode = 'title'; // 'title' | 'playing' | 'clear' | 'fail'
  let stageIdx = 0;
  let stage = null;
  let score = 0;
  let shardsCollected = 0;
  let lives = 5;
  let combo = 1;
  let comboTimer = 0;
  let time = 0;
  let shake = 0;

  let player = null;
  let shards = [];
  let orbs = [];
  let cyclones = [];
  let particles = [];
  let floatTexts = [];
  let stars = [];
  let trail = [];

  const keys = {};
  const pointer = { active: false, x: WORLD_W / 2, y: WORLD_H / 2 };

  canvas.width = WORLD_W;
  canvas.height = WORLD_H;

  function initStars() {
    stars = [];
    for (let i = 0; i < 65; i++) {
      stars.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        r: 0.9 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      });
    }
  }
  initStars();

  function addParticles(x, y, color, count = 12, speed = 160) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3,
        color,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8
      });
    }
  }

  function addFloatText(x, y, text, color = '#fff6e5') {
    floatTexts.push({ x, y, text, color, life: 0.95 });
  }

  function spawnShard() {
    const typeIdx = Math.floor(Math.random() * SHARD_TYPES.length);
    const pad = 75;
    shards.push({
      x: pad + Math.random() * (WORLD_W - pad * 2),
      y: pad + 35 + Math.random() * (WORLD_H - pad * 2 - 35),
      type: typeIdx,
      bob: Math.random() * Math.PI * 2,
      r: 16
    });
  }

  function spawnOrb() {
    const pad = 90;
    orbs.push({
      x: pad + Math.random() * (WORLD_W - pad * 2),
      y: pad + 40 + Math.random() * (WORLD_H - pad * 2 - 40),
      r: 14,
      life: 9.0
    });
  }

  function spawnCyclone(withWarning = true) {
    const pad = 80;
    let x = pad + Math.random() * (WORLD_W - pad * 2);
    let y = pad + 40 + Math.random() * (WORLD_H - pad * 2 - 40);
    // Keep away from player spawn/current position
    if (player && Math.hypot(x - player.x, y - player.y) < 220) {
      x = player.x < WORLD_W / 2 ? WORLD_W - 140 : 140;
      y = player.y < WORLD_H / 2 ? WORLD_H - 140 : 140;
    }
    const angle = Math.random() * Math.PI * 2;
    const sp = stage.cycloneSpeed * (0.85 + Math.random() * 0.3);
    cyclones.push({
      x, y,
      vx: Math.cos(angle) * sp,
      vy: Math.sin(angle) * sp,
      r: stage.cycloneRadius,
      spin: Math.random() * Math.PI * 2,
      warn: withWarning ? 1.1 : 0
    });
  }

  function loadStage(idx, keepScore = false) {
    stageIdx = idx;
    stage = STAGES[stageIdx];
    if (!keepScore) score = 0;
    shardsCollected = 0;
    lives = 5;
    combo = 1;
    comboTimer = 0;
    time = 0;
    shake = 0;

    player = {
      x: WORLD_W / 2,
      y: WORLD_H / 2,
      vx: 0,
      vy: 0,
      r: 16,
      facing: 0,
      dashCd: 0,
      dashTime: 0,
      dashDirX: 1,
      dashDirY: 0,
      invuln: 1.0,
      magnetTime: 0
    };

    shards = [];
    orbs = [];
    cyclones = [];
    particles = [];
    floatTexts = [];
    trail = [];

    for (let i = 0; i < stage.maxShardsOnMap; i++) spawnShard();
    for (let i = 0; i < stage.cycloneCount; i++) spawnCyclone(true);

    updateHUD();
  }

  function updateHUD() {
    if (!stage) return;
    hudLevel.textContent = `${stage.roman} / III`;
    hudShards.textContent = `${shardsCollected} / ${stage.goalShards}`;
    hudScore.textContent = `${score}`;
    hudCombo.textContent = `x${combo}`;
    hudLives.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 5 - lives));

    const dashReady = player ? Math.max(0, 1 - player.dashCd / 1.4) : 1;
    hudDashFill.style.width = `${Math.round(dashReady * 100)}%`;

    if (coreHintText) {
      const left = Math.max(0, stage.goalShards - shardsCollected);
      if (player && player.magnetTime > 0) {
        coreHintText.textContent = `MAGNET ACTIVE (${player.magnetTime.toFixed(1)}s)`;
        coreHintText.style.color = '#2dc4b6';
      } else {
        coreHintText.textContent = `${left} Shard${left === 1 ? '' : 's'} Left`;
        coreHintText.style.color = '#f5a623';
      }
    }
  }

  function triggerDash() {
    if (mode !== 'playing' || !player || player.dashCd > 0) return;
    let dx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
    let dy = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
    if (dx === 0 && dy === 0 && pointer.active) {
      dx = pointer.x - player.x;
      dy = pointer.y - player.y;
    }
    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      player.dashDirX = dx / len;
      player.dashDirY = dy / len;
    } else {
      player.dashDirX = Math.cos(player.facing);
      player.dashDirY = Math.sin(player.facing);
    }
    player.dashTime = 0.2;
    player.dashCd = 1.4;
    player.invuln = Math.max(player.invuln, 0.26);
    sfx.dash();
    addParticles(player.x, player.y, '#2dc4b6', 14, 180);
  }

  function launchStage(idx, keepScore = false) {
    sfx.ensure();
    closeModals();
    loadStage(idx, keepScore);
    mode = 'playing';
    overlayTitle.classList.add('hidden');
    overlayMenu?.classList.add('hidden');
    overlayClear.classList.add('hidden');
    overlayFail.classList.add('hidden');
    hud.classList.remove('hidden');
    coreHint.classList.remove('hidden');
    controlsBar.classList.remove('hidden');
    touchControls.classList.remove('hidden');
  }

  function triggerClear() {
    mode = 'clear';
    sfx.win();
    const isFinal = stageIdx + 1 >= STAGES.length;
    if (stageIdx === 0) {
      level2Unlocked = true;
      localStorage.setItem('sandstorm_l2_unlocked', '1');
      syncUnlockUI();
    } else if (stageIdx === 1) {
      level3Unlocked = true;
      localStorage.setItem('sandstorm_l3_unlocked', '1');
      syncUnlockUI();
    }
    const nextRoman = stageIdx === 0 ? 'II' : 'III';
    document.getElementById('clear-title').textContent = isFinal ? 'SANDSTORM MASTERED' : `STAGE ${nextRoman} UNLOCKED`;
    document.getElementById('clear-desc').textContent = isFinal
      ? 'You conquered every sandstorm across all three moonlit desert stages!'
      : `You gathered all shards in ${stage.name}! Stage ${nextRoman} is now unlocked.`;
    document.getElementById('clear-score').textContent = `${score}`;
    document.getElementById('clear-lives').textContent = `${lives}`;
    btnNext.textContent = isFinal ? 'Play Again' : `Enter Stage ${nextRoman}`;
    overlayClear.classList.remove('hidden');
  }

  function triggerFail() {
    mode = 'fail';
    sfx.fail();
    document.getElementById('fail-score').textContent = `${score}`;
    document.getElementById('fail-level').textContent = stage.roman;
    overlayFail.classList.remove('hidden');
  }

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
    overlayMenu?.classList.add('hidden');
    overlayTitle.classList.remove('hidden');
    hud.classList.add('hidden');
    coreHint.classList.add('hidden');
    controlsBar.classList.add('hidden');
    touchControls.classList.add('hidden');
  }

  // --- Input ---
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    const wasDown = !!keys[e.code];
    keys[e.code] = true;
    if (e.code === 'KeyM') btnMute.click();
    if (e.code === 'KeyR' && mode === 'playing') loadStage(stageIdx, false);
    if (!wasDown && mode === 'playing' && (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')) {
      triggerDash();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  function updatePointerPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * WORLD_W;
    pointer.y = ((clientY - rect.top) / rect.height) * WORLD_H;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    if (e.button === 2) {
      triggerDash();
      return;
    }
    pointer.active = true;
    updatePointerPos(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointer.active) updatePointerPos(e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', () => { pointer.active = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Buttons
  btnNextPage?.addEventListener('click', () => {
    sfx.ensure();
    overlayTitle.classList.add('hidden');
    overlayMenu?.classList.remove('hidden');
  });
  btnBackTitle?.addEventListener('click', () => {
    overlayMenu?.classList.add('hidden');
    overlayTitle.classList.remove('hidden');
  });
  btnStart.addEventListener('click', () => launchStage(0, false));
  btnStartL2?.addEventListener('click', () => { if (level2Unlocked) launchStage(1, false); });
  btnStartL3?.addEventListener('click', () => { if (level3Unlocked) launchStage(2, false); });
  btnNext.addEventListener('click', () => {
    if (stageIdx + 1 < STAGES.length) launchStage(stageIdx + 1, true);
    else launchStage(0, false);
  });
  btnRetry.addEventListener('click', () => launchStage(stageIdx, false));
  btnRestart.addEventListener('click', () => {
    if (mode === 'playing' || mode === 'fail') launchStage(stageIdx, false);
  });
  btnMute.addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    btnMute.textContent = sfx.muted ? '🔇' : '🔊';
    const el = document.getElementById('settings-audio-state');
    if (el) el.textContent = sfx.muted ? 'Muted' : 'On';
  });
  btnHome?.addEventListener('click', goHome);
  btnHowto?.addEventListener('click', () => { closeModals(); overlayHowto?.classList.remove('hidden'); });
  document.getElementById('btn-title-howto')?.addEventListener('click', () => { closeModals(); overlayHowto?.classList.remove('hidden'); });
  document.getElementById('btn-close-howto')?.addEventListener('click', closeModals);

  btnLevels?.addEventListener('click', () => { closeModals(); syncUnlockUI(); overlayLevels?.classList.remove('hidden'); });
  document.getElementById('btn-title-levels')?.addEventListener('click', () => { closeModals(); syncUnlockUI(); overlayLevels?.classList.remove('hidden'); });
  document.getElementById('btn-close-levels')?.addEventListener('click', closeModals);
  pickL1?.addEventListener('click', () => launchStage(0, false));
  pickL2?.addEventListener('click', () => { if (level2Unlocked) launchStage(1, false); });
  pickL3?.addEventListener('click', () => { if (level3Unlocked) launchStage(2, false); });

  btnSettings?.addEventListener('click', () => { closeModals(); overlaySettings?.classList.remove('hidden'); });
  document.getElementById('btn-title-settings')?.addEventListener('click', () => { closeModals(); overlaySettings?.classList.remove('hidden'); });
  document.getElementById('btn-close-settings')?.addEventListener('click', closeModals);
  document.getElementById('btn-settings-audio')?.addEventListener('click', () => btnMute.click());
  document.getElementById('btn-settings-reset')?.addEventListener('click', () => {
    level2Unlocked = false;
    level3Unlocked = false;
    localStorage.removeItem('sandstorm_l2_unlocked');
    localStorage.removeItem('sandstorm_l3_unlocked');
    syncUnlockUI();
    closeModals();
    goHome();
  });

  document.getElementById('t-dash')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerDash();
  });

  // --- Update Loop ---
  let lastTs = 0;
  function step(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(step);
  }

  function update(dt) {
    time += dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 32);

    if (mode !== 'playing') return;

    // Combo decay
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Player movement
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (player.dashCd > 0) player.dashCd = Math.max(0, player.dashCd - dt);
    if (player.magnetTime > 0) player.magnetTime = Math.max(0, player.magnetTime - dt);

    if (player.dashTime > 0) {
      player.dashTime = Math.max(0, player.dashTime - dt);
      const dashSpeed = 760;
      player.vx = player.dashDirX * dashSpeed;
      player.vy = player.dashDirY * dashSpeed;
      trail.push({ x: player.x, y: player.y, life: 0.25 });
    } else {
      let mx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      let my = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
      if (mx === 0 && my === 0 && pointer.active) {
        const dx = pointer.x - player.x;
        const dy = pointer.y - player.y;
        const d = Math.hypot(dx, dy);
        if (d > 10) {
          mx = dx / d;
          my = dy / d;
        }
      } else {
        const len = Math.hypot(mx, my);
        if (len > 0) { mx /= len; my /= len; }
      }
      const speed = player.magnetTime > 0 ? 375 : 325;
      player.vx += (mx * speed - player.vx) * Math.min(1, dt * 14);
      player.vy += (my * speed - player.vy) * Math.min(1, dt * 14);
    }

    if (Math.hypot(player.vx, player.vy) > 15) {
      player.facing = Math.atan2(player.vy, player.vx);
    }

    player.x = Math.max(28, Math.min(WORLD_W - 28, player.x + player.vx * dt));
    player.y = Math.max(76, Math.min(WORLD_H - 28, player.y + player.vy * dt));

    // Occasionally spawn a Starlight Magnet Orb
    if (orbs.length === 0 && Math.random() < dt * 0.12) {
      spawnOrb();
    }

    // Collect shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.bob += dt * 3.5;

      // Magnet pull
      if (player.magnetTime > 0) {
        const dx = player.x - s.x;
        const dy = player.y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 260 && dist > 1) {
          s.x += (dx / dist) * 340 * dt;
          s.y += (dy / dist) * 340 * dt;
        }
      }

      if (Math.hypot(player.x - s.x, player.y - s.y) < player.r + s.r + 6) {
        const t = SHARD_TYPES[s.type];
        const pts = t.pts * combo;
        score += pts;
        shardsCollected += 1;
        combo = Math.min(5, combo + 1);
        comboTimer = 3.2;
        sfx.pickup(combo);
        addParticles(s.x, s.y, t.color, 16, 170);
        addFloatText(s.x, s.y - 18, `+${pts}${combo > 1 ? ` (x${combo})` : ''}`, t.color);
        shards.splice(i, 1);
        if (shardsCollected >= stage.goalShards) {
          score += lives * 100;
          updateHUD();
          triggerClear();
          return;
        }
        spawnShard();
      }
    }

    // Collect Starlight Orbs
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.life -= dt;
      if (o.life <= 0) {
        orbs.splice(i, 1);
        continue;
      }
      if (Math.hypot(player.x - o.x, player.y - o.y) < player.r + o.r + 6) {
        player.magnetTime = 5.0;
        sfx.magnet();
        addParticles(o.x, o.y, '#2dc4b6', 22, 200);
        addFloatText(o.x, o.y - 20, 'MAGNET BOOST!', '#2dc4b6');
        orbs.splice(i, 1);
      }
    }

    // Update Cyclones
    for (const c of cyclones) {
      c.spin += dt * 7.5;
      if (c.warn > 0) {
        c.warn = Math.max(0, c.warn - dt);
        continue;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;

      if (c.x < c.r + 14) { c.x = c.r + 14; c.vx = Math.abs(c.vx); }
      if (c.x > WORLD_W - c.r - 14) { c.x = WORLD_W - c.r - 14; c.vx = -Math.abs(c.vx); }
      if (c.y < c.r + 68) { c.y = c.r + 68; c.vy = Math.abs(c.vy); }
      if (c.y > WORLD_H - c.r - 14) { c.y = WORLD_H - c.r - 14; c.vy = -Math.abs(c.vy); }

      if (player.invuln <= 0 && Math.hypot(player.x - c.x, player.y - c.y) < player.r + c.r - 6) {
        lives -= 1;
        combo = 1;
        comboTimer = 0;
        player.invuln = 1.25;
        shake = 14;
        sfx.hit();
        addParticles(player.x, player.y, '#ff4757', 22, 220);
        addFloatText(player.x, player.y - 22, 'CYCLONE HIT!', '#ff6b78');
        if (lives <= 0) {
          updateHUD();
          triggerFail();
          return;
        }
      }
    }

    // Trail, particles, float texts
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      floatTexts[i].y -= 36 * dt;
      floatTexts[i].life -= dt;
      if (floatTexts[i].life <= 0) floatTexts.splice(i, 1);
    }

    updateHUD();
  }

  // --- Rendering ---
  function render() {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    drawArena();
    drawShards();
    drawOrbs();
    drawCyclones();
    drawPlayer();
    drawParticles();
    drawFloatTexts();

    ctx.restore();
  }

  function drawArena() {
    const bg = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, 60, WORLD_W / 2, WORLD_H / 2, 780);
    bg.addColorStop(0, '#1b2447');
    bg.addColorStop(0.6, '#121833');
    bg.addColorStop(1, '#090d1f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtle sand ripple grid
    ctx.strokeStyle = 'rgba(224, 185, 126, 0.06)';
    ctx.lineWidth = 1.5;
    for (let y = 90; y < WORLD_H; y += 70) {
      ctx.beginPath();
      for (let x = 0; x <= WORLD_W; x += 64) {
        const wy = y + Math.sin(x * 0.008 + time * 0.7 + y * 0.02) * 8;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Twinkling stars
    for (const s of stars) {
      const a = 0.2 + 0.45 * Math.sin(time * 2 + s.phase);
      ctx.fillStyle = `rgba(255, 246, 220, ${Math.max(0.05, a).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Arena border ring
    ctx.strokeStyle = 'rgba(245, 185, 90, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 62, WORLD_W - 32, WORLD_H - 78);
  }

  function drawShards() {
    for (const s of shards) {
      const t = SHARD_TYPES[s.type];
      const y = s.y + Math.sin(s.bob) * 4;

      ctx.fillStyle = t.glow;
      ctx.beginPath();
      ctx.arc(s.x, y, s.r + 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#181e38';
      ctx.beginPath();
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = t.color;
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.glyph, s.x, y + 1);
    }
  }

  function drawOrbs() {
    for (const o of orbs) {
      const pulse = 18 + Math.sin(time * 7) * 4;
      const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, pulse + 8);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, 'rgba(45, 196, 182, 0.75)');
      g.addColorStop(1, 'rgba(45, 196, 182, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, pulse + 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCyclones() {
    for (const c of cyclones) {
      if (c.warn > 0) {
        ctx.strokeStyle = `rgba(255, 95, 105, ${0.4 + 0.5 * Math.sin(time * 18)})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }

      // Outer wind aura
      const g = ctx.createRadialGradient(c.x, c.y, 6, c.x, c.y, c.r + 8);
      g.addColorStop(0, 'rgba(255, 110, 90, 0.55)');
      g.addColorStop(0.6, 'rgba(224, 185, 126, 0.28)');
      g.addColorStop(1, 'rgba(224, 185, 126, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r + 8, 0, Math.PI * 2);
      ctx.fill();

      // Spinning spiral arms
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.spin);
      ctx.strokeStyle = '#ffd59e';
      ctx.lineWidth = 3;
      for (let arm = 0; arm < 3; arm++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(c.r * 0.28, 0, c.r * 0.55, 0, Math.PI * 1.15);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff6b78';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlayer() {
    if (!player) return;

    // Dash afterimages
    for (const t of trail) {
      ctx.fillStyle = `rgba(45, 196, 182, ${(t.life * 1.6).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, player.r * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    if (player.invuln > 0 && Math.floor(time * 18) % 2 === 0) return;

    // Magnet aura
    if (player.magnetTime > 0) {
      ctx.strokeStyle = 'rgba(45, 196, 182, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r + 16 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.facing);

    // Sleek desert glider / traveler arrow
    ctx.fillStyle = '#f5b942';
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.lineTo(-13, -13);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-13, 13);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#fff6e5';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing teal core
    ctx.fillStyle = '#2dc4b6';
    ctx.beginPath();
    ctx.arc(-1, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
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

  loadStage(0, false);
  requestAnimationFrame(step);
})();
