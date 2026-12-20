/* Ashwin Sankar: a paper bullet train through an invented city, stop by stop.

PAPER SPEC
BRIEF      Personal research site of a speech scientist (IIT Madras, AI4Bharat, Bodhan AI) who builds TTS / ASR for
           India's languages. Papercraft; a bullet train carries the visitor from section to section through a city
           that is postmodern up close (pastel fronts, giant arches, columns, pediments, stripes) and futuristic far off.
SUBJECT    An invented city along a high-speed line: a station hall, a river, a library of book spines, a gateway the
           line runs through, a stadium, a data hall painted with a waveform, a metro on its viaduct, a school, a
           harbour with cranes, a print quarter, the seafront and a telecom needle at the end of the line. Twist: the
           glass skyline's tops trace the loudness of spoken words, and each car carries the letter "a" in two scripts.
STOCK      cream cardstock for pieces, quiet fibre; kraft backs
PALETTE    ground #e2dccc, pavers rose #e8c4b8 mint #cde0cf butter #eedfae, asphalt #8b8782, slab track #b9b3a7,
           water #7fa9ad / sea #6f9fae, sand #ead9b2; building pastels rose #e9a4a0, mint, butter, lilac #b8a3cc with
           accents teal #3f8f8c, coral #e0806a, navy #2f4a6e, ochre #d9a650; glass #7fa6b4..#b9b3c9; train white
           #f3f1ea, stripe #1f6f78, gold #d9a43a; leak #9a5f34
LIGHT      day key from screen-left; the ride's progress blends day -> golden -> dusk, windows light up at the end
LENS       fov 26, pitch 43, dist 52; sharp band on the line; the skyline and big near trees blur
GROUND     printed in tiles: pastel paved blocks, avenues and cross streets, parks, station piazzas with rays, the
           river, the harbour basin, the sea and its sand, a slab track with rail clips and two rails
LAYOUT     the line is the leading line, left to right in long bends; six stations 124 units apart; a near row of low
           postmodern blocks, a taller row behind, the skyline beyond; the camera side stays low
MOTION     a scroll, swipe or key sends the train on: ~7 s a leg on a trapezoid speed profile, the camera 0.4 s
           behind; pieces fold up as they near the frame's right edge; the board nods, the departures board flips
LIFE       trees toss in the train's wake, pigeons take off from the piazzas, a metro runs to and fro, signals clear,
           birds cross, cloud shadows
TYPES      box folds (buildings, cars), cards (towers, trees, props, boards), a cut-out gateway, a folded nose
SOUND      none (a website never sonifies scroll)
BANNED     sky, horizon, gloss, grey shadows, scale / fade pop-ins, stamped repeats, flat fills
QA         ?test card; every stop on desktop and phone; mid-leg frames; build time
*/
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

// fonts the prints use (scripts on the coaches, the station board): loaded before anything prints
const SCRIPT_FONTS = ['tamil', 'devanagari', 'telugu', 'kannada', 'malayalam', 'bengali', 'gujarati', 'gurmukhi', 'oriya'];
const base = new URL('.', import.meta.url).href;
await Promise.all(SCRIPT_FONTS.map(async (s) => { try { const f = new FontFace(`PC ${s}`, `url(${base}fonts/a-${s}.woff2)`, { weight: '700' }); await f.load(); document.fonts.add(f); } catch (e) { /* fall back to system fonts */ } }));
const SCRIPT_STACK = SCRIPT_FONTS.map((s) => `'PC ${s}'`).join(', ') + ', sans-serif';

const C = {
  ground: '#e2dccc', groundB: '#d6cfbc', wash: '#d9d2c0', pave: '#ebe4d4', paveB: '#ddd3c0', pink: '#e8c4b8', mint: '#cde0cf', butter: '#eedfae', sky: '#bcd3dc',
  lawn: '#b5ba82', lawnB: '#a2ad72', asphalt: '#8b8782', slab: '#b9b3a7', slabB: '#a49e92', rail: '#3f3934',
  water: '#7fa9ad', waterB: '#5f8f97', sea: '#6f9fae', seaB: '#4f8396', sand: '#ead9b2', bank: '#e7e0d0',
  palm: '#5c7b44', palmB: '#7d984d', trunk: '#8b6a47', tree: '#6b8f4e', treeB: '#86a35a', cypress: '#4d6b44',
  body: '#f3f1ea', stripe: '#1f6f78', gold: '#d9a43a', glassD: '#27323d', iron: '#463a35', ink: '#3b2516', board: '#f2c42a',
  coral: '#e0806a', teal: '#3f8f8c', lilac: '#b8a3cc', ochre: '#d9a650', rose: '#e9a4a0', cream: '#f1e6cf', navy: '#2f4a6e',
};

// ---- the line: the railway is the leading line, long gentle bends through the city ----------------------------------
const trackZ = (x) => 1.2 + Math.sin(x * 0.021 + 0.6) * 3.2 + Math.sin(x * 0.068 + 1.9) * 1.2;
const trackSlope = (x) => (trackZ(x + 0.05) - trackZ(x - 0.05)) / 0.1;
const LEG = 124;
const STOPS = [0, 1, 2, 3, 4, 5].map((k) => k * LEG);   // the stations (x of each board): About, Papers, Models and data, Bodhan AI, Blog, Contact
const STOP_NOSE = (k) => STOPS[k] + 4;                    // the train halts with its cab beside the board
const RIDE = { x0: STOPS[0] };
const X0 = -45, X1 = STOPS[5] + 50;
const H = createHarness({
  ground: C.ground, bounds: { x0: X0, x1: X1, z0: -46, z1: 30 },
  view: { pitch: 43, dist: 52, fov: 26, target: [RIDE.x0 + 6, 1.2, trackZ(RIDE.x0) - 1.5] },
  testView: { dist: 34, target: [3, 1.5, -2] },
  autoOpen: false, roam: true, crossTurn: 30,
  light: { leak: '#9a5f34', shadowExtent: 66 },
  lens: { haze: '#d8cdb8', greenDesat: 0.15 },
});
const { flags } = H;
const reveal = [];                         // pieces that rise as the ride brings them into view
const boards = [];                         // the station boards: they nod when the train arrives
const add = (h) => { reveal.push(h); return h; };
// the camera travels, so pieces face the TRAVELLING camera (it looks ~6 deg off the -z axis), not the opening one
const yawRnd = P2.rng(77), CAM_YAW = -0.1, faceYaw = (cross) => cross ? CAM_YAW + (yawRnd() < 0.5 ? -1 : 1) * (0.5 + (yawRnd() - 0.5) * 0.2) : CAM_YAW + (yawRnd() - 0.5) * 0.48;
const popup = (pts, paint, o = {}) => add(H.popup(pts, paint, { yaw: o.node ? 0 : faceYaw(!!o.cross), ...o }));
const D = P2.draw2;
const behind = (x, d) => trackZ(x) - d;

// ---- 1. the printed ground: a city plan, printed in tiles along the line -------------------------------------------------
const trackPts = []; for (let x = X0; x <= X1; x += 0.5) trackPts.push([x, trackZ(x)]);
const offsetLine = (d, x0 = X0, x1 = X1) => { const p = []; for (let x = x0; x <= x1; x += 1) p.push([x, trackZ(x) + d]); return p; };
// water: the river (About -> Papers), the harbour basin (Bodhan AI -> Blog), the sea (Blog -> the end of the line)
const RIVER = P2.pathLine([[54, 30], [57, 14], [61, trackZ(61)], [64, -12], [60, -28], [66, -46]]);
const HARBOUR = { x0: 410, x1: 470 };
const SEA = { x0: 540 };
const harbourPts = () => { const p = [[HARBOUR.x0, -46]]; for (let x = HARBOUR.x0; x <= HARBOUR.x1; x += 2) p.push([x, trackZ(x) - 9.5 - Math.sin((x - HARBOUR.x0) / (HARBOUR.x1 - HARBOUR.x0) * Math.PI) * 1.5]); p.push([HARBOUR.x1, -46]); return p; };
const seaPts = () => { const p = [[SEA.x0 - 6, -46]]; for (let x = SEA.x0 - 6; x <= X1 + 2; x += 2) { const k = Math.min(1, (x - SEA.x0 + 6) / 14); p.push([x, trackZ(x) - 30 + 18 * Math.pow(k, 0.7) + Math.sin(x * 0.2) * 0.6]); } p.push([X1 + 2, -46]); return p; };
// city blocks either side: avenues parallel to the line, cross streets between them (nothing crosses the line at grade)
const AVE_UP = -5.4, AVE_DOWN = 7.2;
const CROSS = []; for (let x = 18; x < X1 - 10; x += 34 + ((x * 7) % 11)) if (Math.abs(x - 61) > 9 && !(x > HARBOUR.x0 - 6 && x < HARBOUR.x1 + 6)) CROSS.push(x);
const PLAZA = STOPS.map((sx, k) => ({ x: sx + 4, z: behind(sx + 4, 8.6), r: k === 0 ? 4.6 : 3.6 }));
function groundTile(t) {
  const { g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts, water } = t;
  washes([C.groundB, C.wash, C.ground, '#ddd5c2', C.groundB]);
  // paved blocks in pastel pavers, between the avenues and the cross streets
  const pal = [C.pave, C.pink, C.mint, C.butter, C.paveB];
  let bi = 0;
  for (let i = -1; i < CROSS.length; i++) {
    const a = i < 0 ? X0 : CROSS[i] + 2.2, b = i + 1 < CROSS.length ? CROSS[i + 1] - 2.2 : X1;
    for (const [z0, z1] of [[-30, AVE_UP - 1.6], [3.0, AVE_DOWN - 1.6], [AVE_DOWN + 1.6, 24]]) {
      const pts = []; for (let x = a; x <= b; x += 2) pts.push([x, trackZ(x) + z1]); for (let x = b; x >= a; x -= 2) pts.push([x, trackZ(x) + z0]);
      torn(pts, P2.rgba(pal[bi++ % pal.length], 0.75));
    }
  }
  // parks: lawns with a curved path
  for (const [cx, o, w, d] of [[30, 12, 16, 6], [96, -15, 18, 7], [150, 13, 14, 5], [214, -16, 20, 7], [300, 13, 16, 6], [356, -15, 14, 6], [500, 12, 14, 5], [600, 12, 18, 6]]) {
    const cz = trackZ(cx) + o; torn([[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]], P2.rgba(C.lawn, 0.9));
    line(P2.pathLine([[cx - w / 2, cz + 0.5], [cx - w / 6, cz - d / 4], [cx + w / 6, cz + d / 4], [cx + w / 2, cz - 0.5]]).pts, 0.6, P2.rgba('#efe6d0', 0.9));
  }
  // avenues and cross streets: asphalt, kerbs, dashes, zebra crossings
  const road = (pts, half) => { torn(bandOf(pts, half + 0.25), P2.rgba('#cfc7b6', 0.9)); torn(bandOf(pts, half), C.asphalt); g.save(); g.setLineDash([0.9 * ppu, 0.7 * ppu]); line(pts, 0.1, P2.rgba('#f3ecd9', 0.85)); g.restore(); };
  for (const d of [AVE_UP, AVE_DOWN]) road(offsetLine(d), 1.3);
  for (const x of CROSS) {
    road([[x, trackZ(x) + AVE_UP - 22], [x, trackZ(x) + AVE_UP]], 1.1); road([[x, trackZ(x) + AVE_DOWN], [x, trackZ(x) + AVE_DOWN + 18]], 1.1);
    g.fillStyle = P2.rgba('#f6f0e2', 0.9); for (const d of [AVE_UP - 1.9, AVE_DOWN + 1.9]) for (let u = -0.9; u <= 0.9; u += 0.36) g.fillRect(X(x + u - 0.1), Z(trackZ(x) + d - 0.5), 0.2 * ppu, 1.0 * ppu);
  }
  // station piazzas: postmodern paving, rings and rays
  for (const { x, z, r } of PLAZA) {
    torn(Array.from({ length: 40 }, (_, i) => [x + Math.cos(i / 40 * 6.283) * r * 1.5, z + Math.sin(i / 40 * 6.283) * r * 0.55]), C.cream);
    g.save(); g.translate(X(x), Z(z)); g.scale(1.5, 0.55);
    for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? P2.rgba(C.coral, 0.35) : P2.rgba(C.teal, 0.25); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.92 * ppu, k / 16 * 6.283, (k + 1) / 16 * 6.283); g.fill(); }
    g.fillStyle = C.cream; g.beginPath(); g.arc(0, 0, r * 0.35 * ppu, 0, 7); g.fill(); g.restore();
  }
  // water
  water(bandOf(RIVER.pts, 3.2), { colors: [C.water, C.waterB], rim: C.bank, rimPts: bandOf(RIVER.pts, 3.9), deepPts: bandOf(RIVER.pts, 1.4), flow: 1.4, edge: 'cut' });
  water(harbourPts(), { colors: [C.water, C.waterB], rim: '#cfc8b8', edge: 'cut' });
  torn(seaPts().map(([x, z]) => [x, z + 1.6]), C.sand);
  water(seaPts(), { colors: [C.sea, C.seaB], rim: '#f3ead6', foam: 'rgba(250,246,236,0.85)' });
  // the quays of the harbour: container yards in rows
  for (let x = HARBOUR.x0 - 22; x < HARBOUR.x0 - 4; x += 3.2) for (let r = 0; r < 3; r++) { const z = behind(x, 12 + r * 2.4); g.fillStyle = [C.coral, C.teal, C.ochre, C.navy][(Math.round(x) + r) % 4]; g.fillRect(X(x), Z(z), 2.6 * ppu, 1.0 * ppu); }
  // the rail corridor: a green verge, a concrete slab track, two rails with a lit edge
  torn(bandOf(trackPts, 2.6), P2.rgba(C.lawnB, 0.7));
  torn(bandOf(trackPts, 1.45), C.slabB);
  torn(bandOf(trackPts, 1.2), C.slab);
  for (let x = X0; x <= X1; x += 1.25) {
    const z = trackZ(x), a = Math.atan(trackSlope(x));
    g.save(); g.translate(X(x), Z(z)); g.rotate(a);
    g.fillStyle = P2.rgba('#8f897e', 0.7); g.fillRect(-0.03 * ppu, -1.15 * ppu, 0.06 * ppu, 2.3 * ppu);   // the slab joints
    g.fillStyle = P2.rgba('#5e5850', 0.9); for (let k = -1; k <= 1; k += 2) for (let q = 0; q < 2; q++) g.fillRect((q * 0.62 - 0.4) * ppu, (k * 0.62 - 0.12) * ppu, 0.14 * ppu, 0.24 * ppu);   // rail clips
    g.restore();
  }
  for (const s of [-1, 1]) {
    const rail = trackPts.map(([x, z]) => { const n = Math.hypot(1, trackSlope(x)); return [x - s * 0.62 * trackSlope(x) / n, z + s * 0.62 / n]; });
    line(rail, 0.14, C.rail); line(rail.map(([x, z]) => [x, z - 0.05]), 0.045, P2.rgba('#efe8da', 0.85));
  }
  drifts((x, y) => {   // grass ticks on the verges and lawns, petals on the paving
    if (rnd() < 0.8) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#8a8d55' : '#a3a466', 0.6); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 4); g.stroke(); }
    else { g.fillStyle = rnd() < 0.6 ? '#f4ece0' : '#e7a2b4'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
  }, { n: 9000 });
}

