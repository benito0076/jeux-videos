// Vice Horizon 3D — Open-World 3D GTA-Style Action & Driving Game
// Pure zero-dependency WebGL 3D renderer + 2D Radar/HUD overlay
// Logical HUD resolution: 960 x 600

const HUD_W = 960;
const HUD_H = 600;

// City grid layout: 5 avenues along X and Z at [-220, -110, 0, 110, 220]
const ROAD_COORDS = [-220, -110, 0, 110, 220];
const ROAD_W = 26;
const WORLD_MIN = -285;
const WORLD_MAX = 285;
const BEACH_X = 252;

// ===================== TINY MATRIX MATH =====================

function mat4Identity() {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4LookAt(ex, ey, ez, cx, cy, cz, ux, uy, uz) {
  let zx = ex - cx;
  let zy = ey - cy;
  let zz = ez - cz;
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = uy * zz - uz * zy;
  let xy = uz * zx - ux * zz;
  let xz = ux * zy - uy * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
  m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
  m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
  m[12] = -(xx * ex + xy * ey + xz * ez);
  m[13] = -(yx * ex + yy * ey + yz * ez);
  m[14] = -(zx * ex + zy * ey + zz * ez);
  m[15] = 1;
  return m;
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

// ===================== MESH BUILDER (POS + NORMAL + COLOR + EMISSIVE) =====================
// 10 floats per vertex: x, y, z, nx, ny, nz, r, g, b, emissive

class MeshBuilder {
  constructor() {
    this.data = [];
  }

  clear() {
    this.data.length = 0;
  }

  pushQuad(p0, p1, p2, p3, nx, ny, nz, r, g, b, em = 0) {
    const d = this.data;
    // Triangle 1: 0, 1, 2
    d.push(
      p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, em,
      p1[0], p1[1], p1[2], nx, ny, nz, r, g, b, em,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, em,
      // Triangle 2: 0, 2, 3
      p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, em,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, em,
      p3[0], p3[1], p3[2], nx, ny, nz, r, g, b, em,
    );
  }

  // Axis-aligned box centered at (cx, cy, cz) with size (sx, sy, sz)
  addBox(cx, cy, cz, sx, sy, sz, col, em = 0) {
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;
    const [r, g, b] = col;
    const x0 = cx - hx, x1 = cx + hx;
    const y0 = cy - hy, y1 = cy + hy;
    const z0 = cz - hz, z1 = cz + hz;

    // Top (+Y)
    this.pushQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, r, g, b, em);
    // Front (+Z)
    this.pushQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, r, g, b, em);
    // Back (-Z)
    this.pushQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, r, g, b, em);
    // Right (+X)
    this.pushQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, r, g, b, em);
    // Left (-X)
    this.pushQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, r, g, b, em);
    // Bottom (-Y) only needed if elevated, skip for ground boxes or include for cars:
    if (y0 > 0.1) {
      this.pushQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, r * 0.7, g * 0.7, b * 0.7, em);
    }
  }

  // Rotated box around Y axis (yaw) centered at (cx, cy, cz)
  addRotBox(cx, cy, cz, sx, sy, sz, yaw, col, em = 0) {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;
    const [r, g, b] = col;

    const xf = (lx, ly, lz) => [
      cx + lx * c + lz * s,
      cy + ly,
      cz - lx * s + lz * c,
    ];
    const nf = (nx, ny, nz) => [
      nx * c + nz * s,
      ny,
      -nx * s + nz * c,
    ];

    const v000 = xf(-hx, -hy, -hz);
    const v100 = xf(hx, -hy, -hz);
    const v110 = xf(hx, hy, -hz);
    const v010 = xf(-hx, hy, -hz);
    const v001 = xf(-hx, -hy, hz);
    const v101 = xf(hx, -hy, hz);
    const v111 = xf(hx, hy, hz);
    const v011 = xf(-hx, hy, hz);

    let n = nf(0, 1, 0);
    this.pushQuad(v011, v111, v110, v010, n[0], n[1], n[2], r, g, b, em);
    n = nf(0, 0, 1);
    this.pushQuad(v001, v101, v111, v011, n[0], n[1], n[2], r, g, b, em);
    n = nf(0, 0, -1);
    this.pushQuad(v100, v000, v010, v110, n[0], n[1], n[2], r, g, b, em);
    n = nf(1, 0, 0);
    this.pushQuad(v101, v100, v110, v111, n[0], n[1], n[2], r, g, b, em);
    n = nf(-1, 0, 0);
    this.pushQuad(v000, v001, v011, v010, n[0], n[1], n[2], r, g, b, em);
  }

  // Flat horizontal plane patch at y
  addPlane(cx, y, cz, sx, sz, col, em = 0) {
    const hx = sx * 0.5;
    const hz = sz * 0.5;
    const [r, g, b] = col;
    this.pushQuad(
      [cx - hx, y, cz + hz],
      [cx + hx, y, cz + hz],
      [cx + hx, y, cz - hz],
      [cx - hx, y, cz - hz],
      0, 1, 0, r, g, b, em,
    );
  }

  // 3D Stunt ramp rising along +Z (rotated by yaw)
  addRamp(cx, cz, width, length, height, yaw, col) {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const hw = width * 0.5;
    const hl = length * 0.5;
    const [r, g, b] = col;
    const xf = (lx, ly, lz) => [cx + lx * c + lz * s, ly, cz - lx * s + lz * c];

    const fl = xf(-hw, 0.05, -hl);
    const fr = xf(hw, 0.05, -hl);
    const bl = xf(-hw, height, hl);
    const br = xf(hw, height, hl);
    const bbl = xf(-hw, 0, hl);
    const bbr = xf(hw, 0, hl);

    // Slope normal
    const ny = length / Math.hypot(length, height);
    const nz = -height / Math.hypot(length, height);
    const snx = nz * s;
    const snz = nz * c;
    this.pushQuad(fl, fr, br, bl, snx, ny, snz, r, g, b, 0.05);
    // Back vertical face
    this.pushQuad(bbl, bbr, br, bl, s, 0, c, r * 0.65, g * 0.65, b * 0.65, 0);
    // Side walls (as degenerate quads)
    this.pushQuad(fl, bbl, bl, bl, -c, 0, s, r * 0.75, g * 0.75, b * 0.75, 0);
    this.pushQuad(bbr, fr, br, br, c, 0, -s, r * 0.75, g * 0.75, b * 0.75, 0);
  }
}

// ===================== WEBGL SHADERS =====================

const VS_SRC = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec3 aCol;
attribute float aEm;

uniform mat4 uMVP;
uniform vec3 uCamPos;

varying vec3 vColor;
varying float vFog;

void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  vec3 sunDir = normalize(vec3(0.55, 0.72, -0.42));
  float ndl = max(dot(normalize(aNorm), sunDir), 0.0);
  float hemi = 0.42 + 0.24 * max(aNorm.y, 0.0);
  vec3 lit = aCol * (hemi + ndl * 0.62);
  vColor = mix(lit, aCol * 1.25, aEm);
  float dist = length(aPos - uCamPos);
  vFog = clamp((dist - 150.0) / 300.0, 0.0, 0.88);
}
`;

const FS_SRC = `
precision mediump float;
varying vec3 vColor;
varying float vFog;

void main() {
  vec3 fogCol = vec3(0.30, 0.19, 0.26);
  vec3 col = mix(vColor, fogCol, vFog);
  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'Shader compile error');
  }
  return s;
}

// ===================== CITY GENERATION =====================

