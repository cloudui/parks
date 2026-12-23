// Draws a park's land from measured heights, at any moment the page knows about, seen from where a person could stand.
// The page owns the camera and the clock; this owns the picture. Nothing is drawn unless something changed (call render()).
import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Mesh, BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute,
  RawShaderMaterial, DataTexture, WebGLRenderTarget, DepthTexture, TextureLoader, Vector2, Vector3, Vector4, Frustum, Matrix4, Box3, GLSL3,
  DataUtils, HalfFloatType, RedFormat, RGBAFormat, FloatType, UnsignedByteType, UnsignedIntType, NearestFilter, LinearFilter, LinearMipmapLinearFilter, DoubleSide, NoColorSpace, LinearSRGBColorSpace,
} from 'three';
import { loadLand, sample } from './data.js';
import { landVert, landFrag, treeVert, treeFrag, waterVert, waterFrag, plumeVert, plumeFrag, FALL_VERT, FALL_FRAG, QUAD_VERT, finishFrag } from './shaders.js';

export const LOOKS = { plate: 0, painted: 1, aerial: 2 };
const SKIES = { 0: [[.60, .75, .80], [.90, .925, .91]], 1: [[.24, .44, .70], [.74, .82, .88]], 2: [[.24, .44, .70], [.74, .82, .88]] };

/** A square grid of n by n cells with a skirt hanging from its edges, so tiles of different fineness leave no gaps. */
function gridGeometry(n) {
  const v = [], ix = [], row = n + 3;
  for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const a = Math.min(n, Math.max(0, i)), b = Math.min(n, Math.max(0, j)); v.push(a / n, a !== i || b !== j ? 1 : 0, b / n); }
  for (let j = 0; j < row - 1; j++) for (let i = 0; i < row - 1; i++) { const k = j * row + i; ix.push(k, k + row, k + 1, k + 1, k + row, k + row + 1); }
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); return g;
}

/** Slope, how open each spot is to the sky, and whether the sun reaches it, worked out once from the heights. */
function shadeTexture(g, sun) {
  const { w, h, v, cell } = g, out = new Uint8Array(w * h * 4);
  // openness: how far a spot sits below the average of its surroundings, at two scales
  const boxed = (r) => { let s = v; for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = new Float32Array(s.length), n = dx ? w : h, m = dx ? h : w, st = dx ? 1 : w, ot = dx ? w : 1; for (let j = 0; j < m; j++) { let sum = 0; const at = (i) => s[j * ot + Math.min(n - 1, Math.max(0, i)) * st]; for (let i = -r; i <= r; i++) sum += at(i); for (let i = 0; i < n; i++) { o[j * ot + i * st] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r); } } s = o; } return s; };
  const a = boxed(6), b = boxed(40);
  // shadows: walk away from the sun keeping the height of the shadow's edge
  const edge = new Float32Array(w * h), hx = sun.x, hz = sun.z, major = Math.max(Math.abs(hx), Math.abs(hz)), sx = hx / major, sz = hz / major, drop = sun.y / major * cell;
  const alongX = Math.abs(hx) >= Math.abs(hz), N = alongX ? w : h, M = alongX ? h : w, fwd = (alongX ? sx : sz) > 0;
  for (let q = 0; q < N; q++) { const i = fwd ? N - 1 - q : q; for (let j = 0; j < M; j++) {
    const k = alongX ? j * w + i : i * w + j; let e = -1e9;
    const pi = i + (fwd ? 1 : -1), pj = j + (alongX ? sz : sx);
    if (pi >= 0 && pi < N && pj >= 0 && pj < M - 1) { const f = pj | 0, t = pj - f, k0 = alongX ? f * w + pi : pi * w + f, k1 = alongX ? (f + 1) * w + pi : pi * w + f + 1; e = Math.max(edge[k0], v[k0]) * (1 - t) + Math.max(edge[k1], v[k1]) * t - drop; }
    edge[k] = e;
  } }
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
    const dx = v[k - (i ? 1 : 0)] - v[k + (i < w - 1 ? 1 : 0)], dz = v[k - (j ? w : 0)] - v[k + (j < h - 1 ? w : 0)], y = 2 * cell, l = 1 / Math.hypot(dx, y, dz);
    out[k * 4] = (dx * l * .5 + .5) * 255; out[k * 4 + 1] = (dz * l * .5 + .5) * 255;
    out[k * 4 + 2] = 255 * Math.min(1, Math.max(.25, 1 - Math.max(0, a[k] - v[k]) / 90 - Math.max(0, b[k] - v[k]) / 900));
    out[k * 4 + 3] = 255 * Math.min(1, Math.max(0, 1 - (edge[k] - v[k]) / 14));
  }
  const t = new DataTexture(out, w, h, RGBAFormat, UnsignedByteType); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