// ---- 2. the pieces ----------------------------------------------------------------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);

// a palm on the seafront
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
// ---- trees: lollipops and cones in rows (the postmodern street tree), palms on the seafront --------------------------
const lollipop = (seed, h, col = C.tree) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), R = h * 0.3;
  g.fillStyle = ink(C.trunk); D.rect(g, -0.1, 0, 0.2, h - R * 1.2, 0.05);
  g.fillStyle = ink(col); D.ell(g, 0, h - R, R, R);
  g.fillStyle = ink(P2.shade(col, 0.16)); D.ell(g, -R * 0.2, h - R * 0.8, R * 0.62, R * 0.6);
  g.fillStyle = ink(P2.shade(col, -0.2), 'print'); for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.85; P2.fillLeaf(g, Math.cos(a) * d, h - R + Math.sin(a) * d, R * 0.22, r() * 6.28, 0.5); }
}, { w: h * 0.7, h: h * 1.02, name: 'lollipop' });
const cone = (seed, h, col = C.cypress) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), w = h * 0.2;
  g.fillStyle = ink(C.trunk); D.rect(g, -0.08, 0, 0.16, h * 0.15);
  g.fillStyle = ink(col); D.poly(g, [[-w, h * 0.12], [w, h * 0.12], [w * 0.5, h * 0.7], [0, h], [-w * 0.5, h * 0.7]]);
  g.fillStyle = ink(P2.shade(col, 0.18), 'print'); for (let k = 0; k < 10; k++) { const y = h * (0.18 + r() * 0.7), s = w * (1 - (y / h)) * 0.9; P2.fillLeaf(g, (r() - 0.5) * s, y, w * 0.4, 1.57 + (r() - 0.5), 0.35); }
}, { w: h * 0.45, h: h * 1.02, name: 'cone' });
// a box hedge in a planter
const planter = (seed, w) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed);
  g.fillStyle = ink([C.coral, C.teal, C.ochre, C.lilac][seed % 4]); D.rect(g, -w / 2, 0, w, 0.5, 0.05);
  g.fillStyle = ink(C.treeB); D.rect(g, -w / 2 + 0.1, 0.45, w - 0.2, 0.55, 0.25);
  g.fillStyle = ink(P2.shade(C.treeB, -0.2), 'print'); for (let k = 0; k < 8; k++) P2.fillLeaf(g, -w / 2 + 0.3 + r() * (w - 0.6), 0.6 + r() * 0.3, 0.16, r() * 6.28, 0.5);
}, { w: w + 0.2, h: 1.1, name: 'planter' });
// a street lamp: a pole and a disc that lights at dusk
const streetLamp = () => [P2.fromDrawing((g) => { D.rect(g, -0.06, 0, 0.12, 3.2); D.ell(g, 0, 3.35, 0.32, 0.22); D.rect(g, -0.22, 0, 0.44, 0.18, 0.04); }, { w: 0.8, h: 3.7, name: 'lamp' }),
  (P) => { P.fill('#3e4a52'); P.layer((g) => { g.beginPath(); g.ellipse(0, 3.35, 0.24, 0.15, 0, 0, 7); g.fill(); }, '#fff3c8', { lip: 0.5 }); P.glow((g) => { g.beginPath(); g.ellipse(0, 3.35, 0.24, 0.15, 0, 0, 7); g.fill(); }); }];
// pigeons on the piazzas: they scatter when the train comes in
const pigeon = (seed) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#8d8c93'); D.ell(g, 0, 0.32, 0.3, 0.17); D.ell(g, -0.26, 0.48, 0.11, 0.1); D.poly(g, [[0.2, 0.36], [0.48, 0.42], [0.46, 0.28]]);
  g.fillStyle = ink('#5d7a7a', 'print'); D.ell(g, -0.2, 0.4, 0.09, 0.07);
  g.fillStyle = ink('#c2604a'); D.rect(g, -0.04, 0, 0.04, 0.18); D.rect(g, 0.06, 0, 0.04, 0.18);
}, { w: 1.1, h: 0.72, name: 'pigeon' });

// ---- postmodern buildings: box folds whose fronts are the architecture -------------------------------------------------
const flatRoof = (col) => (P) => { P.gradient(P2.shade(col, 0.04), P2.shade(col, -0.1), 0.5); P.felt(0.5); P.marks('dot', { color: P2.shade(col, -0.35), alpha: 0.3, size: 0.02, density: 0.5 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.25, blurPx: 6 }); };
const plainSide = (col, bands = []) => (P) => { P.gradient(P2.shade(col, 0.0), P2.shade(col, -0.14), 0.6); P.felt(0.5); const cx = P.box.x0 + P.box.w / 2; for (const [y, h, c] of bands) P.layer(P2.shape.rect(P.box.w + 0.2, h).map(([a, b]) => [a + cx, b + y]), c, { lip: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };
const ridgeCard = (parent, pts, paint, { x = 0, seed = 1 } = {}) => { const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 44, seed }); m.position.x = x; parent.add(m); return m; };
const building = (x, z, { w, d = 4, wallH, front, side, roof, seed, yaw = CAM_YAW * 0.4 + (P2.rng(seed)() - 0.5) * 0.12, ridge = null, roofH = 0.22 }) => {
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.12, paper: H.paper, seed, paints: { front, gable: side, roof }, print: H.cardOpts(x, z) });
  if (ridge) ridge(node.userData.ridge);
  const h = add(H.popup(null, null, { node, height: wallH, x, z, yaw }));
  H.glowing(h.group);   // its windows light up at dusk
  return h;
};
// toppers: the postmodern hat on a plain box
const TOPPERS = {
  pediment: (w) => P2.fromDrawing((g) => { D.poly(g, [[-w / 2, 0], [-0.5, 0], [-0.5, w * 0.2], [-w / 2 + 0.2, 0.25]]); D.poly(g, [[0.5, 0], [w / 2, 0], [w / 2 - 0.2, 0.25], [0.5, w * 0.2]]); D.rect(g, -w / 2, 0, w, 0.3); }, { w: w + 0.2, h: w * 0.22 + 0.2, name: 'pediment' }),
  half: (w) => P2.fromDrawing((g) => { g.beginPath(); g.arc(0, 0, w * 0.32, 0, Math.PI); g.fill(); D.rect(g, -w * 0.4, 0, w * 0.8, 0.25); }, { w: w * 0.82, h: w * 0.34, name: 'half' }),
  step: (w) => P2.fromDrawing((g) => { for (let k = 0; k < 3; k++) D.rect(g, -w * (0.42 - k * 0.12), k * 0.55, w * (0.84 - k * 0.24), 0.6); }, { w: w * 0.88, h: 1.8, name: 'step' }),
  ball: (w) => P2.fromDrawing((g) => { D.rect(g, -0.35, 0, 0.7, 0.6); D.ell(g, 0, 1.15, 0.62, 0.62); }, { w: 1.4, h: 1.85, name: 'ball' }),
};
const topperPaint = (col, accent) => (P) => { P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.08), 0.5); P.felt(0.4); P.layer(P2.shape.rect(P.box.w + 0.2, 0.3), accent, { lip: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); };
// the front: a pastel wall, a plinth, a cornice, a window grid, and one big gesture
function pomoFront({ col, accent, trim = C.cream, floors = 3, gesture = 'arch', stripes = false, seed = 1 }) {
  return (P) => {
    const { box } = P, r = P2.rng(seed), W = box.w, top = box.y1;
    P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.08), 0.6); P.felt(0.5);
    if (stripes) P.layer((g) => { for (let y = 1.1; y < top - 0.6; y += 0.9) g.fillRect(box.x0 - 0.1, y, W + 0.2, 0.28); }, P2.mix(col, accent, 0.45), { lip: 0.5, shadow: 0.4 });
    P.layer(P2.shape.rect(W + 0.2, 0.7), trim, { lip: 0.7 });                                              // plinth
    P.layer(P2.shape.rect(W + 0.2, 0.32).map(([a, b]) => [a, b + top - 0.32]), trim, { lip: 0.8 });       // cornice
    const fh = (top - 1.4) / floors, cols = Math.max(2, Math.round(W / 1.25));
    const wins = [];
    for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
      const wx = box.x0 + (i + 0.5) * W / cols, wy = 1.05 + f * fh + fh * 0.22;
      if ((gesture === 'arch' || gesture === 'portal') && Math.abs(wx) < W * 0.2 && wy < top * 0.62) continue;
      if (gesture === 'oculus' && Math.hypot(wx, wy - top * 0.62) < W * 0.2) continue;
      wins.push([wx, wy, Math.min(0.62, W / cols * 0.5), fh * 0.5, r() < 0.7]);
    }
    P.layer((g) => { for (const [wx, wy, ww, wh] of wins) g.fillRect(wx - ww / 2, wy, ww, wh); }, '#3a4652', { lip: 0.25, shadow: 0.6 });
    P.draw((g) => { g.fillStyle = 'rgba(235,245,245,.22)'; for (const [wx, wy, ww, wh] of wins) g.fillRect(wx - ww / 2 + 0.05, wy + wh * 0.55, ww * 0.35, wh * 0.4); });
    P.glow((g) => { for (const [wx, wy, ww, wh, on] of wins) if (on) g.fillRect(wx - ww / 2 + 0.04, wy + 0.04, ww - 0.08, wh - 0.08); });
    if (gesture === 'arch' || gesture === 'portal') {   // a giant arch cut through the front, a keystone over it
      const aw = W * 0.18, ah = top * 0.6;
      P.layer((g) => { g.beginPath(); g.moveTo(-aw, 0.7); g.lineTo(-aw, ah - aw); g.arc(0, ah - aw, aw, Math.PI, 0, true); g.lineTo(aw, 0.7); g.closePath(); g.fill(); }, accent, { lip: 0.9, shadow: 0.9 });
      P.layer((g) => { const iw = aw * 0.72; g.beginPath(); g.moveTo(-iw, 0.7); g.lineTo(-iw, ah - aw); g.arc(0, ah - aw, iw, Math.PI, 0, true); g.lineTo(iw, 0.7); g.closePath(); g.fill(); }, gesture === 'portal' ? C.glassD : P2.shade(accent, -0.35), { lip: 0.3, shadow: 0.7 });
      P.layer((g) => { g.beginPath(); g.moveTo(-0.35, ah + 0.15); g.lineTo(0.35, ah + 0.15); g.lineTo(0.22, ah - 0.45); g.lineTo(-0.22, ah - 0.45); g.closePath(); g.fill(); }, trim, { lip: 0.8 });
      P.glow((g) => { const iw = aw * 0.6; g.fillRect(-iw, 0.75, iw * 2, ah * 0.4); });
    } else if (gesture === 'columns') {   // two oversized columns with capitals flanking a dark door
      P.layer(P2.shape.rect(W * 0.26, top * 0.42).map(([a, b]) => [a, b + 0.7]), C.glassD, { lip: 0.3, shadow: 0.6 });
      for (const sx of [-1, 1]) {
        const cx = sx * W * 0.2;
        P.layer(P2.shape.rect(0.7, top * 0.55).map(([a, b]) => [a + cx, b + 0.7]), accent, { lip: 0.8, shadow: 0.9 });
        P.layer(P2.shape.rect(1.15, 0.4).map(([a, b]) => [a + cx, b + 0.7 + top * 0.55]), trim, { lip: 0.9, shadow: 0.9 });
        P.draw((g) => { g.fillStyle = P2.rgba(P2.shade(accent, -0.3), 0.5); for (let k = -1; k <= 1; k++) g.fillRect(cx + k * 0.18 - 0.02, 0.75, 0.04, top * 0.53); });
      }
    } else if (gesture === 'oculus') {   // a great round window, ringed
      const R = W * 0.18, cy = top * 0.62;
      P.layer((g) => { g.beginPath(); g.arc(0, cy, R, 0, 7); g.fill(); }, accent, { lip: 0.9, shadow: 0.9 });
      P.layer((g) => { g.beginPath(); g.arc(0, cy, R * 0.72, 0, 7); g.fill(); }, C.glassD, { lip: 0.3, shadow: 0.6 });
      P.draw((g) => { g.strokeStyle = P2.rgba(accent, 0.9); g.lineWidth = 0.08; g.beginPath(); g.moveTo(-R * 0.72, cy); g.lineTo(R * 0.72, cy); g.moveTo(0, cy - R * 0.72); g.lineTo(0, cy + R * 0.72); g.stroke(); });
      P.glow((g) => { g.beginPath(); g.arc(0, cy, R * 0.66, 0, 7); g.fill(); });
    } else if (gesture === 'triangle') {   // a pediment over the entrance, the door below
      P.layer(P2.shape.rect(W * 0.2, top * 0.3).map(([a, b]) => [a, b + 0.7]), C.glassD, { lip: 0.3, shadow: 0.6 });
      P.layer((g) => { g.beginPath(); g.moveTo(-W * 0.2, 0.7 + top * 0.3); g.lineTo(W * 0.2, 0.7 + top * 0.3); g.lineTo(0, 0.7 + top * 0.3 + W * 0.13); g.closePath(); g.fill(); }, accent, { lip: 0.9, shadow: 0.9 });
    }
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
}
function pomo(x, z, { w = 8, wallH = 6, d = 4, col = C.rose, accent = C.teal, trim = C.cream, floors = null, gesture = 'arch', stripes = false, topper = null, seed = 700 } = {}) {
  const fl = floors ?? Math.max(1, Math.round((wallH - 1.4) / 1.5));
  return building(x, z, { w, d, wallH, seed, front: pomoFront({ col, accent, trim, floors: fl, gesture, stripes, seed }),
    side: plainSide(col, [[0, 0.7, trim], [wallH - 0.32, 0.32, trim]]), roof: flatRoof(P2.shade(col, -0.08)),
    ridge: topper ? (rg) => ridgeCard(rg, TOPPERS[topper](w), topperPaint(accent, trim), { seed: seed + 3 }) : null });
}

