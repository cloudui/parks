// What stood at Crater Lake before: the mountain, the empty hole it left, and the water. How each surface was made is in
// scripts/terrain/crater-lake.mjs. The GLSL and groundAt say the same thing twice: change both or neither.
import { sample } from '../../land/data.js';

/** UTM zone 10. */
export const ORIGIN = { e: 573000, n: 4755000 };

/** Height of the lake today, in the elevation data. Below DRY there is no water to draw: it is the floor of the new hole. */
export const LAKE = 1882, DRY = 1050;
const SINK = 2700;   // how far the mountain has to drop to be gone, in meters

/** Two volcanoes that grew under water and never showed. Merriam Cone is held well below the lake while that is low. The dome of the last eruption, about
 *  4,800 years ago, sits on the slope of Wizard Island: until the lake is nearly full there is only the slope. Each is [x, z in the scene, reach in full, reach at all]. */
const CONE = [580, -1860, 700, 950], DOME = [-2070, 420, 330, 430], SLOPE = [1727, 0.22];

/** A moment is { mountain: 0..1, young: 0..1, ash: 0..1, plume: 0..1, lake: meters }: how much of the mountain still stands, how much of the
 *  lava and sediment since then is in place, how buried in pumice the country is, how high the eruption column, and the lake's surface. */
