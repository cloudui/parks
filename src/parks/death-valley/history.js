// What stood in Death Valley before: low rolling country with no deep valley in it, and then water.
// The lakes are level surfaces laid over today's ground. The floor has gone on sinking and filling since each of them, and nobody can map how it lay then.
// The country before the valley is a guess from end to end: the `before` layer (scripts/terrain/death-valley.mjs) with hills added here. The page says so.
// The GLSL and groundAt say the same thing twice: change both or neither.
import { sample } from '../../land/data.js';

/** UTM zone 11. */
export const ORIGIN = { e: 507000, n: 4018000 };

/** Meters above the sea. At or below DRY there is no water to draw: it is under the lowest ground in the valley. */
export const DRY = -90;
/** UNDER: how far below today's land the old country starts, so that none of it shows today.
 *  POND: the lake drawn in the old basin at Zabriskie Point, in scene meters: its middle, and half its length and width. It runs northwest to southeast. */
const UNDER = 30, POND = [9300, -13200, 6500, 2600];
const f = (v) => v.toFixed(1);

/** A moment is { old, lake, wet }: 0..1 for how much of the country before the valley stands, the height of the lake's surface, and 0..1 for a wetter, cooler country than today's.
 *  Between the old country and today's, every point of the ground moves straight from one height to the other: the floor sinking and the ranges rising. */
