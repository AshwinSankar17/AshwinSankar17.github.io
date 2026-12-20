/* Ashwin Sankar: a pop-up ride through a speaking landscape.

PAPER SPEC
BRIEF      Personal research site of a speech scientist (IIT Madras, AI4Bharat, Bodhan AI) who builds TTS / ASR for
           India's 22 scheduled languages. Asked for: papercraft, a train through a scene, proper motion direction.
           Must-not: generic low-poly toy, sky / horizon, gloss, HTML cards pretending to be the scene.
SUBJECT    A paper train of Indian Railways coaches crossing Tamil Nadu countryside near Chennai. Twist: every hill is
           cut from the envelope of a spoken word and printed with its waveform, and every coach carries the letter
           "a" in a different Indian script. The eye goes to the train first, then the hills.
STOCK      cream cardstock for pieces, quiet fibre; kraft backs
PALETTE    ground #d6caa9 / #c7b68e (dry earth, pale), paddy #a7ae6c / #8a984f, laterite #b4583a, roof tile #bf633e,
           lime wall #eadbb8, temple ochre #d6ad62, hill family #c08452 -> #d9ae78 (terracotta to ochre), palm
           #5c7b44 / #7d984d, coach ICF blue #3d5c8b + cream #efe0bc, loco maroon #8d3a31, ink #3b2516,
           accents marigold #e68a2b, kolam white #f6efdf; leak #a0602c (warm amber), haze #d5c299
LIGHT      day key #ffdcb2 3.0 from screen-left, ~48 deg up; frontal fill 0.8; leak #a0602c
LENS       fov 26, pitch 46, dist 52; sharp band ~40 % on the track; max blur 18 px; big palms blur along the bottom
FORMAT     the browser window (16:9 authored; phones get the harness's tall-frame lens)
GROUND     dry earth with watercolour washes, paddy fields (torn, rowed), a laterite road, the ballast bed + sleepers +
           rails printed, kolam dots by the houses, grass in drifts
LAYOUT     the railway is the leading line, left to right with two bends; village and temple up-screen, waveform hills
           behind them, paddy and palms on both sides, a level crossing where the road meets the line, a halt with
           its yellow board at the start
MOTION     a scroll, swipe or key sends the train to the next station: it pulls away, cruises and brakes on a
           trapezoid speed profile (~2-3 s), the camera follows half a second behind, the station board nods on
           arrival and the stop's paper sheet slides up. Pieces lie flat on the print and rise on their creases
           (8-15 % overshoot, quiver, still by ~1 s), nearest first, as the ride brings them into the right third of
           the frame; the first frame rises once at load. Wheels are paper discs on brads, turning with the distance.
LIFE       cattle egrets crossing, cloud shadows, butterflies at the marigolds
TYPES      crosses (palms, banana, neem), layered sails (waveform hills), box folds (houses, coaches, loco), layered
           relief (gopuram), cards (cows, carts, signals, boards, rocks, haystacks, bushes)
SOUND      none (a website never sonifies scroll)
BANNED     sky, horizon, gloss, neutral grey shadows, scale / fade pop-ins, stamped repeats, flat vector fills
QA         ?test card; desktop 1600x900 at u=0, 0.5, 1; phone 390x844 at u=0 and 0.6; mid-rise frame
*/
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

// fonts the prints use (scripts on the coaches, the station board): loaded before anything prints
const SCRIPT_FONTS = ['tamil', 'devanagari', 'telugu', 'kannada', 'malayalam', 'bengali', 'gujarati', 'gurmukhi', 'oriya'];
const base = new URL('.', import.meta.url).href;
await Promise.all(SCRIPT_FONTS.map(async (s) => { try { const f = new FontFace(`PC ${s}`, `url(${base}fonts/a-${s}.woff2)`, { weight: '700' }); await f.load(); document.fonts.add(f); } catch (e) { /* fall back to system fonts */ } }));
const SCRIPT_STACK = SCRIPT_FONTS.map((s) => `'PC ${s}'`).join(', ') + ', sans-serif';

const C = {
  ground: '#ddd5bf', groundB: '#cfc3a4', washG: '#c9c6a2', paddy: '#a7ae6c', paddyB: '#8a984f', bund: '#e3d6b4',
  laterite: '#b4583a', road: '#c58b63', ballast: '#a89c86', sleeper: '#6e5238', rail: '#3f3129',
  roof: '#bf633e', wall: '#eadbb8', wallB: '#dcc08c', oxide: '#a8432e', door: '#3f6f73', shutter: '#5d8a5a',
  temple: '#d6ad62', templeB: '#bf8c4c', hill: '#c08452', palm: '#5c7b44', palmB: '#7d984d', trunk: '#8b6a47',
  neem: '#5a7a46', banana: '#7f9c4a', hay: '#d7b35b', rock: '#b9a493', cow: '#ece2cf',
  coach: '#3d5c8b', cream: '#efe0bc', loco: '#8d3a31', iron: '#463a35', ink: '#3b2516', marigold: '#e68a2b', marigoldB: '#cf5a2a', board: '#f2c42a', kolam: '#f6efdf',
};

// ---- the line: the railway is the leading line, two bends in every frame -------------------------------------------
const trackZ = (x) => 1.2 + Math.sin(x * 0.055 + 0.6) * 2.6 + Math.sin(x * 0.13 + 1.9) * 1.1;
const trackSlope = (x) => (trackZ(x + 0.05) - trackZ(x - 0.05)) / 0.1;
const STOPS = [2, 26, 60, 84, 106, 128];      // the stations (x of each board): Chennai, Papers, Models and data, Bodhan AI, Blog, Write to me
const STOP_NOSE = (k) => STOPS[k] + 4;        // the locomotive halts with its cab beside the board
const RIDE = { x0: STOPS[0] };
const ROAD = P2.pathLine([[44, 34], [47, 16], [46, 6], [49, -4], [55, -16], [57, -40]]);   // the laterite road, up-screen across the line
const H = createHarness({
  ground: C.ground, bounds: { x0: -70, x1: 170, z0: -64, z1: 40 },
  view: { pitch: 43, dist: 52, fov: 26, target: [RIDE.x0 + 6, 1.2, trackZ(RIDE.x0) - 1.5] },
  testView: { dist: 34, target: [3, 1.5, -2] },
  autoOpen: false, roam: true, crossTurn: 30,
  light: { leak: '#a0602c' },
  lens: { haze: '#d5c299', greenDesat: 0.2 },
});
const { flags } = H;
const reveal = [];                         // pieces that rise as the ride brings them into view
const boards = [];                         // the station boards: they nod when the train arrives
const add = (h) => { reveal.push(h); return h; };
// the camera travels, so pieces face the TRAVELLING camera (it looks ~6 deg off the -z axis), not the opening one:
// a card within +-14 deg of facing it, a slotted cross ~30 deg off (structures.md section 3: never edge-on)
const yawRnd = P2.rng(77), CAM_YAW = -0.1, faceYaw = (cross) => cross ? CAM_YAW + (yawRnd() < 0.5 ? -1 : 1) * (0.5 + (yawRnd() - 0.5) * 0.2) : CAM_YAW + (yawRnd() - 0.5) * 0.48;
const popup = (pts, paint, o = {}) => add(H.popup(pts, paint, { yaw: o.node ? 0 : faceYaw(!!o.cross), ...o }));
const D = P2.draw2;

