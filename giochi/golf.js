/* ---------- Mini golf 3D: 18 buche ---------- */
// Campo logico: x 0-100, y 0-150 (y cresce verso il giocatore). Ogni buca:
// p contorno; t partenza; c buca; w blocchi [x,y,larg,alt]; b paletti [x,y,r]; a acqua, s sabbia [x,y,rx,ry];
// h dossi [x,y,raggio,altezza]; g sbarre mobili [x,y,larg,alt,dx,dy,vel]; m mulino [x,y] (varco di 16);
// r bracci rotanti [x,y,lungh,vel]; q tubo [x1,y1,x2,y2,dirx,diry]; k acceleratori [x,y,larg,alt,ax,ay].
const HOLES = [
  { n: 'Primo colpo', par: 2, p: [[30,10],[70,10],[70,140],[30,140]], t: [50,126], c: [50,26], w: [[44,72,12,6]] },
  { n: 'La curva', par: 2, p: [[14,28],[30,10],[88,10],[88,50],[52,50],[52,140],[14,140]], t: [33,126], c: [74,30] },
  { n: 'Lo stagno', par: 2, p: [[18,10],[82,10],[82,140],[18,140]], t: [50,126], c: [32,26], a: [[44,74,18,15]] },
  { n: 'Il mulino', par: 3, p: [[25,10],[75,10],[75,140],[25,140]], t: [50,126], c: [50,26], m: [50,74], w: [[25,71,17,7],[58,71,17,7]] },
  { n: 'La esse', par: 3, p: [[14,10],[86,10],[86,140],[14,140]], t: [72,126], c: [28,24], w: [[36,92,50,6],[14,50,50,6]] },
  { n: 'Flipper', par: 3, p: [[16,10],[84,10],[84,140],[16,140]], t: [50,128], c: [50,24], b: [[34,92,5],[66,92,5],[50,74,6],[32,56,5],[68,56,5],[50,42,4]] },
  { n: 'Il dosso', par: 2, p: [[26,10],[74,10],[74,140],[26,140]], t: [50,126], c: [50,28], h: [[50,78,24,5]] },
  { n: 'Il ponte', par: 3, p: [[12,10],[88,10],[88,140],[12,140]], t: [50,128], c: [50,24], a: [[26,76,11,20],[74,76,11,20]], g: [[45,62,10,4,9,0,1.4]] },
  { n: 'La spiaggia', par: 3, p: [[16,10],[84,10],[84,140],[16,140]], t: [30,126], c: [68,28], s: [[56,86,22,12],[34,50,14,12]], w: [[16,68,30,5]] },
  { n: 'Porte scorrevoli', par: 3, p: [[24,10],[76,10],[76,140],[24,140]], t: [50,128], c: [50,24], g: [[38,98,24,5,8,0,1.1],[38,72,24,5,-8,0,1.5],[38,46,24,5,8,0,1.9]] },
  { n: 'Il tubo', par: 2, p: [[14,10],[86,10],[86,140],[14,140]], t: [30,126], c: [70,28], w: [[14,76,72,7]], q: [30,90,30,60,0,-1], h: [[52,40,14,2.5]] },
  { n: 'La girandola', par: 3, p: [[14,40],[34,10],[66,10],[86,40],[86,110],[66,140],[34,140],[14,110]], t: [50,130], c: [50,22], r: [[50,76,25,1.3]] },
  { n: 'Il labirinto', par: 5, p: [[10,10],[90,10],[90,140],[10,140]], t: [22,128], c: [78,24], w: [[34,64,5,76],[60,10,5,76],[60,110,30,5],[10,40,27,5]] },
  { n: 'Turbo', par: 2, p: [[12,28],[28,10],[88,10],[88,46],[48,46],[48,140],[12,140]], t: [30,128], c: [76,28], k: [[22,72,16,24,0,-90]], a: [[58,36,5,4]] },
  { n: 'Montagne russe', par: 3, p: [[24,10],[76,10],[76,140],[24,140]], t: [50,128], c: [50,24], h: [[38,100,16,4],[62,76,16,4],[38,50,16,4]], b: [[62,48,4]] },
  { n: 'L’arcipelago', par: 4, p: [[8,10],[92,10],[92,140],[8,140]], t: [50,130], c: [50,24], a: [[26,100,13,11],[74,100,13,11],[50,70,17,11],[22,46,9,10],[78,46,9,10]], b: [[50,48,4]] },
  { n: 'Doppio mulino', par: 4, p: [[20,10],[80,10],[80,140],[20,140]], t: [50,130], c: [34,24], m: [50,96], w: [[20,93,22,7],[58,93,22,7],[20,50,36,6]], r: [[66,70,11,2]], s: [[66,34,9,8]] },
  { n: 'Gran finale', par: 5, p: [[8,10],[92,10],[92,140],[8,140]], t: [24,130], c: [50,24], w: [[8,96,58,6],[34,54,58,6]], r: [[76,78,11,1.7]], a: [[34,80,12,7]], g: [[8,38,18,5,4,0,1.2]], b: [[66,34,4],[34,34,4]], h: [[66,122,12,2.5]], s: [[84,30,6,10]] }
];
const GB = 1.9, GC = 3.4, GMAX = 150;
const holeHeight = (H, x, y) => (H.h || []).reduce((z, [a, b, r, k]) => { const d = Math.hypot(x - a, y - b) / r; return d < 1 ? z + k * (1 + Math.cos(Math.PI * d)) / 2 : z; }, 0);
const gateAt = (g, t) => { const s = Math.sin(t * g[6]); return [g[0] + g[4] * s, g[1] + g[5] * s, g[2], g[3]]; };
const inEll = (l, x, y) => (l || []).some(([a, b, p, q]) => ((x - a) / p) ** 2 + ((y - b) / q) ** 2 < 1);
const millShut = t => { const a = (t * 1.1 % (Math.PI / 2)) / (Math.PI / 2); return a < .3; };   // pala in basso: varco chiuso
// Avanza la pallina b = {x, y, vx, vy, on}. Restituisce 'buca', 'acqua', 'urto' o ''.
function golfStep(b, H, t, dt){
  let ev = ''; const V0 = Math.hypot(b.vx, b.vy);
  if (H.h){ const e = .3, gx = (holeHeight(H, b.x + e, b.y) - holeHeight(H, b.x - e, b.y)) / (2 * e), gy = (holeHeight(H, b.x, b.y + e) - holeHeight(H, b.x, b.y - e)) / (2 * e); if (V0 > 1 || Math.hypot(gx, gy) > .09){ b.vx -= gx * 190 * dt; b.vy -= gy * 190 * dt; } }
  for (const [x, y, w, h, ax, ay] of H.k || []) if (b.x > x && b.x < x + w && b.y > y && b.y < y + h){ b.vx += ax * dt; b.vy += ay * dt; }
  let v = Math.hypot(b.vx, b.vy); const fr = (inEll(H.s, b.x, b.y) ? 170 : 38) * dt + v * .25 * dt;
  if (v <= fr) b.vx = b.vy = 0; else { b.vx *= (v - fr) / v; b.vy *= (v - fr) / v; } v = Math.max(0, v - fr); if (v > 210){ b.vx *= 210 / v; b.vy *= 210 / v; }
  b.x += b.vx * dt; b.y += b.vy * dt;
  const push = (nx, ny, d, e = .78, sx = 0, sy = 0) => { b.x += nx * d; b.y += ny * d; const q = (b.vx - sx) * nx + (b.vy - sy) * ny; if (q < 0){ b.vx -= (1 + e) * q * nx; b.vy -= (1 + e) * q * ny; if (q < -12) ev = 'urto'; } };
  const seg = (ax, ay, bx, by, r, e, vel) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy))), px = ax + dx * k, py = ay + dy * k, ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey) || 1e-6; if (d < r){ const [sx, sy] = vel ? vel(px, py) : [0, 0]; push(ex / d, ey / d, r - d, e, sx, sy); } };
  const rect = (x, y, w, h, sx, sy) => { const px = Math.max(x, Math.min(x + w, b.x)), py = Math.max(y, Math.min(y + h, b.y)), ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey); if (d >= GB) return; if (d > 1e-6) push(ex / d, ey / d, GB - d, .78, sx, sy); else { const l = b.x - x, r = x + w - b.x, u = b.y - y, o = y + h - b.y, m = Math.min(l, r, u, o); push(m === l ? -1 : m === r ? 1 : 0, m === u && m !== l && m !== r ? -1 : m === o && m !== l && m !== r ? 1 : 0, m + GB, .78, sx, sy); } };
  H.p.forEach((a, i) => { const c = H.p[(i + 1) % H.p.length]; seg(a[0], a[1], c[0], c[1], GB, .78); });
  for (const w of H.w || []) rect(...w, 0, 0);
  for (const g of H.g || []){ const c = Math.cos(t * g[6]) * g[6]; rect(...gateAt(g, t), g[4] * c, g[5] * c); }
  if (H.m && millShut(t)) rect(H.m[0] - 8, H.m[1] - 1.5, 16, 3, 0, 0);
  for (const [x, y, r] of H.b || []){ const ex = b.x - x, ey = b.y - y, d = Math.hypot(ex, ey) || 1e-6; if (d < r + GB) push(ex / d, ey / d, r + GB - d, 1.05); }
  for (const [x, y, l, w] of H.r || []){ const a = t * w, cx = Math.cos(a) * l, cy = Math.sin(a) * l; seg(x - cx, y - cy, x + cx, y + cy, GB + 1.4, .6, (px, py) => [-(py - y) * w, (px - x) * w]); }
  if (H.q){ const [x, y, X, Y, dx, dy] = H.q; if (Math.hypot(b.x - x, b.y - y) < 4){ const s = Math.max(45, Math.hypot(b.vx, b.vy)); b.x = X + dx * 5; b.y = Y + dy * 5; b.vx = dx * s; b.vy = dy * s; ev = 'tubo'; } }
  if (inEll(H.a, b.x, b.y)) return 'acqua';
  const cx = H.c[0] - b.x, cy = H.c[1] - b.y, d = Math.hypot(cx, cy), s = Math.hypot(b.vx, b.vy);
  if (d < GC && s < 78){ if (d < 2.2 || s < 30) return 'buca'; b.vx += cx / d * 260 * dt; b.vy += cy / d * 260 * dt; }
  return ev;
}

