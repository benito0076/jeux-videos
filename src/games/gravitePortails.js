// Gravité & Portails — Gravity-Flipping Portal Platformer (10 Chambers + Boss)
// Logical resolution: 960 x 600

const W = 960;
const H = 600;
const PW = 22;
const PH = 30;
const GRAV = 1120;
const MOVE_SPEED = 278;

function borderBlocks(portalTop = false, portalBottom = false) {
  return [
    { x: 0, y: 0, w: W, h: 24, portalable: portalTop },
    { x: 0, y: H - 24, w: W, h: 24, portalable: portalBottom },
    { x: 0, y: 0, w: 24, h: H, portalable: false },
    { x: W - 24, y: 0, w: 24, h: H, portalable: false },
  ];
}

const LEVELS = [
  {
    name: 'Chute Inversée',
    hint: 'Appuyez sur ESPACE pour inverser la gravité et marcher au plafond au-dessus des zones rouges.',
    spawn: { x: 85, y: 520 },
    exit: { x: 870, y: 520 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 552, w: 210, h: 24, portalable: false },
      { x: 430, y: 552, w: 140, h: 24, portalable: false },
      { x: 760, y: 552, w: 176, h: 24, portalable: false },
      { x: 24, y: 24, w: 912, h: 24, portalable: false },
    ],
    hazards: [
      { x: 234, y: 560, w: 196, h: 16 },
      { x: 570, y: 560, w: 190, h: 16 },
      { x: 440, y: 48, w: 120, h: 16 },
    ],
    orbs: [],
    keys: [],
    jumpPads: [],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: null,
  },
  {
    name: "L'Élan Bleu",
    hint: 'Tombez dans le portail bleu pour être propulsé hors du portail orange ! (Clic gauche / droit ou E pour déplacer les portails)',
    spawn: { x: 95, y: 250 },
    exit: { x: 865, y: 240 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 310, w: 190, h: 24, portalable: false },
      { x: 214, y: 540, w: 180, h: 36, portalable: true },
      { x: 394, y: 180, w: 32, h: 396, portalable: true },
      { x: 720, y: 295, w: 216, h: 24, portalable: false },
    ],
    hazards: [{ x: 426, y: 560, w: 510, h: 16 }],
    orbs: [],
    keys: [],
    jumpPads: [],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: {
      blue: { x: 304, y: 540, nx: 0, ny: -1 },
      orange: { x: 426, y: 245, nx: 1, ny: 0 },
    },
  },
  {
    name: 'Chambre Double',
    hint: 'Visez les panneaux BLANCS : Clic Gauche = Portail Bleu, Clic Droit (ou E) = Portail Orange.',
    spawn: { x: 90, y: 520 },
    exit: { x: 865, y: 120 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 465, y: 180, w: 30, h: 396, portalable: false },
      { x: 24, y: 340, w: 26, h: 210, portalable: true },
      { x: 730, y: 175, w: 206, h: 26, portalable: false },
      { x: 910, y: 40, w: 26, h: 135, portalable: true },
      { x: 520, y: 24, w: 210, h: 26, portalable: true },
      { x: 910, y: 380, w: 26, h: 170, portalable: true },
    ],
    hazards: [{ x: 495, y: 560, w: 415, h: 16 }],
    orbs: [],
    keys: [],
    jumpPads: [],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: null,
  },
  {
    name: 'Impulsion Infinie',
    hint: 'Les cristaux cyan rechargent votre inversion de gravité en plein vol ! Combinez cristaux et portails.',
    spawn: { x: 85, y: 510 },
    exit: { x: 870, y: 110 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 552, w: 170, h: 24, portalable: false },
      { x: 355, y: 370, w: 120, h: 24, portalable: true },
      { x: 640, y: 210, w: 28, h: 366, portalable: false },
      { x: 700, y: 24, w: 200, h: 26, portalable: true },
      { x: 770, y: 170, w: 166, h: 24, portalable: false },
      { x: 24, y: 140, w: 26, h: 180, portalable: true },
    ],
    hazards: [
      { x: 194, y: 560, w: 446, h: 16 },
      { x: 668, y: 560, w: 268, h: 16 },
      { x: 190, y: 24, w: 450, h: 16 },
    ],
    orbs: [
      { x: 270, y: 450 },
      { x: 550, y: 275 },
    ],
    keys: [],
    jumpPads: [],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: null,
  },
  {
    name: 'Labyrinthe Magnétique',
    hint: 'Récupérez la clé dorée dans la chambre inférieure pour déverrouiller le sas de sortie.',
    spawn: { x: 90, y: 120 },
    exit: { x: 865, y: 120 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 210, w: 340, h: 24, portalable: false },
      { x: 560, y: 210, w: 376, h: 24, portalable: false },
      { x: 450, y: 24, w: 28, h: 186, portalable: false },
      { x: 24, y: 340, w: 26, h: 190, portalable: true },
      { x: 910, y: 340, w: 26, h: 190, portalable: true },
      { x: 640, y: 24, w: 170, h: 26, portalable: true },
      { x: 120, y: 550, w: 220, h: 26, portalable: true },
      { x: 690, y: 550, w: 220, h: 26, portalable: false },
    ],
    hazards: [
      { x: 340, y: 560, w: 350, h: 16 },
      { x: 210, y: 24, w: 240, h: 16 },
    ],
    orbs: [{ x: 465, y: 340 }],
    keys: [{ id: 'k1', x: 810, y: 485 }],
    jumpPads: [],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: null,
  },
  {
    name: 'Test Final : Apesanteur',
    hint: 'Clé dorée, cristaux de gravité et portails coordonnés.',
    spawn: { x: 85, y: 500 },
    exit: { x: 870, y: 110 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 550, w: 150, h: 26, portalable: false },
      { x: 24, y: 110, w: 26, h: 220, portalable: true },
      { x: 350, y: 155, w: 28, h: 280, portalable: true },
      { x: 240, y: 24, w: 180, h: 26, portalable: true },
      { x: 645, y: 220, w: 28, h: 356, portalable: false },
      { x: 455, y: 510, w: 130, h: 24, portalable: true },
      { x: 775, y: 175, w: 161, h: 24, portalable: false },
      { x: 910, y: 24, w: 26, h: 150, portalable: true },
      { x: 690, y: 24, w: 160, h: 26, portalable: true },
    ],
    hazards: [
      { x: 174, y: 560, w: 281, h: 16 },
      { x: 585, y: 560, w: 60, h: 16 },
      { x: 673, y: 560, w: 263, h: 16 },
      { x: 420, y: 24, w: 270, h: 16 },
    ],
    orbs: [
      { x: 235, y: 380 },
      { x: 520, y: 290 },
      { x: 710, y: 260 },
    ],
    keys: [{ id: 'k1', x: 520, y: 465 }],
    jumpPads: [],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: null,
  },
  // === NEW EXPANSION CHAMBERS ===
  {
    name: 'Catapulte Cinétique',
    hint: 'NOUVEAU : Les plaques vertes vous propulsent à grande vitesse ! Enchaînez catapulte et portails.',
    spawn: { x: 80, y: 510 },
    exit: { x: 870, y: 145 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 550, w: 260, h: 26, portalable: false },
      // Mid barrier wall
      { x: 440, y: 230, w: 30, h: 346, portalable: false },
      // White ceiling above left catapult + white right wall
      { x: 130, y: 24, w: 220, h: 26, portalable: true },
      { x: 470, y: 260, w: 26, h: 190, portalable: true },
      // Right landing & exit ledge
      { x: 750, y: 205, w: 186, h: 24, portalable: false },
      { x: 910, y: 24, w: 26, h: 180, portalable: true },
    ],
    hazards: [
      { x: 284, y: 560, w: 156, h: 16 },
      { x: 470, y: 560, w: 466, h: 16 },
    ],
    orbs: [{ x: 610, y: 220 }],
    keys: [{ id: 'k1', x: 610, y: 360 }],
    jumpPads: [
      { x: 185, y: 536, w: 72, h: 14, vx: 120, vy: -760 },
    ],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: null,
  },
  {
    name: "Champ d'Émancipation",
    hint: 'NOUVEAU : Traverser le rideau cyan efface vos portails actifs ! Prenez la clé puis repositionnez vos portails.',
    spawn: { x: 85, y: 500 },
    exit: { x: 865, y: 120 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 550, w: 410, h: 26, portalable: false },
      { x: 520, y: 550, w: 416, h: 26, portalable: false },
      // Left upper key platform
      { x: 24, y: 200, w: 230, h: 24, portalable: false },
      { x: 24, y: 24, w: 26, h: 175, portalable: true },
      { x: 24, y: 360, w: 26, h: 170, portalable: true },
      // Right elevated exit + white panels
      { x: 740, y: 180, w: 196, h: 24, portalable: false },
      { x: 910, y: 360, w: 26, h: 175, portalable: true },
      { x: 640, y: 24, w: 190, h: 26, portalable: true },
      // Divider stub
      { x: 462, y: 24, w: 26, h: 250, portalable: false },
    ],
    hazards: [
      { x: 434, y: 560, w: 86, h: 16 },
    ],
    orbs: [{ x: 630, y: 320 }],
    keys: [{ id: 'k1', x: 130, y: 145 }],
    jumpPads: [
      { x: 560, y: 536, w: 68, h: 14, vx: 0, vy: -720 },
    ],
    fizzlers: [
      { x: 468, y: 274, w: 14, h: 286 },
    ],
    movingBlocks: [],
    initialPortals: null,
  },
  {
    name: 'Ascenseur Orbital',
    hint: 'NOUVEAU : Utilisez les plateformes mobiles, catapultes et cristaux pour atteindre la chambre du Boss.',
    spawn: { x: 80, y: 500 },
    exit: { x: 870, y: 115 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 550, w: 160, h: 26, portalable: false },
      { x: 760, y: 175, w: 176, h: 24, portalable: false },
      { x: 24, y: 130, w: 26, h: 210, portalable: true },
      { x: 910, y: 24, w: 26, h: 150, portalable: true },
      { x: 430, y: 24, w: 160, h: 26, portalable: true },
    ],
    hazards: [
      { x: 184, y: 560, w: 752, h: 16 },
      { x: 160, y: 24, w: 250, h: 16 },
    ],
    orbs: [
      { x: 350, y: 230 },
      { x: 660, y: 270 },
    ],
    keys: [{ id: 'k1', x: 510, y: 115 }],
    jumpPads: [
      { x: 85, y: 536, w: 64, h: 14, vx: 210, vy: -640 },
    ],
    fizzlers: [],
    movingBlocks: [
      { x1: 230, y1: 420, x2: 470, y2: 420, w: 110, h: 22, speed: 1.15, portalable: false },
      { x1: 580, y1: 460, x2: 580, y2: 240, w: 100, h: 22, speed: 1.3, portalable: false },
    ],
    initialPortals: null,
  },
  {
    name: 'BOSS : La Tourelle Oméga',
    hint: 'BOSS : Les Sphères de Plasma traversent VOS PORTAILS ! Placez un portail devant le tir et l’autre au plafond blanc au-dessus du Boss ! (3 coups)',
    spawn: { x: 105, y: 500 },
    exit: { x: 865, y: 505 },
    blocks: [
      ...borderBlocks(false, false),
      { x: 24, y: 550, w: 912, h: 26, portalable: false },
      // White portalable left wall (to catch incoming plasma spheres!)
      { x: 24, y: 130, w: 28, h: 380, portalable: true },
      // White portalable ceiling panel directly ABOVE Boss!
      { x: 745, y: 24, w: 160, h: 28, portalable: true },
      // White mid floor pad for player tricks
      { x: 280, y: 550, w: 210, h: 26, portalable: true },
      // Protective low bunker cover
      { x: 210, y: 455, w: 26, h: 95, portalable: false },
      // Boss armored perch
      { x: 755, y: 275, w: 181, h: 24, portalable: false },
    ],
    hazards: [],
    orbs: [
      { x: 430, y: 310 },
    ],
    keys: [],
    jumpPads: [
      { x: 350, y: 536, w: 70, h: 14, vx: 0, vy: -690 },
    ],
    fizzlers: [],
    movingBlocks: [],
    initialPortals: {
      blue: { x: 52, y: 340, nx: 1, ny: 0 },
      orange: { x: 825, y: 52, nx: 0, ny: 1 },
    },
    boss: {
      x: 825,
      y: 220,
      r: 42,
      maxHp: 3,
    },
  },
];

function rectOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function raycastRect(ox, oy, dx, dy, r) {
  let tmin = -Infinity;
  let tmax = Infinity;
  let nx = 0;
  let ny = 0;

  if (Math.abs(dx) > 1e-6) {
    const tx1 = (r.x - ox) / dx;
    const tx2 = (r.x + r.w - ox) / dx;
    const nearX = Math.min(tx1, tx2);
    const farX = Math.max(tx1, tx2);
    if (nearX > tmin) {
      tmin = nearX;
      nx = tx1 < tx2 ? -1 : 1;
      ny = 0;
    }
    tmax = Math.min(tmax, farX);
  } else if (ox < r.x || ox > r.x + r.w) {
    return null;
  }

  if (Math.abs(dy) > 1e-6) {
    const ty1 = (r.y - oy) / dy;
    const ty2 = (r.y + r.h - oy) / dy;
    const nearY = Math.min(ty1, ty2);
    const farY = Math.max(ty1, ty2);
    if (nearY > tmin) {
      tmin = nearY;
      nx = 0;
      ny = ty1 < ty2 ? -1 : 1;
    }
    tmax = Math.min(tmax, farY);
  } else if (oy < r.y || oy > r.y + r.h) {
    return null;
  }

  if (tmax < 0 || tmin > tmax || tmin < 0.001) return null;
  return { t: tmin, nx, ny, x: ox + dx * tmin, y: oy + dy * tmin };
}

