// The shaders that draw the land, the ice and the water. Heights come from textures, so one flat grid serves every moment in time.
// What stood there before is not in here: each park's history.js supplies the functions listed under HISTORY.

const COMMON = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D uCore, uFar, uSoft;      // uSoft: the park's four drawn surfaces
uniform vec4 uCoreBox, uFarBox, uSoftBox;  // x, z, cells across, cells down
uniform sampler2D uFlow;                    // distance from the middle of the valley, distance along it, distance from a stripe of rubble
uniform vec3 uCell;                        // meters per cell: core, far, soft
uniform vec4 uTime;                        // four numbers that say what moment it is; history.js says what they mean
uniform float uLakeY;                      // the height of the lake's surface
uniform float uDrain;                      // meters of water let out of it, today only
uniform float uFillEase;
float gNow;                               // in the fragment shader: today's ground under the spot being colored, for dress() to measure a fill or a sea against
vec4 soft4(vec2 p) {
  vec2 q = clamp((p - uSoftBox.xy) / uCell.z - 0.5, vec2(0.), uSoftBox.zw - 1.001); ivec2 i = ivec2(q); vec2 f = q - vec2(i);
  return mix(mix(texelFetch(uSoft, i, 0), texelFetch(uSoft, i + ivec2(1, 0), 0), f.x), mix(texelFetch(uSoft, i + ivec2(0, 1), 0), texelFetch(uSoft, i + ivec2(1, 1), 0), f.x), f.y);
}
// fades the drawn surfaces out toward the edge of the detailed box, so they meet the country around it
float inside(vec2 p) { vec2 a = (p - uSoftBox.xy) / (uSoftBox.zw * uCell.z); vec2 d = min(a, 1. - a) * vec2(22., 13.); return smoothstep(0.05, 1.1, min(d.x, d.y)); }
vec3 flowAt(vec2 p) { return texture(uFlow, (p - uSoftBox.xy) / (uSoftBox.zw * uCell.z)).xyz; }
float smax(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (a - b) / k, 0., 1.); return mix(b, a, h) + k * h * (1. - h); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = 0., w = .5; for (int i = 0; i < 4; i++) { a += w * noise(p); p = p * 2.03 + 17.; w *= .5; } return a / .9375; }
`;

/* HISTORY, from the park's history.js. s is the four drawn surfaces at p, g is today's ground there.
   float baseGround(vec4 s, vec2 p, float g)   today's ground, less anything that is younger than this moment
   float oldGround(vec4 s, vec2 p)             ground that has since gone; it shows wherever it stands above baseGround
   float iceTop(vec4 s, vec2 p)                the top of the ice, or under 520 where there is none
   float oldTrees(vec2 p, float y)             how wooded the ground that has gone is drawn, 0 to 1
   float bare(vec2 p, vec4 s, float y, float r)   1 where a tree standing today (r is its own random number) was not there
   vec3 rockPale(), rockDark()                 the two washes the rock is colored with
   vec4 openGround(vec2 p, vec4 cov, float old)   the wash for gentle, treeless ground, and how steep it may get; cov is leaves, brightness, warmth
   vec3 dress(vec3 c, vec2 p, vec4 s, float y, float steep, float sun, float trees, float old)   snow, ash, shallow water, laid over the land
   #define WIDE_PAST                           optional: the past reaches into the country around, so baseGround and oldGround shape that too
   #define WARP, vec2 warp(vec2 p)             optional: where today's ground is read from, to draw a cliff where it stood before it wore back
   #define BROADLEAF                           optional, in glsl and in palette: trees are drawn round, not as conifers
   #define WIDE_WATER                          optional, with history.water: the water is a sea or a long lake, over the country around too and on to the horizon
   #define WATER_WASH, vec3 waterWash(float deep, vec2 p, float g)   optional: the water's own color, from its depth and the height of the ground under it */
const shared = (history) => COMMON + history;

// A park can supply these washes in history.palette. Use the same air for the trees and the ground beneath them.
const PALETTE = /* glsl */`
vec3 skyWash(float up, vec3 haze, vec3 sky) { return mix(haze, sky, smoothstep(-.02, .42, up)); }
vec3 air(vec3 c, float d, vec3 haze) { return mix(c, haze, 1. - exp(-pow(d, 1.25))); }
vec3 iceWash(float shade, float crevasse, float rubble, float interior) {
  vec3 c = mix(vec3(.925, .955, .955), vec3(.70, .83, .875), shade);
  return mix(mix(c, vec3(.36, .56, .66), crevasse * .8), vec3(.50, .49, .47), rubble * .62);
}
vec3 pine(float seed, float y, float side, float lit) {
  vec3 a = mix(vec3(.47, .60, .50), vec3(.57, .66, .50), seed), b = vec3(.20, .32, .31);
  return mix(b, mix(a, b, side * .85), .45 + .55 * lit);
}
vec3 wash(vec3 ground, float trees, float sun, float open, float tone, float streak) {
  vec3 c = mix(ground, vec3(.52, .635, .545), trees * .92);
  float shade = 1. - clamp(sun * 1.05 + .12, 0., 1.);
  return mix(c, c * vec3(.56, .64, .74), smoothstep(.25, .95, shade) * .85) * (.80 + .2 * open);
}
`;

export const landVert = (history) => shared(history) + /* glsl */`
in vec3 position; in vec4 tile;            // tile: west, north, size in meters, skirt depth
uniform mat4 viewMatrix, projectionMatrix;
uniform float uLayer;                      // 0 the core, 1 the far country, 2 ice over the core
out vec3 vPos; out float vToday; out float vOld;
void main() {
  vec2 p = tile.xy + position.xz * tile.z; float y;
  if (uLayer == 1.) {
    ivec2 i = ivec2(clamp((p - uFarBox.xy) / uCell.y - 0.5 + 0.01, vec2(0.), uFarBox.zw - 1.)); y = texelFetch(uFar, i, 0).r; vToday = y; vOld = 0.;
#ifdef WIDE_PAST
    vec4 s = soft4(p); y = baseGround(s, p, y); vToday = y; vOld = oldGround(s, p); if (uTime.x > 0.) y = smax(y, vOld, 30.) - .5 * smoothstep(.5, 1., uTime.x);   // half a meter under the detailed land: see the cut-out in the fragment shader
    // while the past shows, the outer tenth of the country is drawn out to the horizon at the old ground's level, so a plain or a sea does not end at the edge of the data
    vec2 mid = uFarBox.xy + uFarBox.zw * uCell.y * .5, off = (p - mid) / (uFarBox.zw * uCell.y * .5); if (uTime.x > 0.) { float reach = smoothstep(0., .5, uTime.x) * smoothstep(.9, 1., max(abs(off.x), abs(off.y))); p = mid + (p - mid) * (1. + 4. * reach * reach); y = mix(y, vOld, reach); }   // eased in over the outer tenth: a sudden step opens gaps between tiles
#endif
  }
  else {
    vec2 from = p;
#ifdef WARP
    from = warp(p);
#endif
    ivec2 i = ivec2(clamp((from - uCoreBox.xy) / uCell.x - 0.5 + 0.01, vec2(0.), uCoreBox.zw - 1.)); float g = texelFetch(uCore, i, 0).r;
    vec4 s = soft4(p); g = baseGround(s, p, g); vToday = g; float o = oldGround(s, p); vOld = o;
    y = uTime.x > 0. ? smax(g, o, 30.) : g;
    if (uLayer == 2.) y = iceTop(s, p);
  }
  y -= position.y * tile.w;
  vPos = vec3(p.x, y, p.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.);
}`;

export const landFrag = (history, palette = PALETTE) => shared(history) + palette + /* glsl */`
in vec3 vPos; in float vToday; in float vOld;
uniform float uLayer, uLook, uClock, uGlow, uAir;
uniform sampler2D uShade, uCover, uCoverFar;     // uShade: normal x, normal z, openness to the sky, sunlit
uniform vec3 uSun, uEye, uSky, uHaze; uniform vec4 uMark;  // uMark: x, y, z, radius of the chosen landmark
layout(location = 0) out vec4 color; layout(location = 1) out vec4 info;
// a pattern laid on a wall from whichever side faces it, so nothing smears down the cliffs
float wall(vec3 p, vec3 n, vec2 f) { vec2 w = pow(abs(n.xz) + .001, vec2(4.)); w /= w.x + w.y; return fbm(vec2(p.z, p.y) * f) * w.x + fbm(vec2(p.x + 400., p.y) * f) * w.y; }
void main() {
  vec2 p = vPos.xz; vec3 n; vec4 cov; float open = 1., lit = 1., far = distance(vPos, uEye);
  vec2 inCore = (p - uCoreBox.xy) / (uCoreBox.zw * uCell.x);
  bool core = inCore.x > .001 && inCore.y > .001 && inCore.x < .999 && inCore.y < .999;
#ifdef WIDE_PAST
  // seen from low over a flat past, a pixel can fall between the edge of the detailed land and this cut-out, and the outline pass inks around the pinhole;
  // so while the past shows, the country around reaches 150 meters in under the detailed land (the vertex shader sets it half a meter lower there, so the two never fight)
  vec2 lap = 150. / (uCoreBox.zw * uCell.x) * smoothstep(.5, 1., uTime.x), rim = min(inCore, 1. - inCore);
  if (uLayer == 1. && rim.x > max(lap.x, .001) && rim.y > max(lap.y, .001)) discard;
#else
  if (uLayer == 1. && core) discard;
#endif
  vec4 s = soft4(p); float ice = iceTop(s, p), old = 0.;
#ifdef WARP
  if (core) inCore = (warp(p) - uCoreBox.xy) / (uCoreBox.zw * uCell.x);
#endif
  if (uLayer == 1.) {
    n = normalize(cross(dFdy(vPos), dFdx(vPos))); if (n.y < 0.) n = -n;
    cov = texture(uCoverFar, (p - uFarBox.xy) / (uFarBox.zw * uCell.y));
#ifdef WIDE_PAST
    if (uTime.x > 0.) old = smoothstep(-25., 25., vOld - vToday);
#endif
  } else {
    vec4 sh = texture(uShade, inCore); n = vec3(sh.x * 2. - 1., 0., sh.y * 2. - 1.); n.y = sqrt(max(.0001, 1. - dot(n.xz, n.xz))); open = sh.z; lit = sh.w;
    cov = texture(uCover, inCore);
    if (uTime.x > 0.) {
      float e = 40.; vec4 a = soft4(p - vec2(e, 0)), b = soft4(p + vec2(e, 0)), c = soft4(p - vec2(0, e)), d = soft4(p + vec2(0, e));
      vec3 m = normalize(vec3(oldGround(a, p) - oldGround(b, p), 2. * e, oldGround(c, p) - oldGround(d, p)));
      m = normalize(m + vec3(fbm(p / 170.) - .5, 0., fbm(p / 170. + 9.) - .5) * .35);
#ifdef WIDE_PAST
      m = normalize(cross(dFdy(vPos), dFdx(vPos))); if (m.y < 0.) m = -m;   // this park's old ground is drawn by place, not only from its surfaces, so its slope is read off the picture
#endif
      old = smoothstep(-25., 25., vOld - vToday); n = normalize(mix(n, m, old)); open = mix(open, .85, old); lit = mix(lit, 1., max(old, min(1., uTime.x) * .7));
    }
    if (uLayer == 2.) {
      if (vPos.y < max(vToday, uTime.x > 0. ? vOld : 0.) + .5 || ice < 520.) discard;
      float e = 60.; vec3 m = vec3(iceTop(soft4(p - vec2(e, 0)), p) - iceTop(soft4(p + vec2(e, 0)), p), 2. * e, iceTop(soft4(p - vec2(0, e)), p) - iceTop(soft4(p + vec2(0, e)), p));
      m.xz = clamp(m.xz, -80., 80.); n = normalize(m);
    }
  }
  float steep = 1. - n.y, cliff = smoothstep(.28, .5, steep);
  float sun = max(0., dot(n, uSun)) * lit, sky = open * (.6 + .4 * n.y);
  float trees = smoothstep(.30, .46, cov.r) * (1. - cliff * .75), tone = cov.g; trees = mix(trees, oldTrees(p, vPos.y) * (1. - cliff), old);
  float grain = fbm(p / 14.), near = exp(-far / 5000.);
  // granite: pale, streaked down the walls, stained where water runs
  float streak = wall(vPos, n, vec2(1. / 26., 1. / 210.)), crack = wall(vPos, n, vec2(1. / 9., 1. / 60.)), band = wall(vPos, n, vec2(1. / 130., 1. / 420.));
  float mark = 0.; if (uMark.w > 0.) { float d = distance(vPos * vec3(1., .8, 1.), uMark.xyz * vec3(1., .8, 1.)); mark = 1. - smoothstep(uMark.w * .75, uMark.w, d); }
  vec3 c;
  if (uLayer == 2.) {
    // crevasses open across the flow and bow downhill in the middle, where ice moves fastest; rubble rides along in stripes
    vec2 w = flowAt(p).xy; float bow = w.y * 4. + w.x * w.x / 2600., wob = fbm(p / 260.) * 90., thin = 1. + far / 2600.;
    float gate = smoothstep(.50, .66, fbm(p / 700. + 3.)), cr = abs(fract((bow + wob) / 95.) - .5) * 2.; cr = smoothstep(.10 * thin, .02, cr) * gate * smoothstep(9000., 2500., far) * smoothstep(.35, .5, noise(p / 120.));
    float rub = smoothstep(46., 14., flowAt(p + (vec2(fbm(p / 420.), fbm(p / 420. + 7.)) - .5) * 150.).z + (fbm(p / 60.) - .5) * 30.); rub *= .45 + .55 * smoothstep(.35, .6, fbm(p / 40.));
    float shade = clamp((1. - sun) * .8 + .35 * smoothstep(.45, .7, fbm(p / vec2(420., 200.))), 0., 1.);
    c = iceWash(shade, cr, rub, inside(p));
  } else if (uLook == 1.) {
    vec3 rock = mix(vec3(.66, .635, .60), vec3(.80, .775, .735), smoothstep(.3, .7, band)) * (.78 + .34 * smoothstep(.2, .7, streak)); rock = mix(rock, vec3(.34, .33, .33), cliff * smoothstep(.60, .74, streak) * .55);
    rock *= mix(1., .75 + tone * .55, (1. - cliff) * .8);
    vec3 wood = mix(vec3(.10, .17, .105), vec3(.21, .27, .145), grain) , grass = vec3(.47, .47, .29);
    c = mix(mix(rock, mix(grass, rock, smoothstep(.45, .75, tone)), (1. - cliff) * (1. - smoothstep(.03, .10, steep)) * .7), wood, trees);
    c *= sky * vec3(.50, .58, .70) + sun * vec3(1.12, 1.0, .82);
  } else if (uLook == 2.) {
    c = cov.ggg * vec3(1.05, 1., .92); c = mix(c, vec3(.2, .27, .15), trees * .6); c *= .45 + .8 * sun;
  } else {
    // the survey plate: flat washes with ink laid over them, the ink heavier in shade
    vec3 rock = mix(rockPale(), rockDark(), smoothstep(.35, .7, band));
    vec4 flat_ = openGround(p, cov, old);
    vec3 ground = mix(rock, flat_.rgb, (1. - cliff) * (1. - smoothstep(.03, flat_.a, steep)) * (old > .5 ? 1. : smoothstep(.85, .45, tone)));
    c = wash(ground, trees, sun, open, tone, mix(.5, streak, cliff));
    float shade = 1. - clamp(sun * 1.05 + .12, 0., 1.);
    float hatch = smoothstep(.50 + .16 * (1. - shade), .66 + .16 * (1. - shade), crack) * cliff + smoothstep(.56, .7, streak) * cliff * .5;
    float tuft = trees * smoothstep(.46, .66, fbm(p / 7.)) * near;
    c = mix(c, vec3(.13, .19, .22), clamp(hatch * (.28 + .5 * shade) + tuft * .4, 0., .85));
  }
  gNow = vToday; if (uLayer != 2.) c = dress(c, p, s, vPos.y, steep, sun, trees, old);
  c = mix(c, mix(c, uLook == 0. ? vec3(1., .62, .30) : vec3(1., .72, .42), .42), mark * uGlow);
  c = air(c, far / uAir, uHaze);
  color = vec4(c, 1.); info = vec4(n * .5 + .5, uLayer == 2. ? .5 : 1.);
}`;

export const QUAD_VERT = /* glsl */`in vec3 position; out vec2 uv; void main() { uv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

/** The last pass: sky behind, ink along the outlines, and the paper's grain. */
export const finishFrag = (palette = PALETTE) => /* glsl */`
precision highp float; in vec2 uv; out vec4 color;
${palette}
uniform sampler2D tColor, tInfo, tDepth; uniform vec2 uPx; uniform float uNear, uFarZ, uLook, uInk, uFov, uPitch; uniform vec3 uSky, uHaze;
float depth(vec2 q) { float d = texture(tDepth, q).r; return d >= 1. ? 1e6 : uNear * uFarZ / (uFarZ - d * (uFarZ - uNear)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float d = depth(uv); vec3 c = texture(tColor, uv).rgb;
  float up = uPitch + (uv.y - .5) * uFov;
  if (d > 9e5) c = skyWash(up, uHaze, uSky);
  float l = depth(uv - vec2(uPx.x, 0)), r = depth(uv + vec2(uPx.x, 0)), t = depth(uv + vec2(0, uPx.y)), b = depth(uv - vec2(0, uPx.y));
  // an outline where the ground jumps to something much farther away
  float jump = max(max(l, r), max(t, b)) / d - 1.; float line = smoothstep(.05, .22, jump) * smoothstep(9e5, 1e5, d);
  vec3 n = texture(tInfo, uv).xyz, m = texture(tInfo, uv + uPx).xyz; line = max(line, smoothstep(.22, .5, distance(n, m)) * .35 * smoothstep(9000., 1500., d) * step(d, 9e5));
  c = mix(c, vec3(.12, .18, .21), line * uInk * exp(-d / 30000.));
  if (uLook == 0.) c *= .985 + .03 * hash(floor(gl_FragCoord.xy));
  color = vec4(c, 1.);
}`;

/** Trees: small upright cards, one per place where the aerial image shows leaves, drawn as conifers of about 35 meters (or round crowns: BROADLEAF). */
export const treeVert = (history) => shared(history) + /* glsl */`
in vec3 position; in vec4 tree;            // tree: x, z, height, a random number
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uEye;
out vec2 vUv; out float vRnd, vFar, vLit; out vec3 vPos; uniform sampler2D uShade;
void main() {
  vec2 p = tree.xy, from = p;
#ifdef WARP
  from = warp(p);
#endif
  vec2 q = clamp((from - uCoreBox.xy) / uCell.x - 0.5, vec2(0.), uCoreBox.zw - 1.001); ivec2 i = ivec2(q); vec2 f = q - vec2(i);
  float g = mix(mix(texelFetch(uCore, i, 0).r, texelFetch(uCore, i + ivec2(1, 0), 0).r, f.x), mix(texelFetch(uCore, i + ivec2(0, 1), 0).r, texelFetch(uCore, i + ivec2(1, 1), 0).r, f.x), f.y);
  vec4 s = soft4(p); g = baseGround(s, p, g); float y = g; if (uTime.x > 0.) y = smax(g, oldGround(s, p), 30.);
  float gone = max(step(y - 40., iceTop(s, p)), bare(p, s, y, tree.w));
  float far = distance(vec3(p.x, y, p.y), uEye), h = tree.z * (1. - gone);
  vec2 side = normalize(vec2(uEye.z - p.y, p.x - uEye.x));
  float wide = .36;
#ifdef BROADLEAF
  wide = .62; h *= .8;
#endif
  vPos = vec3(p.x + side.x * position.x * h * wide, y - 2. + position.y * h, p.y + side.y * position.x * h * wide);
  vUv = position.xy; vRnd = tree.w; vFar = far; vLit = texture(uShade, (p - uCoreBox.xy) / (uCoreBox.zw * uCell.x)).w;
  gl_Position = gone > .5 || far < 300. ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(vPos, 1.);
}`;
export const treeFrag = (palette = PALETTE) => /* glsl */`
precision highp float; uniform float uAir; in vec2 vUv; in float vRnd, vFar, vLit; in vec3 vPos; uniform float uLook; uniform vec3 uHaze;
${palette}
layout(location = 0) out vec4 color; layout(location = 1) out vec4 info;
void main() {
  float y = vUv.y, w = (1. - y) * (.80 + .20 * abs(sin(y * (16. + vRnd * 9.) + vRnd * 6.))) * smoothstep(0., .1, y); w = max(w, .07 * step(y, .14));
#ifdef BROADLEAF
  // a rounded crown on a short trunk, lumpy at the edge
  w = y < .2 ? .07 : sqrt(max(0., 1. - pow((y - .6) / .4, 2.))) * (.86 + .14 * sin(y * (21. + vRnd * 8.) + vRnd * 6.));
#endif
  if (abs(vUv.x) > w) discard;
  float side = smoothstep(-.35, .45, vUv.x / max(w, .05) + (vRnd - .5) * .3);
  vec3 c = pine(vRnd, y, side, vLit);
  if (uLook == 1.) c = mix(vec3(.05, .09, .06), vec3(.17, .24, .13), (1. - side * .85) * (.45 + .55 * vLit));
  color = vec4(air(c, vFar / uAir, uHaze), 1.); info = vec4(.5, 1., .5, 1.);
}`;

/** The lake: one flat sheet at its own height, clear in the shallows and deep blue past them. With WIDE_WATER it is a sea: it covers the country around
 *  as well, and runs on past the edge of the data to the horizon. */
export const waterVert = (history) => shared(history) + /* glsl */`
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; out vec3 vPos;
void main() {
  vPos = vec3(uCoreBox.xy + position.xz * uCoreBox.zw * uCell.x, uLakeY - uDrain).xzy;
#ifdef WIDE_WATER
  vPos.xz = uFarBox.xy + (position.xz * 5. - 2.) * uFarBox.zw * uCell.y;
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.);
}`;
export const waterFrag = (history) => shared(history) + /* glsl */`
in vec3 vPos; uniform vec3 uEye, uSky, uHaze; uniform float uAir; uniform vec4 uMark;
layout(location = 0) out vec4 color; layout(location = 1) out vec4 info;
float smooth4(sampler2D t, vec2 q) { ivec2 i = ivec2(q); vec2 f = q - vec2(i); return mix(mix(texelFetch(t, i, 0).r, texelFetch(t, i + ivec2(1, 0), 0).r, f.x), mix(texelFetch(t, i + ivec2(0, 1), 0).r, texelFetch(t, i + ivec2(1, 1), 0).r, f.x), f.y); }
void main() {
  vec2 p = vPos.xz; vec4 s = soft4(p);
  float g = smooth4(uCore, clamp((p - uCoreBox.xy) / uCell.x - 0.5, vec2(0.), uCoreBox.zw - 1.001));
#ifdef WIDE_WATER
  vec2 inCore = (p - uCoreBox.xy) / (uCoreBox.zw * uCell.x); bool far = min(inCore.x, inCore.y) < 0. || max(inCore.x, inCore.y) > 1.;
  if (far) g = smooth4(uFar, clamp((p - uFarBox.xy) / uCell.y - 0.5, vec2(0.), uFarBox.zw - 1.001));
#ifdef WIDE_PAST
  g = baseGround(s, p, g); if (uTime.x > 0.) g = smax(g, oldGround(s, p), 30.);
#else
  if (!far) { g = baseGround(s, p, g); if (uTime.x > 0.) g = smax(g, oldGround(s, p), 30.); }
#endif
#else
  if (s.z <= 520.) discard;
  g = baseGround(s, p, g); if (uTime.x > 0.) g = smax(g, oldGround(s, p), 30.);
#endif
  float deep = uLakeY - uDrain - g; if (deep < 0.) discard;
  float dist = distance(vPos, uEye); vec3 to = normalize(uEye - vPos);
#ifdef WATER_WASH
  vec3 c = waterWash(deep, p, g);
#else
  vec3 c = mix(vec3(.36, .69, .69), vec3(.13, .42, .64), smoothstep(1., 22., deep)); c = mix(c, vec3(.09, .27, .52), smoothstep(15., 120., deep));
#endif
  float wind = fbm(p / vec2(900., 260.)), glance = pow(1. - max(0., to.y), 4.);
  c *= .94 + .14 * wind; c = mix(c, mix(uSky, uHaze, .45), glance * .5);
#ifndef WATER_WASH
  c = mix(c, vec3(.93, .95, .93), smoothstep(1.6, .2, deep) * .55);
#endif
  float haze = 1. - exp(-pow(dist / uAir, 1.25)); color = vec4(mix(c, uHaze, haze), 1.); info = vec4(.5, 1., .5, 1.);
}`;

/** An eruption column: one tall card that faces the viewer, drawn as rolling ash. */
export const plumeVert = (history) => shared(history) + /* glsl */`
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uEye; uniform vec4 uVent; out vec2 vAt; out vec3 vPos;
void main() { vec2 to = normalize(uEye.xz - uVent.xz), side = vec2(to.y, -to.x); vAt = vec2(position.x, position.y) * vec2(9000., 17000.); vPos = vec3(uVent.x + side.x * vAt.x, uVent.y + vAt.y, uVent.z + side.y * vAt.x); gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.); }`;
export const plumeFrag = (history) => shared(history) + /* glsl */`
in vec2 vAt; in vec3 vPos; uniform float uClock; uniform vec3 uHaze;
layout(location = 0) out vec4 color; layout(location = 1) out vec4 info;
void main() {
  float y = vAt.y, up = uTime.w * 17000., w = 420. + y * .16 + 900. * smoothstep(6000., 14000., y), rise = uClock * 2600.;
  vec2 q = vec2(vAt.x, y - rise); float big = fbm(q / 1500.), fine = fbm(q / vec2(520., 420.) + 5.), x = vAt.x + (big - .5) * w * 1.1;
  float body = smoothstep(1., .72, abs(x) / w + (fine - .5) * .5), a = body * smoothstep(up, up - 1500., y + (big - .5) * 1400.); if (a < .45) discard;
  float side = clamp(.5 - x / w * .55 + (fine - .5) * 1.5 + (big - .5) * .8, 0., 1.);
  vec3 c = mix(vec3(.37, .34, .34), vec3(.83, .79, .745), side); c = mix(c, vec3(.55, .36, .28), smoothstep(1500., 0., y) * .5);
  color = vec4(mix(c, uHaze, .12), 1.); info = vec4(.5, 1., .5, 1.);
}`;

export const FALL_VERT = /* glsl */`
precision highp float; in vec3 position; in vec4 top; in vec3 foot; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uEye; uniform vec4 uTime; out vec2 vUv; out float vLong;
void main() {
  vec3 p = mix(foot, top.xyz, position.y); vec3 to = uEye - p; vec2 side = normalize(vec2(to.z, -to.x)); float w = top.w * mix(1.5, .75, position.y);
  p.xz += side * position.x * w; p += normalize(to) * min(140., length(to) * .06); vUv = position.xy; vLong = top.y - foot.y;
  gl_Position = max(uTime.x, max(uTime.y, uTime.z)) > .02 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
export const FALL_FRAG = /* glsl */`
precision highp float; in vec2 vUv; in float vLong; layout(location = 0) out vec4 color; layout(location = 1) out vec4 info;
float hash(float x) { return fract(sin(x * 91.7) * 4375.5); }
void main() { float strand = hash(floor(vUv.x * 5. + 9.)), a = smoothstep(1., .55, abs(vUv.x)) * smoothstep(0., .07, vUv.y) * (.82 + .18 * strand); color = vec4(mix(vec3(.80, .89, .92), vec3(1.), strand), a); info = vec4(.5, 1., .5, 1.); }`;