function readCover(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }; }

const floats = (g, fmt, data) => { const t = new DataTexture(data ?? g.v, g.w, g.h, fmt, FloatType); t.magFilter = t.minFilter = NearestFilter; t.needsUpdate = true; return t; };

/** `history` is the park's own past: src/parks/<park>/history.js. */
export async function createLand(canvas, { base, history, look = 'plate', phone = false }) {
  const { sun = [-.62, .52, .42] } = history;
  const pic = (u) => new Promise((ok, no) => new TextureLoader().load(u, (t) => { t.colorSpace = NoColorSpace; t.flipY = false; t.anisotropy = 8; ok(t); }, undefined, no));
  const [land, cover, coverFar] = await Promise.all([loadLand(`${base}.bin`), pic(`${base}-cover.webp`), pic(`${base}-cover-far.webp`)]);
  const { L, origin } = land, sunV = new Vector3(...sun).normalize();
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const soft = history.layers.map((k) => k && L[k]), S0 = soft.find(Boolean), softData = new Float32Array(S0.v.length * 4); soft.forEach((g, c) => { if (g) for (let k = 0; k < g.v.length; k++) softData[k * 4 + c] = g.v[k]; });
  const box = (g) => new Vector4(g.x, g.z, g.w, g.h);
  // how the ice flowed: only parks with glaciers have it
  const F = L.off ?? { w: 1, h: 1 }, half = new Uint16Array(F.w * F.h * 4); if (L.off) for (let k = 0; k < L.off.v.length; k++) [L.off, L.along, L.rubble].forEach((g, c) => { half[k * 4 + c] = DataUtils.toHalfFloat(g.v[k] - 500); });
  const flow = new DataTexture(half, F.w, F.h, RGBAFormat, HalfFloatType); flow.magFilter = flow.minFilter = LinearFilter; flow.needsUpdate = true;
  const uniforms = {
    uFlow: { value: flow }, uAir: { value: 26000 },
    uCore: { value: floats(L.core, RedFormat) }, uFar: { value: floats(L.far, RedFormat) }, uSoft: { value: floats(S0, RGBAFormat, softData) },
    uCoreBox: { value: box(L.core) }, uFarBox: { value: box(L.far) }, uSoftBox: { value: box(S0) }, uCell: { value: new Vector3(L.core.cell, L.far.cell, S0.cell) },
    uTime: { value: new Vector4(0, 0, 0, 0) }, uFillEase: { value: 0 }, uLook: { value: 0 }, uClock: { value: 0 }, uLakeY: { value: 0 }, uDrain: { value: 0 }, uGlow: { value: 1 },
    uShade: { value: shadeTexture(L.core, sunV) }, uCover: { value: cover }, uCoverFar: { value: coverFar }, uSun: { value: sunV }, uEye: { value: new Vector3() },
    uSky: { value: new Vector3() }, uHaze: { value: new Vector3() }, uMark: { value: new Vector4() },
  };
  const scene = new Scene(), camera = new PerspectiveCamera(50, 1, 8, 60000);
  const TILE = history.tile ?? 1000, tiles = [], meshes = [];   // a park with finer ground asks for smaller tiles, and gets finer detail over a shorter reach
  for (let z = L.core.z; z < L.core.z + L.core.h * L.core.cell - 1; z += TILE) for (let x = L.core.x; x < L.core.x + L.core.w * L.core.cell - 1; x += TILE) {
    let lo = 1e9, hi = -1e9; for (let b = 0; b <= 10; b++) for (let a = 0; a <= 10; a++) { const y = sample(L.core, x + a * TILE / 10, z + b * TILE / 10); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    tiles.push({ x, z, box: new Box3(new Vector3(x, lo - 150, z), new Vector3(x + TILE, Math.max(hi + 150, history.top), z + TILE)) });
  }
  const material = (layer) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: landVert(history.glsl), fragmentShader: landFrag(history.glsl, history.palette), uniforms: { ...uniforms, uLayer: { value: layer } }, side: DoubleSide });
  const ground = material(0), icy = material(2);
  const STEPS = phone ? [50, 25, 12] : [100, 50, 25], REACH = (phone ? [2600, 7000] : [4200, 9000]).map((r) => r * Math.max(.4, TILE / 1000));
  STEPS.forEach((n) => {
    const g = gridGeometry(n); g.setAttribute('tile', new InstancedBufferAttribute(new Float32Array(tiles.length * 4), 4)); g.instanceCount = 0;
    const m = new Mesh(g, ground); m.frustumCulled = false; scene.add(m);
    const g2 = gridGeometry(Math.max(12, Math.ceil(n / 4))); g2.setAttribute('tile', new InstancedBufferAttribute(new Float32Array(tiles.length * 4), 4)); g2.instanceCount = 0;
    const i = new Mesh(g2, icy); i.frustumCulled = false; scene.add(i); meshes.push([m, i]);
  });
  { // the country around, in tiles of 2 km (history.farTile: larger, for a park with a lot of country)
    const T = history.farTile ?? 2000, across = L.far.w * L.far.cell / T, down = L.far.h * L.far.cell / T;
    const g = gridGeometry(phone ? 20 : 40), a = []; for (let z = 0; z < down; z++) for (let x = 0; x < across; x++) a.push(L.far.x + x * T, L.far.z + z * T, T, 60);
    g.setAttribute('tile', new InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = a.length / 4; const m = new Mesh(g, material(1)); m.frustumCulled = false; scene.add(m);
  }
  let water = null; if (history.water) { // the lake, one flat sheet over the detailed box (or, with WIDE_WATER in the park's glsl, a sea over the country around and on to the horizon)
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    water = new Mesh(g, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: waterVert(history.glsl), fragmentShader: waterFrag(history.glsl), uniforms, side: DoubleSide })); water.frustumCulled = false; scene.add(water);
  }
  let plume = null; if (history.plume) {
    const { at: [e, n], foot } = history.plume, g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    plume = new Mesh(g, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: plumeVert(history.glsl), fragmentShader: plumeFrag(history.glsl), uniforms: { ...uniforms, uVent: { value: new Vector4(e - origin.e, foot, origin.n - n, 0) } }, side: DoubleSide })); plume.frustumCulled = false; plume.renderOrder = 6; plume.visible = false; scene.add(plume);
  }
  // trees, sorted into the same tiles so only those near and in view are drawn
  const treeMax = phone ? 45000 : 130000, treeGeo = new InstancedBufferGeometry();
  treeGeo.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); treeGeo.setIndex([0, 1, 2, 0, 2, 3]);
  treeGeo.setAttribute('tree', new InstancedBufferAttribute(new Float32Array(treeMax * 4), 4)); treeGeo.instanceCount = 0;
  const trees = new Mesh(treeGeo, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: treeVert(history.glsl), fragmentShader: treeFrag(history.palette), uniforms, side: DoubleSide })); trees.frustumCulled = false; scene.add(trees);
  const leaf = readCover(cover.image), groves = new Map();
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function grove(t) {   // one tile's trees, made the first time it is near
    if (groves.has(t)) return groves.get(t);
    const a = [], gap = 15; seed = 7 + Math.abs(Math.round(t.x * 13 + t.z * 7));
    for (let z = 0; z < TILE; z += gap) for (let x = 0; x < TILE; x += gap) {
      const X = t.x + x + rnd() * gap, Z = t.z + z + rnd() * gap, r = rnd(), r2 = rnd(), i = Math.floor((X - L.core.x) / L.core.w / L.core.cell * leaf.w), j = Math.floor((Z - L.core.z) / L.core.h / L.core.cell * leaf.h);
      const c = leaf.d[(Math.min(leaf.h - 1, Math.max(0, j)) * leaf.w + Math.min(leaf.w - 1, Math.max(0, i))) * 4] / 255;
      if (r > (c - .28) / .2) continue;
      const rise = Math.abs(sample(L.core, X + 10, Z) - sample(L.core, X - 10, Z)) + Math.abs(sample(L.core, X, Z + 10) - sample(L.core, X, Z - 10)); if (rise > 34) continue;
      a.push(X, Z, (rise > 18 ? 13 : 20) + r2 * 20, r2 * .98 + .01);
    }
    const f = new Float32Array(a); groves.set(t, f); return f;
  }
  const target = new WebGLRenderTarget(4, 4, { count: 2, samples: phone ? 2 : 4 }); target.depthTexture = new DepthTexture(4, 4, UnsignedIntType);
  const finish = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: QUAD_VERT, fragmentShader: finishFrag(history.palette), depthTest: false, uniforms: { tColor: { value: target.textures[0] }, tInfo: { value: target.textures[1] }, tDepth: { value: target.depthTexture }, uPx: { value: new Vector2() }, uNear: { value: camera.near }, uFarZ: { value: camera.far }, uLook: uniforms.uLook, uInk: { value: 1 }, uFov: { value: 1 }, uPitch: { value: 0 }, uSky: uniforms.uSky, uHaze: uniforms.uHaze } });
  const quad = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), finish); quad.frustumCulled = false; const flat = new Scene().add(quad), flatCam = new OrthographicCamera();
  let more = false;
  const frustum = new Frustum(), M = new Matrix4(), dir = new Vector3();

  function pickTiles() {
    frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const n = [0, 0, 0], e = camera.position; let planted = 0; const woods = [];
    for (const t of tiles) {
      if (!frustum.intersectsBox(t.box)) continue;
      const d = Math.hypot(Math.max(t.x - e.x, 0, e.x - t.x - TILE), Math.max(t.z - e.z, 0, e.z - t.z - TILE)), l = d < REACH[0] ? 0 : d < REACH[1] ? 1 : 2;
      for (const m of meshes[l]) m.geometry.attributes.tile.array.set([t.x, t.z, TILE, 40], n[l] * 4); n[l]++;
      if (history.trees !== false && e.y < 3000 && d < (phone ? 3200 : 5200)) woods.push([d, t]);
    }
    woods.sort((a, b) => a[0] - b[0]);
    let made = 0; more = false;
    for (const [, t] of woods) { if (!groves.has(t) && made++ >= 5) { more = true; continue; } const f = grove(t), room = (treeMax - planted) * 4; if (room <= 0) break; treeGeo.attributes.tree.array.set(f.length > room ? f.subarray(0, room) : f, planted * 4); planted += Math.min(f.length, room) / 4; }
    treeGeo.instanceCount = planted; trees.visible = planted > 0; treeGeo.attributes.tree.clearUpdateRanges(); treeGeo.attributes.tree.addUpdateRange(0, planted * 4); treeGeo.attributes.tree.needsUpdate = true;
    const ice = history.icy(uniforms.uTime.value);
    meshes.forEach((pair, l) => pair.forEach((m, i) => { m.geometry.instanceCount = n[l]; m.geometry.attributes.tile.needsUpdate = true; m.visible = n[l] > 0 && (i === 0 || ice); }));
  }
  const api = {
    land, camera, renderer, uniforms, scene,
    setLook(name) { const l = LOOKS[name] ?? 0; uniforms.uLook.value = l; uniforms.uSky.value.set(...SKIES[l][0]); uniforms.uHaze.value.set(...SKIES[l][1]); finish.uniforms.uInk.value = l === 0 ? .9 : l === 1 ? .12 : 0; },
    /** t: the state the park's MOMENTS describe. history.js turns it into the shader's four numbers and the height of the lake. down: meters of water let out,
     *  which lowers only the surface: the land stays as it is at t, where lakeY also shapes what had grown by then. */
    setTime(t, down = 0) { uniforms.uDrain.value = down; uniforms.uTime.value.set(...history.time(t)); uniforms.uLakeY.value = history.lakeY(t); if (water) water.visible = history.lakeY(t) > (history.dry ?? 0); if (plume) plume.visible = t.plume > .01; },
    /** Nothing closer than this is drawn: the ground at your feet is too coarse to be worth showing. */
    setNear(m) { camera.near = m; finish.uniforms.uNear.value = m; },
    mark(p, r = 0) { uniforms.uMark.value.set(...(p ?? [0, 0, 0]), p ? r : 0); },
    resize(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); target.setSize(Math.round(w * ratio), Math.round(h * ratio)); finish.uniforms.uPx.value.set(1 / (w * ratio) * Math.max(1, ratio * .75), 1 / (h * ratio) * Math.max(1, ratio * .75)); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    /** Waterfalls: [{ top: [e, n, height], foot: [e, n, height], w }]. Cards that always face the viewer. */
    addFalls(list) {
      const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const w = ([e, n, y]) => [e - origin.e, y, origin.n - n]; g.setAttribute('top', new InstancedBufferAttribute(new Float32Array(list.flatMap((f) => [...w(f.top), f.w])), 4)); g.setAttribute('foot', new InstancedBufferAttribute(new Float32Array(list.flatMap((f) => w(f.foot))), 3)); g.instanceCount = list.length;
      const m = new Mesh(g, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: FALL_VERT, fragmentShader: FALL_FRAG, uniforms, side: DoubleSide, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
    },
    /** Draws one frame. sky: { pitch, fov } of the middle of the picture, in radians. Returns true if there is more to come (trees still being planted). */
    render(sky) {
      camera.updateMatrixWorld(); uniforms.uEye.value.copy(camera.position); pickTiles();
      camera.getWorldDirection(dir); finish.uniforms.uPitch.value = sky?.pitch ?? Math.asin(dir.y); finish.uniforms.uFov.value = sky?.fov ?? camera.fov * Math.PI / 180;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(flat, flatCam);
      return more;
    },
    /** Height of the ground at a time, and of the ice over it (or 0). history.js mirrors its own shader. */
    groundAt(x, z, t = {}) { return history.groundAt(L, x, z, t); },
    iceAt(x, z, t = {}) { return history.iceAt(L, x, z, t); },
  };
  api.setLook(look);
  return api;
}