export function createGravitePortailsGame({ canvas, sound, onHint, onHud, onOverlay, onLevelChange, onProgressSave }) {
  const ctx = canvas.getContext('2d');
  let rafId = null;
  let running = true;
  let levelIdx = 0;
  let clearedSet = new Set();

  const keys = {};
  const mouse = { x: W / 2, y: H / 2 };

  let player;
  let portals;
  let orbsState;
  let collectedKeys;
  let particles;
  let beamEffects;
  let trail;
  let movingState;
  let plasmaOrbs;
  let bossHp = 0;
  let bossFireCd = 0;
  let bossHitFlash = 0;
  let levelTime = 0;
  let levelWon = false;
  let flipCount = 0;
  let screenShake = 0;

  function getLevel() {
    return LEVELS[levelIdx];
  }

  function spawnParticles(x, y, color, count = 14, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3,
        life: 0.3 + Math.random() * 0.3,
        maxLife: 0.6,
        color,
      });
    }
  }

  function resetLevel(idx = levelIdx, keepOverlayClosed = true) {
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const lv = getLevel();
    player = {
      x: lv.spawn.x,
      y: lv.spawn.y,
      vx: 0,
      vy: 0,
      gravDir: 1,
      grounded: false,
      airFlipReady: false,
      portalCd: 0,
      facing: 1,
    };
    portals = {
      blue: lv.initialPortals?.blue ? { ...lv.initialPortals.blue } : null,
      orange: lv.initialPortals?.orange ? { ...lv.initialPortals.orange } : null,
    };
    orbsState = lv.orbs.map((o) => ({ x: o.x, y: o.y, cd: 0 }));
    movingState = (lv.movingBlocks || []).map((mb) => ({
      ...mb,
      x: mb.x1,
      y: mb.y1,
      dx: 0,
      dy: 0,
    }));
    collectedKeys = new Set();
    particles = [];
    beamEffects = [];
    trail = [];
    plasmaOrbs = [];
    bossHp = lv.boss ? lv.boss.maxHp : 0;
    bossFireCd = 1.6;
    bossHitFlash = 0;
    levelTime = 0;
    levelWon = false;
    flipCount = 0;
    screenShake = 0;

    if (keepOverlayClosed) onOverlay(null);
    onLevelChange(levelIdx, LEVELS.length, clearedSet);
    onHint?.(lv.hint);
    syncHud();
  }

  function syncHud() {
    const lv = getLevel();
    const items = [
      { label: 'Chambre', value: `${levelIdx + 1}/${LEVELS.length}` },
      { label: 'Gravité', value: player.gravDir > 0 ? '↓ Sol' : '↑ Plafond' },
      { label: 'Nom', value: lv.name },
    ];
    if (lv.boss) {
      items.push({ label: 'Oméga', value: bossHp > 0 ? `${'◆'.repeat(bossHp)}${'◇'.repeat(lv.boss.maxHp - bossHp)}` : 'Détruite' });
    }
    onHud(items);
  }

  function flipGravity() {
    if (levelWon) return;
    if (player.grounded || player.airFlipReady) {
      if (!player.grounded) player.airFlipReady = false;
      player.gravDir *= -1;
      player.grounded = false;
      player.vy = player.gravDir * 110;
      flipCount++;
      sound.gravFlip(player.gravDir < 0);
      spawnParticles(player.x + PW / 2, player.y + PH / 2, '#38bdf8', 12, 130);
      syncHud();
    }
  }

  function shootPortal(isOrange) {
    if (levelWon) return;
    const lv = getLevel();
    const ox = player.x + PW / 2;
    const oy = player.y + PH / 2;
    const ang = Math.atan2(mouse.y - oy, mouse.x - ox);
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);

    let bestHit = null;
    let bestBlock = null;
    let blockedByFizzler = false;

    for (const f of lv.fizzlers || []) {
      const hit = raycastRect(ox, oy, dx, dy, f);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = hit;
        bestBlock = null;
        blockedByFizzler = true;
      }
    }

    for (const b of lv.blocks) {
      const hit = raycastRect(ox, oy, dx, dy, b);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = hit;
        bestBlock = b;
        blockedByFizzler = false;
      }
    }

    if (!bestHit) return;
    const color = isOrange ? '#fb923c' : '#38bdf8';
    beamEffects.push({ x1: ox, y1: oy, x2: bestHit.x, y2: bestHit.y, color, life: 0.22, maxLife: 0.22 });

    if (!blockedByFizzler && bestBlock && bestBlock.portalable) {
      let px = bestHit.x;
      let py = bestHit.y;
      if (bestHit.nx !== 0) {
        py = Math.max(bestBlock.y + 24, Math.min(bestBlock.y + bestBlock.h - 24, py));
      } else {
        px = Math.max(bestBlock.x + 24, Math.min(bestBlock.x + bestBlock.w - 24, px));
      }
      const key = isOrange ? 'orange' : 'blue';
      portals[key] = { x: px, y: py, nx: bestHit.nx, ny: bestHit.ny };
      sound.portalShot(isOrange);
      spawnParticles(px, py, color, 16, 150);
    } else {
      sound.tone(180, { type: 'square', duration: 0.08, gain: 0.12 });
      spawnParticles(bestHit.x, bestHit.y, blockedByFizzler ? '#38bdf8' : '#94a3b8', 8, 90);
    }
  }

  function checkPortalTeleport() {
    if (!portals.blue || !portals.orange || player.portalCd > 0) return;
    const cx = player.x + PW / 2;
    const cy = player.y + PH / 2;

    const pairs = [
      { entry: portals.blue, exit: portals.orange, color: '#fb923c' },
      { entry: portals.orange, exit: portals.blue, color: '#38bdf8' },
    ];

    for (const pair of pairs) {
      const d = Math.hypot(cx - pair.entry.x, cy - pair.entry.y);
      if (d < 26) {
        const speedIn = Math.hypot(player.vx, player.vy);
        const exitSpeed = Math.min(840, Math.max(450, speedIn * 1.14));

        player.x = pair.exit.x + pair.exit.nx * 26 - PW / 2;
        player.y = pair.exit.y + pair.exit.ny * 26 - PH / 2;
        player.vx = pair.exit.nx * exitSpeed;
        player.vy = pair.exit.ny * exitSpeed;
        if (Math.abs(pair.exit.nx) > 0.5) {
          player.vy -= player.gravDir * 145;
        }
        player.portalCd = 0.24;
        player.grounded = false;
        screenShake = 0.14;
        sound.portalWarp();
        spawnParticles(pair.exit.x, pair.exit.y, pair.color, 20, 210);
        return;
      }
    }
  }

  function step(dt) {
    if (levelWon) return;
    const lv = getLevel();
    levelTime += dt;

    if (player.portalCd > 0) player.portalCd -= dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);
    if (bossHitFlash > 0) bossHitFlash = Math.max(0, bossHitFlash - dt * 3);

    // Update moving blocks
    for (const mb of movingState) {
      const prevX = mb.x;
      const prevY = mb.y;
      const t = 0.5 + 0.5 * Math.sin(levelTime * mb.speed);
      mb.x = mb.x1 + (mb.x2 - mb.x1) * t;
      mb.y = mb.y1 + (mb.y2 - mb.y1) * t;
      mb.dx = mb.x - prevX;
      mb.dy = mb.y - prevY;

      // Carry grounded player
      const onTop = player.gravDir > 0 &&
        Math.abs((player.y + PH) - prevY) < 4 &&
        player.x + PW > prevX && player.x < prevX + mb.w;
      const onBottom = player.gravDir < 0 &&
        Math.abs(player.y - (prevY + mb.h)) < 4 &&
        player.x + PW > prevX && player.x < prevX + mb.w;
      if (onTop || onBottom) {
        player.x += mb.dx;
        player.y += mb.dy;
      }
    }

    const allSolids = [...lv.blocks, ...movingState];

    // Horizontal input
    let ix = 0;
    if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) ix -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) ix += 1;
    if (ix !== 0) player.facing = ix;

    const targetVx = ix * MOVE_SPEED;
    const accel = player.grounded ? 18 : 6.5;
    player.vx += (targetVx - player.vx) * Math.min(1, accel * dt);

    // Gravity
    player.vy += player.gravDir * GRAV * dt;
    player.vy = Math.max(-860, Math.min(860, player.vy));

    // Move X
    player.x += player.vx * dt;
    for (const b of allSolids) {
      if (rectOverlap(player.x, player.y, PW, PH, b.x, b.y, b.w, b.h)) {
        if (player.vx > 0) player.x = b.x - PW;
        else if (player.vx < 0) player.x = b.x + b.w;
        player.vx = 0;
      }
    }

    // Move Y
    player.y += player.vy * dt;
    player.grounded = false;
    for (const b of allSolids) {
      if (rectOverlap(player.x, player.y, PW, PH, b.x, b.y, b.w, b.h)) {
        if (player.vy > 0) {
          player.y = b.y - PH;
          if (player.gravDir > 0) player.grounded = true;
        } else if (player.vy < 0) {
          player.y = b.y + b.h;
          if (player.gravDir < 0) player.grounded = true;
        }
        player.vy = 0;
      }
    }

    if (player.grounded) player.airFlipReady = false;

    // Jump Pads
    for (const jp of lv.jumpPads || []) {
      if (rectOverlap(player.x, player.y, PW, PH, jp.x, jp.y, jp.w, jp.h)) {
        player.vx = jp.vx !== 0 ? jp.vx : player.vx;
        player.vy = jp.vy;
        player.grounded = false;
        sound.tone(320, { type: 'triangle', duration: 0.16, gain: 0.22, freqEnd: 880 });
        spawnParticles(jp.x + jp.w / 2, jp.y, '#34d399', 14, 180);
      }
    }

    // Fizzlers (erase portals on pass!)
    for (const f of lv.fizzlers || []) {
      if (rectOverlap(player.x, player.y, PW, PH, f.x, f.y, f.w, f.h)) {
        if (portals.blue || portals.orange) {
          portals.blue = null;
          portals.orange = null;
          sound.tone(420, { type: 'sawtooth', duration: 0.14, gain: 0.12, freqEnd: 140 });
          spawnParticles(player.x + PW / 2, player.y + PH / 2, '#38bdf8', 16, 130);
        }
      }
    }

    // Portal warp
    checkPortalTeleport();

    // Trail
    trail.push({ x: player.x + PW / 2, y: player.y + PH / 2, life: 0.22 });
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }

    const pcx = player.x + PW / 2;
    const pcy = player.y + PH / 2;

    // Boss Turret AI & Plasma Spheres (which warp through player's portals!)
    if (lv.boss && bossHp > 0) {
      bossFireCd -= dt;
      if (bossFireCd <= 0) {
        const phase = lv.boss.maxHp - bossHp;
        bossFireCd = Math.max(1.65, 2.55 - phase * 0.4);
        const ang = Math.atan2(pcy - lv.boss.y, pcx - lv.boss.x);
        const spd = 330 + phase * 45;
        plasmaOrbs.push({
          x: lv.boss.x + Math.cos(ang) * (lv.boss.r + 12),
          y: lv.boss.y + Math.sin(ang) * (lv.boss.r + 12),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 12,
          warped: false,
          portalCd: 0,
          life: 6.0,
        });
        sound.tone(240, { type: 'sawtooth', duration: 0.18, gain: 0.16, freqEnd: 520 });
      }
    }

    // Update Plasma Spheres
    for (let i = plasmaOrbs.length - 1; i >= 0; i--) {
      const po = plasmaOrbs[i];
      po.x += po.vx * dt;
      po.y += po.vy * dt;
      po.life -= dt;
      if (po.portalCd > 0) po.portalCd -= dt;

      // Warp plasma sphere through portals!
      if (portals.blue && portals.orange && po.portalCd <= 0) {
        const pairs = [
          { entry: portals.blue, exit: portals.orange, col: '#fb923c' },
          { entry: portals.orange, exit: portals.blue, col: '#38bdf8' },
        ];
        for (const pair of pairs) {
          if (Math.hypot(po.x - pair.entry.x, po.y - pair.entry.y) < 34) {
            const sp = Math.max(400, Math.hypot(po.vx, po.vy) * 1.15);
            po.x = pair.exit.x + pair.exit.nx * 24;
            po.y = pair.exit.y + pair.exit.ny * 24;
            po.vx = pair.exit.nx * sp;
            po.vy = pair.exit.ny * sp;
            po.warped = true;
            po.portalCd = 0.3;
            sound.portalWarp();
            spawnParticles(pair.exit.x, pair.exit.y, pair.col, 16, 170);
            break;
          }
        }
      }

      // Check hit on Boss (once warped through a portal!)
      if (lv.boss && bossHp > 0 && po.warped && Math.hypot(po.x - lv.boss.x, po.y - lv.boss.y) < lv.boss.r + po.r + 6) {
        bossHp -= 1;
        bossHitFlash = 1.0;
        screenShake = 0.28;
        plasmaOrbs.splice(i, 1);
        sound.win();
        spawnParticles(lv.boss.x, lv.boss.y, '#fbbf24', 34, 240);
        if (bossHp <= 0) {
          onHint?.('La Tourelle Oméga est neutralisée ! Rejoignez le sas de sortie en bas à droite.');
          spawnParticles(lv.boss.x, lv.boss.y, '#38bdf8', 46, 280);
        } else {
          onHint?.(`Impact réussi ! Tourelle Oméga : ${bossHp} cœur(s) restant(s). Redirigez encore son plasma !`);
        }
        syncHud();
        continue;
      }

      // Hit player
      if (Math.hypot(po.x - pcx, po.y - pcy) < po.r + 12) {
        sound.fail();
        spawnParticles(pcx, pcy, '#fb7185', 22, 200);
        resetLevel(levelIdx, false);
        return;
      }

      // Hit walls (destroy)
      let hitWall = po.life <= 0;
      if (!hitWall) {
        for (const b of allSolids) {
          if (po.x + po.r > b.x && po.x - po.r < b.x + b.w && po.y + po.r > b.y && po.y - po.r < b.y + b.h) {
            hitWall = true;
            spawnParticles(po.x, po.y, '#fbbf24', 10, 120);
            break;
          }
        }
      }
      if (hitWall) plasmaOrbs.splice(i, 1);
    }

    // Gravity orbs
    for (const o of orbsState) {
      if (o.cd > 0) {
        o.cd -= dt;
        continue;
      }
      if (Math.hypot(pcx - o.x, pcy - o.y) < 26) {
        o.cd = 1.6;
        player.airFlipReady = true;
        sound.tone(720, { type: 'sine', duration: 0.14, gain: 0.16, freqEnd: 1040 });
        spawnParticles(o.x, o.y, '#38bdf8', 14, 140);
      }
    }

    // Keys
    for (const k of lv.keys) {
      if (collectedKeys.has(k.id)) continue;
      if (Math.hypot(pcx - k.x, pcy - k.y) < 26) {
        collectedKeys.add(k.id);
        sound.bloom(4);
        spawnParticles(k.x, k.y, '#fbbf24', 18, 160);
      }
    }

    // Hazards
    for (const hz of lv.hazards) {
      if (rectOverlap(player.x + 2, player.y + 2, PW - 4, PH - 4, hz.x, hz.y, hz.w, hz.h)) {
        sound.fail();
        spawnParticles(pcx, pcy, '#fb7185', 22, 200);
        resetLevel(levelIdx, false);
        return;
      }
    }

    // Exit check
    const bossCleared = !lv.boss || bossHp <= 0;
    const unlocked = bossCleared && collectedKeys.size >= lv.keys.length;
    if (unlocked && Math.hypot(pcx - lv.exit.x, pcy - lv.exit.y) < 30) {
      levelWon = true;
      clearedSet.add(levelIdx);
      sound.win();
      spawnParticles(lv.exit.x, lv.exit.y, '#38bdf8', 36, 220);
      onProgressSave((d) => {
        d.gravity.cleared = Math.max(d.gravity.cleared, clearedSet.size);
        d.gravity.total = LEVELS.length;
      });
      onLevelChange(levelIdx, LEVELS.length, clearedSet);

      const isLast = levelIdx >= LEVELS.length - 1;
      onOverlay({
        kicker: isLast ? 'Tourelle Oméga Neutralisée' : `Chambre ${levelIdx + 1} réussie`,
        title: isLast ? 'Maître des Portails !' : lv.name,
        text: isLast
          ? 'Vous avez vaincu la Tourelle Oméga et complété les 10 chambres gravitationnelles !'
          : `Chambre complétée en ${flipCount} inversions gravitationnelles.`,
        actions: isLast
          ? [
              { label: 'Rejouer depuis la Chambre 1', primary: true, onClick: () => resetLevel(0) },
              { label: 'Menu principal', onClick: 'menu' },
            ]
          : [
              { label: 'Chambre suivante →', primary: true, onClick: () => resetLevel(levelIdx + 1) },
              { label: 'Rejouer', onClick: () => resetLevel(levelIdx) },
            ],
      });
    }

    for (let i = beamEffects.length - 1; i >= 0; i--) {
      beamEffects[i].life -= dt;
      if (beamEffects[i].life <= 0) beamEffects.splice(i, 1);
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
  }

  function drawPortal(p, color, time) {
    if (!p) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    const angle = Math.atan2(p.ny, p.nx);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(2, 0, 12, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(2, 0, 7, 25 + Math.sin(time * 8) * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(2, 0, 3, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const lv = getLevel();
    const time = performance.now() * 0.001;

    ctx.save();
    ctx.scale(canvas.width / W, canvas.height / H);

    if (screenShake > 0) {
      const m = screenShake * 14;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }

    ctx.fillStyle = '#0e131b';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.font = '800 180px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(levelIdx + 1).padStart(2, '0'), W / 2, H / 2);

    // Aim dotted preview
    const pcx = player.x + PW / 2;
    const pcy = player.y + PH / 2;
    const ang = Math.atan2(mouse.y - pcy, mouse.x - pcx);
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pcx, pcy);
    ctx.lineTo(pcx + Math.cos(ang) * 140, pcy + Math.sin(ang) * 140);
    ctx.stroke();
    ctx.restore();

    // Fizzlers
    for (const f of lv.fizzlers || []) {
      const grad = ctx.createLinearGradient(f.x, f.y, f.x + f.w, f.y + f.h);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
      grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.42)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.15)');
      ctx.fillStyle = grad;
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -time * 32;
      ctx.strokeRect(f.x + 1, f.y + 1, f.w - 2, f.h - 2);
      ctx.setLineDash([]);
    }

    // Moving block guide rails
    for (const mb of movingState) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(mb.x1 + mb.w / 2, mb.y1 + mb.h / 2);
      ctx.lineTo(mb.x2 + mb.w / 2, mb.y2 + mb.h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Static + moving blocks
    for (const b of [...lv.blocks, ...movingState]) {
      if (b.portalable) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(b.x + 4, b.y + 4, Math.max(0, b.w - 8), Math.max(0, b.h - 8));
      } else {
        ctx.fillStyle = '#1b2230';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
      }
    }

    // Jump Pads
    for (const jp of lv.jumpPads || []) {
      ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
      ctx.fillRect(jp.x, jp.y, jp.w, jp.h);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(jp.x, jp.y, jp.w, 4);
      // Upward energy chevrons
      const lift = (time * 24) % 14;
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(jp.x + 14, jp.y - 4 - lift);
      ctx.lineTo(jp.x + jp.w / 2, jp.y - 12 - lift);
      ctx.lineTo(jp.x + jp.w - 14, jp.y - 4 - lift);
      ctx.stroke();
    }

    // Hazards
    for (const hz of lv.hazards) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
      ctx.fillStyle = '#fb7185';
      const stepW = 14;
      const count = Math.max(1, Math.floor(hz.w / stepW));
      const actualW = hz.w / count;
      const pointingDown = hz.y < H / 2;
      for (let i = 0; i < count; i++) {
        const sx = hz.x + i * actualW;
        ctx.beginPath();
        if (pointingDown) {
          ctx.moveTo(sx, hz.y);
          ctx.lineTo(sx + actualW, hz.y);
          ctx.lineTo(sx + actualW / 2, hz.y + hz.h);
        } else {
          ctx.moveTo(sx, hz.y + hz.h);
          ctx.lineTo(sx + actualW, hz.y + hz.h);
          ctx.lineTo(sx + actualW / 2, hz.y);
        }
        ctx.closePath();
        ctx.fill();
      }
    }

    // Boss Turret Omega
    if (lv.boss && bossHp > 0) {
      ctx.save();
      ctx.translate(lv.boss.x, lv.boss.y);
      // Armored chassis
      ctx.fillStyle = bossHitFlash > 0 ? '#fef3c7' : '#1e2636';
      ctx.strokeStyle = bossHitFlash > 0 ? '#fbbf24' : '#fb7185';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, lv.boss.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rotating turret barrel tracking player
      const aim = Math.atan2(pcy - lv.boss.y, pcx - lv.boss.x);
      ctx.save();
      ctx.rotate(aim);
      ctx.fillStyle = '#334155';
      ctx.fillRect(10, -8, 36, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(38, -4, 10, 8);
      ctx.restore();
      // Glowing eye & HP pips
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, 0, 14 + Math.sin(time * 7) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < lv.boss.maxHp; i++) {
        ctx.fillStyle = i < bossHp ? '#fbbf24' : 'rgba(255,255,255,0.14)';
        ctx.fillRect(-24 + i * 18, -lv.boss.r - 16, 12, 6);
      }
      ctx.restore();
    }

    // Plasma Spheres
    for (const po of plasmaOrbs) {
      ctx.save();
      ctx.fillStyle = po.warped ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 191, 36, 0.35)';
      ctx.beginPath();
      ctx.arc(po.x, po.y, po.r + 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = po.warped ? '#38bdf8' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(po.x, po.y, po.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(po.x, po.y, po.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Gravity Orbs
    for (const o of orbsState) {
      const ready = o.cd <= 0;
      ctx.save();
      ctx.translate(o.x, o.y + Math.sin(time * 4) * 3);
      ctx.rotate(Math.PI / 4 + time);
      ctx.globalAlpha = ready ? 1 : 0.2;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.restore();
    }

    // Keys
    for (const k of lv.keys) {
      if (collectedKeys.has(k.id)) continue;
      ctx.save();
      ctx.translate(k.x, k.y + Math.sin(time * 3.5) * 4);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + time;
        const rx = Math.cos(a) * 13;
        const ry = Math.sin(a) * 13;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Exit Airlock
    const bossCleared = !lv.boss || bossHp <= 0;
    const unlocked = bossCleared && collectedKeys.size >= lv.keys.length;
    ctx.save();
    ctx.translate(lv.exit.x, lv.exit.y);
    ctx.fillStyle = unlocked ? 'rgba(56, 189, 248, 0.2)' : 'rgba(100, 116, 139, 0.14)';
    ctx.strokeStyle = unlocked ? '#38bdf8' : '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-22, -30, 44, 60, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = unlocked ? '#e0f2fe' : '#64748b';
    ctx.font = '700 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(unlocked ? 'SORTIE' : lv.boss && bossHp > 0 ? 'BOSS' : 'CLÉ', 0, 4);
    ctx.restore();

    // Portals
    drawPortal(portals.blue, '#38bdf8', time);
    drawPortal(portals.orange, '#fb923c', time);

    for (const b of beamEffects) {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = b.life / b.maxLife;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const tr of trail) {
      ctx.fillStyle = `rgba(56, 189, 248, ${(tr.life / 0.22) * 0.25})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 7 * (tr.life / 0.22), 0, Math.PI * 2);
      ctx.fill();
    }

    // Player
    ctx.save();
    ctx.translate(player.x + PW / 2, player.y + PH / 2);
    if (player.gravDir < 0) ctx.scale(1, -1);
    if (player.airFlipReady) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-PW / 2, -PH / 2, PW, PH, 6);
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(player.facing > 0 ? 1 : -9, -PH / 2 + 6, 8, 7);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-PW / 2, 2, PW, 4);
    ctx.restore();

    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Crosshair
    ctx.save();
    ctx.translate(mouse.x, mouse.y);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-3, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(3, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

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
  }

  function onPointerDown(e) {
    const pt = toLogical(e);
    mouse.x = pt.x;
    mouse.y = pt.y;
    if (e.button === 2) shootPortal(true);
    else if (e.button === 0) shootPortal(false);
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
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ') flipGravity();
    if (e.code === 'KeyE') shootPortal(true);
    if (e.code === 'KeyR') resetLevel(levelIdx);
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', onContextMenu);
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
      if (pressed && !keys[code] && code === 'Space') flipGravity();
      keys[code] = pressed;
    },
    destroy: () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
