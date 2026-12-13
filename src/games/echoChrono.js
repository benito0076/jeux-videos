// Écho-Chrono — Temporal Clone Puzzle-Action Game (10 Chambers + Boss)
// Logical resolution: 960 x 600

const W = 960;
const H = 600;
const PLAYER_R = 14;
const SPEED = 248;

function makeBorderWalls() {
  return [
    { x: 0, y: 0, w: W, h: 22 },
    { x: 0, y: H - 22, w: W, h: 22 },
    { x: 0, y: 0, w: 22, h: H },
    { x: W - 22, y: 0, w: 22, h: H },
  ];
}

const LEVELS = [
  {
    name: 'Premier Reflet',
    hint: 'Marchez sur la plaque ambre, appuyez sur ESPACE pour créer un Écho, puis traversez la porte.',
    maxEchoes: 1,
    spawn: { x: 120, y: 300 },
    exit: { x: 830, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 630, y: 22, w: 24, h: 198 },
      { x: 630, y: 380, w: 24, h: 198 },
    ],
    plates: [{ id: 'p1', x: 340, y: 150, r: 24, color: '#f59e0b' }],
    gates: [{ id: 'g1', x: 630, y: 220, w: 24, h: 160, reqPlates: ['p1'], color: '#f59e0b' }],
    sensors: [],
    lasers: [],
    drones: [],
    warps: [],
    shards: [],
  },
  {
    name: 'Double Serrure',
    hint: 'Deux plaques doivent être pressées en même temps. Créez 2 Échos successifs avec ESPACE.',
    maxEchoes: 2,
    spawn: { x: 115, y: 300 },
    exit: { x: 840, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 455, y: 235, w: 36, h: 130 },
      { x: 650, y: 22, w: 24, h: 188 },
      { x: 650, y: 390, w: 24, h: 188 },
    ],
    plates: [
      { id: 'p1', x: 330, y: 135, r: 24, color: '#f59e0b' },
      { id: 'p2', x: 330, y: 465, r: 24, color: '#2dd4bf' },
    ],
    gates: [{ id: 'g1', x: 650, y: 210, w: 24, h: 180, reqPlates: ['p1', 'p2'], color: '#2dd4bf' }],
    sensors: [],
    lasers: [],
    drones: [],
    warps: [],
    shards: [{ id: 's1', x: 473, y: 130 }],
  },
  {
    name: 'Bouclier Temporel',
    hint: 'Le faisceau optique verrouille la porte tant qu’il atteint son récepteur. Placez un Écho dans le rayon pour le couper !',
    maxEchoes: 1,
    spawn: { x: 115, y: 300 },
    exit: { x: 840, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 640, y: 22, w: 24, h: 198 },
      { x: 640, y: 380, w: 24, h: 198 },
      { x: 280, y: 22, w: 20, h: 150 },
      { x: 280, y: 428, w: 20, h: 150 },
    ],
    plates: [],
    gates: [{ id: 'g1', x: 640, y: 220, w: 24, h: 160, reqSensorsBroken: ['sen1'], color: '#2dd4bf' }],
    sensors: [{ id: 'sen1', x1: 450, y1: 28, x2: 450, y2: 572, color: '#2dd4bf' }],
    lasers: [],
    drones: [],
    warps: [],
    shards: [{ id: 's1', x: 450, y: 470 }],
  },
  {
    name: 'Relais de Phase',
    hint: 'Chaîne temporelle : l’Écho 1 ouvre la 1re porte pour que l’Écho 2 atteigne la 2e plaque.',
    maxEchoes: 2,
    spawn: { x: 105, y: 300 },
    exit: { x: 850, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 350, y: 22, w: 24, h: 198 },
      { x: 350, y: 380, w: 24, h: 198 },
      { x: 660, y: 22, w: 24, h: 198 },
      { x: 660, y: 380, w: 24, h: 198 },
    ],
    plates: [
      { id: 'p1', x: 200, y: 135, r: 24, color: '#f59e0b' },
      { id: 'p2', x: 515, y: 465, r: 24, color: '#2dd4bf' },
    ],
    gates: [
      { id: 'g1', x: 350, y: 220, w: 24, h: 160, reqPlates: ['p1'], color: '#f59e0b' },
      { id: 'g2', x: 660, y: 220, w: 24, h: 160, reqPlates: ['p2'], color: '#2dd4bf' },
    ],
    sensors: [],
    lasers: [],
    drones: [],
    warps: [],
    shards: [{ id: 's1', x: 515, y: 130 }],
  },
  {
    name: 'La Croisée des Ombres',
    hint: 'Désactivez le laser rouge avec la plaque ambre, évitez les drones et récupérez le cristal.',
    maxEchoes: 2,
    spawn: { x: 95, y: 300 },
    exit: { x: 865, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 745, y: 22, w: 24, h: 198 },
      { x: 745, y: 380, w: 24, h: 198 },
    ],
    plates: [
      { id: 'p1', x: 185, y: 120, r: 23, color: '#f59e0b' },
      { id: 'p2', x: 625, y: 125, r: 23, color: '#2dd4bf' },
    ],
    gates: [{ id: 'g1', x: 745, y: 220, w: 24, h: 160, reqPlates: ['p2'], color: '#2dd4bf' }],
    sensors: [],
    lasers: [{ id: 'l1', x1: 440, y1: 26, x2: 440, y2: 574, offPlate: 'p1' }],
    drones: [
      { x1: 315, y1: 90, x2: 315, y2: 510, speed: 1.4, r: 15, phase: 0 },
      { x1: 550, y1: 510, x2: 550, y2: 90, speed: 1.55, r: 15, phase: 1.2 },
    ],
    warps: [],
    shards: [{ id: 's1', x: 440, y: 485 }],
  },
  {
    name: 'Paradoxe Final',
    hint: 'Trois Échos, trois verrous : plaque ambre, faisceau optique à couper et plaque finale.',
    maxEchoes: 3,
    spawn: { x: 90, y: 300 },
    exit: { x: 875, y: 300, r: 25 },
    walls: [
      ...makeBorderWalls(),
      { x: 295, y: 22, w: 22, h: 202 },
      { x: 295, y: 376, w: 22, h: 202 },
      { x: 585, y: 22, w: 22, h: 202 },
      { x: 585, y: 376, w: 22, h: 202 },
      { x: 775, y: 22, w: 22, h: 208 },
      { x: 775, y: 370, w: 22, h: 208 },
    ],
    plates: [
      { id: 'p1', x: 175, y: 120, r: 23, color: '#f59e0b' },
      { id: 'p2', x: 690, y: 125, r: 23, color: '#fb7185' },
    ],
    gates: [
      { id: 'g1', x: 295, y: 224, w: 22, h: 152, reqPlates: ['p1'], color: '#f59e0b' },
      { id: 'g2', x: 585, y: 224, w: 22, h: 152, reqSensorsBroken: ['sen1'], color: '#2dd4bf' },
      { id: 'g3', x: 775, y: 230, w: 22, h: 140, reqPlates: ['p2'], color: '#fb7185' },
    ],
    sensors: [{ id: 'sen1', x1: 450, y1: 28, x2: 450, y2: 572, color: '#2dd4bf' }],
    lasers: [],
    drones: [{ x1: 365, y1: 300, x2: 535, y2: 300, speed: 1.8, r: 14, phase: 0 }],
    warps: [],
    shards: [
      { id: 's1', x: 450, y: 495 },
      { id: 's2', x: 690, y: 475 },
    ],
  },
  // === NEW EXPANSION CHAMBERS ===
  {
    name: 'Saut Quantique',
    hint: 'NOUVEAU : Les Téléporteurs de Phase relient deux chambres scellées ! Envoyez un Écho dans le caveau supérieur.',
    maxEchoes: 2,
    spawn: { x: 110, y: 460 },
    exit: { x: 850, y: 460, r: 26 },
    walls: [
      ...makeBorderWalls(),
      // Sealed horizontal divider separating upper vault and lower hall
      { x: 22, y: 270, w: 916, h: 24 },
      // Lower exit wall
      { x: 670, y: 294, w: 24, h: 86 },
      { x: 670, y: 510, w: 24, h: 68 },
      // Vault internal wall
      { x: 480, y: 22, w: 24, h: 140 },
    ],
    plates: [
      { id: 'p1', x: 760, y: 145, r: 24, color: '#38bdf8' },
      { id: 'p2', x: 350, y: 460, r: 24, color: '#f59e0b' },
    ],
    gates: [
      { id: 'g1', x: 670, y: 380, w: 24, h: 130, reqPlates: ['p1', 'p2'], color: '#38bdf8' },
    ],
    sensors: [],
    lasers: [],
    drones: [
      { x1: 590, y1: 75, x2: 590, y2: 225, speed: 1.8, r: 14, phase: 0 },
    ],
    warps: [
      { id: 'w1', x1: 165, y1: 355, x2: 165, y2: 145, r: 22, color: '#38bdf8' },
    ],
    shards: [{ id: 's1', x: 350, y: 145 }],
  },
  {
    name: 'Miroir Brisé',
    hint: 'Coupez les deux faisceaux optiques tout en téléportant un Écho derrière le laser rouge.',
    maxEchoes: 3,
    spawn: { x: 95, y: 300 },
    exit: { x: 865, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 710, y: 22, w: 24, h: 198 },
      { x: 710, y: 380, w: 24, h: 198 },
      { x: 250, y: 22, w: 22, h: 170 },
      { x: 250, y: 408, w: 22, h: 170 },
    ],
    plates: [
      { id: 'p1', x: 140, y: 110, r: 22, color: '#f59e0b' },
    ],
    gates: [
      { id: 'g1', x: 710, y: 220, w: 24, h: 160, reqSensorsBroken: ['sen1', 'sen2'], color: '#2dd4bf' },
    ],
    sensors: [
      { id: 'sen1', x1: 370, y1: 28, x2: 370, y2: 572, color: '#2dd4bf' },
      { id: 'sen2', x1: 595, y1: 28, x2: 595, y2: 572, color: '#38bdf8' },
    ],
    lasers: [
      { id: 'l1', x1: 485, y1: 26, x2: 485, y2: 574, offPlate: 'p1' },
    ],
    drones: [
      { x1: 315, y1: 110, x2: 650, y2: 110, speed: 1.5, r: 14, phase: 0.5 },
    ],
    warps: [
      { id: 'w1', x1: 140, y1: 495, x2: 540, y2: 495, r: 21, color: '#38bdf8' },
    ],
    shards: [
      { id: 's1', x: 370, y: 490 },
      { id: 's2', x: 595, y: 295 },
    ],
  },
  {
    name: 'Horloge Infernale',
    hint: 'Synchronisez 3 Échos à travers téléporteurs et drones croisés pour ouvrir la salle du Gardien.',
    maxEchoes: 3,
    spawn: { x: 95, y: 300 },
    exit: { x: 870, y: 300, r: 26 },
    walls: [
      ...makeBorderWalls(),
      { x: 335, y: 22, w: 22, h: 198 },
      { x: 335, y: 380, w: 22, h: 198 },
      { x: 645, y: 22, w: 22, h: 198 },
      { x: 645, y: 380, w: 22, h: 198 },
      { x: 475, y: 255, w: 50, h: 90 },
    ],
    plates: [
      { id: 'p1', x: 205, y: 115, r: 23, color: '#f59e0b' },
      { id: 'p2', x: 500, y: 115, r: 23, color: '#2dd4bf' },
      { id: 'p3', x: 500, y: 485, r: 23, color: '#fb7185' },
    ],
    gates: [
      { id: 'g1', x: 335, y: 220, w: 22, h: 160, reqPlates: ['p1'], color: '#f59e0b' },
      { id: 'g2', x: 645, y: 220, w: 22, h: 160, reqPlates: ['p2', 'p3'], color: '#fb7185' },
    ],
    sensors: [],
    lasers: [],
    drones: [
      { x1: 410, y1: 80, x2: 410, y2: 520, speed: 1.75, r: 14, phase: 0 },
      { x1: 585, y1: 520, x2: 585, y2: 80, speed: 1.9, r: 14, phase: 1.6 },
    ],
    warps: [
      { id: 'w1', x1: 205, y1: 485, x2: 750, y2: 115, r: 20, color: '#38bdf8' },
    ],
    shards: [
      { id: 's1', x: 750, y: 485 },
    ],
  },
  {
    name: 'BOSS : Le Gardien Chrono',
    hint: 'BOSS : Activez les 3 plaques de surcharge EN MÊME TEMPS (avec 2 Échos + Vous) pour fissurer le Gardien ! (3 phases)',
    maxEchoes: 2,
    spawn: { x: 105, y: 300 },
    exit: { x: 480, y: 300, r: 28 },
    walls: [
      ...makeBorderWalls(),
      // Four protective cover pillars around the boss arena
      { x: 250, y: 145, w: 28, h: 75 },
      { x: 250, y: 380, w: 28, h: 75 },
      { x: 682, y: 145, w: 28, h: 75 },
      { x: 682, y: 380, w: 28, h: 75 },
    ],
    plates: [],
    gates: [],
    sensors: [],
    lasers: [],
    drones: [],
    warps: [
      { id: 'wb', x1: 110, y1: 115, x2: 850, y2: 485, r: 20, color: '#38bdf8' },
    ],
    shards: [],
    boss: {
      x: 480,
      y: 300,
      r: 46,
      maxHp: 3,
      phases: [
        {
          rotSpeed: 0.42,
          beamCount: 2,
          beamLen: 360,
          plates: [
            { id: 'bp1', x: 480, y: 95, r: 25, color: '#f59e0b' },
            { id: 'bp2', x: 760, y: 300, r: 25, color: '#2dd4bf' },
            { id: 'bp3', x: 480, y: 505, r: 25, color: '#fb7185' },
          ],
        },
        {
          rotSpeed: -0.58,
          beamCount: 3,
          beamLen: 390,
          plates: [
            { id: 'bp1', x: 210, y: 95, r: 24, color: '#f59e0b' },
            { id: 'bp2', x: 770, y: 110, r: 24, color: '#2dd4bf' },
            { id: 'bp3', x: 770, y: 495, r: 24, color: '#fb7185' },
          ],
        },
        {
          rotSpeed: 0.72,
          beamCount: 4,
          beamLen: 410,
          plates: [
            { id: 'bp1', x: 480, y: 88, r: 24, color: '#f59e0b' },
            { id: 'bp2', x: 830, y: 300, r: 24, color: '#2dd4bf' },
            { id: 'bp3', x: 215, y: 495, r: 24, color: '#fb7185' },
          ],
        },
      ],
    },
  },
];

