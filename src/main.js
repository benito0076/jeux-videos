import { sound } from './audio.js';
import { loadProgress, saveProgress } from './storage.js';
import { createViceHorizon3DGame } from './games/viceHorizon3d.js';
import { createEchoChronoGame } from './games/echoChrono.js';
import { createSynthDeriveGame } from './games/synthDerive.js';
import { createGravitePortailsGame } from './games/gravitePortails.js';
import { createLumenGame } from './games/lumen.js';

const GAMES = [
  {
    id: 'vice',
    featured: true,
    title: 'Vice Horizon 3D',
    genre: 'Monde Ouvert · Action GTA 3D (WebGL)',
    accent: '#fb923c',
    desc: 'Ville ouverte en 3D temps réel : explorez à pied ou volez n’importe quel véhicule, driftez, sautez sur des rampes, semez la police (5★) via l’Atelier Peinture et détruisez le Boss Béhémoth Blindé.',
    controls: [
      { key: 'WASD / Flèches', label: 'Conduire / Marcher' },
      { key: 'E', label: 'Monter / Sortir' },
      { key: 'Shift / Espace', label: 'Nitro / Drift' },
      { key: 'Clic G / X', label: 'Impulsion EMP' },
      { key: 'C', label: 'Caméra 3D' },
    ],
    touchMode: 'dpad-action',
    touchActionLabel: 'EMP',
    factory: createViceHorizon3DGame,
    statText: (p) => `${p.vice?.cleared || 0}/${p.vice?.total || 5} missions`,
  },
  {
    id: 'echo',
    title: 'Écho-Chrono',
    genre: 'Puzzle · Action Temporel',
    accent: '#f59e0b',
    desc: 'Coopérez avec vos clones temporels à travers 10 chambres : téléporteurs de phase, faisceaux optiques et le Boss Gardien Chrono.',
    controls: [
      { key: 'WASD / Flèches', label: 'Déplacer' },
      { key: 'Espace', label: 'Créer Écho' },
      { key: 'X', label: 'Effacer Échos' },
    ],
    touchMode: 'dpad-action',
    touchActionLabel: 'ÉCHO',
    factory: createEchoChronoGame,
    statText: (p) => `${p.echo.cleared}/${p.echo.total} salles`,
  },
  {
    id: 'synth',
    title: 'Synth-Dérive',
    genre: 'Roguelite · Arcade Musical',
    accent: '#fb7185',
    desc: 'Composez la bande-son en combattant : 3 Boss uniques, mode OVERDRIVE ralenti, 11 améliorations et nouveaux ennemis rythmiques.',
    controls: [
      { key: 'WASD / Flèches', label: 'Piloter' },
      { key: 'Espace', label: 'Sync Dash' },
      { key: 'F / Clic D', label: 'Overdrive' },
    ],
    touchMode: 'dpad-action',
    touchActionLabel: 'DASH',
    factory: createSynthDeriveGame,
    statText: (p) => (p.synth.bestScore > 0 ? `Record ${p.synth.bestScore}` : '3 Boss · Infini'),
  },
  {
    id: 'gravity',
    title: 'Gravité & Portails',
    genre: 'Plateforme · Physique',
    accent: '#38bdf8',
    desc: '10 chambres de test : inversez la gravité, utilisez catapultes, champs d’émancipation, plateformes mobiles et affrontez la Tourelle Oméga.',
    controls: [
      { key: 'A / D', label: 'Courir' },
      { key: 'Espace', label: 'Gravité' },
      { key: 'Clic G / D (ou E)', label: 'Portails' },
    ],
    touchMode: 'lr-action',
    touchActionLabel: 'GRAVITÉ',
    factory: createGravitePortailsGame,
    statText: (p) => `${p.gravity.cleared}/${p.gravity.total} chambres`,
  },
  {
    id: 'lumen',
    title: 'Lumen',
    genre: 'Poétique · Lumière & Ombres',
    accent: '#fde68a',
    desc: '10 clairières en ombres temps réel : lanternes, miroirs, prismes séparateurs, mites d’ombre à purifier et le Boss L’Éclipse.',
    controls: [
      { key: 'Glisser', label: 'Lanterne / Miroir / Prisme' },
      { key: 'Molette', label: 'Pivoter' },
      { key: 'R', label: 'Réinitialiser' },
    ],
    touchMode: 'none',
    factory: createLumenGame,
    statText: (p) => `${p.lumen.cleared}/${p.lumen.total} clairières`,
  },
];

