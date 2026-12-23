// What stood at Biscayne before: the same ground and sea floor, with the sea at other heights. Only today's is measured. The sea floor of the past was not
// today's: the reef has grown, sand and mud have moved, and the rock itself was still being made 125,000 years ago. The page says so.
import { sample } from '../../land/data.js';

/** UTM zone 17. */
export const ORIGIN = { e: 578000, n: 2819000 };

/** This country is nearly flat, so heights are stretched to be seen: STRETCH times down to KNEE meters below the sea, and only DEEP times below that, so the
 *  drop into the Straits of Florida does not become a wall. The terrain script stretches the ground with this; the sea's surface is stretched with it here. */
export const STRETCH = 20, KNEE = -12, DEEP = 3;
export const stretch = (z) => z > KNEE ? z * STRETCH : KNEE * STRETCH + (z - KNEE) * DEEP;

/** A moment is { sea }: the height of the sea, in meters above today's. uTime.y says how far the moment is from today, so that today's streets and fields are not drawn into the past. */
export const HISTORY = {
  layers: ['none', null, null, null], top: 400, farTile: 6000, water: true, dry: -1e9, sun: [.42, .68, .44],
  time: (t) => [0, Math.min(1, Math.abs(t.sea ?? 0) / 2), 0, 0], lakeY: (t) => stretch(t.sea ?? 0), icy: () => false, iceAt: () => -1e9,
  // in the past only the old reef's own places keep their labels: the lights, the houses, the living reef and the mangrove shore were not there yet
  shows: (id, ok, { t }) => ok && (Math.abs(t.sea ?? 0) < .5 || id === 'elliott' || id === 'creek'),
  here: (t) => Math.abs(t.sea ?? 0) < .1 ? '' : (t.sea ?? 0) > 0 ? 'The sea is laid over today’s land and sea floor. Nobody can map the floor of that time.' : 'Today’s land and sea floor with the sea drawn lower. What grew here is a guess.',
  groundAt(L, x, z) { const c = L.core; return sample(x > c.x && z > c.z && x < c.x + c.w * c.cell && z < c.z + c.h * c.cell ? c : L.far, x, z); },
  // Sea air: a soft blue sky, white toward the horizon, and distance that pales fast.
  palette: /* glsl */`
#define BROADLEAF
vec3 skyWash(float up, vec3 haze, vec3 sky) {
  vec3 low = mix(vec3(.80, .88, .92), vec3(.93, .95, .94), smoothstep(-.2, .02, up));
  low = mix(low, vec3(.56, .79, .94), smoothstep(.01, .2, up));
  return mix(low, vec3(.22, .50, .82), smoothstep(.1, .46, up));
}
vec3 air(vec3 c, float d, vec3 haze) { return mix(c, vec3(.84, .90, .93), 1. - exp(-1.1 * pow(d, 1.3))); }
vec3 iceWash(float shade, float crevasse, float rubble, float interior) { return vec3(1.); }
vec3 pine(float seed, float y, float side, float lit) {
  vec3 dark = mix(vec3(.08, .24, .16), vec3(.11, .30, .17), seed), light = mix(vec3(.30, .50, .26), vec3(.48, .62, .30), seed);
  return mix(dark, light, (.25 + .75 * lit) * (.42 + .58 * y) * (.25 + .75 * side));
}
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  vec3 green = mix(vec3(.13, .33, .21), vec3(.40, .56, .30), smoothstep(.1, .5, tone));
  return mix(ground, green, trees * .9) * (.72 + .34 * sun) * (.7 + .3 * open);
}
`,
  glsl: /* glsl */`
#define BROADLEAF
#define WIDE_WATER
#define WATER_WASH
// clear tropical water over pale lime sand: you see the bottom until it is deep. Depths here are stretched like the land: see stretch() in history.js
vec3 waterWash(float deep, vec2 p, float g) {
  float d = deep < ${(-KNEE * STRETCH).toFixed(1)} ? deep / ${STRETCH.toFixed(1)} : ${(-KNEE).toFixed(1)} + (deep - ${(-KNEE * STRETCH).toFixed(1)}) / ${DEEP.toFixed(1)};   // meters of water, roughly
  vec3 c = mix(vec3(.80, .92, .84), vec3(.38, .78, .74), smoothstep(.1, 1.6, d)); c = mix(c, vec3(.16, .60, .70), smoothstep(1.4, 4.5, d));
  c = mix(c, vec3(.24, .52, .48), smoothstep(.46, .7, fbm(p / 1100.)) * smoothstep(.8, 2., d) * (1. - smoothstep(3., 5., d)) * .3);   // meadows of seagrass on the bay floor
  c = mix(c, vec3(.10, .44, .68), smoothstep(4., 11., d)); return mix(c, vec3(.05, .22, .50), smoothstep(12., 90., d));
}
float baseGround(vec4 s, vec2 p, float g) { return g; }
float oldGround(vec4 s, vec2 p) { return -9000.; }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return 0.; }
float bare(vec2 p, vec4 s, float y, float r) { return step(y, uLakeY + 4.); }
vec3 rockPale() { return vec3(.70, .72, .52); }
vec3 rockDark() { return vec3(.60, .64, .46); }   // nothing here is a cliff: stretched ground only looks steep
vec4 openGround(vec2 p, vec4 cov, float old) { return vec4(mix(vec3(.62, .66, .46), vec3(.86, .84, .72), smoothstep(.45, .75, cov.g)), .5); }
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  // sea floor left dry when the sea is lower than today: bare pale limestone and sand, with scrub taking hold on the higher parts
  if (y < -6.) { vec3 lime = mix(vec3(.90, .87, .76), vec3(.80, .78, .66), smoothstep(.3, .7, fbm(p / 1400.))); lime = mix(lime, vec3(.58, .64, .44), smoothstep(.4, .7, fbm(p / 900. + 5.)) * smoothstep(-700., -60., y) * .55); c = mix(c, lime * (.74 + .32 * sun), smoothstep(-6., -24., y)); }
  // before the city and the farms: the mainland and the keys in even, guessed greens, not today's streets and fields
  if (uTime.y > 0. && y >= -6.) { vec3 wild = mix(vec3(.27, .42, .25), vec3(.50, .57, .35), smoothstep(.35, .7, fbm(p / 1800.))); c = mix(c, wild * (.74 + .32 * sun), uTime.y * .9); }
  return c;
}`,
};
