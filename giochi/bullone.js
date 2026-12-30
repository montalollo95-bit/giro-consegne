/* ---------- Squadra Bullone: sparatutto a scorrimento 3D ---------- */
// gN terreno, _N vuoto, ^N / vN dislivello. Dal bordo dell'ultimo tratto: p dx,dy,n passerella; r dx,dy fante;
// k dx lanciarazzi; o dx,dy girocottero; t dx mitragliere; w dx,n rinforzi; c dx,tipo cassa (0 granate, 1 mitra,
// 2 ventaglio, 3 razzi, 4 cuore); j dx,dy prigioniero; T dx carro armato; F dx punto di ripresa.
const MISS = [
  { name: 'Dune di ferro', boss: 0, th: { kind: 'deserto', sky: ['#2f8edb', '#ffe2b0', '#e8b777'], light: '#ffe3b0', sunI: 3, top: '#e6b566', top2: '#b17a34', ttex: 'sand', soil: '#b57a42', soil2: '#6e4420', far: '#c98f5c', ruin: '#d2a46c', tree: 13, palm: true, leaf: '#4f9a45', tuft: '#a7a04a', rock: '#a98a66', disc: '#fff6d8' },
    map: 'g14 r9 r12 g12 p3,2.5,4 r4,2.5 r8 c2,1 j5,2.5 ^1 g10 w2,4 o5,4.5 _2 g12 F1 r5 r7 t9 c3,2 ^1 g8 k5 j7 v1 g12 p4,2.5,4 r5,2.5 r7,2.5 w1,4 T8 _2 g14 w2,5 k9 o6,4.5 o10,5 ^1 g10 t4 t7 j8 v1 g8 F2 c4,1 c6,0 g20' },
  { name: 'Fiume verde', boss: 1, th: { kind: 'colline', sky: ['#2a86b8', '#d5f3d0', '#7fb98a'], light: '#fff0c4', sunI: 2.7, top: '#5db84a', top2: '#2f7a2c', lip: true, soil: '#7d5230', soil2: '#46290f', far: '#3f8f55', tree: 4.5, palm: true, leaf: '#2f9a4b', tuft: '#3f9b3c', flower: '#ff8fb3', water: '#2b8f9c' },
    map: 'g12 r8 r10 o9,4.5 _3 g9 p2,2.5,3 r3,2.5 r7 j4,2.5 ^1 g10 w2,5 c3,2 _7 p2,0,3 o3,4.5 g10 F1 t6 k8 ^2 g8 r3 r5 j7 o4,5 v2 g14 w2,4 w8,4 c5,3 c7,4 _3 g8 k4 r6 _3 ^1 g10 T2 w3,5 o6,5 o8,4.5 t9 _3 v1 g12 k5 k9 j11 w4,3 g8 F2 c4,3 c6,0 c2,4 g20' },
  { name: 'La fonderia', boss: 2, th: { kind: 'fabbrica', sky: ['#141233', '#c2543a', '#40202c'], light: '#ffb98a', sunI: 2.4, amb: 1.1, top: '#7c8794', top2: '#39414d', ttex: 'metal', soil: '#59616e', soil2: '#2a2f38', stex: 'metal', far: '#4a4f68', rock: '#4a4038', lava: true },
    map: 'g12 w3,4 r9 t11 ^1 g8 k4 o6,4.5 c2,1 _3 g6 p1,2.5,4 r2,2.5 r4,2.5 j3,2.5 t5 _3 ^1 g10 w1,5 o3,5 o7,4.5 c5,4 v2 g10 F1 k4 k7 r9 c2,2 _8 p0.4,0,3.3 p4.3,0,3.3 o4,5 g10 T3 w4,6 t8 ^2 g10 k5 t7 o4,5 o8,5 j9 v2 g14 w2,5 w7,5 k11 _3 g10 t4 t7 k9 c2,4 ^1 g8 j3 w1,5 v1 g8 F2 c3,3 c5,0 c7,4 g20' }
];
function parseMission(str){
  const L = { g: [], pf: [], en: [], cr: [], pr: [], wv: [], cp: [], tk: [] }; let h = 2, x0 = 0;
  for (const k of str.split(' ')){
    const o = k[0], [a, b, c] = k.slice(1).split(',').map(Number), x = x0 + a + .5, y = h + (b || 0);
    if (o === 'g' || o === '_'){ x0 = L.g.length; for (let i = 0; i < a; i++) L.g.push(o === 'g' ? h : 0); }
    else if (o === '^') h += a; else if (o === 'v') h -= a; else if (o === 'p') L.pf.push([x0 + a, y, c]);
    else if ('rkot'.includes(o)) L.en.push({ k: o, x, y }); else if (o === 'w') L.wv.push([x, b]); else if (o === 'c') L.cr.push([x, h, b]);
    else if (o === 'j') L.pr.push([x, y]); else if (o === 'T') L.tk.push([x, h]); else if (o === 'F') L.cp.push([x, h]);
  }
  L.w = L.g.length; return L;
}
const EN = { r: { w: .35, h: 1.55, hp: 2, p: 100 }, k: { w: .38, h: 1.55, hp: 6, p: 300 }, o: { w: .7, h: 1.2, hp: 4, p: 250 }, t: { w: .6, h: 1.3, hp: 7, p: 300 } };
const WP = [{ n: 'Pistola', cd: .2, d: 1 }, { n: 'Mitra', cd: .075, d: 1, am: 200 }, { n: 'Ventaglio', cd: .3, d: 1.4, am: 45 }, { n: 'Razzi', cd: .42, d: 5, am: 30 }];
const BO = [{ n: 'Corazzato Mulo', w: 2, h: 2.5, hp: 110, a: ['aim', 'arc', 'wave'] }, { n: 'Elicottero Tafano', w: 1.8, h: 1.5, hp: 100, a: ['bomb', 'aim', 'bomb', 'rocket'] }, { n: 'Fortezza Maglio', w: 1.7, h: 4.6, hp: 190, a: ['rocket', 'wave', 'fan', 'arc'] }];