// ---- the far skyline: glass towers whose tops trace the loudness of a spoken word -------------------------------------
function wordEnvelope(seed, w) {
  const r = P2.rng(seed), syl = [];
  for (let x = -w / 2 + w * 0.04; x < w / 2 - w * 0.12;) { const sw = w * (0.2 + r() * 0.12); syl.push([x + sw / 2, sw, 0.55 + r() * 0.45]); x += sw * (0.72 + r() * 0.2); }
  return (X) => { let e = 0; for (const [c, sw, a] of syl) { const d = (X - c) / (sw * 0.62); if (Math.abs(d) < 1) e = Math.max(e, a * Math.pow(1 - d * d, 0.55)); } return Math.max(0.28, e); };
}
const GLASS = [['#7fa6b4', '#4f7488'], ['#9fb7c4', '#62808f'], ['#8aa0b8', '#4e6584'], ['#a7c2bf', '#5f8784'], ['#b9b3c9', '#6f6889']];
function glassTower(seed, w, h, kind) {
  const r = P2.rng(seed), [c0, c1] = GLASS[seed % GLASS.length];
  const pts = P2.fromDrawing((g) => {
    if (kind === 'taper') D.poly(g, [[-w / 2, 0], [w / 2, 0], [w * 0.3, h * 0.92], [0, h], [-w * 0.3, h * 0.92]]);
    else if (kind === 'sail') { g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, h * 0.7); g.quadraticCurveTo(w * 0.4, h * 0.98, -w / 2, h); g.closePath(); g.fill(); }
    else if (kind === 'twist') for (let k = 0; k < 6; k++) D.rect(g, -w / 2 + Math.sin(k * 0.9) * w * 0.12, k * h / 6, w, h / 6 + 0.05);
    else if (kind === 'needle') { D.rect(g, -w * 0.3, 0, w * 0.6, h * 0.8); D.ell(g, 0, h * 0.72, w * 0.6, w * 0.16); D.poly(g, [[-0.08, h * 0.79], [0.08, h * 0.79], [0, h]]); }
    else D.poly(g, [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.88], [-w / 2, h]]);   // blade
  }, { w: w * 1.3 + 0.3, h: h + 0.2, name: 'tower ' + kind });
  return [pts, (P) => {
    const { box } = P;
    P.gradient(c0, c1, 0.25); P.felt(0.3);
    P.layer((g) => { for (let y = 1.0; y < h - 0.6; y += 0.7) g.fillRect(box.x0, y, box.w, 0.09); }, P2.mix(c0, '#eef3f2', 0.5), { lip: 0.3, shadow: 0.25 });
    P.draw((g) => { g.fillStyle = 'rgba(245,250,250,.25)'; g.beginPath(); g.moveTo(box.x0 + box.w * 0.15, 0); g.lineTo(box.x0 + box.w * 0.4, 0); g.lineTo(box.x0 + box.w * 0.7, h); g.lineTo(box.x0 + box.w * 0.48, h); g.fill(); });
    P.glow((g) => { for (let y = 1.15; y < h - 0.8; y += 0.7) for (let x = box.x0 + 0.2; x < box.x1 - 0.2; x += 0.42) if (r() < 0.42) g.fillRect(x, y, 0.28, 0.4); });
    P.innerShade(P2.shade(c1, -0.5), { alpha: 0.3, blurPx: 10 });
  }];
}
const KINDS = ['blade', 'taper', 'sail', 'twist', 'needle'];
// a cluster of towers in three depths; the front row's tops follow the word's envelope
function skyline(x, z, { w = 26, h = 22, seed = 1 } = {}) {
  const env = wordEnvelope(seed, w), r = P2.rng(seed + 50), out = [];
  for (let u = -w / 2 + 1.2; u < w / 2 - 1; u += between(2.2, 3.4)) {
    const tw = between(1.8, 2.8), th = h * env(u) * (0.92 + r() * 0.16), kind = KINDS[Math.floor(r() * KINDS.length)];
    const [pts, paint] = glassTower(seed * 31 + Math.round(u * 10), tw, th, kind);
    out.push(H.popup(pts, paint, { x: x + u, z: z - r() * 2.5, yaw: CAM_YAW + (r() - 0.5) * 0.2, res: 0.5 }));
  }
  out.forEach((h) => { add(h); H.glowing(h.group); });
  return out;
}

// ---- landmarks and props ----------------------------------------------------------------------------------------------
// a departures board on two legs: flips to the next stop when the train comes in
const flipBoard = (lines) => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 1.6); D.rect(g, -1.9, 1.4, 3.8, 1.5, 0.06); }, { w: 4.0, h: 3.0, name: 'flipboard' }),
  (P) => {
    P.fill('#3e4a52');
    P.layer(P2.shape.rect(3.8, 1.5).map(([a, b]) => [a, b + 1.4]), '#22262b', { lip: 0.6, shadow: 0.8 });
    P.draw((g) => { g.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < 3; k++) g.fillRect(-1.8, 1.5 + k * 0.45, 3.6, 0.02); });
    lines.forEach((t, k) => P.text(t, 0, 2.5 - k * 0.46, { size: 0.3, font: "'Spectral', Georgia, serif", weight: 700, color: '#f2b53a', maxWidth: 3.5 }));
    P.glow((g) => { g.fillStyle = '#7a5a20'; g.fillRect(-1.8, 1.45, 3.6, 1.4); });
  }];
// a signal head on a mast: red while the train stands, green as it leaves
const signalHead = (go) => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 3.8); D.rect(g, -0.3, 3.1, 0.6, 1.3, 0.12); D.rect(g, -0.3, 0, 0.6, 0.2, 0.04); }, { w: 0.8, h: 4.5, name: 'signal' }),
  (P) => {
    P.fill('#3e4a52');
    P.layer(P2.shape.rect(0.6, 1.3).map(([a, b]) => [a, b + 3.1]), '#22262b', { lip: 0.5 });
    P.layer((g) => { g.beginPath(); g.arc(0, 4.05, 0.18, 0, 7); g.fill(); }, go ? '#4a2622' : '#e2483a', { lip: 0.3, shadow: 0.4 });
    P.layer((g) => { g.beginPath(); g.arc(0, 3.48, 0.18, 0, 7); g.fill(); }, go ? '#53e08a' : '#1f3a2a', { lip: 0.3, shadow: 0.4 });
    P.glow((g) => { g.beginPath(); g.arc(0, go ? 3.48 : 4.05, 0.16, 0, 7); g.fill(); });
  }];
// a split gateway the line runs through: the train passes behind its legs, like a tunnel under a building
const gateway = (w, h, ow, oh) => { const pts = [[-w / 2, 0], [-ow / 2, 0], [-ow / 2, oh], [ow / 2, oh], [ow / 2, 0], [w / 2, 0], [w / 2, h], [w * 0.08, h], [0, h + 1.4], [-w * 0.08, h], [-w / 2, h]];
  return [pts, (P) => {
    const { box } = P; P.gradient('#efe2cf', '#d8c6ae', 0.5); P.felt(0.5);
    P.layer((g) => { for (let y = oh + 0.8; y < h - 0.5; y += 1.0) g.fillRect(box.x0 + 0.5, y, box.w - 1.0, 0.45); }, '#3a4652', { lip: 0.25, shadow: 0.6 });
    P.glow((g) => { const r = P2.rng(9); for (let y = oh + 0.85; y < h - 0.5; y += 1.0) for (let x = box.x0 + 0.6; x < box.x1 - 0.6; x += 0.7) if (r() < 0.6) g.fillRect(x, y, 0.5, 0.35); });
    for (const sx of [-1, 1]) P.layer(P2.shape.rect(0.5, h).map(([a, b]) => [a + sx * (ow / 2 + 0.25), b]), C.coral, { lip: 0.8 });
    P.layer(P2.shape.rect(ow + 1.0, 0.6).map(([a, b]) => [a, b + oh]), C.teal, { lip: 0.8 });
    P.layer((g) => { g.beginPath(); g.moveTo(-w * 0.08, h); g.lineTo(w * 0.08, h); g.lineTo(0, h + 1.4); g.closePath(); g.fill(); }, C.coral, { lip: 0.8 });
    P.innerShade('#5a4030', { alpha: 0.3, blurPx: 10 });
  }]; };