export const HISTORY = {
  layers: ['before', null, null, null], top: 3600, farTile: 6000, water: true, dry: DRY, sun: [.46, .62, .50],
  time: (t) => [t.old ?? 0, t.wet ?? 0, t.old ?? 0, 0], lakeY: (t) => t.lake ?? DRY, icy: () => false, iceAt: () => -1e9,
  away: (t) => { const v = Math.min(1, Math.max(0, (t.old ?? 0) * 2.5)); return v * v * (3 - 2 * v); }, awaySay: 'From the air. This country is a guess: nobody knows its shape.',
  shows: (id, ok, { t }) => ok && !((t.old ?? 0) > .02),
  here: (t) => (t.old ?? 0) > .5 ? 'A guess. Nobody knows the shape this country had.' : (t.old ?? 0) > .02 ? 'How the valley dropped is drawn, not measured.' : (t.lake ?? DRY) > DRY + 1 ? 'The lake is laid over today’s ground. The floor has moved since.' : '',
  groundAt(L, x, z, t) {
    const c = L.core, g = sample(x > c.x && z > c.z && x < c.x + c.w * c.cell && z < c.z + c.h * c.cell ? c : L.far, x, z), k = t?.old ?? 0; if (!(k > 0)) return g;
    const T = sample(L.before, x, z); return Math.max(g + (Math.min(g, T) - g) * k, g + (T - g) * k - (1 - k) * UNDER);   // without the hills the shader adds, which are small
  },
  // Dry desert air: a hard blue sky that pales to the horizon, and far ranges that go violet before they go pale.
  palette: /* glsl */`
vec3 skyWash(float up, vec3 haze, vec3 sky) {
  vec3 low = mix(vec3(.84, .86, .88), vec3(.93, .90, .84), smoothstep(-.2, .02, up));
  low = mix(low, vec3(.50, .74, .93), smoothstep(.01, .16, up));
  return mix(low, vec3(.13, .37, .76), smoothstep(.08, .40, up));
}
vec3 air(vec3 c, float d, vec3 haze) {
  vec3 blue = mix(vec3(.50, .57, .74), vec3(.80, .84, .90), smoothstep(.6, 2.2, d));
  return mix(c, blue, 1. - exp(-.52 * pow(d, 1.2)));
}
vec3 iceWash(float shade, float crevasse, float rubble, float interior) { return vec3(1.); }
vec3 pine(float seed, float y, float side, float lit) {
  vec3 dark = mix(vec3(.16, .22, .16), vec3(.20, .28, .17), seed), light = mix(vec3(.38, .44, .28), vec3(.52, .55, .32), seed);
  return mix(dark, light, (.22 + .78 * lit) * (.42 + .58 * y) * (.2 + .8 * side));
}
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  float light = sun + .2 * (.5 - streak);
  vec3 cool = ground * vec3(.50, .47, .60) + vec3(.02, .02, .05);
  vec3 warm = ground * mix(vec3(1., .92, .84), vec3(1.03, 1., .96), smoothstep(.25, .92, light));
  vec3 stone = mix(cool, warm, .58 * smoothstep(.2, .31, light) + .42 * smoothstep(0., .65, light));
  vec3 green = mix(vec3(.24, .33, .22), vec3(.50, .55, .34), smoothstep(.11, .45, tone));
  return mix(stone, green, trees * .85) * (.62 + .38 * open);
}
`,
  glsl: /* glsl */`
#define WIDE_PAST
#define WIDE_WATER
#define WATER_WASH
// a lake fed by rivers in a cold, wet time: green-blue and clear at the edge, deep blue past it
vec3 waterWash(float deep, vec2 p, float g) {
  vec3 c = mix(vec3(.50, .74, .72), vec3(.17, .47, .66), smoothstep(.5, 30., deep)); c = mix(c, vec3(.08, .27, .50), smoothstep(20., 170., deep));
  return mix(c, vec3(.90, .93, .90), smoothstep(1.2, .1, deep) * .5);
}
// how far inside the old lake a place is: 1 at its middle, 0 at its shore, less outside
float pond(vec2 p) { vec2 d = p - vec2(${f(POND[0])}, ${f(POND[1])}), q = vec2(d.x + d.y, d.y - d.x) * .7071 / vec2(${f(POND[2])}, ${f(POND[3])}); return 1. - length(q) - .16 * (fbm(p / 1700.) - .5); }
// the country before the valley: the smoothed layer, with low hills on it, level where the lake lay
float country(vec4 s, vec2 p) { float hills = 190. * (fbm(p / 5200.) - .5) + 60. * (fbm(p / 1300. + 7.) - .5); return s.x + hills * smoothstep(.02, -.5, pond(p)) - 25. * smoothstep(-.4, .1, pond(p)); }
float groundNow;   // today's ground at the place being drawn: baseGround is always asked first
float baseGround(vec4 s, vec2 p, float g) { groundNow = g; return uTime.z > 0. ? mix(g, min(g, country(s, p)), uTime.z) : g; }
float oldGround(vec4 s, vec2 p) { return mix(groundNow, country(s, p), uTime.z) - (1. - uTime.z) * ${f(UNDER)}; }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return 0.; }
float bare(vec2 p, vec4 s, float y, float r) { return 0.; }
vec3 rockPale() { return vec3(.80, .71, .62); }
vec3 rockDark() { return vec3(.52, .42, .38); }
// gentle ground takes its tone from the aerial image: white salt, pale silt, gray-brown gravel, dark old fans coated with desert varnish
vec4 openGround(vec2 p, vec4 cov, float old) {
  vec3 dark = mix(vec3(.50, .43, .38), vec3(.70, .62, .53), smoothstep(.28, .5, cov.g)), c = mix(dark, vec3(.90, .85, .76), smoothstep(.5, .72, cov.g));
  return vec4(mix(c, vec3(.97, .96, .93), smoothstep(.72, .9, cov.g)), .34);
}
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  // the floor below sea level: pinkish mud, and salt in patches that are widest on the lowest ground. Drawn: the aerial image does not tell salt from pale mud.
  float pan = smoothstep(-50., -70., y) * (1. - smoothstep(.004, .02, steep)), salt = smoothstep(.56, .66, fbm(p / 2600.) * .7 + fbm(p / 500. + 9.) * .2 + smoothstep(-70., -85., y) * .2);
  c = mix(c, mix(vec3(.76, .64, .56), vec3(.97, .96, .93), salt) * (.84 + .18 * sun), pan * .8);
  // in the lake's time the country was cooler and wetter: sage and grass on the fans, woods lower on the mountains
  float wet = uTime.y; if (wet > 0.) { float grow = wet * (1. - smoothstep(.2, .5, steep)) * smoothstep(.3, .62, fbm(p / 420.) + smoothstep(300., 1900., y) * .3); c = mix(c, mix(vec3(.60, .62, .44), vec3(.33, .42, .30), smoothstep(900., 2100., y + 300. * (fbm(p / 700.) - .5))) * (.66 + .4 * sun), grow * .62); }
  // before the valley: dry grass and brush over low hills, pale mud around a shallow lake
  float k = uTime.z; if (k > 0.) {
    vec3 land = mix(vec3(.74, .68, .52), vec3(.64, .63, .45), smoothstep(.3, .7, fbm(p / 3800. + 3.))); land = mix(land, vec3(.78, .71, .58), smoothstep(.45, .75, fbm(p / 600.)) * .35);
    float in0 = pond(p); land = mix(land, vec3(.88, .83, .70), smoothstep(-.3, 0., in0)); land *= .70 + .36 * sun;
    land = mix(land, mix(vec3(.47, .68, .66), vec3(.20, .46, .60), smoothstep(.02, .3, in0)), smoothstep(0., .03, in0));
    c = mix(c, land, smoothstep(0., .6, k));
  }
  return c;
}`,
};
