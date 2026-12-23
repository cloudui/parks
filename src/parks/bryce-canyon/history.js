// What stood at Bryce Canyon before: a basin of lakes and floodplains where its rock was laid down, a high plain before the cliff was cut,
// and then a rim that stood farther east. Only today's land is measured. The basin and the plain are flat because nobody can map that
// country now. The earlier rim is today's rim and hoodoos carried back east, as if the cliff had worn back without changing shape:
// scripts/terrain/bryce-canyon.mjs says where and how far.
// The GLSL and groundAt say the same thing twice: change both or neither.
import { sample } from '../../land/data.js';

/** UTM zone 12. */
export const ORIGIN = { e: 398250, n: 4165000 };

/** Meters. PLAIN: the level the flat country is drawn at, just over today's rim. BACK: how far east the rim is carried at most (as in the terrain script).
 *  UNDER: how far below today's land the flat surface starts, so that none of it shows today. */
const PLAIN = 2586, BACK = 700, UNDER = 30;
const f = (v) => v.toFixed(1);

/** A moment is { old, lake, dry, back }, each 0..1: whether the view should rise onto the old ground, how much of the flat country still stands, whether its lakes have gone, and how far east the rim stands.
 *  Between the flat country and today's, every point of the ground moves straight from one height to the other, which reads as cutting down. */
