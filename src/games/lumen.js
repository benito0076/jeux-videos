// Lumen — Poetic Real-Time Light, Mirrors, Prisms & Shadows Game (10 Clearings + Boss)
// Logical resolution: 960 x 600

const W = 960;
const H = 600;
const PRISM_SPREAD = 0.39; // ~22.3 deg half-angle

const LEVELS = [
  {
    name: "Clairière d'Éveil",
    hint: 'Glissez la Lanterne dorée pour éclairer le chemin et guider les Lumières vers les Fleurs de Lune.',
    stones: [{ x: 430, y: 170, w: 90, h: 250 }],
    lanterns: [{ x: 180, y: 300, r: 270 }],
    emitters: [],
    mirrors: [],
    prisms: [],
    vines: [],
    moths: [],
    flowers: [
      { x: 760, y: 165, kind: 'moon' },
      { x: 760, y: 435, kind: 'moon' },
    ],
    spritesSpawn: { x: 150, y: 300, count: 6 },
  },
  {
    name: "Le Miroir d'Argent",
    hint: 'Faites pivoter le Miroir (glissez dessus) pour diriger le rayon solaire sur les Ronces d’Ombre et ouvrir le passage.',
    stones: [
      { x: 350, y: 20, w: 60, h: 240 },
      { x: 350, y: 390, w: 60, h: 190 },
      { x: 600, y: 180, w: 70, h: 240 },
    ],
    lanterns: [{ x: 160, y: 440, r: 265 }],
    emitters: [{ x: 90, y: 120, angle: 0 }],
    mirrors: [{ x: 255, y: 120, angle: 0.55 }],
    prisms: [],
    vines: [{ id: 'v1', x: 355, y: 260, w: 50, h: 130 }],
    moths: [],
    flowers: [
      { x: 515, y: 315, kind: 'moon' },
      { x: 820, y: 300, kind: 'moon' },
    ],
    spritesSpawn: { x: 145, y: 455, count: 6 },
  },
  {
    name: 'Deux Lanternes',
    hint: 'Disposez vos deux Lanternes pour créer un pont de lumière autour des monolithes.',
    stones: [
      { x: 280, y: 20, w: 55, h: 320 },
      { x: 555, y: 250, w: 55, h: 330 },
    ],
    lanterns: [
      { x: 150, y: 180, r: 255 },
      { x: 430, y: 450, r: 255 },
    ],
    emitters: [],
    mirrors: [],
    prisms: [],
    vines: [],
    moths: [],
    flowers: [
      { x: 430, y: 130, kind: 'moon' },
      { x: 785, y: 155, kind: 'moon' },
      { x: 785, y: 455, kind: 'moon' },
    ],
    spritesSpawn: { x: 130, y: 180, count: 7 },
  },
  {
    name: 'Jardin des Prismes',
    hint: 'Chaînez les 2 Miroirs pour dissoudre les ronces et illuminer le Cristal Solaire doré.',
    stones: [
      { x: 410, y: 160, w: 70, h: 260 },
      { x: 670, y: 20, w: 55, h: 220 },
      { x: 670, y: 360, w: 55, h: 220 },
    ],
    lanterns: [{ x: 160, y: 300, r: 265 }],
    emitters: [{ x: 90, y: 100, angle: 0 }],
    mirrors: [
      { x: 560, y: 100, angle: 1.9 },
      { x: 560, y: 485, angle: 0.4 },
    ],
    prisms: [],
    vines: [{ id: 'v1', x: 674, y: 240, w: 46, h: 120 }],
    moths: [],
    flowers: [
      { x: 815, y: 140, kind: 'solar' },
      { x: 835, y: 315, kind: 'moon' },
    ],
    spritesSpawn: { x: 140, y: 300, count: 6 },
  },
  {
    name: 'Ombre & Épine',
    hint: 'Faites rebondir le rayon de miroir en miroir pour dissoudre les deux ronces et escorter vos Lumières.',
    stones: [
      { x: 300, y: 20, w: 55, h: 205 },
      { x: 300, y: 350, w: 55, h: 230 },
      { x: 615, y: 20, w: 55, h: 210 },
      { x: 615, y: 355, w: 55, h: 225 },
    ],
    lanterns: [
      { x: 145, y: 320, r: 255 },
      { x: 480, y: 300, r: 255 },
    ],
    emitters: [{ x: 90, y: 100, angle: 0 }],
    mirrors: [
      { x: 215, y: 100, angle: 0.55 },
      { x: 460, y: 490, angle: -0.35 },
    ],
    prisms: [],
    vines: [
      { id: 'v1', x: 304, y: 225, w: 46, h: 125 },
      { id: 'v2', x: 619, y: 230, w: 46, h: 125 },
    ],
    moths: [],
    flowers: [
      { x: 480, y: 130, kind: 'moon' },
      { x: 825, y: 165, kind: 'moon' },
      { x: 825, y: 440, kind: 'moon' },
    ],
    spritesSpawn: { x: 135, y: 340, count: 7 },
  },
  {
    name: 'Aube Éternelle',
    hint: 'Guidez le rayon à travers 3 miroirs jusqu’au Cristal Solaire et éveillez les Fleurs de Lune.',
    stones: [
      { x: 300, y: 140, w: 60, h: 250 },
      { x: 560, y: 20, w: 60, h: 225 },
      { x: 560, y: 365, w: 60, h: 215 },
    ],
    lanterns: [
      { x: 145, y: 470, r: 255 },
      { x: 445, y: 300, r: 255 },
    ],
    emitters: [{ x: 85, y: 90, angle: 0 }],
    mirrors: [
      { x: 455, y: 90, angle: 2.1 },
      { x: 455, y: 505, angle: 0.5 },
      { x: 710, y: 125, angle: 0.9 },
    ],
    prisms: [],
    vines: [{ id: 'v1', x: 565, y: 245, w: 50, h: 120 }],
    moths: [],
    flowers: [
      { x: 845, y: 470, kind: 'solar' },
      { x: 455, y: 280, kind: 'moon' },
      { x: 830, y: 295, kind: 'moon' },
    ],
    spritesSpawn: { x: 130, y: 485, count: 8 },
  },
  // === NEW EXPANSION CLEARINGS ===
  {
    name: "Le Prisme d'Aurore",
    hint: 'NOUVEAU : Orientez le Prisme triangulaire pour diviser le rayon en 2 faisceaux et éveiller les deux Cristaux Solaires !',
    stones: [
      { x: 560, y: 245, w: 50, h: 110 },
    ],
    lanterns: [{ x: 185, y: 465, r: 260 }],
    emitters: [{ x: 85, y: 300, angle: 0 }],
    mirrors: [],
    prisms: [{ x: 380, y: 300, angle: 0.65 }],
    vines: [],
    moths: [],
    flowers: [
      { x: 760, y: 145, kind: 'solar' },
      { x: 760, y: 455, kind: 'solar' },
      { x: 760, y: 300, kind: 'moon' },
    ],
    spritesSpawn: { x: 165, y: 475, count: 6 },
  },
  {
    name: 'Veilleurs de Nuit',
    hint: 'NOUVEAU : Les Mites d’Ombre effraient vos Lumières ! Éclairez-les directement avec vos Lanternes pour les purifier.',
    stones: [
      { x: 350, y: 20, w: 55, h: 215 },
      { x: 350, y: 375, w: 55, h: 205 },
      { x: 635, y: 175, w: 55, h: 250 },
    ],
    lanterns: [
      { x: 150, y: 220, r: 255 },
      { x: 150, y: 410, r: 255 },
    ],
    emitters: [],
    mirrors: [],
    prisms: [],
    vines: [],
    moths: [
      { x1: 495, y1: 120, x2: 495, y2: 480, speed: 1.3 },
      { x1: 790, y1: 110, x2: 790, y2: 490, speed: 1.5 },
    ],
    flowers: [
      { x: 505, y: 300, kind: 'moon' },
      { x: 830, y: 150, kind: 'moon' },
      { x: 830, y: 450, kind: 'moon' },
    ],
    spritesSpawn: { x: 135, y: 310, count: 7 },
  },
  {
    name: 'Cathédrale de Verre',
    hint: 'Combinez Miroir et Prisme séparateur pour dissoudre la ronce, purifier les Mites et éveiller le double autel.',
    stones: [
      { x: 525, y: 20, w: 50, h: 165 },
      { x: 525, y: 300, w: 50, h: 110 },
    ],
    lanterns: [
      { x: 140, y: 320, r: 250 },
      { x: 430, y: 480, r: 250 },
    ],
    emitters: [{ x: 85, y: 110, angle: 0 }],
    mirrors: [{ x: 330, y: 110, angle: 2.2 }],
    prisms: [{ x: 330, y: 320, angle: -0.5 }],
    vines: [{ id: 'v1', x: 528, y: 185, w: 44, h: 115 }],
    moths: [
      { x1: 690, y1: 130, x2: 690, y2: 470, speed: 1.45 },
    ],
    flowers: [
      { x: 810, y: 130, kind: 'solar' },
      { x: 810, y: 510, kind: 'solar' },
      { x: 785, y: 320, kind: 'moon' },
    ],
    spritesSpawn: { x: 135, y: 340, count: 7 },
  },
  {
    name: "BOSS : L'Éclipse",
    hint: 'BOSS : Maintenez les rayons solaires sur L’Éclipse (grâce aux Miroirs & au Prisme) pour la purifier 3 fois et ramener l’Aube !',
    stones: [],
    lanterns: [
      { x: 145, y: 300, r: 260 },
      { x: 815, y: 300, r: 260 },
    ],
    emitters: [
      { x: 80, y: 105, angle: 0 },
      { x: 80, y: 495, angle: 0 },
    ],
    mirrors: [
      { x: 255, y: 105, angle: 0.45 },
      { x: 255, y: 495, angle: -0.45 },
    ],
    prisms: [
      { x: 405, y: 300, angle: 0 },
    ],
    vines: [],
    moths: [
      { x1: 720, y1: 120, x2: 720, y2: 480, speed: 1.35 },
    ],
    flowers: [
      { x: 830, y: 145, kind: 'moon' },
      { x: 830, y: 455, kind: 'moon' },
    ],
    spritesSpawn: { x: 155, y: 300, count: 8 },
    boss: {
      cx: 600,
      cy: 300,
      orbitRx: 75,
      orbitRy: 125,
      r: 44,
      maxHp: 3,
    },
  },
];