// a container crane: legs, a boom out over the water, a cab
const crane = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col);
  D.poly(g, [[-1.6, 0], [-1.25, 0], [-0.6, 7], [-0.9, 7]]); D.poly(g, [[1.25, 0], [1.6, 0], [0.9, 7], [0.6, 7]]);
  D.rect(g, -1.4, 3.2, 2.8, 0.22); D.rect(g, -3.8, 7, 8.4, 0.5); D.poly(g, [[-0.9, 7.4], [0.9, 7.4], [0, 9]]);
  g.fillStyle = ink(P2.shade(col, -0.3), 'print'); for (let k = 0; k < 10; k++) D.rect(g, -3.6 + k * 0.82, 7.05, 0.06, 0.4);
  g.fillStyle = ink(C.cream); D.rect(g, -0.9, 6.1, 1.8, 0.95, 0.06);
  g.fillStyle = ink('#3a3530'); D.rect(g, 3.0, 5.35, 0.09, 1.75); D.rect(g, 2.6, 5.1, 0.9, 0.35);
}, { w: 10.2, h: 9.3, name: 'crane' });
const containers = (seed) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), cols = [C.coral, C.teal, C.ochre, C.navy, '#8d3a31', C.lilac];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - (row === 2 ? 1 : 0); i++) {
    const col = cols[Math.floor(r() * cols.length)]; g.fillStyle = ink(col); D.rect(g, -2.4 + i * 1.62 + row * 0.4, row * 0.78, 1.55, 0.8, 0.03);
    g.fillStyle = ink(P2.shade(col, -0.3), 'print'); for (let k = 1; k < 8; k++) D.rect(g, -2.4 + i * 1.62 + row * 0.4 + k * 0.19, row * 0.78 + 0.08, 0.03, 0.64);
  }
}, { w: 7.0, h: 2.5, name: 'containers' });
const ship = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#2f3e52'); D.poly(g, [[-6, 0.4], [5.4, 0.4], [6.4, 1.6], [-6.2, 1.6]]);
  g.fillStyle = ink('#b9433a'); D.rect(g, -6, 0.2, 11.6, 0.35);
  g.fillStyle = ink(C.cream); D.rect(g, -5.6, 1.5, 2.2, 2.0, 0.08); D.rect(g, -5.2, 3.4, 1.4, 0.6);
  const cols = [C.coral, C.teal, C.ochre, C.navy]; for (let i = 0; i < 6; i++) for (let row = 0; row < 2; row++) { g.fillStyle = ink(cols[(i + row) % 4]); D.rect(g, -3.1 + i * 1.45, 1.52 + row * 0.7, 1.5, 0.76, 0.03); }
  g.fillStyle = ink('#3a4652', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -5.4 + k * 0.5, 2.9, 0.32, 0.3);
}, { w: 13.2, h: 4.2, name: 'ship' });
const sailboat = (seed) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.poly(g, [[-1.2, 0.2], [1.3, 0.2], [0.9, 0.7], [-0.9, 0.7]]);
  g.fillStyle = ink('#3a3530'); D.rect(g, -0.04, 0.6, 0.08, 2.8);
  g.fillStyle = ink(seed % 2 ? C.coral : '#f7f2e6'); D.poly(g, [[-0.02, 0.8], [1.1, 0.85], [-0.02, 3.3]]); D.poly(g, [[0.02, 1.0], [-0.95, 1.0], [0.02, 2.9]]);
}, { w: 2.8, h: 3.6, name: 'sailboat' });
const lighthouse = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.poly(g, [[-0.8, 0], [0.8, 0], [0.5, 6.5], [-0.5, 6.5]]);
  g.fillStyle = ink(C.coral); for (let k = 0; k < 3; k++) { const y0 = 0.9 + k * 1.9, w0 = 0.8 - y0 * 0.046, w1 = 0.8 - (y0 + 0.9) * 0.046; D.poly(g, [[-w0, y0], [w0, y0], [w1, y0 + 0.9], [-w1, y0 + 0.9]]); }
  g.fillStyle = ink('#3e4a52'); D.rect(g, -0.7, 6.5, 1.4, 0.2); D.rect(g, -0.45, 6.7, 0.9, 0.9, 0.08); D.poly(g, [[-0.55, 7.6], [0.55, 7.6], [0, 8.3]]);
  g.fillStyle = ink('#fff1c0', 'print'); D.rect(g, -0.32, 6.8, 0.64, 0.7);
}, { w: 1.9, h: 8.5, name: 'lighthouse' });
// a cooling tower: the hyperbolic waist, cut flat
const coolingTower = () => [P2.fromDrawing((g) => { g.beginPath(); g.moveTo(-3.2, 0); g.quadraticCurveTo(-1.6, 4.5, -2.2, 7.5); g.lineTo(2.2, 7.5); g.quadraticCurveTo(1.6, 4.5, 3.2, 0); g.closePath(); g.fill(); }, { w: 6.6, h: 7.7, name: 'cooling' }),
  (P) => { P.gradient('#e6e2da', '#c3beb4', 0.2); P.felt(0.5); P.layer(P2.shape.rect(6.6, 0.5).map(([a, b]) => [a, b + 6.6]), C.coral, { lip: 0.6 }); P.layer(P2.shape.rect(6.6, 0.5).map(([a, b]) => [a, b + 5.6]), C.cream, { lip: 0.5 }); P.marks('panel', { color: '#9b968c', alpha: 0.3, size: 0.1 }); P.innerShade('#4a4236', { alpha: 0.3, blurPx: 10 }); }];
// a stadium: a long low bowl with a striped front and floodlights
const floodlight = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4f5553'); D.rect(g, -0.1, 0, 0.2, 7.2); g.fillStyle = ink(C.cream); D.rect(g, -0.9, 7.0, 1.8, 0.8, 0.06); g.fillStyle = ink('#fff3c8', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.8 + k * 0.42, 7.1, 0.32, 0.6); }, { w: 2.0, h: 8.0, name: 'flood' });
// the telecom needle at the end of the line
const telecom = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.poly(g, [[-0.9, 0], [0.9, 0], [0.3, 10], [-0.3, 10]]);
  g.fillStyle = ink(C.teal); D.ell(g, 0, 7.6, 1.6, 0.45); D.rect(g, -1.1, 7.6, 2.2, 0.7, 0.2);
  g.fillStyle = ink(C.coral); for (let k = 0; k < 3; k++) D.rect(g, -0.75 + k * 0.08, 1.5 + k * 2, 1.5 - k * 0.16, 0.35);
  g.fillStyle = ink('#d8d4cc'); D.ell(g, -0.7, 5.6, 0.42, 0.42); D.ell(g, 0.7, 4.8, 0.38, 0.38);
  g.fillStyle = ink('#3a3530'); D.rect(g, -0.06, 10, 0.12, 1.6);
  g.fillStyle = ink('#fff1c0', 'print'); D.rect(g, -0.9, 7.8, 1.8, 0.28);
}, { w: 3.4, h: 11.8, name: 'telecom' });
// a billboard and a news kiosk for the print quarter
const billboard = (seed) => [P2.fromDrawing((g) => { D.rect(g, -1.6, 0, 0.18, 2.4); D.rect(g, 1.42, 0, 0.18, 2.4); D.rect(g, -2.4, 2.2, 4.8, 2.4, 0.04); }, { w: 5.0, h: 4.8, name: 'billboard' }),
  (P) => { P.fill('#3e4a52'); const c = [C.coral, C.teal, C.ochre][seed % 3]; P.layer(P2.shape.rect(4.8, 2.4).map(([a, b]) => [a, b + 2.2]), C.cream, { lip: 0.7 });
    P.layer((g) => { g.beginPath(); g.arc(-1.2, 3.4, 0.8, 0, 7); g.fill(); g.fillRect(0.0, 3.6, 2.0, 0.35); g.fillRect(0.0, 3.0, 1.6, 0.2); g.fillRect(0.0, 2.6, 1.8, 0.2); }, c, { lip: 0.6, shadow: 0.6 });
    P.glow((g) => { g.fillStyle = '#5a4a30'; g.fillRect(-2.3, 2.3, 4.6, 2.2); }); }];
const kiosk = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.teal); D.rect(g, -1.1, 0, 2.2, 1.9, 0.08); D.poly(g, [[-1.4, 1.9], [1.4, 1.9], [0, 2.7]]);
  g.fillStyle = ink(C.cream); D.rect(g, -0.9, 0.9, 1.8, 0.8);
  g.fillStyle = ink('#3b2516', 'print'); for (let k = 0; k < 6; k++) { D.rect(g, -0.8 + k * 0.28, 1.0, 0.22, 0.32); D.rect(g, -0.8 + k * 0.28, 1.36, 0.22, 0.28); }
}, { w: 3.0, h: 2.9, name: 'kiosk' });
// the low concrete parapet of a bridge
const parapet = (len) => [P2.shape.rect(len, 0.8), (P) => { P.gradient('#d8d2c3', '#bdb6a6', 0.5); P.felt(0.5); P.layer(P2.shape.rect(len + 0.2, 0.16).map(([a, b]) => [a, b + 0.6]), C.teal, { lip: 0.6 }); P.marks('panel', { color: '#9b9488', alpha: 0.4, size: 0.12 }); P.innerShade('#5a5040', { alpha: 0.3, blurPx: 6 }); }];
// a metro on its own viaduct, far up-screen: the deck and piers are one cut; the train is its own card that runs on it
const metroDeck = (len) => [P2.fromDrawing((g) => { for (let u = -len / 2 + 2; u < len / 2; u += 7.5) { D.rect(g, -0.45 + u, 0, 0.9, 4.6); D.rect(g, u - 1.15, 4.35, 2.3, 0.55, 0.08); } D.rect(g, -len / 2, 4.85, len, 1.0); }, { w: len + 0.2, h: 6.0, name: 'metro deck' }),
  (P) => { P.gradient('#e3ddd2', '#c4bdb0', 0.4); P.felt(0.5); P.layer(P2.shape.rect(len + 0.2, 0.3).map(([a, b]) => [a, b + 5.5]), C.lilac, { lip: 0.7 }); P.innerShade('#4a4236', { alpha: 0.25, blurPx: 10 }); }];
const metroTrain = () => [P2.fromDrawing((g) => { for (let k = 0; k < 3; k++) D.rect(g, -6.3 + k * 4.2, 0, 4.3, 1.35, 0.35); D.rect(g, -6, 0.3, 12, 0.6); }, { w: 12.8, h: 1.5, name: 'metro' }),
  (P) => { P.fill('#eceeee'); P.layer(P2.shape.rect(12.8, 0.22).map(([a, b]) => [a, b + 0.35]), C.lilac, { lip: 0.4 }); P.layer((g) => { for (let u = -6.0; u < 6.2; u += 0.85) g.fillRect(u, 0.7, 0.55, 0.42); }, '#3a4752', { lip: 0.2, shadow: 0.5 }); P.glow((g) => { for (let u = -6.0; u < 6.2; u += 0.85) g.fillRect(u + 0.04, 0.74, 0.47, 0.34); }); }];
