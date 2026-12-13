// Vice Horizon 3D — Expanded Realistic Open-World 3D GTA Game (WebGL)
// Features: 1200x1200 sprawling 6-district city, specular sunlight & sunset sky dome,
// 38 animated 3D pedestrians, cruising AI traffic, detailed multi-part 3D cars,
// streetlamps, traffic lights, crosswalks, marina pier & yachts, villas with pools,
// shipping port, stunt park, 3D Police Helicopter, 5 missions + Armored Boss Truck.

const HUD_W = 960;
const HUD_H = 600;

// Expanded 7x7 city avenue grid!
const ROAD_COORDS = [-360, -240, -120, 0, 120, 240, 360];
const ROAD_W = 28;
const WORLD_MIN = -430;
const WORLD_MAX = 430;
const BEACH_X = 398;

// ===================== MATRIX MATH =====================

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
  let zx = ex - cx, zy = ey - cy, zz = ez - cz;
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

// ===================== 3D MESH BUILDER =====================
// 11 floats per vertex: x, y, z, nx, ny, nz, r, g, b, emissive, spec

class MeshBuilder {
  constructor() {
    this.data = [];
  }

  clear() {
    this.data.length = 0;
  }

  pushTri(p0, p1, p2, nx, ny, nz, r, g, b, em = 0, spec = 0) {
    this.data.push(
      p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, em, spec,
      p1[0], p1[1], p1[2], nx, ny, nz, r, g, b, em, spec,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, em, spec,
    );
  }

  pushQuad(p0, p1, p2, p3, nx, ny, nz, r, g, b, em = 0, spec = 0) {
    this.data.push(
      p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, em, spec,
      p1[0], p1[1], p1[2], nx, ny, nz, r, g, b, em, spec,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, em, spec,
      p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, em, spec,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, em, spec,
      p3[0], p3[1], p3[2], nx, ny, nz, r, g, b, em, spec,
    );
  }

  addBox(cx, cy, cz, sx, sy, sz, col, em = 0, spec = 0) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const [r, g, b] = col;
    const x0 = cx - hx, x1 = cx + hx;
    const y0 = cy - hy, y1 = cy + hy;
    const z0 = cz - hz, z1 = cz + hz;

    this.pushQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, r, g, b, em, spec);
    this.pushQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, r, g, b, em, spec);
    this.pushQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, r, g, b, em, spec);
    this.pushQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, r, g, b, em, spec);
    this.pushQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, r, g, b, em, spec);
    if (y0 > 0.25) {
      this.pushQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, r * 0.72, g * 0.72, b * 0.72, em, 0);
    }
  }

  addRotBox(cx, cy, cz, sx, sy, sz, yaw, col, em = 0, spec = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const [r, g, b] = col;

    const xf = (lx, ly, lz) => [cx + lx * c + lz * s, cy + ly, cz - lx * s + lz * c];
    const nf = (nx, ny, nz) => [nx * c + nz * s, ny, -nx * s + nz * c];

    const v000 = xf(-hx, -hy, -hz), v100 = xf(hx, -hy, -hz), v110 = xf(hx, hy, -hz), v010 = xf(-hx, hy, -hz);
    const v001 = xf(-hx, -hy, hz), v101 = xf(hx, -hy, hz), v111 = xf(hx, hy, hz), v011 = xf(-hx, hy, hz);

    let n = nf(0, 1, 0);
    this.pushQuad(v011, v111, v110, v010, n[0], n[1], n[2], r, g, b, em, spec);
    n = nf(0, 0, 1);
    this.pushQuad(v001, v101, v111, v011, n[0], n[1], n[2], r, g, b, em, spec);
    n = nf(0, 0, -1);
    this.pushQuad(v100, v000, v010, v110, n[0], n[1], n[2], r, g, b, em, spec);
    n = nf(1, 0, 0);
    this.pushQuad(v101, v100, v110, v111, n[0], n[1], n[2], r, g, b, em, spec);
    n = nf(-1, 0, 0);
    this.pushQuad(v000, v001, v011, v010, n[0], n[1], n[2], r, g, b, em, spec);
  }

  addPlane(cx, y, cz, sx, sz, col, em = 0, spec = 0) {
    const hx = sx * 0.5, hz = sz * 0.5;
    const [r, g, b] = col;
    this.pushQuad(
      [cx - hx, y, cz + hz], [cx + hx, y, cz + hz],
      [cx + hx, y, cz - hz], [cx - hx, y, cz - hz],
      0, 1, 0, r, g, b, em, spec,
    );
  }

  addRotPlane(cx, y, cz, sx, sz, yaw, col, em = 0, spec = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const hx = sx * 0.5, hz = sz * 0.5;
    const [r, g, b] = col;
    const xf = (lx, lz) => [cx + lx * c + lz * s, y, cz - lx * s + lz * c];
    this.pushQuad(xf(-hx, hz), xf(hx, hz), xf(hx, -hz), xf(-hx, -hz), 0, 1, 0, r, g, b, em, spec);
  }

  // Pyramid / pitched roof for coastal villas & beach umbrellas
  addPyramid(cx, baseY, cz, sx, sy, sz, col, em = 0, spec = 0) {
    const hx = sx * 0.5, hz = sz * 0.5;
    const [r, g, b] = col;
    const top = [cx, baseY + sy, cz];
    const p00 = [cx - hx, baseY, cz - hz];
    const p10 = [cx + hx, baseY, cz - hz];
    const p11 = [cx + hx, baseY, cz + hz];
    const p01 = [cx - hx, baseY, cz + hz];
    this.pushTri(p01, p11, top, 0, 0.65, 0.75, r, g, b, em, spec);
    this.pushTri(p11, p10, top, 0.75, 0.65, 0, r, g, b, em, spec);
    this.pushTri(p10, p00, top, 0, 0.65, -0.75, r, g, b, em, spec);
    this.pushTri(p00, p01, top, -0.75, 0.65, 0, r, g, b, em, spec);
  }

  addRamp(cx, cz, width, length, height, yaw, col) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const hw = width * 0.5, hl = length * 0.5;
    const [r, g, b] = col;
    const xf = (lx, ly, lz) => [cx + lx * c + lz * s, ly, cz - lx * s + lz * c];
    const fl = xf(-hw, 0.06, -hl), fr = xf(hw, 0.06, -hl);
    const bl = xf(-hw, height, hl), br = xf(hw, height, hl);
    const bbl = xf(-hw, 0, hl), bbr = xf(hw, 0, hl);

    const hyp = Math.hypot(length, height);
    const ny = length / hyp, nz = -height / hyp;
    this.pushQuad(fl, fr, br, bl, nz * s, ny, nz * c, r, g, b, 0.08, 0.2);
    this.pushQuad(bbl, bbr, br, bl, s, 0, c, r * 0.6, g * 0.6, b * 0.6, 0, 0);
    this.pushTri(fl, bbl, bl, -c, 0, s, r * 0.72, g * 0.72, b * 0.72, 0, 0);
    this.pushTri(bbr, fr, br, c, 0, -s, r * 0.72, g * 0.72, b * 0.72, 0, 0);
  }
}

// ===================== REALISTIC SUNSET & SPECULAR SHADERS =====================

const VS_SRC = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec3 aCol;
attribute float aEm;
attribute float aSpec;

uniform mat4 uMVP;
uniform vec3 uCamPos;

varying vec3 vColor;
varying float vFog;
varying float vHeight;

void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  vec3 N = normalize(aNorm);
  vec3 sunDir = normalize(vec3(0.62, 0.48, -0.62));
  vec3 viewDir = normalize(uCamPos - aPos);

  float ndl = max(dot(N, sunDir), 0.0);
  // Warm golden-hour direct sun + cool twilight sky ambient + warm ground bounce
  vec3 sunColor = vec3(1.08, 0.86, 0.68);
  vec3 skyAmb = mix(vec3(0.24, 0.22, 0.30), vec3(0.42, 0.44, 0.56), max(N.y, 0.0));
  vec3 lit = aCol * (skyAmb + sunColor * ndl * 0.72);

  // Specular highlight for glossy car paint, glass skyscrapers, and ocean!
  if (aSpec > 0.01 && ndl > 0.0) {
    vec3 H = normalize(sunDir + viewDir);
    float specAmt = pow(max(dot(N, H), 0.0), 28.0) * aSpec;
    lit += vec3(1.0, 0.88, 0.74) * specAmt * 0.65;
  }

  vColor = mix(lit, aCol * 1.28, aEm);
  float dist = length(aPos - uCamPos);
  vFog = clamp((dist - 190.0) / 420.0, 0.0, 0.86);
  vHeight = aPos.y;
}
`;

const FS_SRC = `
precision mediump float;
varying vec3 vColor;
varying float vFog;
varying float vHeight;

