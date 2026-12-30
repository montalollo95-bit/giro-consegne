// Motore grafico 3D comune a Mini golf, Squadra Bullone e Capitan Elica.
// three.min.js (licenza MIT) si carica solo quando si apre un gioco 3D.
const R3 = {
  ok: false, fail: false, r: null, cache: new Map(),
  load(){
    if (this.p) return this.p;
    return this.p = new Promise(res => {
      const s = document.createElement('script'); s.src = 'three.min.js';
      s.onload = () => { try { this.setup(); this.ok = true; } catch (e){ this.fail = true; } res(); };
      s.onerror = () => { this.fail = true; this.p = null; res(); };
      document.head.append(s);
    });
  },
  setup(){
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.className = 'gl';
    this.pm = new THREE.PMREMGenerator(r);
    this.cam = new THREE.PerspectiveCamera(30, 1, 1, 600);
  },
  // Disegna la scena nella tela 3D, che si sposta dentro il gioco aperto.
  draw(host, scene, W, H){
    const r = this.r, e = r.domElement, now = performance.now(), ms = now - (this.last || now); this.last = now;
    // se il telefono fatica riduce la risoluzione, non la fluidità
    if (ms > 0 && ms < 200){ this.avg = (this.avg || 16) * .97 + ms * .03; this.cnt = (this.cnt || 0) + 1; if (this.cnt > 90 && this.avg > 24 && (this.k || 1) > .55){ this.k = (this.k || 1) - .15; this.cnt = 0; this.avg = 16; } }
    const q = Math.min(devicePixelRatio || 1, 2) * (this.k || 1);
    if (e.parentNode !== host) host.prepend(e);
    if (this.W !== W || this.H !== H || this.q !== q){ this.W = W; this.H = H; this.q = q; r.setPixelRatio(q); r.setSize(W, H, false); }
    this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); r.toneMapping = scene.flat ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; r.render(scene, this.cam);
  },
  memo(k, f){ if (!this.cache.has(k)){ const v = f(); v.keep = true; this.cache.set(k, v); } return this.cache.get(k); },
  // Trame disegnate a codice: nessuna immagine da scaricare.
  tex(kind, a, b){
    return this.memo('t' + kind + a + b, () => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
      let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, dot = (n, r, al) => { for (let i = 0; i < n; i++){ g.globalAlpha = R() * al; g.fillStyle = R() < .5 ? b : '#fff'; g.beginPath(); g.arc(R() * 256, R() * 256, R() * r + .4, 0, 7); g.fill(); } g.globalAlpha = 1; };
      if (kind === 'grass'){ for (let i = 0; i < 5200; i++){ const x = R() * 256, y = R() * 256; g.strokeStyle = R() < .6 ? b : '#ffffff'; g.globalAlpha = R() * (g.strokeStyle === '#ffffff' ? .16 : .4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 3 - 1.5, y - 2 - R() * 5); g.stroke(); } }
      else if (kind === 'turf'){ g.fillStyle = b; g.globalAlpha = .3; g.fillRect(0, 0, 256, 64); g.fillRect(0, 128, 256, 64); for (let i = 0; i < 6000; i++){ const x = R() * 256, y = R() * 256; g.fillStyle = R() < .5 ? b : '#fff'; g.globalAlpha = R() * .16; g.fillRect(x, y, 1.4, 3); } }
      else if (kind === 'soil'){ dot(1500, 2, .28); for (let i = 0; i < 34; i++){ const x = R() * 256, y = R() * 256, w = 6 + R() * 15; for (const dx of [0, -256]){ g.globalAlpha = .55; g.fillStyle = b; g.beginPath(); g.ellipse(x + dx, y + 2, w, w * .6, R(), 0, 7); g.fill(); g.globalAlpha = .28; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + dx - 1, y - 1, w * .8, w * .42, 0, 0, 7); g.fill(); } } }
      else if (kind === 'brick'){ dot(1600, 1.5, .22); g.fillStyle = b; for (let y = 0; y < 4; y++){ g.fillRect(0, y * 64, 256, 7); for (let x = 0; x < 2; x++) g.fillRect((x * 128 + (y % 2) * 64) % 256, y * 64, 7, 64); } }
      else if (kind === 'metal'){ dot(900, 1.2, .15); g.strokeStyle = b; g.lineWidth = 5; g.strokeRect(3, 3, 250, 250); g.globalAlpha = .7; g.fillStyle = b; for (const x of [22, 128, 234]) for (const y of [22, 234]){ g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.globalAlpha = .25; for (let i = 0; i < 26; i++) g.fillRect(R() * 230, R() * 230, 6 + R() * 26, 1.5); }
      else if (kind === 'wood'){ for (let i = 0; i < 150; i++){ g.globalAlpha = R() * .3; g.strokeStyle = b; g.lineWidth = 1 + R() * 2; const y = R() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + R() * 14 - 7, 170, y + R() * 14 - 7, 256, y); g.stroke(); } }
      else dot(2600, 1.6, .25);
      g.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    });
  },
  mat(c, o = {}){ return this.memo('m' + c + JSON.stringify(o), () => new THREE.MeshStandardMaterial({ color: o.tex ? '#fff' : c, map: o.tex ? this.tex(o.tex, c, o.b || '#000') : null, roughness: o.r ?? .75, metalness: o.m ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 1, envMapIntensity: o.m ? .9 : .28, transparent: o.a !== undefined, opacity: o.a ?? 1, flatShading: !!o.flat, side: o.two ? THREE.DoubleSide : THREE.FrontSide })); },
  geo(k, f){ return this.memo('g' + k, f); },
  sph(r, n = 20){ return this.geo('s' + r + n, () => new THREE.SphereGeometry(r, n, Math.ceil(n * .7))); },
  cyl(a, b, h, n = 20){ return this.geo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n)); },
  cap(r, l){ return this.geo(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 6, 14)); },
  // scatola con spigoli arrotondati
  box(w, h, d, r = .06){
    return this.geo(`b${w},${h},${d},${r}`, () => {
      r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
      s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 1 }); g.translate(0, 0, -(d - 2 * r) / 2); return g;
    });
  },
  // scatola con trama a misura costante
  slab(w, h, d, k = .25){
    const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < u.count; i++){ const a = Math.abs(n.getX(i)) > .5 ? [d, h] : Math.abs(n.getY(i)) > .5 ? [w, d] : [w, h]; u.setXY(i, u.getX(i) * a[0] * k, u.getY(i) * a[1] * k); }
    return g;
  },
  // ambiente di luci riflesse per cromature e smalti
  room(){ return this.memo('stanza', () => { const e = new THREE.Scene(); e.background = new THREE.Color('#2a2350'); for (const [x, y, z, w, h, d, c, k] of [[0, 9, -6, 7, .3, 2.5, '#fff', 7], [0, 9, 6, 7, .3, 2.5, '#ffe2c0', 6], [-9, 4, 0, .3, 5, 5, '#ff5aa8', 3], [9, 4, 0, .3, 5, 5, '#3ac8ff', 3.4], [0, 3, 10, 9, 2, .3, '#ffd9a0', 2]]){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); e.add(m); } return this.pm.fromScene(e, .02).texture; }); },
  add(p, geo, mat, x = 0, y = 0, z = 0, o = {}){
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; p.add(m); return m;
  },
  group(p, x = 0, y = 0, z = 0){ const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; },
  world(o){
    const s = new THREE.Scene(), c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, o.sky[0]); q.addColorStop(.4, o.sky[0]); q.addColorStop(.53, o.sky[1]); q.addColorStop(1, o.sky[2] || o.sky[1]); g.fillStyle = q; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); s.dome = dome;
    const es = new THREE.Scene(); es.add(dome); const rt = this.pm.fromScene(es, 0, 1, 500); s.environment = rt.texture; s.env = rt; s.add(dome);
    if (o.fog) s.fog = new THREE.Fog(o.sky[1], o.fog[0], o.fog[1]);
    const h = new THREE.HemisphereLight(o.sky[0], o.ground || '#6b5a45', (o.amb ?? .9) * .75); s.add(h);
    const l = s.sun = new THREE.DirectionalLight(o.sun || '#fff3d6', o.sunI ?? 2.6); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const k = o.shadow || 16; Object.assign(l.shadow.camera, { left: -k, right: k, top: k, bottom: -k, near: 1, far: 160 }); l.shadow.bias = -.0005; l.shadow.normalBias = o.nb ?? .03; s.add(l, l.target); s.dir = o.dir || [-9, 18, 14];
    return s;
  },
  aim(s, x, y, z){ s.sun.target.position.set(x, y, z); s.sun.position.set(x + s.dir[0], y + s.dir[1], z + s.dir[2]); s.dome.position.set(x, y, z); },
  free(s){ if (!s) return; s.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); s.env?.dispose(); s.sun?.shadow.map?.dispose(); },
  // gruppo di oggetti riutilizzati, allineato a una lista
  pool(p, make){ const a = []; return { a, sync(l, f){ while (a.length < l.length){ const m = make(); p.add(m); a.push(m); } a.forEach((m, i) => { m.visible = i < l.length; if (m.visible) f(m, l[i], i); }); } }; },
  // scintille e detriti: {x, y, z, c, t, r}
  sparks(p, n = 260){
    const m = new THREE.InstancedMesh(this.geo('spark', () => new THREE.IcosahedronGeometry(1, 0)), new THREE.MeshBasicMaterial({ toneMapped: false }), n), o = new THREE.Object3D(), c = new THREE.Color(); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, c); p.add(m);
    return l => { m.count = Math.min(n, l.length); for (let i = 0; i < m.count; i++){ const q = l[l.length - m.count + i]; o.position.set(q.x, q.y, q.z || 0); o.rotation.set(q.t * 9, q.t * 7, 0); o.scale.setScalar(Math.max(.001, q.r)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.c)); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; };
  },
  scatter(p, geo, mat, l){ if (!l.length) return; const m = new THREE.InstancedMesh(geo, mat, l.length), o = new THREE.Object3D(); l.forEach(([x, y, z, s = 1, ry = 0, sy = s], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; p.add(m); return m; },

  /* Persona snodata, rivolta verso +x. o: colori e accessori */
  man(o){
    const A = this.add.bind(this), M = (c, r = .8) => this.mat(c, { r }), g = this.group(), b = this.group(g), cloth = M(o.c), dark = M(o.d), skin = M(o.skin || '#f0bd94', .6), leather = M('#4a2d1a', .5);
    g.b = b; g.legs = [-1, 1].map(k => { const l = this.group(g, 0, .66, k * .13); A(l, this.cap(.105, .3), dark, 0, -.24); A(l, this.box(.3, .16, .2, .06), leather, .05, -.58); return l; });
    A(b, this.box(.4, .54, .5, .13), cloth, 0, .96); A(b, this.box(.43, .1, .52, .04), leather, 0, .7); A(b, this.box(.09, .1, .16, .02), this.mat('#d8b24a', { m: .8, r: .3 }), .2, .7);
    if (o.vest){ A(b, this.box(.44, .34, .42, .08), M(o.vest), 0, 1.02); for (const z of [-.12, .12]) A(b, this.box(.1, .14, .13, .03), M(o.vest), .22, .9, z); }
    if (o.pack) A(b, this.box(.24, .42, .4, .09), M(o.pack), -.3, 1.02);
    const h = g.head = this.group(b, .02, 1.42), s = o.big || 1; h.scale.setScalar(s); h.position.y = 1.24 + .18 * s;
    A(h, this.sph(.2), skin, 0, 0, 0, { s: [1, 1.08, .95] }); A(h, this.sph(.045, 10), skin, .2, -.02); for (const k of [-1, 1]){ A(h, this.sph(.038, 10), M('#fff', .2), .165, .045, k * .08); A(h, this.sph(.023, 8), M('#14100d', .2), .195, .045, k * .08); A(h, this.sph(.045, 8), skin, -.01, -.01, k * .19); }
    if (o.hair) A(h, this.sph(.215), M(o.hair), -.035, .045, 0, { s: [1, 1, 1] });
    if (o.band){ A(h, this.cyl(.222, .222, .07), M(o.band), -.02, .1); for (const k of [0, 1]){ const t = A(h, this.box(.3, .06, .02, .008), M(o.band), -.35, .06 - k * .07, k * .05, { rz: .3 + k * .3 }); (g.tails ||= []).push(t); } }
    if (o.helm){ A(h, this.geo('helm', () => new THREE.SphereGeometry(.262, 24, 12, 0, 7, 0, 1.65)), this.mat(o.helm, { r: .45, m: .15 }), -.01, .055); A(h, this.cyl(.285, .3, .035, 24), this.mat(o.helm, { r: .45, m: .15 }), -.005, .045); }
    if (o.gog) for (const k of [-1, 1]){ A(h, this.cyl(.075, .075, .07), this.mat('#c9ced6', { m: .8, r: .3 }), .19, .15, k * .085, { rz: Math.PI / 2 }); A(h, this.sph(.06, 14), this.mat('#46c8f0', { r: .08, m: .3 }), .215, .15, k * .085, { s: [.5, 1, 1] }); }
    if (o.beard) A(h, this.sph(.16), M(o.beard), .06, -.11, 0, { s: [1, .95, 1] });
    if (o.scarf){ A(b, this.cyl(.19, .23, .13), M(o.scarf), 0, 1.25); g.scarf = [0, 1, 2].map(i => A(b, this.box(.26, .15 - i * .02, .04, .015), M(o.scarf), -.3 - i * .2, 1.23, -.05)); }
    // braccia e arma ruotano insieme attorno alla spalla
    const a = g.arm = this.group(b, 0, 1.13); for (const k of [-1, 1]){ A(a, this.cap(.075, .22), cloth, .15, -.05, k * .24, { rz: Math.PI / 2 - .25, ry: k * .25 }); A(a, this.cap(.06, .14), skin, .37, -.06, k * .13, { rz: Math.PI / 2, ry: k * .6 }); A(a, this.sph(.07, 10), skin, .46, -.05, k * .06); }
    if (o.gun){ const w = this.mat('#2b3038', { m: .7, r: .35 }), t = g.gun = this.group(a, .42, .03); if (o.gun === 'tube'){ A(t, this.cyl(.09, .09, 1.1), M('#55603a', .5), .1, .06, 0, { rz: Math.PI / 2 }); A(t, this.cyl(.13, .09, .16), w, .7, .06, 0, { rz: -Math.PI / 2 }); } else { A(t, this.box(.5, .12, .08, .02), w, .05); A(t, this.cyl(.028, .028, .4, 10), w, .45, .02, 0, { rz: Math.PI / 2 }); A(t, this.box(.08, .2, .06, .02), w, .08, -.14, 0, { rz: .25 }); A(t, this.box(.26, .09, .06, .02), this.mat('#7a4a26', { tex: 'wood', b: '#3a1f0d' }), -.28, -.02); } }
    return g;
  },
  pose(m, p){
    const w = p.run ? Math.sin(p.t * 13) : 0; m.legs[0].rotation.z = p.air ? .9 : w * .85; m.legs[1].rotation.z = p.air ? -.5 : -w * .85;
    const c = p.cr ? .42 : 0; m.b.position.y = -c + (p.run ? Math.abs(Math.cos(p.t * 13)) * .05 : Math.sin(p.t * 2.5) * .012); m.b.rotation.z = p.run ? -.1 : 0; m.legs.forEach((l, i) => { l.position.y = .66 - c * .8; l.scale.y = p.cr ? .5 : 1; });
    m.arm.rotation.z = p.aim ?? (p.air ? 1.9 : p.run ? w * .6 - .7 : -1.1); m.rotation.y = p.face > 0 ? -.42 : Math.PI + .42;
    m.tails?.forEach((t, i) => t.rotation.z = .25 + i * .3 + Math.sin(p.t * 9 + i) * .18); m.scarf?.forEach((t, i) => { t.position.y = 1.23 + Math.sin(p.t * 9 - i * 1.1) * .04 * (i + 1) + (p.air ? .07 * i : -.03 * i); });
  },

  /* Terreno e sfondo dei giochi a scorrimento: h = altezze per colonna */
  stage(L, T){
    const s = this.world({ sky: T.sky, sun: T.light, sunI: T.sunI, amb: T.amb, ground: T.soil, fog: T.fog || [48, 230], shadow: 15 }), soil = this.mat(T.soil, { tex: T.stex || 'soil', b: T.soil2, r: .95 }), top = this.mat(T.top, { tex: T.ttex || 'grass', b: T.top2, r: .9 });
    let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, tuft = [], rock = [], flower = [];
    for (let x = 0; x < L.w;){ const h = L.g[x]; let e = x; while (e < L.w && L.g[e] === h) e++; if (h > 0){ const w = e - x, cx = x + w / 2;
        this.add(s, this.slab(w - .02, h + 9.8, 6.6), soil, cx, (h - .2 - 9.8) / 2 , -1.4); this.add(s, this.slab(w + .1, .34, 6.9), top, cx, h - .17, -1.4);
        if (T.lip) for (let i = 0; i < w * 2; i++) this.add(s, this.sph(.27, 10), top, x + .25 + i * .5, h - .32, 1.9, { s: [1, .7 + R() * .6, .55], cast: false });
        for (let i = 0; i < w * 3; i++) tuft.push([x + R() * w, h, R() < .55 ? -1 - R() * 3.5 : 1 + R() * .9, .6 + R() * .7, R() * 6]);
        for (let i = 0; i < w * .35; i++) rock.push([x + .5 + R() * (w - 1), h + .05, -2 - R() * 2.5, .15 + R() * .3, R() * 6]); for (let i = 0; i < w * .5; i++) flower.push([x + R() * w, h + .2, R() < .6 ? -1.2 - R() * 2.6 : 1.5, .09, 0]); }
      x = e; }
    if (T.tuft) this.scatter(s, this.geo('tuft', () => { const g = new THREE.ConeGeometry(.07, .42, 4); g.translate(0, .2, 0); return g; }), this.mat(T.tuft), tuft);
    this.scatter(s, this.geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), this.mat(T.rock || '#8b8478', { flat: true, r: .95 }), rock); if (T.flower) this.scatter(s, this.sph(1, 8), this.mat(T.flower), flower);
    // tre piani di sfondo
    const far = (z, c, n, f) => { const m = this.mat(c, { r: 1, flat: true }); for (let i = 0; i < n; i++) f(m, -20 + (i + R() * .6) * (L.w + 60) / n, z - R() * 6, R); };
    if (T.kind === 'colline' || T.kind === 'nuvole'){ const cl = this.mat('#ffffff', { r: 1, e: '#8aa0b8', ei: .25 }); for (let i = 0; i < L.w / 5; i++){ const g = this.group(s, -15 + i * 6 + R() * 4, (T.kind === 'nuvole' ? -3 : 9) + R() * 9, -14 - R() * 22); for (const [a, b, r] of [[0, 0, 1.2], [1.3, .35, 1.6], [2.8, 0, 1.25], [1.2, -.2, 1.3]]) this.add(g, this.sph(r, 14), cl, a, b, 0, { s: [1, .75, .8], cast: false }); } }
    if (T.kind === 'colline'){ far(-17, T.far, L.w / 7, (m, x, z, r) => this.add(s, this.sph(1, 28), m, x, -3, z, { s: [6 + r() * 5, 5 + r() * 7, 6], cast: false })); }
    if (['deserto', 'vulcano', 'notte'].includes(T.kind)) far(-20, T.far, L.w / 5, (m, x, z, r) => { const h = 7 + r() * 9; this.add(s, this.geo('mont', () => new THREE.ConeGeometry(1, 1, 7, 3)), m, x, h / 2 - 3, z, { s: [h * .75, h, h * .6], ry: r() * 6, cast: false }); });
    if (T.kind === 'grotta') far(-9, T.far, L.w / 2, (m, x, z, r) => { const h = 2 + r() * 6; this.add(s, this.geo('mont', () => new THREE.ConeGeometry(1, 1, 7, 3)), m, x, r() < .5 ? 15 - h / 2 : h / 2 - .5, z, { s: [h * .25, h, h * .25], rz: 0, rx: x % 2 > 1 ? 0 : Math.PI, cast: false }); });
    if (T.tree) far(-6.5, '#6b4526', L.w / T.tree, (m, x, z, r) => { const g = this.group(s, x, (L.g[Math.max(0, Math.min(L.w - 1, Math.floor(x)))] || 2) - .3, z + 1.5), k = .8 + r() * .6; g.scale.setScalar(k);
      if (T.palm){ for (let i = 0; i < 6; i++) this.add(g, this.cyl(.17 - i * .012, .2 - i * .012, .8, 9), m, i * i * .035, .4 + i * .75, 0, { rz: -i * .07 }); for (let i = 0; i < 8; i++){ const l = this.group(g, .95, 4.6); l.rotation.y = i * .785; this.add(l, this.geo('leaf', () => { const q = new THREE.ConeGeometry(.3, 2.3, 4); q.scale(1, 1, .16); q.rotateZ(-Math.PI / 2 - .35); q.translate(1, -.25, 0); return q; }), this.mat(T.leaf, { flat: true })); } }
      else { this.add(g, this.cyl(.16, .26, 2, 9), m, 0, 1); for (const [a, b, c, d] of [[0, 2.7, 0, 1.1], [.7, 2.3, .3, .8], [-.7, 2.4, -.1, .85], [.1, 3.5, 0, .8]]) this.add(g, this.geo('fogl', () => new THREE.IcosahedronGeometry(1, 1)), this.mat(T.leaf, { flat: true }), a, b, c, { s: d }); } });
    if (T.ruin) far(-8, T.ruin, L.w / 9, (m, x, z, r) => { const h = 3 + r() * 5, w = 2.5 + r() * 2.5; const wall = this.mat(T.ruin, { tex: 'brick', b: T.soil2, r: .95 }); this.add(s, this.slab(w, h, 2, .5), wall, x, h / 2 + 1, z); for (let i = 0; i < 3; i++) this.add(s, this.slab(w * .33, 1 + r() * 1.4, 2, .5), wall, x - w / 3 + i * w / 3, h + 1.2, z); for (let i = 0; i < 2; i++) this.add(s, this.box(.7, 1.1, .1, .02), this.mat('#1c1a1e'), x - w / 4 + i * w / 2, h * .65 + 1, z + 1.02); });
    if (T.kind === 'fabbrica') far(-10, T.far, L.w / 6, (m, x, z, r) => { const w = this.mat(T.far, { tex: 'metal', b: '#1c2030', m: .4, r: .6 }), h = 5 + r() * 6; this.add(s, this.slab(4, h, 3, .5), w, x, h / 2, z); this.add(s, this.cyl(.5, .65, h + 4, 14), w, x + 3.2, h / 2 + 2, z); for (let i = 0; i < 6; i++) this.add(s, this.box(.6, .4, .06, .02), this.mat('#ffb347', { e: '#ff9a2e', ei: 1.6 }), x - 1.3 + i % 3 * 1.3, h * .5 + (i / 3 | 0) * 1.2, z + 1.54, { cast: false }); });
    if (T.lava){ const m = new THREE.Mesh(new THREE.PlaneGeometry(L.w + 60, 30), this.mat('#ff5a1e', { tex: 'soil', b: '#ffd23f', e: '#ff4a10', ei: 1.1 })); m.material.map.repeat.set(1, 1); m.rotation.x = -Math.PI / 2; m.position.set(L.w / 2, .1, -6); s.add(m); }
    if (T.water){ s.water = this.add(s, new THREE.PlaneGeometry(L.w + 60, 30), this.mat(T.water, { r: .08, m: .35, a: .9 }), L.w / 2, .55, -4, { rx: -Math.PI / 2, cast: false }); }
    if (T.disc) this.add(s, this.sph(1, 32), new THREE.MeshBasicMaterial({ color: T.disc, fog: false, toneMapped: false }), 0, 0, 0, { s: 9, cast: false }).onBeforeRender = function(){}; s.disc = T.disc ? s.children[s.children.length - 1] : null;
    return s;
  },
  follow(s, W, H, x, y, vh, lift = .16){ const d = vh / 2 / Math.tan(Math.PI / 12), c = this.cam; c.fov = 30; c.position.set(x, y + d * lift, d); c.lookAt(x, y, 0); this.aim(s, x, y, 0); if (s.disc) s.disc.position.set(x + vh * W / H * 2, y + 34, -190); }
};