export const HISTORY = {
  layers: ['mazama', 'young', 'bowl', null], top: 3800, water: true, sun: [-.42, .5, .55],
  plume: { at: [573300, 4756600], foot: 2300 },   // the first vent was on the mountain's northeast side
  time: (t) => [t.mountain, t.young, t.ash, t.plume], lakeY: (t) => t.lake > DRY + 3 ? t.lake : 0, icy: () => false,
  /** The column stands before the mountain falls, and is gone before the dust is off the page. */
  blend(t, i, f, a, b) {
    const c = (v) => Math.min(1, Math.max(0, v)), e = (v) => { v = c(v); return v * v * (3 - 2 * v); }, m = (x, y, k) => x + (y - x) * k;
    if (i === 1) { t.plume = e(f * 2.2 - 1.2); t.ash = b.ash * e(f * 2.5 - 1.5); }
    if (i === 2) { t.mountain = 1 - e(f * 1.25 - .1); t.plume = 1 - e(f * 1.5 - .5); t.ash = m(a.ash, b.ash, e(f * 1.4)); }
    if (i === 3) { t.young = m(a.young, b.young, e(f * 1.3)); }
  },
  /** How far the view has moved back to its `before` place: all the way while the mountain stands, and in again once its top is below the rim. */
  away: (t) => { const v = Math.min(1, t.mountain / .4); return v * v * (3 - 2 * v); },
  /** Young things have no label until they exist. With the lake drained, the floor is what to look at, so the rim keeps quiet. */
  shows(id, ok, { t, view, drained }) { if (drained && ['scott', 'kerr', 'llao', 'hillman'].includes(id)) return false; if (id === 'phantom' && t.lake < 1700) return false; return id === 'wizard' ? t.young > 0.75 && t.lake > 1700 && t.mountain === 0 : ok && (t.mountain === 0 || (id === 'scott' && view === 'above')); },
  here: (t) => t.mountain === 0 && t.lake < 1700 ? 'You would be near the edge of a brand-new cliff.' : '',
  groundAt(L, x, z, t) { const g = sample(L.core, x, z); if (t.mountain == null) return g; const bed = g - (sample(L.young, x, z) - 500); let y = g - (g - bed) * (1 - t.young);
    const lower = ([a, b, r0, r1], roof) => { y += (Math.max(bed, Math.min(y, roof)) - y) * Math.min(1, Math.max(0, (r1 - Math.hypot(x - a, z - b)) / (r1 - r0))); }, k = Math.min(1, Math.max(0, (t.lake - 1835) / 45));
    lower(CONE, t.lake - 26 - (LAKE - t.lake) * 1.2); lower(DOME, SLOPE[0] - SLOPE[1] * (x - DOME[0]) + 250 * k * k * (3 - 2 * k));
    return t.mountain > 0 ? Math.max(y, sample(L.mazama, x, z) - (1 - t.mountain) * SINK) : y; },
  iceAt: () => 0,
  glsl: /* glsl */`
float baseGround(vec4 s, vec2 p, float g) {
  float bed = g - (s.y - 500.), y = mix(bed, g, uTime.y);
  y = mix(y, max(bed, min(y, uLakeY > 0. ? uLakeY - 26. - (${LAKE}. - uLakeY) * 1.2 : 0.)), clamp((${CONE[3]}. - length(p - vec2(${CONE[0]}., ${CONE[1]}.))) / ${CONE[3] - CONE[2]}., 0., 1.));
  y = mix(y, max(bed, min(y, ${SLOPE[0]}. - ${SLOPE[1]} * (p.x - (${DOME[0]}.)) + 250. * smoothstep(1835., 1880., uLakeY))), clamp((${DOME[3]}. - length(p - vec2(${DOME[0]}., ${DOME[1]}.))) / ${DOME[3] - DOME[2]}., 0., 1.));
  return y;
}
float oldGround(vec4 s, vec2 p) { return s.x - (1. - uTime.x) * ${SINK}.; }
float iceTop(vec4 s, vec2 p) { return 0.; }
float oldTrees(vec2 p, float y) { return smoothstep(.35, .6, fbm(p / 230.)) * .9 * smoothstep(2480., 2250., y + 160. * (fbm(p / 300.) - .5)); }
float bare(vec2 p, vec4 s, float y, float r) { return max(step(r, uTime.z * 1.1), s.z > 520. && (y < uLakeY + 1. || (s.y > 512. && uLakeY < 1866.)) ? 1. : 0.); }
vec3 rockPale() { return vec3(.90, .85, .79); }
vec3 rockDark() { return vec3(.73, .67, .63); }
// dark lava, pale pumice, and green only where the aerial image shows leaves
vec4 openGround(vec2 p, vec4 cov, float old) {
  vec3 today = mix(mix(vec3(.50, .465, .445), vec3(.85, .80, .72), smoothstep(.16, .46, cov.g)), vec3(.70, .74, .58), smoothstep(.27, .36, cov.r) * .7);
  return vec4(mix(today, mix(vec3(.76, .735, .62), vec3(.70, .655, .61), smoothstep(.35, .65, fbm(p / 380.))), old), mix(.30, .22, old));
}
vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old) {
  // a high volcano in cold country keeps snow and ice near the top
  float snow = old * smoothstep(2550., 3000., y + 420. * (fbm(p / 420.) - .5)) * (1. - smoothstep(.30, .52, steep)); c = mix(c, vec3(.95, .965, .96) * (.74 + .3 * sun), snow * .95);
  // pumice and ash: pale, deepest on flat ground
  float ash = uTime.z * (1. - smoothstep(.16, .55, steep) * .75); c = mix(c, mix(vec3(.80, .765, .715), vec3(.70, .655, .61), fbm(p / 340.)) * (.62 + .45 * sun), ash * (.55 + .45 * smoothstep(0., .5, trees)));
  // inside the new hole everything is raw: broken rock on the walls, rubble on the floor. The same bare rock shows today below the waterline
  float raw = s.z > 505. ? (1. - old) * max(uTime.z, smoothstep(1892., 1868., y)) : 0.;
  if (raw > 0.) { float bed = noise(vec2(y / 38., fbm(p / 900.) * 5.)); vec3 r = mix(vec3(.68, .60, .54), vec3(.47, .415, .40), smoothstep(.3, .7, fbm(p / 240.) + (bed - .5) * .35 * smoothstep(.12, .3, steep))); c = mix(c, r * (.52 + .62 * sun), raw * .82); }
  // the drained floor: pale where it is high and slate where it is deep, with a line every 200 feet down, so that its volcanoes can be read
  if (uDrain > 0. && s.z > 505. && y < ${LAKE}.) {
    float up = (y - 1290.) / 592., down = (${LAKE}. - y) / 60.96, tilt = sqrt(max(0., 1. - pow(1. - steep, 2.))) / max(.2, 1. - steep);
    vec3 r = mix(mix(vec3(.41, .475, .495), vec3(.66, .64, .57), smoothstep(0., .5, up)), vec3(.93, .87, .76), smoothstep(.45, 1., up)); c = r * (.40 + .85 * sun);
    float off = abs(fract(down + .5) - .5) * 60.96; c = mix(c, vec3(.16, .23, .26), (1. - smoothstep(6., 16., off / max(tilt, .02))) * smoothstep(.03, .09, tilt) * .5);
  }
  return c;
}`,
};