TOPPERS.saw = (w) => P2.fromDrawing((g) => { const n = 4, sw = w * 0.9 / n; for (let k = 0; k < n; k++) D.poly(g, [[-w * 0.45 + k * sw, 0], [-w * 0.45 + (k + 1) * sw, 0], [-w * 0.45 + (k + 1) * sw, 1.2], [-w * 0.45 + k * sw + 0.02, 0.05]]); D.rect(g, -w * 0.45, 0, w * 0.9, 0.2); }, { w: w * 0.95, h: 1.3, name: 'saw' });
// the library front: shelves of book spines behind a glass wall, two great columns at the door
const libraryFront = (P) => {
  const { box } = P, r = P2.rng(17), W = box.w, top = box.y1, spines = [C.coral, C.teal, C.ochre, C.navy, '#8d3a31', C.lilac, C.cream, '#5d8a5a'];
  P.gradient('#f1e3b8', '#e0cf9c', 0.6); P.felt(0.5);
  P.layer(P2.shape.rect(W + 0.2, 0.7), C.cream, { lip: 0.7 });
  P.layer(P2.shape.rect(W + 0.2, 0.4).map(([a, b]) => [a, b + top - 0.4]), C.navy, { lip: 0.8 });
  for (let f = 0; f < 3; f++) {
    const y0 = 1.1 + f * 1.8;
    P.layer(P2.shape.rect(W - 1.2, 1.35).map(([a, b]) => [a, b + y0]), '#5a4a3a', { lip: 0.3, shadow: 0.6 });
    P.layer((g) => { for (let x = box.x0 + 0.7; x < box.x1 - 0.7;) { const bw = 0.12 + r() * 0.14, bh = 0.85 + r() * 0.42; if (Math.abs(x) > 2.3 || f > 1) { g.fillStyle = spines[Math.floor(r() * spines.length)]; g.fillRect(x, y0 + 0.05, bw, bh); } x += bw + 0.02; } }, '#000', { lip: 0.35, shadow: 0.5 });
    P.glow((g) => { g.fillStyle = '#806040'; g.fillRect(box.x0 + 0.6, y0, W - 1.2, 1.35); });
  }
  P.layer(P2.shape.rect(3.2, 3.5).map(([a, b]) => [a, b + 0.7]), C.glassD, { lip: 0.3, shadow: 0.6 });
  for (const sx of [-1, 1]) { P.layer(P2.shape.rect(0.8, 4.6).map(([a, b]) => [a + sx * 2.0, b + 0.7]), C.cream, { lip: 0.8, shadow: 0.9 }); P.layer(P2.shape.rect(1.3, 0.45).map(([a, b]) => [a + sx * 2.0, b + 5.3]), C.navy, { lip: 0.9, shadow: 0.9 }); }
  P.innerShade('#5a4a30', { alpha: 0.3, blurPx: 10 });
};
// the stadium front: tiers of coloured seats over arched entrances
const stadiumFront = (P) => {
  const { box } = P, W = box.w; P.gradient('#ddd2e4', '#c4b6cf', 0.6); P.felt(0.5);
  const tiers = [C.coral, C.ochre, C.teal]; tiers.forEach((c, k) => P.layer(P2.shape.rect(W + 0.2, 0.5).map(([a, b]) => [a, b + 1.4 + k * 0.62]), c, { lip: 0.6, shadow: 0.5 }));
  P.draw((g) => { g.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 3; k++) for (let x = box.x0; x < box.x1; x += 0.3) g.fillRect(x, 1.62 + k * 0.62, 0.14, 0.06); });
  P.layer((g) => { for (let x = box.x0 + 1; x < box.x1 - 0.5; x += 2.2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 0.7); g.arc(x + 0.5, 0.7, 0.5, Math.PI, 0, true); g.lineTo(x + 1, 0); g.closePath(); g.fill(); } }, '#3a3348', { lip: 0.3, shadow: 0.6 });
  P.layer(P2.shape.rect(W + 0.2, 0.3).map(([a, b]) => [a, b + box.y1 - 0.3]), C.cream, { lip: 0.8 });
  P.innerShade('#4a3a50', { alpha: 0.3, blurPx: 10 });
};
// the decorated shed: a long low hall with the waveform of a spoken sentence painted along it
const shedFront = (P) => {
  const { box } = P, W = box.w, r = P2.rng(23); P.gradient('#eef0ee', '#d3d8d6', 0.6); P.felt(0.4);
  P.layer(P2.shape.rect(W + 0.2, 0.6), C.navy, { lip: 0.7 });
  const env = wordEnvelope(29, W - 1.5);
  P.layer((g) => { for (let x = box.x0 + 0.75; x < box.x1 - 0.75; x += 0.32) { const a = 1.5 * env(x) * (0.4 + 0.6 * r()); g.beginPath(); g.roundRect ? g.roundRect(x - 0.1, 2.5 - a, 0.2, 2 * a, 0.09) : g.rect(x - 0.1, 2.5 - a, 0.2, 2 * a); g.fill(); } }, C.coral, { lip: 0.6, shadow: 0.7 });
  P.layer((g) => { for (let x = box.x0 + 1.2; x < box.x1 - 1; x += 2.4) g.fillRect(x, 0.6, 0.9, 0.5); }, '#9aa3a2', { lip: 0.4 });
  P.glow((g) => { for (let x = box.x0 + 1.25; x < box.x1 - 1; x += 2.4) g.fillRect(x, 0.62, 0.8, 0.45); });
  P.innerShade('#3a4048', { alpha: 0.3, blurPx: 10 });
};
// people: a commuter cut in one piece, pastel clothes, a bag or an umbrella now and then
const SHIRTS = [C.coral, C.teal, C.ochre, C.navy, C.lilac, '#f3efe4', '#8d3a31', C.rose];
const person = (seed) => P2.drawnPiece((g, ink) => {
  const r = P2.rng(seed), s = 0.9 + r() * 0.2, shirt = SHIRTS[seed % SHIRTS.length], legs = ['#3a3f4a', '#5a4a3a', '#2f4a6e', '#d9cfc0'][seed % 4], skin = ['#8a5a3c', '#a06a46', '#6e4630', '#b47c58'][seed % 4], sari = seed % 5 === 1;
  g.fillStyle = ink(legs); D.rect(g, -0.17 * s, 0, 0.14 * s, 0.85 * s, 0.04); D.rect(g, 0.03 * s, 0, 0.14 * s, 0.85 * s, 0.04);
  g.fillStyle = ink(shirt); if (sari) D.poly(g, [[-0.3 * s, 0.02], [0.3 * s, 0.02], [0.24 * s, 1.42 * s], [-0.24 * s, 1.42 * s]]); else D.rect(g, -0.24 * s, 0.78 * s, 0.48 * s, 0.62 * s, 0.1);
  g.fillStyle = ink(skin); D.ell(g, 0, 1.58 * s, 0.15 * s, 0.17 * s); D.rect(g, -0.05 * s, 1.3 * s, 0.1 * s, 0.2 * s);
  g.fillStyle = ink('#2a2420'); D.ell(g, 0, 1.68 * s, 0.155 * s, 0.09 * s);
  if (seed % 3 === 0) { g.fillStyle = ink(['#3a3530', C.ochre, '#8d3a31'][seed % 3 === 0 ? (seed >> 2) % 3 : 0]); D.rect(g, 0.12 * s, 0.75 * s, 0.26 * s, 0.32 * s, 0.05); }
  if (sari) { g.fillStyle = ink(P2.shade(shirt, -0.25), 'print'); D.poly(g, [[-0.22 * s, 1.3 * s], [0.0, 1.32 * s], [0.25 * s, 0.4 * s], [0.15 * s, 0.35 * s]]); }
}, { w: 0.9, h: 1.95, name: 'person' });
const bench = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3e4a52'); D.rect(g, -0.9, 0, 0.1, 0.45); D.rect(g, 0.8, 0, 0.1, 0.45); g.fillStyle = ink(C.ochre); D.rect(g, -1.0, 0.4, 2.0, 0.14, 0.03); D.rect(g, -1.0, 0.62, 2.0, 0.22, 0.03); D.rect(g, -0.85, 0.45, 0.1, 0.3); D.rect(g, 0.75, 0.45, 0.1, 0.3); }, { w: 2.2, h: 1.0, name: 'bench' });
// a station board: yellow, black lettering on two legs (About in Tamil, Hindi and English; the other stops are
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
  { name: 'ABOUT', scripts: ['அறிமுகம்', 'परिचय'] }, { name: 'PAPERS', sub: '2022–2026' }, { name: 'MODELS AND DATA', sub: 'open weights' },
  { name: 'BODHAN AI', sub: 'speech team' }, { name: 'BLOG', sub: 'notes' }, { name: 'CONTACT', sub: 'terminus' },
];
// buffer stop at the end of the line: a striped beam on two posts
const bufferStop = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.iron); D.rect(g, -1.0, 0, 0.22, 1.0); D.rect(g, 0.78, 0, 0.22, 1.0);
  g.fillStyle = ink('#c8452d'); D.rect(g, -1.3, 0.8, 2.6, 0.42, 0.06);
  g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 4; k++) D.poly(g, [[-1.15 + k * 0.62, 0.8], [-0.85 + k * 0.62, 0.8], [-0.6 + k * 0.62, 1.22], [-0.9 + k * 0.62, 1.22]]);
}, { w: 2.8, h: 1.4, name: 'buffer' });
// ---- 3. the train: a paper bullet train, white with a teal band. Every car is one cross-section, folded along its
// length (a side, a chamfer, a roof, a chamfer, a far side) and closed by two end cards; the lead car's nose is the same
// section lofted down to a closed tip, cut as triangles the way a paper model's nose is. Each car carries the letter
// "a" in two scripts.
const LETTERS = [['அ', 'Tamil'], ['अ', 'Hindi'], ['అ', 'Telugu'], ['ಅ', 'Kannada'], ['അ', 'Malayalam'], ['অ', 'Bengali'], ['અ', 'Gujarati'], ['ਅ', 'Punjabi'], ['ଅ', 'Odia']];
const CAR = { w: 6.4, d: 2.1, yb: 0.16, h: 2.3, gap: 0.12 };
const NOSE = { L: 4.6 };
const WHEEL_R = 0.3;
const V3 = (x, y, z) => new H.THREE.Vector3(x, y, z);
// the cross-section: near bottom, near band top, near shoulder, roof edge near | roof edge far, far shoulder, far band, far bottom
// (z from the near face 0 to the far face -d; hw = half width, h = roof height, yb = the underside)
function section(hw, h, yb) {
  const zc = -CAR.d / 2, y1 = yb + 0.34 * (h - yb), y2 = yb + 0.78 * (h - yb);
  return [[zc + hw, yb], [zc + hw, y1], [zc + hw, y2], [zc + hw * 0.5, h], [zc - hw * 0.5, h], [zc - hw, y2], [zc - hw, y1], [zc - hw, yb]];
}
const SEC0 = section(CAR.d / 2, CAR.h, CAR.yb);
// a flat card through 3 or 4 points in space (planar), its printed face toward `out` (a point outside the body)
function polyCard(pts, paint, { out = null, ppu = 44, seed = 1, crease = null } = {}) {
  let P = pts.map((p) => p.clone());
  const n0 = new H.THREE.Vector3().subVectors(P[1], P[0]).cross(new H.THREE.Vector3().subVectors(P[2], P[0])).normalize();
  if (out) { const c = P.reduce((a, p) => a.add(p), V3(0, 0, 0)).multiplyScalar(1 / P.length); if (n0.dot(new H.THREE.Vector3().subVectors(out, c)) < 0) P = [P[0], ...P.slice(1).reverse()]; }
  const A = P[0], e1 = new H.THREE.Vector3().subVectors(P[1], A).normalize();
  const n = new H.THREE.Vector3().subVectors(P[1], A).cross(new H.THREE.Vector3().subVectors(P[2], A)).normalize(), e2 = new H.THREE.Vector3().crossVectors(n, e1);
  const flat = P.map((p) => { const d = new H.THREE.Vector3().subVectors(p, A); return [d.dot(e1), d.dot(e2)]; });
  // crease: a facet folded from the same sheet as its neighbours: no printed cut edge, a pale fold line instead of a dark one
  const card = makeCard(flat, { paint, paper: H.paper, thickness: 0.035, edgeWidth: crease ? 0 : 0.03, ...(crease ? { edgeColor: crease, effects: 0 } : {}), pxPerUnit: ppu, seed, folds: [], back: 'kraft', contact: { amount: 0, height: 0.01 } });
  card.quaternion.setFromRotationMatrix(new H.THREE.Matrix4().makeBasis(e1, e2, n)); card.position.copy(A);
  return card;
}
// prints
const WHITE = '#f6f5f0', WHITE_D = '#dcdad2';
const skin = (c0 = WHITE, c1 = WHITE_D) => (P) => { P.gradient(c0, c1, 0.6); P.felt(0.25); P.innerShade('#55534d', { alpha: 0.18, blurPx: 6 }); };
const bandPaint = (P) => { P.gradient(P2.shade(C.stripe, 0.08), P2.shade(C.stripe, -0.1), 0.6); P.felt(0.25); P.innerShade('#0d2a2e', { alpha: 0.25, blurPx: 6 }); };
const flatPaint = (col) => (P) => { P.fill(col); P.felt(0.25); };
const glassPaint = (P) => { P.gradient('#3a4a58', '#1d252e', 0.4); P.draw((g) => { g.fillStyle = 'rgba(220,235,240,.18)'; const b = P.box; g.beginPath(); g.moveTo(b.x0 + b.w * 0.2, b.y0); g.lineTo(b.x0 + b.w * 0.42, b.y0); g.lineTo(b.x0 + b.w * 0.3, b.y1); g.lineTo(b.x0 + b.w * 0.1, b.y1); g.fill(); }); P.glow((g) => { g.fillStyle = '#404040'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); };
// the car side: skirt, the teal band with a gold line, a ribbon of windows, doors, the script roundels (card coords from yb)
const SIDE_H = SEC0[2][1] - CAR.yb, BAND = SEC0[1][1] - CAR.yb;
const carSide = (letters, w) => (P) => {
  const { box } = P;
  P.gradient(WHITE, WHITE_D, 0.6); P.felt(0.25);
  P.layer(P2.shape.rect(w + 0.2, 0.26), '#8d8b85', { lip: 0.3 });
  P.layer(P2.shape.rect(w + 0.2, BAND - 0.26).map(([a, b]) => [a, b + 0.26]), C.stripe, { lip: 0.6 });
  P.layer(P2.shape.rect(w + 0.2, 0.05).map(([a, b]) => [a, b + BAND + 0.04]), C.gold, { lip: 0.3 });
  const wy = BAND + 0.2, wh = SIDE_H - BAND - 0.38, wins = [];
  for (let u = box.x0 + 0.5; u < box.x1 - 0.4; u += 0.42) if (Math.abs(u - (box.x0 + 0.75)) > 0.45 && Math.abs(u - (box.x1 - 0.75)) > 0.45 && !(letters.length && Math.abs(u) < 0.95)) wins.push(u);
  P.layer((g) => { for (const u of wins) { g.beginPath(); g.roundRect ? g.roundRect(u - 0.14, wy, 0.28, wh, 0.07) : g.rect(u - 0.14, wy, 0.28, wh); g.fill(); } }, '#34414e', { lip: 0.2, shadow: 0.5 });
  P.glow((g) => { for (const u of wins) g.fillRect(u - 0.11, wy + 0.04, 0.22, wh - 0.08); });
  for (const sx of [-1, 1]) P.layer(P2.shape.rect(0.5, SIDE_H - 0.42).map(([a, b]) => [a + sx * (w / 2 - 0.75), b + 0.3]), '#e4e2db', { lip: 0.5, shadow: 0.5 });
  for (const sx of [-1, 1]) P.draw((g) => { g.fillStyle = 'rgba(70,70,66,.35)'; g.fillRect(sx * (w / 2 - 0.75) - 0.02, 0.32, 0.04, SIDE_H - 0.46); });
  letters.forEach(([ch], i) => {
    const cx = (i ? 1 : -1) * 0.42, cy = wy + wh / 2;
    P.layer((g) => { g.beginPath(); g.arc(cx, cy, 0.28, 0, 7); g.fill(); }, C.stripe, { lip: 0.7, shadow: 0.7 });
    P.text(ch, cx, cy - 0.02, { size: 0.34, font: SCRIPT_STACK, weight: 700, color: '#f8f4e8' });
  });
  P.innerShade('#55534d', { alpha: 0.2, blurPx: 8 });
};
const endPaint = (P) => { P.gradient('#ecebe5', '#c9c6bd', 0.6); P.felt(0.25); P.layer((g) => { const b = P.box, cx = b.x0 + b.w / 2; g.beginPath(); g.roundRect ? g.roundRect(cx - 0.42, b.y0 + 0.2, 0.84, b.h * 0.75, 0.2) : g.rect(cx - 0.42, b.y0 + 0.2, 0.84, b.h * 0.75); g.fill(); }, '#3a3836', { lip: 0.3 }); };
const wheelPaint = (P) => {
  P.fill('#3a3634'); P.felt(0.3);
  P.layer((g) => { g.beginPath(); g.arc(0, 0, WHEEL_R * 0.76, 0, 7); g.fill(); }, '#5a5654', { lip: 0.6 });
  P.layer((g) => { for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * Math.PI / 3); g.fillRect(-WHEEL_R * 0.7, -0.035, WHEEL_R * 1.4, 0.07); g.restore(); } }, '#2a2624', { lip: 0.3, shadow: 0.5 });
  P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.07, 0, 7); g.fill(); }, '#d8c49c', { lip: 0.6, shadow: 0.8 });
};
const wheelPts = P2.shape.ngon(16, WHEEL_R);
// the body of a car: x from -w/2 to w/2; the near side is one printed card, the rest folded skin
function carBody(node, w, letters, seed, { front = true, back = true } = {}) {
  const S = SEC0, c0 = V3(0, CAR.h * 0.5, -CAR.d / 2);
  const side = makeCard(P2.shape.rect(w, SIDE_H), { paint: carSide(letters, w), paper: H.paper, thickness: 0.04, edgeWidth: 0.035, pxPerUnit: 60, seed, folds: ['top'], back: 'kraft' });
  side.position.set(0, CAR.yb, 0); node.add(side);
  const outAt = (p) => p.clone().sub(c0).multiplyScalar(3).add(c0);
  for (let i = 2; i < S.length - 1; i++) {   // chamfer, roof, chamfer, far side (upper and lower)
    const [za, ya] = S[i], [zb, yb] = S[i + 1];
    const quad = [V3(-w / 2, ya, za), V3(w / 2, ya, za), V3(w / 2, yb, zb), V3(-w / 2, yb, zb)];
    node.add(polyCard(quad, i >= 6 ? flatPaint(C.stripe) : flatPaint(i === 3 ? '#f2f0ea' : WHITE), { out: outAt(V3(0, (ya + yb) / 2, (za + zb) / 2)), ppu: i <= 4 ? 30 : 16, seed: seed + i, crease: i >= 6 ? P2.shade(C.stripe, -0.1) : '#d6d3ca' }));
  }
  for (const [sx, on] of [[1, front], [-1, back]]) if (on) node.add(polyCard(S.map(([z, y]) => V3(sx * w / 2, y, z)), endPaint, { out: V3(sx * (w / 2 + 5), CAR.h / 2, -CAR.d / 2), ppu: 30, seed: seed + 20 + sx }));
  const wheels = [];
  for (const wx of [-w / 2 + 0.75, -w / 2 + 1.4, w / 2 - 1.4, w / 2 - 0.75]) {
    const pin = new H.THREE.Group(); pin.position.set(wx, WHEEL_R * 0.95, 0.06);
    pin.add(makeCard(wheelPts, { paint: wheelPaint, paper: H.paper, thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 90, folds: [], seed: seed + 40 + wheels.length, back: 'kraft', contact: { amount: 0, height: 0.01 } }));
    node.add(pin); wheels.push(pin);
  }
  return wheels;
}
// the nose: the section lofted from the cab (u = 0) to the tip (u = 1): lower, narrower, the underside rising
const NOSE_U = [0, 0.2, 0.4, 0.58, 0.74, 0.87, 1];
const noseH = (u) => 0.62 + (CAR.h - 0.62) * Math.pow(1 - Math.pow(u, 1.7), 1.3);
const noseHW = (u) => CAR.d / 2 * (1 - 0.42 * Math.pow(u, 1.6));
const noseYB = (u) => CAR.yb + 0.16 * Math.pow(u, 2);
function noseBody(node, x0, seed) {
  const secs = NOSE_U.map((u) => section(noseHW(u), noseH(u), noseYB(u)).map(([z, y]) => V3(x0 + u * NOSE.L, y, z)));
  const centre = (u) => V3(x0 + u * NOSE.L, noseH(u) * 0.45, -CAR.d / 2);
  let k = 0;
  for (let s = 0; s < secs.length - 1; s++) {
    const a = secs[s], b = secs[s + 1], um = (NOSE_U[s] + NOSE_U[s + 1]) / 2;
    for (let i = 0; i < a.length - 1; i++) {
      // which print: the band low on the sides, the windscreen on the near shoulder and roof by the cab, white skin elsewhere
      const band = i === 0 || i === a.length - 2, wind = (i === 2 || i === 3) && um > 0.12 && um < 0.42, paint = band ? flatPaint(C.stripe) : wind ? glassPaint : flatPaint(i === 3 ? '#f2f0ea' : WHITE), crease = band ? P2.shade(C.stripe, -0.1) : wind ? '#2a333c' : '#d6d3ca';
      const mid = a[i].clone().add(a[i + 1]).add(b[i]).add(b[i + 1]).multiplyScalar(0.25), cc = centre(um), out = mid.clone().sub(cc).multiplyScalar(4).add(cc);
      const ppu = i < 4 ? 40 : 16;
      node.add(polyCard([a[i], b[i], b[i + 1]], paint, { out, ppu, seed: seed + k++, crease }));
      node.add(polyCard([a[i], b[i + 1], a[i + 1]], paint, { out, ppu, seed: seed + k++, crease }));
    }
  }
  // the tip: the last section, closed, with a lamp
  const tip = secs[secs.length - 1];
  node.add(polyCard(tip, (P) => { skin('#f3f1eb', '#d5d2c9')(P); const b = P.box; P.layer((g) => { g.beginPath(); g.ellipse(b.x0 + b.w * 0.5, b.y0 + b.h * 0.42, b.w * 0.22, b.h * 0.12, 0, 0, 7); g.fill(); }, '#fff1c4', { lip: 0.4 }); P.glow((g) => { g.beginPath(); g.ellipse(b.x0 + b.w * 0.5, b.y0 + b.h * 0.42, b.w * 0.2, b.h * 0.1, 0, 0, 7); g.fill(); }); }, { out: V3(x0 + NOSE.L + 5, 0.4, -CAR.d / 2), ppu: 60, seed: seed + k++ }));
  // a headlight on the near flank, low by the tip
  const hl = makeCard(P2.shape.ngon(10, 0.11), { paint: (P) => { P.fill('#fff1c4'); P.glow((g) => { g.beginPath(); g.arc(0, 0, 0.1, 0, 7); g.fill(); }); }, paper: H.paper, thickness: 0.02, edgeWidth: 0.02, pxPerUnit: 80, folds: [], seed: seed + 99 });
  const u = 0.86, n = noseHW(u); hl.position.set(x0 + u * NOSE.L, noseYB(u) + 0.5 * (noseH(u) - noseYB(u)) * 0.34, -CAR.d / 2 + n + 0.03); hl.rotation.y = -0.35; node.add(hl);
}
function trainCar(i) {
  const lead = i === 0, w = lead ? 4.4 : CAR.w;
  const letters = lead ? [] : LETTERS.slice((i - 1) * 2, (i - 1) * 2 + 2);
  const node = new H.THREE.Group();
  const wheels = carBody(node, w, letters, 500 + i * 61, { front: !lead });
  if (lead) {
    noseBody(node, w / 2, 700);
    const panto = makeCard(P2.fromDrawing((g) => { D.poly(g, [[-0.05, 0], [0.05, 0], [0.6, 0.36], [0.05, 0.72], [-0.05, 0.72], [-0.6, 0.36]]); D.rect(g, -0.75, 0.68, 1.5, 0.08); }, { w: 1.6, h: 0.8, name: 'pantograph' }),
      { paint: (P) => { P.fill('#5a5654'); }, paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 70, seed: 977 });
    panto.position.set(-0.6, CAR.h - 0.02, -CAR.d / 2); node.add(panto);
  }
  const h = H.popup(null, null, { node, height: CAR.h, x: RIDE.x0 - i * 7, z: trackZ(RIDE.x0), yaw: 0, level: true });
  H.glowing(h.group);
  return { h, w, wheels, offset: 0 };
}
const train = [0, 1, 2, 3, 4, 5].map(trainCar);
{ let off = 0; train.forEach((c, i) => { if (i) off += train[i - 1].w / 2 + CAR.gap + c.w / 2; c.offset = off; }); }
const LOCO_HALF = train[0].w / 2 + NOSE.L;   // the tip of the nose is the front of the train
function placeTrain(noseX) {
  for (const c of train) {
    const cx = noseX - LOCO_HALF - c.offset, s = trackSlope(cx), n = Math.hypot(1, s), z = trackZ(cx);
    c.h.group.position.set(cx - s / n * (CAR.d / 2), c.h.group.position.y, z + (CAR.d / 2) / n);   // the near side a half-depth toward the camera
    c.h.group.rotation.y = -Math.atan(s);
    for (const wpin of c.wheels) wpin.rotation.z = -(cx) / (WHEEL_R * 0.92);
  }
}