const inHole = (H, x, y) => { let c = false; H.p.forEach((a, i) => { const b = H.p[(i + 1) % H.p.length]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };

const makeGolf = () => arcade('golf', 'p-cv', {
  calm: true,
  fresh(n = 0, card = []){ this.fx = []; return { n, card, st: 0, b: { x: HOLES[n].t[0], y: HOLES[n].t[1], vx: 0, vy: 0 }, last: [...HOLES[n].t], t: 0, mov: false, in: 0, go: true, end: false }; },
  tot(){ return this.s.card.reduce((a, x) => a + x, 0); },
  step(dt){
    const s = this.s, H = HOLES[s.n]; if (s.in){ s.in += dt; if (s.in > 1.5 && !this.told) this.next(); return; }
    const k = Math.ceil(dt * 240); for (let i = 0; i < k; i++){
      s.t += dt / k; const ev = golfStep(s.b, H, s.t, dt / k);
      if (ev === 'buca'){ s.in = .001; s.mov = false; s.b.x = H.c[0]; s.b.y = H.c[1]; V.play('win'); this.burst(H.c[0], H.c[1], ['#ffd23f', '#ff5a5f', '#4cc9f0', '#fff'], 60); this.told = false; return; }
      if (ev === 'acqua'){ V.play('hurt'); this.burst(s.b.x, s.b.y, ['#bfeaff', '#fff'], 26); s.st++; Object.assign(s.b, { x: s.last[0], y: s.last[1], vx: 0, vy: 0 }); s.mov = false; toast('In acqua: un colpo di penalità'); return; }
      if (ev === 'urto') V.play('tap'); if (ev === 'tubo') V.play('spring');
    }
    if (!inHole(H, s.b.x, s.b.y)) Object.assign(s.b, { x: s.last[0], y: s.last[1], vx: 0, vy: 0 });   // sicurezza: mai fuori campo
    const was = s.mov; s.mov = Math.hypot(s.b.vx, s.b.vy) > .5; if (was && !s.mov) this.save();
  },
  burst(x, y, cs, n){ const [a, b] = this.W3(x, y); for (let i = 0; i < n; i++) this.fx.push({ x: a, y: .4, z: b, vx: (Math.random() - .5) * 5, vy: 3 + Math.random() * 5, vz: (Math.random() - .5) * 5, t: 1, r: .05 + Math.random() * .06, c: cs[i % cs.length] }); },
  shoot(dx, dy, p){ const s = this.s, d = Math.hypot(dx, dy); if (s.mov || s.in || p < .04) return; s.last = [s.b.x, s.b.y]; s.b.vx = dx / d * p * GMAX; s.b.vy = dy / d * p * GMAX; s.mov = true; s.st++; V.play('stomp'); this.save(); },
  next(){
    const s = this.s, H = HOLES[s.n]; this.told = true; s.card.push(s.st); const d = s.st - H.par, name = s.st === 1 ? 'Buca in uno!' : d <= -2 ? 'Eagle!' : d === -1 ? 'Birdie!' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : `${d} sopra il par`;
    if (s.n === 17){ s.end = true; const t = this.tot(), P = HOLES.reduce((a, h) => a + h.par, 0), r = store.get('golf-minimo'); if (!r || t < r) store.set('golf-minimo', t); this.save(); return ask('Giro completato', `<p>${t} colpi, par ${P}. Miglior giro: ${store.get('golf-minimo')}.</p>` + this.table(), [['Nuovo giro', () => this.start(), 1], ['Chiudi']]); }
    const go = () => { this.s = this.fresh(s.n + 1, s.card); this.save(); }; this.s = { ...s }; this.s.n = s.n; ask(name, `<p>Buca ${s.n + 1}, «${H.n}»: ${s.st} colpi, par ${H.par}. Totale: ${this.tot()}.</p>`, [['Buca successiva', null, 1]]); $('dlg').addEventListener('close', go, { once: true });
  },
  table(){ return '<p class="tab">' + HOLES.map((h, i) => `<span>${i + 1}<b>${this.s.card[i] ?? '·'}</b></span>`).join('') + '</p>'; },
  info(){ const s = this.s; return `buca ${s.n + 1}/18, par ${HOLES[s.n].par}, colpi ${s.st}`; },
  W3: (x, y) => [(x - 50) / 10, (y - 75) / 10],
  build(){
    R3.free(this.sc); const n = this.s.n, H = HOLES[n], A = R3.add.bind(R3), w = n > 11 ? { sky: ['#1a2a6c', '#f08a5d', '#ffd9a0'], sun: '#ffb37a', sunI: 3, dir: [-10, 11, 6] } : n > 5 ? { sky: ['#2f8fe0', '#bfe6ff'], sun: '#fff1cf', dir: [9, 16, 7] } : { sky: ['#3f9fe8', '#d6f1ff'], sun: '#fff6df', dir: [-9, 17, 7] };
    const s = this.sc = R3.world({ ...w, ground: '#4f7a3a', shadow: 11, amb: .85, nb: .02 }), P = this.W3, M = (c, o) => R3.mat(c, o); this.mv = [];
    A(s, R3.slab(70, 1, 70, .35), M('#357f38', { tex: 'grass', b: '#154a1c', r: .95 }), 0, -1.02, 0);
    const shp = new THREE.Shape(H.p.map(([x, y]) => new THREE.Vector2(...P(x, y)))), ring = new THREE.Path(); ring.absarc(...P(...H.c), GC / 10, 0, Math.PI * 2, true); shp.holes.push(ring);
    // piano: terra sotto, moquette sopra, suddivisa per seguire i dossi
    const base = new THREE.ExtrudeGeometry(new THREE.Shape(H.p.map(([x, y]) => new THREE.Vector2(...P(x, y)))), { depth: .5, bevelEnabled: false }); base.rotateX(Math.PI / 2); A(s, base, M('#7a5230', { tex: 'soil', b: '#4a2e17' }), 0, -.12, 0);
    const tri = new THREE.ShapeGeometry(shp, 20), q = tri.attributes.position, ix = tri.index.array, out = [], uv = [], hh = (x, y) => holeHeight(H, x * 10 + 50, y * 10 + 75) / 10;
    const cut = (a, b, c, d) => { const e = [[a, b, c], [b, c, a], [c, a, b]].map(t => [Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), t]).sort((x, y) => y[0] - x[0])[0]; if (e[0] > (H.h ? .34 : 3) && d < 16){ const [u, v, o] = e[1], m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; cut(u, m, o, d + 1); cut(m, v, o, d + 1); } else for (const t of [a, b, c]){ out.push(t[0], hh(...t), t[1]); uv.push(t[0] * .4, t[1] * .4); } };
    for (let i = 0; i < ix.length; i += 3){ const v = [0, 1, 2].map(k => [q.getX(ix[i + k]), q.getY(ix[i + k])]), z = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]); z > 0 ? cut(v[0], v[2], v[1], 0) : cut(v[0], v[1], v[2], 0); }
    const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); fl.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fl.computeVertexNormals();
    if (H.h){ const N = fl.attributes.normal; for (let i = 0; i < N.count; i++){ const x = out[i * 3], y = out[i * 3 + 2], e = .02, v = new THREE.Vector3(hh(x - e, y) - hh(x + e, y), 2 * e, hh(x, y - e) - hh(x, y + e)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } }
    A(s, fl, M('#58c94e', { tex: 'turf', b: '#1f7f2b', r: .95 }));
    // buca, bandiera
    const [cx, cy] = P(...H.c); A(s, new THREE.CylinderGeometry(GC / 10, GC / 10, .5, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#20160e', side: THREE.BackSide }), cx, -.25, cy); A(s, new THREE.CircleGeometry(GC / 10, 28), M('#0b0806'), cx, -.45, cy, { rx: -Math.PI / 2 }); A(s, new THREE.TorusGeometry(GC / 10, .025, 8, 32), M('#fff', { r: .4 }), cx, .01, cy, { rx: Math.PI / 2 });
    const f = this.flag = R3.group(s, cx, 0, cy - .3); A(f, R3.cyl(.03, .03, 2.2, 10), M('#fff', { r: .3 }), 0, 1.1); A(f, R3.sph(.06, 10), M('#ffd23f', { m: .6, r: .3 }), 0, 2.22); this.cl = A(f, new THREE.PlaneGeometry(.9, .55, 10, 4), M('#e63946', { two: true, r: .7 }), .47, 1.9);
    // bordi di legno
    const wood = M('#b5713a', { tex: 'wood', b: '#5a3315', r: .6 }), cap = M('#f3e6cf', { r: .55 });
    H.p.forEach((a, i) => { const b = H.p[(i + 1) % H.p.length], [x, y] = P(...a), [X, Y] = P(...b), l = Math.hypot(X - x, Y - y), an = -Math.atan2(Y - y, X - x), nx = (Y - y) / l * .16, ny = -(X - x) / l * .16; A(s, R3.slab(l + .3, .62, .32, .5), wood, (x + X) / 2 + nx, .06, (y + Y) / 2 + ny, { ry: an }); A(s, R3.box(l + .36, .09, .38, .03), cap, (x + X) / 2 + nx, .4, (y + Y) / 2 + ny, { ry: an }); });
    const block = (x, y, w, h, m) => { const [a, b] = P(x + w / 2, y + h / 2), g = R3.group(s, a, 0, b); A(g, R3.box(w / 10, .56, h / 10, .06), m, 0, .2); return g; };
    for (const b of H.w || []){ const g = block(...b, M('#b5713a', { r: .6 })); A(g, R3.box(b[2] / 10 + .05, .09, b[3] / 10 + .05, .03), cap, 0, .5); for (let i = 0; i < b[2] / 7; i++) for (let j = 0; j < Math.max(1, b[3] / 7); j++) if (!(H.m && b[1] > H.m[1] - 6 && b[1] < H.m[1] + 2) && (i + j) % 2 === 0) A(g, R3.sph(.17, 10), M(['#ff6b8b', '#ffd23f', '#c77dff'][(i + j) % 3], { r: .8 }), -b[2] / 20 + .3 + i * .7, .6, -b[3] / 20 + .3 + j * .7, { s: [1, .7, 1] }); }
    for (const [x, y, r] of H.b || []){ const [a, b] = P(x, y), g = R3.group(s, a, 0, b); A(g, R3.cyl(r / 10, r / 10, .5, 28), M('#e63946', { r: .35 }), 0, .25); A(g, R3.cyl(r / 10 + .01, r / 10 + .01, .13, 28), M('#fff', { r: .35 }), 0, .3); A(g, R3.sph(r / 10, 24), M('#ffd23f', { r: .25, m: .1 }), 0, .5, 0, { s: [1, .45, 1] }); }
    for (const [x, y, p, q2] of H.a || []){ const [a, b] = P(x, y); A(s, new THREE.CircleGeometry(1, 40), M('#1d8fd1', { r: .04, m: .45 }), a, .035, b, { rx: -Math.PI / 2, s: [p / 10, q2 / 10, 1], cast: false }); const st = []; for (let i = 0; i < (p + q2) * 1.1; i++){ const t = i / ((p + q2) * 1.1) * 6.283; st.push([a + Math.cos(t) * p / 10, .03, b + Math.sin(t) * q2 / 10, .1 + (i * 7 % 5) * .018, i]); } R3.scatter(s, R3.geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), M('#b9b4a8', { flat: true }), st); for (const [k, l] of [[.3, .2], [-.35, -.3]]){ A(s, R3.cyl(.2, .2, .02, 18), M('#3f9b3c'), a + p / 10 * k, .06, b + q2 / 10 * l); A(s, R3.sph(.08, 10), M('#ff9ac1'), a + p / 10 * k, .12, b + q2 / 10 * l); } }
    for (const [x, y, p, q2] of H.s || []){ const [a, b] = P(x, y); A(s, new THREE.CircleGeometry(1, 40), M('#f0d79a', { tex: 'sand', b: '#b8955a', r: 1 }), a, .02, b, { rx: -Math.PI / 2, s: [p / 10, q2 / 10, 1], cast: false }); A(s, new THREE.TorusGeometry(1, .035, 8, 44), M('#d9bb78', { r: 1 }), a, .015, b, { rx: Math.PI / 2, s: [p / 10, q2 / 10, 1] }); }
    for (const [x, y, w2, h, ax, ay] of H.k || []) for (let i = 0; i < 3; i++){ const [a, b] = P(x + w2 / 2, y + h * (i + .5) / 3); const m = A(s, new THREE.ConeGeometry(w2 / 26, h / 38, 3), M('#ffd23f', { e: '#ff9a1f', ei: .8 }), a, .02, b, { rx: -Math.PI / 2, rz: Math.atan2(-ax, -ay), s: [1.4, 1, .05], cast: false }); this.mv.push(t => { m.material.emissiveIntensity = .7 + Math.sin(t * 8) * .5; }); }
    for (const g of H.g || []){ const m = block(0, 0, g[2], g[3], M('#4a7bd8', { r: .35, m: .2 })); for (let i = 0; i < 3; i++) A(m, R3.box(g[2] / 34, .58, g[3] / 10 + .02, .02), M('#fff', { r: .4 }), (i - 1) * g[2] / 30, .2); this.mv.push(t => { const r = gateAt(g, t), [a, b] = P(r[0] + g[2] / 2, r[1] + g[3] / 2); m.position.set(a, 0, b); }); }
    for (const [x, y, l, v] of H.r || []){ const [a, b] = P(x, y), g = R3.group(s, a, .24, b); A(g, R3.box(l / 5, .22, .28, .08), M('#ff7a2f', { r: .4 })); for (const k of [-1, 1]) A(g, R3.box(.35, .23, .29, .08), M('#fff'), k * (l / 10 - .4)); A(g, R3.cyl(.24, .3, .5, 20), M('#cfd6de', { m: .8, r: .25 })); A(g, R3.sph(.2, 16), M('#e63946', { r: .3 }), 0, .28); this.mv.push(t => { g.rotation.y = -t * v; }); }
    if (H.m){ const [a, b] = P(...H.m), g = R3.group(s, a, 0, b); for (const k of [-1, 1]) A(g, R3.box(.34, 1.1, 1.1, .05), M('#e9dcc0', { r: .8 }), k * .97, .55); A(g, R3.box(2.3, .5, 1.1, .05), M('#e9dcc0'), 0, 1.3); A(g, R3.cyl(.72, 1.05, 1.7, 8), M('#f7efdc', { tex: 'brick', b: '#d8c7a4', flat: true }), 0, 2.3); A(g, R3.cyl(.02, .95, .9, 8), M('#c1392b', { flat: true }), 0, 3.55); A(g, R3.box(.34, .46, .08, .03), M('#3b6ea8', { r: .2 }), 0, 2.3, .84); const v = R3.group(g, 0, 2.05, 1.02); A(v, R3.sph(.15), M('#6b3b1a')); for (let i = 0; i < 4; i++){ const z = R3.group(v); z.rotation.z = i * Math.PI / 2; A(z, R3.box(.09, 1.7, .06, .02), M('#6b3b1a'), 0, -.9); A(z, R3.box(.42, 1.25, .03, .01), M('#fff4dc'), .2, -1.08); } this.mv.push(t => { v.rotation.z = -(t * 1.1) + .2; }); }
    if (H.q){ for (const [x, y, d] of [[H.q[0], H.q[1], 1], [H.q[2], H.q[3], -1]]){ const [a, b] = P(x, y); A(s, new THREE.TorusGeometry(.46, .14, 14, 30), M('#23a455', { r: .3, m: .2 }), a, .38, b); A(s, new THREE.CylinderGeometry(.46, .46, .9, 26, 1, true), M('#1b8a46', { r: .4, two: true }), a, .38, b - d * .45, { rx: Math.PI / 2 }); A(s, new THREE.CircleGeometry(.42, 24), M('#06130b'), a, .38, b - d * .12 + .01); } }
    // giardino attorno
    let sd = 31 + n * 17; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, X = H.p.map(z => z[0]), lo = (Math.min(...X) - 50) / 10, hi = (Math.max(...X) - 50) / 10, fw = [], bs = [];
    for (let i = 0; i < 90; i++) fw.push([(R() - .5) * 24, -.42, (R() - .5) * 24, .05 + R() * .05, 0]); const free = ([x, , z]) => x < lo - .5 || x > hi + .5 || z < -7 || z > 7;
    R3.scatter(s, R3.sph(1, 8), M('#ffffff'), fw.filter(free)); R3.scatter(s, R3.sph(1, 8), M('#ff8fb3'), fw.map(([x, y, z, q3]) => [z, y, x, q3, 0]).filter(free));
    for (let i = 0; i < 26; i++) bs.push([(R() - .5) * 22, -.45, (R() - .5) * 24, .3 + R() * .4, R() * 6]); R3.scatter(s, R3.geo('fogl', () => new THREE.IcosahedronGeometry(1, 1)), M('#2f8a35', { flat: true }), bs.filter(b => b[0] < lo - 1 || b[0] > hi + 1 || b[2] < -7.6));
    for (let i = 0; i < 16; i++){ const sx = i % 2 ? 1 : -1, x = i < 10 ? (sx > 0 ? hi + 1.6 + R() * 5 : lo - 1.6 - R() * 5) : -8 + (i - 10) * 3.2, z = i < 10 ? -8 + i * 1.7 : -9 - R() * 3, g = R3.group(s, x, -.5, z), k = .7 + R() * .6; g.scale.setScalar(k); A(g, R3.cyl(.1, .17, 1.2, 9), M('#6b4526'), 0, .6); if (i % 3) for (const [a, b, c, d] of [[0, 1.7, 0, .75], [.45, 1.4, .2, .5], [-.4, 1.45, -.1, .55], [.05, 2.25, 0, .5]]) A(g, R3.geo('fogl'), M(i % 4 ? '#3fa045' : '#62b54a', { flat: true }), a, b, c, { s: d }); else for (let j = 0; j < 3; j++) A(g, R3.geo('pino', () => new THREE.ConeGeometry(.8, 1.1, 9)), M('#2a7a4a', { flat: true }), 0, 1.3 + j * .6, 0, { s: 1 - j * .24 }); }
    this.ball = A(s, R3.sph(GB / 10, 26), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .25, clearcoat: 1, clearcoatRoughness: .15 }));
    this.arrow = R3.group(s); this.ar = []; for (let i = 0; i < 9; i++) this.ar.push(A(this.arrow, R3.sph(.09 - i * .004, 12), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), 0, 0, 0, { cast: false }));
    this.club = R3.group(s); A(this.club, R3.cyl(.035, .03, 2.1, 10), M('#cfd6de', { m: .9, r: .2 }), 0, 1.15); A(this.club, R3.cyl(.05, .045, .6, 10), M('#20242b'), 0, 2); A(this.club, R3.box(.16, .2, .55, .05), M('#3b4656', { m: .8, r: .25 }), 0, .14);
    this.sp = R3.sparks(s); this.built = this.key(); this.fly = this.demo ? 0 : 1;
  },
  key(){ return this.s.n + (this.demo ? 'd' : ''); },
  paint(g, W, H){
    if (!R3.ok) return wait3d(g, W, H);
    if (this.built !== this.key()) this.build();
    const s = this.s, b = s.b, dt = .016, [x, z] = this.W3(b.x, b.y), c = R3.cam, sc = this.sc; this.mv.forEach(f => f(s.t));
    this.fly = Math.max(0, this.fly - dt * .55); const e = this.fly * this.fly * (3 - 2 * this.fly), hy = holeHeight(HOLES[s.n], b.x, b.y) / 10;
    this.ball.position.set(x, .19 + hy - (s.in ? Math.min(.5, s.in * 1.6) : 0), z); this.ball.rotation.x += b.vy * dt * .5; this.ball.rotation.z -= b.vx * dt * .5;
    const P = this.cl.geometry.attributes.position, tm = performance.now() / 1000; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 5 - tm * 6) * .07 * (P.getX(i) + .45)); P.needsUpdate = true; this.cl.geometry.computeVertexNormals(); this.flag.position.y = s.in ? Math.min(1.5, s.in * 3) : Math.hypot(b.x - HOLES[s.n].c[0], b.y - HOLES[s.n].c[1]) < 9 ? .8 : 0;
    // inquadratura: l'intera buca, con una leggera rincorsa alla pallina
    const land = W > H, half = Math.tan(Math.PI / 12), hw = Math.max(...HOLES[s.n].p.map(p => Math.abs(p[0] - 50))) / 10 + .75, need = Math.max(26, hw / half / (W / H) + 3.6), mx = x * .05, mz = z * .13 + .35, tilt = land ? .7 : .86;
    c.position.set(mx + e * 9, Math.sin(tilt + (1 - tilt) * .25) * need * (1 - e * .45), mz + Math.cos(tilt) * need * (1 - e * .15)); c.lookAt(mx, 0, mz + (land ? 0 : -.1) - e * 3); R3.aim(sc, 0, 0, 0);
    const a = this.pull; this.arrow.visible = this.club.visible = !!a && !s.mov && !s.in; if (a && a.p > .02){ const n = 9, col = new THREE.Color().setHSL(.33 - a.p * .33, 1, .55); this.ar.forEach((m, i) => { const d = .35 + (i + 1) * a.p * .5; m.position.set(x + a.x * d, .16 + holeHeight(HOLES[s.n], b.x + a.x * d * 10, b.y + a.y * d * 10) / 10, z + a.y * d); m.material.color = col; }); this.club.position.set(x - a.x * (.3 + a.p * 1.3), hy, z - a.y * (.3 + a.p * 1.3)); this.club.rotation.y = -Math.atan2(a.y, a.x); }
    this.fx = this.fx.filter(p => (p.t -= dt) > 0); for (const p of this.fx){ p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } this.sp(this.fx);
    R3.draw($('p-cv').parentNode, sc, W, H);
    if (this.demo) return;
    g.font = '700 16px "Avenir Next",system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; const T = `${s.n + 1}. ${HOLES[s.n].n}`, tw = g.measureText(T).width; g.fillStyle = '#083641cc'; g.beginPath(); g.roundRect(10, 10, tw + 24, 34, 10); g.fill(); g.fillStyle = '#fff6ec'; g.fillText(T, 22, 28);
    if (a && !s.mov){ g.fillStyle = '#083641cc'; g.beginPath(); g.roundRect(W / 2 - 80, H - 30, 160, 16, 8); g.fill(); g.fillStyle = `hsl(${120 - a.p * 120} 90% 55%)`; g.beginPath(); g.roundRect(W / 2 - 78, H - 28, 156 * a.p, 12, 6); g.fill(); }
    else if (!s.st && !s.mov){ g.textAlign = 'center'; g.fillStyle = '#083641cc'; g.beginPath(); g.roundRect(W / 2 - 135, H - 44, 270, 32, 10); g.fill(); g.fillStyle = '#fff6ec'; g.font = '600 14px "Avenir Next",system-ui,sans-serif'; g.fillText('Trascina indietro e rilascia per colpire', W / 2, H - 27); }
  },
  init(){
    this.fx = []; const o = this.s = store.get('golf'); if (o?.in) this.s = o.n > 16 ? null : this.fresh(o.n + 1, o.card.length > o.n ? o.card : [...o.card, o.st]); const c = $('p-cv'); let p = null;
    const upd = e => { const dx = p[0] - e.clientX, dy = (p[1] - e.clientY) / .82, d = Math.hypot(dx, dy); this.pull = d < 6 ? null : { x: dx / d, y: dy / d, p: Math.min(1, (d - 6) / Math.min(230, c.clientHeight * .42)) }; };
    c.onpointerdown = e => { V.wake(); if (this.s.mov || this.s.in || $('dlg').open) return; this.fly = 0; p = [e.clientX, e.clientY]; try { c.setPointerCapture(e.pointerId); } catch {} };
    c.onpointermove = e => { if (p) upd(e); };
    c.onpointerup = () => { if (p && this.pull) this.shoot(this.pull.x, this.pull.y, this.pull.p); p = this.pull = null; }; c.onpointercancel = () => p = this.pull = null;
    $('golf-new').onclick = () => ask('Mini golf', `<p>Colpi finora: ${this.tot() + this.s.st}.${store.get('golf-minimo') ? ' Miglior giro: ' + store.get('golf-minimo') + '.' : ''}</p>` + this.table(), [['Ripeti questa buca', () => { this.s = this.fresh(this.s.n, this.s.card); this.save(); }], ['Nuovo giro da 18 buche', () => this.start()], ['Chiudi', null, 1]]);
  }
});
