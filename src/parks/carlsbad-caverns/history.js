// What stood at Carlsbad Caverns before: a sea against the reef, then a plain that buried the reef, then the plain wearing down to leave the reef standing.
// Only today's land is measured. The sea is drawn at the height of the top of the mountain front, tilted as the land has since tilted
// (scripts/terrain/carlsbad-caverns.mjs). The plain is drawn flat because nobody can map it, and it wears down as one level surface
// until the ridge stands out of it: how high it stood at any date is a guess (docs/facts/carlsbad-caverns.md).
// The GLSL and groundAt say the same thing twice: change both or neither.
import { sample } from '../../land/data.js';

/** UTM zone 13. */
export const ORIGIN = { e: 548000, n: 3559000 };

/** Meters. LIFT: how far over the old sea level the plain that buried the reef is drawn. DROP: how far that plain has come down when the wearing is done.
 *  UNDER: how far below today's land the old surface ends, so none of it shows today. LAST: the part of the wearing in which the level plain gives way to today's land. */
const LIFT = 320, DROP = 607, UNDER = 30, LAST = .75;
const f = (v) => v.toFixed(1);

/** A moment is { fill, cut }: 0 for the sea and 1 for the plain that replaced it; and how far that plain has worn down to today's land, 0..1. */
const ease = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
export const HISTORY = {
  layers: ['sea', null, null, null], top: 2700, farTile: 5000, trees: false, sun: [.50, .60, .42],
  time: (t) => [(t.cut ?? 1) < .999 ? 1 : 0, t.fill ?? 1, t.cut ?? 1, 0], lakeY: () => 0, icy: () => false, iceAt: () => -1e9,
  away: (t) => ease(0, .25, 1 - (t.cut ?? 1)), awaySay: (t) => `From the air, to see over the top. ${t.fill < .5 ? 'Today’s land with a sea laid over it, at the height of the reef’s top.' : t.cut < .05 ? 'Nobody can map this plain. It is drawn flat, above the buried reef.' : 'How high the plain stood, and how it wore down, are guesses.'}`,
  shows: (id, ok, { t }) => ok && !((t.cut ?? 1) < .98),
  groundAt(L, x, z, t) {
    const c = L.core, g = sample(x > c.x && z > c.z && x < c.x + c.w * c.cell && z < c.z + c.h * c.cell ? c : L.far, x, z), cut = t.cut ?? 1; if (cut >= .999) return g;
    const level = sample(L.sea, x, z) + LIFT * (t.fill ?? 1) - DROP * cut; return Math.max(g, level + (g - UNDER - level) * ease(LAST, 1, cut));
  },
  // High desert: a clear sky, pale at the horizon, and distance that goes blue slowly.
  palette: /* glsl */`
vec3 skyWash(float up, vec3 haze, vec3 sky) {
  vec3 low = mix(vec3(.82, .87, .90), vec3(.95, .92, .84), smoothstep(-.2, .02, up));
  low = mix(low, vec3(.50, .76, .94), smoothstep(.012, .18, up));
  return mix(low, vec3(.13, .37, .76), smoothstep(.09, .42, up));
}
vec3 air(vec3 c, float d, vec3 haze) {
  vec3 blue = mix(vec3(.50, .60, .78), vec3(.84, .88, .92), smoothstep(.25, 1., d));
  return mix(c, blue, 1. - exp(-.5 * pow(d, 1.25)));
}
vec3 iceWash(float shade, float crevasse, float rubble, float interior) { return vec3(1.); }
vec3 pine(float seed, float y, float side, float lit) {
  vec3 dark = mix(vec3(.14, .22, .15), vec3(.18, .28, .17), seed), light = mix(vec3(.36, .44, .27), vec3(.50, .55, .32), seed);
  return mix(dark, light, (.22 + .78 * lit) * (.42 + .58 * y) * (.2 + .8 * side));
}
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  float light = sun + .2 * (.5 - streak);
  vec3 cool = ground * vec3(.52, .50, .62) + vec3(.02, .02, .05);
  vec3 warm = ground * mix(vec3(1., .93, .85), vec3(1.03, 1., .96), smoothstep(.25, .92, light));
  vec3 stone = mix(cool, warm, .58 * smoothstep(.2, .31, light) + .42 * smoothstep(0., .65, light));
  vec3 green = mix(vec3(.22, .31, .21), vec3(.48, .53, .33), smoothstep(.11, .45, tone));
  return mix(stone, green, trees * .85) * (.62 + .38 * open);
}
`,
  glsl: /* glsl */`
#define WIDE_PAST
float groundNow;   // today's ground at the place being drawn: baseGround is always asked first
float baseGround(vec4 s, vec2 p, float g) { groundNow = g; return g; }
float oldGround(vec4 s, vec2 p) { return mix(s.x + ${f(LIFT)} * uTime.y - ${f(DROP)} * uTime.z, groundNow - ${f(UNDER)}, smoothstep(${LAST}, 1., uTime.z)); }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return 0.; }
float bare(vec2 p, vec4 s, float y, float r) { return step(uTime.z, .98); }
vec3 rockPale() { return vec3(.86, .80, .70); }
vec3 rockDark() { return vec3(.64, .56, .48); }
// gray limestone ledges under thin desert scrub: tan where the aerial image is pale, olive where plants show
vec4 openGround(vec2 p, vec4 cov, float old) {
  vec3 c = mix(mix(vec3(.45, .41, .32), vec3(.70, .64, .51), smoothstep(.35, .65, cov.g)), vec3(.38, .43, .28), smoothstep(.16, .30, cov.r) * .8);
  return vec4(c, .32);
}
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  // desert scrub: dark clumps a few yards across, thinner on steep rock. Invented, to keep the ground from looking like bare sand.
  if (uTime.x == 0.) { float scrub = smoothstep(.5, .68, noise(p / 7.) * .7 + noise(p / 19.) * .3) * (1. - .6 * smoothstep(.25, .6, steep)); c = mix(c, c * vec3(.58, .68, .50), scrub * .6); }
  if (old > .01 && uTime.x > 0.) {
    float deep = y - gNow, fill = uTime.y, cut = uTime.z;
    // the sea: pale green over the reef and the shallows behind it, dark where the floor falls away in front
    vec3 sea = mix(vec3(.62, .86, .80), vec3(.24, .66, .72), smoothstep(2., 45., deep)); sea = mix(sea, vec3(.07, .30, .52), smoothstep(40., 380., deep)); sea *= .95 + .1 * noise(p / vec2(700., 240.));
    sea = mix(sea, vec3(.93, .95, .90), smoothstep(8., 0., deep) * .6);   // surf on the reef's edge and on the islands
    // the plain: salt and gypsum left as the sea dried, white with gray bands; later, as it wears down, the tan of the desert
    vec3 salt = mix(vec3(.93, .92, .87), vec3(.78, .77, .73), smoothstep(.35, .7, fbm(p / 2600. + 4.))) * (.80 + .22 * sun);
    vec3 desert = mix(vec3(.77, .70, .58), vec3(.69, .63, .51), smoothstep(.3, .7, fbm(p / 900.))) * (.74 + .30 * sun);
    vec3 plain = mix(salt, desert, smoothstep(.02, .3, cut));
    c = mix(c, mix(sea, plain, smoothstep(.25, .75, fill)), smoothstep(0., .08, old));
  }
  return c;
}`,
};