// ---- 4. the world, built along the line in x order: what the first frame needs at once, the rest while the visitor reads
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
// the ground, in tiles: each printed just before the ride needs it
const TILE = 150;
for (let x0 = X0; x0 < X1; x0 += TILE) { const x1 = Math.min(X1, x0 + TILE); job(x0 - 60, () => H.printGround(groundTile, { ppu: 16, seed: 20 + Math.round(x0), region: { x0, x1 } })); }

const signals = [], flips = [], wake = [], perched = [];
let metro = null;
const pigeonHome = new H.THREE.Vector3(9999, 0, 0);   // the train's nose, for the pigeons to scatter from

if (flags.TEST) {
  H.printGround(groundTile, { ppu: 16, region: { x0: -40, x1: 40 } });
  pomo(-10, -8, { w: 8, wallH: 6, gesture: 'arch', topper: 'pediment' });
  pomo(4, -10, { w: 7, wallH: 8, col: C.mint, accent: C.coral, gesture: 'oculus', topper: 'ball', stripes: true });
  popup(...lollipop(3, 4), { x: 10, z: -3.5 });
  popup(...cone(4, 4.5), { x: 12, z: -4 });
  popup(...stationBoard(BOARDS[0]), { x: -4.5, z: 3.0, yaw: 0.1 });
} else buildWorld();