function circleRectResolve(c, r) {
  const closestX = Math.max(r.x, Math.min(c.x, r.x + r.w));
  const closestY = Math.max(r.y, Math.min(c.y, r.y + r.h));
  const dx = c.x - closestX;
  const dy = c.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq < c.r * c.r) {
    const dist = Math.sqrt(distSq) || 0.001;
    const overlap = c.r - dist;
    c.x += (dx / dist) * overlap;
    c.y += (dy / dist) * overlap;
  }
}

function pointSegDist(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  const cx = x1 + t * vx;
  const cy = y1 + t * vy;
  return { dist: Math.hypot(px - cx, py - cy), t, cx, cy };
}

function rayRectHit(ox, oy, dx, dy, r) {
  let tmin = -Infinity;
  let tmax = Infinity;
  if (Math.abs(dx) > 1e-6) {
    const t1 = (r.x - ox) / dx;
    const t2 = (r.x + r.w - ox) / dx;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
  } else if (ox < r.x || ox > r.x + r.w) return null;

  if (Math.abs(dy) > 1e-6) {
    const t1 = (r.y - oy) / dy;
    const t2 = (r.y + r.h - oy) / dy;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
  } else if (oy < r.y || oy > r.y + r.h) return null;

  if (tmax < 0 || tmin > tmax || tmin < 0.001) return null;
  return tmin;
}