const makeBullone = () => arcade('bullone', 'b-cv', {
  k: { l: 0, r: 0, u: 0, d: 0, j: 0, f: 0, g: 0 },
  fresh(n = this.s ? this.s.n : store.get('bullone-ultimo') || 0){
    const L = this.map(n); this.fx = [];
    return { n, t: 0, go: false, end: false, pts: 0, life: 5, free: 0, x: 2.5, y: 2, vx: 0, vy: 0, on: true, face: 1, cr: false, ax: 1, ay: 0, inv: 0, hp: 3, cd: 0, gcd: 0, gun: 0, am: 0, gr: 10, tank: null, coy: 0, buf: 0, was: 0, kick: 0, slash: 0, cp: [2.5, 2],
      en: L.en.map(e => this.foe(e.k, e.x, e.y)), wv: L.wv.map(() => 0), que: [], sh: [], eb: [], gn: [], it: L.cr.map(([x, y, k]) => ({ x, y, k })), pr: L.pr.map(([x, y]) => ({ x, y, s: 0 })), tk: L.tk.map(([x, y]) => ({ x, y })), boss: null, won: 0, cam: 0 };
  },
  map(n){ if (this.Ln !== n){ this.Ln = n; this.L = parseMission(MISS[n].map); } return this.L; },
  foe: (k, x, y) => ({ k, x, y, y0: y, vx: 0, vy: 0, hp: EN[k].hp, d: -1, cd: 1 + Math.random(), t: Math.random() * 6, dead: 0, hit: 0, on: k !== 'o' }),
  W(){ return Math.min(15, this.vw || 10.5); },
  gh(x){ const L = this.L, i = Math.floor(x); return i < 0 || i >= L.w ? 99 : L.g[i] || -9; },
  floor(x, w){ let m = -9; for (let i = Math.floor(x - w); i <= Math.floor(x + w); i++) m = Math.max(m, this.gh(i)); return m; },
  // Movimento con terreno e passerelle attraversabili dal basso
  body(o, w, dt){
    const nx = o.x + o.vx * dt; if (this.floor(nx, w) > o.y + .06){ o.wall = true; o.vx = 0; } else { o.x = nx; o.wall = false; }
    o.vy = Math.max(-20, o.vy - 46 * dt); const y0 = o.y; o.y += o.vy * dt; o.on = false; const f = this.floor(o.x, w);
    if (o.vy <= 0){ if (o.y <= f){ o.y = f; o.vy = 0; o.on = true; } else if (!o.drop) for (const [x, y, n] of this.L.pf) if (o.x + w > x && o.x - w < x + n && y0 >= y - .02 && o.y <= y){ o.y = y; o.vy = 0; o.on = true; o.pl = true; } }
    if (o.on && o.y === f) o.pl = false;
  },
  boom(x, y, r = 1){ V.play('boom'); this.shake = Math.min(.5, (this.shake || 0) + r * .16); for (let i = 0; i < 16 * r; i++){ const a = Math.random() * 6.283, v = Math.random() * 7 * r; this.fx.push({ x, y, z: Math.random() - .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 3, vz: (Math.random() - .5) * 5, g: 14, t: .35 + Math.random() * .4, r: .06 + Math.random() * .16 * r, c: ['#fff3b0', '#ffb703', '#fb5607', '#6b6b6b', '#3a3a3a'][i % 5] }); } for (let i = 0; i < 7 * r; i++) this.fx.push({ x: x + (Math.random() - .5) * r, y: y + (Math.random() - .3) * r, z: 0, vx: 0, vy: 1.5, vz: 0, g: -1, t: .3 + Math.random() * .3, r: .3 * r + Math.random() * .25, c: i % 2 ? '#ffd166' : '#ff7b1c' }); this.flash = [x, y, 1]; },
  bits(x, y, c, n = 5){ for (let i = 0; i < n; i++) this.fx.push({ x, y, z: .2, vx: (Math.random() - .5) * 6, vy: Math.random() * 5, vz: Math.random() * 3, g: 16, t: .25 + Math.random() * .2, r: .04 + Math.random() * .04, c }); },
  hurt(){
    const s = this.s; if (s.inv > 0 || s.won) return;
    if (s.tank){ s.tank.hp--; s.inv = .5; V.play('stomp'); if (s.tank.hp <= 0){ this.boom(s.x, s.y + 1, 2); s.tank = null; s.vy = 12; s.inv = 2; } return; }
    s.hp--; s.inv = 1.4; V.play('hurt'); if (s.hp <= 0) this.die();
  },
  die(){
    const s = this.s; s.life--; s.tank = null; if (s.life <= 0) return this.over('Missione fallita', `<p>«${MISS[s.n].name}»: ${s.pts} punti. Record: ${this.record(s.pts)}.</p>`);
    [s.x, s.y] = s.boss ? [s.boss.x0 + 1.5, this.gh(s.boss.x0 + 1.5)] : s.cp; s.vx = s.vy = 0; s.hp = 3; s.inv = 2.6; s.gun = 0; s.am = 0; s.gr = Math.max(s.gr, 10); s.eb = [];
  },
  hit(e, d){ const s = this.s; e.hp -= d; e.hit = .1; if (e.hp <= 0 && !e.dead){ e.dead = .001; e.vx = (e.x > s.x ? 1 : -1) * 4; e.vy = 9; s.pts += EN[e.k].p; if (e.k === 'o' || e.k === 't') this.boom(e.x, e.y + .6, 1); else V.play('stomp'); } },
  blast(x, y, r, d){ const s = this.s; this.boom(x, y, r > 1.8 ? 1.7 : 1.2); for (const e of s.en) if (!e.dead && Math.abs(e.x - x) < r + EN[e.k].w && Math.abs(e.y + .7 - y) < r + .7) this.hit(e, d); const b = s.boss; if (b && b.hp > 0 && Math.abs(b.x - x) < r * .6 + BO[MISS[s.n].boss].w && y > b.y - r && y < b.y + BO[MISS[s.n].boss].h + r) this.hitBoss(d); },
  hitBoss(d){ const s = this.s, b = s.boss; b.hp -= d; b.hit = .08; if (b.hp <= 0 && !s.won){ s.won = .001; s.pts += 5000; s.eb = []; s.inv = 9; } },
  shot(x, y, vx, vy, k = 'o', t = 5){ this.s.eb.push({ x, y, vx, vy, k, t }); },
  step(dt){ this.s.go = true; const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n && !this.s.end; i++) this.tick(dt / n); this.hud?.(); },
  tick(dt){
    const s = this.s, L = this.L, k = this.k, vw = this.W(), B = BO[MISS[s.n].boss], R = Math.random; s.t += dt; s.inv = Math.max(0, s.inv - dt); s.cd -= dt; s.gcd -= dt; s.kick = Math.max(0, s.kick - dt); s.slash = Math.max(0, s.slash - dt);
    // protagonista
    const tk = s.tank, w = tk ? 1.05 : .3, dir = k.r - k.l; s.cr = !!k.d && s.on && !tk; if (dir) s.face = dir;
    const want = s.won > 0 ? 0 : s.cr ? dir * 1.6 : dir * (tk ? 4.6 : 5.4), ac = (s.on ? 60 : 36) * dt; s.vx += Math.max(-ac, Math.min(ac, want - s.vx));
    s.buf = k.j && !s.was ? .13 : s.buf - dt; s.coy = s.on ? .1 : s.coy - dt; if (s.buf > 0 && s.coy > 0){ if (k.d && s.pl && !tk){ s.drop = .22; } else { s.vy = tk ? 15.5 : 17.2; V.play('jump'); } s.buf = s.coy = 0; } if (!k.j && s.vy > 8 && !tk) s.vy = 8; s.was = k.j; s.drop = s.drop > 0 ? s.drop - dt : 0;
    this.body(s, w, dt); const lo = s.boss ? s.boss.x0 : 0, hi = s.boss ? s.boss.x1 : L.w; if (s.x < lo + w){ s.x = lo + w; s.vx = 0; } if (s.x > hi - w){ s.x = hi - w; s.vx = 0; }
    if (s.y < -2) { if (tk) this.boom(s.x, 0, 1.5); s.inv = 0; this.die(); if (s.end) return; }
    // mira a otto direzioni
    let ax = s.face, ay = 0; if (k.u){ ay = 1; ax = dir ? dir : 0; } else if (k.d && !s.on){ ay = -1; ax = dir; } const m = Math.hypot(ax, ay); s.ax = ax / m; s.ay = ay / m;
    const cy = tk ? 1.75 : s.cr ? .62 : 1.13, mx = s.x + s.ax * (tk ? 1.5 : .9), my = s.y + cy + s.ay * (tk ? 1.1 : .85);
    if (k.f && s.cd <= 0 && !s.won){
      const near = !tk && s.en.find(e => !e.dead && e.k !== 'o' && Math.abs(e.x - s.x) < 1.15 && (e.x - s.x) * s.face > -.2 && Math.abs(e.y - s.y) < 1);
      if (near){ s.slash = .2; s.cd = .28; this.hit(near, 4); s.pts += 50; this.bits(near.x, near.y + 1, '#ffffff', 6); }
      else { const W = tk ? WP[1] : WP[s.gun], v = 17, P = (a, z = 0) => { const c = Math.cos(a), q = Math.sin(a); s.sh.push({ x: mx, y: my, vx: (s.ax * c - s.ay * q) * (z ? 13 : v), vy: (s.ax * q + s.ay * c) * (z ? 13 : v), d: W.d, z, t: s.gun === 2 && !tk ? .42 : .9 }); };
        if (!tk && s.gun === 2) for (const a of [-.24, -.12, 0, .12, .24]) P(a); else P((R() - .5) * (W === WP[1] ? .07 : 0), !tk && s.gun === 3 ? 1 : 0); s.cd = W.cd; s.kick = .06; V.play('shot'); if (!tk && s.gun && --s.am <= 0) s.gun = 0; }
    }
    if (k.g && s.gcd <= 0 && !s.won){ if (tk){ s.gcd = .8; s.sh.push({ x: mx, y: my, vx: s.ax * 15, vy: s.ay * 15, d: 8, z: 2, t: 1.3 }); V.play('boom'); s.kick = .12; } else if (s.gr > 0){ s.gr--; s.gcd = .45; s.gn.push({ x: s.x, y: s.y + 1.4, vx: s.face * 6.5 + s.vx * .4, vy: 9, t: 2 }); V.play('jump'); } }
    // colpi del protagonista
    const bh = s.boss && s.boss.hp > 0;
    s.sh = s.sh.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; let h = b.t <= 0 && b.z ? 1 : 0; if (b.y < this.gh(b.x)){ h = 1; if (!b.z) this.bits(b.x, b.y, '#ffd9a0', 2); }
      for (const e of s.en) if (!h && !e.dead && e.x < this.cx + vw + 1 && Math.abs(b.x - e.x) < EN[e.k].w + .15 && b.y > e.y - .1 && b.y < e.y + EN[e.k].h + .1){ h = 1; if (!b.z){ this.hit(e, b.d); this.bits(b.x, b.y, '#ffd166', 3); } }
      if (!h) for (const r of s.eb) if (r.k === 'm' && Math.hypot(r.x - b.x, r.y - b.y) < .5){ r.t = 0; h = 1; this.boom(r.x, r.y, .7); }
      if (!h && bh && Math.abs(b.x - s.boss.x) < B.w && b.y > s.boss.y && b.y < s.boss.y + B.h){ h = 1; if (!b.z){ this.hitBoss(b.d); this.bits(b.x, b.y, '#ffd166', 2); } }
      if (h && b.z) this.blast(b.x, b.y, b.z > 1 ? 2 : 1.3, b.d); return !h && b.t > 0 && Math.abs(b.x - s.x) < 18; });
    s.gn = s.gn.filter(b => { b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; const h = b.t <= 0 || b.y < this.gh(b.x) || s.en.some(e => !e.dead && Math.abs(e.x - b.x) < .6 && b.y > e.y && b.y < e.y + 1.6) || (bh && Math.abs(b.x - s.boss.x) < B.w && b.y > s.boss.y && b.y < s.boss.y + B.h); if (h) this.blast(b.x, Math.max(b.y, .3), 1.9, 7); return !h; });
    // colpi nemici
    const hw = tk ? 1 : .24, hh = tk ? 1.9 : s.cr ? .78 : 1.45, inMe = (x, y, r = 0) => Math.abs(x - s.x) < hw + r && y > s.y - r && y < s.y + hh + r;
    s.eb = s.eb.filter(b => {
      b.t -= dt; if (b.k === 'a' || b.k === 'b') b.vy -= 13 * dt; if (b.k === 'm'){ const a = Math.atan2(s.y + .8 - b.y, s.x - b.x), c = Math.atan2(b.vy, b.vx); let d = Math.atan2(Math.sin(a - c), Math.cos(a - c)); const q = c + Math.max(-1.7 * dt, Math.min(1.7 * dt, d)); b.vx = Math.cos(q) * 5; b.vy = Math.sin(q) * 5; if (R() < .12) this.fx.push({ x: b.x, y: b.y, z: 0, vx: 0, vy: .5, vz: 0, g: 0, t: .4, r: .13, c: '#cfcfcf' }); }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.t <= 0) return false; if (b.k === 'w'){ const g = this.gh(b.x); if (g < 0 || g > b.y + .8) return false; if (Math.abs(b.x - s.x) < hw + .3 && s.y < b.y + .55) this.hurt(); return true; }
      if (inMe(b.x, b.y, .08)){ if (b.k !== 'o') this.boom(b.x, b.y, .8); this.hurt(); return false; } if (b.y < this.gh(b.x)){ if (b.k !== 'o'){ this.boom(b.x, b.y, .9); if (Math.abs(b.x - s.x) < 1 + hw && Math.abs(b.y - s.y) < 1.2) this.hurt(); } return false; } return b.y > -3; });
    if (s.end) return;
    // rinforzi: di corsa dai lati o con il paracadute
    L.wv.forEach(([x, n], i) => { if (!s.wv[i] && s.x > x){ s.wv[i] = 1; for (let j = 0; j < n; j++) s.que.push({ t: .3 + j * .8, a: j % 3 }); } });
    s.que = s.que.filter(q => { if ((q.t -= dt) > 0) return true; const e = this.foe('r', 0, 0), p = q.a === 2; e.x = p ? this.cx + vw * (.35 + R() * .5) : this.cx + vw + .8; const g = this.gh(e.x); if (g < 0 || g > 50) return s.boss ? false : (q.t = .3, true); e.y = p ? s.y + 9 : g; e.para = p; e.on = !p; s.en.push(e); return false; });
    for (const e of s.en){
      e.hit = Math.max(0, e.hit - dt); if (e.dead){ e.dead += dt; e.vy -= 26 * dt; e.x += e.vx * dt; e.y = Math.max(e.y + e.vy * dt, e.dead > .3 ? Math.max(-4, this.gh(e.x)) : -4); continue; }
      const dx = s.x - e.x, ad = Math.abs(dx); if (e.x > this.cx + vw + 1.2 || ad > 19) continue; e.t += dt; e.cd -= dt; const seen = e.x > this.cx - .3 && e.x < this.cx + vw - .2; if (e.k !== 'o') e.d = dx > 0 ? 1 : -1; const aim = (y, v, sp = 0) => { const a = Math.atan2(s.y + (s.cr ? .5 : .9) - y, dx) + sp; return [Math.cos(a) * v, Math.sin(a) * v]; };
      if (e.k === 'r'){
        if (e.para){ e.y -= 2.6 * dt; e.vx = 0; const g = this.gh(e.x); if (e.y <= g){ e.y = g; e.para = false; } if (e.y < -2) e.dead = 9; }
        else { const keep = 4 + (e.t * 7 % 1) * .5 + (Math.floor(e.y0 * 7 + e.hp) % 3); let v = ad > keep + .6 ? 2.7 : 0; if (e.wind > 0) v = 0; const nx = e.x + e.d * .6, g = this.floor(nx, .1); if (e.pl || g < e.y - 2.2) { const on = L.pf.some(([x, y, n]) => Math.abs(y - e.y) < .1 && nx > x && nx < x + n); if (!on && g < e.y - .1) v = 0; } e.vx = v * e.d; if (e.wall && e.on){ e.vy = 15; } this.body(e, .28, dt); e.run = Math.abs(e.vx) > .3; if (e.y < -3) e.dead = 9; }
        if (e.wind > 0){ e.wind -= dt; if (e.wind <= 0){ if (e.nade){ this.shot(e.x, e.y + 1.5, dx * .75, 6.4, 'a'); } else this.shot(e.x + e.d * .8, e.y + 1.13, e.d * 5.4, 0); e.cd = 1.7 + R() * 1.6; } }
        else if (e.cd <= 0 && seen && !e.para && ad < 9){ e.wind = .45; e.nade = R() < .22 || Math.abs(s.y - e.y) > 1.6; }
      } else if (e.k === 'k'){ if (e.wind > 0){ e.wind -= dt; if (e.wind <= 0){ if (e.hi = !e.hi) this.shot(e.x, e.y + 1.7, dx * .62, 8, 'a'); else this.shot(e.x + e.d, e.y + 1.3, e.d * 5, .3, 'm', 4); V.play('spring'); e.cd = 2.3 + R(); } } else if (e.cd <= 0 && seen) e.wind = .6; this.body(e, .28, dt); }
      else if (e.k === 'o'){ e.x += (s.x + Math.sin(e.t * .9) * 3.6 - e.x) * .8 * dt; e.y = e.y0 + Math.sin(e.t * 2) * .35; e.d = dx > 0 ? 1 : -1; if (e.cd <= 0 && seen){ if (ad < 1.6){ this.shot(e.x, e.y, 0, 0, 'b'); e.cd = 1.7; } else { this.shot(e.x + e.d * .5, e.y + .3, ...aim(e.y + .3, 4.6)); e.cd = 2.2; } } }
      else if (e.cd <= 0 && seen){ e.n = (e.n || 0) + 1; e.aa = Math.atan2(s.y + .9 - e.y - 1.1, dx); this.shot(e.x + e.d * .9, e.y + 1.1, ...aim(e.y + 1.1, 5.4)); V.play('tap'); e.cd = e.n % 3 ? .2 : 2; }
      if (tk && e.k !== 'o' && ad < 1.2 && Math.abs(s.y - e.y) < 1.3) this.hit(e, 9);
    }
    s.en = s.en.filter(e => e.dead < 1.3 && e.x > this.cx - 9);
    // casse, prigionieri, carro, bandiere
    s.it = s.it.filter(i => { if (Math.abs(i.x - s.x) > .75 + w || Math.abs(i.y - s.y) > 1.3) return true; V.play('pow'); s.pts += 100; if (i.k === 0) s.gr += 10; else if (i.k === 4){ s.hp = 3; if (tk) tk.hp = 8; } else { s.gun = i.k; s.am = WP[i.k].am; } this.say(['Granate +10', 'Mitra', 'Ventaglio', 'Razzi', 'Salute'][i.k], i.x, i.y); return false; });
    for (const p of s.pr){ if (!p.s && Math.abs(p.x - s.x) < .9 + w && Math.abs(p.y - s.y) < 1.2){ p.s = .001; s.free++; s.pts += 1000; V.play('win'); this.say('Libero!', p.x, p.y); s.it.push({ x: p.x + 1.2, y: p.y, k: [0, 1, 4, 3, 2][s.free % 5] }); } if (p.s){ p.s += dt; if (p.s > .8) p.x -= 3.4 * dt; } }
    s.tk = s.tk.filter(t => { if (tk || Math.abs(t.x - s.x) > 1 || Math.abs(t.y - s.y) > 1) return true; s.tank = { hp: 8 }; s.inv = 1; V.play('pow'); this.say('Carro armato!', t.x, t.y); return false; });
    for (const c of L.cp) if (s.x > c[0] && c[0] > s.cp[0]) s.cp = [...c];
    // scontro finale
    if (!s.boss && s.x > L.w - Math.max(vw, 11) * .72){ const x1 = L.w, x0 = L.w - Math.max(10.5, vw), b = s.boss = { x0, x1, x: L.w + 3, y: this.gh(L.w - 3) + (MISS[s.n].boss === 1 ? 5.4 : 0), hp: B.hp, t: 0, cd: 3, i: 0, hit: 0 }; s.en = []; s.que = []; V.play('hurt'); }
    const b = s.boss; if (b){
      b.hit = Math.max(0, b.hit - dt); b.t += dt;
      if (s.won){ s.won += dt; if (R() < dt * 9) this.boom(b.x + (R() - .5) * B.w * 2, b.y + R() * B.h, 1.3); b.y -= MISS[s.n].boss === 1 && b.y > this.gh(b.x) ? 2 * dt : 0; if (s.won > 2.6){ this.boom(b.x, b.y + 1.5, 3); this.finish(); } return; }
      const fly = MISS[s.n].boss === 1, home = fly ? (b.x0 + b.x1) / 2 + Math.sin(b.t * .7) * (b.x1 - b.x0) * .36 : L.w - B.w - .5 + Math.sin(b.t * .8) * .35; b.x += (home - b.x) * Math.min(1, 1.6 * dt); if (fly) b.y = this.gh(L.w - 3) + 5.2 + Math.sin(b.t * 1.9) * .5;
      if (Math.abs(b.x - s.x) < B.w + hw && s.y + hh > b.y && s.y < b.y + B.h){ this.hurt(); s.vx = -7; }
      b.cd -= dt; const rage = b.hp < B.hp * .4; if (b.cd <= 0){
        const a = B.a[b.i % B.a.length], fx = b.x - (fly ? 0 : B.w), fy = b.y + (fly ? .2 : B.h * .62), an = Math.atan2(s.y + .8 - fy, s.x - fx), n = b.n = (b.n || 0) + 1, more = a === 'arc' ? 3 : a === 'bomb' ? 4 : a === 'aim' ? 5 : a === 'rocket' ? 2 : a === 'fan' ? 2 : rage ? 2 : 1;
        if (a === 'aim') this.shot(fx, fy, Math.cos(an) * 6, Math.sin(an) * 6); else if (a === 'fan') for (let i = -2; i <= 2; i++) this.shot(fx, fy, Math.cos(an + i * .2) * 5, Math.sin(an + i * .2) * 5); else if (a === 'arc') this.shot(fx, fy + .8, (s.x - fx) * .55 + (n - 2) * 1.2, 7.5, 'a'); else if (a === 'bomb') this.shot(b.x, b.y, 0, 0, 'b'); else if (a === 'rocket') this.shot(fx, fy + .8, fly ? 0 : -3, fly ? -4 : 3.5, 'm', 4.5); else this.shot(fx, this.gh(fx), -6, 0, 'w', 3);
        V.play(a === 'aim' ? 'shot' : 'spring'); if (n >= more){ b.n = 0; b.i++; b.cd = rage ? 1 : 1.7; } else b.cd = a === 'aim' ? .16 : a === 'bomb' ? .5 : a === 'wave' ? .8 : .55;
      }
    }
  },
  finish(){
    const s = this.s, m = store.get('bullone-stelle') || {}, tot = s.pr.length, more = s.n < 2; m[s.n] = Math.max(m[s.n] || 0, s.free); store.set('bullone-stelle', m); store.set('bullone-ultimo', more ? s.n + 1 : s.n); V.play('win');
    s.end = true; this.save(); const r = this.record(s.pts); setTimeout(() => { if (view !== 'bullone' || this.s !== s) return; const go = n => () => { this.s = this.fresh(n); this.pause = true; this.save(); }; ask(more ? 'Missione compiuta' : 'Campagna vinta', `<p>${s.pts} punti, prigionieri liberati ${s.free} su ${tot}. Record: ${r}.</p>`, [more ? ['Missione successiva', go(s.n + 1), 1] : ['Dalla prima missione', go(0), 1], ['Rigioca questa', go(s.n)]]); }, 700);
  },
  say(t, x, y){ (this.tx ||= []).push({ t, x, y: y + 2, a: 1.2 }); },
  info(){ const s = this.s; return `missione ${s.n + 1}, punti ${s.pts}`; },

  /* ---- grafica ---- */
  soldier(big){ return R3.man(big ? { c: '#6d5a3c', d: '#4a3d28', helm: '#5a4a30', vest: '#3f3524', pack: '#4d4028', gun: 'tube' } : { c: '#7f8c4a', d: '#5b6634', helm: '#59672f', vest: '#454f27', pack: '#6b5a35', gun: 'rifle' }); },
  tankModel(c, c2){ const g = R3.group(), A = R3.add.bind(R3), M = (x, o) => R3.mat(x, o), a = M(c, { tex: 'metal', b: '#1f2a1a', m: .35, r: .55 }), d = M('#23262b', { r: .8 }); for (const z of [-.72, .72]){ A(g, R3.box(2.5, .62, .42, .3), d, 0, .36, z); for (let i = 0; i < 5; i++) A(g, R3.cyl(.2, .2, .46, 16), M('#7b838d', { m: .7, r: .4 }), -.88 + i * .44, .32, z, { rx: Math.PI / 2 }); for (let i = 0; i < 9; i++) A(g, R3.box(.12, .06, .46, .01), M('#3a3f46'), -1 + i * .25, .68, z); } A(g, R3.box(2.2, .55, 1.3, .14), a, 0, .85); A(g, R3.box(.5, .3, .9, .1), a, 1, .72, 0, { rz: -.5 }); const t = g.tur = R3.group(g, -.05, 1.15); A(t, R3.box(1.25, .6, 1.05, .2), a, 0, .28); A(t, R3.cyl(.26, .3, .14, 20), M(c2), -.15, .64); const b = g.bar = R3.group(t, .35, .35); A(b, R3.cyl(.11, .13, 1.35, 16), M('#4a5138', { m: .5, r: .4 }), .7, 0, 0, { rz: Math.PI / 2 }); A(b, R3.cyl(.17, .17, .26, 16), d, 1.35, 0, 0, { rz: Math.PI / 2 }); A(g, R3.sph(.09), M('#ffe08a', { e: '#ffd166', ei: 1.4 }), 1.12, .95, .5); return g; },
  bossModel(n){
    const g = R3.group(), A = R3.add.bind(R3), M = (x, o) => R3.mat(x, o), a = M(['#8a6f45', '#55663a', '#6b7280'][n], { tex: 'metal', b: '#22201a', m: .45, r: .5 }), d = M('#24272d', { r: .7, m: .3 }), red = M('#b3261e', { r: .45, m: .2 }), lamp = M('#ff4d2e', { e: '#ff3b1f', ei: 2 });
    if (n === 0){ for (const z of [-1, 1]){ A(g, R3.box(4, .95, .6, .45), d, 0, .5, z); for (let i = 0; i < 6; i++) A(g, R3.cyl(.32, .32, .64, 18), M('#8b929c', { m: .7, r: .4 }), -1.5 + i * .6, .45, z, { rx: Math.PI / 2 }); } A(g, R3.box(3.6, .9, 1.9, .2), a, 0, 1.25); A(g, R3.box(1, .7, 1.7, .15), a, -1.6, 1, 0, { rz: .5 }); const t = R3.group(g, .3, 1.9); A(t, R3.box(2.1, 1, 1.6, .28), a, 0, .25); g.bar = R3.group(t, -.8, .3); A(g.bar, R3.cyl(.17, .2, 2, 18), d, -1, 0, 0, { rz: Math.PI / 2 }); A(g.bar, R3.cyl(.27, .27, .4, 18), red, -1.9, 0, 0, { rz: Math.PI / 2 }); A(t, R3.cyl(.36, .4, .2, 20), red, .3, .85); A(g, R3.sph(.16), lamp, -1.95, 1.35, .7); for (const z of [-.5, 0, .5]) A(t, R3.cyl(.1, .1, .8, 12), d, .7, 1, z, { rz: .6 }); }
    if (n === 1){ A(g, R3.sph(1, 26), a, -.4, .8, 0, { s: [1.35, .82, .8] }); A(g, R3.sph(.75, 22), M('#7fd0ee', { r: .06, m: .5 }), -1.15, .95, 0, { s: [.95, .72, .85] }); A(g, R3.cyl(.16, .4, 2.6, 14), a, 1.7, 1, 0, { rz: -Math.PI / 2 - .06 }); A(g, R3.box(.5, 1, .1, .04), red, 2.9, 1.5); A(g, R3.box(1.3, .12, 2.3, .05), a, 0, .6); for (const z of [-1, 1]){ A(g, R3.cyl(.2, .2, 1, 14), d, -.1, .42, z, { rz: Math.PI / 2 }); A(g, R3.cyl(.05, .05, 2.2, 8), d, -.2, -.05, z * .55, { rz: Math.PI / 2 }); } A(g, R3.cyl(.09, .09, .5, 10), d, -.3, 1.8); g.rot = R3.group(g, -.3, 2.05); for (const r of [0, Math.PI / 2]) A(g.rot, R3.box(5.4, .05, .22, .02), d, 0, 0, 0, { ry: r }); g.tail = R3.group(g, 2.95, 1.5, .15); A(g.tail, R3.box(1.1, .12, .04, .015), d); A(g, R3.sph(.13), lamp, -1.5, .25); }
    if (n === 2){ for (const z of [-.8, .8]){ A(g, R3.box(1.7, .5, .9, .15), d, 0, .25, z); A(g, R3.box(.8, 1.3, .7, .15), a, .15, 1, z); } A(g, R3.box(2.7, 1.9, 2.3, .3), a, 0, 2.5); A(g, R3.box(.15, 1.1, 1.5, .05), red, -1.4, 2.6); for (let i = 0; i < 3; i++) A(g, R3.box(.1, .12, 1.2, .03), d, -1.48, 2.25 + i * .33); A(g, R3.box(1.3, .9, 1.2, .25), a, -.2, 3.85); A(g, R3.box(.12, .22, .9, .05), lamp, -.88, 3.95); g.arms = [-1, 1].map(k => { const m = R3.group(g, -.1, 3.1, k * 1.45); A(m, R3.sph(.45), red); A(m, R3.box(.5, 1.5, .5, .15), a, 0, -.8); A(m, R3.cyl(.42, .36, .9, 18), d, -.35, -1.5, 0, { rz: Math.PI / 2 }); return m; }); for (const z of [-.6, .6]) A(g, R3.cyl(.2, .24, 1.3, 14), d, .9, 4, z, { rz: -.25 }); }
    return g;
  },
  build(){
    const s = this.s, L = this.map(s.n), T = MISS[s.n].th; R3.free(this.sc); const sc = this.sc = R3.stage(L, T), A = R3.add.bind(R3), M = (c, o) => R3.mat(c, o);
    for (const [x, y, n] of L.pf){ A(sc, R3.slab(n, .22, 2.2, .5), M('#a9713d', { tex: 'wood', b: '#4d2b10' }), x + n / 2, y - .11, -.2); for (const e of [.15, n - .15]) for (const z of [-1.1, .7]) A(sc, R3.cyl(.07, .07, y + 3, 8), M('#6b4526'), x + e, (y - 3) / 2 - .1, z); if (y > 3.5) for (let i = 0; i < 2; i++) A(sc, R3.box(.1, .1, 2, .02), M('#6b4526'), x + .3 + i * (n - .6), y - .3, -.2); }
    for (const [x, y] of L.cp){ A(sc, R3.cyl(.05, .05, 2.6, 8), M('#ddd', { m: .6, r: .3 }), x, y + 1.3, -1.6); A(sc, R3.box(1.1, .65, .04, .02), M('#1f8a70'), x + .58, y + 2.2, -1.6); }
    // sacchi di sabbia e barili sparsi
    let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let x = 6; x < L.w - 14; x += 6 + R() * 7){ const g = this.gh(x); if (g < 0 || this.gh(x + 1) !== g) continue; if (R() < .5) for (const [a, b] of [[0, 0], [.55, 0], [.28, .26]]) A(sc, R3.cap(.16, .3), M('#bfa476', { r: 1 }), x + a, g + .15 + b, -1.7, { rz: Math.PI / 2 }); else { A(sc, R3.cyl(.32, .32, .85, 18), M(R() < .5 ? '#b3402a' : '#3d6b8a', { m: .4, r: .5 }), x, g + .43, -1.8); A(sc, R3.cyl(.335, .335, .06, 18), M('#ddd', { m: .5 }), x, g + .6, -1.8); } }
    this.hero = R3.man({ c: '#d8d2c0', d: '#4a5a6b', vest: '#c4502e', pack: '#5a4630', band: '#d62828', hair: '#e8b84a', gun: 'rifle' }); sc.add(this.hero); this.tank = this.tankModel('#5f7f4a', '#c4502e'); sc.add(this.tank);
    this.pr = R3.pool(sc, () => this.soldier()); this.pk = R3.pool(sc, () => this.soldier(true));
    this.po = R3.pool(sc, () => { const g = R3.group(), p = this.soldier(); p.scale.setScalar(.75); p.position.y = -.1; g.add(p); g.p = p; A(g, R3.cap(.3, .8), M('#8a5a2b', { m: .3, r: .5 }), 0, .1, 0, { rz: Math.PI / 2 }); A(g, R3.cyl(.05, .05, 1.1, 8), M('#333'), -.2, 1.3); g.rot = R3.group(g, -.2, 1.85); A(g.rot, R3.box(2.6, .04, .16, .015), M('#2a2d33')); A(g, R3.cyl(.05, .1, 1, 8), M('#8a5a2b'), -1, .15, 0, { rz: Math.PI / 2 }); A(g, R3.box(.3, .45, .05, .02), M('#b3261e'), -1.45, .35); return g; });
    this.pt = R3.pool(sc, () => { const g = R3.group(), p = this.soldier(); p.position.y = -.05; g.add(p); g.p = p; for (let i = 0; i < 9; i++) A(g, R3.cap(.17, .36), M('#c2a878', { r: 1 }), -.65 + (i % 3) * .55 + (i > 5 ? .1 : 0), .17 + (i / 3 | 0) * .27, .62, { rz: Math.PI / 2 }); return g; });
    this.pp = R3.pool(sc, () => { const g = R3.group(); A(g, R3.geo('para', () => new THREE.SphereGeometry(1.1, 16, 8, 0, 7, 0, 1.3)), M('#e9e2cf', { two: true }), 0, 2.4); for (const x of [-.8, .8]) A(g, R3.cyl(.012, .012, 1.8, 4), M('#555'), x * .5, 2, 0, { rz: x * .5 }); return g; });
    const glow = (c, i = 2.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) });
    this.ps = R3.pool(sc, () => A(R3.group(), R3.cap(.05, .4), glow('#ffd76a'), 0, 0, 0, { cast: false })); this.pz = R3.pool(sc, () => { const g = R3.group(); A(g, R3.cyl(.09, .09, .45, 10), M('#c9ced6', { m: .6 }), 0, 0, 0, { rz: Math.PI / 2 }); A(g, R3.sph(.13, 10), glow('#ff8a2a'), -.3); return g; });
    this.pe = R3.pool(sc, () => A(R3.group(), R3.sph(.13, 12), glow('#ff5fa2', 2), 0, 0, 0, { cast: false })); this.pb = R3.pool(sc, () => A(R3.group(), R3.sph(.18, 14), M('#22252b', { m: .6, r: .3 }))); this.pw = R3.pool(sc, () => A(R3.group(), R3.geo('onda', () => new THREE.ConeGeometry(.35, 1, 7)), glow('#ff9a3c', 1.6), 0, 0, 0, { cast: false }));
    this.pg = R3.pool(sc, () => { const g = R3.group(); A(g, R3.sph(.13, 12), M('#3f5230', { m: .3, r: .5 })); A(g, R3.box(.06, .12, .06, .01), M('#aaa', { m: .8 }), 0, .15); return g; });
    this.pc = R3.pool(sc, () => { const g = R3.group(); A(g, R3.box(.85, .7, .8, .06), M('#8a6a3a', { tex: 'wood', b: '#3f260d' }), 0, .35); for (const y of [.1, .6]) A(g, R3.box(.9, .1, .85, .03), M('#4d5a3a', { m: .3 }), 0, y); g.l = [0, 1, 2, 3, 4].map(k => { const q = R3.group(g, 0, .36, .43), c = M(['#7ddb6a', '#ffd166', '#4cc9f0', '#ff7b3a', '#ff4d5e'][k], { e: ['#3fa832', '#c98a00', '#1c8fc0', '#d14a10', '#c01024'][k], ei: .9 }); if (k === 0) A(q, R3.sph(.17), c); if (k === 1) for (const x of [-.17, 0, .17]) A(q, R3.cap(.045, .24), c, x); if (k === 2) for (const a of [-.6, 0, .6]) A(q, R3.cap(.035, .32), c, a * .22, 0, 0, { rz: -a }); if (k === 3){ A(q, R3.cyl(.09, .09, .3, 10), c); A(q, R3.cyl(0, .12, .16, 10), c, 0, .22); } if (k === 4){ A(q, R3.box(.12, .4, .06, .02), c); A(q, R3.box(.4, .12, .06, .02), c); } return q; }); return g; });
    this.pj = R3.pool(sc, () => { const m = R3.man({ c: '#efe9da', d: '#8a7a5c', beard: '#8a5a30', hair: '#8a5a30' }); m.rope = R3.group(m); for (const y of [.85, 1, 1.12]) A(m.rope, new THREE.TorusGeometry(.33, .03, 6, 18), M('#c9a15a'), 0, y, 0, { rx: Math.PI / 2 }); return m; });
    this.pT = R3.pool(sc, () => this.tankModel('#5f7f4a', '#c4502e')); this.bm = this.bossModel(MISS[s.n].boss); sc.add(this.bm); this.sp = R3.sparks(sc, 420); this.lt = new THREE.PointLight('#ffb14a', 0, 14, 1.6); sc.add(this.lt); this.built = s.n;
  },
  paint(g, W, H){
    if (!R3.ok) return wait3d(g, W, H); this.map(this.s.n); if (this.built !== this.s.n) this.build();
    const s = this.s, land = W > H && H < 480; this.zm = (this.zm || 10) + ((s.boss ? 12 : 10) - (this.zm || 10)) * .04; const vh = Math.max(8.4, Math.min(17, this.zm * H / W)), dt = this.pause ? 0 : 1 / 60; this.vw = vh * W / H; const vw = this.vw;
    // telecamera
    const lim = s.boss ? s.boss.x0 : 0, tx = Math.max(lim, Math.min(this.L.w - vw, s.x - vw * (s.face > 0 ? .32 : .5))); if (this.cx === undefined || Math.abs(this.cx - tx) > 14) this.cx = tx; this.cx += (tx - this.cx) * .07; const ty = Math.max(0, s.y - 2) * .75; this.cyy = (this.cyy ?? ty) + (ty - (this.cyy ?? ty)) * .06;
    this.shake = Math.max(0, (this.shake || 0) - 1 / 60); const q = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : this.shake; R3.follow(this.sc, W, H, this.cx + vw / 2 + (Math.random() - .5) * q, this.cyy + vh / 2 - (vh > 11 ? (vh - 9) * .42 : 0) - (land ? 1.6 : 0) + (Math.random() - .5) * q, vh, .13);
    const t = s.t, ang = (x, y) => Math.atan2(y, Math.abs(x) < .01 ? 0 : Math.abs(x)), blink = s.inv > 0 && !s.won && Math.floor(s.inv * 14) % 2;
    this.hero.visible = !s.tank && !blink; this.hero.position.set(s.x, s.y, 0); R3.pose(this.hero, { t, run: s.on && Math.abs(s.vx) > .6, air: !s.on, cr: s.cr, aim: s.slash > 0 ? 1.1 - (.2 - s.slash) * 11 : ang(s.ax, s.ay) + (s.kick > 0 ? .07 : 0), face: s.face });
    this.tank.visible = !!s.tank && !blink; if (s.tank){ this.tank.position.set(s.x, s.y, 0); this.tank.rotation.y = s.face > 0 ? -.22 : Math.PI + .22; this.tank.bar.rotation.z = ang(s.ax, s.ay); this.tank.tur.position.y = 1.15 + Math.sin(t * 24) * .012; }
    const E = k => s.en.filter(e => e.k === k), put = (m, e, z = 0) => { m.position.set(e.x, e.y, z); m.rotation.z = e.dead ? Math.min(1.5, e.dead * 4) * (e.vx > 0 ? -1 : 1) : 0; const c = e.hit > 0 ? 1.12 : 1; m.scale.setScalar(c); };
    this.pr.sync(E('r'), (m, e) => { put(m, e); R3.pose(m, { t: e.t, run: e.run, air: e.para || e.dead, aim: e.dead ? 2 : e.wind > 0 ? (e.nade ? 2.2 : 0) : -.5, face: e.d }); }); this.pk.sync(E('k'), (m, e) => { put(m, e); R3.pose(m, { t: e.t, aim: e.wind > 0 ? (e.hi ? .1 : .8) : -.2, face: e.d, air: e.dead }); m.scale.multiplyScalar(1.1); });
    this.po.sync(E('o'), (m, e) => { put(m, e); m.rotation.y = e.d > 0 ? -.3 : Math.PI + .3; m.rot.rotation.y = t * 30; R3.pose(m.p, { t: e.t, aim: -.2, face: 1, air: true }); }); this.pt.sync(E('t'), (m, e) => { put(m, e); R3.pose(m.p, { t: e.t, aim: Math.max(-.4, Math.min(1.4, Math.atan2(s.y - e.y, Math.abs(s.x - e.x)))), face: e.d }); });
    this.pp.sync(s.en.filter(e => e.para && !e.dead), (m, e) => m.position.set(e.x, e.y + .4, 0));
    const dirz = (m, b) => { m.position.set(b.x, b.y, 0); m.rotation.z = Math.atan2(b.vy, b.vx); }; this.ps.sync(s.sh.filter(b => !b.z), (m, b) => { m.position.set(b.x, b.y, 0); m.rotation.z = Math.atan2(b.vy, b.vx) - Math.PI / 2; }); this.pz.sync([...s.sh.filter(b => b.z), ...s.eb.filter(b => b.k === 'm')], (m, b) => { dirz(m, b); m.scale.setScalar(b.z > 1 ? 1.5 : 1.15); });
    this.pe.sync(s.eb.filter(b => b.k === 'o'), (m, b) => { m.position.set(b.x, b.y, 0); m.scale.setScalar(1 + Math.sin(t * 22) * .15); }); this.pb.sync(s.eb.filter(b => b.k === 'a' || b.k === 'b'), (m, b) => m.position.set(b.x, b.y, 0)); this.pw.sync(s.eb.filter(b => b.k === 'w'), (m, b) => { m.position.set(b.x, b.y + .45, 0); m.scale.y = .9 + Math.sin(t * 30) * .2; }); this.pg.sync(s.gn, (m, b) => { m.position.set(b.x, b.y, 0); m.rotation.z = b.t * 12; });
    this.pc.sync(s.it, (m, i) => { m.position.set(i.x, i.y, 0); m.rotation.y = -.25; m.l.forEach((o, k) => o.visible = k === i.k); }); this.pj.sync(s.pr.filter(p => p.x > this.cx - 3), (m, p) => { m.position.set(p.x, p.y, 0); m.rope.visible = !p.s; R3.pose(m, { t, run: p.s > .8, face: p.s > .8 ? -1 : 1, aim: p.s && p.s < .8 ? 2.6 : p.s ? undefined : -1.3, cr: false }); }); this.pT.sync(s.tk, (m, p) => { m.position.set(p.x, p.y, 0); m.rotation.y = -.22; });
    const b = s.boss, bm = this.bm; bm.visible = !!b && !(s.won > 2.6); if (bm.visible){ bm.position.set(b.x + (b.hit > 0 ? (Math.random() - .5) * .1 : 0), b.y, 0); bm.rotation.y = .22; if (bm.rot){ bm.rot.rotation.y = t * 26; bm.tail.rotation.z = t * 30; bm.rotation.z = Math.cos(b.t * .7) * -.12; bm.rotation.y = s.x > b.x ? Math.PI - .25 : .25; } if (bm.bar) bm.bar.rotation.z = Math.max(-.7, Math.min(.2, -Math.atan2(s.y + 1 - b.y - 2, b.x - s.x))); bm.arms?.forEach((a, i) => a.rotation.z = -.5 + Math.sin(b.t * 1.6 + i * 3) * .3); }
    this.fx = this.fx.filter(p => (p.t -= dt) > 0); for (const p of this.fx){ p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } this.sp(this.fx.map(p => ({ ...p, r: p.r * Math.min(1, p.t * 4) })));
    if (this.flash){ this.flash[2] -= .07; if (this.flash[2] <= 0) this.flash = null; } const mz = s.kick > 0; this.lt.intensity = this.flash ? this.flash[2] * 130 : mz ? 26 : 0; if (this.flash) this.lt.position.set(this.flash[0], this.flash[1] + 1, 2.5); else this.lt.position.set(s.x + s.ax * 1.3, s.y + 1.2 + s.ay, 1);
    if (this.sc.water) this.sc.water.position.y = .55 + Math.sin(t * 1.3) * .05;
    R3.draw($('b-cv').parentNode, this.sc, W, H); if (this.demo) return;
    // indicatori
    const F = (z, w = 700) => `${w} ${z}px "Avenir Next",system-ui,sans-serif`, tx2 = (a, x, y, c = '#fff', al = 'left', f = F(14)) => { g.font = f; g.textAlign = al; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.strokeStyle = '#0a1a20'; g.lineJoin = 'round'; g.strokeText(a, x, y); g.fillStyle = c; g.fillText(a, x, y); };
    const n = s.tank ? 8 : 3, v = s.tank ? s.tank.hp : s.hp; for (let i = 0; i < n; i++){ g.fillStyle = '#0a1a20'; g.beginPath(); g.roundRect(10 + i * (s.tank ? 15 : 26), 10, s.tank ? 13 : 24, 14, 4); g.fill(); g.fillStyle = i < v ? (s.tank ? '#8fd14f' : '#ff4d5e') : '#5b6670'; g.beginPath(); g.roundRect(12 + i * (s.tank ? 15 : 26), 12, s.tank ? 9 : 20, 10, 3); g.fill(); }
    tx2(`vite ${s.life}`, 10, 38); tx2(s.tank ? 'Carro armato' : WP[s.gun].n + (s.gun ? ' ' + s.am : ''), W - 10, 18, '#ffd166', 'right'); tx2(s.tank ? 'cannone' : `granate ${s.gr}`, W - 10, 38, '#fff', 'right'); tx2(`liberati ${s.free}/${s.pr.length}`, 10, 58);
    if (b && !s.won){ const w = Math.min(280, W - 40), x = (W - w) / 2; tx2(BO[MISS[s.n].boss].n, W / 2, 76, '#fff', 'center', F(15)); g.fillStyle = '#0a1a20'; g.beginPath(); g.roundRect(x, 88, w, 14, 7); g.fill(); g.fillStyle = '#ff5a3c'; g.beginPath(); g.roundRect(x + 2, 90, Math.max(1, (w - 4) * Math.max(0, b.hp) / BO[MISS[s.n].boss].hp), 10, 5); g.fill(); }
    this.tx = (this.tx || []).filter(o => (o.a -= 1 / 60) > 0); for (const o of this.tx){ const p = new THREE.Vector3(o.x, o.y + (1.2 - o.a), 0).project(R3.cam); tx2(o.t, (p.x + 1) / 2 * W, (1 - p.y) / 2 * H, '#ffe08a', 'center', F(17, 800)); }
    if (s.t < 2.5 && !this.pause) tx2(`Missione ${s.n + 1}: ${MISS[s.n].name}`, W / 2, H * .32, '#fff', 'center', F(20, 800)); if (s.won) tx2('Bersaglio distrutto!', W / 2, H * .3, '#ffd166', 'center', F(22, 800));
  },
  ask(){ const m = store.get('bullone-stelle') || {}, go = n => () => { this.s = this.fresh(n); this.pause = true; this.save(); }; ask('Scegli la missione', '<p>Ogni missione completata apre la successiva.</p>', [...MISS.map((x, i) => [`${i + 1}. ${x.name}${m[i] !== undefined ? ` (liberati ${m[i]} su ${parseMission(x.map).pr.length})` : ''}`, go(i), i === this.s.n]), ['Chiudi']]); [...$('dlg').querySelectorAll('button')].forEach((b, i) => b.disabled = i > 0 && i < 3 && m[i - 1] === undefined); },
  init(){
    this.cx = 0; this.fx = []; this.s = store.get('bullone'); if (this.s) this.map(this.s.n);
    const c = $('b-cv'), st = $('b-stick'), nub = st.firstChild, k = this.k; c.onpointerdown = () => { if (!$('dlg').open) this.wake(); };
    let id = null; const mv = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const d = Math.hypot(x, y); if (d > 1){ x /= d; y /= d; } nub.style.transform = `translate(${x * 62}%,${y * 62}%)`; k.l = x < -.32 ? 1 : 0; k.r = x > .32 ? 1 : 0; k.u = y < -.42 ? 1 : 0; k.d = y > .5 ? 1 : 0; };
    const off = e => { if (e.pointerId === id){ id = null; k.l = k.r = k.u = k.d = 0; nub.style.transform = ''; } };
    st.onpointerdown = e => { this.wake(); id = e.pointerId; try { st.setPointerCapture(id); } catch {} mv(e); }; st.onpointermove = e => { if (e.pointerId === id) mv(e); }; st.onpointerup = st.onpointercancel = off;
    for (const [i, a] of [['b-jump', 'j'], ['b-fire', 'f'], ['b-gren', 'g']]){ const b = $(i); b.onpointerdown = e => { this.wake(); try { b.setPointerCapture(e.pointerId); } catch {} k[a] = 1; b.classList.add('on'); }; b.onpointerup = b.onpointercancel = () => { k[a] = 0; b.classList.remove('on'); }; }
    const K = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', ' ': 'j', x: 'f', c: 'g' }, key = v => e => { const a = K[e.key]; if (view !== 'bullone' || !a || $('dlg').open) return; e.preventDefault(); if (v) this.wake(); k[a] = v; }; addEventListener('keydown', key(1)); addEventListener('keyup', key(0)); addEventListener('blur', () => { for (const a in k) k[a] = 0; });
    $('b-ctl').addEventListener('touchstart', e => e.preventDefault(), { passive: false }); $('bullone-new').onclick = () => this.ask();
  }
});