function buildWorld() {
  rnd = P2.rng(202);
  const blocked = [];
  const block = (x, z, r) => blocked.push([x, z, r]);
  const inWater = (x, z, m = 0) => RIVER.dist(x, z) < 3.6 + m || (x > HARBOUR.x0 - m && x < HARBOUR.x1 + m && z < behind(x, 9.3 - m)) || (x > SEA.x0 - 6 && z < behind(x, 11.5 - m));
  const onRoad = (x, z, m = 0) => [AVE_UP, AVE_DOWN].some((d) => Math.abs(z - trackZ(x) - d) < 1.6 + m) || CROSS.some((cx) => Math.abs(x - cx) < 1.4 + m && (z < trackZ(x) + AVE_UP || z > trackZ(x) + AVE_DOWN));
  const nearStation = (x, z) => STOPS.some((sx) => x > sx - 12 && x < sx + 14 && z < trackZ(x) + 1 && z > trackZ(x) - 4.4);
  const inPlaza = (x, z) => PLAZA.some((p) => Math.hypot((x - p.x) / (p.r * 1.5), (z - p.z) / (p.r * 0.55)) < 1.05);
  const keep = (x, z, m = 0) => Math.abs(z - trackZ(x)) > 3.3 + m && !inWater(x, z, m * 0.5) && !onRoad(x, z, m * 0.5) && !nearStation(x, z) && !inPlaza(x, z)
    && blocked.every(([bx, bz, r]) => Math.hypot(x - bx, z - bz) > r + m);
  const at = (x, fn) => job(x, fn);
  const seaside = (x) => x > SEA.x0 - 8;

  // ---- the stations: platform, name board, departures board, signal, lamps, pigeons on the piazza
  const NAMES = ['About', 'Papers', 'Models and data', 'Bodhan AI', 'Blog', 'Contact'];
  const platformFace = (x) => popup(P2.roughen(P2.shape.rect(14, 0.9), rnd, { amp: 0.004 }), (P) => { P.gradient('#e4ded2', '#c9c2b4', 0.5); P.felt(0.5); P.marks('panel', { color: '#9b958a', alpha: 0.3, size: 0.1 }); P.layer(P2.shape.rect(14.2, 0.18).map(([a, b]) => [a, b + 0.72]), C.board, { lip: 0.6 }); P.innerShade('#4a3f30', { alpha: 0.3, blurPx: 8 }); }, { x, z: trackZ(x) - 2.3, yaw: -Math.atan(trackSlope(x)) });
  STOPS.forEach((sx, k) => {
    block(sx + 4, behind(sx + 4, 8.6), 6);
    at(sx - 9, () => {
      platformFace(sx);
      boards[k] = popup(...stationBoard(BOARDS[k]), { x: sx + 1, z: trackZ(sx + 1) - 3.6, yaw: CAM_YAW * 0.5 - Math.atan(trackSlope(sx + 1)) * 0.6, res: 1.2 });
      const fa = flipBoard([NAMES[k].toUpperCase(), 'ARRIVING']), fb = flipBoard(k < 5 ? ['NEXT  ' + NAMES[k + 1].toUpperCase(), 'ON TIME'] : ['TERMINUS', 'END OF THE LINE']);
      const ma = H.printed(fa[0], fa[1], { res: 1.1 }), mb = H.printed(fb[0], fb[1], { res: 1.1 });
      const fh = popup(fa[0], null, { materials: ma, x: sx - 5, z: trackZ(sx - 5) - 3.9, yaw: CAM_YAW * 0.5 - Math.atan(trackSlope(sx - 5)) * 0.6 });
      H.glowing(fh.group); flips[k] = { h: fh, a: ma, b: mb };
      if (k < 5) {
        const ra = signalHead(false), rb = signalHead(true), sa = H.printed(ra[0], ra[1]), sb = H.printed(rb[0], rb[1]);
        const sh = popup(ra[0], null, { materials: sa, x: sx + 13, z: trackZ(sx + 13) - 2.5, yaw: CAM_YAW });
        H.glowing(sh.group); signals[k] = { h: sh, red: sa, green: sb, x: sx + 13 };
      }
      for (const dx of [-6, 0, 6]) { const lh = popup(...streetLamp(), { x: sx + dx + 3, z: trackZ(sx + dx + 3) - 2.9, yaw: CAM_YAW }); H.glowing(lh.group); }
    });
    // pigeons on the piazza behind the platform
    for (let q = 0; q < 5; q++) { const px = PLAZA[k].x + (rnd() - 0.5) * PLAZA[k].r * 2, pz = PLAZA[k].z + (rnd() - 0.5) * PLAZA[k].r * 0.6; at(sx - 8, () => perched.push(popup(...pigeon(q), { x: px, z: pz, yaw: CAM_YAW, res: 1.2 }))); }
  });
  at(STOPS[5] + 8, () => popup(...bufferStop(), { x: STOPS[5] + 9, z: trackZ(STOPS[5] + 9) + 0.2, yaw: CAM_YAW - Math.atan(trackSlope(STOPS[5] + 9)) }));

  // ---- the landmarks: each stop's district, and something different on every leg
  const land = (x, d, r, fn) => { const z = behind(x, d); block(x, z - 2, r); at(x - r - 4, () => fn(x, z)); };
  // About: the station hall, a portal under a broken pediment
  land(8, 11.2, 9, (x, z) => pomo(x, z, { w: 16, wallH: 7.5, d: 5, col: C.rose, accent: C.teal, gesture: 'portal', topper: 'pediment', seed: 701 }));
  // the river, crossed on a bridge
  at(52, () => { for (const s of [-1, 1]) popup(...parapet(11), { x: 61.5, z: trackZ(61.5) + s * 2.0, yaw: -Math.atan(trackSlope(61.5)), level: true }); });
  // Papers: the library, a front of book spines between two great columns
  land(129, 11.5, 9, (x, z) => building(x, z, { w: 15, d: 5, wallH: 7, seed: 710, front: libraryFront, side: plainSide(C.butter, [[0, 0.7, C.cream]]), roof: flatRoof('#d9cdb0'),
    ridge: (rg) => ridgeCard(rg, TOPPERS.half(15), topperPaint(C.navy, C.cream), { seed: 713 }) }));
  // the gateway: a building the line runs through
  at(178, () => { const x = 186; for (const s of [1, -1]) H.glowing(popup(...gateway(14, 9, 8.6, 4.4), { x, z: trackZ(x) + s * 2.9, yaw: -Math.atan(trackSlope(x)), res: 0.9 }).group); });
  block(186, behind(186, 2.9), 7.5); block(186, trackZ(186) + 2.9, 7.5);
  // a stadium up-screen with its floodlights
  land(214, 13, 11, (x, z) => { building(x, z, { w: 20, d: 6, wallH: 3.4, seed: 720, front: stadiumFront, side: plainSide(C.lilac), roof: flatRoof('#cfc6d6') }); for (const dx of [-10.5, 10.5]) popup(...floodlight(), { x: x + dx, z: z - 1, yaw: CAM_YAW }); });
  // Models and data: a decorated shed with a waveform painted the length of it, and a cooling tower
  land(253, 11.5, 10, (x, z) => building(x, z, { w: 18, d: 5, wallH: 4.6, seed: 730, front: shedFront, side: plainSide('#dfe3e1', [[0, 0.6, C.navy]]), roof: flatRoof('#c9ccca') }));
  land(270, 17, 4, (x, z) => popup(...coolingTower(), { x, z, yaw: CAM_YAW, res: 0.8 }));
  // the metro on its viaduct, running to and fro
  { const x0 = 290, x1 = 352, z = behind(321, 22), len = x1 - x0; block((x0 + x1) / 2, z, 4);
    at(x0 - 8, () => {
      const deck = popup(...metroDeck(len), { x: (x0 + x1) / 2, z, yaw: CAM_YAW * 0.4, res: 0.6 }); deck.x = x0 + 6;
      const [pts, paint] = metroTrain(), card = makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 30, seed: 990, folds: [] });
      card.position.set(0, 5.85, 0.08); deck.pivot.add(card); H.glowing(deck.group); metro = { card, len };
    }); }
  // Bodhan AI: a school with a striped front, a round window and a ball on top; a playground
  land(377, 11.5, 8, (x, z) => pomo(x, z, { w: 14, wallH: 6.2, d: 5, col: C.butter, accent: C.coral, gesture: 'oculus', stripes: true, topper: 'ball', seed: 740 }));
  // the harbour: cranes on the quay, a container ship, stacks in the yard
  for (const [x, col] of [[418, C.coral], [436, C.teal], [454, C.coral]]) land(x, 9.4, 3, (x, z) => popup(...crane(col), { x, z, yaw: CAM_YAW, res: 0.8 }));
  land(440, 20, 7, (x, z) => popup(...ship(), { x, z, yaw: CAM_YAW, res: 0.8 }));
  for (const x of [392, 399]) land(x, 13, 3, (x, z) => popup(...containers(Math.round(x)), { x, z, yaw: CAM_YAW }));
  // Blog: the print quarter, a sawtooth works, billboards and a kiosk
  land(501, 11.5, 8, (x, z) => pomo(x, z, { w: 13, wallH: 5, d: 5, col: C.mint, accent: C.navy, gesture: 'triangle', topper: 'saw', seed: 750 }));
  for (const [x, s] of [[488, 0], [514, 1]]) land(x, 9.8, 2.5, (x, z) => H.glowing(popup(...billboard(s), { x, z, yaw: CAM_YAW, res: 0.9 }).group));
  // the seafront: a lighthouse, sailboats, palms along the promenade
  land(572, 13, 2, (x, z) => popup(...lighthouse(), { x, z, yaw: CAM_YAW }));
  for (const [x, d, s] of [[552, 19, 1], [590, 24, 2], [612, 17, 3], [645, 21, 4]]) at(x - 6, () => popup(...sailboat(s), { x, z: behind(x, d), yaw: CAM_YAW + (s % 2 ? 0.2 : -0.2) }));
  // Write to me: the telecom needle at the end of the line
  land(610, 10.5, 3, (x, z) => popup(...telecom(), { x, z, yaw: CAM_YAW, res: 0.9 }));

  // ---- the city around them: a near row of low postmodern blocks, a taller row behind, the glass skyline beyond
  const COLS = [[C.rose, C.teal], [C.mint, C.coral], [C.butter, C.navy], [C.lilac, C.ochre], ['#f0d9c4', C.teal], ['#cfe0e6', C.coral]];
  const GEST = ['arch', 'columns', 'oculus', 'triangle', 'arch', 'oculus'], TOPS = ['pediment', null, 'half', 'step', null, 'ball'];
  let bi = 0;
  const marks = blocked.slice();   // the landmarks so far: the rows keep clear of them, and of water, roads and stations
  const free = (x, z, m) => Math.abs(z - trackZ(x)) > 3.3 + m && !inWater(x, z, m * 0.5) && !onRoad(x, z, m * 0.5) && !nearStation(x, z) && !inPlaza(x, z) && marks.every(([bx, bz, r]) => Math.hypot(x - bx, z - bz) > r + m);
  for (const [dMin, dMax, hMin, hMax, gapMin, gapMax] of [[8.4, 9.4, 3.6, 6.5, 1.5, 4.5], [13.6, 15.6, 6.5, 11, 1.2, 4], [20.2, 21.6, 9, 14, 1.5, 4.5]]) {
    for (let x = -38; x < X1 - 8;) {
      const w = between(5.5, 9), d = between(dMin, dMax), x0 = x + w / 2, z = behind(x0, d);
      if (!seaside(x0) && !(x0 > HARBOUR.x0 - 26 && x0 < HARBOUR.x1 + 4) && free(x0, z - 2, 1.5) && free(x0 - w / 2 + 0.5, z, 0) && free(x0 + w / 2 - 0.5, z, 0)) {
        const [col, accent] = COLS[bi % COLS.length], o = { w, wallH: between(hMin, hMax), d: 4, col, accent, gesture: GEST[bi % GEST.length], topper: TOPS[(bi * 5) % TOPS.length], stripes: bi % 3 === 1, seed: 800 + bi };
        block(x0, z - 2, w * 0.55); at(x0 - w, () => pomo(x0, z, o)); bi++;
      }
      x += w + between(gapMin, gapMax);
    }
  }
  for (let x = -30, k = 0; x < SEA.x0 - 12; x += between(24, 30), k++) { if (x > HARBOUR.x0 - 14 && x < HARBOUR.x1 + 14) continue; const z = behind(x, between(25.5, 28)), o = { w: between(22, 28), h: between(14, 22), seed: 40 + k }; at(x - 20, () => skyline(x, z, o)); }

  // ---- street trees in rows along the avenues, planters and lamps, a few low pieces by the line
  const lazy = (pieces, cross = false) => pieces.map(([pts, paint]) => ({ pts, paint, cross, m: null }));
  const lollis = lazy([0, 1, 2, 3].map((k) => lollipop(40 + k, between(3.6, 5), [C.tree, C.treeB, '#7a9a55', '#5f8a5a'][k])));
  const cones = lazy([0, 1, 2].map((k) => cone(50 + k, between(4.2, 5.6))));
  const palms = lazy([0, 1, 2].map((k) => palm(60 + k, between(6.5, 8.5))), true);
  const planters = lazy([0, 1, 2, 3].map((k) => planter(k, between(1.6, 2.4))));
  const lamps = lazy([streetLamp()]);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const put = (v, o) => { v.m ??= H.printed(v.pts, v.paint, { cross: v.cross, res: 0.85 }); return popup(v.pts, null, { materials: v.m, ...o }); };
  const tree = (x, z, kind, scale = 1) => {
    const v = pick(kind === 'palm' ? palms : kind === 'cone' ? cones : lollis), s = scale * between(0.88, 1.12);
    at(x, () => { const h = put(v, v.cross ? { x, z, cross: true, sway: 0.45, scale: s } : { x, z, sway: 0.35, scale: s, yaw: CAM_YAW }); wake.push({ h, base: h.swayAmp }); });
  };
  for (const [d, near] of [[AVE_UP - 2.1, false], [AVE_UP + 2.0, false], [AVE_DOWN + 2.0, true]]) {
    for (let x = -38; x < X1 - 4; x += between(4.6, 6.2)) {
      const z = trackZ(x) + d; if (!keep(x, z, 0.2) && !(near && keep(x, z + 0.6, 0))) continue;
      const kind = seaside(x) ? 'palm' : Math.floor(x / 40) % 2 ? 'cone' : 'lolli';
      tree(x, z, kind, near ? 0.85 : 1);
    }
  }
  for (let x = -36; x < X1 - 6; x += between(7, 11)) {   // planters and lamps along the camera side of the line, low
    const z = trackZ(x) + between(4.2, 5.2); if (!keep(x, z, 0) || CROSS.some((c) => Math.abs(c - x) < 2)) continue;
    const v = rnd() < 0.7 ? pick(planters) : lamps[0];
    at(x, () => { const h = put(v, { x, z, yaw: CAM_YAW }); if (v === lamps[0]) H.glowing(h.group); });
  }
  for (let x = -30; x < X1 - 6; x += between(12, 17)) { const z = trackZ(x) + between(15, 18); if (!inWater(x, z)) tree(x, z, seaside(x) ? 'palm' : rnd() < 0.5 ? 'cone' : 'lolli', 1.45); }   // big near trees: the lens blurs them
  for (let x = -26; x < X1 - 10; x += between(9, 14)) { const z = behind(x, between(19.5, 21)); if (keep(x, z, 1) && !seaside(x)) tree(x, z, 'cone', 1.2); }
  // low pavilions on the camera side, facing it across their gardens
  for (let x = -36, k = 0; x < X1 - 8; k++) {
    const w = between(4, 6.5), x0 = x + w / 2, z = trackZ(x0) + between(12, 13.5);
    if (keep(x0, z - 1.5, 1.5) && keep(x0 - w / 2, z, 0.5) && keep(x0 + w / 2, z, 0.5) && !seaside(x0)) {
      const [col, accent] = COLS[(k + 3) % COLS.length], o = { w, wallH: between(2.2, 3.2), d: 3, col, accent, gesture: ['arch', 'triangle', 'oculus'][k % 3], floors: 1, topper: k % 3 === 2 ? 'half' : null, seed: 900 + k };
      block(x0, z - 1.5, w * 0.55); at(x0 - w, () => pomo(x0, z, o));
    }
    x += w + between(3, 7);
  }
  // people: commuters on every platform, passers-by on the pavements, benches to sit on
  const folk = lazy(Array.from({ length: 10 }, (_, k) => person(k)));
  const benches = lazy([bench()]);
  const someone = (x, z) => { const v = pick(folk), yw = CAM_YAW + (rnd() - 0.5) * 0.3; at(x, () => put(v, { x, z, yaw: yw, res: 1.2 })); };
  STOPS.forEach((sx) => { for (let q = 0; q < 7; q++) someone(sx - 7 + rnd() * 15, trackZ(sx) - 3.0 - rnd() * 0.6); });
  for (let x = -34; x < X1 - 6; x += between(4, 8)) {
    const z = trackZ(x) + between(3.4, 5.4); if (!keep(x, z, -0.2) || CROSS.some((c) => Math.abs(c - x) < 2)) continue;
    const r = rnd(); if (r < 0.5) { someone(x, z); if (rnd() < 0.5) someone(x + 0.7, z + 0.3); } else if (r < 0.7) at(x, () => put(benches[0], { x, z, yaw: CAM_YAW })); else at(x, () => put(pick(planters), { x, z, yaw: CAM_YAW }));
  }
  for (let x = -34; x < X1 - 6; x += between(6, 11)) { const z = behind(x, between(6.9, 7.6)); if (keep(x, z, -0.3)) someone(x, z); }
  PLAZA.forEach((p) => { for (let q = 0; q < 4; q++) someone(p.x + (rnd() - 0.5) * p.r * 2.4, p.z + (rnd() - 0.5) * p.r * 0.7); });
  // overhead line masts along the corridor
  const mastV = lazy([P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4f5553'); D.rect(g, -0.13, 0, 0.26, 5.0, 0.03); D.rect(g, -0.35, 0, 0.7, 0.3, 0.05);
    D.rect(g, -0.05, 4.62, 1.75, 0.08); D.poly(g, [[0.1, 4.66], [0.55, 4.66], [0.1, 4.25]]); D.rect(g, 1.58, 4.18, 0.06, 0.48);
    g.fillStyle = ink('#9c8f7c'); D.rect(g, 1.5, 4.04, 0.22, 0.16, 0.05);
    g.fillStyle = ink('#4a4e4d', 'print'); for (let k = 1; k < 8; k++) D.rect(g, -0.13, k * 0.6, 0.26, 0.04);
  }, { w: 3.8, h: 5.1, name: 'mast' })]);
  for (let x = -34; x < X1 - 10; x += 12) { const z = trackZ(x) - 2.7; if (Math.abs(x - 61.5) > 7 && Math.abs(x - 186) > 9 && !STOPS.some((sx) => x > sx - 12 && x < sx + 16)) at(x, () => put(mastV[0], { x, z, yaw: CAM_YAW - Math.atan(trackSlope(x)) * 0.5 })); }
}