function buildCityData() {
  const buildings = [];
  const ramps = [];
  const garages = [
    { x: -165, z: -165, r: 16, name: 'Atelier Nord' },
    { x: 165, z: 165, r: 16, name: 'Atelier Marina' },
  ];
  const palmTrees = [];
  const staticMesh = new MeshBuilder();

  // Base ground + beach + ocean
  staticMesh.addPlane(0, -0.08, 0, 720, 720, [0.16, 0.22, 0.18]); // City turf base
  staticMesh.addPlane(275, -0.02, 0, 52, 700, [0.76, 0.66, 0.48]); // Warm coastal sand
  staticMesh.addPlane(385, -0.12, 0, 200, 800, [0.08, 0.42, 0.56], 0.12); // Turquoise ocean

  // Roads (asphalt + yellow dashed lines)
  for (const rc of ROAD_COORDS) {
    // North-South road at x = rc
    staticMesh.addPlane(rc, 0.02, 0, ROAD_W, 520, [0.14, 0.15, 0.18]);
    // East-West road at z = rc
    staticMesh.addPlane(0, 0.025, rc, 520, ROAD_W, [0.14, 0.15, 0.18]);

    // Dashed lane markings
    for (let t = -245; t <= 245; t += 16) {
      const nearCross = ROAD_COORDS.some((c) => Math.abs(t - c) < ROAD_W * 0.68);
      if (nearCross) continue;
      staticMesh.addPlane(rc, 0.04, t, 0.7, 7.5, [0.95, 0.76, 0.24], 0.35);
      staticMesh.addPlane(t, 0.04, rc, 7.5, 0.7, [0.95, 0.76, 0.24], 0.35);
    }
  }

  // City blocks between avenues
  const blockCenters = [-165, -55, 55, 165];
  const palettes = [
    [0.86, 0.52, 0.46], // Vice Coral
    [0.26, 0.66, 0.72], // Coastal Teal
    [0.88, 0.78, 0.62], // Warm Sandstone
    [0.34, 0.42, 0.54], // Steel Glass
    [0.84, 0.62, 0.36], // Amber Art-Deco
    [0.42, 0.56, 0.58], // Mint Concrete
  ];

  // Deterministic PRNG for consistent layout
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let bx = 0; bx < blockCenters.length; bx++) {
    for (let bz = 0; bz < blockCenters.length; bz++) {
      const cx = blockCenters[bx];
      const cz = blockCenters[bz];

      // Sidewalk plinth for each block
      staticMesh.addBox(cx, 0.22, cz, 78, 0.44, 78, [0.34, 0.36, 0.4]);

      // Garage blocks (-165,-165) and (165,165) -> Paint & Repair Garages!
      const isGarage = garages.some((g) => Math.abs(g.x - cx) < 5 && Math.abs(g.z - cz) < 5);
      if (isGarage) {
        staticMesh.addPlane(cx, 0.47, cz, 56, 56, [0.16, 0.24, 0.22]);
        // Garage awning pillars + glowing emerald sign
        staticMesh.addBox(cx - 18, 4.5, cz - 14, 2.5, 9, 2.5, [0.7, 0.75, 0.8]);
        staticMesh.addBox(cx + 18, 4.5, cz - 14, 2.5, 9, 2.5, [0.7, 0.75, 0.8]);
        staticMesh.addBox(cx, 9.2, cz - 14, 40, 2.2, 10, [0.14, 0.78, 0.56], 0.55);
        staticMesh.addPlane(cx, 0.5, cz + 6, 26, 26, [0.2, 0.86, 0.62], 0.5);
        continue;
      }

      // Central Park Plaza (-55, -55)
      if (bx === 1 && bz === 1) {
        staticMesh.addPlane(cx, 0.47, cz, 70, 70, [0.18, 0.44, 0.28]);
        // Central fountain
        staticMesh.addBox(cx, 1.2, cz, 18, 1.6, 18, [0.78, 0.76, 0.72]);
        staticMesh.addPlane(cx, 2.05, cz, 14, 14, [0.22, 0.76, 0.92], 0.45);
        staticMesh.addBox(cx, 3.8, cz, 3.5, 4.5, 3.5, [0.85, 0.82, 0.76]);
        buildings.push({ x: cx, z: cz, hx: 9.5, hz: 9.5, h: 4 });
        palmTrees.push([cx - 24, cz - 24], [cx + 24, cz - 24], [cx - 24, cz + 24], [cx + 24, cz + 24]);
        continue;
      }

      // Stunt Park Yard (-165, 165)
      if (bx === 0 && bz === 3) {
        staticMesh.addPlane(cx, 0.47, cz, 72, 72, [0.24, 0.24, 0.27]);
        ramps.push({ x: cx - 16, z: cz, w: 12, l: 22, h: 5.5, yaw: 0 });
        ramps.push({ x: cx + 16, z: cz, w: 12, l: 22, h: 5.5, yaw: Math.PI });
        continue;
      }

      // Standard city block: 2 to 3 skyscrapers/buildings with generous alley spacing
      const subLayout = (bx + bz) % 2 === 0
        ? [[-18, -16, 26, 26], [18, 16, 26, 26], [-18, 18, 22, 20]]
        : [[-17, 0, 26, 46], [19, -15, 24, 24], [19, 17, 24, 22]];

      for (const [ox, oz, bw, bd] of subLayout) {
        const isDowntown = (bx === 1 || bx === 2) && (bz === 1 || bz === 2);
        const h = (isDowntown ? 28 : 14) + rand() * (isDowntown ? 38 : 22);
        const col = palettes[Math.floor(rand() * palettes.length)];
        const bxPos = cx + ox;
        const bzPos = cz + oz;

        staticMesh.addBox(bxPos, h * 0.5 + 0.44, bzPos, bw, h, bd, col);
        // Rooftop AC/crown detail
        staticMesh.addBox(bxPos, h + 1.4, bzPos, bw * 0.55, 2.0, bd * 0.55, [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72]);

        // Glowing neon window strips on facade
        const neonCol = rand() > 0.5 ? [0.98, 0.84, 0.44] : [0.28, 0.88, 0.86];
        for (let wy = 6; wy < h - 3; wy += 7) {
          staticMesh.addBox(bxPos, wy, bzPos, bw + 0.35, 1.3, bd * 0.72, neonCol, 0.65);
          staticMesh.addBox(bxPos, wy, bzPos, bw * 0.72, 1.3, bd + 0.35, neonCol, 0.65);
        }

        buildings.push({ x: bxPos, z: bzPos, hx: bw * 0.5 + 0.5, hz: bd * 0.5 + 0.5, h });
      }
    }
  }

  // Two street stunt ramps on major boulevards
  ramps.push({ x: 0, z: 55, w: 11, l: 20, h: 4.8, yaw: 0 });
  ramps.push({ x: 220, z: -55, w: 11, l: 20, h: 4.8, yaw: Math.PI });

  for (const rm of ramps) {
    staticMesh.addRamp(rm.x, rm.z, rm.w, rm.l, rm.h, rm.yaw, [0.96, 0.56, 0.22]);
  }

  // Coastal palm trees along East Beach Boulevard
  for (let z = -220; z <= 220; z += 34) {
    palmTrees.push([243, z]);
  }
  for (const [px, pz] of palmTrees) {
    staticMesh.addBox(px, 4.5, pz, 1.1, 9, 1.1, [0.48, 0.34, 0.22]);
    staticMesh.addRotBox(px, 9.2, pz, 7.5, 0.7, 2.2, 0.3, [0.18, 0.62, 0.34]);
    staticMesh.addRotBox(px, 9.4, pz, 7.5, 0.7, 2.2, 1.8, [0.16, 0.56, 0.3]);
    staticMesh.addRotBox(px, 9.0, pz, 6.5, 0.7, 2.0, 1.05, [0.22, 0.68, 0.38]);
  }

  return {
    buildings,
    ramps,
    garages,
    staticVerts: new Float32Array(staticMesh.data),
  };
}

// ===================== 5 GTA MISSIONS + BOSS =====================

const MISSIONS = [
  {
    name: 'Vol Éclair',
    hint: 'Approchez la voiture de sport ambre et appuyez sur E pour monter, puis filez au phare doré de la Marina !',
    startOnFoot: true,
    spawn: { x: -8, z: 24 },
    wantedStart: 0,
    type: 'deliver',
    targets: [{ x: 220, z: 165, r: 14, label: 'MARINA' }],
  },
  {
    name: 'Turbo Checkpoint',
    hint: 'Enchaînez les 5 checkpoints dorés à travers le centre-ville ! Utilisez SHIFT pour le Nitro et ESPACE pour drifter.',
    startOnFoot: false,
    spawn: { x: 0, z: -165 },
    wantedStart: 0,
    type: 'checkpoints',
    targets: [
      { x: 0, z: 0, r: 15 },
      { x: 0, z: 110, r: 15 },
      { x: 110, z: 110, r: 15 },
      { x: 220, z: 0, r: 15 },
      { x: 220, z: -165, r: 15 },
    ],
  },
  {
    name: 'Le Casse du Siècle',
    hint: 'Ramassez les 4 mallettes dorées dans la ville tout en esquivant la police (2★) !',
    startOnFoot: false,
    spawn: { x: -110, z: 0 },
    wantedStart: 2,
    type: 'collect',
    targets: [
      { x: -110, z: -110, r: 13 },
      { x: 110, z: -110, r: 13 },
      { x: 110, z: 110, r: 13 },
      { x: -110, z: 110, r: 13 },
    ],
  },
  {
    name: 'Alerte Rouge (3★)',
    hint: 'Poursuite 3★ ! Semez les intercepteurs et entrez dans l’Atelier Peinture vert (nord-ouest ou sud-est) pour effacer vos étoiles !',
    startOnFoot: false,
    spawn: { x: 0, z: 0 },
    wantedStart: 3,
    type: 'escape',
    targets: [],
  },
  {
    name: 'BOSS : Le Béhémoth Blindé',
    hint: 'BOSS : Percutez le camion blindé à pleine vitesse (SHIFT Nitro) ou tirez des impulsions EMP (CLIC GAUCHE ou X) pour détruire ses 5 blindages !',
    startOnFoot: false,
    spawn: { x: -110, z: 0 },
    wantedStart: 2,
    type: 'boss',
    targets: [],
  },
];