export function createEchoChronoGame({ canvas, sound, onHint, onHud, onOverlay, onLevelChange, onProgressSave }) {
  const ctx = canvas.getContext('2d');
  let rafId = null;
  let running = true;
  let levelIdx = 0;
  let clearedSet = new Set();

  const keys = {};
  let player = { x: 0, y: 0, r: PLAYER_R, vx: 0, vy: 0, warpCd: 0 };
  let echoes = [];
  let currentRecording = [];
  let loopTick = 0;
  let collectedShards = new Set();
  let particles = [];
  let ripple = 0;
  let levelWon = false;
  let lastPlateState = {};
  let trail = [];

  // Boss runtime state
  let bossHp = 0;
  let bossPhase = 0;
  let bossHitFlash = 0;
  let bossBeamFlash = 0;

  const ECHO_COLORS = ['#2dd4bf', '#38bdf8', '#fb923c'];

  function getLevel() {
    return LEVELS[levelIdx];
  }

  function getActivePlates() {
    const lv = getLevel();
    if (lv.boss && bossHp > 0) {
      return lv.boss.phases[Math.min(bossPhase, lv.boss.phases.length - 1)].plates;
    }
    return lv.plates;
  }

  function spawnParticles(x, y, color, count = 16, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        r: 2 + Math.random() * 3,
        color,
      });
    }
  }

  function resetLevel(idx = levelIdx, keepOverlayClosed = true) {
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const lv = getLevel();
    player = { x: lv.spawn.x, y: lv.spawn.y, r: PLAYER_R, vx: 0, vy: 0, warpCd: 0 };
    echoes = [];
    currentRecording = [];
    loopTick = 0;
    collectedShards = new Set();
    particles = [];
    trail = [];
    ripple = 0;
    levelWon = false;
    lastPlateState = {};
    bossHp = lv.boss ? lv.boss.maxHp : 0;
    bossPhase = 0;
    bossHitFlash = 0;
    bossBeamFlash = 0;

    if (keepOverlayClosed) onOverlay(null);
    onLevelChange(levelIdx, LEVELS.length, clearedSet);
    onHint?.(lv.hint);
    syncHud();
  }

  function triggerRewind(recordCurrent = true) {
    if (levelWon) return;
    const lv = getLevel();
    if (recordCurrent && currentRecording.length > 6) {
      echoes.push({
        frames: currentRecording.slice(),
        color: ECHO_COLORS[echoes.length % ECHO_COLORS.length],
      });
      while (echoes.length > lv.maxEchoes) {
        echoes.shift();
      }
      sound.rewind();
      ripple = 1.0;
      spawnParticles(player.x, player.y, '#f59e0b', 18, 130);
    } else {
      sound.fail();
    }
    player.x = lv.spawn.x;
    player.y = lv.spawn.y;
    player.warpCd = 0;
    currentRecording = [];
    trail = [];
    loopTick = 0;
    collectedShards = new Set();
    syncHud();
  }

  function clearEchoes() {
    if (levelWon) return;
    echoes = [];
    currentRecording = [];
    loopTick = 0;
    const lv = getLevel();
    player.x = lv.spawn.x;
    player.y = lv.spawn.y;
    player.warpCd = 0;
    collectedShards = new Set();
    trail = [];
    sound.click();
    syncHud();
  }

  function syncHud() {
    const lv = getLevel();
    const items = [
      { label: 'Salle', value: `${levelIdx + 1}/${LEVELS.length}` },
      { label: 'Échos', value: `${echoes.length}/${lv.maxEchoes}` },
      { label: 'Nom', value: lv.name },
    ];
    if (lv.boss) {
      items.push({ label: 'Gardien', value: bossHp > 0 ? `${'◆'.repeat(bossHp)}${'◇'.repeat(lv.boss.maxHp - bossHp)}` : 'Vaincu' });
    }
    onHud(items);
  }

  function getEchoPos(echo, tick) {
    if (!echo.frames.length) return { x: -100, y: -100 };
    const i = Math.min(tick, echo.frames.length - 1);
    return echo.frames[i];
  }

  function computeWorldState() {
    const lv = getLevel();
    const activePlates = getActivePlates();
    const actors = [
      { x: player.x, y: player.y, r: player.r, isPlayer: true },
      ...echoes.map((e) => {
        const p = getEchoPos(e, loopTick);
        return { x: p.x, y: p.y, r: PLAYER_R, isPlayer: false };
      }),
    ];

    // Plates
    const plateActive = {};
    for (const pl of activePlates) {
      let active = false;
      for (const a of actors) {
        if (Math.hypot(a.x - pl.x, a.y - pl.y) < pl.r + a.r * 0.65) {
          active = true;
          break;
        }
      }
      plateActive[pl.id] = active;
      if (lastPlateState[pl.id] !== undefined && lastPlateState[pl.id] !== active) {
        sound.plate(active);
      }
      lastPlateState[pl.id] = active;
    }

    // Sensors
    const sensorState = {};
    for (const s of lv.sensors) {
      let bestT = 1;
      let broken = false;
      for (const a of actors) {
        const res = pointSegDist(a.x, a.y, s.x1, s.y1, s.x2, s.y2);
        if (res.dist < a.r + 4 && res.t < bestT) {
          bestT = res.t;
          broken = true;
        }
      }
      sensorState[s.id] = {
        broken,
        endX: s.x1 + (s.x2 - s.x1) * bestT,
        endY: s.y1 + (s.y2 - s.y1) * bestT,
      };
    }

    // Gates
    const gateOpen = {};
    for (const g of lv.gates) {
      let open = true;
      if (g.reqPlates) {
        for (const pid of g.reqPlates) {
          if (!plateActive[pid]) open = false;
        }
      }
      if (g.reqSensorsBroken) {
        for (const sid of g.reqSensorsBroken) {
          if (!sensorState[sid] || !sensorState[sid].broken) open = false;
        }
      }
      gateOpen[g.id] = open;
    }

    // Lasers
    const laserState = {};
    for (const l of lv.lasers) {
      const off = l.offPlate && plateActive[l.offPlate];
      let endX = l.x2;
      let endY = l.y2;
      if (!off) {
        let bestT = 1;
        for (const a of actors) {
          if (a.isPlayer) continue;
          const res = pointSegDist(a.x, a.y, l.x1, l.y1, l.x2, l.y2);
          if (res.dist < a.r + 3 && res.t < bestT) bestT = res.t;
        }
        endX = l.x1 + (l.x2 - l.x1) * bestT;
        endY = l.y1 + (l.y2 - l.y1) * bestT;
      }
      laserState[l.id] = { off, endX, endY };
    }

    // Drones
    const dronePos = lv.drones.map((d) => {
      const t = 0.5 + 0.5 * Math.sin((loopTick / 60) * d.speed + (d.phase || 0));
      return {
        x: d.x1 + (d.x2 - d.x1) * t,
        y: d.y1 + (d.y2 - d.y1) * t,
        r: d.r,
      };
    });

    // Boss rotating clock-hand beams (blocked by walls & echoes!)
    const bossBeams = [];
    if (lv.boss && bossHp > 0) {
      const ph = lv.boss.phases[Math.min(bossPhase, lv.boss.phases.length - 1)];
      const baseAngle = (loopTick / 60) * ph.rotSpeed + 0.4;
      for (let i = 0; i < ph.beamCount; i++) {
        const ang = baseAngle + (i / ph.beamCount) * Math.PI * 2;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        let maxDist = ph.beamLen;
        for (const w of lv.walls) {
          const t = rayRectHit(lv.boss.x, lv.boss.y, dx, dy, w);
          if (t !== null && t < maxDist) maxDist = t;
        }
        // Echoes also shield against boss clock hands!
        for (const a of actors) {
          if (a.isPlayer) continue;
          const res = pointSegDist(
            a.x,
            a.y,
            lv.boss.x,
            lv.boss.y,
            lv.boss.x + dx * maxDist,
            lv.boss.y + dy * maxDist,
          );
          if (res.dist < a.r + 4) {
            maxDist = Math.min(maxDist, res.t * maxDist);
          }
        }
        bossBeams.push({
          x1: lv.boss.x + dx * (lv.boss.r - 4),
          y1: lv.boss.y + dy * (lv.boss.r - 4),
          x2: lv.boss.x + dx * maxDist,
          y2: lv.boss.y + dy * maxDist,
        });
      }
    }

    return { actors, activePlates, plateActive, sensorState, gateOpen, laserState, dronePos, bossBeams };
  }

  function step(dt) {
    if (levelWon) return;
    const lv = getLevel();

    if (player.warpCd > 0) player.warpCd -= dt;
    if (bossHitFlash > 0) bossHitFlash = Math.max(0, bossHitFlash - dt * 2.5);
    if (bossBeamFlash > 0) bossBeamFlash = Math.max(0, bossBeamFlash - dt * 2);

    // Movement input
    let ix = 0;
    let iy = 0;
    if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) ix -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) ix += 1;
    if (keys['ArrowUp'] || keys['KeyW'] || keys['KeyZ']) iy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) iy += 1;
    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    player.x += ix * SPEED * dt;
    player.y += iy * SPEED * dt;

    const st = computeWorldState();

    // Collide with walls + closed gates + living boss body
    for (const w of lv.walls) circleRectResolve(player, w);
    for (const g of lv.gates) {
      if (!st.gateOpen[g.id]) circleRectResolve(player, g);
    }
    if (lv.boss && bossHp > 0) {
      const dx = player.x - lv.boss.x;
      const dy = player.y - lv.boss.y;
      const d = Math.hypot(dx, dy) || 1;
      const minD = player.r + lv.boss.r + 2;
      if (d < minD) {
        player.x = lv.boss.x + (dx / d) * minD;
        player.y = lv.boss.y + (dy / d) * minD;
      }
    }

    // Phase Warps
    if (lv.warps && player.warpCd <= 0) {
      for (const wp of lv.warps) {
        if (Math.hypot(player.x - wp.x1, player.y - wp.y1) < wp.r) {
          player.x = wp.x2;
          player.y = wp.y2;
          player.warpCd = 0.55;
          sound.portalWarp();
          spawnParticles(wp.x2, wp.y2, wp.color, 14, 120);
          break;
        } else if (Math.hypot(player.x - wp.x2, player.y - wp.y2) < wp.r) {
          player.x = wp.x1;
          player.y = wp.y1;
          player.warpCd = 0.55;
          sound.portalWarp();
          spawnParticles(wp.x1, wp.y1, wp.color, 14, 120);
          break;
        }
      }
    }

    // Record position
    currentRecording.push({ x: player.x, y: player.y });
    if (currentRecording.length > 60 * 30) currentRecording.shift();
    loopTick++;

    // Trail
    trail.push({ x: player.x, y: player.y, life: 0.25 });
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }

    // Boss Overload Check!
    if (lv.boss && bossHp > 0 && st.activePlates.length > 0) {
      const allPressed = st.activePlates.every((pl) => st.plateActive[pl.id]);
      if (allPressed) {
        bossHp -= 1;
        bossPhase += 1;
        bossHitFlash = 1.0;
        bossBeamFlash = 1.0;
        sound.win();
        spawnParticles(lv.boss.x, lv.boss.y, '#fbbf24', 36, 260);
        // Reset echoes cleanly for next phase while preserving boss damage
        echoes = [];
        currentRecording = [];
        loopTick = 0;
        player.x = lv.spawn.x;
        player.y = lv.spawn.y;
        lastPlateState = {};
        if (bossHp <= 0) {
          onHint?.('Le Gardien Chrono est brisé ! Entrez dans le portail central pour achever la boucle.');
          spawnParticles(lv.boss.x, lv.boss.y, '#2dd4bf', 48, 280);
        } else {
          onHint?.(`Phase ${bossPhase + 1}/3 ! Nouvelles plaques de surcharge apparues — utilisez 2 Échos + Vous !`);
        }
        syncHud();
        return;
      }
    }

    // Shards pickup
    for (const sh of lv.shards) {
      if (collectedShards.has(sh.id)) continue;
      for (const a of st.actors) {
        if (Math.hypot(a.x - sh.x, a.y - sh.y) < a.r + 14) {
          collectedShards.add(sh.id);
          sound.bloom(collectedShards.size + 1);
          spawnParticles(sh.x, sh.y, '#fbbf24', 18, 120);
          break;
        }
      }
    }

    // Lethal lasers check
    for (const l of lv.lasers) {
      const ls = st.laserState[l.id];
      if (ls.off) continue;
      const res = pointSegDist(player.x, player.y, l.x1, l.y1, ls.endX, ls.endY);
      if (res.dist < player.r + 3) {
        spawnParticles(player.x, player.y, '#fb7185', 22, 180);
        triggerRewind(false);
        return;
      }
    }

    // Boss clock-hand laser hit check
    for (const bb of st.bossBeams) {
      const res = pointSegDist(player.x, player.y, bb.x1, bb.y1, bb.x2, bb.y2);
      if (res.dist < player.r + 3) {
        spawnParticles(player.x, player.y, '#fb7185', 22, 180);
        triggerRewind(false);
        return;
      }
    }

    // Drones check
    for (const dp of st.dronePos) {
      if (Math.hypot(player.x - dp.x, player.y - dp.y) < player.r + dp.r - 2) {
        spawnParticles(player.x, player.y, '#fb7185', 22, 180);
        triggerRewind(false);
        return;
      }
    }

    // Exit check
    const bossDone = !lv.boss || bossHp <= 0;
    const allShards = collectedShards.size >= lv.shards.length;
    if (bossDone && allShards && Math.hypot(player.x - lv.exit.x, player.y - lv.exit.y) < lv.exit.r + 4) {
      levelWon = true;
      clearedSet.add(levelIdx);
      sound.win();
      spawnParticles(lv.exit.x, lv.exit.y, '#2dd4bf', 36, 220);
      onProgressSave((d) => {
        d.echo.cleared = Math.max(d.echo.cleared, clearedSet.size);
        d.echo.total = LEVELS.length;
      });
      onLevelChange(levelIdx, LEVELS.length, clearedSet);

      const isLast = levelIdx >= LEVELS.length - 1;
      onOverlay({
        kicker: isLast ? 'Gardien Vaincu' : `Salle ${levelIdx + 1} terminée`,
        title: isLast ? 'Seigneur du Temps !' : lv.name,
        text: isLast
          ? 'Vous avez brisé le Gardien Chrono et maîtrisé les 10 chambres temporelles !'
          : 'Excellente synchronisation avec vos clones temporels.',
        actions: isLast
          ? [
              { label: 'Rejouer depuis la Salle 1', primary: true, onClick: () => resetLevel(0) },
              { label: 'Menu principal', onClick: 'menu' },
            ]
          : [
              { label: 'Salle suivante →', primary: true, onClick: () => resetLevel(levelIdx + 1) },
              { label: 'Rejouer', onClick: () => resetLevel(levelIdx) },
            ],
      });
    }

    // Particles & ripple
    if (ripple > 0) ripple = Math.max(0, ripple - dt * 2.4);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function draw() {
    const lv = getLevel();
    const st = computeWorldState();
    const time = performance.now() * 0.001;

    ctx.save();
    ctx.scale(canvas.width / W, canvas.height / H);

    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, W, H);

    // Subtle concentric horology rings
    ctx.strokeStyle = lv.boss ? 'rgba(251, 113, 133, 0.06)' : 'rgba(245, 158, 11, 0.045)';
    ctx.lineWidth = 1;
    for (let r = 80; r <= 340; r += 65) {
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Circuit lines
    ctx.save();
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -time * 22;
    for (const g of lv.gates) {
      const gx = g.x + g.w / 2;
      const gy = g.y + g.h / 2;
      if (g.reqPlates) {
        for (const pid of g.reqPlates) {
          const pl = st.activePlates.find((p) => p.id === pid);
          if (!pl) continue;
          const active = st.plateActive[pid];
          ctx.strokeStyle = active ? pl.color : 'rgba(255,255,255,0.12)';
          ctx.beginPath();
          ctx.moveTo(pl.x, pl.y);
          ctx.lineTo(gx, pl.y);
          ctx.lineTo(gx, gy);
          ctx.stroke();
        }
      }
      if (g.reqSensorsBroken) {
        for (const sid of g.reqSensorsBroken) {
          const s = lv.sensors.find((x) => x.id === sid);
          if (!s) continue;
          const ok = st.sensorState[sid]?.broken;
          ctx.strokeStyle = ok ? s.color : 'rgba(255,255,255,0.12)';
          ctx.beginPath();
          ctx.moveTo(s.x2, s.y2);
          ctx.lineTo(gx, s.y2);
          ctx.lineTo(gx, gy);
          ctx.stroke();
        }
      }
    }
    // Boss overload circuits from active plates to Boss core
    if (lv.boss && bossHp > 0) {
      for (const pl of st.activePlates) {
        const active = st.plateActive[pl.id];
        ctx.strokeStyle = active ? pl.color : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = active ? 3.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(pl.x, pl.y);
        ctx.lineTo(lv.boss.x, lv.boss.y);
        ctx.stroke();
      }
    }
    for (const l of lv.lasers) {
      if (!l.offPlate) continue;
      const pl = st.activePlates.find((p) => p.id === l.offPlate);
      if (!pl) continue;
      const active = st.plateActive[l.offPlate];
      ctx.strokeStyle = active ? '#f59e0b' : 'rgba(251, 113, 133, 0.25)';
      ctx.beginPath();
      ctx.moveTo(pl.x, pl.y);
      ctx.lineTo(l.x1, pl.y);
      ctx.lineTo(l.x1, l.y1);
      ctx.stroke();
    }
    ctx.restore();

    // Phase Warps
    for (const wp of lv.warps || []) {
      // Faint dotted tether
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(wp.x1, wp.y1);
      ctx.lineTo(wp.x2, wp.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const [wx, wy] of [[wp.x1, wp.y1], [wp.x2, wp.y2]]) {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(time * 2.2);
        ctx.strokeStyle = wp.color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([9, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, wp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.beginPath();
        ctx.arc(0, 0, wp.r * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Spawn pad
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lv.spawn.x, lv.spawn.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
    ctx.fill();

    // Plates
    for (const pl of st.activePlates) {
      const active = st.plateActive[pl.id];
      ctx.save();
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
      ctx.fillStyle = active ? pl.color : 'rgba(255,255,255,0.04)';
      ctx.globalAlpha = active ? 0.34 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = active ? 3 : 2;
      ctx.strokeStyle = pl.color;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, pl.r * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = active ? pl.color : 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.restore();
    }

    // Exit portal (hidden while boss is alive)
    const bossDone = !lv.boss || bossHp <= 0;
    if (bossDone) {
      const allShards = collectedShards.size >= lv.shards.length;
      ctx.save();
      ctx.translate(lv.exit.x, lv.exit.y);
      ctx.rotate(time * (allShards ? 1.4 : 0.3));
      ctx.strokeStyle = allShards ? '#2dd4bf' : '#64748b';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, lv.exit.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = allShards ? 'rgba(45, 212, 191, 0.22)' : 'rgba(100, 116, 139, 0.1)';
      ctx.beginPath();
      ctx.arc(0, 0, lv.exit.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Walls
    for (const w of lv.walls) {
      ctx.fillStyle = '#1b222e';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = 'rgba(244, 241, 234, 0.11)';
      ctx.lineWidth = 1;
      ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
    }

    // Gates
    for (const g of lv.gates) {
      const open = st.gateOpen[g.id];
      ctx.save();
      if (open) {
        ctx.strokeStyle = g.color;
        ctx.globalAlpha = 0.28;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(g.x + 2, g.y + 2, g.w - 4, g.h - 4);
      } else {
        ctx.fillStyle = g.color;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(g.x + 1, g.y + 1, g.w - 2, g.h - 2);
      }
      ctx.restore();
    }

    // Optical sensor beams
    for (const s of lv.sensors) {
      const ss = st.sensorState[s.id];
      ctx.save();
      ctx.strokeStyle = ss.broken ? '#2dd4bf' : '#f59e0b';
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(ss.endX, ss.endY);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(ss.endX, ss.endY);
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(s.x1, s.y1, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ss.broken ? '#2dd4bf' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(s.x2, s.y2, 7, 0, Math.PI * 2);
      ctx.fill();
      if (ss.broken) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ss.endX, ss.endY, 5 + Math.sin(time * 16) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Lethal lasers
    for (const l of lv.lasers) {
      const ls = st.laserState[l.id];
      ctx.save();
      ctx.fillStyle = ls.off ? '#475569' : '#fb7185';
      ctx.beginPath();
      ctx.arc(l.x1, l.y1, 7, 0, Math.PI * 2);
      ctx.arc(l.x2, l.y2, 7, 0, Math.PI * 2);
      ctx.fill();
      if (!ls.off) {
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(ls.endX, ls.endY);
        ctx.stroke();
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(ls.endX, ls.endY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Boss & Boss Rotating Clock-Hand Lasers
    if (lv.boss && bossHp > 0) {
      for (const bb of st.bossBeams) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.32)';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(bb.x1, bb.y1);
        ctx.lineTo(bb.x2, bb.y2);
        ctx.stroke();
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bb.x1, bb.y1);
        ctx.lineTo(bb.x2, bb.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Boss Core visual
      ctx.save();
      ctx.translate(lv.boss.x, lv.boss.y);
      ctx.rotate(time * (0.6 + bossPhase * 0.4));
      ctx.fillStyle = bossHitFlash > 0 ? '#fef3c7' : '#1e1b26';
      ctx.strokeStyle = bossHitFlash > 0 ? '#fbbf24' : '#fb7185';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rad = i % 2 === 0 ? lv.boss.r : lv.boss.r * 0.8;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner HP ring segments
      for (let s = 0; s < lv.boss.maxHp; s++) {
        const a1 = (s / lv.boss.maxHp) * Math.PI * 2 + 0.12;
        const a2 = ((s + 1) / lv.boss.maxHp) * Math.PI * 2 - 0.12;
        ctx.strokeStyle = s < bossHp ? '#fbbf24' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, lv.boss.r * 0.55, a1, a2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, 0, 12 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Boss overload golden flash ring
    if (bossBeamFlash > 0 && lv.boss) {
      ctx.strokeStyle = `rgba(251, 191, 36, ${bossBeamFlash * 0.8})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(lv.boss.x, lv.boss.y, (1 - bossBeamFlash) * 420, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Chrono-shards
    for (const sh of lv.shards) {
      if (collectedShards.has(sh.id)) continue;
      ctx.save();
      ctx.translate(sh.x, sh.y + Math.sin(time * 4) * 4);
      ctx.rotate(Math.PI / 4 + Math.sin(time * 2) * 0.15);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2;
      ctx.strokeRect(-9, -9, 18, 18);
      ctx.restore();
    }

    // Drones
    for (const dp of st.dronePos) {
      ctx.save();
      ctx.translate(dp.x, dp.y);
      ctx.rotate(time * 3.5);
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rad = i % 2 === 0 ? dp.r : dp.r * 0.62;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe4e6';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Echoes
    echoes.forEach((e, idx) => {
      if (e.frames.length > 2) {
        ctx.save();
        ctx.strokeStyle = e.color;
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < e.frames.length; i += 4) {
          const f = e.frames[i];
          if (i === 0) ctx.moveTo(f.x, f.y);
          else ctx.lineTo(f.x, f.y);
        }
        ctx.stroke();
        ctx.restore();
      }
      const p = getEchoPos(e, loopTick);
      const prog = Math.min(1, loopTick / Math.max(1, e.frames.length - 1));
      ctx.save();
      ctx.fillStyle = e.color;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER_R + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER_R + 5, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#090b0f';
      ctx.font = '700 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), p.x, p.y + 0.5);
      ctx.restore();
    });

    // Player trail
    for (const tr of trail) {
      ctx.fillStyle = `rgba(245, 158, 11, ${(tr.life / 0.25) * 0.28})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, PLAYER_R * (tr.life / 0.25) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player
    ctx.save();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
    ctx.beginPath();
    ctx.arc(player.x, player.y, PLAYER_R + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(player.x, player.y, PLAYER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(player.x, player.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Particles
    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (ripple > 0) {
      ctx.strokeStyle = `rgba(245, 158, 11, ${ripple * 0.65})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(lv.spawn.x, lv.spawn.y, (1 - ripple) * 520, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'Space') triggerRewind(true);
    if (e.code === 'KeyX') clearEchoes();
    if (e.code === 'KeyR') resetLevel(levelIdx);
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let last = performance.now();
  let acc = 0;
  const FIXED = 1 / 60;

  function loop(now) {
    if (!running) return;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += delta;
    while (acc >= FIXED) {
      step(FIXED);
      acc -= FIXED;
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  resetLevel(0);
  rafId = requestAnimationFrame(loop);

  return {
    restart: () => resetLevel(levelIdx),
    selectLevel: (idx) => resetLevel(idx),
    setVirtualKey: (code, pressed) => {
      if (pressed && !keys[code]) {
        if (code === 'Space') triggerRewind(true);
        if (code === 'KeyX') clearEchoes();
      }
      keys[code] = pressed;
    },
    destroy: () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
