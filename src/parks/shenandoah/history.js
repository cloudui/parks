// What stood at Shenandoah before: a plain of lava, a shallow sea, a mountain range, and the long wearing down to today's ridge.
// Only today's land is measured. The plain and the sea are flat because nobody can map that country now; the range is a texture, made in
// scripts/terrain/shenandoah.mjs. The GLSL and groundAt say the same thing twice: change both or neither.
import { sample } from '../../land/data.js';

/** UTM zone 17. */
export const ORIGIN = { e: 728000, n: 4273000 };

/** Meters in the drawing. PLAIN: the level the lava and the sea are drawn at, just over today's highest rock, which is that lava. FOOT: the valleys of the
 *  drawn range (as in the terrain script). SINK: how far the old surface drops out of sight by today. GRAIN: the bearing the ridges and the fissures run along. */
const PLAIN = 1262, FOOT = 1500, SINK = 1400, GRAIN = 35;
const f = (v) => v.toFixed(4), A = GRAIN * Math.PI / 180;

/** A moment is { old, lava, sea, peaks }, each 0..1: whether anything but today's land shows, the lava plain, the sea, and how much of the range stands. */
export const HISTORY = {
  layers: ['peaks', null, null, null], top: 4500, sun: [-.5, .62, .42],
  time: (t) => [t.old ?? 0, t.lava ?? 0, t.sea ?? 0, t.peaks ?? 0], lakeY: () => 0, icy: () => false, iceAt: () => 0,
  /** The sea is gone before the range is high; the worn range sinks as a whole into today's land. */
  blend(t, i, f, a, b) {
    const c = (v) => Math.min(1, Math.max(0, v)), e = (v) => { v = c(v); return v * v * (3 - 2 * v); };
    if (b.peaks > a.peaks && a.sea > 0) { t.sea = 1 - e(f * 2.2); t.peaks = b.peaks * e(f * 1.25 - .25); }
    if (b.old < a.old) { t.old = a.old + (b.old - a.old) * e(f * 1.2 - .2); t.peaks = a.peaks * Math.sqrt(t.old); }   // the range keeps its shape as it sinks, and today's ridge comes up through it
  },
  /** While the range stands, the view is from the air above it. */
  away: (t) => { const v = Math.min(1, Math.max(0, (t.peaks ?? 0) * 2 * (t.old ?? 0))); return v * v * (3 - 2 * v); }, awaySay: 'From the air. The range is a drawing: nobody knows its shape, or how high it stood.',
  shows: (id, ok, { t }) => ok && !(t.old > 0.02),
  here: (t) => t.lava > .5 ? 'Nobody can map this country now. It is drawn as a plain, at the height its rock stands today.' : t.sea > .5 ? 'Drawn at the height the rock stands today. The real sea floor has since been buried, folded and lifted.' : t.peaks > .3 && t.old > .3 ? 'The range is a drawing. Nobody knows its shape, or how high it stood.' : '',
  groundAt(L, x, z, t) {
    const c = L.core, inCore = x > c.x && z > c.z && x < c.x + c.w * c.cell && z < c.z + c.h * c.cell, g = sample(inCore ? c : L.far, x, z); if (!(t.old > 0)) return g;
    const k = t.peaks ?? 0; return Math.max(g, PLAIN + (FOOT - PLAIN) * k + (sample(L.peaks, x, z) - FOOT) * k ** 1.5 - (1 - t.old) * SINK);
  },
  // Soft blue distance, as the ridge's name says, and summer leaves.
  palette: /* glsl */`
#define BROADLEAF
vec3 skyWash(float up, vec3 haze, vec3 sky) {
  vec3 low = mix(vec3(.76, .85, .93), vec3(.84, .89, .93), smoothstep(-.2, .02, up));   // the horizon is the color that far land fades to
  low = mix(low, vec3(.56, .78, .94), smoothstep(.015, .2, up));
  return mix(low, vec3(.20, .43, .78), smoothstep(.1, .45, up));
}
vec3 air(vec3 c, float d, vec3 haze) {
  vec3 blue = mix(vec3(.36, .52, .74), vec3(.76, .85, .93), smoothstep(.15, .95, d));
  return mix(c, blue, 1. - exp(-1.25 * pow(d, 1.2)));
}
vec3 iceWash(float shade, float crevasse, float rubble, float interior) { return vec3(1.); }
vec3 pine(float seed, float y, float side, float lit) {
  vec3 dark = mix(vec3(.07, .22, .17), vec3(.09, .29, .16), seed);
  vec3 light = mix(vec3(.30, .52, .25), vec3(.55, .68, .30), seed);
  return mix(dark, light, (.25 + .75 * lit) * (.45 + .55 * y) * (.25 + .75 * side));
}
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  float light = sun + .2 * (.5 - streak);
  vec3 cool = ground * vec3(.40, .48, .60) + vec3(.01, .03, .05);
  vec3 warm = ground * mix(vec3(1., .95, .88), vec3(1.02, 1., .97), smoothstep(.25, .92, light));
  vec3 stone = mix(cool, warm, .58 * smoothstep(.2, .31, light) + .42 * smoothstep(0., .65, light));
  vec3 green = mix(vec3(.17, .40, .24), vec3(.50, .67, .31), smoothstep(.08, .42, tone));
  vec3 wood = mix(vec3(.07, .22, .22), green, smoothstep(.02, .8, sun));
  return mix(stone, wood, trees * .94) * (.6 + .4 * open);
}
`,
  glsl: /* glsl */`
#define WIDE_PAST
#define BROADLEAF
float baseGround(vec4 s, vec2 p, float g) { return g; }
float oldGround(vec4 s, vec2 p) { float k = uTime.w; return mix(${f(PLAIN)}, ${f(FOOT)}, k) + (s.x - ${f(FOOT)}) * pow(k, 1.5) - (1. - uTime.x) * ${f(SINK)}; }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return 0.; }
float bare(vec2 p, vec4 s, float y, float r) { return uTime.x > 0. ? step(y - 9., oldGround(s, p)) : 0.; }
vec3 rockPale() { return vec3(.84, .85, .80); }
vec3 rockDark() { return vec3(.62, .66, .62); }
// fields and pasture in the valleys, pale where they are mown or plowed
vec4 openGround(vec2 p, vec4 cov, float old) {
  vec3 today = mix(mix(vec3(.84, .80, .60), vec3(.70, .76, .50), smoothstep(.18, .40, cov.r)), vec3(.88, .85, .74), smoothstep(.62, .85, cov.g));
  return vec4(mix(today, mix(vec3(.74, .70, .64), vec3(.63, .61, .58), smoothstep(.35, .65, fbm(p / 420.))), old), mix(.16, .22, old));
}
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  if (old < .01) return c;
  float along = p.x * ${f(Math.sin(A))} - p.y * ${f(Math.cos(A))}, across = p.x * ${f(Math.cos(A))} + p.y * ${f(Math.sin(A))};
  if (uTime.y > 0.) {
    // new lava: dark tongues one over another, each a little paler as it ages, and a crack where more still comes up
    float lobe = fbm(vec2(along / 2600., across / 900.) + 4.), fine = fbm(p / 110.), skin = smoothstep(.42, .5, abs(fract(lobe * 5.) - .5) * 2.);
    vec3 r = mix(vec3(.26, .25, .26), vec3(.43, .40, .38), smoothstep(.3, .75, lobe)) * (.82 + .26 * fine) * (.9 + .1 * skin);
    float crack = across + 2600. + 500. * (fbm(vec2(along / 1800., 2.)) - .5), fire = smoothstep(110., 20., abs(crack)) * smoothstep(.3, .5, fbm(vec2(along / 2300., 9.)));
    r = mix(r * (.5 + .6 * sun), vec3(.98, .55, .22), fire * .9); r = mix(r, vec3(.19, .18, .19), smoothstep(520., 80., abs(crack)) * (1. - fire) * .5);
    c = mix(c, r, old * uTime.y);
  }
  if (uTime.z > 0.) {
    // a warm, shallow sea: sand bars show pale through the water
    float bar = fbm(vec2(along / 3800., across / 1100.) + 11.), ripple = noise(vec2(along / 26., across / 9.));
    vec3 w = mix(vec3(.14, .47, .66), vec3(.42, .74, .74), smoothstep(.45, .72, bar)); w = mix(w, vec3(.86, .88, .78), smoothstep(.70, .80, bar) * .7);
    c = mix(c, w * (.86 + .1 * ripple + .16 * sun), old * uTime.z);
  }
  if (uTime.w > 0.) {
    // the range: pale bare rock, shaded hard so its shape reads from the air, and a green wash on its lower slopes however far it has worn down
    float shade = smoothstep(.36, .88, sun), vein = fbm(p / 700.), k = uTime.w, foot = mix(${f(PLAIN)}, ${f(FOOT)}, k) - (1. - uTime.x) * ${f(SINK)};
    vec3 rock = mix(vec3(.70, .68, .64), vec3(.87, .85, .79), vein), r = mix(rock * vec3(.47, .50, .56), rock, shade) * (1. - .3 * smoothstep(.3, .6, steep) * (1. - shade));
    float line = mix(.95, .3, k), low = smoothstep(line + .15, line - .15, (y - foot) / (2800. * pow(k, 1.5) + 1.) + .2 * (vein - .5)) * (1. - smoothstep(.25, .55, steep));
    r = mix(r, vec3(.42, .54, .34) * (.5 + .62 * shade), low * .75);
    c = mix(c, r, .85 * old * smoothstep(0., .2, k) * (1. - max(uTime.y, uTime.z)));
  }
  return c;
}`,
};