// ---- 1. the printed ground --------------------------------------------------------------------------------------------
const FIELDS = [   // paddy: x, z, w, d, angle
  [-14, -10, 16, 9, 0.1], [10, 12, 18, 8, -0.08], [26, -15, 14, 7, 0.06], [66, 12, 20, 9, 0.12], [80, -12, 16, 8, -0.1], [104, 11, 18, 8, 0.05], [118, -11, 14, 8, 0.15], [-30, 10, 14, 9, -0.05],
];
const VILLAGE = [[18, -9], [25, -7.6], [32, -10.5], [89, -8.5], [95, -6.8]];
const trackPts = []; for (let x = -70; x <= 170; x += 0.5) trackPts.push([x, trackZ(x)]);
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes([C.groundB, C.washG, C.ground, '#dccfae', C.groundB]);
  for (const [fx, fz, fw, fd, fa] of FIELDS) {
    const ca = Math.cos(fa), sa = Math.sin(fa), at = ([u, v]) => [fx + u * ca - v * sa, fz + u * sa + v * ca];
    torn([[-fw / 2 - 0.4, -fd / 2 - 0.4], [fw / 2 + 0.4, -fd / 2 - 0.4], [fw / 2 + 0.4, fd / 2 + 0.4], [-fw / 2 - 0.4, fd / 2 + 0.4]].map(at), P2.rgba(C.bund, 0.9));   // the bund
    torn([[-fw / 2, -fd / 2], [fw / 2, -fd / 2], [fw / 2, fd / 2], [-fw / 2, fd / 2]].map(at), P2.rgba(rnd() < 0.5 ? C.paddy : P2.mix(C.paddy, C.paddyB, 0.4), 0.92));
    g.save(); g.translate(X(fx), Z(fz)); g.rotate(fa);
    for (let v = -fd / 2 + 0.45; v < fd / 2 - 0.3; v += 0.55) for (let u = -fw / 2 + 0.4; u < fw / 2 - 0.3; u += 0.42 + rnd() * 0.1) {   // seedlings in rows
      g.fillStyle = rnd() < 0.7 ? P2.rgba(C.paddyB, 0.7) : P2.rgba('#c9cf8a', 0.75);
      g.beginPath(); g.ellipse((u + (rnd() - 0.5) * 0.08) * ppu, (v + (rnd() - 0.5) * 0.06) * ppu, 0.09 * ppu, 0.05 * ppu, rnd(), 0, 7); g.fill();
    }
    g.restore();
  }
  // the laterite road: a torn strip, worn centre, grit
  torn(bandOf(ROAD.pts, 1.6), P2.rgba(P2.shade(C.road, -0.12), 0.5));
  torn(bandOf(ROAD.pts, 1.35), C.road);
  line(ROAD.pts, 0.7, P2.rgba('#d9a27c', 0.5));
  for (const [x, z] of ROAD.pts) for (let k = 0; k < 6; k++) { g.fillStyle = rnd() < 0.6 ? P2.rgba(C.laterite, 0.55) : P2.rgba('#f0d6bc', 0.6); g.beginPath(); g.arc(X(x + (rnd() - 0.5) * 2.2), Z(z + (rnd() - 0.5) * 0.6), (0.05 + rnd() * 0.06) * ppu, 0, 7); g.fill(); }
  // the railway: ballast bed, sleepers, two rails with a lit edge
  torn(bandOf(trackPts, 1.55), P2.rgba(P2.shade(C.ballast, -0.1), 0.6));
  torn(bandOf(trackPts, 1.3), C.ballast);
  for (let x = -70; x <= 170; x += 0.62) {
    const z = trackZ(x), a = Math.atan(trackSlope(x));
    g.save(); g.translate(X(x), Z(z)); g.rotate(a);
    g.fillStyle = P2.rgba(C.sleeper, 0.82 + rnd() * 0.12); g.fillRect(-0.14 * ppu, -1.0 * ppu, 0.28 * ppu, 2.0 * ppu);
    g.fillStyle = P2.rgba('#d8c4a4', 0.35); g.fillRect(-0.14 * ppu, -1.0 * ppu, 0.06 * ppu, 2.0 * ppu);
    g.restore();
  }
  for (let k = 0; k < 900; k++) { const x = -70 + rnd() * 240, z = trackZ(x) + (rnd() - 0.5) * 2.4; g.fillStyle = rnd() < 0.5 ? P2.rgba('#7f7466', 0.5) : P2.rgba('#e9dfcd', 0.5); g.beginPath(); g.arc(X(x), Z(z), (0.04 + rnd() * 0.05) * ppu, 0, 7); g.fill(); }
  for (const s of [-1, 1]) {
    const rail = trackPts.map(([x, z]) => { const n = Math.hypot(1, trackSlope(x)); return [x - s * 0.62 * trackSlope(x) / n, z + s * 0.62 / n]; });
    line(rail, 0.16, C.rail); line(rail.map(([x, z]) => [x, z - 0.05]), 0.05, P2.rgba('#efe4d0', 0.8));
  }
  // kolam in front of the houses: dot grids with loops, in pale rice-flour ink
  for (const [vx, vz] of VILLAGE) {
    const cx = vx + 0.5, cz = vz + 3.6;
    g.fillStyle = P2.rgba(C.kolam, 0.85); g.strokeStyle = P2.rgba(C.kolam, 0.85); g.lineWidth = 0.07 * ppu;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (Math.abs(i) + Math.abs(j) > 3) continue; g.beginPath(); g.arc(X(cx + i * 0.32), Z(cz + j * 0.22), 0.045 * ppu, 0, 7); g.fill(); }
    for (let r = 1; r <= 2; r++) { g.beginPath(); g.ellipse(X(cx), Z(cz), r * 0.42 * ppu, r * 0.3 * ppu, 0, 0, 7); g.stroke(); }
    for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(X(cx + Math.cos(a) * 0.7), Z(cz + Math.sin(a) * 0.5), 0.22 * ppu, 0, 7); g.stroke(); }
  }
  drifts((x, y) => {   // dry grass ticks and small flowers in drifts
    if (rnd() < 0.8) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#8f8a52' : '#a7a060', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 4); g.stroke(); }
    else { g.fillStyle = rnd() < 0.5 ? '#f1e3c4' : C.marigold; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
  });
});

// ---- 2. the pieces ----------------------------------------------------------------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);

// a word, spoken: syllables rise and fall; the hill is cut to that envelope (chunky lobes, flat foot)
function voiceOutline(seed, w, h) {
  const r = P2.rng(seed), syl = [];
  for (let x = -w / 2 + w * 0.04; x < w / 2 - w * 0.12;) { const sw = w * (0.2 + r() * 0.12); syl.push([x + sw / 2, sw, 0.55 + r() * 0.45]); x += sw * (0.72 + r() * 0.2); }
  const env = (X) => { let e = 0; for (const [c, sw, a] of syl) { const d = (X - c) / (sw * 0.62); if (Math.abs(d) < 1) e = Math.max(e, a * Math.pow(1 - d * d, 0.55)); } return e; };
  const pts = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72, X = w / 2 - t * w, taper = Math.min(1, (w / 2 - Math.abs(X)) / (w * 0.07));
    pts.push([X, h * Math.max(0.34, env(X)) * Math.pow(taper, 0.6) * (0.985 + 0.015 * Math.sin(t * 23))]);
  }
  return { pts, env: (X) => Math.max(0.3, env(X)) };
}
// landform print: two-tone + felt, a lighter crest band, a darker lower band, and the word's waveform printed in it
const paintVoiceHill = (col, outline, h) => (P) => {
  const { pts, env } = outline;
  P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.06), 0.5); P.felt(0.5);
  P.layer(pts.map(([x, y]) => [x, y - 0.42]), P2.shade(col, -0.05), { lip: 0.9 });
  P.layer(pts.map(([x, y]) => [x, y * 0.42 - 0.15]), P2.shade(col, -0.17), { lip: 0.7 });
  P.layer((g) => {   // the waveform: fat bars whose height follows the word's envelope, in pale ink
    const r = P2.rng(Math.round(h * 100)), x0 = P.box.x0 + 0.5, x1 = P.box.x1 - 0.5;
    for (let x = x0; x < x1; x += 0.46) {
      const e = env(x), a = h * 0.17 * e * (0.45 + 0.55 * r()), cy = h * 0.2;
      if (e < 0.32) continue;
      g.beginPath(); g.roundRect ? g.roundRect(x - 0.12, cy - a, 0.24, 2 * a, 0.1) : g.rect(x - 0.12, cy - a, 0.24, 2 * a); g.fill();
    }
  }, P2.mix(col, '#fbf1dc', 0.62), { lip: 0.5, shadow: 0.6 });
  P.marks('tick', { color: P2.shade(col, -0.4), alpha: 0.28, size: 0.035, angle: 0.5, density: 0.45 });
  P.innerShade(P2.shade(col, -0.55), { alpha: 0.3, blurPx: 10 });
};
// nested sails: the back one tallest and darkest, each nearer one lower and ~12 % lighter, ~0.6 units apart
function voiceHills(x, z, { w = 15, h = 7.5, n = 4, col = C.hill, seed = 1 } = {}) {
  const layers = [];
  for (let k = 0; k < n; k++) {
    const o = voiceOutline(seed * 7 + k, w * (1 - k * 0.07), h * (1 - k * 0.17));
    layers.push({ pts: o.pts, paint: paintVoiceHill(P2.shade(col, -0.16 + k * 0.11), o, h * (1 - k * 0.17)), d: k * 0.75, dx: (k % 2 ? 1 : -1) * w * 0.09 * (k ? 1 : 0) });
  }
  return H.stack(x, z, layers, { yaw: 0, res: 0.6 }).map(add);
}