// ===================== GAME FACTORY =====================

export function createViceHorizon3DGame({ canvas, sound, onHint, onHud, onOverlay, onLevelChange, onProgressSave }) {
  const hudCtx = canvas.getContext('2d');
  const frame = canvas.parentElement;

  // Create dedicated WebGL canvas positioned behind the transparent 2D HUD canvas
  const glCanvas = document.createElement('canvas');
  glCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;';
  canvas.style.position = 'relative';
  canvas.style.zIndex = '2';
  canvas.style.background = 'transparent';
  frame.insertBefore(glCanvas, canvas);

  const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false });
  let webglAvailable = Boolean(gl);

  const city = buildCityData();
  const dynMesh = new MeshBuilder();

  let program = null;
  let staticBuf = null;
  let dynBuf = null;
  let locPos = -1, locNorm = -1, locCol = -1, locEm = -1;
  let uMVP = null, uCamPos = null;

  if (webglAvailable) {
    try {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Program link failed');
      }
      gl.useProgram(program);

      locPos = gl.getAttribLocation(program, 'aPos');
      locNorm = gl.getAttribLocation(program, 'aNorm');
      locCol = gl.getAttribLocation(program, 'aCol');
      locEm = gl.getAttribLocation(program, 'aEm');
      uMVP = gl.getUniformLocation(program, 'uMVP');
      uCamPos = gl.getUniformLocation(program, 'uCamPos');

      staticBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf);
      gl.bufferData(gl.ARRAY_BUFFER, city.staticVerts, gl.STATIC_DRAW);

      dynBuf = gl.createBuffer();
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
    } catch {
      webglAvailable = false;
    }
  }

  let rafId = null;
  let running = true;
  let missionIdx = 0;
  let clearedSet = new Set();

  const keys = {};
  let camMode = 0; // 0 = Chase, 1 = High Chopper, 2 = Hood
  let camPos = { x: 0, y: 12, z: -20 };
  let camLook = { x: 0, y: 2, z: 0 };

  let player;
  let cars;
  let bossTruck;
  let crates;
  let particles;
  let shockwaves;
  let missionTargets;
  let checkpointIdx = 0;
  let wanted = 0;
  let wantedHeat = 0;
  let cash = 0;
  let empCd = 0;
  let bannerMsg = '';
  let bannerTimer = 0;
  let missionWon = false;
  let screenShake = 0;
  let timeSec = 0;

  function resizeGl() {
    const rect = frame.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    glCanvas.width = Math.max(320, Math.round(rect.width * dpr));
    glCanvas.height = Math.max(200, Math.round(rect.height * dpr));
  }
  resizeGl();

  function showBanner(msg, dur = 2.4) {
    bannerMsg = msg;
    bannerTimer = dur;
  }

  function spawnParticles(x, y, z, col, count = 12, speed = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 3 + Math.random() * speed;
      particles.push({
        x, y, z,
        vx: Math.cos(a) * sp,
        vy: 3 + Math.random() * 10,
        vz: Math.sin(a) * sp,
        size: 0.55 + Math.random() * 0.8,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        col,
      });
    }
  }

  function makeCar(opts) {
    return {
      x: opts.x,
      y: 0,
      z: opts.z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: opts.yaw || 0,
      speed: 0,
      w: opts.w || 3.4,
      h: opts.h || 2.0,
      l: opts.l || 6.6,
      maxSpeed: opts.maxSpeed || 54,
      accel: opts.accel || 48,
      turnRate: opts.turnRate || 2.55,
      color: opts.color || [0.96, 0.62, 0.14],
      kind: opts.kind || 'sport', // sport | muscle | van | police | boss
      hp: opts.hp || 100,
      maxHp: opts.hp || 100,
      isPolice: Boolean(opts.isPolice),
      isBoss: Boolean(opts.isBoss),
      aiDir: opts.aiDir || 0,
      aiTimer: 0,
      hitFlash: 0,
      ramCd: 0,
    };
  }

  function spawnTrafficAndPolice(wantedLevel) {
    const list = [];
    // Player's starter sports coupe
    const m = MISSIONS[missionIdx];
    const startCar = makeCar({
      x: m.startOnFoot ? m.spawn.x + 12 : m.spawn.x,
      z: m.startOnFoot ? m.spawn.z : m.spawn.z,
      yaw: 0,
      color: [0.98, 0.58, 0.14], // Vice Sunset Orange-Amber Coupe
      kind: 'sport',
      maxSpeed: 64,
      accel: 58,
      hp: 120,
    });
    list.push(startCar);

    // Ambient parked & cruising vehicles around the city
    const presets = [
      { x: 0, z: -110, yaw: Math.PI / 2, color: [0.16, 0.84, 0.74], kind: 'sport', maxSpeed: 66 },
      { x: 110, z: 0, yaw: 0, color: [0.95, 0.34, 0.48], kind: 'muscle', maxSpeed: 60 },
      { x: -110, z: 110, yaw: Math.PI, color: [0.28, 0.68, 0.96], kind: 'sport', maxSpeed: 64 },
      { x: 220, z: 50, yaw: 0, color: [0.96, 0.84, 0.28], kind: 'muscle', maxSpeed: 58 },
      { x: -220, z: -55, yaw: 0, color: [0.85, 0.88, 0.92], kind: 'van', w: 3.8, h: 2.7, l: 7.4, maxSpeed: 48, hp: 150 },
      { x: 110, z: -220, yaw: -Math.PI / 2, color: [0.32, 0.86, 0.52], kind: 'sport', maxSpeed: 64 },
    ];
    for (const p of presets) {
      list.push(makeCar({ ...p, aiDir: p.yaw }));
    }

    // Spawn police interceptors based on wanted level
    const copSpots = [
      { x: 110, z: -110 },
      { x: -110, z: -110 },
      { x: 110, z: 110 },
      { x: -110, z: 110 },
      { x: 220, z: -110 },
    ];
    const copCount = Math.max(2, wantedLevel + 1);
    for (let i = 0; i < copCount; i++) {
      const sp = copSpots[i % copSpots.length];
      list.push(makeCar({
        x: sp.x + (i * 9),
        z: sp.z,
        yaw: 0,
        color: [0.12, 0.14, 0.19],
        kind: 'police',
        isPolice: true,
        maxSpeed: 52,
        accel: 46,
        hp: 100,
      }));
    }

    return { list, startCar };
  }

  function resetMission(idx = missionIdx, keepOverlayClosed = true) {
    missionIdx = Math.max(0, Math.min(MISSIONS.length - 1, idx));
    const m = MISSIONS[missionIdx];

    const { list, startCar } = spawnTrafficAndPolice(m.wantedStart);
    cars = list;

    player = {
      x: m.spawn.x,
      y: 0,
      z: m.spawn.z,
      vy: 0,
      yaw: 0,
      hp: 100,
      maxHp: 100,
      boost: 100,
      car: m.startOnFoot ? null : startCar,
      walkPhase: 0,
      grounded: true,
    };

    // Boss Armored Behemoth Truck on Mission 5
    bossTruck = null;
    if (m.type === 'boss') {
      bossTruck = makeCar({
        x: 110,
        z: 0,
        yaw: 0,
        w: 5.4,
        h: 3.9,
        l: 12.2,
        color: [0.22, 0.12, 0.16],
        kind: 'boss',
        isBoss: true,
        maxSpeed: 36,
        accel: 32,
        hp: 5, // 5 armor bars!
      });
      cars.push(bossTruck);
    }

    missionTargets = m.targets.map((t) => ({ ...t, done: false }));
    checkpointIdx = 0;
    wanted = m.wantedStart;
    wantedHeat = wanted * 100;
    empCd = 0;
    missionWon = false;
    screenShake = 0;
    particles = [];
    shockwaves = [];

    // Destructible street crates
    crates = [];
    const crateSpots = [
      [-155, 135], [-165, 135], [-175, 135],
      [15, 25], [15, 32], [-15, -40],
      [205, 80], [205, 88], [100, 120],
    ];
    for (const [cx, cz] of crateSpots) {
      crates.push({ x: cx, z: cz, alive: true });
    }

    // Snap camera behind player immediately
    const px = player.car ? player.car.x : player.x;
    const pz = player.car ? player.car.z : player.z;
    camPos = { x: px, y: 12, z: pz - 20 };
    camLook = { x: px, y: 2, z: pz + 8 };

    if (keepOverlayClosed) onOverlay(null);
    onLevelChange(missionIdx, MISSIONS.length, clearedSet);
    onHint?.(m.hint);
    showBanner(`MISSION ${missionIdx + 1} · ${m.name}`, 2.6);
    syncHud();
  }

  function syncHud() {
    const m = MISSIONS[missionIdx];
    const stars = wanted > 0 ? '★'.repeat(wanted) + '☆'.repeat(5 - wanted) : 'Calme';
    const items = [
      { label: 'Mission', value: `${missionIdx + 1}/${MISSIONS.length}` },
      { label: 'Indice', value: stars },
      { label: 'Cash', value: `$${cash}` },
    ];
    if (bossTruck) {
      items.push({
        label: 'Béhémoth',
        value: bossTruck.hp > 0 ? `${'◆'.repeat(bossTruck.hp)}${'◇'.repeat(5 - bossTruck.hp)}` : 'Détruit',
      });
    } else {
      items.push({ label: 'Mode', value: player.car ? 'En voiture' : 'À pied' });
    }
    onHud(items);
  }

  function addWanted(amount) {
    wantedHeat = Math.min(500, wantedHeat + amount);
    const nextStars = Math.min(5, Math.floor(wantedHeat / 100));
    if (nextStars > wanted) {
      wanted = nextStars;
      sound.tone(540, { type: 'sawtooth', duration: 0.16, gain: 0.14, freqEnd: 760 });
      showBanner(`INDICE DE RECHERCHE : ${'★'.repeat(wanted)}`, 1.8);
      syncHud();
    }
  }

  function toggleEnterExitCar() {
    if (missionWon) return;
    if (player.car) {
      // Exit vehicle to left side
      const c = player.car;
      const sideX = Math.cos(c.yaw) * (c.w * 0.85 + 1.4);
      const sideZ = -Math.sin(c.yaw) * (c.w * 0.85 + 1.4);
      player.x = c.x - sideX;
      player.z = c.z - sideZ;
      player.y = 0;
      player.vy = 0;
      player.yaw = c.yaw;
      player.car = null;
      sound.click();
      syncHud();
    } else {
      // Find closest drivable non-boss car
      let best = null;
      let bestD = 9.5;
      for (const c of cars) {
        if (c.isBoss) continue;
        const d = Math.hypot(c.x - player.x, c.z - player.z);
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      if (best) {
        if (best.isPolice) {
          best.isPolice = false;
          addWanted(120);
        }
        player.car = best;
        sound.tone(180, { type: 'sawtooth', duration: 0.16, gain: 0.16, freqEnd: 340 });
        showBanner('VÉHICULE RÉQUISITIONNÉ !', 1.4);
        syncHud();
      }
    }
  }

  function triggerEmpPulse() {
    if (missionWon || empCd > 0) return;
    empCd = 1.65;
    const ox = player.car ? player.car.x : player.x;
    const oy = (player.car ? player.car.y : player.y) + 1.5;
    const oz = player.car ? player.car.z : player.z;

    shockwaves.push({ x: ox, y: oy, z: oz, r: 2, maxR: 28, life: 0.4, maxLife: 0.4 });
    sound.syncBurst();
    screenShake = 0.2;
    spawnParticles(ox, oy, oz, [0.22, 0.82, 0.98], 18, 18);

    // Damage crates, stun/push cops, damage Boss Truck!
    for (const cr of crates) {
      if (cr.alive && Math.hypot(cr.x - ox, cr.z - oz) < 28) {
        cr.alive = false;
        cash += 150;
        spawnParticles(cr.x, 1.5, cr.z, [0.95, 0.72, 0.25], 12, 12);
      }
    }
    for (const c of cars) {
      if (c === player.car) continue;
      const d = Math.hypot(c.x - ox, c.z - oz);
      if (d < 28) {
        const ang = Math.atan2(c.x - ox, c.z - oz);
        if (c.isBoss && c.hp > 0) {
          damageBoss(1, 'IMPACT EMP !');
        } else {
          c.vx += Math.sin(ang) * 32;
          c.vz += Math.cos(ang) * 32;
          c.hitFlash = 0.35;
          if (c.isPolice) addWanted(45);
        }
      }
    }
    syncHud();
  }

  function damageBoss(dmg, reason) {
    if (!bossTruck || bossTruck.hp <= 0) return;
    bossTruck.hp = Math.max(0, bossTruck.hp - dmg);
    bossTruck.hitFlash = 0.45;
    bossTruck.ramCd = 1.1;
    screenShake = 0.34;
    cash += 500;
    sound.win();
    spawnParticles(bossTruck.x, 2.5, bossTruck.z, [0.98, 0.65, 0.16], 30, 22);
    showBanner(`${reason} BÉHÉMOTH : ${bossTruck.hp}/5`, 1.8);
    syncHud();
    if (bossTruck.hp <= 0) {
      spawnParticles(bossTruck.x, 3, bossTruck.z, [0.98, 0.32, 0.38], 46, 28);
      completeMission('Le Béhémoth Blindé est neutralisé ! Vous régnez sur Vice Horizon 3D !');
    }
  }

  function completeMission(customText) {
    if (missionWon) return;
    missionWon = true;
    cash += 1000 * (missionIdx + 1);
    clearedSet.add(missionIdx);
    sound.win();
    onProgressSave((d) => {
      if (!d.vice) d.vice = { cleared: 0, total: MISSIONS.length };
      d.vice.cleared = Math.max(d.vice.cleared, clearedSet.size);
      d.vice.total = MISSIONS.length;
    });
    onLevelChange(missionIdx, MISSIONS.length, clearedSet);
    syncHud();

    const m = MISSIONS[missionIdx];
    const isLast = missionIdx >= MISSIONS.length - 1;
    onOverlay({
      kicker: isLast ? 'Roi de Vice Horizon' : `Mission ${missionIdx + 1} accomplie`,
      title: m.name,
      text: customText || `Mission réussie ! Prime +$${1000 * (missionIdx + 1)} · Total : $${cash}.`,
      actions: isLast
        ? [
            { label: 'Exploration libre (continuer)', primary: true, onClick: () => { missionWon = false; onOverlay(null); } },
            { label: 'Rejouer Mission 1', onClick: () => resetMission(0) },
            { label: 'Menu principal', onClick: 'menu' },
          ]
        : [
            { label: 'Mission suivante →', primary: true, onClick: () => resetMission(missionIdx + 1) },
            { label: 'Rejouer', onClick: () => resetMission(missionIdx) },
          ],
    });
  }

  function resolveBuildingCollision(entity, radius) {
    // Keep inside world limits
    entity.x = Math.max(WORLD_MIN, Math.min(BEACH_X + 16, entity.x));
    entity.z = Math.max(WORLD_MIN, Math.min(WORLD_MAX, entity.z));
    let hit = false;
    for (const b of city.buildings) {
      const dx = entity.x - b.x;
      const dz = entity.z - b.z;
      const ox = b.hx + radius - Math.abs(dx);
      const oz = b.hz + radius - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        hit = true;
        if (ox < oz) {
          entity.x += dx >= 0 ? ox : -ox;
          if (entity.vx !== undefined) entity.vx *= -0.35;
        } else {
          entity.z += dz >= 0 ? oz : -oz;
          if (entity.vz !== undefined) entity.vz *= -0.35;
        }
        if (entity.speed !== undefined) entity.speed *= 0.45;
      }
    }
    return hit;
  }

  function getGroundHeight(x, z) {
    let h = 0;
    for (const rm of city.ramps) {
      const dx = x - rm.x;
      const dz = z - rm.z;
      const c = Math.cos(-rm.yaw);
      const s = Math.sin(-rm.yaw);
      const lx = dx * c + dz * s;
      const lz = -dx * s + dz * c;
      if (Math.abs(lx) < rm.w * 0.55 && Math.abs(lz) < rm.l * 0.55) {
        const t = Math.max(0, Math.min(1, (lz + rm.l * 0.5) / rm.l));
        h = Math.max(h, t * rm.h);
      }
    }
    return h;
  }

  function step(dt) {
    timeSec += dt;
    if (empCd > 0) empCd = Math.max(0, empCd - dt);
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);

    const up = keys['KeyW'] || keys['KeyZ'] || keys['ArrowUp'];
    const down = keys['KeyS'] || keys['ArrowDown'];
    const left = keys['KeyA'] || keys['KeyQ'] || keys['ArrowLeft'];
    const right = keys['KeyD'] || keys['ArrowRight'];
    const shift = keys['ShiftLeft'] || keys['ShiftRight'];
    const space = keys['Space'];

    // === PLAYER CONTROL ===
    if (player.car) {
      const c = player.car;
      const throttle = (up ? 1 : 0) - (down ? 1 : 0);
      const steer = (left ? 1 : 0) - (right ? 1 : 0);
      const boosting = shift && player.boost > 2 && throttle > 0;

      if (boosting) {
        player.boost = Math.max(0, player.boost - 34 * dt);
        if (Math.random() < 0.7) {
          const bx = c.x - Math.sin(c.yaw) * (c.l * 0.52);
          const bz = c.z - Math.cos(c.yaw) * (c.l * 0.52);
          spawnParticles(bx, c.y + 0.8, bz, [0.22, 0.78, 0.98], 1, 5);
        }
      } else {
        player.boost = Math.min(100, player.boost + 14 * dt);
      }

      const maxSpd = c.maxSpeed * (boosting ? 1.42 : 1);
      const acc = c.accel * (boosting ? 1.75 : 1);

      if (throttle !== 0) {
        c.speed += throttle * acc * dt;
      } else {
        c.speed *= Math.pow(0.24, dt);
      }
      if (space) {
        // Handbrake drift
        c.speed *= Math.pow(0.45, dt);
        if (Math.abs(c.speed) > 16 && Math.random() < 0.65) {
          spawnParticles(c.x, c.y + 0.3, c.z, [0.82, 0.84, 0.88], 1, 4);
        }
      }
      c.speed = Math.max(-maxSpd * 0.45, Math.min(maxSpd, c.speed));

      const turnFactor = Math.min(1, Math.abs(c.speed) / 14) * (c.speed >= 0 ? 1 : -1);
      c.yaw += steer * c.turnRate * (space ? 1.45 : 1) * turnFactor * dt;

      // Arcade drift blend between facing velocity and actual velocity
      const fx = Math.sin(c.yaw) * c.speed;
      const fz = Math.cos(c.yaw) * c.speed;
      const grip = space ? 2.6 : 7.8;
      c.vx += (fx - c.vx) * Math.min(1, grip * dt);
      c.vz += (fz - c.vz) * Math.min(1, grip * dt);

      const prevGround = getGroundHeight(c.x, c.z);
      c.x += c.vx * dt;
      c.z += c.vz * dt;
      const newGround = getGroundHeight(c.x, c.z);

      // Launch off stunt ramps!
      if (c.y <= prevGround + 0.25 && newGround < prevGround - 0.3 && Math.hypot(c.vx, c.vz) > 22) {
        c.vy = Math.min(24, Math.hypot(c.vx, c.vz) * 0.38);
        sound.tone(280, { type: 'triangle', duration: 0.22, gain: 0.16, freqEnd: 620 });
        showBanner('SAUT ACROBATIQUE ! +$200', 1.4);
        cash += 200;
        syncHud();
      }

      c.vy -= 38 * dt;
      c.y += c.vy * dt;
      if (c.y < newGround) {
        c.y = newGround;
        c.vy = 0;
      }

      if (resolveBuildingCollision(c, 2.4) && Math.hypot(c.vx, c.vz) > 20) {
        sound.noise({ duration: 0.1, gain: 0.15, filterFreq: 420 });
        screenShake = 0.12;
      }

      player.x = c.x;
      player.y = c.y;
      player.z = c.z;
      player.yaw = c.yaw;
    } else {
      // On-foot third-person controls
      const turn = (left ? 1 : 0) - (right ? 1 : 0);
      const move = (up ? 1 : 0) - (down ? 1 : 0);
      player.yaw += turn * 2.9 * dt;
      const spd = shift ? 24 : 14;
      if (move !== 0) {
        player.x += Math.sin(player.yaw) * move * spd * dt;
        player.z += Math.cos(player.yaw) * move * spd * dt;
        player.walkPhase += dt * (shift ? 14 : 9);
      }
      const gH = getGroundHeight(player.x, player.z);
      if (space && player.grounded) {
        player.vy = 13.5;
        player.grounded = false;
        sound.tone(320, { type: 'sine', duration: 0.12, gain: 0.12, freqEnd: 520 });
      }
      player.vy -= 34 * dt;
      player.y += player.vy * dt;
      if (player.y <= gH) {
        player.y = gH;
        player.vy = 0;
        player.grounded = true;
      }
      resolveBuildingCollision(player, 1.0);
    }

    // === AI TRAFFIC, POLICE & BOSS TRUCK ===
    const px = player.car ? player.car.x : player.x;
    const pz = player.car ? player.car.z : player.z;

    for (const c of cars) {
      if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt);
      if (c.ramCd > 0) c.ramCd = Math.max(0, c.ramCd - dt);
      if (c === player.car) continue;

      if (c.isBoss && c.hp > 0) {
        // Boss Truck patrols main ring boulevard + accelerates as HP drops
        const loopR = 110;
        const ang = timeSec * (0.32 + (5 - c.hp) * 0.06);
        const tx = Math.cos(ang) * loopR;
        const tz = Math.sin(ang) * loopR;
        const dx = tx - c.x;
        const dz = tz - c.z;
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - c.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.yaw += Math.max(-2.2 * dt, Math.min(2.2 * dt, diff));
        const spd = 28 + (5 - c.hp) * 4;
        c.vx = Math.sin(c.yaw) * spd;
        c.vz = Math.cos(c.yaw) * spd;
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        resolveBuildingCollision(c, 3.6);
      } else if (c.isPolice && wanted > 0) {
        // Active Police pursuit!
        const dx = px - c.x;
        const dz = pz - c.z;
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - c.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.yaw += Math.max(-2.8 * dt, Math.min(2.8 * dt, diff));
        const chaseSpd = Math.min(c.maxSpeed, 34 + wanted * 4.5);
        c.vx += (Math.sin(c.yaw) * chaseSpd - c.vx) * Math.min(1, 3.5 * dt);
        c.vz += (Math.cos(c.yaw) * chaseSpd - c.vz) * Math.min(1, 3.5 * dt);
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        resolveBuildingCollision(c, 2.3);
      } else {
        // Gentle parked/ambient drag
        c.vx *= Math.pow(0.08, dt);
        c.vz *= Math.pow(0.08, dt);
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        resolveBuildingCollision(c, 2.2);
      }

      // Vehicle-to-vehicle collision with Player's car!
      if (player.car) {
        const pc = player.car;
        const dx = c.x - pc.x;
        const dz = c.z - pc.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const minDist = (c.isBoss ? 5.6 : 3.9);
        if (dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = minDist - dist;
          pc.x -= nx * overlap * 0.6;
          pc.z -= nz * overlap * 0.6;
          c.x += nx * overlap * 0.4;
          c.z += nz * overlap * 0.4;

          const relSpeed = Math.hypot(pc.vx - c.vx, pc.vz - c.vz);
          if (c.isBoss && c.hp > 0 && c.ramCd <= 0 && relSpeed > 26) {
            damageBoss(1, 'BÉLIER TURBO !');
            pc.vx -= nx * 18;
            pc.vz -= nz * 18;
          } else if (relSpeed > 18) {
            c.vx += nx * relSpeed * 0.65;
            c.vz += nz * relSpeed * 0.65;
            c.hitFlash = 0.2;
            sound.noise({ duration: 0.09, gain: 0.14, filterFreq: 520 });
            spawnParticles((pc.x + c.x) * 0.5, 1.4, (pc.z + c.z) * 0.5, [0.98, 0.8, 0.3], 8, 12);
            if (c.isPolice) addWanted(35);
            else addWanted(25);
          }
        }
      }
    }

    // Crates smash
    for (const cr of crates) {
      if (!cr.alive) continue;
      if (Math.hypot(cr.x - px, cr.z - pz) < 3.6) {
        cr.alive = false;
        cash += 150;
        addWanted(30);
        sound.noise({ duration: 0.1, gain: 0.14, filterFreq: 700 });
        spawnParticles(cr.x, 1.4, cr.z, [0.95, 0.72, 0.25], 12, 12);
        syncHud();
      }
    }

    // Pay'n'Spray / Paint Garages: clear wanted level & repair!
    for (const g of city.garages) {
      if (Math.hypot(px - g.x, pz - g.z) < g.r) {
        if (wanted > 0) {
          wanted = 0;
          wantedHeat = 0;
          if (player.car) {
            player.car.hp = player.car.maxHp;
            // Repaint car to sleek fresh turquoise/gold!
            player.car.color = [0.16, 0.84, 0.74];
          }
          sound.win();
          showBanner('PEINTURE NEUVE ! INDICE DE RECHERCHE EFFACÉ !', 2.4);
          syncHud();
          if (MISSIONS[missionIdx].type === 'escape' && !missionWon) {
            completeMission('Police semée grâce à l’Atelier Peinture !');
          }
        }
      }
    }

    // === MISSION OBJECTIVES ===
    const m = MISSIONS[missionIdx];
    if (!missionWon) {
      if (m.type === 'deliver') {
        const t = missionTargets[0];
        if (player.car && Math.hypot(px - t.x, pz - t.z) < t.r) {
          t.done = true;
          completeMission('Voiture livrée à la Marina en un temps record !');
        }
      } else if (m.type === 'checkpoints') {
        const t = missionTargets[checkpointIdx];
        if (t && Math.hypot(px - t.x, pz - t.z) < t.r) {
          t.done = true;
          checkpointIdx++;
          cash += 250;
          sound.bloom(checkpointIdx + 1);
          spawnParticles(t.x, 2, t.z, [0.98, 0.82, 0.24], 20, 16);
          if (checkpointIdx >= missionTargets.length) {
            completeMission('Tous les checkpoints franchis à pleine allure !');
          } else {
            showBanner(`CHECKPOINT ${checkpointIdx}/${missionTargets.length} !`, 1.4);
            syncHud();
          }
        }
      } else if (m.type === 'collect') {
        let collected = 0;
        for (const t of missionTargets) {
          if (!t.done && Math.hypot(px - t.x, pz - t.z) < t.r) {
            t.done = true;
            cash += 400;
            sound.bloom(3);
            addWanted(35);
            spawnParticles(t.x, 2, t.z, [0.98, 0.82, 0.24], 22, 16);
            showBanner('MALLETTE RÉCUPÉRÉE ! +$400', 1.4);
            syncHud();
          }
          if (t.done) collected++;
        }
        if (collected >= missionTargets.length) {
          completeMission('Toutes les mallettes du casse sont dans le coffre !');
        }
      }
    }

    // Particles & shockwaves
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 26 * dt;
      if (p.y < 0.2) { p.y = 0.2; p.vy *= -0.3; }
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      shockwaves[i].life -= dt;
      if (shockwaves[i].life <= 0) shockwaves.splice(i, 1);
    }

    // === SMOOTH 3D CHASE CAMERA ===
    const targetX = player.car ? player.car.x : player.x;
    const targetY = player.car ? player.car.y : player.y;
    const targetZ = player.car ? player.car.z : player.z;
    const yaw = player.car ? player.car.yaw : player.yaw;
    const spdRatio = player.car ? Math.min(1, Math.abs(player.car.speed) / 60) : 0;

    let desiredCamX, desiredCamY, desiredCamZ, lookX, lookY, lookZ;
    if (camMode === 0) {
      // Classic 3D GTA chase camera
      const dist = (player.car ? 16.5 : 10.5) + spdRatio * 4.5;
      const height = (player.car ? 7.2 : 5.2) + spdRatio * 1.4;
      desiredCamX = targetX - Math.sin(yaw) * dist;
      desiredCamY = targetY + height;
      desiredCamZ = targetZ - Math.cos(yaw) * dist;
      lookX = targetX + Math.sin(yaw) * 10;
      lookY = targetY + 2.2;
      lookZ = targetZ + Math.cos(yaw) * 10;
    } else if (camMode === 1) {
      // High cinematic helicopter angle
      desiredCamX = targetX - Math.sin(yaw) * 24;
      desiredCamY = targetY + 34;
      desiredCamZ = targetZ - Math.cos(yaw) * 24;
      lookX = targetX + Math.sin(yaw) * 6;
      lookY = targetY + 1;
      lookZ = targetZ + Math.cos(yaw) * 6;
    } else {
      // Low hood / action camera
      desiredCamX = targetX + Math.sin(yaw) * 1.2;
      desiredCamY = targetY + (player.car ? 2.8 : 2.3);
      desiredCamZ = targetZ + Math.cos(yaw) * 1.2;
      lookX = targetX + Math.sin(yaw) * 32;
      lookY = targetY + 1.8;
      lookZ = targetZ + Math.cos(yaw) * 32;
    }

    const camLerp = camMode === 2 ? 1 : Math.min(1, 7.5 * dt);
    camPos.x += (desiredCamX - camPos.x) * camLerp;
    camPos.y += (desiredCamY - camPos.y) * camLerp;
    camPos.z += (desiredCamZ - camPos.z) * camLerp;
    camLook.x += (lookX - camLook.x) * Math.min(1, 10 * dt);
    camLook.y += (lookY - camLook.y) * Math.min(1, 10 * dt);
    camLook.z += (lookZ - camLook.z) * Math.min(1, 10 * dt);
  }

  // ===================== 3D DYNAMIC MESH ASSEMBLY =====================

  function addCarToMesh(c) {
    const col = c.hitFlash > 0 ? [1, 0.95, 0.8] : c.color;
    const baseY = c.y;
    const s = Math.sin(c.yaw);
    const cs = Math.cos(c.yaw);
    const at = (lx, ly, lz) => [c.x + lx * cs + lz * s, baseY + ly, c.z - lx * s + lz * cs];

    if (c.isBoss) {
      // Armored 6-wheel Behemoth Boss Truck!
      dynMesh.addRotBox(c.x, baseY + 1.8, c.z, c.w, 2.2, c.l, c.yaw, col);
      const cab = at(0, 3.6, 2.8);
      dynMesh.addRotBox(cab[0], cab[1], cab[2], c.w * 0.88, 2.1, 4.4, c.yaw, [0.3, 0.14, 0.18]);
      // Glowing crimson armor cores on roof
      const core = at(0, 4.9, -1.8);
      dynMesh.addRotBox(core[0], core[1], core[2], 2.8, 1.0, 5.2, c.yaw, [0.98, 0.28, 0.36], 0.85);
      // 6 Heavy wheels
      for (const wz of [-4.2, 0, 4.2]) {
        for (const wx of [-c.w * 0.5, c.w * 0.5]) {
          const wp = at(wx, 0.95, wz);
          dynMesh.addRotBox(wp[0], wp[1], wp[2], 0.9, 1.8, 1.8, c.yaw, [0.09, 0.1, 0.12]);
        }
      }
      return;
    }

    // Chassis lower body
    dynMesh.addRotBox(c.x, baseY + 0.95, c.z, c.w, 1.05, c.l, c.yaw, col);
    // Cabin / greenhouse
    const cab = at(0, 1.85, -0.35);
    const cabCol = c.isPolice ? [0.94, 0.96, 0.98] : [0.14, 0.2, 0.26];
    dynMesh.addRotBox(cab[0], cab[1], cab[2], c.w * 0.82, 0.95, c.l * 0.5, c.yaw, cabCol);

    // 4 Wheels
    for (const wz of [-c.l * 0.33, c.l * 0.33]) {
      for (const wx of [-c.w * 0.48, c.w * 0.48]) {
        const wp = at(wx, 0.52, wz);
        dynMesh.addRotBox(wp[0], wp[1], wp[2], 0.55, 1.0, 1.05, c.yaw, [0.08, 0.09, 0.11]);
      }
    }

    // Headlights (bright cream-yellow) & Taillights (crimson)
    for (const hx of [-c.w * 0.34, c.w * 0.34]) {
      const hl = at(hx, 0.95, c.l * 0.51);
      dynMesh.addRotBox(hl[0], hl[1], hl[2], 0.65, 0.35, 0.18, c.yaw, [1.0, 0.96, 0.78], 1.0);
      const tl = at(hx, 0.95, -c.l * 0.51);
      dynMesh.addRotBox(tl[0], tl[1], tl[2], 0.7, 0.32, 0.18, c.yaw, [0.98, 0.2, 0.24], 0.95);
    }

    // Police flashing lightbar!
    if (c.isPolice) {
      const blink = Math.floor(timeSec * 9) % 2 === 0;
      const lbL = at(-0.65, 2.48, -0.2);
      const lbR = at(0.65, 2.48, -0.2);
      dynMesh.addRotBox(lbL[0], lbL[1], lbL[2], 1.0, 0.32, 0.5, c.yaw, blink ? [0.98, 0.18, 0.24] : [0.22, 0.1, 0.14], blink ? 1.0 : 0.2);
      dynMesh.addRotBox(lbR[0], lbR[1], lbR[2], 1.0, 0.32, 0.5, c.yaw, !blink ? [0.18, 0.58, 1.0] : [0.1, 0.14, 0.26], !blink ? 1.0 : 0.2);
    }
  }

  function addPlayerOnFootToMesh() {
    if (player.car) return;
    const swing = Math.sin(player.walkPhase) * 0.45;
    const s = Math.sin(player.yaw);
    const cs = Math.cos(player.yaw);
    const at = (lx, ly, lz) => [player.x + lx * cs + lz * s, player.y + ly, player.z - lx * s + lz * cs];

    // Legs
    const legL = at(-0.32, 0.55, swing);
    const legR = at(0.32, 0.55, -swing);
    dynMesh.addRotBox(legL[0], legL[1], legL[2], 0.42, 1.1, 0.42, player.yaw, [0.16, 0.22, 0.34]);
    dynMesh.addRotBox(legR[0], legR[1], legR[2], 0.42, 1.1, 0.42, player.yaw, [0.16, 0.22, 0.34]);
    // Hawaiian Vice Teal Shirt Torso
    dynMesh.addRotBox(player.x, player.y + 1.55, player.z, 1.1, 1.1, 0.62, player.yaw, [0.18, 0.84, 0.78]);
    // Head
    dynMesh.addRotBox(player.x, player.y + 2.48, player.z, 0.72, 0.72, 0.72, player.yaw, [0.92, 0.76, 0.62]);
  }

  function renderWebGL() {
    if (!webglAvailable) return;
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    // Warm twilight sky clear color
    gl.clearColor(0.28, 0.18, 0.25, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sx = 0, sy = 0;
    if (screenShake > 0) {
      sx = (Math.random() - 0.5) * screenShake * 2.2;
      sy = (Math.random() - 0.5) * screenShake * 2.2;
    }

    const aspect = glCanvas.width / Math.max(1, glCanvas.height);
    const proj = mat4Perspective((62 * Math.PI) / 180, aspect, 0.5, 580);
    const view = mat4LookAt(
      camPos.x + sx, camPos.y + sy, camPos.z,
      camLook.x, camLook.y, camLook.z,
      0, 1, 0,
    );
    const mvp = mat4Mul(proj, view);

    gl.useProgram(program);
    gl.uniformMatrix4fv(uMVP, false, mvp);
    gl.uniform3f(uCamPos, camPos.x, camPos.y, camPos.z);

    const stride = 10 * 4;
    const bindLayout = () => {
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(locNorm);
      gl.vertexAttribPointer(locNorm, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(locCol);
      gl.vertexAttribPointer(locCol, 3, gl.FLOAT, false, stride, 6 * 4);
      gl.enableVertexAttribArray(locEm);
      gl.vertexAttribPointer(locEm, 1, gl.FLOAT, false, stride, 9 * 4);
    };

    // 1. Draw entire static 3D city in ONE draw call!
    gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf);
    bindLayout();
    gl.drawArrays(gl.TRIANGLES, 0, city.staticVerts.length / 10);

    // 2. Assemble and draw all dynamic 3D entities in ONE draw call!
    dynMesh.clear();
    for (const c of cars) {
      if (c.isBoss && c.hp <= 0) continue;
      addCarToMesh(c);
    }
    addPlayerOnFootToMesh();

    // Destructible crates
    for (const cr of crates) {
      if (!cr.alive) continue;
      dynMesh.addBox(cr.x, 1.1, cr.z, 2.2, 2.2, 2.2, [0.88, 0.62, 0.24]);
    }

    // Active Mission Beacons (tall glowing golden pillars + rotating briefcase)
    const m = MISSIONS[missionIdx];
    const activeTargets = m.type === 'checkpoints'
      ? (missionTargets[checkpointIdx] ? [missionTargets[checkpointIdx]] : [])
      : missionTargets.filter((t) => !t.done);

    for (const t of activeTargets) {
      dynMesh.addRotBox(t.x, 18, t.z, 1.8, 36, 1.8, timeSec * 1.4, [0.98, 0.82, 0.22], 0.9);
      dynMesh.addRotBox(t.x, 2.4 + Math.sin(timeSec * 4) * 0.6, t.z, 3.2, 2.0, 1.6, timeSec * 2.2, [1.0, 0.9, 0.4], 0.95);
    }

    // EMP Shockwave rings
    for (const sw of shockwaves) {
      const k = 1 - sw.life / sw.maxLife;
      const rad = sw.r + (sw.maxR - sw.r) * k;
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        dynMesh.addRotBox(
          sw.x + Math.cos(a) * rad,
          sw.y,
          sw.z + Math.sin(a) * rad,
          1.2, 1.2, (rad * 2 * Math.PI) / segs * 0.7,
          -a,
          [0.24, 0.86, 0.98],
          1.0,
        );
      }
    }

    // 3D Particles
    for (const p of particles) {
      const s = p.size * (p.life / p.maxLife);
      dynMesh.addBox(p.x, p.y, p.z, s, s, s, p.col, 0.7);
    }

    if (dynMesh.data.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dynMesh.data), gl.DYNAMIC_DRAW);
      bindLayout();
      gl.drawArrays(gl.TRIANGLES, 0, dynMesh.data.length / 10);
    }
  }

  // ===================== 2D GTA HUD OVERLAY (MINIMAP, SPEEDO, STARS) =====================

  function drawHudOverlay() {
    hudCtx.clearRect(0, 0, canvas.width, canvas.height);
    hudCtx.save();
    hudCtx.scale(canvas.width / HUD_W, canvas.height / HUD_H);

    if (!webglAvailable) {
      hudCtx.fillStyle = '#0f141e';
      hudCtx.fillRect(0, 0, HUD_W, HUD_H);
      hudCtx.fillStyle = '#f8fafc';
      hudCtx.font = '600 18px sans-serif';
      hudCtx.textAlign = 'center';
      hudCtx.fillText('WebGL indisponible dans ce navigateur.', HUD_W / 2, HUD_H / 2);
      hudCtx.restore();
      return;
    }

    const px = player.car ? player.car.x : player.x;
    const pz = player.car ? player.car.z : player.z;
    const pyaw = player.car ? player.car.yaw : player.yaw;

    // --- 1. GTA RADAR MINIMAP (Bottom-Left) ---
    const mapX = 96;
    const mapY = HUD_H - 96;
    const mapR = 72;
    const scale = 0.25;

    hudCtx.save();
    hudCtx.beginPath();
    hudCtx.arc(mapX, mapY, mapR, 0, Math.PI * 2);
    hudCtx.fillStyle = 'rgba(10, 14, 22, 0.82)';
    hudCtx.fill();
    hudCtx.clip();

    // Rotate minimap around player heading so UP = forward!
    hudCtx.translate(mapX, mapY);
    hudCtx.rotate(pyaw);

    // Draw roads on radar
    hudCtx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    hudCtx.lineWidth = 6;
    for (const rc of ROAD_COORDS) {
      const rx = (rc - px) * scale;
      const rz = (rc - pz) * scale;
      hudCtx.beginPath();
      hudCtx.moveTo(rx, -180);
      hudCtx.lineTo(rx, 180);
      hudCtx.stroke();
      hudCtx.beginPath();
      hudCtx.moveTo(-180, rz);
      hudCtx.lineTo(180, rz);
      hudCtx.stroke();
    }

    // Paint Garages (emerald squares)
    for (const g of city.garages) {
      hudCtx.fillStyle = '#34d399';
      hudCtx.fillRect((g.x - px) * scale - 4, (g.z - pz) * scale - 4, 8, 8);
    }

    // Police & Boss blips
    const blink = Math.floor(timeSec * 8) % 2 === 0;
    for (const c of cars) {
      if (c === player.car) continue;
      const bx = (c.x - px) * scale;
      const bz = (c.z - pz) * scale;
      if (c.isBoss && c.hp > 0) {
        hudCtx.fillStyle = '#fb7185';
        hudCtx.beginPath();
        hudCtx.arc(bx, bz, 6, 0, Math.PI * 2);
        hudCtx.fill();
      } else if (c.isPolice && wanted > 0) {
        hudCtx.fillStyle = blink ? '#ef4444' : '#38bdf8';
        hudCtx.beginPath();
        hudCtx.arc(bx, bz, 3.8, 0, Math.PI * 2);
        hudCtx.fill();
      }
    }

    // Active Mission Targets (gold dots)
    const m = MISSIONS[missionIdx];
    const activeTargets = m.type === 'checkpoints'
      ? (missionTargets[checkpointIdx] ? [missionTargets[checkpointIdx]] : [])
      : missionTargets.filter((t) => !t.done);
    for (const t of activeTargets) {
      let tx = (t.x - px) * scale;
      let tz = (t.z - pz) * scale;
      const d = Math.hypot(tx, tz);
      if (d > mapR - 9) {
        tx = (tx / d) * (mapR - 9);
        tz = (tz / d) * (mapR - 9);
      }
      hudCtx.fillStyle = '#fbbf24';
      hudCtx.beginPath();
      hudCtx.arc(tx, tz, 5, 0, Math.PI * 2);
      hudCtx.fill();
    }

    hudCtx.restore();

    // Minimap border + Player arrow in center
    hudCtx.strokeStyle = 'rgba(244, 241, 234, 0.32)';
    hudCtx.lineWidth = 2.5;
    hudCtx.beginPath();
    hudCtx.arc(mapX, mapY, mapR, 0, Math.PI * 2);
    hudCtx.stroke();

    hudCtx.fillStyle = '#ffffff';
    hudCtx.beginPath();
    hudCtx.moveTo(mapX, mapY - 7);
    hudCtx.lineTo(mapX - 5, mapY + 5);
    hudCtx.lineTo(mapX, mapY + 2);
    hudCtx.lineTo(mapX + 5, mapY + 5);
    hudCtx.closePath();
    hudCtx.fill();

    // --- 2. WANTED STARS & CASH/CAM (Top-Right with dark contrast pill) ---
    hudCtx.save();
    hudCtx.fillStyle = 'rgba(10, 14, 22, 0.76)';
    hudCtx.beginPath();
    hudCtx.roundRect(HUD_W - 236, 12, 220, 54, 12);
    hudCtx.fill();
    hudCtx.strokeStyle = 'rgba(255,255,255,0.14)';
    hudCtx.lineWidth = 1;
    hudCtx.stroke();

    hudCtx.font = '700 21px sans-serif';
    hudCtx.textAlign = 'right';
    let starStr = '';
    for (let i = 0; i < 5; i++) starStr += i < wanted ? '★' : '☆';
    hudCtx.fillStyle = wanted > 0 ? (blink ? '#fbbf24' : '#fb7185') : 'rgba(255,255,255,0.28)';
    hudCtx.fillText(starStr, HUD_W - 28, 36);
    hudCtx.font = '700 12px monospace';
    hudCtx.fillStyle = '#34d399';
    hudCtx.fillText(`$${cash} · CAM: ${['3D CHASE', 'HÉLICO', 'CAPOT'][camMode]} [C]`, HUD_W - 28, 56);
    hudCtx.restore();

    // --- 3. SPEEDOMETER + NITRO + EMP (Bottom-Right, widened for clean fit) ---
    const panelW = 216;
    const panelX = HUD_W - panelW - 18;
    const panelY = HUD_H - 94;
    hudCtx.fillStyle = 'rgba(10, 14, 22, 0.8)';
    hudCtx.beginPath();
    hudCtx.roundRect(panelX, panelY, panelW, 74, 12);
    hudCtx.fill();
    hudCtx.strokeStyle = 'rgba(255,255,255,0.14)';
    hudCtx.lineWidth = 1;
    hudCtx.stroke();

    const kmh = player.car ? Math.round(Math.hypot(player.car.vx, player.car.vz) * 2.8) : 0;
    hudCtx.fillStyle = '#f8fafc';
    hudCtx.font = '800 26px monospace';
    hudCtx.textAlign = 'left';
    hudCtx.fillText(player.car ? `${kmh}` : 'À PIED', panelX + 14, panelY + 32);
    if (player.car) {
      hudCtx.fillStyle = '#94a3b8';
      hudCtx.font = '600 11px monospace';
      hudCtx.fillText('KM/H', panelX + 76, panelY + 32);
    }

    // Nitro bar
    hudCtx.fillStyle = 'rgba(255,255,255,0.1)';
    hudCtx.fillRect(panelX + 14, panelY + 44, panelW - 28, 6);
    hudCtx.fillStyle = '#38bdf8';
    hudCtx.fillRect(panelX + 14, panelY + 44, (panelW - 28) * (player.boost / 100), 6);

    hudCtx.fillStyle = empCd <= 0 ? '#fbbf24' : '#94a3b8';
    hudCtx.font = '600 10.5px monospace';
    hudCtx.fillText(
      empCd <= 0 ? 'NITRO [SHIFT] · EMP [X]' : `EMP RECHARGE ${empCd.toFixed(1)}s`,
      panelX + 14,
      panelY + 64,
    );

    // --- 4. ON-FOOT ENTER CAR PROMPT ---
    if (!player.car) {
      const nearCar = cars.some((c) => !c.isBoss && Math.hypot(c.x - player.x, c.z - player.z) < 9.5);
      if (nearCar) {
        hudCtx.fillStyle = 'rgba(12, 16, 24, 0.84)';
        hudCtx.beginPath();
        hudCtx.roundRect(HUD_W / 2 - 115, HUD_H - 64, 230, 34, 999);
        hudCtx.fill();
        hudCtx.fillStyle = '#fbbf24';
        hudCtx.font = '700 13px monospace';
        hudCtx.textAlign = 'center';
        hudCtx.fillText('APPUYEZ SUR [E] POUR MONTER', HUD_W / 2, HUD_H - 43);
      }
    }

    // --- 5. BOSS HEALTH BAR (Top-Center) ---
    if (bossTruck && bossTruck.hp > 0) {
      const bw = 280;
      const bx = (HUD_W - bw) / 2;
      hudCtx.fillStyle = 'rgba(12, 14, 20, 0.82)';
      hudCtx.beginPath();
      hudCtx.roundRect(bx - 12, 14, bw + 24, 40, 10);
      hudCtx.fill();
      hudCtx.fillStyle = '#fda4af';
      hudCtx.font = '700 11.5px monospace';
      hudCtx.textAlign = 'center';
      hudCtx.fillText(`BOSS : LE BÉHÉMOTH BLINDÉ (${bossTruck.hp}/5)`, HUD_W / 2, 30);
      hudCtx.fillStyle = 'rgba(255,255,255,0.12)';
      hudCtx.fillRect(bx, 38, bw, 8);
      hudCtx.fillStyle = '#fb7185';
      hudCtx.fillRect(bx, 38, bw * (bossTruck.hp / 5), 8);
    }

    // --- 6. FLOATING MISSION / ACTION BANNER ---
    if (bannerTimer > 0 && bannerMsg) {
      hudCtx.save();
      hudCtx.globalAlpha = Math.min(1, bannerTimer * 2);
      hudCtx.fillStyle = 'rgba(12, 16, 24, 0.82)';
      hudCtx.beginPath();
      hudCtx.roundRect(HUD_W / 2 - 220, 70, 440, 34, 999);
      hudCtx.fill();
      hudCtx.fillStyle = '#fbbf24';
      hudCtx.font = '700 13px monospace';
      hudCtx.textAlign = 'center';
      hudCtx.fillText(bannerMsg, HUD_W / 2, 91);
      hudCtx.restore();
    }

    hudCtx.restore();
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'KeyE' || e.code === 'KeyF') toggleEnterExitCar();
    if (e.code === 'KeyC') {
      camMode = (camMode + 1) % 3;
      sound.click();
    }
    if (e.code === 'KeyX') triggerEmpPulse();
    if (e.code === 'KeyH') {
      sound.tone(330, { type: 'sawtooth', duration: 0.22, gain: 0.14 });
      sound.tone(415, { type: 'sawtooth', duration: 0.22, gain: 0.12 });
    }
    if (e.code === 'KeyR') resetMission(missionIdx);
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  function onPointerDown(e) {
    if (e.button === 0) triggerEmpPulse();
  }

  function onResize() {
    resizeGl();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', onResize);
  canvas.addEventListener('pointerdown', onPointerDown);

  let last = performance.now();
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    renderWebGL();
    drawHudOverlay();
    rafId = requestAnimationFrame(loop);
  }

  resetMission(0);
  rafId = requestAnimationFrame(loop);

  return {
    restart: () => resetMission(missionIdx),
    selectLevel: (idx) => resetMission(idx),
    setVirtualKey: (code, pressed) => {
      if (pressed && !keys[code] && code === 'KeyE') toggleEnterExitCar();
      if (pressed && !keys[code] && code === 'KeyX') triggerEmpPulse();
      keys[code] = pressed;
    },
    destroy: () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      if (glCanvas.parentNode) glCanvas.parentNode.removeChild(glCanvas);
      canvas.style.position = '';
      canvas.style.zIndex = '';
      canvas.style.background = '';
    },
  };
}
