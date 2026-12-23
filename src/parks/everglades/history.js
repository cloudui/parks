// What stood in the Everglades before: the same ground with the sea at other heights, and fresh water on it or not. Only today's ground is measured.
import { sample } from '../../land/data.js';

/** UTM zone 17. */
export const ORIGIN = { e: 510000, n: 2819500 };

/** The park is 70 miles across and a few feet high, so it is drawn as a model: 1 meter in the drawing is SCALE meters on the ground, and heights are then
 *  stretched STRETCH times down to KNEE meters below the sea and DEEP times below that. The terrain script builds the ground with these. */
export const SCALE = 5, STRETCH = 60, KNEE = -8, DEEP = 2;
export const stretch = (z) => z > KNEE ? z * STRETCH : KNEE * STRETCH + (z - KNEE) * DEEP;

/** The old sheet of fresh water is drawn from the ground alone: the `sheet` layer (scripts/terrain/everglades.mjs) is its surface, and ground lower than that is wet.
 *  LAKE: Lake Okeechobee's south shore, in km north of the origin. FARMS: how many km of the sheet's north end are drawn as farmland today, which makes about
 *  the published area of the farms. All of this is a drawing: docs/facts/everglades.md says what it rests on. */
const LAKE = 131, FARMS = 50;
const f = (v) => v.toFixed(1);

/** A moment is { sea, marsh, built, dry }: the height of the sea in meters above today's; 0..1 for how far fresh water has spread over the land;
 *  0..1 for the farms, cities and levees of today; and 0..1 for the dry country of the last ice age. */