// coconut palm: a tapered leaning trunk, a crown of fat drooping fronds, a cluster of nuts; a slotted cross
const palm = (seed, h) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), lean = (r() - 0.5) * 1.1, tx = lean, ty = h * 0.7;
  g.fillStyle = ink(C.trunk); P2.fillLimb(g, 0, 0, lean * 0.15, h * 0.4, tx, ty, 0.34, 0.2);
  g.fillStyle = ink(P2.shade(C.trunk, -0.25), 'print'); for (let k = 1; k < 9; k++) { const t = k / 9, [px, py] = P2.limbPoint(0, 0, lean * 0.15, h * 0.4, tx, ty, t); D.rect(g, px - 0.17 + t * 0.06, py, 0.34 - t * 0.12, 0.06); }
  const ANG = [-0.55, -0.05, 0.55, 1.2, 1.94, 2.6, 3.2, 3.7];
  ANG.forEach((a, i) => {
    const L = h * (0.34 + r() * 0.06) * (a > 0.9 && a < 2.3 ? 0.72 : 1);
    g.fillStyle = ink(i % 3 === 0 ? C.palmB : i % 3 === 1 ? C.palm : P2.shade(C.palm, -0.12));
    P2.fillLeaf(g, tx, ty, L, a + (r() - 0.5) * 0.12, 0.42);
  });
  g.fillStyle = ink('#8a6a2e'); for (let k = 0; k < 3; k++) D.ell(g, tx - 0.22 + k * 0.22, ty - 0.12 - (k % 2) * 0.08, 0.16, 0.16);
}, { w: h * 1.25, h: h * 1.08, name: 'palm' });
// neem: a broad crown on a forked trunk, small fat leaves in two greens with pale new growth
const neem = (seed, h) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), w = h * 0.8;
  g.fillStyle = ink(P2.shade(C.trunk, -0.1)); P2.fillLimb(g, 0, 0, 0.1, h * 0.25, -0.05, h * 0.45, 0.42, 0.24); P2.fillLimb(g, 0, h * 0.3, w * 0.12, h * 0.4, w * 0.22, h * 0.55, 0.2, 0.1);
  g.fillStyle = ink(C.neem); D.ell(g, 0, h * 0.68, w * 0.48, h * 0.3); D.ell(g, -w * 0.22, h * 0.56, w * 0.26, h * 0.18); D.ell(g, w * 0.24, h * 0.58, w * 0.25, h * 0.17);
  for (let k = 0; k < 22; k++) {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.9, x = Math.cos(a) * w * 0.42 * rr, y = h * 0.68 + Math.sin(a) * h * 0.26 * rr;
    g.fillStyle = ink(k % 4 === 0 ? '#b9c06a' : k % 2 ? P2.shade(C.neem, 0.16) : P2.shade(C.neem, -0.14), 'print'); P2.fillLeaf(g, x, y, w * 0.13, r() * 6.28, 0.4);
  }
}, { w: h * 0.85, h: h * 1.0, name: 'neem' });
// banana: broad torn leaves fanning from a short stem
const banana = (seed, h) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed);
  g.fillStyle = ink(P2.shade(C.banana, -0.15)); D.rect(g, -0.18, 0, 0.36, h * 0.45, 0.1);
  for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.42 + (r() - 0.5) * 0.15; g.fillStyle = ink(i % 2 ? C.banana : P2.shade(C.banana, 0.12)); P2.fillLeaf(g, 0, h * 0.42, h * (0.48 + r() * 0.08), a, 0.36); }
}, { w: h * 1.05, h: h * 0.98, name: 'banana' });
// a bush with marigolds: a darker body card and a lighter inner card carrying flowers
function marigoldBush(x, z, { scale = 1 } = {}) {
  const w = between(3.2, 4.4), body = P2.mix(C.palm, '#8f9c55', 0.4);
  const node = layeredCard([
    { pts: P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 6, depth: 0.2 }), rnd), paint: (P) => { P.gradient(P2.shade(body, 0.06), P2.shade(body, -0.14), 0.5); P.felt(0.6); P.marks('leaf', { color: P2.shade(body, -0.3), alpha: 0.5, size: 0.09 }); P.innerShade(P2.shade(body, -0.6), { alpha: 0.35, blurPx: 8 }); } },
    { pts: P2.roughen(P2.shape.mound(rnd, { w: w * 0.75, h: w * 0.34, lobes: 5, depth: 0.16 }), rnd), z: 0.4, paint: (P) => {
      P.gradient(P2.shade(body, 0.2), P2.shade(body, 0.02), 0.5); P.felt(0.5);
      P.layer((g) => { const r = P2.rng(7); for (let k = 0; k < 11; k++) { const fx = P.box.x0 + 0.3 + r() * (P.box.w - 0.6), fy = 0.25 + r() * (P.box.h * 0.7); for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283; g.beginPath(); g.arc(fx + Math.cos(a) * 0.11, fy + Math.sin(a) * 0.11, 0.1, 0, 7); g.fill(); } } }, C.marigold, { lip: 0.6 });
      P.layer((g) => { const r = P2.rng(7); for (let k = 0; k < 11; k++) { const fx = P.box.x0 + 0.3 + r() * (P.box.w - 0.6), fy = 0.25 + r() * (P.box.h * 0.7); g.beginPath(); g.arc(fx, fy, 0.07, 0, 7); g.fill(); } }, C.marigoldB, { lip: 0.3 });
    } },
  ], H.cardOpts(x, z, scale));
  return add(H.popup(null, null, { node, height: w * 0.5, x, z, scale, sway: 0.4 }));
}
// granite tor: rounded boulders, a lit face and a darker facet
const tor = (seed, w) => {
  const r = P2.rng(seed);
  return P2.drawnPiece((g, ink) => {
    const rr = P2.rng(seed);
    g.fillStyle = ink(P2.shade(C.rock, -0.08)); D.ell(g, -w * 0.18, w * 0.26, w * 0.32, w * 0.27);
    g.fillStyle = ink(C.rock); D.ell(g, w * 0.16, w * 0.22, w * 0.3, w * 0.23);
    g.fillStyle = ink(P2.shade(C.rock, 0.08)); D.ell(g, -w * 0.02, w * 0.52, w * 0.2, w * 0.17 + rr() * 0.05);
    g.fillStyle = ink(P2.shade(C.rock, -0.25), 'print'); D.ell(g, w * 0.26, w * 0.16, w * 0.1, w * 0.06);
  }, { w: w * 1.1, h: w * 0.95, name: 'tor' });
};
const haystack = (w) => [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.85, lobes: 3, depth: 0.05 }), rnd), (P) => {
  P.gradient(P2.shade(C.hay, 0.14), P2.shade(C.hay, -0.16), 0.5);
  P.marks('hatch', { color: P2.shade(C.hay, -0.4), alpha: 0.4, size: 0.05, angle: 0.6 }); P.marks('hatch', { color: P2.shade(C.hay, 0.35), alpha: 0.35, size: 0.07, angle: -0.5 });
  P.layer(P2.shape.rect(P.box.w, 0.35).map(([x, y]) => [x, y + P.box.h * 0.42]), '#8a5a34', { lip: 0.6 });   // the binding rope
  P.innerShade(P2.shade(C.hay, -0.6), { alpha: 0.4, blurPx: 8 });
}];
// zebu cow with painted horns (a Pongal touch): body, hump, head, legs, tail
const cow = (seed, s) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), horn = r() < 0.5 ? '#c8452d' : '#3e6aa0', coat = ['#8f7f6c', '#9c6a4c', '#a3927c'][seed % 3], C = { cow: coat };
  g.fillStyle = ink(P2.shade(C.cow, -0.06)); for (const lx of [-0.62, -0.38, 0.42, 0.62]) D.rect(g, lx * s - 0.07 * s, 0, 0.14 * s, 0.55 * s, 0.04 * s);
  g.fillStyle = ink(C.cow); D.ell(g, 0, 0.78 * s, 0.82 * s, 0.32 * s); D.ell(g, -0.42 * s, 1.0 * s, 0.2 * s, 0.17 * s);   // body, hump
  g.fillStyle = ink(P2.shade(C.cow, -0.03)); D.ell(g, -0.95 * s, 0.86 * s, 0.22 * s, 0.17 * s); D.rect(g, -0.84 * s, 0.6 * s, 0.22 * s, 0.32 * s, 0.06 * s);   // head, dewlap
  g.fillStyle = ink(horn); D.poly(g, [[-1.0 * s, 1.0 * s], [-0.92 * s, 1.02 * s], [-0.86 * s, 1.28 * s], [-0.95 * s, 1.26 * s]]); D.poly(g, [[-1.12 * s, 0.98 * s], [-1.04 * s, 1.0 * s], [-1.14 * s, 1.24 * s], [-1.2 * s, 1.2 * s]]);
  g.fillStyle = ink(P2.shade(C.cow, -0.12)); D.rect(g, 0.78 * s, 0.45 * s, 0.07 * s, 0.4 * s, 0.03 * s);   // tail
  g.fillStyle = ink('#2a1a10', 'print'); D.ell(g, -1.03 * s, 0.9 * s, 0.035 * s, 0.035 * s);
  g.fillStyle = ink(P2.shade(C.cow, -0.2), 'print'); D.ell(g, 0.2 * s, 0.86 * s, 0.22 * s, 0.1 * s);
}, { w: 2.8 * s, h: 1.6 * s, name: 'cow' });
// semaphore signal: lattice post, red arm with a white band, a lamp
const signal = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.iron); D.rect(g, -0.1, 0, 0.2, 4.2); D.rect(g, -0.35, 0, 0.7, 0.25, 0.05);
  g.fillStyle = ink('#c8452d'); D.poly(g, [[0.05, 3.55], [1.6, 3.85], [1.6, 4.15], [0.05, 3.95]]);
  g.fillStyle = ink(C.cream, 'print'); D.rect(g, 1.05, 3.72, 0.18, 0.4);
  g.fillStyle = ink('#2c2420'); D.ell(g, 0, 4.35, 0.2, 0.2);
  g.fillStyle = ink('#f5c64a', 'print'); D.ell(g, 0, 4.35, 0.1, 0.1);
}, { w: 3.6, h: 4.8, name: 'signal' });
// the level crossing gate: a striped boom on a post
const gate = (flip) => P2.drawnPiece((g, ink) => {
  const s = flip ? -1 : 1;
  g.fillStyle = ink(C.iron); D.rect(g, -0.12, 0, 0.24, 1.7, 0.04);
  g.fillStyle = ink(C.cream); D.rect(g, s > 0 ? 0 : -3.6, 1.25, 3.6, 0.3, 0.08);
  g.fillStyle = ink('#c8452d', 'print'); for (let k = 0; k < 4; k++) D.rect(g, s > 0 ? 0.3 + k * 0.85 : -0.75 - k * 0.85, 1.25, 0.45, 0.3);
  g.fillStyle = ink('#2c2420'); D.ell(g, 0, 1.4, 0.2, 0.2);
}, { w: 7.6, h: 1.9, name: 'gate' });
// cart: a hooded bullock cart (no bullock: it is resting by the road)
const cart = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#9a6a3e'); D.rect(g, -1.1, 0.55, 2.2, 0.22, 0.05); D.rect(g, 1.0, 0.6, 1.3, 0.1);
  g.fillStyle = ink('#c9a25e'); D.ell(g, -0.1, 1.05, 1.05, 0.55); D.rect(g, -1.15, 0.7, 2.1, 0.4);
  g.fillStyle = ink(P2.shade('#c9a25e', -0.25), 'print'); for (let k = -3; k <= 3; k++) D.rect(g, -0.1 + k * 0.28, 0.72, 0.05, 0.82);
  g.fillStyle = ink('#5a3a22'); D.ell(g, -0.2, 0.55, 0.55, 0.55);
  g.fillStyle = ink('#d8b47a', 'print'); D.ell(g, -0.2, 0.55, 0.1, 0.1); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; D.poly(g, [[-0.2 + Math.cos(a) * 0.45, 0.55 + Math.sin(a) * 0.45], [-0.2 + Math.cos(a) * 0.5, 0.55 + Math.sin(a) * 0.5], [-0.2 - Math.cos(a) * 0.5, 0.55 - Math.sin(a) * 0.5], [-0.2 - Math.cos(a) * 0.45, 0.55 - Math.sin(a) * 0.45]]); }
}, { w: 3.6, h: 1.75, name: 'cart' });
// a station board: yellow, black lettering on two legs (Chennai in Tamil, Hindi and English; the other stops are
// the site's sections, with a small second line)
const stationBoard = ({ name, sub = null, scripts = null }) => {
  const pts = P2.fromDrawing((g) => { D.rect(g, -1.85, 0, 0.16, 2.0); D.rect(g, 1.69, 0, 0.16, 2.0); D.rect(g, -2.1, 1.55, 4.2, 1.6, 0.06); }, { w: 4.4, h: 3.3, name: 'board' });
  return [pts, (P) => {
    P.fill(C.iron);
    P.layer(P2.shape.rect(4.2, 1.6).map(([x, y]) => [x, y + 1.55]), C.board, { lip: 0.8, shadow: 0.8 });
    P.layer(P2.shape.rect(3.95, 1.36).map(([x, y]) => [x, y + 1.67]), P2.shade(C.board, 0.06), { lip: 0.3, shadow: 0.3 });
    const ink = '#1f1610', serif = "'Spectral', Georgia, serif";
    if (scripts) {
      P.text(scripts[0], -0.95, 2.72, { size: 0.36, font: SCRIPT_STACK, weight: 700, color: ink });
      P.text(scripts[1], 0.95, 2.72, { size: 0.36, font: SCRIPT_STACK, weight: 700, color: ink });
      P.text(name, 0, 2.12, { size: 0.5, font: serif, weight: 700, color: ink, maxWidth: 3.7 });
    } else {
      P.text(name, 0, 2.5, { size: 0.52, font: serif, weight: 700, color: ink, maxWidth: 3.7 });
      if (sub) P.text(sub, 0, 1.98, { size: 0.26, font: serif, weight: 600, italic: true, color: ink, maxWidth: 3.6 });
    }
  }];
};
const BOARDS = [
  { name: 'CHENNAI', scripts: ['சென்னை', 'चेन्नई'] }, { name: 'PAPERS', sub: '2022 to 2026' }, { name: 'MODELS AND DATA', sub: 'open weights' },
  { name: 'BODHAN AI', sub: 'speech team' }, { name: 'BLOG', sub: 'notes' }, { name: 'WRITE TO ME', sub: 'terminus' },
];
// red pillar post box, the kind on every Indian street corner
const postBox = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#b8322a'); D.rect(g, -0.42, 0.12, 0.84, 1.5, 0.08); D.ell(g, 0, 1.62, 0.46, 0.3);
  g.fillStyle = ink('#3a2a22'); D.rect(g, -0.5, 0, 1.0, 0.18, 0.04); D.rect(g, -0.3, 1.25, 0.6, 0.08, 0.03);
  g.fillStyle = ink('#f3d36a', 'print'); D.rect(g, -0.22, 0.6, 0.44, 0.3, 0.04);
  g.fillStyle = ink('#8f2520', 'print'); D.rect(g, -0.42, 1.45, 0.84, 0.06);
}, { w: 1.1, h: 2.0, name: 'postbox' });
// buffer stop at the end of the line: a striped beam on two posts
const bufferStop = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.iron); D.rect(g, -1.0, 0, 0.22, 1.0); D.rect(g, 0.78, 0, 0.22, 1.0);
  g.fillStyle = ink('#c8452d'); D.rect(g, -1.3, 0.8, 2.6, 0.42, 0.06);
  g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 4; k++) D.poly(g, [[-1.15 + k * 0.62, 0.8], [-0.85 + k * 0.62, 0.8], [-0.6 + k * 0.62, 1.22], [-0.9 + k * 0.62, 1.22]]);
}, { w: 2.8, h: 1.4, name: 'buffer' });
// tea stall with the day's papers: a box fold with a striped awning card
const teaStall = (x, z) => {
  const front = (P) => { const { box } = P; P.gradient('#5e8fa3', '#4a7486', 0.6); P.felt(0.5); P.layer(P2.shape.rect(box.w + 0.2, 0.9), '#8b6a47', { lip: 0.7 });
    P.layer((g) => { for (let k = 0; k < 4; k++) { g.beginPath(); g.roundRect ? g.roundRect(-1 + k * 0.55, 0.92, 0.26, 0.36, 0.05) : g.rect(-1 + k * 0.55, 0.92, 0.26, 0.36); g.fill(); } }, '#efe0bc', { lip: 0.5, shadow: 0.7 });   // tea glasses
    P.layer(P2.shape.rect(1.6, 0.55).map(([a, b]) => [a + 0.2, b + 1.45]), '#f1e6cf', { lip: 0.6 }); P.draw((g) => { g.fillStyle = 'rgba(60,40,30,.55)'; for (let k = 0; k < 4; k++) g.fillRect(-0.45, 1.55 + k * 0.1, 1.3, 0.04); });   // newspapers
    P.innerShade('#1f2f38', { alpha: 0.3, blurPx: 8 }); };
  const gable = (P) => { P.gradient('#5e8fa3', '#3f6676', 0.6); P.felt(0.5); P.innerShade('#1f2f38', { alpha: 0.3, blurPx: 8 }); };
  const roof = (P) => { P.fill('#efe0bc'); P.marks('stripe', { color: '#c8452d', alpha: 0.85, size: 0.16 }); P.innerShade('#4a2a1a', { alpha: 0.25, blurPx: 6 }); };
  const node = boxFold({ w: 3.0, d: 2.2, wallH: 2.3, roofH: 0.6, overhang: 0.35, paper: H.paper, seed: 610, paints: { front, gable, roof }, print: H.cardOpts(x, z) });
  return add(H.popup(null, null, { node, height: 2.9, x, z, yaw: -0.05 }));
};
// tiled village house: lime-washed walls over a red-oxide band, a teal door, green shutters, terracotta tiles
const house = (x, z, seed, { w = 4.6, d = 3.4, wallH = 2.6, roofH = 1.8, wallCol = C.wall } = {}) => {
  const front = (P) => {
    const { box } = P;
    P.gradient(P2.shade(wallCol, 0.06), P2.shade(wallCol, -0.08), 0.6); P.felt(0.5);
    P.layer(P2.shape.rect(box.w + 0.2, 0.55), C.oxide, { lip: 0.8 });
    P.layer(P2.shape.rect(1.0, 1.75), C.door, { lip: 0.8 });
    P.layer(P2.shape.rect(0.7, 1.55).map(([a, b]) => [a, b]), P2.shade(C.door, 0.12), { lip: 0.4, shadow: 0.4 });
    for (const sx of [-1, 1]) {
      P.layer(P2.shape.rect(0.8, 0.7).map(([a, b]) => [a + sx * box.w * 0.3, b + 1.0]), C.shutter, { lip: 0.8 });
      P.layer(P2.shape.rect(0.5, 0.45).map(([a, b]) => [a + sx * box.w * 0.3, b + 1.12]), '#3a2a20', { lip: 0.2, shadow: 0.5 });
      P.draw((g) => { g.fillStyle = P2.rgba('#e9d9b0', 0.85); for (let k = -1; k <= 1; k++) g.fillRect(sx * box.w * 0.3 + k * 0.13 - 0.025, 1.12, 0.05, 0.45); });
    }
    P.marks('dot', { color: P2.shade(wallCol, -0.3), alpha: 0.3, size: 0.03, density: 0.5 });
    P.innerShade(P2.shade(wallCol, -0.55), { alpha: 0.3, blurPx: 10 });
  };
  const gable = (P) => { P.gradient(P2.shade(wallCol, 0.02), P2.shade(wallCol, -0.12), 0.6); P.felt(0.5); P.layer(P2.shape.rect(P.box.w + 0.2, 0.55).map(([a, b]) => [a + P.box.x0 + P.box.w / 2, b]), C.oxide, { lip: 0.6 }); P.innerShade(P2.shade(wallCol, -0.55), { alpha: 0.3, blurPx: 10 }); };
  const roof = (P) => { P.fill(C.roof); P2.scallopTiles(P, P.box, { color: C.roof, rows: 6 }); P.innerShade(P2.shade(C.roof, -0.6), { alpha: 0.3, blurPx: 8 }); };
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed, paints: { front, gable, roof }, print: H.cardOpts(x, z) });
  return add(H.popup(null, null, { node, height: wallH + roofH, x, z, yaw: (rnd() - 0.5) * 0.5 }));
};
// gopuram: a stepped temple tower as two layered flats: tiers with niches, a barrel vault, finials
const gopuram = (x, z, s = 1) => {
  const tiers = 5, w0 = 4.6 * s, th = 1.05 * s, baseH = 1.9 * s;
  const outline = (k = 1) => P2.fromDrawing((g) => {
    D.rect(g, -w0 / 2 * k, 0, w0 * k, baseH);
    for (let i = 0; i < tiers; i++) { const w = w0 * k * (0.92 - i * 0.13); D.rect(g, -w / 2, baseH + i * th - 0.05, w, th + 0.1, 0.05); }
    const top = baseH + tiers * th, vw = w0 * k * 0.36;
    D.ell(g, 0, top + 0.25 * s, vw / 2, 0.55 * s); D.rect(g, -vw / 2, top - 0.1, vw, 0.4 * s);
    for (const fx of [-0.32, 0, 0.32]) { D.ell(g, fx * vw * 1.3, top + 0.85 * s, 0.12 * s, 0.2 * s); D.rect(g, fx * vw * 1.3 - 0.04 * s, top + 0.6 * s, 0.08 * s, 0.3 * s); }
  }, { w: w0 * 1.1, h: baseH + tiers * th + 1.3 * s, name: 'gopuram' });
  const paint = (col) => (P) => {
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.1), 0.5); P.felt(0.5);
    P.layer((g) => { for (let i = 0; i < tiers; i++) { const w = w0 * (0.92 - i * 0.13), y = baseH + i * th; g.fillRect(-w / 2, y + th * 0.72, w, th * 0.22); } g.fillRect(-w0 / 2, baseH - 0.3 * s, w0, 0.28 * s); }, P2.shade(col, -0.18), { lip: 0.8 });   // cornices
    P.layer((g) => { for (let i = 0; i < tiers; i++) { const w = w0 * (0.92 - i * 0.13), y = baseH + i * th, n = Math.max(2, Math.round(w / 0.75)); for (let k = 0; k < n; k++) { const nx = -w / 2 + (k + 0.5) * w / n; g.beginPath(); g.moveTo(nx - 0.15 * s, y + 0.12 * s); g.lineTo(nx - 0.15 * s, y + 0.45 * s); g.arc(nx, y + 0.45 * s, 0.15 * s, Math.PI, 0, true); g.lineTo(nx + 0.15 * s, y + 0.12 * s); g.closePath(); g.fill(); } } }, '#7a4a2a', { lip: 0.5, shadow: 0.7 });   // niches
    P.layer((g) => { for (let k = 0; k < 9; k++) g.fillRect(-w0 / 2 + k * w0 / 9 + 0.05, 0, w0 / 18, baseH - 0.35 * s); }, P2.mix(C.oxide, col, 0.25), { lip: 0.4 });   // red and white temple stripes
    P.layer(P2.shape.rect(0.9 * s, 1.35 * s), '#4a2f1f', { lip: 0.4 });   // the doorway
    P.innerShade(P2.shade(col, -0.55), { alpha: 0.3, blurPx: 10 });
  };
  const node = layeredCard([{ pts: outline(1.06), paint: paint(C.templeB) }, { pts: outline(1), paint: paint(C.temple), z: 0.45 }], H.cardOpts(x, z, 1));
  return add(H.popup(null, null, { node, height: baseH + tiers * th + 1.3 * s, x, z, yaw: 0.08 }));
};