// DOM references
const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const gamesGrid = document.getElementById('games-grid');
const totalProgressEl = document.getElementById('total-progress');
const menuMuteBtn = document.getElementById('menu-mute-btn');
const gameMuteBtn = document.getElementById('game-mute-btn');
const backMenuBtn = document.getElementById('back-menu-btn');
const restartBtn = document.getElementById('restart-btn');
const gameTitleEl = document.getElementById('topbar-game-name');
const gameDotEl = document.getElementById('topbar-game-dot');
const hudPillsEl = document.getElementById('hud-pills');
const levelHintBannerEl = document.getElementById('level-hint-banner');
const hintKeysEl = document.getElementById('hint-keys');
const levelDotsEl = document.getElementById('level-dots');
const canvas = document.getElementById('game-canvas');
const stageOverlay = document.getElementById('stage-overlay');
const overlayCard = document.getElementById('overlay-card');
const touchControls = document.getElementById('touch-controls');

let activeGame = null;
let activeMeta = null;
let previewRaf = null;
const previewCanvases = new Map();

function updateMuteButtons() {
  const txt = sound.muted ? 'Son : Off' : 'Son : On';
  menuMuteBtn.textContent = txt;
  gameMuteBtn.textContent = txt;
}

function toggleMute() {
  sound.toggleMute();
  if (!sound.muted) sound.click();
  updateMuteButtons();
}

menuMuteBtn.addEventListener('click', toggleMute);
gameMuteBtn.addEventListener('click', toggleMute);

// ===================== LIVE MENU PREVIEWS =====================