export const HISTORY = {
  layers: ['natural', 'sheet', null, null], top: 1200, scale: SCALE, water: true, dry: -1e9, trees: false, sun: [.42, .60, .50],
  time: (t) => [0, t.marsh ?? 0, t.built ?? 0, t.dry ?? 0], lakeY: (t) => stretch(t.sea ?? 0), icy: () => false, iceAt: () => -1e9,
  shows: (id, ok, { t }) => ok && (t.built ?? 1) > .5,
  here: (t) => (t.built ?? 1) > .98 ? '' : (t.sea ?? 0) > 1 ? 'The sea is laid over today’s ground. The sea floor of that time lay lower.' : (t.dry ?? 0) > .3 ? 'Today’s ground with the sea drawn lower. What grew here is a guess.' : 'Where the water stood is drawn from the lie of the ground, not from a map of the time.',
  groundAt(L, x, z) { const c = L.core; return sample(x > c.x && z > c.z && x < c.x + c.w * c.cell && z < c.z + c.h * c.cell ? c : L.far, x, z); },
  palette: /* glsl */`
vec3 skyWash(float up, vec3 haze, vec3 sky) {
  vec3 low = mix(vec3(.80, .88, .92), vec3(.93, .95, .94), smoothstep(-.2, .02, up));
  low = mix(low, vec3(.56, .79, .94), smoothstep(.01, .2, up));
  return mix(low, vec3(.22, .50, .82), smoothstep(.1, .46, up));
}
vec3 air(vec3 c, float d, vec3 haze) { return mix(c, vec3(.84, .90, .93), 1. - exp(-.3 * d * d * d)); }   // thin: the straight-down view is from a long way up
vec3 iceWash(float shade, float crevasse, float rubble, float interior) { return vec3(1.); }
vec3 pine(float seed, float y, float side, float lit) { return vec3(.2, .4, .2); }
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  vec3 green = mix(vec3(.13, .33, .21), vec3(.40, .56, .30), smoothstep(.1, .5, tone));
  return mix(ground, green, trees * .9) * (.72 + .34 * sun) * (.7 + .3 * open);
}
`,
  glsl: /* glsl */`
#define WIDE_WATER
#define WATER_WASH
vec3 waterWash(float deep, vec2 p, float g) {
  float d = deep < ${(-KNEE * STRETCH).toFixed(1)} ? deep / ${STRETCH.toFixed(1)} : ${(-KNEE).toFixed(1)} + (deep - ${(-KNEE * STRETCH).toFixed(1)}) / ${DEEP.toFixed(1)};   // meters of water, roughly
  vec3 c = mix(vec3(.78, .90, .82), vec3(.40, .76, .72), smoothstep(.05, 1., d)); c = mix(c, vec3(.18, .58, .70), smoothstep(1., 4., d));
  c = mix(c, vec3(.10, .42, .66), smoothstep(4., 11., d)); return mix(c, vec3(.05, .22, .50), smoothstep(12., 90., d));
}
float baseGround(vec4 s, vec2 p, float g) { return g; }
float oldGround(vec4 s, vec2 p) { return -9000.; }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return 0.; }
float bare(vec2 p, vec4 s, float y, float r) { return 0.; }
vec3 rockPale() { return vec3(.66, .70, .50); }
vec3 rockDark() { return vec3(.58, .63, .45); }   // nothing here is a cliff: stretched ground only looks steep
float covTree, covLight;   // what the aerial image says about the place being drawn: openGround is asked before dress
vec4 openGround(vec2 p, vec4 cov, float old) { covTree = cov.r; covLight = cov.g; return vec4(mix(vec3(.50, .56, .36), vec3(.80, .80, .66), smoothstep(.3, .7, cov.g)), .5); }
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  vec2 q = uCoreBox.xy, w = uCoreBox.zw * uCell.x; bool mid = p.x > q.x + 40. && p.y > q.y + 40. && p.x < q.x + w.x - 40. && p.y < q.y + w.y - 40.;   // where there is an aerial image
  float h = s.x / ${f(STRETCH)}, sea = uLakeY / ${f(STRETCH)}, north = -p.y * ${f(SCALE)} / 1000., marsh = uTime.y, built = uTime.z, dry = uTime.w, shade = .74 + .32 * sun, photo = mid ? built : 0.;
  // today, in the middle: the aerial image says what is there. Pale and bright is rock, marl or a city.
  if (photo > 0.) c = mix(c, vec3(.80, .79, .74) * shade, photo * smoothstep(.50, .66, covLight) * .7);
  // before the farms and cities, and around the middle: pine and prairie on the higher ground. A guess at what grew there.
  c = mix(c, mix(vec3(.58, .64, .40), vec3(.36, .50, .30), smoothstep(.4, .65, fbm(p / 500. + 11.))) * shade, (1. - photo) * step(0., y));
  // sea floor that the sea has left: land like the rest
  if (y < 0.) c = mix(c, mix(vec3(.60, .64, .42), vec3(.74, .72, .54), smoothstep(.3, .7, fbm(p / 900.))) * shade, smoothstep(0., -6., y));
  // the last ice age: dry grassland with scattered trees, and bare pale rock. What grew here is a guess.
  if (dry > 0.) { vec3 land = mix(vec3(.78, .72, .52), vec3(.62, .62, .40), smoothstep(.35, .65, fbm(p / 700. + 4.))); land = mix(land, vec3(.86, .83, .72), smoothstep(.55, .7, fbm(p / 260.)) * .6); c = mix(c, land * shade, dry); }
  // fresh water on the land: wherever the ground is lower than the sheet's surface. Deepest in the long hollows, the sloughs; sawgrass on the rest.
  float deep = s.y / ${f(STRETCH)} - h - (1. - marsh) * .9, wet = smoothstep(-.12, .2, deep) * step(.01, marsh) * smoothstep(.1, .4, h - sea);
  if (wet > 0.) {
    float streak = fbm(vec2(p.x / 70., p.y / 520.)), slough = smoothstep(.2, .8, deep + (streak - .5) * .6);
    vec3 grass = mix(vec3(.70, .68, .40), vec3(.56, .62, .36), smoothstep(.3, .7, fbm(p / 400. + 2.))), water = mix(vec3(.36, .47, .40), vec3(.20, .32, .32), slough);
    vec3 sheet = mix(grass, water, slough * .75); sheet = mix(sheet, vec3(.15, .32, .19), smoothstep(.71, .76, fbm(vec2(p.x / 45., p.y / 110.) + 7.)) * (1. - slough * .5));   // tree islands, longer than wide
    // today, in the middle, the aerial image already shows the marsh: leave it, a little wetter. Around it, and before the canals, the sheet is drawn.
    float farm = built * (mid ? 0. : smoothstep(${f(LAKE - FARMS - 3)}, ${f(LAKE - FARMS)}, north));
    c = mix(c, sheet * shade, wet * (1. - photo * .85) * (1. - farm));
    if (farm > 0.) { vec2 g = fract(p / vec2(330., 160.)); float field = fbm(floor(p / vec2(330., 160.)) * 3.7); c = mix(c, mix(vec3(.34, .30, .22), vec3(.46, .56, .30), smoothstep(.35, .65, field)) * shade * (.9 + .1 * step(.06, min(g.x, g.y))), wet * farm); }
  }
  // the tidal fringe: mangroves where the land is only just above the sea
  c = mix(c, vec3(.20, .36, .25) * shade, (1. - dry) * (1. - photo) * smoothstep(.4, .15, h - sea) * step(sea, h) * step(-20., sea) * .9);
  return c;
}`,
};