function raySegmentHit(ox, oy, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-7) return null;
  const qx = x1 - ox;
  const qy = y1 - oy;
  const t = (qx * sy - qy * sx) / denom;
  const u = (qx * dy - qy * dx) / denom;
  if (t > 0.01 && u >= 0 && u <= 1) {
    return { t, x: ox + dx * t, y: oy + dy * t };
  }
  return null;
}

function rayCircleHit(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtD = Math.sqrt(disc);
  const t1 = (-b - sqrtD) / 2;
  const t2 = (-b + sqrtD) / 2;
  const t = t1 > 0.5 ? t1 : t2 > 0.5 ? t2 : null;
  if (t === null) return null;
  return { t, x: ox + dx * t, y: oy + dy * t };
}

function rectToSegments(r) {
  return [
    [r.x, r.y, r.x + r.w, r.y],
    [r.x + r.w, r.y, r.x + r.w, r.y + r.h],
    [r.x + r.w, r.y + r.h, r.x, r.y + r.h],
    [r.x, r.y + r.h, r.x, r.y],
  ];
}

function computeVisibilityPolygon(ox, oy, rects) {
  const segs = [
    [0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0],
  ];
  const pts = [
    [0, 0], [W, 0], [W, H], [0, H],
  ];
  for (const r of rects) {
    segs.push(...rectToSegments(r));
    pts.push(
      [r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h],
    );
  }
  const angles = [];
  for (const [px, py] of pts) {
    const a = Math.atan2(py - oy, px - ox);
    angles.push(a - 0.0004, a, a + 0.0004);
  }
  angles.sort((a, b) => a - b);

  const poly = [];
  for (const a of angles) {
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let best = null;
    for (const s of segs) {
      const hit = raySegmentHit(ox, oy, dx, dy, s[0], s[1], s[2], s[3]);
      if (hit && (!best || hit.t < best.t)) best = hit;
    }
    if (best) poly.push(best);
  }
  return poly;
}

