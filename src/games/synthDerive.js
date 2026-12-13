// Synth-Dérive — Musical Arcade Roguelite (Overdrive, 3 Bosses, 11 Upgrades)
// Logical resolution: 960 x 600

const W = 960;
const H = 600;

const SCALE_NOTES = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99];
const BASS_NOTES = [73.42, 87.31, 98.0, 110.0, 130.81];

const UPGRADES = [
  {
    id: 'stereo',
    tag: 'Salve',
    name: 'Écho Stéréo',
    desc: 'Ajoute +1 projectile supplémentaire à chaque tir harmonique.',
    apply: (p) => { p.multishot += 1; },
  },
  {
    id: 'reverb',
    tag: 'Acoustique',
    name: 'Réverbération',
    desc: 'Vos projectiles rebondissent sur les murs de l’arène (+1 rebond).',
    apply: (p) => { p.bounces += 1; },
  },
  {
    id: 'shockwave',
    tag: 'Rythme',
    name: 'Onde de Choc',
    desc: 'Chaque temps fort émet un anneau sonore qui blesse les ennemis proches.',
    apply: (p) => { p.beatPulseDmg += 18; },
  },
  {
    id: 'tempo',
    tag: 'Cadence',
    name: 'Tempo Rapide',
    desc: 'Augmente la cadence de tir de +25% et les dégâts de +20%.',
    apply: (p) => {
      p.fireInterval *= 0.8;
      p.damage = Math.round(p.damage * 1.2);
    },
  },
  {
    id: 'orbit',
    tag: 'Défense',
    name: 'Satellites Harmoniques',
    desc: 'Ajoute un orbe musical qui orbite autour de vous et détruit les menaces.',
    apply: (p) => { p.orbitals += 1; },
  },
  {
    id: 'drift',
    tag: 'Mobilité',
    name: 'Dérive Fluide',
    desc: 'Vitesse +18% et temps de recharge du Phase-Dash réduit de 30%.',
    apply: (p) => {
      p.speed *= 1.18;
      p.dashCdMax *= 0.7;
    },
  },
  {
    id: 'heal',
    tag: 'Résonance',
    name: 'Accord Majeur',
    desc: 'Ajoute +1 PV maximum et restaure 2 PV immédiatement.',
    apply: (p) => {
      p.maxHp += 1;
      p.hp = Math.min(p.maxHp, p.hp + 2);
    },
  },
  // === 4 NEW UPGRADES ===
  {
    id: 'pierce',
    tag: 'Puissance',
    name: 'Basse Sismique',
    desc: 'Vos tirs traversent +1 ennemi supplémentaire en ligne droite.',
    apply: (p) => { p.pierce += 1; },
  },
  {
    id: 'crit',
    tag: 'Distorsion',
    name: 'Distorsion Critique',
    desc: '+22% de chance de tir critique doré infligeant x2.2 dégâts.',
    apply: (p) => { p.critChance = Math.min(0.85, p.critChance + 0.22); },
  },
  {
    id: 'magnet',
    tag: 'Flux',
    name: 'Sustain Magnétique',
    desc: 'Portée d’aimantation des gemmes doublée et +15% dégâts.',
    apply: (p) => {
      p.magnetR += 130;
      p.damage = Math.round(p.damage * 1.15);
    },
  },
  {
    id: 'overdrivePlus',
    tag: 'Overdrive',
    name: 'Surcharge Overdrive',
    desc: 'Overdrive se charge +50% plus vite et dure +2 secondes.',
    apply: (p) => {
      p.odChargeMult *= 1.5;
      p.odDuration += 2;
    },
  },
];

