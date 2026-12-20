/* Ashwin Sankar: a paper train through south Chennai, stop by stop.

PAPER SPEC
BRIEF      Personal research site of a speech scientist at IIT Madras, AI4Bharat and Bodhan AI who builds TTS / ASR
           for India's 22 scheduled languages. Papercraft; a train that carries the visitor from section to section;
           Chennai as it is today, not as a postcard (no temples, kolam, cattle or tea stalls).
SUBJECT    A suburban train running through south Chennai: the IIT Madras campus with its deer, a canal crossing, a
           library, the IT corridor's glass towers, a data centre, a school, stilt-parking apartment blocks with
           their rooftop water tanks, the marsh and a telecom tower at the end of the line. Twist: the far hills are
           cut from the loudness of spoken words, and each coach carries the letter "a" in a different Indian script.
STOCK      cream cardstock for pieces, quiet fibre; kraft backs
PALETTE    ground #d9d4c3 / #cbc3ac (pale sand-grey), lawn #b2b37c, canal #86a8a6 / #688f90, asphalt #8a8680,
           concrete #d4cdbd, glass #6f9aa1 / #9cc0c2, apartment pastels #ecdcb9 #cfe0d6 #ead0c0, school #cfdde6,
           rain tree #4f7044, palm #5c7b44, deer #b9773f, blackbuck #3e342e, coach ICF blue #3d5c8b + cream #efe0bc,
           loco #8d3a31, ink #3b2516, tower red #b9433a; leak #9a5f34 (warm amber); hills #c08452 -> #d9ae78
LIGHT      day key #ffdcb2 3.0 from screen-left, ~48 deg up; frontal fill 0.8
LENS       fov 26, pitch 43, dist 52; sharp band ~40 % on the track; max blur 18 px; big trees blur along the bottom
GROUND     sand-grey earth with washes, campus lawns, a campus lake, the canal, asphalt roads with dashes, a school
           running track, plazas with parking lines, the marsh's open water, the ballast bed with sleepers and rails
LAYOUT     the railway is the leading line, left to right with gentle bends; six stations 62 units apart (Chennai,
           Papers, Models and data, Bodhan AI, Blog, Write to me); buildings up-screen, low pieces on the camera side
MOTION     a scroll, swipe or key sends the train on: it pulls away, cruises and brakes on a trapezoid speed profile
           (~7 s a leg, at most 10 s), the camera follows 0.4 s behind, pieces fold up on their creases as they near
           the frame's right edge, the board nods on arrival and the stop's sheet slides up
LIFE       egrets crossing, cloud shadows; deer and egrets standing in the scene
TYPES      crosses (rain trees, palms, neem, banana), box folds (coaches, campus blocks, towers, apartments, data
           centre, school, shop), layered sails (waveform hills), cards (deer, egrets, reeds, signals, boards, gates,
           parapets, a flat viaduct, a telecom tower)
SOUND      none (a website never sonifies scroll)
BANNED     sky, horizon, gloss, grey shadows, scale / fade pop-ins, stamped repeats, flat fills, postcard props
QA         ?test card; every stop on desktop and phone; mid-leg frames; build time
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
  ground: '#d9d4c3', groundB: '#cbc3ac', wash: '#cfcab3', lawn: '#b2b37c', lawnB: '#9ea56a',
  canal: '#86a8a6', canalB: '#688f90', bank: '#e4dfcf', asphalt: '#8a8680', concrete: '#d4cdbd',
  ballast: '#a89c86', sleeper: '#6e5238', rail: '#3f3129', glass: '#6f9aa1', glassB: '#9cc0c2',
  school: '#cfdde6', hill: '#c08452', palm: '#5c7b44', palmB: '#7d984d', trunk: '#8b6a47', rain: '#4f7044',
  neem: '#5a7a46', banana: '#7f9c4a', deer: '#b9773f', buck: '#3e342e', reed: '#8f9455', boug: '#c2407a', bougB: '#e88bb0',
  coach: '#3d5c8b', cream: '#efe0bc', loco: '#8d3a31', iron: '#463a35', ink: '#3b2516', board: '#f2c42a', tower: '#b9433a', track: '#c98d6c',
};

// ---- the line: the railway is the leading line, gentle bends in every frame -------------------------------------------
const trackZ = (x) => 1.2 + Math.sin(x * 0.04 + 0.6) * 3.0 + Math.sin(x * 0.12 + 1.9) * 1.1;
const trackSlope = (x) => (trackZ(x + 0.05) - trackZ(x - 0.05)) / 0.1;
const STOPS = [0, 62, 124, 186, 248, 310];   // the stations (x of each board): Chennai, Papers, Models and data, Bodhan AI, Blog, Write to me
const STOP_NOSE = (k) => STOPS[k] + 4;        // the locomotive halts with its cab beside the board
const RIDE = { x0: STOPS[0] };
const X0 = -40, X1 = 355;
const H = createHarness({
  ground: C.ground, bounds: { x0: X0, x1: X1, z0: -42, z1: 30 },
  view: { pitch: 43, dist: 52, fov: 26, target: [RIDE.x0 + 6, 1.2, trackZ(RIDE.x0) - 1.5] },
  testView: { dist: 34, target: [3, 1.5, -2] },
  autoOpen: false, roam: true, crossTurn: 30,
  light: { leak: '#9a5f34' },
  lens: { haze: '#d3cbb2', greenDesat: 0.15 },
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
const trackPts = []; for (let x = X0; x <= X1; x += 0.5) trackPts.push([x, trackZ(x)]);
const CANAL = P2.pathLine([[33, 34], [37, 16], [40, trackZ(40)], [43, -12], [49, -30], [52, -48]]);
const ROADS = [P2.pathLine([[90, 34], [93, 16], [96, trackZ(96)], [98, -12], [104, -30], [108, -48]]), P2.pathLine([[210, 34], [213, 16], [216, trackZ(216)], [217, -12], [222, -32], [226, -48]])];
const LAKE = { x: -24, z: trackZ(-24) - 11.5, rx: 6.5, rz: 3.2 };
const OVAL = { x: 201, z: trackZ(201) - 14, rx: 5.6, rz: 2.7 };
const MARSH = [[262, -9, 5, 2.4], [275, -14, 7, 3], [288, -8, 4.5, 2], [270, 10, 6, 2.6], [292, 12, 5, 2.2], [300, -15, 5.5, 2.6]];
const blob = ([cx, cz, rx, rz], k = 1, seed = 1) => Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, w = 1 + 0.08 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + seed * 2); return [cx + Math.cos(a) * rx * k * w, cz + Math.sin(a) * rz * k * w]; });
const PLAZAS = [[80, -8, 9, 2.6], [104, -8, 8, 2.4]].map(([x, o, w, d]) => [x, trackZ(x) + o, w, d]);
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts, water }) => {
  washes([C.groundB, C.wash, C.ground, '#d6cfb9', C.groundB]);
  // campus lawns and the gardens of the blocks
  for (const [cx, o, w, d] of [[-14, -8, 26, 6], [16, -9, 20, 5], [-18, 9, 22, 6], [10, 10, 20, 5], [62, -11, 18, 5], [186, -11, 20, 4.5], [232, 9, 18, 5], [150, 9, 16, 5]]) {
    const cz = trackZ(cx) + o;
    torn([[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]], P2.rgba(rnd() < 0.5 ? C.lawn : C.lawnB, 0.85));
  }
  // plazas and parking by the towers: pale concrete, painted bays
  for (const [cx, cz, w, d] of PLAZAS) {
    torn([[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]], C.concrete, 'rgba(250,246,236,0.6)');
    g.strokeStyle = P2.rgba('#f7f3e8', 0.8); g.lineWidth = 0.07 * ppu;
    for (let u = cx - w / 2 + 0.6; u < cx + w / 2 - 0.4; u += 0.9) { g.beginPath(); g.moveTo(X(u), Z(cz - d / 2 + 0.3)); g.lineTo(X(u), Z(cz - d / 2 + 1.3)); g.stroke(); }
  }
  water(blob([LAKE.x, LAKE.z, LAKE.rx, LAKE.rz]), { colors: [C.canal, C.canalB], rim: C.bank });
  water(bandOf(CANAL.pts, 2.4), { colors: [C.canal, C.canalB], rim: C.bank, rimPts: bandOf(CANAL.pts, 3.0), deepPts: bandOf(CANAL.pts, 1.0), flow: 1.4 });
  MARSH.forEach((m, i) => water(blob(m, 1, i + 1), { colors: ['#93ae9c', '#759887'], rim: '#cfd0b4', marks: 'ripples', density: 0.6 }));
  // asphalt roads with a dashed centre line
  for (const R of ROADS) {
    torn(bandOf(R.pts, 1.85), P2.rgba(P2.shade(C.asphalt, -0.15), 0.6));
    torn(bandOf(R.pts, 1.6), C.asphalt);
    g.save(); g.setLineDash([0.9 * ppu, 0.7 * ppu]); line(R.pts, 0.12, P2.rgba('#f3ecd9', 0.85)); g.restore();
  }
  // the school's running track
  torn(blob([OVAL.x, OVAL.z, OVAL.rx, OVAL.rz]), C.track); torn(blob([OVAL.x, OVAL.z, OVAL.rx * 0.72, OVAL.rz * 0.6]), C.lawn);
  g.strokeStyle = P2.rgba('#f6efe0', 0.8); g.lineWidth = 0.05 * ppu; for (const k of [0.8, 0.88, 0.95]) { g.beginPath(); g.ellipse(X(OVAL.x), Z(OVAL.z), OVAL.rx * k * ppu, OVAL.rz * (k - 0.1) * ppu, 0, 0, 7); g.stroke(); }
  // the bridge deck where the line crosses the canal
  torn(bandOf(trackPts.filter(([x]) => x > 34 && x < 47), 1.9), C.concrete);
  // the railway: ballast bed, sleepers, two rails with a lit edge
  torn(bandOf(trackPts, 1.55), P2.rgba(P2.shade(C.ballast, -0.1), 0.6));
  torn(bandOf(trackPts, 1.3), C.ballast);
  for (let x = X0; x <= X1; x += 0.62) {
    const z = trackZ(x), a = Math.atan(trackSlope(x));
    g.save(); g.translate(X(x), Z(z)); g.rotate(a);
    g.fillStyle = P2.rgba(C.sleeper, 0.82 + rnd() * 0.12); g.fillRect(-0.14 * ppu, -1.0 * ppu, 0.28 * ppu, 2.0 * ppu);
    g.fillStyle = P2.rgba('#d8c4a4', 0.35); g.fillRect(-0.14 * ppu, -1.0 * ppu, 0.06 * ppu, 2.0 * ppu);
    g.restore();
  }
  for (let k = 0; k < 1600; k++) { const x = X0 + rnd() * (X1 - X0), z = trackZ(x) + (rnd() - 0.5) * 2.4; g.fillStyle = rnd() < 0.5 ? P2.rgba('#7f7466', 0.5) : P2.rgba('#e9dfcd', 0.5); g.beginPath(); g.arc(X(x), Z(z), (0.04 + rnd() * 0.05) * ppu, 0, 7); g.fill(); }
  for (const s of [-1, 1]) {
    const rail = trackPts.map(([x, z]) => { const n = Math.hypot(1, trackSlope(x)); return [x - s * 0.62 * trackSlope(x) / n, z + s * 0.62 / n]; });
    line(rail, 0.16, C.rail); line(rail.map(([x, z]) => [x, z - 0.05]), 0.05, P2.rgba('#efe4d0', 0.8));
  }
  drifts((x, y) => {   // grass ticks and small flowers in drifts
    if (rnd() < 0.82) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#8a8d55' : '#a3a466', 0.7); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 4); g.stroke(); }
    else { g.fillStyle = rnd() < 0.6 ? '#f1e8d0' : '#e7a2b4'; g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); }
  }, { n: 16000 });
}, { ppu: 18 });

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
// a bougainvillea bush: a darker body card and a lighter inner card carrying the bracts
function marigoldBush(x, z, { scale = 1 } = {}) {
  const w = between(3.2, 4.4), body = P2.mix(C.palm, '#8f9c55', 0.4);
  const node = layeredCard([
    { pts: P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 6, depth: 0.2 }), rnd), paint: (P) => { P.gradient(P2.shade(body, 0.06), P2.shade(body, -0.14), 0.5); P.felt(0.6); P.marks('leaf', { color: P2.shade(body, -0.3), alpha: 0.5, size: 0.09 }); P.innerShade(P2.shade(body, -0.6), { alpha: 0.35, blurPx: 8 }); } },
    { pts: P2.roughen(P2.shape.mound(rnd, { w: w * 0.75, h: w * 0.34, lobes: 5, depth: 0.16 }), rnd), z: 0.4, paint: (P) => {
      P.gradient(P2.shade(body, 0.2), P2.shade(body, 0.02), 0.5); P.felt(0.5);
      P.layer((g) => { const r = P2.rng(7); for (let k = 0; k < 11; k++) { const fx = P.box.x0 + 0.3 + r() * (P.box.w - 0.6), fy = 0.25 + r() * (P.box.h * 0.7); for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283; g.beginPath(); g.arc(fx + Math.cos(a) * 0.11, fy + Math.sin(a) * 0.11, 0.1, 0, 7); g.fill(); } } }, C.boug, { lip: 0.6 });
      P.layer((g) => { const r = P2.rng(7); for (let k = 0; k < 11; k++) { const fx = P.box.x0 + 0.3 + r() * (P.box.w - 0.6), fy = 0.25 + r() * (P.box.h * 0.7); g.beginPath(); g.arc(fx, fy, 0.07, 0, 7); g.fill(); } }, C.bougB, { lip: 0.3 });
    } },
  ], H.cardOpts(x, z, scale));
  return add(H.popup(null, null, { node, height: w * 0.5, x, z, scale, sway: 0.4 }));
}

// rain tree: the wide umbrella canopy that shades Chennai's streets and campus, on a short forked trunk
const rainTree = (seed, h) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), w = h * 1.5;
  g.fillStyle = ink(P2.shade(C.trunk, -0.15));
  P2.fillLimb(g, 0, 0, 0.05, h * 0.3, -0.05, h * 0.5, 0.55, 0.32);
  P2.fillLimb(g, 0, h * 0.36, w * 0.14, h * 0.46, w * 0.28, h * 0.6, 0.28, 0.15);
  P2.fillLimb(g, 0, h * 0.36, -w * 0.14, h * 0.46, -w * 0.27, h * 0.61, 0.26, 0.14);
  g.fillStyle = ink(C.rain); D.ell(g, 0, h * 0.73, w * 0.48, h * 0.2); D.ell(g, -w * 0.25, h * 0.67, w * 0.25, h * 0.14); D.ell(g, w * 0.26, h * 0.68, w * 0.24, h * 0.13);
  g.fillStyle = ink(P2.shade(C.rain, 0.12)); D.ell(g, w * 0.04, h * 0.85, w * 0.3, h * 0.13);
  for (let k = 0; k < 30; k++) {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.92, x = Math.cos(a) * w * 0.44 * rr, y = h * 0.74 + Math.sin(a) * h * 0.18 * rr;
    g.fillStyle = ink(k % 3 === 0 ? '#93a35c' : k % 2 ? P2.shade(C.rain, 0.2) : P2.shade(C.rain, -0.16), 'print'); P2.fillLeaf(g, x, y, w * 0.08, r() * 6.28, 0.45);
  }
  g.fillStyle = ink('#e3a0b2', 'print'); for (let k = 0; k < 8; k++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 0.85; D.ell(g, Math.cos(a) * w * 0.42 * rr, h * 0.78 + Math.sin(a) * h * 0.15 * rr, 0.13, 0.09); }
}, { w: h * 1.6, h: h * 1.02, name: 'rain tree' });
// chital and blackbuck: the deer that graze the IIT Madras campus
const deer = (seed, s, kind) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), buck = kind === 'buck', coat = buck ? C.buck : C.deer;
  g.fillStyle = ink(P2.shade(coat, -0.12)); for (const lx of [-0.46, -0.3, 0.33, 0.48]) D.rect(g, lx * s - 0.055 * s, 0, 0.11 * s, 0.8 * s, 0.04 * s);
  g.fillStyle = ink(coat); D.ell(g, 0, 0.8 * s, 0.62 * s, 0.24 * s);
  D.poly(g, [[-0.42 * s, 0.82 * s], [-0.26 * s, 0.92 * s], [-0.6 * s, 1.32 * s], [-0.76 * s, 1.22 * s]]);
  D.ell(g, -0.76 * s, 1.3 * s, 0.18 * s, 0.1 * s); D.ell(g, -0.6 * s, 1.43 * s, 0.09 * s, 0.045 * s);
  D.rect(g, 0.56 * s, 0.8 * s, 0.09 * s, 0.17 * s, 0.03 * s);
  g.fillStyle = ink(buck ? '#2a221d' : '#8c6a48');
  if (buck) for (const hx of [-0.8, -0.68]) { const p = []; for (let i = 0; i <= 6; i++) { const y = 1.36 + i * 0.1, w = (i % 2 ? 0.05 : -0.05); p.push([(hx + w + i * 0.025) * s, y * s]); } const q = p.map(([x, y]) => [x + 0.06 * s, y]).reverse(); D.poly(g, [...p, ...q]); }
  else if (r() < 0.6) for (const hx of [-0.82, -0.68]) { D.poly(g, [[hx * s, 1.36 * s], [(hx + 0.06) * s, 1.36 * s], [(hx + 0.1) * s, 1.85 * s], [(hx + 0.04) * s, 1.85 * s]]); D.poly(g, [[(hx + 0.05) * s, 1.55 * s], [(hx + 0.09) * s, 1.58 * s], [(hx - 0.05) * s, 1.72 * s], [(hx - 0.08) * s, 1.68 * s]]); }
  g.fillStyle = ink('#f1e7d2', 'print'); D.ell(g, 0, 0.64 * s, 0.46 * s, 0.08 * s);
  if (!buck) for (let k = 0; k < 14; k++) D.ell(g, (-0.4 + r() * 0.85) * s, (0.78 + r() * 0.18) * s, 0.035 * s, 0.035 * s);
  else { D.ell(g, -0.8 * s, 1.27 * s, 0.07 * s, 0.05 * s); }
  g.fillStyle = ink('#1f1712', 'print'); D.ell(g, -0.83 * s, 1.32 * s, 0.03 * s, 0.03 * s);
}, { w: 1.9 * s, h: 2.0 * s, name: kind });
// an egret standing at the water's edge
const egret = (seed, s) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#3a3530'); D.rect(g, -0.06 * s, 0, 0.06 * s, 0.5 * s); D.rect(g, 0.06 * s, 0, 0.06 * s, 0.5 * s);
  g.fillStyle = ink('#f6f2e8'); D.ell(g, 0.05 * s, 0.68 * s, 0.32 * s, 0.2 * s); D.poly(g, [[-0.18 * s, 0.72 * s], [-0.05 * s, 0.78 * s], [-0.28 * s, 1.18 * s], [-0.38 * s, 1.12 * s]]); D.ell(g, -0.36 * s, 1.2 * s, 0.1 * s, 0.07 * s);
  g.fillStyle = ink('#e0b13a'); D.poly(g, [[-0.42 * s, 1.18 * s], [-0.42 * s, 1.24 * s], [-0.68 * s, 1.2 * s]]);
  g.fillStyle = ink('#d7d0c2', 'print'); D.ell(g, 0.15 * s, 0.64 * s, 0.18 * s, 0.08 * s);
}, { w: 1.2 * s, h: 1.4 * s, name: 'egret' });
// reeds of the marsh: a tall tuft with cattail heads
const reeds = (seed, h) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed);
  g.fillStyle = ink(P2.shade(C.reed, -0.08)); for (let q = 0; q < 9; q++) P2.fillLeaf(g, (r() - 0.5) * h * 0.5, 0, h * (0.5 + r() * 0.35), 1.57 + (r() - 0.5) * 0.9, 0.16);
  g.fillStyle = ink(P2.shade(C.reed, 0.16)); for (let q = 0; q < 6; q++) P2.fillLeaf(g, (r() - 0.5) * h * 0.4, 0, h * (0.4 + r() * 0.3), 1.57 + (r() - 0.5) * 1.1, 0.2);
  for (let q = 0; q < 4; q++) {
    const x0 = (r() - 0.5) * h * 0.3, x1 = x0 + (r() - 0.5) * h * 0.25, top = h * (0.82 + r() * 0.18);
    g.fillStyle = ink('#7b7a48'); D.poly(g, [[x0 - 0.04, 0], [x0 + 0.04, 0], [x1 + 0.03, top], [x1 - 0.03, top]]);
    g.fillStyle = ink('#6b4a2e'); D.ell(g, x1 + (x1 - x0) * 0.06, top - h * 0.1, 0.09, h * 0.09);
  }
}, { w: h * 0.9, h: h * 1.05, name: 'reeds' });

// buildings: box folds with flat roofs; the print does the architecture
const flatRoof = (col) => (P) => { P.gradient(P2.shade(col, 0.04), P2.shade(col, -0.1), 0.5); P.felt(0.5); P.marks('dot', { color: P2.shade(col, -0.35), alpha: 0.3, size: 0.02, density: 0.5 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.25, blurPx: 6 }); };
const plainSide = (col, bands = []) => (P) => { P.gradient(P2.shade(col, 0.0), P2.shade(col, -0.14), 0.6); P.felt(0.5); const cx = P.box.x0 + P.box.w / 2; for (const [y, h, c] of bands) P.layer(P2.shape.rect(P.box.w + 0.2, h).map(([a, b]) => [a + cx, b + y]), c, { lip: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };
const building = (x, z, { w, d = 4, wallH, front, side, roof, seed, yaw = CAM_YAW * 0.4 + (P2.rng(seed)() - 0.5) * 0.12, ridge = null }) => {
  const node = boxFold({ w, d, wallH, roofH: 0.22, overhang: 0.12, paper: H.paper, seed, paints: { front, gable: side, roof }, print: H.cardOpts(x, z) });
  if (ridge) ridge(node.userData.ridge);
  return add(H.popup(null, null, { node, height: wallH, x, z, yaw }));
};
const ridgeCard = (parent, pts, paint, { x = 0, seed = 1 } = {}) => { const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 48, seed }); m.position.x = x; parent.add(m); return m; };
// campus block: board-marked concrete, deep sunshades over each floor, vertical fins
const campusBlock = (x, z, { w = 9, floors = 2, col = '#d8d0bd', seed = 700, atrium = false } = {}) => {
  const wallH = 0.6 + floors * 1.7;
  const front = (P) => {
    const { box } = P; P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.08), 0.6); P.felt(0.5);
    for (let f = 0; f < floors; f++) {
      const y0 = 0.6 + f * 1.7, n = Math.max(3, Math.round(box.w / 1.1));
      P.layer((g) => { for (let i = 0; i < n; i++) { const wx = box.x0 + (i + 0.5) * box.w / n; if (atrium && Math.abs(wx) < 1.4) continue; g.fillRect(wx - 0.34, y0 + 0.28, 0.68, 0.92); } }, '#45535a', { lip: 0.2, shadow: 0.6 });
      P.draw((g) => { g.fillStyle = 'rgba(220,235,235,.28)'; for (let i = 0; i < n; i++) { const wx = box.x0 + (i + 0.5) * box.w / n; if (atrium && Math.abs(wx) < 1.4) continue; g.fillRect(wx - 0.3, y0 + 0.8, 0.22, 0.36); } });
      P.layer((g) => { for (let i = 0; i <= n; i++) g.fillRect(box.x0 + i * box.w / n - 0.07, y0 + 0.2, 0.14, 1.1); }, P2.shade(col, -0.06), { lip: 0.6 });
      P.layer(P2.shape.rect(box.w + 0.2, 0.2).map(([a, b]) => [a, b + y0 + 1.32]), P2.shade(col, -0.2), { lip: 0.9 });
    }
    if (atrium) { P.layer(P2.shape.rect(2.6, wallH - 0.4), C.glass, { lip: 0.6 }); P.draw((g) => { g.strokeStyle = 'rgba(230,245,245,.55)'; g.lineWidth = 0.05; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 0.8, 0); g.lineTo(k * 0.8, wallH - 0.4); g.stroke(); } for (let y = 0.8; y < wallH - 0.4; y += 0.85) { g.beginPath(); g.moveTo(-1.3, y); g.lineTo(1.3, y); g.stroke(); } }); }
    else P.layer(P2.shape.rect(1.6, 1.25), '#4d5a5e', { lip: 0.4 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  return building(x, z, { w, wallH, seed, front, side: plainSide(col, Array.from({ length: floors }, (_, f) => [0.6 + f * 1.7 + 1.32, 0.2, P2.shade(col, -0.2)])), roof: flatRoof('#cbc4b4') });
};
// glass office tower on the IT corridor: teal glazing, pale spandrels, mullions, a crown
const glassTower = (x, z, { w = 5, h = 11, col = C.glass, seed = 720 } = {}) => {
  const front = (P) => {
    const { box } = P; P.gradient(P2.shade(col, 0.16), P2.shade(col, -0.12), 0.4); P.felt(0.35);
    P.layer((g) => { for (let y = 1.4; y < h - 0.9; y += 1.05) g.fillRect(box.x0 - 0.1, y, box.w + 0.2, 0.2); }, P2.mix(col, '#e8efe8', 0.55), { lip: 0.5, shadow: 0.4 });
    P.draw((g) => { g.fillStyle = 'rgba(30,50,55,.35)'; for (let x0 = box.x0 + 0.62; x0 < box.x1 - 0.2; x0 += 0.62) g.fillRect(x0 - 0.025, 1.2, 0.05, h - 2.1); g.fillStyle = 'rgba(240,250,248,.22)'; g.beginPath(); g.moveTo(box.x0, h * 0.35); g.lineTo(box.x0 + box.w * 0.55, h - 0.8); g.lineTo(box.x0 + box.w * 0.8, h - 0.8); g.lineTo(box.x0, h * 0.18); g.fill(); });
    P.layer(P2.shape.rect(box.w + 0.2, 1.2), '#cfc8b8', { lip: 0.7 });
    P.layer(P2.shape.rect(box.w * 0.4, 0.9), '#3f4b50', { lip: 0.3 });
    P.layer(P2.shape.rect(box.w + 0.2, 0.55).map(([a, b]) => [a, b + h - 0.55]), '#d9d3c4', { lip: 0.8 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  return building(x, z, { w, d: 4.2, wallH: h, seed, front, side: plainSide(P2.shade(col, -0.12), [[0, 1.2, '#cfc8b8'], [h - 0.55, 0.55, '#d9d3c4']]), roof: flatRoof('#c9c3b5') });
};
// apartment block: parking on stilts, three floors of balconies, a black water tank on the roof
const apartment = (x, z, { w = 7, floors = 3, col = '#ecdcb9', seed = 740 } = {}) => {
  const wallH = 1.35 + floors * 1.35 + 0.35;
  const front = (P) => {
    const { box } = P; P.gradient(P2.shade(col, 0.05), P2.shade(col, -0.1), 0.6); P.felt(0.5);
    P.layer(P2.shape.rect(box.w + 0.2, 1.35), '#4a4540', { lip: 0.2, shadow: 0.5 });
    P.layer((g) => { for (let x0 = box.x0 + 0.1; x0 <= box.x1; x0 += box.w / 4) g.fillRect(x0 - 0.12, 0, 0.24, 1.35); }, P2.shade(col, -0.05), { lip: 0.6 });
    P.draw((g) => { const r = P2.rng(seed); for (let k = 0; k < 5; k++) { const sx = box.x0 + 0.6 + r() * (box.w - 1.2); g.fillStyle = ['#b9433a', '#3e6aa0', '#e0b13a', '#d8d2c4'][k % 4]; g.beginPath(); g.ellipse(sx, 0.42, 0.28, 0.16, 0, 0, 7); g.fill(); g.fillStyle = '#1f1a17'; g.beginPath(); g.arc(sx - 0.2, 0.15, 0.09, 0, 7); g.arc(sx + 0.2, 0.15, 0.09, 0, 7); g.fill(); } });   // scooters under the stilts
    for (let f = 0; f < floors; f++) {
      const y0 = 1.35 + f * 1.35;
      P.layer((g) => { for (let i = 0; i < 3; i++) { const wx = box.x0 + (i + 0.5) * box.w / 3; g.fillRect(wx - 0.32, y0 + 0.45, 0.64, 0.72); } }, '#3f4a50', { lip: 0.2, shadow: 0.6 });
      P.layer((g) => { for (let i = 0; i < 3; i += 2) { const wx = box.x0 + (i + 0.5) * box.w / 3; g.fillRect(wx - 0.9, y0 + 0.05, 1.8, 0.5); } }, P2.shade(col, -0.18), { lip: 0.8, shadow: 0.8 });   // balconies
      P.draw((g) => { g.fillStyle = 'rgba(40,30,25,.45)'; for (let i = 0; i < 3; i += 2) { const wx = box.x0 + (i + 0.5) * box.w / 3; for (let b = -0.8; b <= 0.8; b += 0.2) g.fillRect(wx + b - 0.02, y0 + 0.12, 0.04, 0.4); } });
    }
    P.layer(P2.shape.rect(box.w + 0.2, 0.35).map(([a, b]) => [a, b + wallH - 0.35]), P2.shade(col, -0.12), { lip: 0.8 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  const tank = P2.fromDrawing((g) => { D.rect(g, -0.42, 0, 0.84, 0.95, 0.2); D.rect(g, -0.15, 0.9, 0.3, 0.14, 0.04); }, { w: 0.9, h: 1.1, name: 'tank' });
  return building(x, z, { w, wallH, seed, front, side: plainSide(col, [[0, 1.35, '#4a4540'], [wallH - 0.35, 0.35, P2.shade(col, -0.12)]]), roof: flatRoof('#cfc7b3'),
    ridge: (rg) => ridgeCard(rg, tank, (P) => { P.gradient('#3a3633', '#1f1c1a', 0.4); P.marks('stripe', { color: '#5a5550', alpha: 0.4, size: 0.12 }); }, { x: w * 0.25, seed: seed + 1 }) });
};
// data centre: louvred walls, a roller door, chillers and solar panels on the roof
const dataCentre = (x, z) => {
  const col = '#dcdad3', front = (P) => {
    const { box } = P; P.gradient(P2.shade(col, 0.05), P2.shade(col, -0.1), 0.6); P.felt(0.4);
    P.layer((g) => { for (let k = 0; k < 4; k++) g.fillRect(box.x0 + 0.6 + k * 1.6, 1.0, 1.2, 1.6); }, '#9ea3a2', { lip: 0.5 });
    P.draw((g) => { g.fillStyle = 'rgba(40,45,48,.45)'; for (let k = 0; k < 4; k++) for (let y = 1.1; y < 2.55; y += 0.16) g.fillRect(box.x0 + 0.65 + k * 1.6, y, 1.1, 0.06); });
    P.layer(P2.shape.rect(2.2, 2.3).map(([a, b]) => [a + box.x1 - 1.8, b]), '#8f9794', { lip: 0.5 });
    P.draw((g) => { g.fillStyle = 'rgba(40,45,48,.35)'; for (let y = 0.15; y < 2.2; y += 0.18) g.fillRect(box.x1 - 2.85, y, 2.1, 0.05); });
    P.layer(P2.shape.rect(box.w + 0.2, 0.3).map(([a, b]) => [a, b + 2.95]), C.cool || '#3d5c8b', { lip: 0.7 });
    P.innerShade('#3a3a36', { alpha: 0.3, blurPx: 10 });
  };
  const chiller = P2.fromDrawing((g) => { D.rect(g, -0.9, 0, 1.8, 0.9, 0.08); }, { w: 1.9, h: 1.0, name: 'chiller' });
  const panel = P2.fromDrawing((g) => { D.rect(g, -1.2, 0, 2.4, 0.9, 0.04); }, { w: 2.5, h: 1.0, name: 'panel' });
  return building(x, z, { w: 10, d: 5, wallH: 3.25, seed: 760, front, side: plainSide(col, [[2.95, 0.3, '#3d5c8b']]), roof: flatRoof('#c7c4bb'),
    ridge: (rg) => {
      for (const cx of [-3.2, -1.1]) ridgeCard(rg, chiller, (P) => { P.fill('#b9bcb8'); P.layer((g) => { for (const fx of [-0.45, 0.45]) { g.beginPath(); g.arc(fx, 0.45, 0.3, 0, 7); g.fill(); } }, '#5d6462', { lip: 0.5 }); }, { x: cx, seed: 761 });
      for (const cx of [1.6, 3.6]) ridgeCard(rg, panel, (P) => { P.fill('#2c3d5a'); P.draw((g) => { g.strokeStyle = 'rgba(200,215,235,.5)'; g.lineWidth = 0.04; for (let u = -1.2; u <= 1.2; u += 0.4) { g.beginPath(); g.moveTo(u, 0); g.lineTo(u, 0.9); g.stroke(); } g.beginPath(); g.moveTo(-1.2, 0.45); g.lineTo(1.2, 0.45); g.stroke(); }); }, { x: cx, seed: 763 });
    } });
};
// the school: two floors of classrooms behind open corridors, painted pale blue and cream
const school = (x, z) => {
  const col = C.school, front = (P) => {
    const { box } = P; P.gradient(P2.shade(col, 0.05), P2.shade(col, -0.1), 0.6); P.felt(0.5);
    for (let f = 0; f < 2; f++) {
      const y0 = 0.3 + f * 2.05;
      P.layer((g) => { for (let i = 0; i < 6; i++) { const dx = box.x0 + 0.9 + i * (box.w - 1.8) / 5; g.fillRect(dx - 0.35, y0 + 0.1, 0.7, 1.35); } }, '#3f7a73', { lip: 0.4, shadow: 0.6 });
      P.layer((g) => { for (let i = 0; i <= 7; i++) g.fillRect(box.x0 + i * box.w / 7 - 0.12, y0, 0.24, 1.9); }, '#efe6d2', { lip: 0.7, shadow: 0.7 });
      P.layer(P2.shape.rect(box.w + 0.2, 0.55).map(([a, b]) => [a, b + y0 + 1.45]), '#efe6d2', { lip: 0.8 });
      if (f === 1) P.draw((g) => { g.fillStyle = 'rgba(59,37,22,.5)'; for (let b = box.x0; b < box.x1; b += 0.22) g.fillRect(b, y0 + 0.02, 0.05, 0.55); g.fillRect(box.x0, y0 + 0.55, box.w, 0.06); });
    }
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  return building(x, z, { w: 11, d: 4.4, wallH: 4.6, seed: 780, front, side: plainSide(col, [[1.75, 0.55, '#efe6d2'], [3.8, 0.55, '#efe6d2']]), roof: flatRoof('#d1cbbd') });
};
// a small bookshop with a canvas awning and books in the window
const bookshop = (x, z) => {
  const col = '#e6d6b6', front = (P) => {
    const { box } = P; P.gradient(P2.shade(col, 0.05), P2.shade(col, -0.1), 0.6); P.felt(0.5);
    P.layer(P2.shape.rect(box.w - 0.8, 1.6).map(([a, b]) => [a, b + 0.25]), '#3f6f73', { lip: 0.5 });
    P.layer((g) => { const r = P2.rng(5); for (let k = 0; k < 14; k++) { const bx = box.x0 + 0.7 + k * 0.24; g.fillStyle = ['#b9433a', '#e0b13a', '#efe0bc', '#3d5c8b', '#5d8a5a'][k % 5]; g.fillRect(bx, 0.45, 0.18, 0.55 + r() * 0.3); } }, '#efe0bc', { lip: 0.3, shadow: 0.5 });
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 0.1, 2.05); g.lineTo(box.x1 + 0.1, 2.05); g.lineTo(box.x1 - 0.2, 2.55); g.lineTo(box.x0 + 0.2, 2.55); g.closePath(); g.fill(); }, '#efe0bc', { lip: 0.8, shadow: 0.9 });
    P.draw((g) => { g.fillStyle = 'rgba(63,111,115,.8)'; for (let u = box.x0; u < box.x1; u += 0.5) g.fillRect(u, 2.05, 0.25, 0.5); });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  return building(x, z, { w: 4.6, d: 3, wallH: 3.0, seed: 790, front, side: plainSide(col), roof: flatRoof('#cbc4b4') });
};
// the elevated metro, far up-screen: one flat cut of piers, deck and a three-car train
const viaduct = (x0, x1, z, withTrain = false) => {
  const len = x1 - x0, pts = P2.fromDrawing((g) => {
    for (let u = -len / 2 + 2; u < len / 2; u += 7.5) { D.rect(g, u - 0.45, 0, 0.9, 4.6); D.rect(g, u - 1.15, 4.35, 2.3, 0.55, 0.08); }
    D.rect(g, -len / 2, 4.85, len, 1.0);
    if (withTrain) D.rect(g, -6, 5.8, 12, 1.35, 0.35);
  }, { w: len + 0.2, h: 7.4, name: 'viaduct' });
  return popup(pts, (P) => {
    P.gradient('#d6d0c4', '#b9b2a4', 0.4); P.felt(0.5);
    P.layer(P2.shape.rect(len + 0.2, 0.35).map(([a, b]) => [a, b + 5.5]), '#c4bcae', { lip: 0.7 });
    if (withTrain) {
      P.layer((g) => { g.beginPath(); g.roundRect ? g.roundRect(-6, 5.8, 12, 1.35, 0.35) : g.rect(-6, 5.8, 12, 1.35); g.fill(); }, '#e4e7e6', { lip: 0.8 });
      P.layer((g) => { g.fillRect(-6, 6.15, 12, 0.22); }, '#2d6fb0', { lip: 0.4 });
      P.layer((g) => { for (let u = -5.4; u < 5.6; u += 0.9) if (Math.abs(u - 0.0) > 0.3 && Math.abs(u + 2.0) > 0.3 && Math.abs(u - 2.0) > 0.3) g.fillRect(u, 6.5, 0.55, 0.42); }, '#3a4752', { lip: 0.2, shadow: 0.5 });
    }
    P.innerShade('#4a4236', { alpha: 0.25, blurPx: 10 });
  }, { x: (x0 + x1) / 2, z, yaw: CAM_YAW, res: 0.7 });
};
// a telecom tower: a red and white lattice with dishes
const telecom = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#b9433a');
  D.poly(g, [[-1.2, 0], [-0.88, 0], [-0.15, 8.5], [-0.38, 8.5]]); D.poly(g, [[0.88, 0], [1.2, 0], [0.38, 8.5], [0.15, 8.5]]);
  for (let k = 1; k < 8; k++) { const y = k * 1.05, hw = 1.04 - y * 0.085; D.rect(g, -hw, y, hw * 2, 0.18); }
  g.fillStyle = ink('#efe6d2'); for (let k = 0; k < 8; k += 2) { const y = k * 1.05 + 0.08, hw = 1.04 - y * 0.085; D.rect(g, -hw, y, hw * 2, 0.18); }
  g.fillStyle = ink('#d8d4cc'); D.ell(g, -0.62, 6.9, 0.4, 0.4); D.ell(g, 0.6, 5.9, 0.36, 0.36); D.rect(g, -0.45, 8.2, 0.9, 0.5, 0.08);
  g.fillStyle = ink('#3a3530'); D.rect(g, -0.07, 8.5, 0.14, 1.0);
}, { w: 2.6, h: 9.6, name: 'telecom' });
// a low concrete bridge parapet with a pipe rail, where the line crosses the canal
const parapet = () => [P2.shape.rect(11, 0.85), (P) => { P.gradient('#d8d2c3', '#bdb6a6', 0.5); P.felt(0.5); P.layer(P2.shape.rect(11.2, 0.16).map(([a, b]) => [a, b + 0.62]), '#8b8580', { lip: 0.6 }); P.marks('panel', { color: '#9b9488', alpha: 0.4, size: 0.12 }); P.innerShade('#5a5040', { alpha: 0.3, blurPx: 6 }); }];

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

// buffer stop at the end of the line: a striped beam on two posts
const bufferStop = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.iron); D.rect(g, -1.0, 0, 0.22, 1.0); D.rect(g, 0.78, 0, 0.22, 1.0);
  g.fillStyle = ink('#c8452d'); D.rect(g, -1.3, 0.8, 2.6, 0.42, 0.06);
  g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 4; k++) D.poly(g, [[-1.15 + k * 0.62, 0.8], [-0.85 + k * 0.62, 0.8], [-0.6 + k * 0.62, 1.22], [-0.9 + k * 0.62, 1.22]]);
}, { w: 2.8, h: 1.4, name: 'buffer' });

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
// the world is built along the line in x order: what the first frame needs at once, the rest a little at a time while
// the visitor reads (and anything the ride is about to show, before it shows it)
const jobs = [];
let jobAt = 0, jobsSorted = false;
const job = (x, fn) => { jobs.push([x, fn]); jobsSorted = false; };
function buildUpTo(x) {
  if (!jobsSorted) { const rest = jobs.splice(jobAt).sort((a, b) => a[0] - b[0]); jobs.push(...rest); jobsSorted = true; }
  while (jobAt < jobs.length && jobs[jobAt][0] <= x) jobs[jobAt++][1]();
}
function buildSome(ms) {
  const t0 = performance.now();
  if (!jobsSorted) buildUpTo(-Infinity);
  while (jobAt < jobs.length && performance.now() - t0 < ms) jobs[jobAt++][1]();
}

if (flags.TEST) {
  voiceHills(2, -12, { w: 14, h: 6.5, seed: 3 });
  popup(...rainTree(11, 6.5), { x: -7, z: -4.5, cross: true, sway: 0.4 });
  popup(...palm(21, 7.2), { x: 11, z: -5.5, cross: true, sway: 0.5 });
  marigoldBush(8, 2.5);
  popup(...stationBoard(BOARDS[0]), { x: -4.5, z: 3.0, yaw: 0.1 });
  popup(...deer(5, 1.0, 'chital'), { x: 13, z: 1.5, yaw: -0.25 });
  popup(...deer(6, 1.0, 'buck'), { x: 15, z: 2.5, yaw: -0.15 });
  campusBlock(-12, -8, { w: 8, floors: 2 });
} else buildWorld();

function buildWorld() {
  rnd = P2.rng(202);
  const blocked = [];                                // [x, z, r]: the footprints of buildings and their forecourts
  const block = (x, z, r) => blocked.push([x, z, r]);
  const inWater = (x, z, m = 0) => CANAL.dist(x, z) < 2.6 + m || Math.hypot((x - LAKE.x) / (LAKE.rx + 0.8 + m), (z - LAKE.z) / (LAKE.rz + 0.8 + m)) < 1
    || MARSH.some(([cx, cz, rx, rz]) => Math.hypot((x - cx) / (rx + m), (z - cz) / (rz + m)) < 1.05);
  const onRoad = (x, z, m = 0) => ROADS.some((R) => R.dist(x, z) < 2.3 + m);
  const nearStation = (x, z) => STOPS.some((sx) => x > sx - 9 && x < sx + 9 && z < trackZ(x) && z > trackZ(x) - 6.5);
  const keep = (x, z, m = 0) => Math.abs(z - trackZ(x)) > 3.4 + m && !inWater(x, z, m * 0.5) && !onRoad(x, z, m)
    && !nearStation(x, z) && blocked.every(([bx, bz, r]) => Math.hypot(x - bx, z - bz) > r + m)
    && Math.hypot((x - OVAL.x) / (OVAL.rx + 1), (z - OVAL.z) / (OVAL.rz + 1)) > 1;
  const at = (x, fn) => job(x, fn);
  const behind = (x, d) => trackZ(x) - d;

  // waveform hills behind everything, a continuous chain of spoken words
  for (let k = 0, x = -36; x < 350; k++, x += between(13, 17)) {
    const z = behind(x, 26 + (k % 2) * 2.5 + between(-0.8, 0.8)), o = { w: between(14, 18), h: between(7.5, 10), seed: 30 + k, col: P2.mix(C.hill, '#d4a066', (k % 3) / 3) };
    at(x - 8, () => voiceHills(x, z, o));
  }

  // the stations: a platform face, the board, a signal
  const platformFace = (x) => { const pts = P2.roughen(P2.shape.rect(12, 0.9), rnd, { amp: 0.004 }); return popup(pts, (P) => { P.gradient('#d6d0c2', '#b9b2a3', 0.5); P.felt(0.5); P.marks('panel', { color: '#8b8578', alpha: 0.35, size: 0.1 }); P.layer(P2.shape.rect(12.2, 0.18).map(([a, b]) => [a, b + 0.72]), C.board, { lip: 0.6 }); P.innerShade('#4a3f30', { alpha: 0.3, blurPx: 8 }); }, { x, z: trackZ(x) - 2.3, yaw: -Math.atan(trackSlope(x)) }); };
  STOPS.forEach((sx, k) => at(sx - 7, () => {
    platformFace(sx - 1);
    boards[k] = popup(...stationBoard(BOARDS[k]), { x: sx + 1, z: trackZ(sx + 1) - 3.6, yaw: CAM_YAW * 0.5 - Math.atan(trackSlope(sx + 1)) * 0.6, res: 1.2 });
    if (k < STOPS.length - 1) popup(...signal(), { x: sx + 11, z: trackZ(sx + 11) - 2.6, yaw: CAM_YAW });
  }));
  at(317, () => popup(...bufferStop(), { x: 318.5, z: trackZ(318.5) + 0.2, yaw: CAM_YAW - Math.atan(trackSlope(318.5)) }));

  // the landmarks, one zone after another
  const building_ = (x, d, r, fn) => { const z = behind(x, d); block(x, z, r); at(x - r, () => fn(x, z)); };
  // IIT Madras: board-marked concrete blocks among rain trees
  building_(-15, 10.5, 6.5, (x, z) => campusBlock(x, z, { w: 10, floors: 3, seed: 701 }));
  building_(15, 11, 6, (x, z) => campusBlock(x, z, { w: 9, floors: 2, col: '#d2c7b0', seed: 705 }));
  // the canal crossing: the bridge's parapets, egrets on the banks
  at(34, () => { for (const s of [-1, 1]) popup(...parapet(), { x: 40.5, z: trackZ(40.5) + s * 1.95, yaw: -Math.atan(trackSlope(40.5)), level: true }); });
  // Papers: the library, a glass atrium in a concrete block
  building_(67, 10.5, 7, (x, z) => campusBlock(x, z, { w: 12, floors: 3, col: '#e2d6bf', atrium: true, seed: 710 }));
  // the IT corridor: glass towers up-screen behind their plazas
  [[81, 13.5, 5.2, 11, C.glass], [89, 16.5, 4.6, 13.5, '#7aa3a6'], [104.5, 13, 5.6, 10, '#6b8f9e'], [113, 16, 4.8, 12.5, C.glass]].forEach(([x, d, w, h, col], i) =>
    building_(x, d, w * 0.8, (x, z) => glassTower(x, z, { w, h, col, seed: 720 + i * 3 })));
  // Models and data: the data centre with its chillers and solar panels
  building_(129, 9.5, 7, (x, z) => dataCentre(x, z));
  // the elevated metro far up-screen, cut in three spans so each rises as it comes into view
  { const z = behind(156, 21); [[134, 149, false], [149, 164, true], [164, 179, false]].forEach(([a, b, tr]) => at(a - 4, () => viaduct(a, b, z, tr))); }
  // Bodhan AI: the school, its running track behind
  building_(190, 9, 7, (x, z) => school(x, z));
  // apartment blocks on stilts
  [[207, 11, '#ecdcb9', 3], [227, 9.5, '#cfe0d6', 3], [240, 12.5, '#ead0c0', 4]].forEach(([x, d, col, floors], i) => building_(x, d, 5, (x, z) => apartment(x, z, { col, floors, seed: 740 + i * 5 })));
  // Blog: a small bookshop by the platform
  building_(252, 7.5, 3.5, (x, z) => bookshop(x, z));
  // Write to me: the telecom tower at the end of the line
  { const x = 305, z = behind(305, 8.5); block(x, z, 2.5); at(x - 3, () => popup(...telecom(), { x, z, yaw: CAM_YAW, res: 0.9 })); }
  // level crossings where the roads meet the line
  for (const R of ROADS) { const xc = R.pts.reduce((b, p) => Math.abs(p[1] - trackZ(p[0])) < Math.abs(b[1] - trackZ(b[0])) ? p : b)[0]; at(xc - 5, () => { popup(...gate(false), { x: xc - 2.6, z: trackZ(xc) + 2.4, yaw: 0.2 }); popup(...gate(true), { x: xc + 4.6, z: trackZ(xc) - 2.6, yaw: 0.1 }); }); }

  // print each variant once, the first time it is used, and stamp it (three-js.md section 9)
  const lazy = (pieces, cross = false) => pieces.map(([pts, paint]) => ({ pts, paint, cross, m: null }));
  const palms = lazy([0, 1, 2, 3, 4].map((k) => palm(40 + k, between(6.5, 9))), true);
  const rains = lazy([0, 1, 2, 3].map((k) => rainTree(50 + k, between(5.5, 7))), true);
  const neems = lazy([0, 1, 2].map((k) => neem(60 + k, between(6, 7.5))), true);
  const bananas = lazy([0, 1].map((k) => banana(80 + k, between(3.2, 4.2))), true);
  const chitals = lazy([0, 1, 2].map((k) => deer(110 + k, between(0.9, 1.05), 'chital')));
  const bucks = lazy([0, 1].map((k) => deer(120 + k, between(0.95, 1.05), 'buck')));
  const egrets = lazy([0, 1].map((k) => egret(130 + k, between(1.6, 1.85))));
  const reedV = lazy([0, 1, 2].map((k) => reeds(140 + k, between(2.4, 3.1))));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const put = (v, o) => { v.m ??= H.printed(v.pts, v.paint, { cross: v.cross, res: 0.85 }); return popup(v.pts, null, { materials: v.m, ...o }); };
  const place = (kind, x, z) => {
    const v = { palm: palms, rain: rains, neem: neems, banana: bananas, deer: chitals, buck: bucks, egret: egrets, reeds: reedV }[kind];
    if (kind === 'bush') { const s = between(0.8, 1.1); return at(x, () => marigoldBush(x, z, { scale: s })); }
    if (!v) return;
    const p = pick(v), sc = between(0.85, 1.15), yw = (rnd() - 0.5) * 0.8;
    const o = v[0].cross ? { x, z, cross: true, sway: kind === 'palm' || kind === 'banana' ? 0.5 : 0.35, scale: sc } : kind === 'reeds' ? { x, z, sway: 0.4, scale: sc } : { x, z, yaw: CAM_YAW + yw };
    at(x, () => put(p, o));
  };
  // egrets standing in the canal and the marsh
  for (const [x, z] of [[38.2, 9], [43, -8.5], [41.5, -15], [264, -8.4], [273.5, -12.6], [276.5, -14.8], [289, -7.4], [268, 9.6], [293, 12.4]]) place('egret', x, z);
  // groves and gardens: each zone its own mix, ~3 identical pieces in view
  const ZONES = [
    [-40, 36, [['rain', 'neem', 'bush', 'deer'], ['rain', 'rain', 'deer', 'buck'], ['neem', 'palm', 'deer'], ['rain', 'bush', 'buck', 'deer']], [['deer', 'bush'], ['buck', 'deer', 'bush'], ['bush', 'bush', 'deer']]],
    [36, 76, [['palm', 'palm', 'bush'], ['rain', 'bush', 'neem']], [['bush', 'banana'], ['bush', 'reeds']]],
    [76, 135, [['palm', 'bush'], ['rain', 'bush', 'bush'], ['palm', 'palm', 'bush']], [['bush', 'bush'], ['bush', 'banana']]],
    [135, 200, [['neem', 'banana', 'bush'], ['rain', 'bush'], ['palm', 'banana', 'bush']], [['bush', 'banana'], ['bush', 'bush', 'banana']]],
    [200, 252, [['banana', 'palm', 'bush'], ['neem', 'bush', 'banana'], ['palm', 'palm', 'bush']], [['bush', 'banana'], ['banana', 'bush']]],
    [252, 312, [['reeds', 'reeds', 'egret'], ['reeds', 'palm', 'reeds'], ['reeds', 'egret', 'reeds', 'bush']], [['reeds', 'reeds'], ['reeds', 'egret', 'reeds']]],
    [312, 360, [['palm', 'bush'], ['neem', 'reeds', 'bush']], [['bush', 'reeds']]],
  ];
  const zoneOf = (x) => ZONES.find(([a, b]) => x >= a && x < b);
  const gi = new Map();
  for (let x = -36; x < 345; x += between(5.5, 8.5)) for (const side of [-1, 1]) {
    const Z = zoneOf(x), z = trackZ(x) + (side < 0 ? -between(5.5, 15) : between(6.5, 10.5));
    if (!keep(x, z, 0.6)) continue;
    const list = side < 0 ? Z[2] : Z[3], key = Z[0] * 2 + side, i = gi.get(key) ?? 0; gi.set(key, i + 1);
    const kinds = list[i % list.length], n = kinds.length;
    kinds.forEach((k, j) => { const a = (j / n) * 6.283 + rnd(), r = 1.2 + rnd() * 1.6, px = x + Math.cos(a) * r * 1.4, pz = z + Math.sin(a) * r; if (k === 'reeds' ? !onRoad(px, pz) && Math.abs(pz - trackZ(px)) > 3.2 && !nearStation(px, pz) : keep(px, pz)) place(k, px, pz); });
  }
  // low pieces just behind the line, in the lens's sharp band: each zone its own
  for (let x = -34; x < 342; x += between(4.5, 7)) {
    const z = behind(x, between(4.2, 6.8)); if (!keep(x, z, 0.2)) continue;
    const low = x < 36 ? ['deer', 'bush', 'buck'] : x > 252 && x < 312 ? ['reeds', 'egret', 'reeds'] : ['bush', 'banana', 'bush'];
    place(low[Math.floor(rnd() * low.length)], x, z);
  }
  // reeds fringe the marsh's water
  MARSH.forEach(([cx, cz, rx, rz], i) => { for (let a = 0; a < 6.28; a += 0.6 + rnd() * 0.4) { const x = cx + Math.cos(a) * (rx + 0.6), z = cz + Math.sin(a) * (rz + 0.5); if (Math.abs(z - trackZ(x)) > 3.2) place('reeds', x, z); } });
  // mid-ground hillocks in the sharp band where the land is open: small spoken words just behind the line
  for (const x of [-30, -2, 30, 148, 170, 258, 300]) { const z = behind(x, between(7, 8.5)); if (keep(x, z, 1.5)) { const o = { w: between(7.5, 9.5), h: between(3.6, 4.6), n: 3, seed: 300 + Math.round(x), col: P2.mix(C.hill, '#d9b07a', 0.5) }; at(x - 5, () => voiceHills(x, z, o)); } }
  // the line's own edges: grass tufts, overhead line masts, stacked concrete sleepers (low fillers for the sharp band)
  const r3 = P2.rng(808);
  const tuftV = lazy([0, 1, 2, 3].map((k) => { const w = 1.4 + k * 0.25, col = ['#8f9455', '#9a9a58', '#7f8f4c', '#a6a463'][k]; return [P2.roughen(P2.shape.mound(r3, { w, h: w * 0.62, lobes: 7, depth: 0.42 }), r3), (P) => {
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.5); P.felt(0.5);
    P.layer((g) => { const rr = P2.rng(k + 5); for (let q = 0; q < 6; q++) { const x = P.box.x0 + 0.15 + rr() * (P.box.w - 0.3); P2.fillLeaf(g, x, 0, P.box.h * (0.55 + rr() * 0.35), 1.2 + (rr() - 0.5) * 0.9, 0.22); } }, P2.shade(col, 0.22), { lip: 0.6 });
    P.marks('tick', { color: P2.shade(col, -0.45), alpha: 0.45, size: 0.06, angle: 1.3 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 6 }); }]; }));
  const mastV = lazy([P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4f5553'); D.rect(g, -0.13, 0, 0.26, 5.0, 0.03); D.rect(g, -0.35, 0, 0.7, 0.3, 0.05);
    D.rect(g, -0.05, 4.62, 1.75, 0.08); D.poly(g, [[0.1, 4.66], [0.55, 4.66], [0.1, 4.25]]); D.rect(g, 1.58, 4.18, 0.06, 0.48);
    g.fillStyle = ink('#9c8f7c'); D.rect(g, 1.5, 4.04, 0.22, 0.16, 0.05);
    g.fillStyle = ink('#4a4e4d', 'print'); for (let k = 1; k < 8; k++) D.rect(g, -0.13, k * 0.6, 0.26, 0.04);
  }, { w: 3.8, h: 5.1, name: 'mast' })]);
  const sleeperV = lazy([P2.drawnPiece((g, ink) => { for (let k = 0; k < 4; k++) { g.fillStyle = ink(k % 2 ? '#b8b2a6' : '#a8a296'); D.rect(g, -1.1 + (k % 2) * 0.1, k * 0.28, 2.2, 0.32, 0.04); } g.fillStyle = ink('#5d5850', 'print'); for (let k = 0; k < 4; k++) { D.rect(g, -0.75, k * 0.28 + 0.1, 0.12, 0.08); D.rect(g, 0.63, k * 0.28 + 0.1, 0.12, 0.08); } }, { w: 2.5, h: 1.2, name: 'sleepers' })]);
  const nearCrossing = (x) => ROADS.some((R) => R.dist(x, trackZ(x)) < 3) || (x > 34 && x < 47);
  for (let x = -36; x < 345; x += 0.9 + r3() * 1.6) {
    const side = r3() < 0.55 ? -1 : 1, z = trackZ(x) + side * (2.0 + r3() * 2.4), s = 0.8 + r3() * 0.5, v = pick(tuftV);
    if (onRoad(x, z) || inWater(x, z, -1.4)) continue;
    if (!(side < 0 && STOPS.some((sx) => x > sx - 9 && x < sx + 8))) at(x, () => put(v, { x, z, scale: s, sway: 0.3 }));
  }
  for (let x = -34; x < 340; x += 10) { const z = trackZ(x) - 2.7; if (!nearCrossing(x) && !STOPS.some((sx) => x > sx - 9 && x < sx + 13)) at(x, () => put(mastV[0], { x, z, yaw: CAM_YAW - Math.atan(trackSlope(x)) * 0.5 })); }
  for (let x = -20; x < 340; x += 23 + r3() * 9) { const z = trackZ(x) + 3.2; if (!nearCrossing(x) && !onRoad(x, z, 0.5)) { const yw = CAM_YAW + (r3() - 0.5) * 0.3; at(x, () => put(sleeperV[0], { x, z, yaw: yw })); } }
  // big near trees along the bottom edge: the lens blurs them, they sell the miniature
  for (let x = -30; x < 345; x += between(13, 19)) { const z = trackZ(x) + between(15, 18); if (!onRoad(x, z, 1) && !inWater(x, z)) { const v = pick(rnd() < 0.6 ? palms : rains), sc = between(1.1, 1.3); at(x, () => put(v, { x, z, cross: true, sway: 0.4, scale: sc })); } }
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
  buildUpTo(Math.max(to, ride.nose) + 50);
  if (instant || reduce || first) {
    ride.nose = to; ride.moving = false; ride.cam = null;
    if (first) ride.arriveAfterOpen = true; else arrive();
    return;
  }
  ride.from = ride.nose; ride.to = to; ride.t = 0; ride.dur = Math.min(1.6 + Math.abs(to - ride.nose) * 0.09, 10); ride.moving = true;
  fire('ride:depart', { k });
}
window.__ride = { go, get k() { return ride.k; }, get moving() { return ride.moving; }, get progress() { return (ride.nose - STOP_NOSE(0)) / (STOP_NOSE(STOPS.length - 1) - STOP_NOSE(0)); }, count: STOPS.length };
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
  // the camera follows 0.4 s behind: the train visibly pulls away, then brakes back into its place in frame
  const tall = ctx.frame.aspect < 1, lead = tall ? -1.5 : 5, want = ride.nose + lead;
  ride.cam = ride.cam === null || reduce || dt === 0 ? want : ride.cam + (want - ride.cam) * (1 - Math.exp(-dt / 0.4));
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
  if (!opened) return;
  if (reduce) { for (const h of reveal) if (!h._up) { h._up = true; h.reset(1); } return; }
  const edge = (ride.cam ?? ride.nose) + REVEAL_AHEAD;
  const batch = reveal.filter((h) => !h._up && h.x < edge);
  if (!batch.length) return;
  const zs = batch.map((h) => h.z), zMax = Math.max(...zs), zMin = Math.min(...zs);
  for (const h of batch) { h._up = true; H.fold(h, true, (batch.length > 6 ? 0.08 + 0.7 * (zMax - h.z) / Math.max(1, zMax - zMin) : 0.02) + h.jit); }
});
if (!flags.TEST) {
  buildUpTo(ride.nose + 50);
  H.onStep(() => { const c = ride.cam ?? ride.nose; buildUpTo(c + REVEAL_AHEAD + 16); if (!ride.moving) buildSome(6); });
}
H.onRestart(() => { opened = false; ride.clock = 0; ride.timers.length = 0; ride.arriveAfterOpen = true; for (const h of reveal) h._up = false; });

// ---- 6. a living world: egrets crossing, cloud shadows ------------------------------------------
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