// ---- 3. the train: a card model of an Indian Railways rake ----------------------------------------------------------
const LETTERS = [['அ', 'Tamil'], ['अ', 'Hindi'], ['అ', 'Telugu'], ['ಅ', 'Kannada'], ['അ', 'Malayalam'], ['অ', 'Bengali'], ['અ', 'Gujarati'], ['ਅ', 'Punjabi'], ['ଅ', 'Odia']];
const CAR = { w: 5.6, d: 2.2, wallH: 2.05, roofH: 0.36, gap: 0.42 };
const WHEEL_R = 0.36;
const coachFront = (letters, col) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.6); P.felt(0.4);
  P.layer(P2.shape.rect(box.w + 0.2, 0.62), C.iron, { lip: 0.5 });                                         // underframe
  P.layer(P2.shape.rect(box.w + 0.2, 0.62).map(([a, b]) => [a, b + 1.02]), C.cream, { lip: 0.8 });        // window band
  P.layer((g) => { const n = 7; for (let k = 0; k < n; k++) { const wx = -box.w / 2 + 0.55 + k * (box.w - 1.1) / (n - 1); if (Math.abs(wx) < 0.75) continue; g.fillRect(wx - 0.24, 1.1, 0.48, 0.46); } }, '#2e3240', { lip: 0.2, shadow: 0.6 });   // windows
  P.draw((g) => { g.fillStyle = P2.rgba('#d9d0bd', 0.7); const n = 7; for (let k = 0; k < n; k++) { const wx = -box.w / 2 + 0.55 + k * (box.w - 1.1) / (n - 1); if (Math.abs(wx) < 0.75) continue; for (let b = 0; b < 3; b++) g.fillRect(wx - 0.16 + b * 0.16 - 0.018, 1.1, 0.036, 0.46); } });
  for (const sx of [-1, 1]) P.layer(P2.shape.rect(0.62, 1.35).map(([a, b]) => [a + sx * (box.w / 2 - 0.5), b + 0.62]), P2.shade(col, -0.12), { lip: 0.6 });   // doors
  // the roundel with the script letter(s)
  letters.forEach(([ch], i) => {
    const cx = letters.length === 1 ? 0 : (i ? 1 : -1) * 0.62, cy = 1.33;
    P.layer((g) => { g.beginPath(); g.arc(cx, cy, 0.42, 0, 7); g.fill(); }, C.cream, { lip: 0.9, shadow: 0.9 });
    P.text(ch, cx, cy - 0.02, { size: 0.5, font: SCRIPT_STACK, weight: 700, color: '#2b2418' });
  });
  P.marks('rivet', { color: P2.shade(col, -0.35), alpha: 0.45, size: 0.025, density: 0.6, region: { x0: box.x0, x1: box.x1, y0: 1.75, y1: box.y1 } });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 });
};
const coachEnd = (col) => (P) => { P.gradient(P2.shade(col, 0.02), P2.shade(col, -0.14), 0.6); P.felt(0.4); P.layer(P2.shape.rect(P.box.w + 0.2, 0.62).map(([a, b]) => [a + P.box.x0 + P.box.w / 2, b]), C.iron, { lip: 0.4 }); P.layer(P2.shape.rect(0.8, 1.4).map(([a, b]) => [a + P.box.x0 + P.box.w / 2, b + 0.55]), P2.shade(col, -0.2), { lip: 0.5 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };
const coachRoof = (P) => { P.gradient('#b9b3a8', '#958e84', 0.5); P.felt(0.4); P.marks('stripe', { color: '#7f786e', alpha: 0.4, size: 0.05 }); P.innerShade('#3a3028', { alpha: 0.25, blurPx: 6 }); };
const locoFront = (P) => {
  const { box } = P;
  P.gradient(P2.shade(C.loco, 0.1), P2.shade(C.loco, -0.1), 0.6); P.felt(0.4);
  P.layer(P2.shape.rect(box.w + 0.2, 0.62), C.iron, { lip: 0.5 });
  P.layer(P2.shape.rect(box.w + 0.2, 0.2).map(([a, b]) => [a, b + 0.82]), C.cream, { lip: 0.7 });
  P.layer(P2.shape.rect(box.w + 0.2, 0.12).map(([a, b]) => [a, b + 1.12]), C.cream, { lip: 0.5 });
  P.layer((g) => { for (const sx of [-1, 1]) g.fillRect(sx * (box.w / 2 - 0.65) - 0.32, 1.35, 0.64, 0.45); }, '#2e3240', { lip: 0.2, shadow: 0.6 });
  P.layer((g) => { for (let k = -2; k <= 2; k++) g.fillRect(k * 0.42 - 0.12, 1.4, 0.24, 0.42); }, P2.shade(C.loco, -0.25), { lip: 0.4 });   // louvres
  P.marks('rivet', { color: P2.shade(C.loco, -0.4), alpha: 0.45, size: 0.025, density: 0.6 });
  P.innerShade(P2.shade(C.loco, -0.6), { alpha: 0.3, blurPx: 8 });
};
const locoCab = (P) => { P.gradient(P2.shade(C.loco, 0.06), P2.shade(C.loco, -0.14), 0.6); P.felt(0.4); P.layer(P2.shape.rect(P.box.w + 0.2, 0.62).map(([a, b]) => [a + P.box.x0 + P.box.w / 2, b]), C.iron, { lip: 0.4 }); P.layer(P2.shape.rect(P.box.w * 0.7, 0.55).map(([a, b]) => [a + P.box.x0 + P.box.w / 2, b + 1.25]), '#2e3240', { lip: 0.3, shadow: 0.6 }); P.layer(P2.shape.rect(P.box.w + 0.2, 0.18).map(([a, b]) => [a + P.box.x0 + P.box.w / 2, b + 0.82]), C.cream, { lip: 0.6 }); P.innerShade(P2.shade(C.loco, -0.6), { alpha: 0.3, blurPx: 8 }); };
const wheelPaint = (P) => {
  P.fill(C.iron); P.felt(0.3);
  P.layer((g) => { g.beginPath(); g.arc(0, 0, WHEEL_R * 0.78, 0, 7); g.fill(); }, P2.shade(C.iron, 0.18), { lip: 0.6 });
  P.layer((g) => { for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillRect(-WHEEL_R * 0.72, -0.045, WHEEL_R * 1.44, 0.09); g.restore(); } }, P2.shade(C.iron, -0.12), { lip: 0.3, shadow: 0.5 });
  P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.09, 0, 7); g.fill(); }, '#d8c49c', { lip: 0.6, shadow: 0.8 });   // the brad
};
const wheelPts = P2.shape.ngon(18, WHEEL_R);
function trainCar(i) {
  const loco = i === 0, w = loco ? 4.9 : CAR.w;
  const letters = loco ? [] : LETTERS.slice((i - 1) * 2, (i - 1) * 2 + 2);
  const col = i % 2 ? C.coach : P2.shade(C.coach, -0.06);
  const node = boxFold({ w, d: CAR.d, wallH: CAR.wallH + (loco ? 0.1 : 0), roofH: loco ? 0.3 : CAR.roofH, overhang: 0.08, paper: H.paper, seed: 500 + i * 13,
    paints: { front: loco ? locoFront : coachFront(letters, col), gable: loco ? locoCab : coachEnd(col), roof: coachRoof }, print: { pxPerUnit: 56, effects: 1 } });
  const wheels = [];
  for (const wx of (loco ? [-1.5, -0.7, 0.7, 1.5] : [-w / 2 + 0.75, -w / 2 + 1.6, w / 2 - 1.6, w / 2 - 0.75])) {
    const pin = new H.THREE.Group(); pin.position.set(wx, WHEEL_R * 0.92, 0.14);
    const disc = makeCard(wheelPts, { paint: wheelPaint, paper: H.paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 90, folds: [], seed: 900 + wheels.length + i * 7, back: 'kraft', contact: { amount: 0, height: 0.01 } });
    pin.add(disc); node.userData.parts.front.add(pin); wheels.push(pin);
  }
  if (loco) {   // a pantograph on the roof ridge: a diamond frame card
    const panto = makeCard(P2.fromDrawing((g) => { D.poly(g, [[-0.05, 0], [0.05, 0], [0.75, 0.42], [0.05, 0.84], [-0.05, 0.84], [-0.75, 0.42]]); D.rect(g, -0.9, 0.8, 1.8, 0.1); }, { w: 1.9, h: 0.95, name: 'pantograph' }),
      { paint: (P) => { P.fill('#5a4e46'); }, paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 70, seed: 977 });
    node.userData.ridge.add(panto);
  }
  const h = H.popup(null, null, { node, height: CAR.wallH + CAR.roofH, x: RIDE.x0 - i * 6, z: trackZ(RIDE.x0), yaw: 0, level: true });
  return { h, w, wheels, offset: 0 };
}
const train = [0, 1, 2, 3, 4, 5].map(trainCar);
{ let off = 0; train.forEach((c, i) => { if (i) off += train[i - 1].w / 2 + CAR.gap + c.w / 2; c.offset = off; }); }
const LOCO_HALF = train[0].w / 2;
function placeTrain(noseX) {
  for (const c of train) {
    const cx = noseX - LOCO_HALF - c.offset, s = trackSlope(cx), n = Math.hypot(1, s), z = trackZ(cx);
    c.h.group.position.set(cx - s / n * (CAR.d / 2), c.h.group.position.y, z + (CAR.d / 2) / n);   // the front wall a half-depth toward the camera
    c.h.group.rotation.y = -Math.atan(s);
    for (const wpin of c.wheels) wpin.rotation.z = -(cx) / (WHEEL_R * 0.92);
  }
}