function pointInRect(px, py, r, pad = 0) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

function segmentBlocked(x1, y1, x2, y2, rects) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  for (const r of rects) {
    for (const s of rectToSegments(r)) {
      const hit = raySegmentHit(x1, y1, ux, uy, s[0], s[1], s[2], s[3]);
      if (hit && hit.t < dist - 2) return true;
    }
  }
  return false;
}

function pointSegDist(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

export function createLumenGame({ canvas, sound, onHint, onHud, onOverlay, onLevelChange, onProgressSave }) {
  const ctx = canvas.getContext('2d');
  let rafId = null;
  let running = true;
  let levelIdx = 0;
  let clearedSet = new Set();

  let lanterns = [];
  let mirrors = [];
  let prisms = [];
  let vines = [];
  let moths = [];
  let flowers = [];
  let sprites = [];
  let motes = [];
  let particles = [];
  let beams = [];
  let levelWon = false;

  // Boss runtime state
  let boss = null;
  let levelTime = 0;
  let dawnGlow = 0;

  let dragTarget = null; // { type: 'lantern'|'mirror'|'prism', index }
  let hoverTarget = null;

  for (let i = 0; i < 46; i++) {
    motes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 14,
      r: 1.2 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function getLevel() {
    return LEVELS[levelIdx];
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 24 + Math.random() * 95;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 2.5,
        life: 0.5 + Math.random() * 0.5,
        maxLife: 1.0,
        color,
      });
    }
  }

  function resetLevel(idx = levelIdx, keepOverlayClosed = true) {
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const lv = getLevel();
    lanterns = lv.lanterns.map((l) => ({ ...l }));
    mirrors = lv.mirrors.map((m) => ({ ...m, len: 56 }));
    prisms = (lv.prisms || []).map((p) => ({ ...p, r: 22 }));
    vines = lv.vines.map((v) => ({ ...v, hp: 1.0, dissolved: false }));
    moths = (lv.moths || []).map((m, i) => ({
      ...m,
      x: m.x1,
      y: m.y1,
      phase: i * 1.4,
      hp: 1.0,
      purified: false,
    }));
    flowers = lv.flowers.map((f) => ({ ...f, bloom: 0, bloomed: false }));
    sprites = [];
    for (let i = 0; i < lv.spritesSpawn.count; i++) {
      const a = (i / lv.spritesSpawn.count) * Math.PI * 2;
      sprites.push({
        x: lv.spritesSpawn.x + Math.cos(a) * 18,
        y: lv.spritesSpawn.y + Math.sin(a) * 18,
        vx: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
    boss = lv.boss
      ? {
          ...lv.boss,
          x: lv.boss.cx,
          y: lv.boss.cy,
          hp: lv.boss.maxHp,
          charge: 0,
          hitFlash: 0,
          purified: false,
        }
      : null;

    particles = [];
    beams = [];
    dragTarget = null;
    levelTime = 0;
    dawnGlow = 0;
    levelWon = false;

    if (keepOverlayClosed) onOverlay(null);
    onLevelChange(levelIdx, LEVELS.length, clearedSet);
    onHint?.(lv.hint);
    syncHud();
  }

  function syncHud() {
    const lv = getLevel();
    const bloomedCount = flowers.filter((f) => f.bloomed).length;
    const items = [
      { label: 'Clairière', value: `${levelIdx + 1}/${LEVELS.length}` },
      { label: 'Fleurs', value: `${bloomedCount}/${flowers.length}` },
      { label: 'Nom', value: lv.name },
    ];
    if (boss) {
      items.push({
        label: 'Éclipse',
        value: boss.purified ? 'Purifiée' : `${'◆'.repeat(boss.hp)}${'◇'.repeat(boss.maxHp - boss.hp)}`,
      });
    }
    onHud(items);
  }

  function traceSunbeams() {
    const lv = getLevel();
    const outBeams = [];
    const activeVines = vines.filter((v) => !v.dissolved);

    const queue = lv.emitters.map((em) => ({
      ox: em.x,
      oy: em.y,
      dx: Math.cos(em.angle),
      dy: Math.sin(em.angle),
      depth: 0,
      skipMirror: -1,
      skipPrism: -1,
      color: '#fef3c7',
    }));

    let guard = 0;
    while (queue.length > 0 && guard < 24) {
      guard++;
      const ray = queue.shift();
      if (ray.depth > 6) continue;

      let best = null;
      let hitKind = 'wall';
      let hitObj = null;
      let hitIdx = -1;

      const bounds = [
        [0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0],
      ];
      for (const s of bounds) {
        const h = raySegmentHit(ray.ox, ray.oy, ray.dx, ray.dy, s[0], s[1], s[2], s[3]);
        if (h && (!best || h.t < best.t)) { best = h; hitKind = 'wall'; }
      }

      for (const st of lv.stones) {
        for (const s of rectToSegments(st)) {
          const h = raySegmentHit(ray.ox, ray.oy, ray.dx, ray.dy, s[0], s[1], s[2], s[3]);
          if (h && (!best || h.t < best.t)) { best = h; hitKind = 'stone'; }
        }
      }

      for (const v of activeVines) {
        for (const s of rectToSegments(v)) {
          const h = raySegmentHit(ray.ox, ray.oy, ray.dx, ray.dy, s[0], s[1], s[2], s[3]);
          if (h && (!best || h.t < best.t)) { best = h; hitKind = 'vine'; hitObj = v; }
        }
      }

      mirrors.forEach((m, mi) => {
        if (mi === ray.skipMirror) return;
        const mx1 = m.x - Math.cos(m.angle) * (m.len / 2);
        const my1 = m.y - Math.sin(m.angle) * (m.len / 2);
        const mx2 = m.x + Math.cos(m.angle) * (m.len / 2);
        const my2 = m.y + Math.sin(m.angle) * (m.len / 2);
        const h = raySegmentHit(ray.ox, ray.oy, ray.dx, ray.dy, mx1, my1, mx2, my2);
        if (h && (!best || h.t < best.t)) {
          best = h;
          hitKind = 'mirror';
          hitObj = m;
          hitIdx = mi;
        }
      });

      prisms.forEach((p, pi) => {
        if (pi === ray.skipPrism) return;
        const h = rayCircleHit(ray.ox, ray.oy, ray.dx, ray.dy, p.x, p.y, p.r);
        if (h && (!best || h.t < best.t)) {
          best = h;
          hitKind = 'prism';
          hitObj = p;
          hitIdx = pi;
        }
      });

      if (!best) continue;
      outBeams.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: best.x,
        y2: best.y,
        hitKind,
        hitObj,
        color: ray.color,
      });

      if (hitKind === 'mirror' && hitObj) {
        const nx = -Math.sin(hitObj.angle);
        const ny = Math.cos(hitObj.angle);
        const dot = ray.dx * nx + ray.dy * ny;
        const ndx = ray.dx - 2 * dot * nx;
        const ndy = ray.dy - 2 * dot * ny;
        queue.push({
          ox: best.x + ndx * 0.5,
          oy: best.y + ndy * 0.5,
          dx: ndx,
          dy: ndy,
          depth: ray.depth + 1,
          skipMirror: hitIdx,
          skipPrism: -1,
          color: ray.color,
        });
      } else if (hitKind === 'prism' && hitObj) {
        // Split into 2 glowing rays!
        const a1 = hitObj.angle - PRISM_SPREAD;
        const a2 = hitObj.angle + PRISM_SPREAD;
        queue.push({
          ox: hitObj.x + Math.cos(a1) * (hitObj.r + 1),
          oy: hitObj.y + Math.sin(a1) * (hitObj.r + 1),
          dx: Math.cos(a1),
          dy: Math.sin(a1),
          depth: ray.depth + 1,
          skipMirror: -1,
          skipPrism: hitIdx,
          color: '#fde68a',
        });
        queue.push({
          ox: hitObj.x + Math.cos(a2) * (hitObj.r + 1),
          oy: hitObj.y + Math.sin(a2) * (hitObj.r + 1),
          dx: Math.cos(a2),
          dy: Math.sin(a2),
          depth: ray.depth + 1,
          skipMirror: -1,
          skipPrism: hitIdx,
          color: '#a7f3d0',
        });
      }
    }

    return outBeams;
  }

  function isPointLit(px, py, solidRects) {
    if (dawnGlow > 0.5) return true;
    for (const l of lanterns) {
      const d = Math.hypot(px - l.x, py - l.y);
      if (d < l.r - 12 && !segmentBlocked(l.x, l.y, px, py, solidRects)) {
        return true;
      }
    }
    for (const b of beams) {
      if (pointSegDist(px, py, b.x1, b.y1, b.x2, b.y2) < 26) {
        return true;
      }
    }
    return false;
  }

  function checkLevelComplete() {
    const lv = getLevel();
    const bossDone = !boss || boss.purified;
    if (!levelWon && bossDone && flowers.every((f) => f.bloomed)) {
      levelWon = true;
      clearedSet.add(levelIdx);
      sound.win();
      onProgressSave((d) => {
        d.lumen.cleared = Math.max(d.lumen.cleared, clearedSet.size);
        d.lumen.total = LEVELS.length;
      });
      onLevelChange(levelIdx, LEVELS.length, clearedSet);

      const isLast = levelIdx >= LEVELS.length - 1;
      onOverlay({
        kicker: isLast ? 'Éclipse Purifiée' : `Clairière ${levelIdx + 1} fleurie`,
        title: isLast ? 'L’Aube Éternelle !' : lv.name,
        text: isLast
          ? 'Vous avez dissipé L’Éclipse et éveillé les 10 sanctuaires lumineux.'
          : 'Les Lumières dansent dans la clairière apaisée.',
        actions: isLast
          ? [
              { label: 'Rejouer le voyage', primary: true, onClick: () => resetLevel(0) },
              { label: 'Menu principal', onClick: 'menu' },
            ]
          : [
              { label: 'Clairière suivante →', primary: true, onClick: () => resetLevel(levelIdx + 1) },
              { label: 'Rejouer', onClick: () => resetLevel(levelIdx) },
            ],
      });
    }
  }

  function step(dt) {
    const lv = getLevel();
    levelTime += dt;
    beams = traceSunbeams();

    if (boss && boss.purified) {
      dawnGlow = Math.min(1, dawnGlow + dt * 0.8);
    }

    // Dissolve vines hit by sunbeams
    for (const b of beams) {
      if (b.hitKind === 'vine' && b.hitObj && !b.hitObj.dissolved) {
        b.hitObj.hp -= dt * 0.9;
        if (Math.random() < 0.4) spawnParticles(b.x2, b.y2, '#fde68a', 1);
        if (b.hitObj.hp <= 0) {
          b.hitObj.dissolved = true;
          sound.wilt();
          spawnParticles(b.hitObj.x + b.hitObj.w / 2, b.hitObj.y + b.hitObj.h / 2, '#6ee7b7', 22);
        }
      }
    }

    const solidRects = [...lv.stones, ...vines.filter((v) => !v.dissolved)];

    // Update Shadow Moths
    for (const m of moths) {
      if (m.purified) continue;
      m.phase += dt * m.speed;
      const t = 0.5 + 0.5 * Math.sin(m.phase);
      m.x = m.x1 + (m.x2 - m.x1) * t;
      m.y = m.y1 + (m.y2 - m.y1) * t;

      // Check if illuminated by Lantern or Sunbeam
      let litPower = 0;
      for (const l of lanterns) {
        const d = Math.hypot(m.x - l.x, m.y - l.y);
        if (d < l.r * 0.78 && !segmentBlocked(l.x, l.y, m.x, m.y, solidRects)) litPower += 1;
      }
      for (const b of beams) {
        if (pointSegDist(m.x, m.y, b.x1, b.y1, b.x2, b.y2) < 28) litPower += 1.6;
      }

      if (litPower > 0) {
        m.hp -= dt * 0.95 * litPower;
        if (Math.random() < 0.35) spawnParticles(m.x, m.y, '#fde68a', 1);
        if (m.hp <= 0) {
          m.purified = true;
          sound.bloom(5);
          spawnParticles(m.x, m.y, '#fde68a', 20);
        }
      } else {
        m.hp = Math.min(1, m.hp + dt * 0.25);
      }
    }

    // Update Eclipse Boss
    if (boss && !boss.purified) {
      if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt * 2.5);
      const phase = boss.maxHp - boss.hp;
      const spd = 0.52 + phase * 0.22;
      boss.x = boss.cx + Math.cos(levelTime * spd * 0.8) * boss.orbitRx;
      boss.y = boss.cy + Math.sin(levelTime * spd) * boss.orbitRy;

      // Count how many sunbeams strike L'Éclipse
      let beamHits = 0;
      for (const b of beams) {
        if (pointSegDist(boss.x, boss.y, b.x1, b.y1, b.x2, b.y2) < boss.r + 14) {
          beamHits++;
        }
      }

      if (beamHits > 0) {
        boss.charge = Math.min(1, boss.charge + dt * (0.38 + beamHits * 0.22));
        if (Math.random() < 0.5) spawnParticles(boss.x, boss.y, '#fde68a', 1);
        if (boss.charge >= 1) {
          boss.hp -= 1;
          boss.charge = 0;
          boss.hitFlash = 1.0;
          sound.win();
          spawnParticles(boss.x, boss.y, '#fde68a', 36);
          if (boss.hp <= 0) {
            boss.purified = true;
            // Purify remaining moths too!
            moths.forEach((m) => { m.purified = true; });
            onHint?.('L’Éclipse s’est transformée en Aube ! Guidez les Lumières vers les deux Fleurs de Lune finales.');
          } else {
            onHint?.(`L’Éclipse vacille ! (${boss.hp} couche(s) d’ombre restante(s)) — Suivez son orbite avec vos rayons !`);
            // Spawn an extra patrolling Shadow Moth for phase escalation
            moths.push({
              x1: 540,
              y1: 110,
              x2: 540,
              y2: 490,
              x: 540,
              y: 300,
              speed: 1.5,
              phase: levelTime,
              hp: 1.0,
              purified: false,
            });
          }
          syncHud();
          checkLevelComplete();
        }
      } else {
        boss.charge = Math.max(0, boss.charge - dt * 0.14);
      }
    }

    // Update sprites
    for (let i = 0; i < sprites.length; i++) {
      const sp = sprites[i];
      sp.phase += dt * 3.2;

      let targetX = null;
      let targetY = null;
      let bestScore = Infinity;

      for (const fl of flowers) {
        if (fl.kind !== 'moon' || fl.bloomed) continue;
        const d = Math.hypot(fl.x - sp.x, fl.y - sp.y);
        if (d < 300 && isPointLit(fl.x, fl.y, solidRects) && !segmentBlocked(sp.x, sp.y, fl.x, fl.y, solidRects)) {
          if (d * 0.65 < bestScore) {
            bestScore = d * 0.65;
            targetX = fl.x;
            targetY = fl.y;
          }
        }
      }

      for (const l of lanterns) {
        const d = Math.hypot(l.x - sp.x, l.y - sp.y);
        if (d < l.r + 75 && !segmentBlocked(sp.x, sp.y, l.x, l.y, solidRects)) {
          if (d < bestScore) {
            bestScore = d;
            targetX = l.x;
            targetY = l.y;
          }
        }
      }

      if (targetX !== null) {
        const dx = targetX - sp.x;
        const dy = targetY - sp.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > 28) {
          sp.vx += (dx / dist) * 265 * dt;
          sp.vy += (dy / dist) * 265 * dt;
        }
      }

      // Shy away from active Shadow Moths & living Eclipse Boss
      for (const m of moths) {
        if (m.purified) continue;
        const dx = sp.x - m.x;
        const dy = sp.y - m.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 105) {
          sp.vx += (dx / d) * 420 * dt;
          sp.vy += (dy / d) * 420 * dt;
        }
      }
      if (boss && !boss.purified) {
        const dx = sp.x - boss.x;
        const dy = sp.y - boss.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 120) {
          sp.vx += (dx / d) * 420 * dt;
          sp.vy += (dy / d) * 420 * dt;
        }
      }

      sp.vx += Math.cos(sp.phase) * 22 * dt;
      sp.vy += Math.sin(sp.phase * 1.1) * 22 * dt;
      for (let j = 0; j < sprites.length; j++) {
        if (i === j) continue;
        const other = sprites[j];
        const dx = sp.x - other.x;
        const dy = sp.y - other.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 26) {
          sp.vx += (dx / d) * 140 * dt;
          sp.vy += (dy / d) * 140 * dt;
        }
      }

      sp.vx *= 0.92;
      sp.vy *= 0.92;
      const spd = Math.hypot(sp.vx, sp.vy);
      if (spd > 158) {
        sp.vx = (sp.vx / spd) * 158;
        sp.vy = (sp.vy / spd) * 158;
      }

      const nx = sp.x + sp.vx * dt;
      const ny = sp.y + sp.vy * dt;
      let blockedX = nx < 16 || nx > W - 16;
      let blockedY = ny < 16 || ny > H - 16;
      for (const r of solidRects) {
        if (pointInRect(nx, sp.y, r, 8)) blockedX = true;
        if (pointInRect(sp.x, ny, r, 8)) blockedY = true;
      }
      if (!blockedX) sp.x = nx; else sp.vx *= -0.4;
      if (!blockedY) sp.y = ny; else sp.vy *= -0.4;
    }

    // Flower blooming
    let newlyBloomed = false;
    flowers.forEach((fl, fi) => {
      if (fl.bloomed) return;
      if (fl.kind === 'solar') {
        let hit = false;
        for (const b of beams) {
          if (pointSegDist(fl.x, fl.y, b.x1, b.y1, b.x2, b.y2) < 28) {
            hit = true;
            break;
          }
        }
        fl.bloom = Math.max(0, Math.min(1, fl.bloom + (hit ? dt * 0.95 : -dt * 0.35)));
      } else {
        const lit = isPointLit(fl.x, fl.y, solidRects);
        let hasSprite = false;
        for (const sp of sprites) {
          if (Math.hypot(sp.x - fl.x, sp.y - fl.y) < 52) {
            hasSprite = true;
            break;
          }
        }
        if (lit && hasSprite) fl.bloom = Math.min(1, fl.bloom + dt * 0.85);
        else fl.bloom = Math.max(0, fl.bloom - dt * 0.15);
      }

      if (fl.bloom >= 1) {
        fl.bloomed = true;
        newlyBloomed = true;
        sound.bloom(fi + 2);
        spawnParticles(fl.x, fl.y, fl.kind === 'solar' ? '#fde68a' : '#6ee7b7', 22);
      }
    });

    if (newlyBloomed) {
      syncHud();
      checkLevelComplete();
    }

    for (const m of motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.phase += dt * 1.5;
      if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
      if (m.x < -10) m.x = W + 10;
      if (m.x > W + 10) m.x = -10;
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawFlower(fl, time) {
    const isSolar = fl.kind === 'solar';
    const col = isSolar ? '#fde68a' : '#6ee7b7';
    const petalCount = isSolar ? 8 : 6;
    const open = fl.bloomed ? 1 : fl.bloom;

    ctx.save();
    ctx.translate(fl.x, fl.y);
    if (open > 0.05) {
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 26 + open * 34);
      grad.addColorStop(0, isSolar ? `rgba(253, 230, 138, ${0.38 * open})` : `rgba(110, 231, 183, ${0.36 * open})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + open * 34, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!fl.bloomed && open > 0.01) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + open * Math.PI * 2);
      ctx.stroke();
    }
    ctx.rotate(time * (fl.bloomed ? 0.35 : 0.08));
    for (let i = 0; i < petalCount; i++) {
      ctx.save();
      ctx.rotate((i / petalCount) * Math.PI * 2);
      const len = 9 + open * 13;
      const wid = 4 + open * 4;
      ctx.fillStyle = fl.bloomed ? col : 'rgba(203, 213, 225, 0.35)';
      ctx.beginPath();
      ctx.ellipse(len * 0.6, 0, len * 0.6, wid, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = fl.bloomed ? '#ffffff' : isSolar ? '#f59e0b' : '#34d399';
    ctx.beginPath();
    ctx.arc(0, 0, 5 + open * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const lv = getLevel();
    const time = performance.now() * 0.001;
    const solidRects = [...lv.stones, ...vines.filter((v) => !v.dissolved)];

    ctx.save();
    ctx.scale(canvas.width / W, canvas.height / H);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#070c16');
    bg.addColorStop(1, '#0c1524');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (dawnGlow > 0) {
      const dg = ctx.createRadialGradient(W * 0.62, H / 2, 20, W * 0.62, H / 2, 560);
      dg.addColorStop(0, `rgba(253, 230, 138, ${0.32 * dawnGlow})`);
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, W, H);
    }

    // Real-time visibility-clipped lantern light pools
    for (const l of lanterns) {
      const poly = computeVisibilityPolygon(l.x, l.y, solidRects);
      if (poly.length > 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(poly[0].x, poly[0].y);
        for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
        ctx.closePath();
        ctx.clip();

        const pulse = 1 + Math.sin(time * 2.2) * 0.025;
        const grad = ctx.createRadialGradient(l.x, l.y, 10, l.x, l.y, l.r * pulse);
        grad.addColorStop(0, 'rgba(253, 230, 138, 0.34)');
        grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.14)');
        grad.addColorStop(1, 'rgba(12, 21, 36, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    for (const m of motes) {
      const alpha = 0.14 + 0.12 * Math.sin(m.phase);
      ctx.fillStyle = `rgba(253, 230, 138, ${alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sunbeams
    for (const b of beams) {
      ctx.save();
      ctx.strokeStyle = b.color === '#a7f3d0' ? 'rgba(110, 231, 183, 0.25)' : 'rgba(253, 230, 138, 0.25)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = b.color || '#fef3c7';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x2, b.y2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Stones
    for (const st of lv.stones) {
      ctx.fillStyle = '#121b2c';
      ctx.beginPath();
      ctx.roundRect(st.x, st.y, st.w, st.h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Shadow Vines
    for (const v of vines) {
      if (v.dissolved) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0.2, v.hp);
      ctx.fillStyle = '#1f1221';
      ctx.beginPath();
      ctx.roundRect(v.x, v.y, v.w, v.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
      ctx.beginPath();
      for (let y = v.y + 12; y < v.y + v.h - 8; y += 22) {
        ctx.moveTo(v.x + 6, y);
        ctx.quadraticCurveTo(v.x + v.w / 2, y + 10, v.x + v.w - 6, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Emitters
    for (const em of lv.emitters) {
      ctx.save();
      ctx.translate(em.x, em.y);
      ctx.rotate(em.angle);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(5, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Crystal Mirrors
    mirrors.forEach((m, idx) => {
      const isActive = (dragTarget?.type === 'mirror' && dragTarget.index === idx) ||
        (hoverTarget?.type === 'mirror' && hoverTarget.index === idx);
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.strokeStyle = isActive ? 'rgba(253, 230, 138, 0.78)' : 'rgba(253, 230, 138, 0.25)';
      ctx.lineWidth = isActive ? 2 : 1.2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.rotate(m.angle);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-m.len / 2, 0);
      ctx.lineTo(m.len / 2, 0);
      ctx.stroke();
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-m.len / 2 + 3, 0);
      ctx.lineTo(m.len / 2 - 3, 0);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Split-Prisms (triangular rotating crystals!)
    prisms.forEach((p, idx) => {
      const isActive = (dragTarget?.type === 'prism' && dragTarget.index === idx) ||
        (hoverTarget?.type === 'prism' && hoverTarget.index === idx);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = isActive ? 'rgba(110, 231, 183, 0.85)' : 'rgba(110, 231, 183, 0.28)';
      ctx.lineWidth = isActive ? 2 : 1.2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(p.angle);
      ctx.fillStyle = 'rgba(110, 231, 183, 0.22)';
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.r + 4, 0);
      ctx.lineTo(-p.r * 0.85, -p.r * 0.9);
      ctx.lineTo(-p.r * 0.85, p.r * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Internal sparkle
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Shadow Moths
    for (const m of moths) {
      if (m.purified) continue;
      ctx.save();
      ctx.translate(m.x, m.y);
      const wing = Math.sin(time * 12 + m.phase) * 0.35;
      // Dark fear aura
      ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      // Purification ring when being lit
      if (m.hp < 0.99) {
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + (1 - m.hp) * Math.PI * 2);
        ctx.stroke();
      }
      // Wings
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.ellipse(-9, -2, 10, 6 + wing * 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(9, -2, 10, 6 + wing * 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Eclipse Boss
    if (boss) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      if (boss.purified) {
        // Giant Dawn Lotus!
        ctx.rotate(time * 0.3);
        for (let i = 0; i < 12; i++) {
          ctx.save();
          ctx.rotate((i / 12) * Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#6ee7b7';
          ctx.beginPath();
          ctx.ellipse(26, 0, 20, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Shadow Eclipse Core
        ctx.fillStyle = 'rgba(15, 10, 24, 0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, boss.r + 22, 0, Math.PI * 2);
        ctx.fill();
        // Rotating shadow petals
        ctx.save();
        ctx.rotate(-time * 0.8);
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.fillStyle = boss.hitFlash > 0 ? '#fde68a' : '#2a1328';
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(boss.r * 0.85, 0, 14, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        // Dark eclipse disc + golden corona
        ctx.fillStyle = '#090910';
        ctx.strokeStyle = boss.charge > 0.05 ? '#fde68a' : '#fb7185';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, boss.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Purification progress ring
        if (boss.charge > 0.01) {
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(0, 0, boss.r + 8, -Math.PI / 2, -Math.PI / 2 + boss.charge * Math.PI * 2);
          ctx.stroke();
        }
        // Remaining shadow pips
        for (let i = 0; i < boss.maxHp; i++) {
          ctx.fillStyle = i < boss.hp ? '#fb7185' : '#fde68a';
          ctx.beginPath();
          ctx.arc(-14 + i * 14, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Flowers
    for (const fl of flowers) drawFlower(fl, time);

    // Lanterns
    lanterns.forEach((l, idx) => {
      const isActive = (dragTarget?.type === 'lantern' && dragTarget.index === idx) ||
        (hoverTarget?.type === 'lantern' && hoverTarget.index === idx);
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.strokeStyle = isActive ? '#fde68a' : 'rgba(253, 230, 138, 0.45)';
      ctx.lineWidth = isActive ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Lumière sprites
    for (const sp of sprites) {
      ctx.save();
      ctx.fillStyle = 'rgba(110, 231, 183, 0.25)';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  function findInteractive(pt) {
    for (let i = 0; i < lanterns.length; i++) {
      if (Math.hypot(pt.x - lanterns[i].x, pt.y - lanterns[i].y) < 30) {
        return { type: 'lantern', index: i };
      }
    }
    for (let i = 0; i < mirrors.length; i++) {
      if (Math.hypot(pt.x - mirrors[i].x, pt.y - mirrors[i].y) < 38) {
        return { type: 'mirror', index: i };
      }
    }
    for (let i = 0; i < prisms.length; i++) {
      if (Math.hypot(pt.x - prisms[i].x, pt.y - prisms[i].y) < 38) {
        return { type: 'prism', index: i };
      }
    }
    return null;
  }

  function onPointerDown(e) {
    const pt = toLogical(e);
    const hit = findInteractive(pt);
    if (hit) {
      dragTarget = hit;
      sound.click();
      canvas.setPointerCapture?.(e.pointerId);
    }
  }

  function onPointerMove(e) {
    const pt = toLogical(e);
    if (!dragTarget) {
      hoverTarget = findInteractive(pt);
      canvas.style.cursor = hoverTarget ? 'grab' : 'default';
      return;
    }
    canvas.style.cursor = 'grabbing';
    const lv = getLevel();
    const solidRects = [...lv.stones, ...vines.filter((v) => !v.dissolved)];

    if (dragTarget.type === 'lantern') {
      const l = lanterns[dragTarget.index];
      const tx = Math.max(24, Math.min(W - 24, pt.x));
      const ty = Math.max(24, Math.min(H - 24, pt.y));
      const blocked = solidRects.some((r) => pointInRect(tx, ty, r, 14));
      if (!blocked) {
        l.x = tx;
        l.y = ty;
      }
    } else if (dragTarget.type === 'mirror') {
      const m = mirrors[dragTarget.index];
      const dx = pt.x - m.x;
      const dy = pt.y - m.y;
      if (Math.hypot(dx, dy) > 8) m.angle = Math.atan2(dy, dx);
    } else if (dragTarget.type === 'prism') {
      const p = prisms[dragTarget.index];
      const dx = pt.x - p.x;
      const dy = pt.y - p.y;
      if (Math.hypot(dx, dy) > 8) p.angle = Math.atan2(dy, dx);
    }
  }

  function onPointerUp() {
    dragTarget = null;
    canvas.style.cursor = hoverTarget ? 'grab' : 'default';
  }

  function onWheel(e) {
    if (hoverTarget?.type === 'mirror') {
      e.preventDefault();
      mirrors[hoverTarget.index].angle += (e.deltaY > 0 ? 1 : -1) * 0.08;
    } else if (hoverTarget?.type === 'prism') {
      e.preventDefault();
      prisms[hoverTarget.index].angle += (e.deltaY > 0 ? 1 : -1) * 0.08;
    }
  }

  function onKeyDown(e) {
    if (e.code === 'KeyR') resetLevel(levelIdx);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  let last = performance.now();
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  resetLevel(0);
  rafId = requestAnimationFrame(loop);

  return {
    restart: () => resetLevel(levelIdx),
    selectLevel: (idx) => resetLevel(idx),
    setVirtualKey: () => {},
    destroy: () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      canvas.style.cursor = 'default';
    },
  };
}