void main() {
  // Smooth golden-sunset to dusk-blue atmospheric horizon fog
  vec3 horizonFog = vec3(0.56, 0.31, 0.34);
  vec3 upperFog = vec3(0.18, 0.17, 0.29);
  vec3 fogCol = mix(horizonFog, upperFog, clamp(vHeight / 120.0, 0.0, 1.0));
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

// ===================== SPRAWLING 6-DISTRICT CITY GENERATOR =====================

function buildCityData() {
  const buildings = [];
  const ramps = [];
  const garages = [
    { x: -300, z: -300, r: 19, name: 'Atelier Nord-Ouest' },
    { x: 300, z: 300, r: 19, name: 'Atelier Marina' },
    { x: -300, z: 60, r: 19, name: 'Atelier Docks' },
  ];
  const staticMesh = new MeshBuilder();

  let seed = 9173;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // --- 3D SUNSET SKY BACKDROP BANDS + SETTING SUN ORB ---
  // Far sky ring walls (emissive=1 so they form a rich twilight-to-coral sunset panorama!)
  const skyDist = 520;
  const skyWalls = [
    [0, 0, -skyDist, 1200, 1],
    [0, 0, skyDist, 1200, 1],
    [skyDist, 0, 0, 1200, 0],
    [-skyDist, 0, 0, 1200, 0],
  ];
  for (const [wx, , wz, span, isZ] of skyWalls) {
    // Low golden-coral horizon band + mid rose dusk + upper night-indigo band
    const bands = [
      [25, 60, [0.68, 0.34, 0.32]],
      [90, 80, [0.34, 0.21, 0.34]],
      [180, 120, [0.12, 0.14, 0.26]],
    ];
    for (const [by, bh, bcol] of bands) {
      if (isZ) staticMesh.addBox(wx, by, wz, span, bh, 4, bcol, 1.0, 0);
      else staticMesh.addBox(wx, by, wz, 4, bh, span, bcol, 1.0, 0);
    }
  }
  // Glowing Golden Sunset Sun Disc in the East-North-East sky!
  staticMesh.addBox(460, 68, -360, 48, 48, 8, [1.0, 0.84, 0.46], 1.0, 0);
  staticMesh.addBox(465, 68, -364, 74, 74, 6, [0.98, 0.48, 0.28], 0.9, 0);

  // --- GROUND, SANDY BEACH, SHIMMERING OCEAN & MARINA PIER ---
  staticMesh.addPlane(-40, -0.08, 0, 960, 1020, [0.16, 0.23, 0.19]); // Urban base
  staticMesh.addPlane(432, -0.02, 0, 76, 1020, [0.80, 0.69, 0.50]); // Golden sand beach
  staticMesh.addPlane(575, -0.14, 0, 230, 1120, [0.06, 0.42, 0.58], 0.16, 0.85); // Glossy turquoise ocean
  // Foam shoreline strip
  staticMesh.addPlane(467, -0.05, 0, 8, 1020, [0.82, 0.92, 0.96], 0.35, 0.2);

  // Wooden Marina Pier jutting into the ocean at z = 180!
  staticMesh.addBox(486, 1.2, 180, 72, 0.9, 14, [0.46, 0.33, 0.22]);
  for (let px = 456; px <= 518; px += 12) {
    staticMesh.addBox(px, 0.2, 174, 1.2, 2.4, 1.2, [0.32, 0.22, 0.14]);
    staticMesh.addBox(px, 0.2, 186, 1.2, 2.4, 1.2, [0.32, 0.22, 0.14]);
  }
  // Two 3D Yachts moored next to the Marina Pier!
  for (const [yx, yz, yYaw] of [[498, 155, 0.15], [505, 206, -0.2]]) {
    staticMesh.addRotBox(yx, 0.8, yz, 6.2, 1.8, 18, yYaw, [0.94, 0.96, 0.98], 0, 0.6);
    staticMesh.addRotBox(yx, 2.2, yz - 1, 4.4, 1.6, 8.5, yYaw, [0.14, 0.36, 0.48], 0, 0.7);
    staticMesh.addRotBox(yx, 3.2, yz - 1.5, 3.4, 0.6, 5.5, yYaw, [0.95, 0.95, 0.96], 0, 0.4);
  }
  // Beach Lifeguard Tower & Colorful Beach Umbrellas!
  staticMesh.addBox(434, 3.2, 40, 6.5, 4.2, 6.5, [0.92, 0.28, 0.32]);
  staticMesh.addBox(434, 0.8, 40, 5.6, 2.2, 5.6, [0.56, 0.42, 0.28]);
  staticMesh.addPyramid(434, 5.3, 40, 8.2, 2.5, 8.2, [0.96, 0.92, 0.86]);
  const umbrellaColors = [[0.96, 0.36, 0.38], [0.22, 0.78, 0.86], [0.98, 0.76, 0.22], [0.24, 0.82, 0.56]];
  for (let uz = -310; uz <= 320; uz += 44) {
    if (Math.abs(uz - 180) < 28 || Math.abs(uz - 40) < 22) continue;
    const ux = 426 + ((uz * 7) % 18);
    staticMesh.addBox(ux, 1.8, uz, 0.35, 3.6, 0.35, [0.8, 0.8, 0.82]);
    staticMesh.addPyramid(ux, 3.2, uz, 6.2, 1.4, 6.2, umbrellaColors[Math.abs(uz) % umbrellaColors.length]);
  }

  // --- 7x7 MAJOR BOULEVARDS, CROSSWALKS, STREETLAMPS & TRAFFIC LIGHTS ---
  for (const rc of ROAD_COORDS) {
    staticMesh.addPlane(rc, 0.02, 0, ROAD_W, 800, [0.13, 0.14, 0.17], 0, 0.12);
    staticMesh.addPlane(0, 0.025, rc, 800, ROAD_W, [0.13, 0.14, 0.17], 0, 0.12);

    // Dashed yellow center lines
    for (let t = -384; t <= 384; t += 16) {
      if (ROAD_COORDS.some((c) => Math.abs(t - c) < ROAD_W * 0.72)) continue;
      staticMesh.addPlane(rc, 0.045, t, 0.75, 7.2, [0.96, 0.78, 0.24], 0.3);
      staticMesh.addPlane(t, 0.045, rc, 7.2, 0.75, [0.96, 0.78, 0.24], 0.3);
    }
  }

  // White Zebra Crosswalks + 3D Traffic Lights at intersections!
  for (const rx of ROAD_COORDS) {
    for (const rz of ROAD_COORDS) {
      for (let s = -9; s <= 9; s += 3.6) {
        staticMesh.addPlane(rx + s, 0.05, rz - ROAD_W * 0.58, 1.5, 4.2, [0.9, 0.92, 0.94], 0.15);
        staticMesh.addPlane(rx + s, 0.05, rz + ROAD_W * 0.58, 1.5, 4.2, [0.9, 0.92, 0.94], 0.15);
        staticMesh.addPlane(rx - ROAD_W * 0.58, 0.05, rz + s, 4.2, 1.5, [0.9, 0.92, 0.94], 0.15);
        staticMesh.addPlane(rx + ROAD_W * 0.58, 0.05, rz + s, 4.2, 1.5, [0.9, 0.92, 0.94], 0.15);
      }
      // Traffic light pole on SE corner of inner intersections
      if (Math.abs(rx) <= 240 && Math.abs(rz) <= 240) {
        const px = rx + ROAD_W * 0.58;
        const pz = rz + ROAD_W * 0.58;
        staticMesh.addBox(px, 4.6, pz, 0.55, 9.2, 0.55, [0.22, 0.24, 0.28]);
        staticMesh.addBox(px - 2.6, 8.8, pz, 5.2, 0.45, 0.45, [0.22, 0.24, 0.28]);
        staticMesh.addBox(px - 3.6, 8.2, pz, 1.1, 2.2, 0.9, [0.1, 0.11, 0.13]);
        staticMesh.addBox(px - 3.6, 8.75, pz, 0.7, 0.45, 1.0, [0.98, 0.22, 0.22], 0.95);
        staticMesh.addBox(px - 3.6, 7.65, pz, 0.7, 0.45, 1.0, [0.22, 0.96, 0.52], 0.95);
      }
    }
  }

  // Helper: add realistic 3D Palm Tree (slightly curved multi-segment trunk + 6 fronds + contact shadow)
  const addPalm = (px, pz) => {
    staticMesh.addPlane(px, 0.48, pz, 5.2, 5.2, [0.08, 0.11, 0.1]);
    staticMesh.addBox(px, 2.2, pz, 1.0, 4.4, 1.0, [0.46, 0.33, 0.22]);
    staticMesh.addBox(px + 0.35, 6.2, pz + 0.2, 0.85, 4.2, 0.85, [0.5, 0.36, 0.24]);
    staticMesh.addBox(px + 0.65, 9.6, pz + 0.35, 0.7, 3.2, 0.7, [0.54, 0.4, 0.26]);
    const tx = px + 0.7, tz = pz + 0.35;
    for (let f = 0; f < 5; f++) {
      const a = f * 1.25 + (px * 0.1);
      staticMesh.addRotBox(tx + Math.cos(a) * 2.4, 11.1, tz + Math.sin(a) * 2.4, 5.2, 0.55, 1.7, -a, [0.16, 0.58 + (f % 2) * 0.08, 0.3]);
    }
  };

  // Helper: add 3D Streetlamp
  const addLamp = (lx, lz) => {
    staticMesh.addBox(lx, 4.2, lz, 0.42, 8.4, 0.42, [0.26, 0.28, 0.32]);
    staticMesh.addBox(lx, 8.4, lz, 1.8, 0.45, 1.8, [1.0, 0.88, 0.56], 1.0);
  };

  // --- 6x6 CITY BLOCKS (36 DISTINCT BLOCKS ACROSS 6 DISTRICTS!) ---
  const blockCenters = [-300, -180, -60, 60, 180, 300];
  const palettes = [
    [0.86, 0.52, 0.46], // Vice Coral
    [0.24, 0.62, 0.70], // Ocean Glass Teal
    [0.88, 0.79, 0.64], // Art-Deco Sandstone
    [0.32, 0.40, 0.52], // Corporate Steel
    [0.84, 0.60, 0.34], // Warm Amber Stone
    [0.44, 0.58, 0.58], // Coastal Concrete
    [0.78, 0.66, 0.74], // Pastel Dusk Plaza
  ];

  for (let bx = 0; bx < blockCenters.length; bx++) {
    for (let bz = 0; bz < blockCenters.length; bz++) {
      const cx = blockCenters[bx];
      const cz = blockCenters[bz];

      // Raised sidewalk plinth + curb
      staticMesh.addBox(cx, 0.24, cz, 86, 0.48, 86, [0.35, 0.37, 0.41]);
      // Corner streetlamps on alternating blocks
      if ((bx + bz) % 2 === 0) {
        addLamp(cx - 40, cz - 40);
        addLamp(cx + 40, cz + 40);
      }

      // 1. PAINT & REPAIR GARAGES (3 across the city!)
      const isGarage = garages.some((g) => Math.abs(g.x - cx) < 5 && Math.abs(g.z - cz) < 5);
      if (isGarage) {
        staticMesh.addPlane(cx, 0.5, cz, 66, 66, [0.15, 0.22, 0.21]);
        staticMesh.addBox(cx - 22, 4.8, cz - 16, 2.8, 9.6, 2.8, [0.74, 0.78, 0.82]);
        staticMesh.addBox(cx + 22, 4.8, cz - 16, 2.8, 9.6, 2.8, [0.74, 0.78, 0.82]);
        staticMesh.addBox(cx, 9.8, cz - 16, 48, 2.6, 12, [0.14, 0.82, 0.58], 0.65);
        staticMesh.addPlane(cx, 0.54, cz + 6, 30, 30, [0.18, 0.88, 0.62], 0.48);
        continue;
      }

      // 2. CENTRAL PARK & MULTI-TIER FOUNTAIN (-60, -60) and (-60, 60)
      if (bx === 2 && (bz === 2 || bz === 3)) {
        staticMesh.addPlane(cx, 0.5, cz, 78, 78, [0.17, 0.45, 0.27]);
        // Paved cross pathways
        staticMesh.addPlane(cx, 0.52, cz, 10, 78, [0.58, 0.56, 0.52]);
        staticMesh.addPlane(cx, 0.52, cz, 78, 10, [0.58, 0.56, 0.52]);
        if (bz === 2) {
          // Grand Plaza Fountain
          staticMesh.addBox(cx, 1.1, cz, 22, 1.5, 22, [0.80, 0.78, 0.74]);
          staticMesh.addPlane(cx, 1.9, cz, 18, 18, [0.18, 0.76, 0.94], 0.45, 0.8);
          staticMesh.addBox(cx, 3.5, cz, 8, 2.4, 8, [0.84, 0.82, 0.78]);
          staticMesh.addBox(cx, 6.2, cz, 3, 4.5, 3, [0.45, 0.88, 0.98], 0.7);
          buildings.push({ x: cx, z: cz, hx: 11.5, hz: 11.5, h: 4 });
        } else {
          // Park Gazebo Pavilion
          staticMesh.addBox(cx, 0.9, cz, 18, 0.8, 18, [0.76, 0.72, 0.66]);
          for (const [gx, gz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) {
            staticMesh.addBox(cx + gx, 4.2, cz + gz, 1.2, 6.2, 1.2, [0.9, 0.88, 0.84]);
          }
          staticMesh.addPyramid(cx, 7.2, cz, 20, 4.5, 20, [0.78, 0.36, 0.32]);
        }
        // Wooden Park Benches + Palm Trees
        staticMesh.addBox(cx - 18, 1.2, cz - 8, 5, 1.1, 1.8, [0.52, 0.34, 0.2]);
        staticMesh.addBox(cx + 18, 1.2, cz + 8, 5, 1.1, 1.8, [0.52, 0.34, 0.2]);
        addPalm(cx - 28, cz - 28);
        addPalm(cx + 28, cz - 28);
        addPalm(cx - 28, cz + 28);
        addPalm(cx + 28, cz + 28);
        continue;
      }

      // 3. STUNT YARD (-300, 300)
      if (bx === 0 && bz === 5) {
        staticMesh.addPlane(cx, 0.5, cz, 80, 80, [0.22, 0.23, 0.26]);
        ramps.push({ x: cx - 18, z: cz, w: 13, l: 24, h: 6.2, yaw: 0 });
        ramps.push({ x: cx + 18, z: cz, w: 13, l: 24, h: 6.2, yaw: Math.PI });
        continue;
      }

      // 4. INDUSTRIAL SHIPPING PORT (South-West: bx <= 1, bz >= 4)
      if (bx <= 1 && bz >= 4) {
        staticMesh.addPlane(cx, 0.5, cz, 82, 82, [0.26, 0.27, 0.29]);
        const contCols = [[0.78, 0.24, 0.24], [0.18, 0.52, 0.66], [0.88, 0.66, 0.18], [0.22, 0.36, 0.58]];
        for (let ci = 0; ci < 3; ci++) {
          const ox = -24 + ci * 24;
          const oz = -10 + (ci % 2) * 18;
          const col1 = contCols[(bx + bz + ci) % contCols.length];
          const col2 = contCols[(bx + bz + ci + 2) % contCols.length];
          staticMesh.addBox(cx + ox, 3.5, cz + oz, 12, 6, 26, col1);
          if (ci !== 1) staticMesh.addBox(cx + ox, 9.5, cz + oz, 12, 6, 26, col2);
          buildings.push({ x: cx + ox, z: cz + oz, hx: 6.5, hz: 13.5, h: 12 });
        }
        // Yellow Port Gantry Crane
        staticMesh.addBox(cx + 26, 14, cz - 28, 3.2, 28, 3.2, [0.95, 0.74, 0.16]);
        staticMesh.addBox(cx + 8, 27, cz - 28, 42, 2.8, 3.2, [0.95, 0.74, 0.16]);
        continue;
      }

      // 5. COASTAL VILLAS & POOLS (North-West: bx <= 1, bz <= 1)
      if (bx <= 1 && bz <= 1) {
        staticMesh.addPlane(cx, 0.5, cz, 80, 80, [0.22, 0.44, 0.26]); // Lush estate gardens
        for (const [vx, vz] of [[-18, -18], [18, 18]]) {
          staticMesh.addBox(cx + vx, 5.2, cz + vz, 28, 9.5, 24, [0.94, 0.90, 0.84]);
          staticMesh.addPyramid(cx + vx, 10.0, cz + vz, 31, 5.5, 27, [0.76, 0.36, 0.26]);
          // Glowing warm villa windows
          staticMesh.addBox(cx + vx, 5.4, cz + vz, 28.4, 2.4, 12, [0.98, 0.88, 0.55], 0.55);
          buildings.push({ x: cx + vx, z: cz + vz, hx: 14.5, hz: 12.5, h: 12 });
        }
        // Bright Cyan Swimming Pools!
        staticMesh.addBox(cx + 18, 0.7, cz - 18, 22, 0.6, 16, [0.88, 0.86, 0.82]);
        staticMesh.addPlane(cx + 18, 1.05, cz - 18, 18, 12, [0.16, 0.82, 0.96], 0.45, 0.85);
        addPalm(cx - 24, cz + 22);
        addPalm(cx + 28, cz - 28);
        continue;
      }

      // 6. DOWNTOWN & COASTAL SKYSCRAPER DISTRICTS
      const isDowntown = (bx >= 2 && bx <= 4) && (bz >= 1 && bz <= 4);
      const subLayout = (bx + bz) % 2 === 0
        ? [[-19, -18, 28, 28], [19, 18, 28, 28], [-19, 19, 24, 22]]
        : [[-18, 0, 28, 50], [20, -16, 26, 26], [20, 18, 26, 24]];

      for (const [ox, oz, bw, bd] of subLayout) {
        const h = (isDowntown ? 34 : 16) + rand() * (isDowntown ? 48 : 24);
        const col = palettes[Math.floor(rand() * palettes.length)];
        const bxPos = cx + ox;
        const bzPos = cz + oz;
        const isGlass = col[2] > 0.55;

        // Ground-floor dark storefront podium + colored awning
        staticMesh.addBox(bxPos, 3.2, bzPos, bw + 0.8, 5.6, bd + 0.8, [0.16, 0.18, 0.22]);
        staticMesh.addBox(bxPos, 6.2, bzPos, bw + 2.2, 0.7, bd + 2.2, [col[0] * 0.9, col[1] * 0.85, col[2] * 0.85]);

        // Main tower shaft (glossy specular if glass!)
        staticMesh.addBox(bxPos, h * 0.5 + 3.0, bzPos, bw, h - 5, bd, col, 0, isGlass ? 0.65 : 0.12);

        // Stepped Art-Deco crown + Spire / Helipad
        const topY = h + 0.5;
        staticMesh.addBox(bxPos, topY + 2.2, bzPos, bw * 0.62, 4.4, bd * 0.62, [col[0] * 0.78, col[1] * 0.78, col[2] * 0.78], 0, 0.2);
        if (h > 55) {
          // Radio antenna + red aviation beacon
          staticMesh.addBox(bxPos, topY + 10.5, bzPos, 0.9, 13, 0.9, [0.72, 0.76, 0.82]);
          staticMesh.addBox(bxPos, topY + 17.5, bzPos, 1.8, 1.8, 1.8, [1.0, 0.18, 0.22], 1.0);
        }

        // Illuminated horizontal window floors
        const winCol = rand() > 0.45 ? [1.0, 0.86, 0.48] : [0.28, 0.90, 0.92];
        for (let wy = 9; wy < h - 3; wy += 6.5) {
          staticMesh.addBox(bxPos, wy, bzPos, bw + 0.35, 1.5, bd * 0.76, winCol, 0.72, 0.4);
          staticMesh.addBox(bxPos, wy, bzPos, bw * 0.76, 1.5, bd + 0.35, winCol, 0.72, 0.4);
        }

        // Neon rooftop trim on coastal avenues
        if (bx === 5 || rand() > 0.72) {
          const neon = rand() > 0.5 ? [0.98, 0.36, 0.56] : [0.18, 0.92, 0.84];
          staticMesh.addBox(bxPos, topY + 0.6, bzPos, bw + 0.6, 1.0, bd + 0.6, neon, 0.95);
        }

        buildings.push({ x: bxPos, z: bzPos, hx: bw * 0.5 + 0.7, hz: bd * 0.5 + 0.7, h });
      }
    }
  }

  // Street Stunt Ramps on wide boulevards
  ramps.push({ x: 0, z: 60, w: 12, l: 22, h: 5.2, yaw: 0 });
  ramps.push({ x: 360, z: -60, w: 12, l: 22, h: 5.2, yaw: Math.PI });
  ramps.push({ x: 120, z: -180, w: 12, l: 22, h: 5.0, yaw: Math.PI / 2 });
  ramps.push({ x: -120, z: 180, w: 12, l: 22, h: 5.0, yaw: -Math.PI / 2 });

  for (const rm of ramps) {
    staticMesh.addRamp(rm.x, rm.z, rm.w, rm.l, rm.h, rm.yaw, [0.98, 0.54, 0.18]);
  }

  // Oceanfront Palm Boulevard along the East Beach!
  for (let z = -370; z <= 370; z += 36) {
    addPalm(386, z);
  }

  return {
    buildings,
    ramps,
    garages,
    staticVerts: new Float32Array(staticMesh.data),
  };
}

// ===================== 5 MISSIONS ACROSS THE EXPANDED MAP =====================

const MISSIONS = [
  {
    name: 'Vol Éclair à la Marina',
    hint: 'Montez dans le coupé sport (E), admirez la ville 3D et filez jusqu’au phare doré au bout du quai de la Marina !',
    startOnFoot: true,
    spawn: { x: -12, z: 22 },
    wantedStart: 0,
    type: 'deliver',
    targets: [{ x: 360, z: 180, r: 16, label: 'MARINA' }],
  },
  {
    name: 'Grand Tour de Vice',
    hint: 'Enchaînez les 5 checkpoints à travers les nouveaux quartiers (Villas, Centre-Ville, Plage & Port) ! SHIFT = Nitro, ESPACE = Drift.',
    startOnFoot: false,
    spawn: { x: 0, z: -240 },
    wantedStart: 0,
    type: 'checkpoints',
    targets: [
      { x: -240, z: -240, r: 16 },
      { x: 0, z: 0, r: 16 },
      { x: 360, z: 0, r: 16 },
      { x: 240, z: 240, r: 16 },
      { x: -120, z: 240, r: 16 },
    ],
  },
  {
    name: 'Le Casse des 4 Quartiers',
    hint: 'Récupérez les 4 mallettes dorées dans la métropole sous poursuite policière (2★) !',
    startOnFoot: false,
    spawn: { x: -120, z: 0 },
    wantedStart: 2,
    type: 'collect',
    targets: [
      { x: -240, z: -240, r: 15 },
      { x: 240, z: -240, r: 15 },
      { x: 360, z: 240, r: 15 },
      { x: -240, z: 240, r: 15 },
    ],
  },
  {
    name: 'Alerte Rouge + Hélico (3★)',
    hint: 'Poursuite 3★ avec Hélicoptère de Police ! Rejoignez l’un des 3 Ateliers Peinture verts (radar) pour effacer vos étoiles !',
    startOnFoot: false,
    spawn: { x: 0, z: 0 },
    wantedStart: 3,
    type: 'escape',
    targets: [],
  },
  {
    name: 'BOSS : Le Béhémoth Blindé',
    hint: 'BOSS : Percutez le camion blindé au Nitro (SHIFT) ou lancez l’EMP (CLIC G / X) pour briser ses 5 blindages malgré la police !',
    startOnFoot: false,
    spawn: { x: -120, z: 0 },
    wantedStart: 3,
    type: 'boss',
    targets: [],
  },
];

// ===================== GAME FACTORY =====================

export function createViceHorizon3DGame({ canvas, sound, onHint, onHud, onOverlay, onLevelChange, onProgressSave }) {
  const hudCtx = canvas.getContext('2d');
  const frame = canvas.parentElement;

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
  let locPos = -1, locNorm = -1, locCol = -1, locEm = -1, locSpec = -1;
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
      locSpec = gl.getAttribLocation(program, 'aSpec');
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
  let pedestrians;
  let clouds;
  let chopper;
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

  // Initialize drifting 3D sunset clouds
  clouds = [];
  for (let i = 0; i < 18; i++) {
    clouds.push({
      x: -380 + (i * 87) % 760,
      y: 105 + (i % 4) * 16,
      z: -360 + ((i * 131) % 720),
      sx: 26 + (i % 3) * 14,
      sz: 16 + (i % 2) * 10,
      speed: 2.2 + (i % 3) * 0.9,
    });
  }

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
        size: 0.55 + Math.random() * 0.85,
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
      speed: opts.speed || 0,
      wheelSpin: 0,
      braking: false,
      w: opts.w || 3.5,
      h: opts.h || 2.0,
      l: opts.l || 6.8,
      maxSpeed: opts.maxSpeed || 58,
      accel: opts.accel || 50,
      turnRate: opts.turnRate || 2.6,
      color: opts.color || [0.98, 0.56, 0.14],
      kind: opts.kind || 'sport', // sport | muscle | taxi | van | police | boss
      hp: opts.hp || 100,
      maxHp: opts.hp || 100,
      isPolice: Boolean(opts.isPolice),
      isBoss: Boolean(opts.isBoss),
      isTraffic: Boolean(opts.isTraffic),
      aiAxis: opts.aiAxis || 'z',
      aiSign: opts.aiSign || 1,
      hitFlash: 0,
      ramCd: 0,
    };
  }

  function spawnPedestrians() {
    const list = [];
    const shirtCols = [
      [0.96, 0.38, 0.48], [0.20, 0.82, 0.78], [0.98, 0.78, 0.24],
      [0.92, 0.94, 0.98], [0.34, 0.64, 0.96], [0.32, 0.80, 0.46],
      [0.96, 0.54, 0.24], [0.76, 0.46, 0.84],
    ];
    const pantCols = [[0.14, 0.18, 0.28], [0.28, 0.24, 0.20], [0.84, 0.78, 0.68], [0.18, 0.22, 0.24]];
    const skinCols = [[0.92, 0.76, 0.62], [0.78, 0.58, 0.42], [0.54, 0.36, 0.24], [0.96, 0.82, 0.72]];
    const hairCols = [[0.12, 0.10, 0.10], [0.36, 0.22, 0.12], [0.84, 0.68, 0.32], [0.52, 0.24, 0.16]];

    // Place 38 lively pedestrians along city sidewalks & beach promenade!
    for (let i = 0; i < 38; i++) {
      const alongX = i % 2 === 0;
      const road = ROAD_COORDS[i % ROAD_COORDS.length];
      const side = (i % 4 < 2 ? 1 : -1) * (ROAD_W * 0.5 + 3.2);
      const pos = -320 + ((i * 67) % 640);
      const x = alongX ? pos : road + side;
      const z = alongX ? road + side : pos;
      list.push({
        x,
        y: 0.48,
        z,
        yaw: alongX ? (i % 3 === 0 ? Math.PI / 2 : -Math.PI / 2) : (i % 3 === 0 ? 0 : Math.PI),
        speed: 4.2 + (i % 4) * 0.6,
        walkPhase: i * 1.1,
        fleeTimer: 0,
        turnCd: 1.5 + (i % 5) * 0.8,
        shirt: shirtCols[i % shirtCols.length],
        pants: pantCols[i % pantCols.length],
        skin: skinCols[i % skinCols.length],
        hair: hairCols[i % hairCols.length],
      });
    }
    // Add 4 pedestrians right near Mission 1 spawn so the city feels immediately alive!
    const nearSpots = [[-22, 16], [17, 30], [17, -10], [-18, 42]];
    nearSpots.forEach(([nx, nz], k) => {
      list[k].x = nx;
      list[k].z = nz;
      list[k].yaw = k % 2 === 0 ? 0 : Math.PI;
    });
    return list;
  }

  function spawnTrafficAndPolice(wantedLevel) {
    const list = [];
    const m = MISSIONS[missionIdx];

    // Player's flagship Sunset Turbo Coupe (framed cleanly right ahead when starting on foot!)
    const startCar = makeCar({
      x: m.startOnFoot ? m.spawn.x + 6 : m.spawn.x,
      z: m.startOnFoot ? m.spawn.z + 11 : m.spawn.z,
      yaw: m.startOnFoot ? 0.35 : 0,
      color: [0.98, 0.54, 0.14],
      kind: 'sport',
      maxSpeed: 68,
      accel: 62,
      hp: 130,
    });
    list.push(startCar);

    // 12 Active Cruising Civilian Traffic Vehicles (taxis, sports cars, muscle cars, vans!)
    const trafficSpecs = [
      { x: 6, z: -160, yaw: 0, axis: 'z', sign: 1, col: [0.98, 0.82, 0.14], kind: 'taxi' },
      { x: -6, z: 160, yaw: Math.PI, axis: 'z', sign: -1, col: [0.16, 0.84, 0.76], kind: 'sport' },
      { x: 126, z: -80, yaw: 0, axis: 'z', sign: 1, col: [0.94, 0.32, 0.46], kind: 'muscle' },
      { x: -126, z: 90, yaw: Math.PI, axis: 'z', sign: -1, col: [0.28, 0.66, 0.96], kind: 'sport' },
      { x: 246, z: -220, yaw: 0, axis: 'z', sign: 1, col: [0.96, 0.96, 0.98], kind: 'van', w: 3.9, h: 2.7, l: 7.4 },
      { x: 354, z: 120, yaw: Math.PI, axis: 'z', sign: -1, col: [0.98, 0.82, 0.14], kind: 'taxi' },
      { x: -180, z: 6, yaw: Math.PI / 2, axis: 'x', sign: 1, col: [0.28, 0.84, 0.52], kind: 'sport' },
      { x: 180, z: -6, yaw: -Math.PI / 2, axis: 'x', sign: -1, col: [0.92, 0.44, 0.24], kind: 'muscle' },
      { x: -80, z: -114, yaw: Math.PI / 2, axis: 'x', sign: 1, col: [0.84, 0.88, 0.92], kind: 'van', w: 3.9, h: 2.7, l: 7.4 },
      { x: 90, z: 126, yaw: -Math.PI / 2, axis: 'x', sign: -1, col: [0.98, 0.82, 0.14], kind: 'taxi' },
      { x: -246, z: -60, yaw: Math.PI, axis: 'z', sign: -1, col: [0.64, 0.48, 0.88], kind: 'sport' },
      { x: 60, z: 246, yaw: Math.PI / 2, axis: 'x', sign: 1, col: [0.24, 0.78, 0.90], kind: 'muscle' },
    ];
    for (const ts of trafficSpecs) {
      list.push(makeCar({
        x: ts.x, z: ts.z, yaw: ts.yaw,
        color: ts.col, kind: ts.kind,
        w: ts.w || 3.5, h: ts.h || 2.0, l: ts.l || 6.8,
        isTraffic: true, aiAxis: ts.axis, aiSign: ts.sign,
        maxSpeed: ts.kind === 'sport' ? 66 : ts.kind === 'van' ? 50 : 60,
        speed: 22,
      }));
    }

    // Police Interceptors patrolling & chasing
    const copSpots = [
      { x: 120, z: -120 }, { x: -120, z: -120 },
      { x: 120, z: 120 }, { x: -120, z: 120 },
      { x: 240, z: -120 }, { x: -240, z: 120 },
    ];
    const copCount = Math.max(3, wantedLevel + 2);
    for (let i = 0; i < copCount; i++) {
      const sp = copSpots[i % copSpots.length];
      list.push(makeCar({
        x: sp.x + i * 8, z: sp.z, yaw: 0,
        color: [0.11, 0.13, 0.18],
        kind: 'police', isPolice: true,
        maxSpeed: 56, accel: 48, hp: 100,
      }));
    }

    return { list, startCar };
  }

  function resetMission(idx = missionIdx, keepOverlayClosed = true) {
    missionIdx = Math.max(0, Math.min(MISSIONS.length - 1, idx));
    const m = MISSIONS[missionIdx];

    const { list, startCar } = spawnTrafficAndPolice(m.wantedStart);
    cars = list;
    pedestrians = spawnPedestrians();

    player = {
      x: m.spawn.x, y: 0, z: m.spawn.z, vy: 0, yaw: 0,
      hp: 100, maxHp: 100, boost: 100,
      car: m.startOnFoot ? null : startCar,
      walkPhase: 0, grounded: true,
    };

    chopper = { x: m.spawn.x + 18, y: 19, z: m.spawn.z + 28, yaw: 0, rotor: 0 };

    bossTruck = null;
    if (m.type === 'boss') {
      bossTruck = makeCar({
        x: 120, z: 0, yaw: 0,
        w: 5.6, h: 4.0, l: 12.6,
        color: [0.22, 0.11, 0.16],
        kind: 'boss', isBoss: true,
        maxSpeed: 38, accel: 34, hp: 5,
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

    crates = [
      [-285, 255], [-295, 255], [-305, 255],
      [16, 26], [16, 33], [-16, -42],
      [345, 95], [345, 104], [108, 128], [-115, -130],
    ].map(([cx, cz]) => ({ x: cx, z: cz, alive: true }));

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
      showBanner(wanted >= 3 ? `ALERTE ${'★'.repeat(wanted)} — HÉLICOPTÈRE DÉPLOYÉ !` : `INDICE DE RECHERCHE : ${'★'.repeat(wanted)}`, 2.0);
      syncHud();
    }
  }

  function toggleEnterExitCar() {
    if (missionWon) return;
    if (player.car) {
      const c = player.car;
      const sideX = Math.cos(c.yaw) * (c.w * 0.85 + 1.5);
      const sideZ = -Math.sin(c.yaw) * (c.w * 0.85 + 1.5);
      player.x = c.x - sideX;
      player.z = c.z - sideZ;
      player.y = 0;
      player.vy = 0;
      player.yaw = c.yaw;
      player.car = null;
      sound.click();
      syncHud();
    } else {
      let best = null;
      let bestD = 10.5;
      for (const c of cars) {
        if (c.isBoss) continue;
        const d = Math.hypot(c.x - player.x, c.z - player.z);
        if (d < bestD) { bestD = d; best = c; }
      }
      if (best) {
        if (best.isPolice) { best.isPolice = false; addWanted(120); }
        if (best.isTraffic) { best.isTraffic = false; addWanted(65); }
        player.car = best;
        sound.tone(180, { type: 'sawtooth', duration: 0.16, gain: 0.16, freqEnd: 340 });
        showBanner('VÉHICULE RÉQUISITIONNÉ !', 1.4);
        syncHud();
      }
    }
  }

  function triggerEmpPulse() {
    if (missionWon || empCd > 0) return;
    empCd = 1.6;
    const ox = player.car ? player.car.x : player.x;
    const oy = (player.car ? player.car.y : player.y) + 1.5;
    const oz = player.car ? player.car.z : player.z;

    shockwaves.push({ x: ox, y: oy, z: oz, r: 2, maxR: 30, life: 0.4, maxLife: 0.4 });
    sound.syncBurst();
    screenShake = 0.2;
    spawnParticles(ox, oy, oz, [0.22, 0.84, 0.98], 20, 18);

    // Scare nearby pedestrians
    for (const p of pedestrians) {
      if (Math.hypot(p.x - ox, p.z - oz) < 42) {
        p.fleeTimer = 3.5;
        p.yaw = Math.atan2(p.x - ox, p.z - oz);
      }
    }

    for (const cr of crates) {
      if (cr.alive && Math.hypot(cr.x - ox, cr.z - oz) < 30) {
        cr.alive = false;
        cash += 150;
        spawnParticles(cr.x, 1.5, cr.z, [0.95, 0.72, 0.25], 12, 12);
      }
    }
    for (const c of cars) {
      if (c === player.car) continue;
      const d = Math.hypot(c.x - ox, c.z - oz);
      if (d < 30) {
        const ang = Math.atan2(c.x - ox, c.z - oz);
        if (c.isBoss && c.hp > 0) {
          damageBoss(1, 'IMPACT EMP !');
        } else {
          c.vx += Math.sin(ang) * 34;
          c.vz += Math.cos(ang) * 34;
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
      completeMission('Le Béhémoth Blindé est neutralisé ! Vous régnez sur toute la métropole Vice Horizon !');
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
    entity.x = Math.max(WORLD_MIN, Math.min(BEACH_X + 56, entity.x));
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

    // Drift sunset clouds across sky
    for (const cl of clouds) {
      cl.x += cl.speed * dt;
      if (cl.x > 460) cl.x = -460;
    }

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
      c.braking = down || space;

      if (boosting) {
        player.boost = Math.max(0, player.boost - 34 * dt);
        if (Math.random() < 0.75) {
          const bx = c.x - Math.sin(c.yaw) * (c.l * 0.52);
          const bz = c.z - Math.cos(c.yaw) * (c.l * 0.52);
          spawnParticles(bx, c.y + 0.85, bz, [0.22, 0.80, 1.0], 1, 5);
        }
      } else {
        player.boost = Math.min(100, player.boost + 14 * dt);
      }

      const maxSpd = c.maxSpeed * (boosting ? 1.44 : 1);
      const acc = c.accel * (boosting ? 1.75 : 1);

      if (throttle !== 0) c.speed += throttle * acc * dt;
      else c.speed *= Math.pow(0.24, dt);

      if (space) {
        c.speed *= Math.pow(0.45, dt);
        if (Math.abs(c.speed) > 16 && Math.random() < 0.65) {
          spawnParticles(c.x, c.y + 0.3, c.z, [0.84, 0.86, 0.90], 1, 4);
        }
      }
      c.speed = Math.max(-maxSpd * 0.45, Math.min(maxSpd, c.speed));
      c.wheelSpin += c.speed * dt * 1.4;

      const turnFactor = Math.min(1, Math.abs(c.speed) / 14) * (c.speed >= 0 ? 1 : -1);
      c.yaw += steer * c.turnRate * (space ? 1.45 : 1) * turnFactor * dt;

      const fx = Math.sin(c.yaw) * c.speed;
      const fz = Math.cos(c.yaw) * c.speed;
      const grip = space ? 2.6 : 7.8;
      c.vx += (fx - c.vx) * Math.min(1, grip * dt);
      c.vz += (fz - c.vz) * Math.min(1, grip * dt);

      const prevGround = getGroundHeight(c.x, c.z);
      c.x += c.vx * dt;
      c.z += c.vz * dt;
      const newGround = getGroundHeight(c.x, c.z);

      if (c.y <= prevGround + 0.25 && newGround < prevGround - 0.3 && Math.hypot(c.vx, c.vz) > 22) {
        c.vy = Math.min(25, Math.hypot(c.vx, c.vz) * 0.4);
        sound.tone(280, { type: 'triangle', duration: 0.22, gain: 0.16, freqEnd: 620 });
        showBanner('SAUT ACROBATIQUE ! +$250', 1.4);
        cash += 250;
        syncHud();
      }

      c.vy -= 38 * dt;
      c.y += c.vy * dt;
      if (c.y < newGround) { c.y = newGround; c.vy = 0; }

      if (resolveBuildingCollision(c, 2.4) && Math.hypot(c.vx, c.vz) > 20) {
        sound.noise({ duration: 0.1, gain: 0.15, filterFreq: 420 });
        screenShake = 0.12;
      }

      player.x = c.x;
      player.y = c.y;
      player.z = c.z;
      player.yaw = c.yaw;
    } else {
      const turn = (left ? 1 : 0) - (right ? 1 : 0);
      const move = (up ? 1 : 0) - (down ? 1 : 0);
      player.yaw += turn * 3.0 * dt;
      const spd = shift ? 25 : 14.5;
      if (move !== 0) {
        player.x += Math.sin(player.yaw) * move * spd * dt;
        player.z += Math.cos(player.yaw) * move * spd * dt;
        player.walkPhase += dt * (shift ? 15 : 9.5);
      }
      const gH = getGroundHeight(player.x, player.z);
      if (space && player.grounded) {
        player.vy = 14;
        player.grounded = false;
        sound.tone(320, { type: 'sine', duration: 0.12, gain: 0.12, freqEnd: 520 });
      }
      player.vy -= 34 * dt;
      player.y += player.vy * dt;
      if (player.y <= gH) { player.y = gH; player.vy = 0; player.grounded = true; }
      resolveBuildingCollision(player, 1.0);
    }

    const px = player.car ? player.car.x : player.x;
    const pz = player.car ? player.car.z : player.z;
    const playerSpeed = player.car ? Math.hypot(player.car.vx, player.car.vz) : 0;

    // === LIVING 3D PEDESTRIANS ===
    for (const p of pedestrians) {
      const dx = p.x - px;
      const dz = p.z - pz;
      const distP = Math.hypot(dx, dz) || 1;

      // Pedestrians react & sprint away from speeding vehicles!
      if (player.car && playerSpeed > 14 && distP < 18) {
        p.fleeTimer = 2.6;
        p.yaw = Math.atan2(dx, dz);
      }

      if (p.fleeTimer > 0) {
        p.fleeTimer -= dt;
        const fleeSpd = 12.5;
        p.x += Math.sin(p.yaw) * fleeSpd * dt;
        p.z += Math.cos(p.yaw) * fleeSpd * dt;
        p.walkPhase += dt * 15;
      } else {
        p.turnCd -= dt;
        if (p.turnCd <= 0) {
          p.turnCd = 4 + Math.random() * 6;
          // Turn 90 degrees cleanly at corners
          p.yaw += (Math.random() > 0.5 ? 1 : -1) * (Math.PI / 2);
        }
        p.x += Math.sin(p.yaw) * p.speed * dt;
        p.z += Math.cos(p.yaw) * p.speed * dt;
        p.walkPhase += dt * 7.5;
      }

      if (resolveBuildingCollision(p, 0.8)) {
        p.yaw += Math.PI * 0.5;
      }

      // Playful dodge/nudge if car bumps pedestrian
      if (player.car && distP < 3.4) {
        p.x += (dx / distP) * 4.5;
        p.z += (dz / distP) * 4.5;
        p.fleeTimer = 3.5;
        p.yaw = Math.atan2(dx, dz);
        addWanted(45);
        sound.tone(420, { type: 'triangle', duration: 0.12, gain: 0.12, freqEnd: 260 });
      }
    }

    // === 3D POLICE HELICOPTER (Active at 3★+) ===
    if (wanted >= 3) {
      chopper.rotor += dt * 26;
      const orbitA = timeSec * 0.75;
      const aheadX = px + Math.sin(player.yaw) * 24;
      const aheadZ = pz + Math.cos(player.yaw) * 24;
      const targetHx = aheadX + Math.cos(orbitA) * 16;
      const targetHz = aheadZ + Math.sin(orbitA) * 16;
      chopper.x += (targetHx - chopper.x) * Math.min(1, 2.8 * dt);
      chopper.z += (targetHz - chopper.z) * Math.min(1, 2.8 * dt);
      chopper.yaw = Math.atan2(px - chopper.x, pz - chopper.z);
    }

    // === AI TRAFFIC, POLICE & BOSS TRUCK ===
    for (const c of cars) {
      if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt);
      if (c.ramCd > 0) c.ramCd = Math.max(0, c.ramCd - dt);
      if (c === player.car) continue;

      if (c.isBoss && c.hp > 0) {
        const loopR = 140;
        const ang = timeSec * (0.28 + (5 - c.hp) * 0.055);
        const tx = Math.cos(ang) * loopR;
        const tz = Math.sin(ang) * loopR;
        const desiredYaw = Math.atan2(tx - c.x, tz - c.z);
        let diff = desiredYaw - c.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.yaw += Math.max(-2.2 * dt, Math.min(2.2 * dt, diff));
        const spd = 29 + (5 - c.hp) * 4;
        c.vx = Math.sin(c.yaw) * spd;
        c.vz = Math.cos(c.yaw) * spd;
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        c.wheelSpin += spd * dt;
        resolveBuildingCollision(c, 3.6);
      } else if (c.isPolice && wanted > 0) {
        const desiredYaw = Math.atan2(px - c.x, pz - c.z);
        let diff = desiredYaw - c.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.yaw += Math.max(-2.9 * dt, Math.min(2.9 * dt, diff));
        const chaseSpd = Math.min(c.maxSpeed, 35 + wanted * 4.5);
        c.vx += (Math.sin(c.yaw) * chaseSpd - c.vx) * Math.min(1, 3.5 * dt);
        c.vz += (Math.cos(c.yaw) * chaseSpd - c.vz) * Math.min(1, 3.5 * dt);
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        c.wheelSpin += chaseSpd * dt;
        resolveBuildingCollision(c, 2.3);
      } else if (c.isTraffic) {
        // Active cruising traffic gliding cleanly along city avenues!
        const cruise = 22;
        const fx = Math.sin(c.yaw) * cruise;
        const fz = Math.cos(c.yaw) * cruise;
        c.vx += (fx - c.vx) * Math.min(1, 3.0 * dt);
        c.vz += (fz - c.vz) * Math.min(1, 3.0 * dt);
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        c.wheelSpin += cruise * dt;
        if (Math.abs(c.x) > 375 || Math.abs(c.z) > 375) {
          c.yaw += Math.PI;
          c.x = Math.max(-372, Math.min(372, c.x));
          c.z = Math.max(-372, Math.min(372, c.z));
        }
        if (resolveBuildingCollision(c, 2.3)) {
          c.yaw += Math.PI * 0.5;
        }
      } else {
        c.vx *= Math.pow(0.08, dt);
        c.vz *= Math.pow(0.08, dt);
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        resolveBuildingCollision(c, 2.2);
      }

      // Vehicle collision with player's car
      if (player.car) {
        const pc = player.car;
        const dx = c.x - pc.x;
        const dz = c.z - pc.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const minDist = c.isBoss ? 5.8 : 4.0;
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
            addWanted(c.isPolice ? 35 : 22);
          }
        }
      }
    }

    // Crates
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

    // Paint Garages (clear wanted + repaint + repair!)
    for (const g of city.garages) {
      if (Math.hypot(px - g.x, pz - g.z) < g.r) {
        if (wanted > 0) {
          wanted = 0;
          wantedHeat = 0;
          if (player.car) {
            player.car.hp = player.car.maxHp;
            player.car.color = [0.16, 0.86, 0.76];
          }
          sound.win();
          showBanner('PEINTURE NEUVE ! INDICE DE RECHERCHE EFFACÉ !', 2.4);
          syncHud();
          if (MISSIONS[missionIdx].type === 'escape' && !missionWon) {
            completeMission('Police et hélicoptère semés grâce à l’Atelier Peinture !');
          }
        }
      }
    }

    // Mission objectives
    const m = MISSIONS[missionIdx];
    if (!missionWon) {
      if (m.type === 'deliver') {
        const t = missionTargets[0];
        if (player.car && Math.hypot(px - t.x, pz - t.z) < t.r) {
          t.done = true;
          completeMission('Coupé sport livré sur le quai de la Marina !');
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
            completeMission('Grand Tour de Vice bouclé à toute vitesse !');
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
          completeMission('Les 4 mallettes des quartiers sont sécurisées !');
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.vy -= 26 * dt;
      if (p.y < 0.2) { p.y = 0.2; p.vy *= -0.3; }
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      shockwaves[i].life -= dt;
      if (shockwaves[i].life <= 0) shockwaves.splice(i, 1);
    }

    // === 3D CAMERA ===
    const targetX = player.car ? player.car.x : player.x;
    const targetY = player.car ? player.car.y : player.y;
    const targetZ = player.car ? player.car.z : player.z;
    const yaw = player.car ? player.car.yaw : player.yaw;
    const spdRatio = player.car ? Math.min(1, Math.abs(player.car.speed) / 62) : 0;

    let desiredCamX, desiredCamY, desiredCamZ, lookX, lookY, lookZ;
    if (camMode === 0) {
      const dist = (player.car ? 16.5 : 10.2) + spdRatio * 4.8;
      const height = (player.car ? 7.0 : 4.8) + spdRatio * 1.4;
      desiredCamX = targetX - Math.sin(yaw) * dist;
      desiredCamY = targetY + height;
      desiredCamZ = targetZ - Math.cos(yaw) * dist;
      lookX = targetX + Math.sin(yaw) * 12;
      lookY = targetY + 2.4;
      lookZ = targetZ + Math.cos(yaw) * 12;
    } else if (camMode === 1) {
      desiredCamX = targetX - Math.sin(yaw) * 26;
      desiredCamY = targetY + 38;
      desiredCamZ = targetZ - Math.cos(yaw) * 26;
      lookX = targetX + Math.sin(yaw) * 6;
      lookY = targetY + 1;
      lookZ = targetZ + Math.cos(yaw) * 6;
    } else {
      desiredCamX = targetX + Math.sin(yaw) * 1.4;
      desiredCamY = targetY + (player.car ? 2.75 : 2.35);
      desiredCamZ = targetZ + Math.cos(yaw) * 1.4;
      lookX = targetX + Math.sin(yaw) * 36;
      lookY = targetY + 1.9;
      lookZ = targetZ + Math.cos(yaw) * 36;
    }

    const camLerp = camMode === 2 ? 1 : Math.min(1, 7.8 * dt);
    camPos.x += (desiredCamX - camPos.x) * camLerp;
    camPos.y += (desiredCamY - camPos.y) * camLerp;
    camPos.z += (desiredCamZ - camPos.z) * camLerp;
    camLook.x += (lookX - camLook.x) * Math.min(1, 10 * dt);
    camLook.y += (lookY - camLook.y) * Math.min(1, 10 * dt);
    camLook.z += (lookZ - camLook.z) * Math.min(1, 10 * dt);
  }

  // ===================== DETAILED 3D DYNAMIC MODELS =====================

  function addCarToMesh(c) {
    const col = c.hitFlash > 0 ? [1, 0.95, 0.82] : c.color;
    const baseY = c.y;
    const s = Math.sin(c.yaw), cs = Math.cos(c.yaw);
    const at = (lx, ly, lz) => [c.x + lx * cs + lz * s, baseY + ly, c.z - lx * s + lz * cs];

    // Ground contact shadow underneath every car!
    dynMesh.addRotPlane(c.x, 0.06, c.z, c.w + 0.9, c.l + 0.9, c.yaw, [0.04, 0.05, 0.07], 0, 0);

    if (c.isBoss) {
      dynMesh.addRotBox(c.x, baseY + 1.85, c.z, c.w, 2.3, c.l, c.yaw, col, 0, 0.35);
      const cab = at(0, 3.7, 3.0);
      dynMesh.addRotBox(cab[0], cab[1], cab[2], c.w * 0.88, 2.2, 4.6, c.yaw, [0.3, 0.14, 0.18], 0, 0.4);
      const wind = at(0, 4.0, 5.25);
      dynMesh.addRotBox(wind[0], wind[1], wind[2], c.w * 0.78, 1.1, 0.3, c.yaw, [0.14, 0.26, 0.34], 0.1, 0.9);
      const core = at(0, 5.0, -1.8);
      dynMesh.addRotBox(core[0], core[1], core[2], 2.9, 1.0, 5.4, c.yaw, [0.98, 0.26, 0.36], 0.9, 0.5);
      for (const wz of [-4.4, 0, 4.4]) {
        for (const wx of [-c.w * 0.5, c.w * 0.5]) {
          const wp = at(wx, 0.95, wz);
          dynMesh.addRotBox(wp[0], wp[1], wp[2], 0.95, 1.85, 1.85, c.yaw, [0.08, 0.09, 0.11]);
          const rim = at(wx * 1.04, 0.95, wz);
          dynMesh.addRotBox(rim[0], rim[1], rim[2], 0.2, 0.85, 0.85, c.yaw, [0.76, 0.78, 0.82], 0, 0.8);
        }
      }
      return;
    }

    // Lower glossy body + sculpted hood + rear bumper
    dynMesh.addRotBox(c.x, baseY + 0.92, c.z, c.w, 1.0, c.l, c.yaw, col, 0, 0.65);
    const hood = at(0, 1.32, c.l * 0.24);
    dynMesh.addRotBox(hood[0], hood[1], hood[2], c.w * 0.86, 0.35, c.l * 0.34, c.yaw, col, 0, 0.75);

    // Front & rear metallic bumpers
    const fBump = at(0, 0.56, c.l * 0.51);
    const rBump = at(0, 0.56, -c.l * 0.51);
    dynMesh.addRotBox(fBump[0], fBump[1], fBump[2], c.w * 0.94, 0.35, 0.35, c.yaw, [0.22, 0.24, 0.28], 0, 0.5);
    dynMesh.addRotBox(rBump[0], rBump[1], rBump[2], c.w * 0.94, 0.35, 0.35, c.yaw, [0.22, 0.24, 0.28], 0, 0.5);

    // Cabin + glossy tinted glass windows
    const cab = at(0, 1.82, -0.35);
    const cabCol = c.isPolice ? [0.94, 0.96, 0.98] : c.kind === 'van' ? col : [0.12, 0.18, 0.24];
    dynMesh.addRotBox(cab[0], cab[1], cab[2], c.w * 0.82, 0.92, c.l * 0.48, c.yaw, cabCol, 0, 0.85);
    const roof = at(0, 2.3, -0.35);
    dynMesh.addRotBox(roof[0], roof[1], roof[2], c.w * 0.78, 0.16, c.l * 0.42, c.yaw, c.isPolice ? [0.95, 0.96, 0.98] : col, 0, 0.7);

    // Sports rear spoiler wing!
    if (c.kind === 'sport') {
      const wing = at(0, 1.66, -c.l * 0.44);
      dynMesh.addRotBox(wing[0], wing[1], wing[2], c.w * 0.92, 0.16, 0.65, c.yaw, [0.12, 0.14, 0.18], 0, 0.5);
    }

    // Taxi glowing yellow roof sign!
    if (c.kind === 'taxi') {
      const sign = at(0, 2.55, -0.2);
      dynMesh.addRotBox(sign[0], sign[1], sign[2], 1.3, 0.42, 0.55, c.yaw, [1.0, 0.9, 0.3], 0.9);
    }

    // 4 Wheels with bright alloy rims!
    for (const wz of [-c.l * 0.33, c.l * 0.33]) {
      for (const wx of [-c.w * 0.48, c.w * 0.48]) {
        const wp = at(wx, 0.52, wz);
        dynMesh.addRotBox(wp[0], wp[1], wp[2], 0.58, 1.02, 1.08, c.yaw, [0.08, 0.09, 0.11]);
        const rim = at(wx * 1.14, 0.52, wz);
        dynMesh.addRotBox(rim[0], rim[1], rim[2], 0.16, 0.56, 0.56, c.yaw, [0.84, 0.88, 0.92], 0.22, 0.9);
      }
    }

    // Headlights + bright brake lights
    for (const hx of [-c.w * 0.34, c.w * 0.34]) {
      const hl = at(hx, 0.94, c.l * 0.52);
      dynMesh.addRotBox(hl[0], hl[1], hl[2], 0.72, 0.36, 0.18, c.yaw, [1.0, 0.96, 0.78], 1.0);
      const tl = at(hx, 0.94, -c.l * 0.52);
      dynMesh.addRotBox(tl[0], tl[1], tl[2], 0.76, 0.34, 0.18, c.yaw, c.braking ? [1.0, 0.14, 0.18] : [0.85, 0.18, 0.22], c.braking ? 1.0 : 0.75);
    }

    // Projected headlight beam glow on asphalt for player's car!
    if (c === player.car) {
      const beam = at(0, 0.08, c.l * 0.5 + 5.5);
      dynMesh.addRotPlane(beam[0], beam[1], beam[2], c.w * 1.45, 9.5, c.yaw, [0.32, 0.30, 0.24], 0.4);
    }

    // Flashing Police Lightbar
    if (c.isPolice) {
      const blink = Math.floor(timeSec * 9) % 2 === 0;
      const lbL = at(-0.68, 2.52, -0.2);
      const lbR = at(0.68, 2.52, -0.2);
      dynMesh.addRotBox(lbL[0], lbL[1], lbL[2], 1.05, 0.34, 0.52, c.yaw, blink ? [1.0, 0.16, 0.22] : [0.22, 0.08, 0.12], blink ? 1.0 : 0.2);
      dynMesh.addRotBox(lbR[0], lbR[1], lbR[2], 1.05, 0.34, 0.52, c.yaw, !blink ? [0.16, 0.58, 1.0] : [0.08, 0.12, 0.24], !blink ? 1.0 : 0.2);
    }
  }

  // Articulated 3D Person renderer (used for BOTH player on foot AND 38 pedestrians!)
  function addPersonToMesh(x, y, z, yaw, walkPhase, shirt, pants, skin, hair) {
    const swing = Math.sin(walkPhase) * 0.42;
    const s = Math.sin(yaw), cs = Math.cos(yaw);
    const at = (lx, ly, lz) => [x + lx * cs + lz * s, y + ly, z - lx * s + lz * cs];

    // Contact shadow
    dynMesh.addPlane(x, y + 0.04, z, 1.5, 1.5, [0.05, 0.06, 0.08]);

    // Animated legs
    const legL = at(-0.26, 0.55, swing);
    const legR = at(0.26, 0.55, -swing);
    dynMesh.addRotBox(legL[0], legL[1], legL[2], 0.38, 1.1, 0.38, yaw, pants);
    dynMesh.addRotBox(legR[0], legR[1], legR[2], 0.38, 1.1, 0.38, yaw, pants);

    // Torso
    dynMesh.addRotBox(x, y + 1.56, z, 1.02, 1.05, 0.56, yaw, shirt);

    // Animated swinging arms
    const armL = at(-0.68, 1.52, -swing * 0.85);
    const armR = at(0.68, 1.52, swing * 0.85);
    dynMesh.addRotBox(armL[0], armL[1], armL[2], 0.3, 0.92, 0.32, yaw, skin);
    dynMesh.addRotBox(armR[0], armR[1], armR[2], 0.3, 0.92, 0.32, yaw, skin);

    // Head + Hair cap
    dynMesh.addRotBox(x, y + 2.42, z, 0.66, 0.66, 0.66, yaw, skin);
    dynMesh.addRotBox(x, y + 2.74, z, 0.7, 0.24, 0.7, yaw, hair);
  }

  function addChopperToMesh() {
    if (wanted < 3) return;
    const h = chopper;
    const s = Math.sin(h.yaw), cs = Math.cos(h.yaw);
    const at = (lx, ly, lz) => [h.x + lx * cs + lz * s, h.y + ly, h.z - lx * s + lz * cs];
    // Fuselage + cockpit glass + tail boom
    dynMesh.addRotBox(h.x, h.y, h.z, 3.4, 2.8, 7.2, h.yaw, [0.12, 0.16, 0.24], 0, 0.5);
    const glass = at(0, 0.2, 3.2);
    dynMesh.addRotBox(glass[0], glass[1], glass[2], 3.0, 1.8, 2.2, h.yaw, [0.22, 0.62, 0.82], 0.2, 0.9);
    const tail = at(0, 0.4, -6.2);
    dynMesh.addRotBox(tail[0], tail[1], tail[2], 0.9, 1.1, 7.0, h.yaw, [0.92, 0.94, 0.96]);
    // Spinning main rotor blades
    dynMesh.addRotBox(h.x, h.y + 2.1, h.z, 16.5, 0.18, 0.75, h.rotor, [0.16, 0.18, 0.22]);
    dynMesh.addRotBox(h.x, h.y + 2.1, h.z, 0.75, 0.18, 16.5, h.rotor, [0.16, 0.18, 0.22]);
    // Sweeping spotlight glow on the ground directly below!
    dynMesh.addPlane(h.x, 0.1, h.z, 11, 11, [0.96, 0.94, 0.78], 0.55);
  }

  function renderWebGL() {
    if (!webglAvailable) return;
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(0.24, 0.16, 0.26, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let sx = 0, sy = 0;
    if (screenShake > 0) {
      sx = (Math.random() - 0.5) * screenShake * 2.2;
      sy = (Math.random() - 0.5) * screenShake * 2.2;
    }

    const aspect = glCanvas.width / Math.max(1, glCanvas.height);
    const proj = mat4Perspective((62 * Math.PI) / 180, aspect, 0.5, 1100);
    const view = mat4LookAt(
      camPos.x + sx, camPos.y + sy, camPos.z,
      camLook.x, camLook.y, camLook.z,
      0, 1, 0,
    );
    const mvp = mat4Mul(proj, view);

    gl.useProgram(program);
    gl.uniformMatrix4fv(uMVP, false, mvp);
    gl.uniform3f(uCamPos, camPos.x, camPos.y, camPos.z);

    const stride = 11 * 4;
    const bindLayout = () => {
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(locNorm);
      gl.vertexAttribPointer(locNorm, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(locCol);
      gl.vertexAttribPointer(locCol, 3, gl.FLOAT, false, stride, 6 * 4);
      gl.enableVertexAttribArray(locEm);
      gl.vertexAttribPointer(locEm, 1, gl.FLOAT, false, stride, 9 * 4);
      gl.enableVertexAttribArray(locSpec);
      gl.vertexAttribPointer(locSpec, 1, gl.FLOAT, false, stride, 10 * 4);
    };

    // 1. Static 3D Metropolis (1 draw call!)
    gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf);
    bindLayout();
    gl.drawArrays(gl.TRIANGLES, 0, city.staticVerts.length / 11);

    // 2. Dynamic Entities (Cars, 38 Pedestrians, Player, Clouds, Chopper, Beacons, Particles)
    dynMesh.clear();

    // Sunset Clouds overhead
    for (const cl of clouds) {
      dynMesh.addBox(cl.x, cl.y, cl.z, cl.sx, 3.8, cl.sz, [0.94, 0.68, 0.62], 0.72);
    }

    // Cars (culled softly beyond 360u for speed)
    for (const c of cars) {
      if (c.isBoss && c.hp <= 0) continue;
      if (Math.hypot(c.x - camPos.x, c.z - camPos.z) > 420) continue;
      addCarToMesh(c);
    }

    // 38 Animated 3D Pedestrians (render within 240u of camera)
    for (const p of pedestrians) {
      if (Math.hypot(p.x - camPos.x, p.z - camPos.z) > 250) continue;
      addPersonToMesh(p.x, p.y, p.z, p.yaw, p.walkPhase, p.shirt, p.pants, p.skin, p.hair);
    }

    // Player on foot
    if (!player.car) {
      addPersonToMesh(
        player.x, player.y, player.z, player.yaw, player.walkPhase,
        [0.16, 0.86, 0.80], [0.14, 0.20, 0.34], [0.94, 0.78, 0.64], [0.16, 0.12, 0.10],
      );
    }

    // Police Chopper
    addChopperToMesh();

    // Crates
    for (const cr of crates) {
      if (!cr.alive) continue;
      dynMesh.addBox(cr.x, 1.15, cr.z, 2.3, 2.3, 2.3, [0.88, 0.62, 0.24]);
    }

    // Mission Beacons
    const m = MISSIONS[missionIdx];
    const activeTargets = m.type === 'checkpoints'
      ? (missionTargets[checkpointIdx] ? [missionTargets[checkpointIdx]] : [])
      : missionTargets.filter((t) => !t.done);
    for (const t of activeTargets) {
      dynMesh.addRotBox(t.x, 24, t.z, 2.0, 48, 2.0, timeSec * 1.4, [1.0, 0.84, 0.22], 0.95);
      dynMesh.addRotBox(t.x, 2.6 + Math.sin(timeSec * 4) * 0.6, t.z, 3.4, 2.2, 1.8, timeSec * 2.2, [1.0, 0.92, 0.42], 1.0);
    }

    // EMP Shockwaves
    for (const sw of shockwaves) {
      const k = 1 - sw.life / sw.maxLife;
      const rad = sw.r + (sw.maxR - sw.r) * k;
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        dynMesh.addRotBox(
          sw.x + Math.cos(a) * rad, sw.y, sw.z + Math.sin(a) * rad,
          1.2, 1.2, (rad * 2 * Math.PI) / segs * 0.7, -a,
          [0.24, 0.88, 1.0], 1.0,
        );
      }
    }

    // Particles
    for (const p of particles) {
      const s = p.size * (p.life / p.maxLife);
      dynMesh.addBox(p.x, p.y, p.z, s, s, s, p.col, 0.75);
    }

    if (dynMesh.data.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dynMesh.data), gl.DYNAMIC_DRAW);
      bindLayout();
      gl.drawArrays(gl.TRIANGLES, 0, dynMesh.data.length / 11);
    }
  }

  // ===================== 2D GTA HUD OVERLAY =====================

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

    // --- 1. ROTATING GTA RADAR MINIMAP (7x7 avenues + coastline + pedestrians + traffic) ---
    const mapX = 96, mapY = HUD_H - 96, mapR = 72;
    const scale = 0.17;

    hudCtx.save();
    hudCtx.beginPath();
    hudCtx.arc(mapX, mapY, mapR, 0, Math.PI * 2);
    hudCtx.fillStyle = 'rgba(10, 14, 22, 0.84)';
    hudCtx.fill();
    hudCtx.clip();

    hudCtx.translate(mapX, mapY);
    hudCtx.rotate(pyaw);

    // Ocean edge on radar
    hudCtx.fillStyle = 'rgba(14, 116, 144, 0.45)';
    hudCtx.fillRect((BEACH_X - px) * scale, -220, 120, 440);

    // 7x7 Roads
    hudCtx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
    hudCtx.lineWidth = 4.5;
    for (const rc of ROAD_COORDS) {
      const rx = (rc - px) * scale;
      const rz = (rc - pz) * scale;
      hudCtx.beginPath(); hudCtx.moveTo(rx, -200); hudCtx.lineTo(rx, 200); hudCtx.stroke();
      hudCtx.beginPath(); hudCtx.moveTo(-200, rz); hudCtx.lineTo(200, rz); hudCtx.stroke();
    }

    // 3 Paint Garages
    for (const g of city.garages) {
      hudCtx.fillStyle = '#34d399';
      hudCtx.fillRect((g.x - px) * scale - 4, (g.z - pz) * scale - 4, 8, 8);
    }

    // Nearby pedestrians (subtle warm dots)
    hudCtx.fillStyle = 'rgba(244, 241, 234, 0.45)';
    for (const p of pedestrians) {
      const bx = (p.x - px) * scale;
      const bz = (p.z - pz) * scale;
      if (Math.hypot(bx, bz) < mapR) {
        hudCtx.fillRect(bx - 1, bz - 1, 2.2, 2.2);
      }
    }

    // Vehicles, Police & Boss
    const blink = Math.floor(timeSec * 8) % 2 === 0;
    for (const c of cars) {
      if (c === player.car) continue;
      const bx = (c.x - px) * scale;
      const bz = (c.z - pz) * scale;
      if (c.isBoss && c.hp > 0) {
        hudCtx.fillStyle = '#fb7185';
        hudCtx.beginPath(); hudCtx.arc(bx, bz, 6, 0, Math.PI * 2); hudCtx.fill();
      } else if (c.isPolice && wanted > 0) {
        hudCtx.fillStyle = blink ? '#ef4444' : '#38bdf8';
        hudCtx.beginPath(); hudCtx.arc(bx, bz, 3.8, 0, Math.PI * 2); hudCtx.fill();
      } else if (c.isTraffic) {
        hudCtx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        hudCtx.fillRect(bx - 1.5, bz - 1.5, 3, 3);
      }
    }

    // Mission Targets
    const m = MISSIONS[missionIdx];
    const activeTargets = m.type === 'checkpoints'
      ? (missionTargets[checkpointIdx] ? [missionTargets[checkpointIdx]] : [])
      : missionTargets.filter((t) => !t.done);
    for (const t of activeTargets) {
      let tx = (t.x - px) * scale;
      let tz = (t.z - pz) * scale;
      const d = Math.hypot(tx, tz);
      if (d > mapR - 9) { tx = (tx / d) * (mapR - 9); tz = (tz / d) * (mapR - 9); }
      hudCtx.fillStyle = '#fbbf24';
      hudCtx.beginPath(); hudCtx.arc(tx, tz, 5, 0, Math.PI * 2); hudCtx.fill();
    }

    hudCtx.restore();

    hudCtx.strokeStyle = 'rgba(244, 241, 234, 0.34)';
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

    // District name label right beneath radar!
    let district = 'CENTRE-VILLE';
    if (px > 340) district = 'PLAGE & MARINA';
    else if (px < -150 && pz < -150) district = 'VILLAS DU NORD';
    else if (px < -150 && pz > 150) district = 'PORT & CASCADES';
    else if (px > -120 && px < 10 && pz > -120 && pz < 120) district = 'PARC CENTRAL';
    hudCtx.fillStyle = 'rgba(10, 14, 22, 0.78)';
    hudCtx.beginPath();
    hudCtx.roundRect(mapX - 66, mapY + mapR - 8, 132, 20, 999);
    hudCtx.fill();
    hudCtx.fillStyle = '#e2e8f0';
    hudCtx.font = '700 10px monospace';
    hudCtx.textAlign = 'center';
    hudCtx.fillText(district, mapX, mapY + mapR + 5);

    // --- 2. WANTED STARS & CASH/CAM (Top-Right high contrast pill) ---
    hudCtx.save();
    hudCtx.fillStyle = 'rgba(10, 14, 22, 0.78)';
    hudCtx.beginPath();
    hudCtx.roundRect(HUD_W - 238, 12, 222, 54, 12);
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

    // --- 3. SPEEDOMETER + NITRO + EMP (Bottom-Right) ---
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
      const nearCar = cars.some((c) => !c.isBoss && Math.hypot(c.x - player.x, c.z - player.z) < 10.5);
      if (nearCar) {
        hudCtx.fillStyle = 'rgba(12, 16, 24, 0.84)';
        hudCtx.beginPath();
        hudCtx.roundRect(HUD_W / 2 - 118, HUD_H - 64, 236, 34, 999);
        hudCtx.fill();
        hudCtx.fillStyle = '#fbbf24';
        hudCtx.font = '700 13px monospace';
        hudCtx.textAlign = 'center';
        hudCtx.fillText('APPUYEZ SUR [E] POUR MONTER', HUD_W / 2, HUD_H - 43);
      }
    }

    // --- 5. BOSS HEALTH BAR ---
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

    // --- 6. FLOATING BANNER ---
    if (bannerTimer > 0 && bannerMsg) {
      hudCtx.save();
      hudCtx.globalAlpha = Math.min(1, bannerTimer * 2);
      hudCtx.fillStyle = 'rgba(12, 16, 24, 0.82)';
      hudCtx.beginPath();
      hudCtx.roundRect(HUD_W / 2 - 230, 70, 460, 34, 999);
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
      // Honking makes nearby pedestrians scatter!
      const hx = player.car ? player.car.x : player.x;
      const hz = player.car ? player.car.z : player.z;
      for (const p of pedestrians) {
        if (Math.hypot(p.x - hx, p.z - hz) < 28) {
          p.fleeTimer = 2.0;
          p.yaw = Math.atan2(p.x - hx, p.z - hz);
        }
      }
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