// ---- 4. ?test: the material on a few cards under the final light and lens ------------------------------------------
if (flags.TEST) {
  voiceHills(2, -10, { w: 14, h: 6.5, seed: 3 });
  popup(...palm(11, 7.5), { x: -6, z: -4.5, cross: true, sway: 0.5 });
  popup(...neem(21, 6.8), { x: 11, z: -5.5, cross: true, sway: 0.4 });
  marigoldBush(8, 2.5);
  popup(...stationBoard(BOARDS[0]), { x: -4.5, z: 3.0, yaw: 0.1 });
  popup(...cow(5, 1.0), { x: 13, z: 1.5, yaw: -0.25 });
  house(-12, -7, 71);
} else buildWorld();

function buildWorld() {
  rnd = P2.rng(202);
  // waveform hills behind everything, a continuous chain of spoken words
  for (let k = 0, x = -40; x < 160; k++, x += between(13, 17)) voiceHills(x, -17.5 - (k % 2) * 2.5 + between(-0.8, 0.8), { w: between(14, 18), h: between(7.5, 10), seed: 30 + k, col: P2.mix(C.hill, '#d4a066', (k % 3) / 3) });
  // the stations: a platform face, the board, a signal; each with its own landmark
  const platformFace = (x) => { const pts = P2.roughen(P2.shape.rect(12, 0.9), rnd, { amp: 0.004 }); return popup(pts, (P) => { P.gradient('#d9c9a8', '#bfae8c', 0.5); P.felt(0.5); P.marks('brick', { color: '#8f7a5a', alpha: 0.5, size: 0.06 }); P.layer(P2.shape.rect(12.2, 0.18).map(([a, b]) => [a, b + 0.72]), C.board, { lip: 0.6 }); P.innerShade('#4a3520', { alpha: 0.3, blurPx: 8 }); }, { x, z: trackZ(x) - 2.3, yaw: -Math.atan(trackSlope(x)) }); };
  STOPS.forEach((sx, k) => {
    platformFace(sx - 1);
    boards[k] = popup(...stationBoard(BOARDS[k]), { x: sx + 1, z: trackZ(sx + 1) - 3.6, yaw: CAM_YAW * 0.5 - Math.atan(trackSlope(sx + 1)) * 0.6, res: 1.2 });
    if (k % 2 === 0 && k < STOPS.length - 1) popup(...signal(), { x: sx + 11, z: trackZ(sx + 11) - 2.6, yaw: CAM_YAW });
  });
  house(79, -7.6, 97, { w: 6.2, d: 3.6, wallH: 2.9, roofH: 1.7, wallCol: '#e3c47e' });   // the village school by the Bodhan AI stop
  popup(...neem(64, 7.2), { x: 73.5, z: -6.5, cross: true, sway: 0.35 });
  teaStall(104.5, trackZ(104.5) - 6);
  popup(...postBox(), { x: 125.5, z: trackZ(125.5) - 3.3, yaw: CAM_YAW });
  popup(...bufferStop(), { x: 135.5, z: trackZ(135.5) + 0.2, yaw: CAM_YAW - Math.atan(trackSlope(135.5)) });
  // the village up-screen, its life at the doors
  VILLAGE.forEach(([x, z], i) => house(x, z, 70 + i * 3, { w: between(4, 5.2), wallH: between(2.3, 2.8), roofH: between(1.5, 2), wallCol: i % 2 ? C.wall : C.wallB }));
  gopuram(58, -10.5, 1.1);
  // the level crossing where the road meets the line
  { const xc = 47.2; popup(...gate(false), { x: xc - 2.6, z: trackZ(xc) + 2.4, yaw: 0.2 }); popup(...gate(true), { x: xc + 4.6, z: trackZ(xc) - 2.6, yaw: 0.1 }); popup(...cart(), { x: xc - 1.5, z: trackZ(xc) + 6.5, yaw: 0.3 }); }
  // groves, trees, fields' edges: groups of different pieces, ~3 identical in view
  const keep = (x, z, m = 0) => Math.abs(z - trackZ(x)) > 3.4 + m && VILLAGE.every(([vx, vz]) => Math.hypot(x - vx, z - vz) > 4.2 + m) && Math.hypot(x - 58, z + 10.5) > 5 + m
    && ROAD.dist(x, z) > 2.4 + m && !STOPS.some((sx) => x > sx - 9 && x < sx + 8 && z < trackZ(x) && z > trackZ(x) - 6.5)
    && Math.hypot(x - 104.5, z - trackZ(104.5) + 6) > 3.5 + m && Math.hypot(x - 79, z + 7.6) > 5 + m;
  // print each variant once and stamp it (three-js.md section 9): 5-6 variants per kind, ~3 identical in view
  const stamp = (pieces, cross = false) => pieces.map(([pts, paint]) => ({ pts, m: H.printed(pts, paint, { cross, res: 0.85 }) }));
  const palms = stamp([0, 1, 2, 3, 4, 5].map((k) => palm(40 + k, between(6.5, 9))), true);
  const neems = stamp([0, 1, 2].map((k) => neem(60 + k, between(6, 7.5))), true);
  const bananas = stamp([0, 1].map((k) => banana(80 + k, between(3.2, 4.2))), true);
  const tors = stamp([0, 1, 2].map((k) => tor(90 + k, between(2.6, 3.6))));
  const cows = stamp([0, 1, 2].map((k) => cow(110 + k, between(0.95, 1.15))));
  const hays = stamp([0, 1, 2].map(() => haystack(between(2, 2.8))));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const put = (v, o) => popup(v.pts, null, { materials: v.m, ...o });
  const place = (kind, x, z) => {
    if (kind === 'palm') return put(pick(palms), { x, z, cross: true, sway: 0.5, scale: between(0.85, 1.15) });
    if (kind === 'neem') return put(pick(neems), { x, z, cross: true, sway: 0.35, scale: between(0.85, 1.1) });
    if (kind === 'banana') return put(pick(bananas), { x, z, cross: true, sway: 0.5 });
    if (kind === 'tor') return put(pick(tors), { x, z, scale: between(0.85, 1.2) });
    if (kind === 'hay') return put(pick(hays), { x, z, scale: between(0.9, 1.1) });
    if (kind === 'cow') return put(pick(cows), { x, z, yaw: (rnd() - 0.5) * 0.8 });
    if (kind === 'bush') return marigoldBush(x, z);
    return null;
  };
  // mid-ground hillocks in the sharp band: small spoken words just behind the line
  for (let x = -24; x < 140; x += between(19, 26)) { const z = trackZ(x) - between(7, 8.5); if (keep(x, z, 1.5)) voiceHills(x, z, { w: between(7.5, 9.5), h: between(3.6, 4.6), n: 3, seed: 300 + Math.round(x), col: P2.mix(C.hill, '#d9b07a', 0.5) }); }
  const GROUPS = [['palm', 'palm', 'banana', 'bush'], ['neem', 'bush', 'cow', 'hay'], ['palm', 'tor', 'bush'], ['palm', 'palm', 'palm', 'banana'], ['neem', 'tor', 'cow'], ['hay', 'hay', 'cow', 'palm'], ['palm', 'bush', 'banana', 'tor']];
  const LOW = [['bush', 'cow', 'hay'], ['tor', 'bush', 'banana'], ['hay', 'cow', 'tor'], ['bush', 'banana', 'cow']];   // the camera side of the line stays low: nothing hides the train
  let gi = 0, li = 0;
  for (let x = -40; x < 150; x += between(5.5, 8.5)) for (const side of [-1, 1]) {
    const z = trackZ(x) + (side < 0 ? -between(5.5, 15) : between(6.5, 10.5));
    if (!keep(x, z, 0.6)) continue;
    const kinds = side < 0 ? GROUPS[gi++ % GROUPS.length] : LOW[li++ % LOW.length], n = kinds.length;
    kinds.forEach((k, j) => { const a = (j / n) * 6.283 + rnd(), r = 1.2 + rnd() * 1.6, px = x + Math.cos(a) * r * 1.4, pz = z + Math.sin(a) * r; if (keep(px, pz)) place(k, px, pz); });
  }
  // the line's own edges: grass tufts, telegraph poles, stacked sleepers (low fillers that pack the sharp band)
  const r3 = P2.rng(808);
  const tuftV = stamp([0, 1, 2, 3].map((k) => { const w = 1.4 + k * 0.25, col = [C.paddyB, '#9a9a58', '#7f8f4c', '#a6a463'][k]; return [P2.roughen(P2.shape.mound(r3, { w, h: w * 0.62, lobes: 7, depth: 0.42 }), r3), (P) => {
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.5); P.felt(0.5);
    P.layer((g) => { const rr = P2.rng(k + 5); for (let q = 0; q < 6; q++) { const x = P.box.x0 + 0.15 + rr() * (P.box.w - 0.3); P2.fillLeaf(g, x, 0, P.box.h * (0.55 + rr() * 0.35), 1.2 + (rr() - 0.5) * 0.9, 0.22); } }, P2.shade(col, 0.22), { lip: 0.6 });
    P.marks('tick', { color: P2.shade(col, -0.45), alpha: 0.45, size: 0.06, angle: 1.3 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 6 }); }]; }));
  const pole = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6b5039'); D.rect(g, -0.11, 0, 0.22, 4.4, 0.04); D.rect(g, -0.8, 3.75, 1.6, 0.2, 0.05); g.fillStyle = ink('#e9dcc0'); for (const x of [-0.65, -0.22, 0.22, 0.65]) D.rect(g, x - 0.07, 3.93, 0.14, 0.2, 0.05); g.fillStyle = ink(P2.shade('#6b5039', -0.3), 'print'); for (let k = 1; k < 6; k++) D.rect(g, -0.11, k * 0.6, 0.22, 0.05); }, { w: 1.9, h: 4.6, name: 'pole' });
  const poleV = stamp([pole]);
  const sleepers = P2.drawnPiece((g, ink) => { for (let k = 0; k < 4; k++) { g.fillStyle = ink(k % 2 ? '#7a5a3c' : '#6a4c32'); D.rect(g, -1.1 + (k % 2) * 0.1, k * 0.28, 2.2, 0.26, 0.05); } g.fillStyle = ink('#3f3129', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.9, k * 0.28 + 0.1, 1.8, 0.04); }, { w: 2.5, h: 1.2, name: 'sleepers' });
  const sleeperV = stamp([sleepers]);
  for (let x = -40; x < 150; x += 0.9 + r3() * 1.6) {
    const side = r3() < 0.55 ? -1 : 1, z = trackZ(x) + side * (2.0 + r3() * 2.4);
    if (ROAD.dist(x, z) < 2) continue;
    if (!(side < 0 && STOPS.some((sx) => x > sx - 9 && x < sx + 8))) put(pick(tuftV), { x, z, scale: 0.8 + r3() * 0.5, sway: 0.3 });
  }
  for (let x = -36; x < 150; x += 9) { const z = trackZ(x) - 2.6; if (ROAD.dist(x, z) > 2.2 && !STOPS.some((sx) => x > sx - 9 && x < sx + 13)) put(poleV[0], { x, z, yaw: CAM_YAW }); }
  for (let x = -20; x < 150; x += 23 + r3() * 9) { const z = trackZ(x) + 3.2; if (ROAD.dist(x, z) > 2.5) put(sleeperV[0], { x, z, yaw: CAM_YAW + (r3() - 0.5) * 0.3 }); }
  // big near palms along the bottom edge: the lens blurs them, they sell the miniature
  for (let x = -30; x < 150; x += between(13, 19)) { const z = trackZ(x) + between(15, 18); if (ROAD.dist(x, z) > 3) put(pick(palms), { x, z, cross: true, sway: 0.4, scale: between(1.1, 1.3) }); }
}