export function createSynthDeriveGame({ canvas, sound, onHint, onHud, onOverlay, onLevelChange, onProgressSave }) {
  const ctx = canvas.getContext('2d');
  let rafId = null;
  let running = true;
  let paused = false;
  let gameOver = false;

  const keys = {};
  const mouse = { x: W / 2 + 120, y: H / 2, down: false, active: false };

  let player;
  let bullets;
  let enemyBullets;
  let enemies;
  let gems;
  let particles;
  let rings;
  let popups;

  let score = 0;
  let wave = 1;
  let waveTimer = 0;
  let spawnTimer = 0;
  let bossSpawnedForWave = 0;

  // Rhythm & Overdrive engine
  let bpm = 118;
  let beatTimer = 0;
  let beatCount = 0;
  let beatFlash = 0;
  let flow = 1;
  let flowDecay = 0;
  let screenShake = 0;

  let overdrive = 0; // 0..100
  let odActiveTimer = 0;

  function reset() {
    paused = false;
    gameOver = false;
    score = 0;
    wave = 1;
    waveTimer = 0;
    spawnTimer = 0.6;
    bossSpawnedForWave = 0;
    bpm = 118;
    beatTimer = 0;
    beatCount = 0;
    beatFlash = 0;
    flow = 1;
    flowDecay = 0;
    screenShake = 0;
    overdrive = 0;
    odActiveTimer = 0;

    player = {
      x: W / 2,
      y: H / 2,
      r: 14,
      hp: 5,
      maxHp: 5,
      speed: 258,
      damage: 16,
      fireInterval: 0.27,
      fireCd: 0,
      multishot: 1,
      bounces: 0,
      pierce: 0,
      critChance: 0.08,
      magnetR: 155,
      beatPulseDmg: 0,
      orbitals: 0,
      orbitAngle: 0,
      dashCd: 0,
      dashCdMax: 1.0,
      dashTimer: 0,
      dashVx: 0,
      dashVy: 0,
      invuln: 0,
      xp: 0,
      xpNext: 70,
      level: 1,
      aimAngle: 0,
      odChargeMult: 1,
      odDuration: 5.0,
    };

    bullets = [];
    enemyBullets = [];
    enemies = [];
    gems = [];
    particles = [];
    rings = [];
    popups = [];

    onOverlay(null);
    onLevelChange(0, 0, new Set());
    onHint?.('Esquivez en rythme (ESPACE = Sync Dash) pour charger l’OVERDRIVE (F ou Clic Droit) · Boss aux vagues 3, 6 et 9 !');
    syncHud();
  }

  function syncHud() {
    const odLabel = odActiveTimer > 0
      ? `ACTIF ${odActiveTimer.toFixed(1)}s`
      : overdrive >= 100
        ? 'PRÊT (F)'
        : `${Math.floor(overdrive)}%`;
    onHud([
      { label: 'Score', value: String(Math.floor(score)) },
      { label: 'Vague', value: String(wave) },
      { label: 'Flow', value: `x${flow}` },
      { label: 'Overdrive', value: odLabel },
      { label: 'PV', value: `${'♥'.repeat(Math.max(0, player.hp))}${'·'.repeat(Math.max(0, player.maxHp - player.hp))}` },
    ]);
  }

  function addPopup(x, y, text, color = '#fbbf24') {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function spawnParticles(x, y, color, count = 12, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3.2,
        life: 0.3 + Math.random() * 0.35,
        maxLife: 0.65,
        color,
      });
    }
  }

  function isOnBeat() {
    const beatDur = 60 / bpm;
    const dist = Math.min(beatTimer, beatDur - beatTimer);
    return dist <= 0.14;
  }

  function gainOverdrive(amount) {
    if (odActiveTimer > 0) return;
    const prevReady = overdrive >= 100;
    overdrive = Math.min(100, overdrive + amount * player.odChargeMult);
    if (!prevReady && overdrive >= 100) {
      sound.win();
      addPopup(player.x, player.y - 34, 'OVERDRIVE PRÊT ! [F]', '#fbbf24');
    }
  }

  function triggerOverdrive() {
    if (paused || gameOver || overdrive < 100 || odActiveTimer > 0) return;
    overdrive = 0;
    odActiveTimer = player.odDuration;
    player.invuln = Math.max(player.invuln, 0.7);
    screenShake = 0.25;
    sound.win();
    sound.syncBurst();
    rings.push({ x: player.x, y: player.y, r: 20, maxR: 360, color: '#fbbf24', life: 0.48, maxLife: 0.48 });
    addPopup(player.x, player.y - 30, '★ OVERDRIVE ★', '#fbbf24');
    // Push & clear nearby enemy bullets
    enemyBullets = enemyBullets.filter((eb) => Math.hypot(eb.x - player.x, eb.y - player.y) > 220);
    syncHud();
  }

  function triggerDash() {
    if (paused || gameOver || player.dashCd > 0) return;
    let dx = 0;
    let dy = 0;
    if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) dx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) dx += 1;
    if (keys['ArrowUp'] || keys['KeyW'] || keys['KeyZ']) dy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.aimAngle);
      dy = Math.sin(player.aimAngle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    const synced = isOnBeat() || odActiveTimer > 0;
    player.dashTimer = 0.16;
    player.invuln = Math.max(player.invuln, 0.26);
    player.dashCd = player.dashCdMax * (synced ? 0.7 : 1);
    player.dashVx = dx * 760;
    player.dashVy = dy * 760;

    if (synced) {
      flow = Math.min(8, flow + 1);
      flowDecay = 4.6;
      gainOverdrive(18);
      sound.syncBurst();
      rings.push({ x: player.x, y: player.y, r: 16, maxR: 185, color: '#fbbf24', life: 0.35, maxLife: 0.35 });
      addPopup(player.x, player.y - 24, `SYNC! x${flow}`, '#fbbf24');
      for (const e of enemies) {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < 185) damageEnemy(e, player.damage * 1.5, true);
      }
      syncHud();
    } else {
      sound.tone(360, { type: 'triangle', duration: 0.1, gain: 0.14, freqEnd: 620 });
      rings.push({ x: player.x, y: player.y, r: 12, maxR: 85, color: '#34d399', life: 0.24, maxLife: 0.24 });
    }
  }

  function firePlayerShot(bonusSynced = false) {
    const count = player.multishot + (odActiveTimer > 0 ? 1 : 0);
    const spread = 0.13;
    const baseAngle = player.aimAngle;
    const noteFreq = SCALE_NOTES[(beatCount + Math.floor(Math.random() * 3)) % SCALE_NOTES.length];
    sound.tone(noteFreq, { type: 'triangle', duration: 0.08, gain: 0.075, freqEnd: noteFreq * 1.04 });

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spread;
      const a = baseAngle + offset;
      const isCrit = Math.random() < player.critChance || odActiveTimer > 0;
      const dmg = player.damage * (bonusSynced ? 1.35 : 1) * (isCrit ? 2.1 : 1);
      bullets.push({
        x: player.x + Math.cos(a) * 16,
        y: player.y + Math.sin(a) * 16,
        vx: Math.cos(a) * 580,
        vy: Math.sin(a) * 580,
        r: bonusSynced || isCrit ? 6 : 4.5,
        dmg,
        isCrit,
        pierceLeft: player.pierce,
        hitIds: new Set(),
        bouncesLeft: player.bounces,
        color: bonusSynced || isCrit ? '#fbbf24' : '#34d399',
        life: 1.5,
      });
    }
  }

  let nextEnemyId = 1;

  function spawnBossForWave(w) {
    const x = W / 2;
    const y = -40;
    const cycle = w % 9;
    if (cycle === 3) {
      enemies.push({
        id: nextEnemyId++,
        kind: 'crescendo',
        bossName: 'CRESCENDO',
        isBoss: true,
        x, y, r: 32,
        hp: 260 + w * 65,
        maxHp: 260 + w * 65,
        speed: 68,
        color: '#f59e0b',
        shootCd: 1.3,
        xp: 75,
        scoreVal: 500,
        angle: 0,
      });
      addPopup(W / 2, 74, `BOSS : CRESCENDO — VAGUE ${w}`, '#f59e0b');
    } else if (cycle === 6) {
      const coreId = nextEnemyId++;
      enemies.push({
        id: coreId,
        kind: 'polyrythme',
        bossName: 'POLYRYTHME',
        isBoss: true,
        x, y, r: 34,
        hp: 360 + w * 75,
        maxHp: 360 + w * 75,
        speed: 62,
        color: '#38bdf8',
        shootCd: 1.15,
        spiralAngle: 0,
        xp: 95,
        scoreVal: 750,
        angle: 0,
      });
      // Two orbiting shield satellites
      for (let s = 0; s < 2; s++) {
        enemies.push({
          id: nextEnemyId++,
          kind: 'shieldOrb',
          parentId: coreId,
          orbitOffset: s * Math.PI,
          x, y, r: 16,
          hp: 95 + w * 18,
          maxHp: 95 + w * 18,
          speed: 0,
          color: '#7dd3fc',
          xp: 25,
          scoreVal: 180,
          angle: 0,
        });
      }
      addPopup(W / 2, 74, `BOSS : POLYRYTHME — VAGUE ${w}`, '#38bdf8');
    } else {
      enemies.push({
        id: nextEnemyId++,
        kind: 'symphonia',
        bossName: 'SYMPHONIA',
        isBoss: true,
        x, y, r: 40,
        hp: 520 + w * 85,
        maxHp: 520 + w * 85,
        speed: 56,
        color: '#fb7185',
        shootCd: 1.0,
        summonCd: 4.5,
        angle: 0,
        xp: 130,
        scoreVal: 1200,
      });
      addPopup(W / 2, 74, `BOSS MAJEUR : SYMPHONIA — VAGUE ${w}`, '#fb7185');
    }
  }

  function spawnEnemy(forceKind = null) {
    const side = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;
    if (side === 0) { x = Math.random() * W; y = -20; }
    else if (side === 1) { x = W + 20; y = Math.random() * H; }
    else if (side === 2) { x = Math.random() * W; y = H + 20; }
    else { x = -20; y = Math.random() * H; }

    const scaleHp = 1 + (wave - 1) * 0.22;
    const roll = Math.random();
    const kind = forceKind || (
      roll < 0.36 ? 'staccato'
        : roll < 0.58 ? 'basse'
        : roll < 0.76 ? 'tremolo'
        : roll < 0.9 ? 'arpege'
        : 'dissonance'
    );

    if (kind === 'staccato') {
      enemies.push({
        id: nextEnemyId++,
        kind: 'staccato',
        x, y, r: 13,
        hp: Math.round(24 * scaleHp),
        maxHp: Math.round(24 * scaleHp),
        speed: 118 + wave * 5,
        color: '#fb7185',
        xp: 12,
        scoreVal: 40,
        angle: 0,
      });
    } else if (kind === 'basse') {
      enemies.push({
        id: nextEnemyId++,
        kind: 'basse',
        x, y, r: 20,
        hp: Math.round(58 * scaleHp),
        maxHp: Math.round(58 * scaleHp),
        speed: 74 + wave * 4,
        color: '#fb923c',
        xp: 22,
        scoreVal: 90,
        angle: 0,
      });
    } else if (kind === 'tremolo') {
      enemies.push({
        id: nextEnemyId++,
        kind: 'tremolo',
        x, y, r: 15,
        hp: Math.round(34 * scaleHp),
        maxHp: Math.round(34 * scaleHp),
        speed: 96 + wave * 4,
        color: '#38bdf8',
        shootCd: 1.8,
        xp: 18,
        scoreVal: 75,
        angle: 0,
      });
    } else if (kind === 'arpege') {
      enemies.push({
        id: nextEnemyId++,
        kind: 'arpege',
        x, y, r: 13,
        hp: Math.round(28 * scaleHp),
        maxHp: Math.round(28 * scaleHp),
        speed: 65,
        burstVx: 0,
        burstVy: 0,
        burstTimer: 0,
        color: '#2dd4bf',
        xp: 18,
        scoreVal: 80,
        angle: 0,
      });
    } else {
      enemies.push({
        id: nextEnemyId++,
        kind: 'dissonance',
        x, y, r: 16,
        hp: Math.round(44 * scaleHp),
        maxHp: Math.round(44 * scaleHp),
        speed: 78 + wave * 3,
        chargeTimer: 2.2,
        aimAngle: 0,
        color: '#f43f5e',
        xp: 24,
        scoreVal: 110,
        angle: 0,
      });
    }
  }

  function damageEnemy(e, dmg, fromSync = false) {
    e.hp -= dmg;
    e.hitFlash = 0.1;
    if (e.hp <= 0 && !e.dead) {
      e.dead = true;
      const mult = flow * (odActiveTimer > 0 ? 2 : 1);
      score += e.scoreVal * mult;
      flowDecay = Math.max(flowDecay, 3.8);
      gainOverdrive(e.isBoss ? 35 : 5);
      const note = SCALE_NOTES[(e.kind.length + beatCount) % SCALE_NOTES.length];
      sound.synthNote(note, { bright: fromSync || e.isBoss });
      spawnParticles(e.x, e.y, e.color, e.isBoss ? 38 : 12, e.isBoss ? 270 : 160);
      if (e.isBoss) {
        screenShake = 0.32;
        addPopup(e.x, e.y - 20, `${e.bossName} VAINCU !`, '#fbbf24');
      }

      gems.push({ x: e.x, y: e.y, xp: e.xp, color: e.isBoss ? '#fbbf24' : '#34d399' });

      if (e.kind === 'basse') {
        for (let k = -1; k <= 1; k += 2) {
          enemies.push({
            id: nextEnemyId++,
            kind: 'staccato',
            x: e.x + k * 14,
            y: e.y + (Math.random() - 0.5) * 14,
            r: 10,
            hp: 14 + wave * 3,
            maxHp: 14 + wave * 3,
            speed: 140 + wave * 5,
            color: '#fda4af',
            xp: 8,
            scoreVal: 25,
            angle: 0,
          });
        }
      }

      onProgressSave((d) => {
        if (score > d.synth.bestScore) d.synth.bestScore = Math.floor(score);
        if (wave > d.synth.bestWave) d.synth.bestWave = wave;
      });
      syncHud();
    }
  }

  function openUpgradeModal() {
    paused = true;
    const pool = UPGRADES.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    sound.win();
    onOverlay({
      kicker: `Résonance Niveau ${player.level}`,
      title: 'Choisissez une amélioration',
      text: 'Enrichissez votre synthétiseur de combat pour les prochaines vagues.',
      upgrades: pool.map((u) => ({
        tag: u.tag,
        name: u.name,
        desc: u.desc,
        onSelect: () => {
          u.apply(player);
          sound.syncBurst();
          paused = false;
          onOverlay(null);
          syncHud();
        },
      })),
    });
  }

  function triggerGameOver() {
    gameOver = true;
    sound.fail();
    onProgressSave((d) => {
      if (score > d.synth.bestScore) d.synth.bestScore = Math.floor(score);
      if (wave > d.synth.bestWave) d.synth.bestWave = wave;
    });
    onOverlay({
      kicker: `Vague ${wave} atteinte`,
      title: 'Signal Interrompu',
      text: `Score final : ${Math.floor(score)} pts · Prêt pour une nouvelle session ?`,
      actions: [
        { label: 'Rejouer', primary: true, onClick: () => reset() },
        { label: 'Menu principal', onClick: 'menu' },
      ],
    });
  }

  function onBeatTick() {
    beatCount++;
    beatFlash = 1.0;

    if (beatCount % 2 === 0) sound.kick();
    else sound.hat();

    if (flow >= 2 && beatCount % 2 === 0) {
      sound.bass(BASS_NOTES[(beatCount / 2) % BASS_NOTES.length]);
    }
    if (flow >= 4 || odActiveTimer > 0) {
      const arp = SCALE_NOTES[(beatCount * 2) % SCALE_NOTES.length];
      sound.tone(arp, { type: 'sine', duration: 0.14, gain: 0.065 });
    }

    // Arpège enemies dash ON THE BEAT
    for (const e of enemies) {
      if (e.kind === 'arpege') {
        const a = Math.atan2(player.y - e.y, player.x - e.x);
        e.burstVx = Math.cos(a) * (310 + wave * 12);
        e.burstVy = Math.sin(a) * (310 + wave * 12);
        e.burstTimer = 0.22;
        e.angle = a;
      }
    }

    // Beat pulse shockwave (upgrade OR Overdrive!)
    const pulseDmg = player.beatPulseDmg + (odActiveTimer > 0 ? 22 : 0);
    if (pulseDmg > 0) {
      rings.push({
        x: player.x,
        y: player.y,
        r: 18,
        maxR: odActiveTimer > 0 ? 210 : 145,
        color: odActiveTimer > 0 ? '#fbbf24' : '#34d399',
        life: 0.32,
        maxLife: 0.32,
      });
      const rad = odActiveTimer > 0 ? 210 : 145;
      for (const e of enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) < rad) {
          damageEnemy(e, pulseDmg, odActiveTimer > 0);
        }
      }
    }
  }

  function step(dt) {
    if (paused || gameOver) return;

    const enemyDt = odActiveTimer > 0 ? dt * 0.48 : dt;
    if (odActiveTimer > 0) {
      odActiveTimer = Math.max(0, odActiveTimer - dt);
      if (Math.floor((odActiveTimer + dt) * 5) !== Math.floor(odActiveTimer * 5)) syncHud();
    }

    // Beat clock
    const beatDur = 60 / bpm;
    beatTimer += dt;
    if (beatTimer >= beatDur) {
      beatTimer -= beatDur;
      onBeatTick();
    }
    beatFlash = Math.max(0, beatFlash - dt * 3.8);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);

    if (flow > 1 && odActiveTimer <= 0) {
      flowDecay -= dt;
      if (flowDecay <= 0) {
        flow = Math.max(1, flow - 1);
        flowDecay = 3.2;
        syncHud();
      }
    }

    // Wave progression
    waveTimer += dt;
    if (waveTimer >= 18) {
      waveTimer = 0;
      wave++;
      bpm = Math.min(152, 118 + (wave - 1) * 3);
      addPopup(W / 2, 54, `VAGUE ${wave}`, '#34d399');
      syncHud();
    }

    // Spawner
    spawnTimer -= enemyDt;
    if (spawnTimer <= 0) {
      const cap = Math.min(30, 7 + wave * 3);
      if (enemies.length < cap) {
        if (wave % 3 === 0 && bossSpawnedForWave < wave) {
          bossSpawnedForWave = wave;
          spawnBossForWave(wave);
        } else {
          spawnEnemy();
        }
      }
      spawnTimer = Math.max(0.36, 1.4 - wave * 0.09);
    }

    // Player movement
    if (player.dashCd > 0) player.dashCd -= dt;
    if (player.invuln > 0) player.invuln -= dt;

    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      player.x += player.dashVx * dt;
      player.y += player.dashVy * dt;
      if (Math.random() < 0.75) {
        particles.push({ x: player.x, y: player.y, vx: 0, vy: 0, r: 9, life: 0.18, maxLife: 0.18, color: odActiveTimer > 0 ? '#fbbf24' : '#34d399' });
      }
    } else {
      let mx = 0;
      let my = 0;
      if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) mx -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
      if (keys['ArrowUp'] || keys['KeyW'] || keys['KeyZ']) my -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) my += 1;
      if (mx !== 0 && my !== 0) {
        mx *= Math.SQRT1_2;
        my *= Math.SQRT1_2;
      }
      player.x += mx * player.speed * dt;
      player.y += my * player.speed * dt;
    }

    player.x = Math.max(22, Math.min(W - 22, player.x));
    player.y = Math.max(22, Math.min(H - 22, player.y));

    if (mouse.active) {
      player.aimAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    } else if (enemies.length > 0) {
      let best = enemies[0];
      let bestD = Infinity;
      for (const e of enemies) {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < bestD) { bestD = d; best = e; }
      }
      player.aimAngle = Math.atan2(best.y - player.y, best.x - player.x);
    }

    // Firing (2x faster in Overdrive!)
    player.fireCd -= dt;
    const effectiveInterval = odActiveTimer > 0 ? player.fireInterval * 0.52 : player.fireInterval;
    if (player.fireCd <= 0 && (mouse.down || enemies.length > 0)) {
      player.fireCd = effectiveInterval;
      firePlayerShot(false);
    }

    // Orbitals
    player.orbitAngle += dt * 3.6;
    if (player.orbitals > 0) {
      for (let i = 0; i < player.orbitals; i++) {
        const a = player.orbitAngle + (i / player.orbitals) * Math.PI * 2;
        const ox = player.x + Math.cos(a) * 58;
        const oy = player.y + Math.sin(a) * 58;
        for (const e of enemies) {
          if (!e.dead && Math.hypot(e.x - ox, e.y - oy) < e.r + 10) {
            damageEnemy(e, 34 * dt * 6, false);
          }
        }
      }
    }

    // Player bullets (with piercing!)
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.x < 8 || b.x > W - 8) {
        if (b.bouncesLeft > 0) {
          b.vx *= -1;
          b.x = Math.max(8, Math.min(W - 8, b.x));
          b.bouncesLeft--;
        } else {
          bullets.splice(i, 1);
          continue;
        }
      }
      if (b.y < 8 || b.y > H - 8) {
        if (b.bouncesLeft > 0) {
          b.vy *= -1;
          b.y = Math.max(8, Math.min(H - 8, b.y));
          b.bouncesLeft--;
        } else {
          bullets.splice(i, 1);
          continue;
        }
      }
      if (b.life <= 0) {
        bullets.splice(i, 1);
        continue;
      }

      let consumed = false;
      for (const e of enemies) {
        if (!e.dead && !b.hitIds.has(e.id) && Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
          b.hitIds.add(e.id);
          damageEnemy(e, b.dmg, b.isCrit);
          spawnParticles(b.x, b.y, b.color, 5, 110);
          if (b.pierceLeft > 0) {
            b.pierceLeft--;
          } else {
            consumed = true;
            break;
          }
        }
      }
      if (consumed) bullets.splice(i, 1);
    }

    // Enemies update
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.dead) {
        enemies.splice(i, 1);
        continue;
      }
      if (e.hitFlash > 0) e.hitFlash -= dt;
      const dx = player.x - e.x;
      const dy = player.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.angle += enemyDt * (e.isBoss ? 1.4 : 2.5);

      if (e.kind === 'shieldOrb') {
        const parent = enemies.find((x) => x.id === e.parentId && !x.dead);
        if (!parent) {
          e.dead = true;
          continue;
        }
        const oa = performance.now() * 0.0022 + e.orbitOffset;
        e.x = parent.x + Math.cos(oa) * 68;
        e.y = parent.y + Math.sin(oa) * 68;
      } else if (e.kind === 'arpege') {
        if (e.burstTimer > 0) {
          e.burstTimer -= enemyDt;
          e.x += e.burstVx * enemyDt;
          e.y += e.burstVy * enemyDt;
        } else {
          e.x += (dx / dist) * e.speed * enemyDt;
          e.y += (dy / dist) * e.speed * enemyDt;
        }
      } else if (e.kind === 'dissonance') {
        const nx = dx / dist;
        const ny = dy / dist;
        if (dist > 220) {
          e.x += nx * e.speed * enemyDt;
          e.y += ny * e.speed * enemyDt;
        }
        e.chargeTimer -= enemyDt;
        if (e.chargeTimer > 0.45) {
          e.aimAngle = Math.atan2(dy, dx);
        }
        if (e.chargeTimer <= 0) {
          e.chargeTimer = 2.4;
          // Fires 3 fast aligned lance bolts
          for (let k = 0; k < 3; k++) {
            const sp = 290 + k * 55;
            enemyBullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(e.aimAngle) * sp,
              vy: Math.sin(e.aimAngle) * sp,
              r: 5.5,
              color: '#f43f5e',
            });
          }
        }
      } else if (e.kind === 'tremolo') {
        const nx = dx / dist;
        const ny = dy / dist;
        const radial = dist > 200 ? 1 : dist < 140 ? -0.6 : 0;
        e.x += (nx * radial - ny * 0.7) * e.speed * enemyDt;
        e.y += (ny * radial + nx * 0.7) * e.speed * enemyDt;
        e.shootCd -= enemyDt;
        if (e.shootCd <= 0) {
          e.shootCd = 2.0;
          const a = Math.atan2(dy, dx);
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, r: 6, color: '#38bdf8' });
        }
      } else if (e.kind === 'crescendo') {
        e.x += (dx / dist) * e.speed * enemyDt;
        e.y += (dy / dist) * e.speed * enemyDt;
        e.shootCd -= enemyDt;
        if (e.shootCd <= 0) {
          e.shootCd = 1.6;
          for (let s = 0; s < 8; s++) {
            const a = e.angle + (s / 8) * Math.PI * 2;
            enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 195, vy: Math.sin(a) * 195, r: 6.5, color: '#f59e0b' });
          }
        }
      } else if (e.kind === 'polyrythme') {
        e.x += (dx / dist) * e.speed * enemyDt;
        e.y += (dy / dist) * e.speed * enemyDt;
        e.shootCd -= enemyDt;
        if (e.shootCd <= 0) {
          e.shootCd = 0.62;
          e.spiralAngle += 0.45;
          for (let s = 0; s < 4; s++) {
            const a = e.spiralAngle + (s / 4) * Math.PI * 2;
            enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 205, vy: Math.sin(a) * 205, r: 6, color: '#38bdf8' });
          }
        }
      } else if (e.kind === 'symphonia') {
        // Hover smoothly near center/player
        const tx = W / 2 + Math.cos(e.angle * 0.7) * 180;
        const ty = H / 2 + Math.sin(e.angle * 0.9) * 110;
        e.x += (tx - e.x) * 1.4 * enemyDt;
        e.y += (ty - e.y) * 1.4 * enemyDt;
        e.shootCd -= enemyDt;
        e.summonCd -= enemyDt;
        if (e.shootCd <= 0) {
          e.shootCd = 1.15;
          const spokes = 10;
          for (let s = 0; s < spokes; s++) {
            const a = e.angle * 1.3 + (s / spokes) * Math.PI * 2;
            enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, r: 6.5, color: '#fb7185' });
          }
        }
        if (e.summonCd <= 0 && enemies.length < 22) {
          e.summonCd = 5.5;
          spawnEnemy('arpege');
        }
      } else {
        e.x += (dx / dist) * e.speed * enemyDt;
        e.y += (dy / dist) * e.speed * enemyDt;
      }

      if (player.invuln <= 0 && Math.hypot(player.x - e.x, player.y - e.y) < e.r + player.r - 2) {
        hurtPlayer();
      }
    }

    // Enemy bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      eb.x += eb.vx * enemyDt;
      eb.y += eb.vy * enemyDt;
      if (eb.x < -20 || eb.x > W + 20 || eb.y < -20 || eb.y > H + 20) {
        enemyBullets.splice(i, 1);
        continue;
      }
      if (player.invuln <= 0 && Math.hypot(eb.x - player.x, eb.y - player.y) < eb.r + player.r - 2) {
        enemyBullets.splice(i, 1);
        hurtPlayer();
      }
    }

    // Gems magnet & pickup
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      const dx = player.x - g.x;
      const dy = player.y - g.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < player.magnetR) {
        g.x += (dx / d) * 380 * dt;
        g.y += (dy / d) * 380 * dt;
      }
      if (d < player.r + 12) {
        player.xp += g.xp;
        gems.splice(i, 1);
        if (player.xp >= player.xpNext) {
          player.xp -= player.xpNext;
          player.level++;
          player.xpNext = Math.round(player.xpNext * 1.36 + 25);
          openUpgradeModal();
          return;
        }
      }
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      rings[i].life -= dt;
      if (rings[i].life <= 0) rings.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 32 * dt;
      popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
  }

  function hurtPlayer() {
    player.hp -= 1;
    player.invuln = 1.05;
    flow = 1;
    screenShake = 0.25;
    sound.fail();
    spawnParticles(player.x, player.y, '#fb7185', 22, 220);
    syncHud();
    if (player.hp <= 0) triggerGameOver();
  }

  function draw() {
    ctx.save();
    ctx.scale(canvas.width / W, canvas.height / H);

    if (screenShake > 0) {
      const mag = screenShake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    ctx.fillStyle = odActiveTimer > 0 ? '#14110b' : '#0c0f15';
    ctx.fillRect(0, 0, W, H);

    const beatDur = 60 / bpm;
    const beatProg = beatTimer / beatDur;
    ctx.save();
    ctx.strokeStyle = odActiveTimer > 0
      ? `rgba(251, 191, 36, ${0.12 + beatFlash * 0.16})`
      : `rgba(251, 113, 133, ${0.06 + beatFlash * 0.12})`;
    ctx.lineWidth = 1.5;
    for (let k = 1; k <= 4; k++) {
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, k * 82 + beatFlash * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    const syncDist = Math.min(beatTimer, beatDur - beatTimer);
    const inSync = syncDist <= 0.14 || odActiveTimer > 0;
    ctx.strokeStyle = inSync ? 'rgba(251, 191, 36, 0.78)' : 'rgba(52, 211, 153, 0.24)';
    ctx.lineWidth = inSync ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 20 + (1 - beatProg) * 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    for (const rg of rings) {
      const t = 1 - rg.life / rg.maxLife;
      const rad = rg.r + (rg.maxR - rg.r) * t;
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const g of gems) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = g.color;
      ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.restore();
    }

    for (const b of bullets) {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const eb of enemyBullets) {
      ctx.fillStyle = eb.color;
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Enemies
    for (const e of enemies) {
      // Dissonance aim telegraph
      if (e.kind === 'dissonance' && e.chargeTimer < 0.7) {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.35 + (0.7 - e.chargeTimer)})`;
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(e.aimAngle) * 320, e.y + Math.sin(e.aimAngle) * 320);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
      ctx.beginPath();
      const sides = e.kind === 'staccato' ? 3
        : e.kind === 'arpege' ? 3
        : e.kind === 'tremolo' ? 4
        : e.kind === 'dissonance' ? 5
        : e.kind === 'basse' ? 6
        : e.kind === 'symphonia' ? 10
        : 8;
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const rad = e.kind === 'symphonia' && s % 2 === 1 ? e.r * 0.68 : e.r;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (e.isBoss) {
        const bw = 96;
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(e.x - bw / 2, e.y - e.r - 16, bw, 7);
        ctx.fillStyle = e.color;
        ctx.fillRect(e.x - bw / 2, e.y - e.r - 16, bw * Math.max(0, e.hp / e.maxHp), 7);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(e.bossName, e.x, e.y - e.r - 22);
      }
    }

    if (player.orbitals > 0) {
      for (let i = 0; i < player.orbitals; i++) {
        const a = player.orbitAngle + (i / player.orbitals) * Math.PI * 2;
        const ox = player.x + Math.cos(a) * 58;
        const oy = player.y + Math.sin(a) * 58;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(ox, oy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.aimAngle);
    if (player.invuln > 0 && Math.floor(player.invuln * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.fillStyle = odActiveTimer > 0 ? '#fbbf24' : '#34d399';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -12);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.arc(2, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const pop of popups) {
      ctx.fillStyle = pop.color;
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = '700 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    // Dual Bottom Meters: Resonance XP (left) + Overdrive (right)
    const barW = 240;
    const gap = 24;
    const leftX = W / 2 - barW - gap / 2;
    const rightX = W / 2 + gap / 2;
    const barY = H - 20;

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(leftX, barY, barW, 8);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(leftX, barY, barW * Math.min(1, player.xp / player.xpNext), 8);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(rightX, barY, barW, 8);
    const odRatio = odActiveTimer > 0 ? odActiveTimer / player.odDuration : overdrive / 100;
    ctx.fillStyle = overdrive >= 100 || odActiveTimer > 0 ? '#fbbf24' : '#f59e0b';
    ctx.fillRect(rightX, barY, barW * Math.min(1, odRatio), 8);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`RÉSONANCE NIV.${player.level}`, leftX + barW / 2, barY - 7);
    ctx.fillStyle = overdrive >= 100 || odActiveTimer > 0 ? '#fbbf24' : '#94a3b8';
    ctx.fillText(
      odActiveTimer > 0 ? `★ OVERDRIVE ACTIF ★` : overdrive >= 100 ? `OVERDRIVE PRÊT [F / CLIC D]` : `OVERDRIVE ${Math.floor(overdrive)}%`,
      rightX + barW / 2,
      barY - 7,
    );

    ctx.restore();
  }

  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  function onPointerMove(e) {
    const pt = toLogical(e);
    mouse.x = pt.x;
    mouse.y = pt.y;
    mouse.active = true;
  }

  function onPointerDown(e) {
    const pt = toLogical(e);
    mouse.x = pt.x;
    mouse.y = pt.y;
    mouse.active = true;
    if (e.button === 2) {
      triggerOverdrive();
      return;
    }
    mouse.down = true;
    if (!paused && !gameOver && isOnBeat()) {
      flow = Math.min(8, flow + 1);
      flowDecay = 4.2;
      gainOverdrive(10);
      firePlayerShot(true);
      sound.syncBurst();
      addPopup(player.x, player.y - 22, `SYNC SHOT x${flow}`, '#fbbf24');
      syncHud();
    }
  }

  function onPointerUp() {
    mouse.down = false;
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
    if (e.code === 'KeyF') triggerOverdrive();
    if (e.code === 'KeyR') reset();
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let last = performance.now();
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  reset();
  rafId = requestAnimationFrame(loop);

  return {
    restart: () => reset(),
    selectLevel: () => {},
    setVirtualKey: (code, pressed) => {
      if (pressed && !keys[code] && code === 'Space') triggerDash();
      if (pressed && !keys[code] && code === 'KeyF') triggerOverdrive();
      keys[code] = pressed;
    },
    destroy: () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