export const HISTORY = {
  layers: ['slide', null, null, null], top: 2750, tile: 250, sun: [.5, .62, .46],
  time: (t) => [t.lake ?? 0, t.lake ?? 0, t.back ?? 0, t.dry ?? 0], lakeY: () => 0, icy: () => false, iceAt: () => 0,
  away: (t) => { const v = Math.min(1, Math.max(0, (t.back ?? 0) * 2.5)) * (1 - Math.min(1, (t.lake ?? 0) * 1.5)); return v * v * (3 - 2 * v); }, awaySay: 'From the air, to see over the edge. On the ground here you would be in forest.',
  shows: (id, ok, { t }) => ok && !(t.lake > 0.02),
  here: (t) => t.lake > .5 ? (t.dry > .5 ? 'Drawn as a flat plain. Nobody knows the shape this country had.' : 'Nobody can map this country now. It is drawn flat, at the height its rock stands today.') : t.lake > .02 ? 'How the land was cut down is drawn, not measured.' : '',
  groundAt(L, x, z, t) {
    const c = L.core, inCore = (X) => X > c.x && z > c.z && X < c.x + c.w * c.cell && z < c.z + c.h * c.cell, from = x - (t.back ?? 0) * BACK * (sample(L.slide, x, z) - 500) / 1000;
    const g = sample(inCore(x) ? c : L.far, inCore(x) ? from : x, z), k = t.lake ?? 0; if (!(k > 0)) return g;
    return Math.max(g + (Math.min(g, PLAIN - 26) - g) * k, g + (PLAIN - g) * k - (1 - k) * UNDER);
  },
  // Desert air: a deep sky, a warm horizon, and distance that goes blue slowly.
  palette: /* glsl */`
vec3 skyWash(float up, vec3 haze, vec3 sky) {
  vec3 low = mix(vec3(.80, .86, .90), vec3(.97, .92, .82), smoothstep(-.2, .02, up));
  low = mix(low, vec3(.47, .76, .95), smoothstep(.015, .19, up));
  return mix(low, vec3(.11, .34, .74), smoothstep(.1, .42, up));
}
vec3 air(vec3 c, float d, vec3 haze) {
  vec3 blue = mix(vec3(.44, .58, .80), vec3(.82, .87, .93), smoothstep(.2, .9, d));
  return mix(c, blue, 1. - exp(-1.7 * pow(d, 1.3)));
}
vec3 iceWash(float shade, float crevasse, float rubble, float interior) { return vec3(1.); }
vec3 pine(float seed, float y, float side, float lit) {
  vec3 dark = mix(vec3(.07, .19, .16), vec3(.09, .27, .18), seed);
  vec3 light = mix(vec3(.22, .42, .25), vec3(.50, .60, .28), seed);
  return mix(dark, light, (.22 + .78 * lit) * (.42 + .58 * y) * (.2 + .8 * side));
}
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  float light = sun + .2 * (.5 - streak);
  vec3 cool = ground * vec3(.60, .45, .52) + vec3(.02, .02, .05);   // shade on this rock is lit by the glowing wall across from it, so it stays warm
  vec3 warm = ground * mix(vec3(1., .93, .86), vec3(1.03, 1., .96), smoothstep(.25, .92, light));
  vec3 stone = mix(cool, warm, .58 * smoothstep(.2, .31, light) + .42 * smoothstep(0., .65, light));
  vec3 green = mix(vec3(.15, .36, .26), vec3(.50, .62, .34), smoothstep(.11, .45, tone));
  vec3 wood = mix(vec3(.07, .21, .22), green, smoothstep(.02, .79, sun));
  return mix(stone, wood, trees * .9) * (.6 + .4 * open);
}
`,
  glsl: /* glsl */`
#define WIDE_PAST
#define WARP
vec2 warp(vec2 p) { return p - vec2(uTime.z * ${f(BACK)} * (soft4(p).x - 500.) / 1000., 0.); }
float groundNow;   // today's ground at the place being drawn: baseGround is always asked first
float baseGround(vec4 s, vec2 p, float g) { groundNow = g; return mix(g, min(g, ${f(PLAIN - 26)}), uTime.y); }
float oldGround(vec4 s, vec2 p) { return mix(groundNow, ${f(PLAIN)}, uTime.y) - (1. - uTime.y) * ${f(UNDER)}; }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return 0.; }
float bare(vec2 p, vec4 s, float y, float r) { return step(.02, uTime.y); }
vec3 rockPale() { return vec3(.98, .90, .82); }
vec3 rockDark() { return vec3(.95, .70, .52); }
// bare slopes take their color from the aerial image: cream where it is pale, orange where it is warm; sage and dry grass elsewhere
vec4 openGround(vec2 p, vec4 cov, float old) {
  vec3 raw = mix(vec3(.93, .66, .47), vec3(.99, .91, .82), smoothstep(.45, .8, cov.g)), plant = mix(vec3(.76, .74, .56), vec3(.62, .68, .50), smoothstep(.2, .4, cov.r));
  return vec4(mix(mix(plant, raw, smoothstep(.52, .62, cov.b)), vec3(.87, .80, .70), old), .3);
}
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  if (old > .01 && uTime.y > 0.) {
    // lakes that come and go, streams wandering between them, and plants along the water; later, with the lakes gone, grass and patches of forest
    float dry = uTime.w, pond = fbm(p / 4200. + 3.) + .06 * (fbm(p / 500.) - .5), wet = smoothstep(.53, .545, pond) * (1. - dry), bend = abs(fbm(p / 1900. + 20.) - .5), run = smoothstep(.016, .008, bend) * (1. - wet) * (1. - .6 * dry);
    vec3 mud = mix(vec3(.91, .84, .73), vec3(.80, .70, .60), smoothstep(.3, .7, fbm(p / 300.)));
    mud = mix(mud, vec3(.97, .95, .90), smoothstep(.50, .53, pond) * (1. - wet) * .6 * (1. - dry));   // pale lime mud at the shore
    mud = mix(mud, vec3(.52, .63, .42), max(smoothstep(.44, .52, pond) * .75, smoothstep(.06, .02, bend) * .6) * smoothstep(.35, .6, fbm(p / 110.)) * (1. - wet));
    vec3 grass = mix(vec3(.74, .72, .52), vec3(.60, .66, .44), smoothstep(.35, .65, fbm(p / 700. + 8.)));
    grass = mix(grass, vec3(.24, .38, .27), smoothstep(.5, .58, fbm(p / 1500. + 40.) + .1 * (fbm(p / 90.) - .5)) * .9);   // forest in patches
    mud = mix(mud, grass, dry);
    vec3 water = mix(vec3(.52, .76, .73), vec3(.19, .50, .66), smoothstep(.545, .62, pond)) * (.93 + .1 * noise(p / vec2(60., 18.)));
    c = mix(c, mix(mud, water, max(wet, run)) * (.72 + .36 * sun), old * smoothstep(0., .5, uTime.y));
  }
  return c;
}`,
};