// ---- 5. the ride: a scroll, swipe or key sends the train on to the next station --------------------------------------
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q = new URLSearchParams(location.search);
const fire = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
// a train's speed profile: pull away, cruise, brake (a trapezoid; position is its integral)
function trapezoid(t, a = 0.34) { const v = 1 / (1 - a); if (t <= 0) return 0; if (t >= 1) return 1; if (t < a) return 0.5 * v / a * t * t; if (t > 1 - a) { const u = 1 - t; return 1 - 0.5 * v / a * u * u; } return 0.5 * v * a + v * (t - a); }
const ride = { k: 0, nose: STOP_NOSE(0), from: 0, to: 0, t: 0, dur: 0, moving: false, cam: null, clock: 0, timers: [], arriveAfterOpen: true };
let opened = false;
const later = (dt, fn) => ride.timers.push([ride.clock + dt, fn]);
function arrive() {
  const k = ride.k, b = boards[k];
  if (b && !reduce) { b.set(0.78, 0); later(0.13, () => b.set(1, 0)); }   // the board nods: one dip and a quiver
  later(reduce ? 0 : 0.32, () => fire('ride:arrive', { k }));
}
function go(k, { instant = false } = {}) {
  k = Math.max(0, Math.min(STOPS.length - 1, k | 0));
  const to = STOP_NOSE(k), first = !opened;
  ride.k = k;
  if (instant || reduce || first) {
    ride.nose = to; ride.moving = false; ride.cam = null;
    if (first) ride.arriveAfterOpen = true; else arrive();
    return;
  }
  ride.from = ride.nose; ride.to = to; ride.t = 0; ride.dur = 1.3 + Math.abs(to - ride.nose) * 0.055; ride.moving = true;
  fire('ride:depart', { k });
}
window.__ride = { go, get k() { return ride.k; }, get moving() { return ride.moving; }, count: STOPS.length };
if (Q.has('stop')) go(Number(Q.get('stop')), { instant: true });
const camAt = new H.THREE.Vector3();
if (flags.TEST) { placeTrain(ride.nose); H.cue(0.3, () => H.setOpen(true)); }
else H.setCameraController((t, dt, ctx) => {
  ride.clock += dt;
  if (ride.moving) {
    ride.t += dt / ride.dur;
    ride.nose = ride.from + (ride.to - ride.from) * trapezoid(Math.min(1, ride.t));
    if (ride.t >= 1) { ride.moving = false; ride.nose = ride.to; arrive(); }
  }
  for (let i = ride.timers.length - 1; i >= 0; i--) if (ride.clock >= ride.timers[i][0]) { const fn = ride.timers[i][1]; ride.timers.splice(i, 1); fn(); }
  placeTrain(ride.nose);
  // the camera follows half a second behind: the train visibly pulls away, then brakes back into its place in frame
  const tall = ctx.frame.aspect < 1, lead = tall ? -1.5 : 5, want = ride.nose + lead;
  ride.cam = ride.cam === null || reduce || dt === 0 ? want : ride.cam + (want - ride.cam) * (1 - Math.exp(-dt / 0.5));
  ctx.target.set(ride.cam, 1.2, trackZ(ride.cam) + (tall ? 3.2 : -2.2));
  const pitch = H.THREE.MathUtils.degToRad(43), yaw = H.THREE.MathUtils.degToRad(-6), dist = ctx.view.dist * (tall ? 0.82 : 1);
  ctx.camera.position.set(ctx.target.x + Math.sin(yaw) * Math.cos(pitch) * dist, ctx.target.y + Math.sin(pitch) * dist, ctx.target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  ctx.camera.lookAt(ctx.target);
  const fx = ride.nose - 3.5; ctx.setFocus(fx, 1.4, trackZ(fx));
  if (camAt.distanceTo(ctx.target) > 0.5) { camAt.copy(ctx.target); ctx.fitShadow(ctx.lights, ctx.target); }
});
// rising: pieces lie flat on the print until the ride brings them near the frame's right edge; nearest first
const REVEAL_AHEAD = 24;
if (!flags.TEST) H.cue(0.35, () => {
  opened = true;
  for (const c of train) { if (reduce) c.h.reset(1); else H.fold(c.h, true, 0.05); }
  if (reduce) for (const h of reveal) h.reset(1);
  if (ride.arriveAfterOpen) { ride.arriveAfterOpen = false; later(reduce ? 0.05 : 1.25, arrive); }
});
H.onStep(() => {
  if (!opened || reduce) return;
  const edge = (ride.cam ?? ride.nose) + REVEAL_AHEAD;
  const batch = reveal.filter((h) => !h._up && h.x < edge);
  if (!batch.length) return;
  const zs = batch.map((h) => h.z), zMax = Math.max(...zs), zMin = Math.min(...zs);
  for (const h of batch) { h._up = true; H.fold(h, true, (batch.length > 6 ? 0.08 + 0.7 * (zMax - h.z) / Math.max(1, zMax - zMin) : 0.02) + h.jit); }
});
H.onRestart(() => { opened = false; ride.clock = 0; ride.timers.length = 0; ride.arriveAfterOpen = true; for (const h of reveal) h._up = false; });

// ---- 6. a living world: egrets, cloud shadows, butterflies at the marigolds ------------------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
  life.flock({ size: 6, height: 4.2, colors: ['#f7f1e4', '#efe6d4'] });
  life.cloudShadows({ count: 4 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
H.recordFlap = () => {};   // a website never sonifies scroll
window.__train = { get noseX() { return ride.nose; }, reveal };
document.documentElement.classList.add('scene-ready');
fire('ride:ready', { count: STOPS.length });