// ---- 5. the ride: a scroll, swipe or key sends the train on to the next station --------------------------------------
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q = new URLSearchParams(location.search);
const fire = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
// a train's speed profile: pull away, cruise, brake (a trapezoid; position is its integral)
function trapezoid(t, a = 0.34) { const v = 1 / (1 - a); if (t <= 0) return 0; if (t >= 1) return 1; if (t < a) return 0.5 * v / a * t * t; if (t > 1 - a) { const u = 1 - t; return 1 - 0.5 * v / a * u * u; } return 0.5 * v * a + v * (t - a); }
const ride = { k: 0, nose: STOP_NOSE(0), from: 0, to: 0, t: 0, dur: 0, moving: false, cam: null, clock: 0, timers: [], arriveAfterOpen: true, speed: 0, green: null, zoom: 0 };
let opened = false;
const later = (dt, fn) => ride.timers.push([ride.clock + dt, fn]);
const meshWith = (h, mat) => { let m = null; h.group.traverse((o) => { if (o.isMesh && o.material === mat) m = o; }); return m; };
function flip(k) {   // the departures board folds down, changes, and comes back up
  const f = flips[k]; if (!f) return;
  const m = meshWith(f.h, f.a) || meshWith(f.h, f.b); if (!m) return;
  if (reduce) { m.material = f.b; return; }
  f.h.set(0.12, 0); later(0.26, () => { m.material = f.b; f.h.set(1, 0); });
}
function unflip(k) { const f = flips[k]; if (!f) return; const m = meshWith(f.h, f.b); if (m) m.material = f.a; }
function setSignal(k, go) { const s = signals[k]; if (!s) return; const m = meshWith(s.h, go ? s.red : s.green); if (m) m.material = go ? s.green : s.red; }
function arrive() {
  const k = ride.k, b = boards[k];
  if (b && !reduce) { b.set(0.78, 0); later(0.13, () => b.set(1, 0)); }   // the board nods: one dip and a quiver
  later(reduce ? 0 : 0.2, () => flip(k));
  later(reduce ? 0 : 0.32, () => fire('ride:arrive', { k }));
}
function go(k, { instant = false } = {}) {
  k = Math.max(0, Math.min(STOPS.length - 1, k | 0));
  const to = STOP_NOSE(k), first = !opened, leaving = ride.k;
  buildUpTo(Math.max(to, ride.nose) + 85);
  if (!first && to !== ride.nose) unflip(leaving);
  ride.k = k;
  if (instant || reduce || first) {
    ride.nose = to; ride.moving = false; ride.cam = null;
    if (first) ride.arriveAfterOpen = true; else arrive();
    return;
  }
  if (to > ride.nose) { setSignal(leaving, true); ride.green = leaving; }   // the signal ahead clears as the train pulls out
  ride.from = ride.nose; ride.to = to; ride.t = 0; ride.dur = Math.min(2.2 + Math.abs(to - ride.nose) * 0.04, 10); ride.moving = true;
  fire('ride:depart', { k });
}
const span = STOP_NOSE(STOPS.length - 1) - STOP_NOSE(0);
window.__ride = { go, get k() { return ride.k; }, get moving() { return ride.moving; }, get progress() { return (ride.nose - STOP_NOSE(0)) / span; }, count: STOPS.length };
if (Q.has('stop')) go(Number(Q.get('stop')), { instant: true });
const camAt = new H.THREE.Vector3();
let moodAt = -1;
const DAY_M = { glow: 0.0 }, GOLD_M = { ...MOODS.golden, glow: 0.12 }, DUSK_M = { ...MOODS.dusk, glow: 1.25 };   // windows dark by day, lit at dusk
let lastWall = 0, frameEma = 0, emaN = 0, settleUntil = 0;
// the ride keeps wall-clock time: the scene's own clock is clamped to 50 ms a frame, so on a slow device it would run
// slow and leave the visitor waiting on a train that takes twice as long; a slow frame is a longer step instead.
// A device that can't hold ~22 fps also renders at a lower pixel ratio, a step at a time.
if (flags.TEST) { placeTrain(ride.nose); H.cue(0.3, () => H.setOpen(true)); }
else H.setCameraController((t, sdt, ctx) => {
  const now = performance.now(), wall = lastWall ? Math.min(0.5, (now - lastWall) / 1000) : 0; lastWall = now;
  const dt = Math.max(sdt, wall);
  if (wall > 0.001 && sdt > 0) {
    frameEma = emaN++ ? frameEma + (wall - frameEma) * 0.08 : wall;
    if (emaN > 45 && now > settleUntil && frameEma > 0.045 && H.pixelScale > 0.55) { H.setPixelScale(Math.max(0.5, H.pixelScale * 0.8)); settleUntil = now + 2500; emaN = 0; }
  }
  ride.clock += dt;
  const was = ride.nose;
  if (ride.moving) {
    ride.t += dt / ride.dur;
    ride.nose = ride.from + (ride.to - ride.from) * trapezoid(Math.min(1, ride.t));
    if (ride.t >= 1) { ride.moving = false; ride.nose = ride.to; arrive(); }
  }
  ride.speed = dt > 0 ? Math.abs(ride.nose - was) / dt : 0;
  if (ride.green !== null && ride.nose > signals[ride.green]?.x + 45) { setSignal(ride.green, false); ride.green = null; }
  for (let i = ride.timers.length - 1; i >= 0; i--) if (ride.clock >= ride.timers[i][0]) { const fn = ride.timers[i][1]; ride.timers.splice(i, 1); fn(); }
  placeTrain(ride.nose);
  pigeonHome.set(ride.nose, 0, trackZ(ride.nose));
  // morning at the first stop, gold by the harbour, dusk at the end of the line
  const p = Math.max(0, Math.min(1, (ride.nose - STOP_NOSE(0)) / span));
  if (Math.abs(p - moodAt) > 0.002) { moodAt = p; if (p < 0.55) H.mixMood(DAY_M, GOLD_M, p / 0.55); else H.mixMood(GOLD_M, DUSK_M, (p - 0.55) / 0.45); }
  // the camera follows a beat behind: the train visibly pulls away, then brakes back into its place in frame. On the
  // way it rises and pulls back to show the city, and comes down again as the train brakes for the next station
  const tall = ctx.frame.aspect < 1, lead = tall ? -2 : 5, want = ride.nose + lead, tau = tall ? 0.15 : 0.4;
  ride.cam = ride.cam === null || reduce || dt === 0 ? want : ride.cam + (want - ride.cam) * (1 - Math.exp(-dt / tau));
  let zt = 0; if (ride.moving && !reduce) { const e = Math.max(0, Math.min(1, ride.t / 0.22, (1 - ride.t) / 0.3)); zt = e * e * (3 - 2 * e); }
  ride.zoom = dt === 0 ? zt : ride.zoom + (zt - ride.zoom) * (1 - Math.exp(-dt / 0.35));
  const Z = ride.zoom;
  ctx.target.set(ride.cam, 1.2, trackZ(ride.cam) + (tall ? 6.2 + 1.5 * Z : -2.2 - 3.5 * Z));
  const pitch = H.THREE.MathUtils.degToRad(43 + 8 * Z), yaw = H.THREE.MathUtils.degToRad(-6), dist = ctx.view.dist * (tall ? 0.82 : 1) * (1 + 0.65 * Z);
  ctx.camera.position.set(ctx.target.x + Math.sin(yaw) * Math.cos(pitch) * dist, ctx.target.y + Math.sin(pitch) * dist, ctx.target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  const CLOSE = Q.get('closeup');   // a look at the train up close, for checking the model (not linked anywhere)
  if (CLOSE !== null) { const [yd, pd, dd, dx] = [[-6, 30, 16, -4], [35, 25, 12, -2], [-40, 35, 12, -8], [0, 70, 14, -6]][+CLOSE || 0]; const y = H.THREE.MathUtils.degToRad(yd), pt = H.THREE.MathUtils.degToRad(pd); ctx.target.set(ride.nose + dx, 1, trackZ(ride.nose + dx)); ctx.camera.position.set(ctx.target.x + Math.sin(y) * Math.cos(pt) * dd, ctx.target.y + Math.sin(pt) * dd, ctx.target.z + Math.cos(y) * Math.cos(pt) * dd); }
  ctx.camera.lookAt(ctx.target);
  const fx = CLOSE !== null ? ctx.target.x : ride.nose - 3.5; ctx.setFocus(fx, 1.4, trackZ(fx));
  if (camAt.distanceTo(ctx.target) > 0.5) { camAt.copy(ctx.target); ctx.fitShadow(ctx.lights, ctx.target); }
});
// rising: pieces lie flat on the print until the ride brings them near the frame's right edge; nearest first
const REVEAL_AHEAD = 34;
if (!flags.TEST) H.cue(0.35, () => {
  opened = true;
  for (const c of train) { if (reduce) c.h.reset(1); else H.fold(c.h, true, 0.05); }
  if (reduce) for (const h of reveal) h.reset(1);
  if (ride.arriveAfterOpen) { ride.arriveAfterOpen = false; later(reduce ? 0.05 : 1.25, arrive); }
});
H.onStep(() => {
  if (!opened) return;
  if (reduce) { for (const h of reveal) if (!h._up) { h._up = true; h.reset(1); } return; }
  const edge = (ride.cam ?? ride.nose) + REVEAL_AHEAD * (1 + 0.8 * ride.zoom);
  const batch = reveal.filter((h) => !h._up && h.x < edge);
  if (!batch.length) return;
  const zs = batch.map((h) => h.z), zMax = Math.max(...zs), zMin = Math.min(...zs);
  for (const h of batch) { h._up = true; H.fold(h, true, (batch.length > 6 ? 0.08 + 0.5 * (zMax - h.z) / Math.max(1, zMax - zMin) : 0.02) + h.jit); }
});
if (!flags.TEST) {
  buildUpTo(ride.nose + 60);
  H.onStep(() => { const c = ride.cam ?? ride.nose; buildUpTo(c + REVEAL_AHEAD * (1 + 0.8 * ride.zoom) + 22); if (!ride.moving) buildSome(8); });
}
// the city answers the train: trees toss in its wake, pigeons take off from the piazza, the metro runs to and fro
const flights = [];
H.onStep((t, dt) => {
  if (!opened || reduce) return;
  const fast = ride.speed > 4;
  for (const w of wake) {
    const h = w.h, near = fast && Math.abs(h.x - ride.nose + 8) < 14 && Math.abs(h.z - trackZ(h.x)) < 12;
    h.swayAmp = near ? Math.max(h.swayAmp, w.base + 0.9 * Math.min(1, ride.speed / 20)) : h.swayAmp + (w.base - h.swayAmp) * Math.min(1, dt * 1.2);
  }
  for (const h of perched) if (!h._flown && h._up && Math.abs(h.x - ride.nose) < 16 && ride.moving) {
    h._flown = true; const dir = Math.random() < 0.5 ? -1 : 1;
    flights.push({ g: h.group, t: 0, x0: h.group.position.x, z0: h.group.position.z, dx: dir * (5 + Math.random() * 4), dz: -2 - Math.random() * 3, dur: 1.6 + Math.random() * 0.6 });
  }
  for (let i = flights.length - 1; i >= 0; i--) {
    const f = flights[i]; f.t = Math.min(1, f.t + dt / f.dur);
    f.g.position.set(f.x0 + f.dx * f.t, Math.sin(Math.PI * f.t) * 3.2 + 0.02, f.z0 + f.dz * f.t);
    f.g.rotation.z = Math.sin(t * 40) * 0.25 * Math.sin(Math.PI * f.t);   // the wingbeat, as a paper bird does it: a flutter
    if (f.t >= 1) { f.g.rotation.z = 0; flights.splice(i, 1); }
  }
  if (metro) metro.card.position.x = (metro.len / 2 - 7) * Math.sin(t * 2 * Math.PI / 36);
});
H.onRestart(() => { opened = false; ride.clock = 0; ride.timers.length = 0; ride.arriveAfterOpen = true; for (const h of reveal) h._up = false; });

// ---- 6. a living world: birds crossing, cloud shadows ---------------------------------------------------------------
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
window.__train = { get noseX() { return ride.nose; }, reveal, get built() { return [jobAt, jobs.length]; }, buildAll: () => buildUpTo(Infinity) };
document.documentElement.classList.add('scene-ready');
fire('ride:ready', { count: STOPS.length });