function drawCardPreview(id, ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);

  if (id === 'echo') {
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, w, h);
    // Concentric rings
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
    ctx.lineWidth = 1;
    for (let r = 24; r <= 120; r += 26) {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Plate & gate
    const plateX = w * 0.28;
    const plateY = h * 0.34;
    const gateX = w * 0.66;
    const echoPhase = (t * 0.65) % 1;
    const ex = w * 0.14 + (plateX - w * 0.14) * Math.min(1, echoPhase * 1.8);
    const ey = h * 0.55 + (plateY - h * 0.55) * Math.min(1, echoPhase * 1.8);
    const onPlate = Math.hypot(ex - plateX, ey - plateY) < 16;

    // Circuit line
    ctx.strokeStyle = onPlate ? '#f59e0b' : 'rgba(255,255,255,0.12)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(plateX, plateY);
    ctx.lineTo(gateX, plateY);
    ctx.lineTo(gateX, h * 0.55);
    ctx.stroke();
    ctx.setLineDash([]);

    // Plate
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(plateX, plateY, 13, 0, Math.PI * 2);
    ctx.stroke();

    // Wall + Gate
    ctx.fillStyle = '#1b222e';
    ctx.fillRect(gateX - 5, 0, 10, h * 0.35);
    ctx.fillRect(gateX - 5, h * 0.72, 10, h * 0.28);
    if (!onPlate) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.38)';
      ctx.fillRect(gateX - 4, h * 0.35, 8, h * 0.37);
    }

    // Echo clone
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(ex, ey, 8, 0, Math.PI * 2);
    ctx.fill();

    // Present player crossing
    const px = w * 0.14 + Math.max(0, echoPhase - 0.3) * w * 0.98;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(Math.min(w * 0.85, px), h * 0.55, 8, 0, Math.PI * 2);
    ctx.fill();

    // Exit
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.55, 13, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'synth') {
    ctx.fillStyle = '#0c0f15';
    ctx.fillRect(0, 0, w, h);
    const beat = (t * 2) % 1;
    const pulse = Math.pow(1 - beat, 2);
    ctx.strokeStyle = `rgba(251, 113, 133, ${0.12 + pulse * 0.28})`;
    ctx.lineWidth = 1.5;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, k * 28 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Orbiting enemies
    for (let i = 0; i < 6; i++) {
      const a = t * 0.9 + (i / 6) * Math.PI * 2;
      const dist = 62 + Math.sin(t * 2 + i) * 14;
      const ex = w / 2 + Math.cos(a) * dist;
      const ey = h / 2 + Math.sin(a) * dist * 0.72;
      ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fb923c';
      ctx.beginPath();
      ctx.arc(ex, ey, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sync ring
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 16 + (1 - beat) * 24, 0, Math.PI * 2);
    ctx.stroke();
    // Ship
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(t * 1.4);
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (id === 'gravity') {
    ctx.fillStyle = '#0e131b';
    ctx.fillRect(0, 0, w, h);
    // Floor & elevated mid-right white portalable panels (clear of top badges)
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(w * 0.16, h - 18, w * 0.24, 14);
    ctx.fillRect(w * 0.56, 46, w * 0.22, 12);
    // Blue & orange portals
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w * 0.28, h - 18, 20, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fb923c';
    ctx.beginPath();
    ctx.ellipse(w * 0.67, 58, 20, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Falling & launching runner loop
    const p = (t * 0.75) % 1;
    let cx, cy;
    if (p < 0.5) {
      const k = p * 2;
      cx = w * 0.28;
      cy = 52 + k * k * (h - 74);
    } else {
      const k = (p - 0.5) * 2;
      cx = w * 0.67;
      cy = 62 + (1 - (1 - k) * (1 - k)) * (h - 92);
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(cx - 7, cy - 10, 14, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(cx, cy - 6, 5, 4);
  } else if (id === 'lumen') {
    ctx.fillStyle = '#070c16';
    ctx.fillRect(0, 0, w, h);
    const lx = w * 0.36 + Math.sin(t * 0.9) * 32;
    const ly = h * 0.52 + Math.cos(t * 1.1) * 20;
    // Warm light halo
    const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 110);
    grad.addColorStop(0, 'rgba(253, 230, 138, 0.38)');
    grad.addColorStop(1, 'rgba(7, 12, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Stone monolith
    ctx.fillStyle = '#121b2c';
    ctx.beginPath();
    ctx.roundRect(w * 0.58, h * 0.25, 22, h * 0.5, 5);
    ctx.fill();
    // Lantern
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fill();
    // Flocking fireflies
    for (let i = 0; i < 6; i++) {
      const a = t * 1.6 + i * 1.05;
      const sx = lx + Math.cos(a) * (18 + (i % 3) * 8);
      const sy = ly + Math.sin(a * 1.3) * (14 + (i % 2) * 8);
      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moonflower
    const fx = w * 0.8;
    const fy = h * 0.5;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(t * 0.4);
    ctx.fillStyle = '#6ee7b7';
    for (let p = 0; p < 6; p++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.ellipse(9, 0, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (id === 'vice') {
    // Sunset coastal skyline + 3D perspective boulevard + sports car & police chase
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, '#14192a');
    sky.addColorStop(0.6, '#2b2238');
    sky.addColorStop(1, '#c2594a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Warm sunset sun disc
    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, 58);
    sunGrad.addColorStop(0, '#fde68a');
    sunGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.55)');
    sunGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 58, 0, Math.PI * 2);
    ctx.fill();

    // City skyline silhouettes + glowing windows
    const towers = [
      [0.06, 0.14, 0.08], [0.16, 0.22, 0.09], [0.27, 0.18, 0.07],
      [0.66, 0.24, 0.08], [0.76, 0.16, 0.09], [0.87, 0.2, 0.08],
    ];
    for (const [tx, th, tw] of towers) {
      const bx = w * tx;
      const bw = w * tw;
      const bh = h * th;
      const by = h * 0.54 - bh;
      ctx.fillStyle = '#121826';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#fde68a';
      for (let wy = by + 6; wy < h * 0.52; wy += 9) {
        ctx.fillRect(bx + 5, wy, bw - 10, 2.5);
      }
    }

    // Ground & 3D perspective asphalt boulevard
    ctx.fillStyle = '#18222a';
    ctx.fillRect(0, h * 0.54, w, h * 0.46);
    ctx.fillStyle = '#14171f';
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.54);
    ctx.lineTo(w * 0.56, h * 0.54);
    ctx.lineTo(w * 0.88, h);
    ctx.lineTo(w * 0.12, h);
    ctx.closePath();
    ctx.fill();

    // Moving yellow dashed road stripes in perspective
    ctx.fillStyle = '#fbbf24';
    const scroll = (t * 2.2) % 1;
    for (let i = 0; i < 6; i++) {
      const p = ((i + scroll) / 6);
      const y1 = h * 0.54 + p * p * (h * 0.46);
      const y2 = h * 0.54 + Math.min(1, p + 0.08) * Math.min(1, p + 0.08) * (h * 0.46);
      const sw = 1.5 + p * 6;
      ctx.fillRect(w * 0.5 - sw / 2, y1, sw, Math.max(2, y2 - y1));
    }

    // Pursuing police interceptor flashing lights in distance
    const blink = Math.floor(t * 9) % 2 === 0;
    const copX = w * 0.43 + Math.sin(t * 2.2) * 10;
    const copY = h * 0.68;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(copX - 16, copY - 7, 32, 14);
    ctx.fillStyle = blink ? '#ef4444' : '#38bdf8';
    ctx.fillRect(copX - 9, copY - 10, 8, 3);
    ctx.fillStyle = !blink ? '#ef4444' : '#38bdf8';
    ctx.fillRect(copX + 1, copY - 10, 8, 3);

    // Foreground sunset sports coupe drifting
    const carX = w * 0.54 + Math.sin(t * 1.8) * 26;
    const carY = h * 0.83;
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.roundRect(carX - 28, carY - 11, 56, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(carX - 18, carY - 19, 36, 11, 4);
    ctx.fill();
    // Glowing taillights
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(carX - 24, carY - 3, 9, 4);
    ctx.fillRect(carX + 15, carY - 3, 9, 4);
  }
}

function startMenuPreviews() {
  stopMenuPreviews();
  function tick(now) {
    const t = now * 0.001;
    for (const [id, c] of previewCanvases.entries()) {
      const ctx = c.getContext('2d');
      drawCardPreview(id, ctx, c.width, c.height, t);
    }
    previewRaf = requestAnimationFrame(tick);
  }
  previewRaf = requestAnimationFrame(tick);
}

function stopMenuPreviews() {
  if (previewRaf) {
    cancelAnimationFrame(previewRaf);
    previewRaf = null;
  }
}

function renderMenu() {
  const progress = loadProgress();
  const totalCleared = (progress.vice?.cleared || 0) + progress.echo.cleared + progress.gravity.cleared + progress.lumen.cleared;
  const totalLevels = (progress.vice?.total || 5) + progress.echo.total + progress.gravity.total + progress.lumen.total;
  totalProgressEl.innerHTML = `Niveaux réussis : <strong>${totalCleared}/${totalLevels}</strong>`;

  gamesGrid.innerHTML = '';
  previewCanvases.clear();

  for (const g of GAMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = g.featured ? 'game-card featured' : 'game-card';
    btn.id = `card-${g.id}`;

    const controlsHtml = g.controls
      .map((c) => `<span><strong style="color:var(--text-secondary)">${c.key}</strong> ${c.label}</span>`)
      .join('');

    btn.innerHTML = `
      <div class="card-preview-wrap">
        <canvas class="card-preview-canvas" width="440" height="248"></canvas>
        <span class="card-badge">${g.genre}</span>
        <span class="card-stat-badge">${g.statText(progress)}</span>
      </div>
      <div class="card-body">
        <div class="card-head">
          <div class="card-title-row">
            <span class="card-dot" style="background:${g.accent}"></span>
            <h2 class="card-title">${g.title}</h2>
          </div>
          <span class="card-cta">Jouer →</span>
        </div>
        <p class="card-desc">${g.desc}</p>
        <div class="card-controls-line">${controlsHtml}</div>
      </div>
    `;

    const miniCanvas = btn.querySelector('.card-preview-canvas');
    previewCanvases.set(g.id, miniCanvas);
    btn.addEventListener('click', () => {
      sound.click();
      launchGame(g);
    });
    gamesGrid.appendChild(btn);
  }

  startMenuPreviews();
}

// ===================== GAME STAGE LIFECYCLE =====================

function resizeGameCanvas() {
  const frame = canvas.parentElement;
  if (!frame) return;
  const rect = frame.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(320, Math.round(rect.width * dpr));
  canvas.height = Math.max(200, Math.round(rect.height * dpr));
}

function renderOverlay(cfg) {
  if (!cfg) {
    stageOverlay.classList.add('hidden');
    overlayCard.innerHTML = '';
    return;
  }
  stageOverlay.classList.remove('hidden');

  let bodyHtml = `
    <div class="overlay-kicker">${cfg.kicker || ''}</div>
    <h2 class="overlay-title">${cfg.title || ''}</h2>
    <p class="overlay-text">${cfg.text || ''}</p>
  `;

  if (cfg.upgrades && cfg.upgrades.length) {
    bodyHtml += `<div class="upgrade-grid" id="upgrade-grid"></div>`;
  }
  if (cfg.actions && cfg.actions.length) {
    bodyHtml += `<div class="overlay-actions" id="overlay-actions"></div>`;
  }

  overlayCard.innerHTML = bodyHtml;

  if (cfg.upgrades) {
    const grid = document.getElementById('upgrade-grid');
    cfg.upgrades.forEach((u) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      card.innerHTML = `
        <span class="upgrade-tag">${u.tag}</span>
        <span class="upgrade-name">${u.name}</span>
        <span class="upgrade-desc">${u.desc}</span>
      `;
      card.addEventListener('click', u.onSelect);
      grid.appendChild(card);
    });
  }

  if (cfg.actions) {
    const row = document.getElementById('overlay-actions');
    cfg.actions.forEach((a) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${a.primary ? 'btn-primary' : ''}`;
      btn.textContent = a.label;
      btn.addEventListener('click', () => {
        sound.click();
        if (a.onClick === 'menu') returnToMenu();
        else if (typeof a.onClick === 'function') a.onClick();
      });
      row.appendChild(btn);
    });
  }
}

function setupTouchControls(meta) {
  touchControls.innerHTML = '';
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouch || meta.touchMode === 'none') {
    touchControls.classList.remove('visible');
    return;
  }
  touchControls.classList.add('visible');

  const leftGroup = document.createElement('div');
  leftGroup.className = 'touch-group';
  const rightGroup = document.createElement('div');
  rightGroup.className = 'touch-group';

  const makeKeyBtn = (label, code, wide = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `touch-btn ${wide ? 'wide' : ''}`;
    b.textContent = label;
    const press = (e) => { e.preventDefault(); activeGame?.setVirtualKey?.(code, true); };
    const release = (e) => { e.preventDefault(); activeGame?.setVirtualKey?.(code, false); };
    b.addEventListener('pointerdown', press);
    b.addEventListener('pointerup', release);
    b.addEventListener('pointercancel', release);
    b.addEventListener('pointerleave', release);
    return b;
  };

  leftGroup.appendChild(makeKeyBtn('←', 'ArrowLeft'));
  if (meta.touchMode === 'dpad-action') {
    leftGroup.appendChild(makeKeyBtn('↑', 'ArrowUp'));
    leftGroup.appendChild(makeKeyBtn('↓', 'ArrowDown'));
  }
  leftGroup.appendChild(makeKeyBtn('→', 'ArrowRight'));
  rightGroup.appendChild(makeKeyBtn(meta.touchActionLabel || 'ACTION', 'Space', true));

  touchControls.appendChild(leftGroup);
  touchControls.appendChild(rightGroup);
}

function launchGame(meta) {
  stopMenuPreviews();
  if (activeGame) {
    activeGame.destroy();
    activeGame = null;
  }
  activeMeta = meta;

  menuScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');

  gameTitleEl.textContent = meta.title;
  gameDotEl.style.background = meta.accent;

  hintKeysEl.innerHTML = meta.controls
    .map((c) => `<span><kbd class="kbd">${c.key}</kbd>${c.label}</span>`)
    .join('');

  resizeGameCanvas();
  renderOverlay(null);
  setupTouchControls(meta);
  levelHintBannerEl.classList.add('hidden');
  levelHintBannerEl.textContent = '';

  activeGame = meta.factory({
    canvas,
    sound,
    onHint: (text) => {
      if (text) {
        levelHintBannerEl.textContent = text;
        levelHintBannerEl.classList.remove('hidden');
      } else {
        levelHintBannerEl.textContent = '';
        levelHintBannerEl.classList.add('hidden');
      }
      requestAnimationFrame(resizeGameCanvas);
    },
    onHud: (items) => {
      hudPillsEl.innerHTML = items
        .map((it) => `<span class="hud-pill">${it.label} <strong>${it.value}</strong></span>`)
        .join('');
    },
    onOverlay: renderOverlay,
    onLevelChange: (currentIdx, total, clearedSet) => {
      levelDotsEl.innerHTML = '';
      if (!total) return;
      for (let i = 0; i < total; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'level-dot-btn';
        const isBoss = total >= 5 && i === total - 1;
        if (isBoss) b.classList.add('boss');
        if (i === currentIdx) b.classList.add('active');
        if (clearedSet && clearedSet.has(i)) b.classList.add('cleared');
        b.textContent = isBoss ? '★' : String(i + 1);
        b.title = isBoss ? `Niveau ${i + 1} (BOSS)` : `Niveau ${i + 1}`;
        b.addEventListener('click', () => {
          sound.click();
          activeGame?.selectLevel?.(i);
        });
        levelDotsEl.appendChild(b);
      }
    },
    onProgressSave: (updater) => {
      saveProgress(updater);
    },
  });
}

function returnToMenu() {
  if (activeGame) {
    activeGame.destroy();
    activeGame = null;
  }
  activeMeta = null;
  renderOverlay(null);
  gameScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
  renderMenu();
}

backMenuBtn.addEventListener('click', () => {
  sound.click();
  returnToMenu();
});

restartBtn.addEventListener('click', () => {
  sound.click();
  activeGame?.restart?.();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'Escape' && activeGame) {
    sound.click();
    returnToMenu();
  }
});

window.addEventListener('resize', () => {
  if (activeGame) resizeGameCanvas();
});

// Boot
updateMuteButtons();
renderMenu();
