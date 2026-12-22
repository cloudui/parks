// What stood in Yosemite Valley before: the ground the river and the ice removed, the ice, and the lake. How each surface was made
// is in scripts/terrain/yosemite.mjs. The GLSL and groundAt/iceAt say the same thing twice: change both or neither.
import { sample } from '../../land/data.js';

/** UTM zone 11. */
export const ORIGIN = { e: 270000, n: 4179000 };

/** A moment is { old: 0..2, big: 0..1, last: 0..1, lake: 0..1 }: old ground (0 none, 1 canyon, 2 broad), the largest ice, the last ice, the lake. */
export const HISTORY = {
  layers: ['broad', 'canyon', 'big', 'last'], top: 2700,
  time: (t) => [t.old ?? 0, t.big ?? 0, t.last ?? 0, t.lake ?? 0], lakeY: () => 1214.6, icy: (v) => v.y > 0 || v.z > 0,
  groundAt(L, x, z, t) { const g = sample(L.core, x, z), o = t.old ?? 0; if (!o) return g; const c = sample(L.canyon, x, z), b = sample(L.broad, x, z); return Math.max(g, o <= 1 ? c - (1 - o) * 1100 : c + (b - c) * (o - 1)); },
  iceAt(L, x, z, t) { const a = sample(L.big, x, z), b = sample(L.last, x, z); return Math.max(t.big > 0 && a > 520 ? a - (1 - t.big) * 1500 : 0, t.last > 0 && b > 520 ? b - (1 - t.last) * 700 : 0); },
  /** What happens in what order between two moments; i is the later one, f how far along. */
  blend(t, i, f) {
    const c = (v) => Math.min(1, Math.max(0, v)), e = (v) => { v = c(v); return v * v * (3 - 2 * v); };
    if (i === 2) { t.big = e(f * 1.5); t.old = 1 - e(f * 1.6 - 0.6); }          // the ice comes first, then does its work out of sight
    if (i === 3) { t.big = 1 - e(f * 1.9); t.last = e(f * 2 - 1); }            // the valley was free of ice in between
    if (i === 4) { t.last = 1 - e(f * 1.35); t.lake = e(f * 2 - 1); }
  },
  /** Labels that come and go with time. ok says whether the ground at the label is in view and unchanged. */
  shows(id, ok, { t, u, view }) {
    if (id === 'meadow') return view === 'above' ? u > 0.55 && (ok || u < 0.7) : (ok && u > 0.72) || (u > 0.55 && u < 0.7);
    if ((id === 'bridalveil' || id === 'yosfalls') && (t.old || t.big || t.last > 0.05)) return false;
    return ok;
  },
  glsl: /* glsl */`
float baseGround(vec4 s, vec2 p, float g) { return g; }
float oldGround(vec4 s, vec2 p) { float o = uTime.x <= 1. ? s.y - (1. - uTime.x) * 1100. : mix(s.y, s.x, uTime.x - 1.); return o - (1. - inside(p)) * 900.; }
float iceTop(vec4 s, vec2 p) {
  float a = s.z > 520. ? s.z - (1. - uTime.y) * 1500. : 0., b = s.w > 520. ? s.w - (1. - uTime.z) * 700. : 0.;
  if (uTime.y <= 0.) a = 0.; if (uTime.z <= 0.) b = 0.;
  return max(a, b) - (1. - inside(p)) * 60.;
}
float oldTrees(vec2 p, float y) { return smoothstep(.35, .6, fbm(p / 230.)) * .9; }
bool ponded(vec2 p) { return p.x > -3050. && p.x < 5600.; }
float bare(vec2 p, vec4 s, float y, float r) {
  float lake = ponded(p) && y < 1216. ? uTime.w : 0.;
  return max(lake, step(r, max(uTime.y, uTime.z) * 1.1));   // cold, bare ground while the glaciers were here
}
vec3 rockPale() { return vec3(.955, .925, .885); }
vec3 rockDark() { return vec3(.905, .845, .80); }
vec4 openGround(vec2 p, vec4 cov, float old) { return vec4(.80, .835, .66, .12); }
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  float cold = max(uTime.y, uTime.z * .8);
  if (cold > 0.) { float snow = cold * (1. - smoothstep(.10, .34, steep)) * smoothstep(.30, .5, fbm(p / 260.) + (y - 2150.) / 1500.); c = mix(c, mix(vec3(.74, .73, .69), vec3(.95, .965, .96), snow) * (.72 + .3 * sun), max(snow, cold * trees)); }
  if (uTime.w > 0. && y < uLakeY && ponded(p)) c = mix(c, vec3(.42, .64, .70) + .06 * noise(p / vec2(70., 16.)), (.55 + .45 * smoothstep(0., 9., uLakeY - y)) * uTime.w);
  return c;
}`,
};
