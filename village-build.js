// Geometry for 汐尾村. Dimensions are meters; walls, pillars and furniture that a person
// would bump into carry collision, while paint, paving and small props do not.
window.buildVillage = function buildVillage(api) {
  'use strict';
  // While `mute` is set, shapes are skipped but their random draws still happen, so taking an old prop
  // away leaves every later one where it was.
  // lift lowers whatever is drawn onto sloping sand; onSand(x, z, draw) sets it from the ground at (x, z).
  let mute = false, lift = 0;
  const up = (a, i) => { if (lift) { a = a.slice(); a[i] += lift; } return a; };
  const box = (...a) => mute || api.box(...up(a, 1)), cone = (...a) => mute || api.cone(...up(a, 1));
  const ellipsoid = (...a) => mute || api.ellipsoid(...up(a, 1));
  const mesh = (v, ...a) => mute || api.mesh(lift ? Array.from(v, (y, i) => i % 3 === 1 ? y + lift : y) : v, ...a);
  // Ground inside a room stays clear of plants: the rooms registered so far, and the internship's two buildings
  // (village-intern-world.js), which are built last. Plants there still draw their random numbers, so nothing else
  // in the village moves.
  const indoors = (x, z) => { const I = window.villageIntern;
    return (!!I && [I.INST, I.HOSP].some(r => x > r.x0 - .3 && x < r.x1 + .3 && z > r.z0 - .3 && z < r.z1 + .3)) ||
      (api.rooms?.() || []).some(r => x > r.minX - .15 && x < r.maxX + .15 && z > r.minZ - .15 && z < r.maxZ + .15); };
  const onSand = (x, z, draw) => { const was = lift; lift = was || window.villageGround?.(x, z) || 0; try { draw(); } finally { lift = was; } };
  const L = window.villageLayout, BL = L.buildings, TAU = Math.PI * 2;
  // Light sources that come on after dusk: [x, y, z, strength]. The renderer lights the nearest twelve.
  const lamps = window.villageLamps = [];
  // Things that smoke or steam: [x, y, z, kind]. 1 incense, 2 steam, 3 furnace smoke.
  window.villageSmoke = [[2, 1.7, -10.6, 1], [2, 1.35, -25.7, 1], [13.2, 3.4, -13.6, 3], [-2.55, 1.22, 11.2, 2], [29, 1.8, -29.8, 2], [20.25, .9, -61.75, 2]];
  let seed = 917031;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pick = list => list[Math.floor(rnd() * list.length)];
  // House fronts in the colors of the village concept art: cream, ochre, salmon, mint, powder blue, apricot.
  const TONES = ['#efe0c2', '#e9cf9c', '#e8bca4', '#cfe0c6', '#c9dbe3', '#f2ebdc', '#e0ae86', '#ead5b0'];
  // A fixed choice from a list by position, for colors added later without drawing from the shared random stream.
  const noiseAt = (x, z, k = 0) => Math.abs(Math.sin(x * 12.9898 + z * 78.233 + k * 37.719)) * 43758.5453 % 1;
  const byPlace = (list, x, z) => list[Math.floor(noiseAt(x, z) * list.length)];
  // Flat roofs: red tile, green waterproof coating, warm concrete; rooftop sheds in blue, green or white sheet.
  const ROOFS = ['#b8664a', '#5f8a6a', '#c2b195', '#a95c43', '#6d9474'], SHEDS = [['#4f7fa6', '#3f6a8c'], ['#5d8a68', '#4a7354'], ['#e2e0d6', '#b9b6aa']];
  const solid = (material = 'stone', extra = {}) => ({material, collision: true, ...extra});
  const look = (material = 'stone', extra = {}) => ({material, ...extra});
  const slab = (x0, x1, y0, y1, z0, z1, col, opt = {}) =>
    box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), col, opt);
  const H1 = 3.9, HN = 3.1;

  // A straight pole or beam between two points.
  function rod(a, b, r0, r1, col, material = 'metal', sides = 8, wind = false) {
    const d = b.map((v, i) => v - a[i]), len = Math.hypot(...d);
    if (len < 1e-4) return;
    const v = d.map(x => x / len), side = Math.abs(v[1]) < .9 ? [v[2], 0, -v[0]] : [0, v[2], -v[1]];
    const u = side.map(x => x / Math.hypot(...side)), t = [v[1]*u[2]-v[2]*u[1], v[2]*u[0]-v[0]*u[2], v[0]*u[1]-v[1]*u[0]];
    const verts = [], idx = [];
    [[a, r0], [b, r1]].forEach(([p, r]) => {
      for (let j = 0; j < sides; j++) {
        const q = j * TAU / sides;
        verts.push(...p.map((c, i) => c + r * (u[i] * Math.cos(q) + t[i] * Math.sin(q))));
      }
    });
    for (let j = 0; j < sides; j++) { const k = (j + 1) % sides; idx.push(j, k, j + sides, k, k + sides, j + sides); }
    mesh(verts, idx, col, {material, wind});
  }
  // A quad given as four corners, drawn on both faces.
  function quad(p, col, opt = {}) { mesh(p.flat(), [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], col, opt); }

  // A wall along X (at z=c) or along Z (at x=c) with rectangular openings.
  // holes: {a, b, lo, hi, glass, frame}. Glass in a hole below head height also blocks walking.
  function wall(axis, c, a0, a1, y0, y1, t, col, holes = [], opt = {}) {
    const o = {material: 'stone', collision: true, ...opt};
    const piece = (p0, p1, q0, q1, oo = o, tt = t) => {
      if (p1 - p0 < .005 || q1 - q0 < .005) return;
      if (axis === 'x') slab(p0, p1, q0, q1, c - tt / 2, c + tt / 2, oo.color || col, oo);
      else slab(c - tt / 2, c + tt / 2, q0, q1, p0, p1, oo.color || col, oo);
    };
    let a = a0;
    for (const h of [...holes].sort((p, q) => p.a - q.a)) {
      piece(a, h.a, y0, y1);
      piece(h.a, h.b, y0, h.lo);
      piece(h.a, h.b, h.hi, y1);
      if (h.glass) {
        piece(h.a, h.b, h.lo, h.hi, {material: 'glass', collision: h.lo < 1.6, roof: o.roof, color: h.glass}, .03);
        const fr = {material: 'metal', roof: o.roof, color: h.frame || '#8d918c'};
        piece(h.a, h.b, h.lo - .03, h.lo + .03, fr, t + .05); piece(h.a, h.b, h.hi - .03, h.hi + .03, fr, t + .05);
        piece(h.a - .03, h.a + .03, h.lo, h.hi, fr, t + .05); piece(h.b - .03, h.b + .03, h.lo, h.hi, fr, t + .05);
        const mid = (h.a + h.b) / 2; if (h.b - h.a > 1.1) piece(mid - .02, mid + .02, h.lo, h.hi, fr, t + .05);
      }
      a = h.b;
    }
    piece(a, a1, y0, y1);
  }
  // Iron security grille (鐵窗) standing proud of an upper-floor window.
  function grille(axis, c, out, a, b, lo, hi, roof) {
    const col = '#3f4745', o = look('metal', {roof});
    const z = c + out * .26, X = (p0, p1, q0, q1, d0, d1) => axis === 'x' ? slab(p0, p1, q0, q1, d0, d1, col, o) : slab(d0, d1, q0, q1, p0, p1, col, o);
    const front = [Math.min(c, z) , Math.max(c, z)];
    X(a - .05, b + .05, lo - .05, lo, ...front); X(a - .05, b + .05, hi, hi + .05, ...front);
    X(a - .05, b + .05, hi + .05, hi + .09, ...[Math.min(c, z + out * .05), Math.max(c, z + out * .05)]);
    for (let p = a; p <= b + .001; p += .13) X(p - .012, p + .012, lo, hi, z - .012, z + .012);
    for (const y of [lo + (hi - lo) * .33, lo + (hi - lo) * .66]) X(a, b, y - .01, y + .01, z - .015, z + .015);
    for (const p of [a, b]) X(p - .015, p + .015, lo, hi, ...front);
  }
  // Shop names as they are painted: Traditional Chinese first, then English and Japanese.
  const signText = {
    photo: ['阿輝照相館', 'AH-HUI PHOTO STUDIO', '写真館'],
    sundry: ['阿珠雜貨店', 'AH-ZHU GROCERY', '雑貨店'],
    noodle: ['阿娥麵店', 'NOODLE SHOP', '麺処'],
    pharmacy: ['安康藥局', 'ANKANG PHARMACY', '薬局'],
    inn: ['海角民宿', 'CAPE GUESTHOUSE', '民宿'],
    salon: ['阿蘭美髮', 'AH-LAN HAIR SALON', '美容室'],
    clinic: ['汐尾衛生所', 'XIWEI PUBLIC HEALTH STATION', '保健所'],
    hall: ['汐尾社區活動中心', 'XIWEI COMMUNITY CENTER', '公民館'],
    brewery: ['阿土伯酒坊', "UNCLE TU'S RICE WINE", '酒蔵'],
    cstore: ['汐尾便利商店', 'XIWEI MART', 'コンビニ'],
    bento: ['車站便當', 'STATION BENTO', '駅弁'],
    bubbletea: ['阿娟手搖飲', 'BUBBLE TEA', 'タピオカ'],
    bikes: ['阿財腳踏車', 'BICYCLE RENTAL', 'レンタサイクル'],
    seafood: ['海口海產', 'SEAFOOD RESTAURANT', '海鮮料理']
  };
  // A signboard; the face points along `out` from the wall and carries the given lettering.
  function sign(axis, c, out, a, b, lo, hi, base, ink, roof, text) {
    const o = look('metal', {roof}), z0 = c + out * .02, z1 = c + out * .16;
    if (axis === 'x') slab(a, b, lo, hi, Math.min(z0, z1), Math.max(z0, z1), base, o);
    else slab(Math.min(z0, z1), Math.max(z0, z1), lo, hi, a, b, base, o);
    if (!text) return;
    const f = c + out * .163, mid = (a + b) / 2, ry = axis === 'x' ? (out > 0 ? 0 : Math.PI) : (out > 0 ? Math.PI / 2 : -Math.PI / 2);
    api.label?.({x: axis === 'x' ? mid : f, y: (lo + hi) / 2, z: axis === 'x' ? f : mid, ry, w: b - a - .04, h: hi - lo - .04, lines: text, bg: base, fg: ink, glow: true, roof});
  }
  const HP = window.harborProps;
  function waterTank(x, y, z, roof) { HP.place(api, 'waterTank', x, z, 0, {y, roof, color: pick(['#c9c3b2', '#9fa9ab', '#b9b4a6'])}); }
  // Scooters, stools, tables and chairs are detailed models (harbor-props.js), stored once and placed as copies.
  function scooter(x, z, heading, col) { HP.place(api, 'scooter', x, z, heading, {color: col}); }
  function stool(x, z, col = '#c23d2f') { HP.place(api, 'stool', x, z, (x * 7.31 + z * 3.17) % TAU, {color: col}); }
  function table(x, z, w, d, h = .76, top = '#c7b89c', legs = '#6f6a60') { HP.place(api, 'foldTable', x, z, 0, {w, d, h, color: top, legs}); }
  function roundTable(x, z, r = .45, top = '#d9d1c1') { HP.place(api, 'cafeTable', x, z, 0, {r, color: top}); }
  function chair(x, z, heading, col = '#6b5541') { HP.place(api, 'chair', x, z, heading, {color: col}); }
  function shelf(x, z, w, d, h, heading, goods = true, col = '#8b7b63', roof) {
    const ry = heading, c = Math.cos(ry), s = Math.sin(ry);
    box(x, h / 2, z, w, h, d, col, solid('wood', {ry, roof}));
    if (!goods) return;
    for (let row = 0; row < Math.floor(h / .42); row++) for (let k = 0; k < Math.floor(w / .16); k++) {
      if (rnd() < .18) continue;
      const dx = -w / 2 + .1 + k * .16, gh = .12 + rnd() * .2, y = .1 + row * .42 + gh / 2, front = d / 2 + .02;
      box(x + c * dx + s * front, y, z - s * dx + c * front, .13, gh, .05, pick(['#c4453a', '#e2c35a', '#3d7fa6', '#ebe5d3', '#5c9a6b', '#d9864a', '#7a5ea0']), look('fabric', {ry, roof}));
    }
  }
  function pot(x, z, s = 1) {
    HP.place(api, 'pot', x, z, (x * 5.3 + z * 2.9) % TAU, {s, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])});
    pick(['#4f6b3d', '#5e7a44', '#47633a', '#6c8248']);
  }
  function crate(x, y, z, col = '#3f78a8') { HP.place(api, 'crate', x, z, 0, {y, color: col}); }
  function foam(x, y, z) { HP.place(api, 'foam', x, z, 0, {y}); }

  // ---------- Ground, sea and roads ----------
  // The original village. The world's bounds now reach further; the outskirts are built at the end.
  // The old village keeps its old north edge; the land beyond it is built in village-districts.js.
  const B = {x0: -82, x1: 82, z0: -76, z1: L.bounds.z1};
  // The sea runs on past the far plane in every direction the bounds leave open.
  slab(-1000, 1000, -1.05, -1.0, 30, 1000, '#4f7d84', look('water'));
  slab(B.x0 - 260, 348.5, -1.05, -1.0, -520, B.z0, '#55733f', look('grass'));
  slab(B.x0, -80.3, -.06, 0, B.z0, 30, '#8d8a6b', look('grass'));
  slab(-61.7, 4, -.06, 0, B.z0, 30, '#8d8a6b', look('grass'));
  slab(-80.3, -61.7, -.06, 0, B.z0, -30.3, '#8d8a6b', look('grass'));
  slab(-80.3, -61.7, -.06, 0, -9.7, 30, '#8d8a6b', look('grass'));
  slab(8, B.x1, -.06, 0, B.z0, 26, '#8d8a6b', look('grass'));
  slab(4, 8, -.06, 0, B.z0, 30, '#8d8a6b', look('grass'));
  slab(-342, -142.5, -.4, 0, B.z0, 30, '#6f7a4c', look('grass'));
  slab(142.5, 342, -.4, 0, B.z0, 26, '#6f7a4c', look('grass'));
  // Beach falls gently to the waterline.
  quad([[8, .0, 26], [B.x1 + 260, 0, 26], [B.x1 + 260, -1.0, 46], [8, -1.0, 46]], '#cdbb92', look('sand'));
  quad([[8, -.98, 46], [B.x1 + 260, -.98, 46], [B.x1 + 260, -1.0, 52], [8, -1.0, 52]], '#a69a7c', look('sand'));
  api.block(45, 41.5, 74, 1);
  api.block(-39, 30.4, 86, .8);
  // Main street with worn paint and gutters, and the lanes that lead north.
  slab(-66, 66, 0, .02, 2, 10, '#5b5e5b', look('asphalt'));
  for (let x = -64; x < 64; x += 6) slab(x, x + 3, .021, .025, 5.94, 6.06, '#d7b445', look('paint'));
  for (const z of [2.25, 9.75]) slab(-66, 66, .021, .025, z - .05, z + .05, '#d9d6cc', look('paint'));
  for (const z of [1.9, 10.1]) for (let x = -64; x < 64; x += 1.2) slab(x, x + 1.1, .015, .03, z - .15, z + .15, '#4a4c49', look('metal'));
  slab(-66, 66, 0, .018, -52, -44, '#575a58', look('asphalt'));
  for (let x = -64; x < 64; x += 6) slab(x, x + 3, .019, .023, -48.06, -47.94, '#e6e2d6', look('paint'));
  for (const [x0, x1, z0, z1] of [[-34, -30, -44, 2], [14, 18, -44, 2], [34, 36, -22, 2], [-14, -12, -44, 2], [52, 56, -44, 2], [-64, -60, -30, 2]])
    slab(x0, x1, .001, .016, z0, z1, '#bcae94', look('stone'));
  slab(-12, 14, .001, .015, -44, -30, '#bf8466', look('paving'));
  // Harbor apron, quay face and the jetty.
  slab(-46, 4, 0, .02, 20, 30, '#b4aa96', look('stone'));
  slab(-34, -4, 0, .019, 10, 20, '#b8a78c', look('stone'));
  slab(-46, 4, -1.1, .03, 29.6, 30.2, '#8f8c82', look('stone'));
  slab(4, 8, 0, .03, 26, 54, '#a3a198', look('stone'));
  slab(4, 8, -1.1, 0, 53.8, 54.2, '#8f8c82', look('stone'));
  api.block(3.8, 42, .6, 24); api.block(8.2, 49, .6, 10); api.block(6, 54.3, 4.4, .6);
  for (let x = -44; x <= 2; x += 6) { cone(x, .3, 29.7, .16, .2, .6, '#3b3f3e', look('metal', {segments: 10})); ellipsoid(x, .62, 29.7, .2, .07, .2, '#3b3f3e', look('metal', {segments: 10})); }
  for (let x = -43; x <= 1; x += 4) ellipsoid(x, -.45, 30.32, .28, .28, .12, '#232523', look('fabric', {segments: 12}));
  for (let z = 31; z <= 54; z += 1.3) for (const x of [3.2, 8.8]) {
    // Tetrapods are drawn as four stubby legs from one hub.
    // The beach-side row rests on the sloping sand; the harbor-side row stands in the water.
    const h = (x > 8 ? (window.villageGround?.(x, z) || 0) + .15 : -.55) + rnd() * .3;
    for (const [dx, dy, dz] of [[0, .5, 0], [.45, -.2, .2], [-.4, -.2, .3], [0, -.2, -.48]]) rod([x, h, z], [x + dx, h + dy, z + dz], .26, .18, '#b3b0a6', 'stone', 7);
  }
  // Breakwater railing.
  for (let z = 31; z <= 53; z += 2.2) for (const x of [4.25, 7.75]) box(x, .5, z, .06, 1, .06, '#c6c2b4', look('metal'));
  for (const x of [4.25, 7.75]) slab(x - .03, x + .03, .95, 1.0, 30.5, 53.5, '#c6c2b4', look('metal'));

  // ---------- Shophouses (透天厝) ----------
  function shophouse(id, b) {
    const {x0, x1, z0, z1, front, floors = 2, arcade = 0, tone = '#d4c8b4'} = b;
    const sgn = front === 'n' ? 1 : -1, fz = front === 'n' ? z0 : z1, bz = front === 'n' ? z1 : z0, wz = fz + sgn * arcade;
    const top = H1 + (floors - 1) * HN, roof = b.room ? id : undefined, up = look('stone', {roof});
    const lx = x0 + .1, rx = x1 - .1, w = x1 - x0, out = -sgn;
    const zs = (a, c) => [Math.min(a, c), Math.max(a, c)];
    // Party walls: ground floor behind the arcade, upper floors over the full depth.
    for (const x of [lx, rx]) {
      wall('z', x, ...zs(wz, bz), 0, H1, .2, tone);
      if (floors > 1) wall('z', x, ...zs(fz, bz), H1, top, .2, tone, [], {roof});
    }
    // Back wall with a small kitchen window, and above it the alley face: one window a floor, an air
    // conditioner, the soil pipe and the electricity meter.
    wall('x', bz, lx, rx, 0, H1, .2, tone, [{a: x0 + w * .55, b: x0 + w * .55 + 1, lo: 1.3, hi: 2.2, glass: '#9fb4b2'}]);
    if (floors > 1) {
      const bwin = floors > 1 ? Array.from({length: floors - 1}, (_, f) => [H1 + f * HN + .95, x0 + w * (.3 + .3 * noiseAt(x0 + f, w))]) : [];
      wall('x', bz, lx, rx, H1, top, .2, tone, bwin.map(([wy, wx]) => ({a: wx, b: wx + 1.1, lo: wy, hi: wy + 1.2, glass: '#8ea4a6'})), {roof});
      for (const [wy, wx] of bwin) {
        grille('x', bz, sgn, wx, wx + 1.1, wy, wy + 1.2, roof);
        slab(wx - .1, wx + 1.2, wy - .09, wy - .02, ...zs(bz + sgn * .02, bz + sgn * .22), '#c3b79e', up);
        if (noiseAt(wx, wy) < .55) HP.place(api, 'acUnit', wx + 1.5, bz + sgn * .4, sgn > 0 ? 0 : Math.PI, {y: wy - .02, roof, color: '#e2e0d8'});
      }
      slab(x0 + .5, x0 + .62, 0, top + .2, ...zs(bz + sgn * .02, bz + sgn * .14), '#7d8783', look('metal', {roof}));
      slab(x0 + .42, x0 + .7, 2.4, 2.46, ...zs(bz + sgn * .1, bz + sgn * .18), '#6e7873', look('metal', {roof}));
      slab(rx - 1.1, rx - .65, 1.5, 2.05, ...zs(bz + sgn * .02, bz + sgn * .14), '#cfd2cb', look('metal', {roof}));
      slab(rx - 1.05, rx - .7, 1.62, 1.92, ...zs(bz + sgn * .14, bz + sgn * .16), '#5d6a6d', look('glass', {roof}));
    }
    // Ground floor front: a wide shop opening or a house door and window.
    if (b.room) {
      const a = x0 + .7, c = x1 - .7;
      wall('x', wz, lx, rx, 0, H1, .22, tone, [{a, b: c, lo: 0, hi: 3.05}]);
      slab(a, c, 3.05, 3.42, ...zs(wz + out * .1, wz + out * .38), '#9da19e', look('metal'));
    } else {
      const d = x0 + w * .3;
      wall('x', wz, lx, rx, 0, H1, .22, tone, [{a: d - .5, b: d + .5, lo: 0, hi: 2.3}, {a: x0 + w * .58, b: x1 - .8, lo: 1, hi: 2.3, glass: '#93aaa9'}]);
      slab(d - .5, d + .5, 0, 2.3, ...zs(wz - out * .02, wz + out * .04), pick(['#7f6a55', '#8c8d89', '#6d5a49']), solid('wood'));
      slab(x0 + w * .58, x1 - .8, 1, 2.3, ...zs(wz + out * .14, wz + out * .2), '#a9aca7', look('metal'));
    }
    // Arcade ceiling, pillars and floor tiles.
    if (arcade) {
      slab(x0, x1, H1 - .25, H1, ...zs(fz, wz), tone, up);
      for (const x of [x0 + .3, x1 - .3]) slab(x - .25, x + .25, 0, H1, ...zs(fz, fz + sgn * .5), tone, solid('stone'));
      slab(x0, x1, .02, .04, ...zs(fz, wz), pick(['#c4876a', '#d0b08c', '#b8a17f']), look('paving'));
      slab(x0, x1, 0, .16, ...zs(fz - sgn * .02, fz + sgn * .2), '#9b978c', look('stone'));
    }
    // Upper floors: facade, windows with iron grilles, a balcony slab on the top floor.
    for (let f = 1; f < floors; f++) {
      const y0 = H1 + (f - 1) * HN, y1 = y0 + HN, wins = w > 9 ? [[x0 + 1.2, x0 + 3.6], [x1 - 3.6, x1 - 1.2]] : [[x0 + 1.4, x1 - 1.4]];
      wall('x', fz, x0, x1, y0, y1, .22, tone, wins.map(([a, c]) => ({a, b: c, lo: y0 + .9, hi: y0 + 2.3, glass: '#8ea4a6'})), {roof, material: 'walltile'});
      for (const [a, c] of wins) grille('x', fz, out, a, c, y0 + .9, y0 + 2.3, roof);
      slab(x0, x1, y0 - .02, y0 + .12, ...zs(fz - sgn * .35, fz), '#cdb89a', up);
      // Life on the facade: air conditioners under windows, potted plants, a laundry pole.
      for (const [a, c] of wins) if (rnd() < .6) {
        const ax = a + rnd() * Math.max(0, c - a - .8);
        HP.place(api, 'acUnit', ax + .4, fz + out * .4, out > 0 ? 0 : Math.PI, {y: y0 + .25, roof, color: pick(['#e7e5de', '#dcdad2', '#ecebe5'])});
      }
      if (rnd() < .55) for (let k = 0, n = 2 + Math.floor(rnd() * 3); k < n; k++) {
        const px = x0 + .6 + rnd() * (w - 1.2), pz = fz + out * (.18 + rnd() * .12);
        HP.place(api, 'pot', px, pz, px * 3.7 % TAU, {y: y0 + .12, s: .72, roof, noFoot: true, color: pick(['#a65a3c', '#8f4f37', '#d9d2c4', '#3f6c8e'])});
        pick(['#4f6b3d', '#5e7a44', '#6c8248', '#c2307a']);
      }
      if (f === floors - 1 && rnd() < .5) {
        const ly = y0 + 2.55, lz = fz + out * .55;
        rod([x0 + .5, ly, lz], [x1 - .5, ly, lz], .02, .02, '#c0c3c0', 'metal', 6);
        for (let k = 0, n = 3 + Math.floor(rnd() * 4); k < n; k++) {
          const cx = x0 + .8 + rnd() * (w - 1.6), cw = .3 + rnd() * .35, ch = .4 + rnd() * .5;
          slab(cx, cx + cw, ly - ch, ly - .02, ...zs(lz - .01, lz + .01), pick(['#d6584a', '#e9e4d6', '#3f6c8e', '#e3c45a', '#7a8f6a', '#f1efe8', '#3b3b3b']), look('fabric', {wind: true, roof}));
        }
      }
    }
    // A rain downpipe from the roof to the street.
    if (floors > 1) slab(x1 - .32, x1 - .22, 0, top + .2, ...zs(fz + out * .02, fz + out * .12), pick(['#8c8f8a', '#6e7f86', '#9a9184']), look('metal', {roof}));
    // Flat roof, parapet, a water tank and sometimes a tin rooftop shed.
    slab(x0, x1, top, top + .2, ...zs(fz, bz), byPlace(ROOFS, x0, z0), up);
    for (const z of [fz, bz]) slab(x0, x1, top, top + .95, ...zs(z, z + sgn * (z === fz ? .15 : -.15)), tone, up);
    for (const x of [x0, x1 - .15]) slab(x, x + .15, top, top + .95, ...zs(fz, bz), tone, up);
    // A tiled coping caps the parapet, overhanging it a little on both sides.
    for (const z of [fz, bz]) slab(x0 - .04, x1 + .04, top + .95, top + 1.02, ...zs(z - sgn * .04, z + sgn * (z === fz ? .19 : -.19)), '#9aa0a0', up);
    for (const x of [x0 - .04, x1 - .15]) slab(x, x + .23, top + .95, top + 1.02, ...zs(fz, bz), '#9aa0a0', up);
    // The stair housing: the way up onto the roof, with a door and a scupper beside it.
    {
      const hw = Math.min(2.2, w * .4), hx = x1 - .5 - hw, hz = bz - sgn * 1.9;
      slab(hx, hx + hw, top + .2, top + 2.5, ...zs(hz, hz + sgn * 2.1), tone, up);
      slab(hx - .08, hx + hw + .08, top + 2.5, top + 2.62, ...zs(hz - sgn * .08, hz + sgn * 2.18), '#9aa0a0', up);
      slab(hx + hw * .3, hx + hw * .72, top + .2, top + 2.1, ...zs(hz - sgn * .03, hz + sgn * .02), '#7a6b57', look('wood', {roof}));
      slab(hx + hw * .32, hx + hw * .7, top + 1.35, top + 1.72, ...zs(hz - sgn * .05, hz - sgn * .04), '#86969a', look('glass', {roof}));
      slab(x0 + .25, x0 + .45, top + .2, top + .26, ...zs(fz + sgn * .16, fz + sgn * .34), '#8a8f8a', look('metal', {roof}));
    }
    waterTank(x0 + w * .3, top + .2, (fz + bz) / 2 + sgn * 2, roof);
    // Roof equipment on the village's own buildings. Copies made from this shape as a stored model get
    // theirs from the town builder instead, one set per copy, so none is added while a model is captured.
    if (!api.capturing?.()) {
      const ry = top + .2, rz2 = (fz + bz) / 2;
      if (noiseAt(x0, z0, 1) < .6) HP.place(api, 'solarHeater', x0 + w * .62, rz2 - sgn * 1.2, sgn > 0 ? 0 : Math.PI, {y: ry, roof, noFoot: true, color: byPlace(['#d9d6cc', '#cfccc0', '#dedbd2'], x0, z0)});
      if (noiseAt(x0, z0, 2) < .45) HP.place(api, 'roofAerial', x0 + w * .18, rz2 + sgn * 2.8, noiseAt(x0, z0, 5) * TAU, {y: ry, roof, noFoot: true});
      if (noiseAt(x0, z0, 4) < .5) for (let k = 0, n = 2 + Math.floor(noiseAt(x0, z0, 6) * 3); k < n; k++)
        HP.place(api, 'pot', x0 + .8 + k * .52, rz2 + sgn * 3.4, noiseAt(x0 + k, z0, 7) * TAU,
          {y: ry, roof, noFoot: true, s: .7 + noiseAt(x0, z0 + k, 8) * .3, color: byPlace(['#a65a3c', '#8f4f37', '#9aa39b'], x0 + k, z0)});
    }
    if (rnd() < .55) {
      const zb = (fz + bz) / 2 + sgn * 1.5;
      const [shedWall, shedRoof] = byPlace(SHEDS, x1, z1);
      slab(x0 + .4, x1 - .4, top + .2, top + 2.3, ...zs(zb, bz - sgn * .3), shedWall, look('corrugated', {roof}));
      slab(x0 + .2, x1 - .2, top + 2.3, top + 2.4, ...zs(zb - sgn * .4, bz), shedRoof, look('metal', {roof}));
    }
    // Facade tile banding and a projecting vertical sign for businesses.
    slab(x0, x1, H1 - .02, H1 + .14, ...zs(fz + out * .02, fz + out * .06), '#b0896a', up);
    if (signText[id]) {
      const pal = pick([['#b33a2e', '#f2ead8'], ['#f1ede2', '#2a4f7a'], ['#2f5f8a', '#f4efe2'], ['#d8a73b', '#6b2219'], ['#f4f1e8', '#b03228']]);
      sign('x', fz, out, x0 + .8, x1 - .8, H1 + .2, H1 + 1.05, pal[0], pal[1], roof, signText[id]);
      // The projecting vertical sign carries the name on both faces.
      const sx = x1 - .55, sz = fz + out * .65, y0 = H1 + 1.25, y1 = Math.min(top + .4, H1 + 4.6), [za, zb] = zs(fz + out * .05, sz + out * .3);
      slab(sx - .1, sx + .1, y0, y1, za, zb, pal[0], look('metal', {roof}));
      for (const side of [-1, 1]) api.label?.({x: sx + side * .103, y: (y0 + y1) / 2, z: (za + zb) / 2, ry: side * Math.PI / 2, w: zb - za - .06, h: y1 - y0 - .08, lines: [signText[id][0]], bg: pal[0], fg: pal[1], vertical: true, glow: true, roof});
    }
    // Interior floor and the room the player can enter.
    if (b.room) {
      slab(x0 + .2, x1 - .2, .01, .03, ...zs(wz, bz), pick(['#d6c3a0', '#c99c7c', '#d3cfc0']), look('stone'));
      slab(x0 + .1, x1 - .1, H1 - .3, H1 - .25, ...zs(wz, bz), '#f3e9d4', look('paint', {roof}));
      const [za, zb] = zs(wz, bz);
      api.room(id, x0 + .2, x1 - .2, za + .11, zb - .1);
    }
    return {fz, bz, wz, sgn, top};
  }
  const shop = {};
  for (const [id, b] of Object.entries(BL)) if (b.floors && ['photo', 'houseS1', 'sundry', 'noodle', 'pharmacy', 'inn', 'houseS2', 'salon', 'houseN1', 'houseN2', 'shui', 'houseN3', 'houseN4', 'houseN5', 'houseN6', 'yijun'].includes(id)) shop[id] = shophouse(id, b);

  // Interiors and arcade life.
  // Noodle shop: a cooking cart in the arcade, folding tables, red stools, a fridge and a TV.
  {
    const x = -2.6, z = 11.2;
    slab(x - .8, x + .8, 0, .9, z - .45, z + .45, '#b8bcb9', solid('metal'));
    for (const [dx, col] of [[-.45, '#6d6f6c'], [.05, '#7c7e7a'], [.5, '#6d6f6c']]) cone(x + dx, 1.05, z, .2, .2, .28, col, look('metal', {segments: 12}));
    slab(x - .9, x + .9, 1.75, 1.8, z - .55, z + .55, '#ced2cf', look('glass'));
    cone(x - 1.2, .4, z + .5, .17, .17, .8, '#4a6d8c', look('metal', {segments: 10}));
    for (const [tx, tz] of [[2.6, 11.5], [-.2, 15.4], [3.4, 15.8]]) {
      table(tx, tz, 1.1, .75, .74, '#e9e4d8', '#7a7d7a', {material: 'stone'});
    }
    for (const [sx, sz] of [[1.5, 11.5], [3.8, 11.5], [-1.6, 15.4], [1.2, 15.4], [2.3, 15.8], [4.5, 15.8], [3.4, 17.6]]) stool(sx, sz);
    slab(4.3, 5.7, 0, 1.85, 18.6, 19.6, '#e8e8e2', solid('metal'));
    slab(4.35, 5.65, .2, 1.7, 18.55, 18.6, '#b8cdd0', look('glass'));
    slab(-3.6, -2.8, 2.2, 2.75, 19.5, 19.7, '#26292a', look('metal'));
    slab(-3.7, -.2, 0, .95, 18.8, 19.7, '#c9c2b2', solid('stone'));
    for (let k = 0; k < 6; k++) cone(-3.3 + k * .55, 1.02, 19.2, .09, .1, .14, '#e9e3d4', look('stone', {segments: 10}));
    slab(-1.2, 1.4, 2.4, 3.1, 19.88, 19.9, '#efe6cc', look('fabric'));
  }
  // Sundry store: shelves of goods, a drinks fridge, a counter with a stool by the arcade.
  {
    for (const z of [14, 16.8]) shelf(-40.4, z, 3, .45, 1.6, 0);
    shelf(-41.6, 19.2, 1.4, .4, 2.1, 0);
    slab(-37.4, -35.6, 0, .95, 13.9, 16.6, '#b9a98c', solid('wood'));
    slab(-37.5, -35.5, .95, .99, 13.8, 16.7, '#d4cdbc', look('stone'));
    slab(-35.9, -34.6, 0, 1.9, 18.2, 19.6, '#e5e7e2', solid('metal'));
    slab(-35.92, -35.88, .25, 1.75, 18.3, 19.5, '#c0d4d6', look('glass'));
    stool(-35.8, 11.6, '#2f6fa2');
    for (let k = 0; k < 5; k++) crate(-41.4 + k * .66, 0, 11.4, pick(['#3f78a8', '#c24b3a', '#e0b84a']));
    slab(-41.8, -38.4, 0, .8, 11.9, 12.3, '#8c7d64', solid('wood'));
    for (let k = 0; k < 9; k++) ellipsoid(-41.5 + k * .38, .9, 12.1, .15, .12, .15, pick(['#d6a33c', '#7ea152', '#c95c3c', '#e8dcc0']), look('fabric', {segments: 8}));
  }
  // Pharmacy: glass counter, wall racks of boxes, a blood pressure chair.
  {
    slab(8, 12.8, 0, 1.0, 16.5, 17.1, '#d8dcd9', solid('glass'));
    slab(8, 12.8, 1, 1.04, 16.5, 17.1, '#e6e3da', look('stone'));
    shelf(10, 19.6, 5, .4, 2.3, Math.PI);
    shelf(13.5, 14.5, 3, .4, 2.0, -Math.PI / 2);
    chair(7.2, 13.6, Math.PI / 2, '#6b8aa6');
    slab(6.6, 7.4, .8, 1.0, 14.3, 14.9, '#eae9e4', look('metal'));
  }
  // Photo studio: backdrop roll, tripod camera, framed portraits, a computer desk.
  {
    slab(-52, -51.8, 0, 3.2, 14, 19.4, '#a9b3b6', look('fabric'));
    rod([-54.3, 0, 15.9], [-54.3, 1.45, 15.9], .025, .02, '#2a2a2a');
    for (const a of [0, 2.1, 4.2]) rod([-54.3, 1.3, 15.9], [-54.3 + Math.cos(a) * .4, 0, 15.9 + Math.sin(a) * .4], .015, .015, '#2a2a2a');
    box(-54.3, 1.55, 15.9, .18, .14, .26, '#1e2020', look('metal'));
    table(-56.6, 18.4, 1.3, .7, .76, '#9c8a70');
    box(-56.6, 1.02, 18.6, .55, .34, .04, '#1f2324', look('metal'));
    for (let k = 0; k < 4; k++) slab(-57.86, -57.8, 1.4, 2.1, 12 + k * 1.6, 13.1 + k * 1.6, pick(['#6b5a49', '#4a3d33']), look('wood'));
    slab(-56, -53.6, 0, .95, 16.4, 17, '#8e7a61', solid('wood'));
  }
  // Inn lobby: reception counter, a sofa table and a rack of leaflets.
  {
    slab(42.8, 44.4, 0, 1.05, 14.6, 17.6, '#9b8466', solid('wood'));
    table(39, 16.4, 1.2, .8, .74, '#b8a586');
    chair(39, 17.2, Math.PI, '#77604a'); chair(39, 15.6, 0, '#77604a');
    shelf(44.6, 19.4, 1.4, .35, 1.6, Math.PI, false, '#7d6a52');
    for (let k = 0; k < 6; k++) slab(44.05 + k * .2, 44.2 + k * .2, 1.0, 1.3, 19.14, 19.18, pick(['#e3d7b5', '#b7d0d6', '#e5c1a8']), look('fabric'));
    pot(37, 12, 1.2); pot(45.3, 12, 1);
  }
  // Arcade life on the street.
  for (const [x, z, h] of [[-46.6, 11.4, Math.PI], [-45.2, 11.4, Math.PI], [48.6, 11.4, Math.PI], [50, 11.4, Math.PI], [-56, .6, 0], [-54.6, .6, 0], [38.4, .6, 0], [-27, .6, 0], [-25.6, .6, 0]])
    scooter(x, z, h, pick(['#c9c5bc', '#8f1f24', '#2d4a68', '#e7e3da', '#6b7a57']));
  for (const [x, z] of [[-49, 11.3], [-43.5, 11.4], [47.5, 11.3], [-58.5, .7], [-50.5, .8], [-21, .7], [43, .8], [50.8, .8], [-15, .7]]) pot(x, z, .9 + rnd() * .4);
  // Salon chair and mirror in the arcade.
  chair(57.4, 11.4, 0, '#2d2f33'); api.seat(57.4, 11.4, 0, .48);
  slab(58.6, 59.2, .74, .78, 11.85, 12.35, '#d8d4cc', solid('metal')); slab(58.6, 59.2, .3, .33, 11.85, 12.35, '#d8d4cc', look('metal'));
  for (const [dx, dz] of [[0, 0], [.6, 0], [0, .5], [.6, .5]]) slab(58.6 + dx - .02 * Math.sign(dx - .3), 58.62 + dx - .02 * Math.sign(dx - .3), 0, .74, 11.85 + dz, 11.87 + dz, '#9a9c9e', look('metal')); slab(56.6, 58.2, 1, 2.2, 12.68, 12.74, '#b6c6c8', look('glass'));

  // ---------- Health station (衛生所) ----------
  {
    const b = BL.clinic, id = 'clinic', roof = id, tone = b.tone;
    wall('x', 10, 18, 32, 0, H1, .25, tone, [{a: 24.1, b: 25.9, lo: 0, hi: 2.5}, {a: 19, b: 22.6, lo: .9, hi: 2.6, glass: '#a7bfc0'}, {a: 27.4, b: 31, lo: .9, hi: 2.6, glass: '#a7bfc0'}]);
    api.door(25, 10, 0, 1.8, id);
    wall('x', 22, 18, 32, 0, H1, .25, tone, [{a: 26, b: 28, lo: 1.2, hi: 2.4, glass: '#a7bfc0'}]);
    for (const x of [18.1, 31.9]) wall('z', x, 10, 22, 0, H1, .2, tone, [{a: 14, b: 16.5, lo: 1, hi: 2.5, glass: '#a7bfc0'}]);
    wall('x', 10, 18, 32, H1, H1 + HN, .25, tone, [{a: 19.5, b: 23, lo: H1 + .9, hi: H1 + 2.3, glass: '#a7bfc0'}, {a: 27, b: 30.5, lo: H1 + .9, hi: H1 + 2.3, glass: '#a7bfc0'}], {roof});
    wall('x', 22, 18, 32, H1, H1 + HN, .25, tone, [], {roof});
    for (const x of [18.1, 31.9]) wall('z', x, 10, 22, H1, H1 + HN, .2, tone, [], {roof});
    slab(17.8, 32.2, H1 + HN, H1 + HN + .25, 9.8, 22.2, '#a9a79f', look('stone', {roof}));
    slab(18.2, 31.8, H1 - .3, H1 - .25, 10.2, 21.8, '#f3e9d4', look('paint', {roof}));
    slab(18.2, 31.8, .01, .03, 10.2, 21.8, '#d7dbd6', look('stone'));
    slab(19, 31, H1 + .15, H1 + .8, 9.74, 9.86, '#f3f2ec', look('metal', {roof}));
    sign('x', 9.86, -1, 20, 30, H1 + .1, H1 + .85, '#2f7a52', '#f3f2ec', roof, signText.clinic);
    slab(22.5, 33, 0, .14, 8.6, 10, '#bcb9b0', look('stone'));
    // Canopy over the entrance.
    slab(23.4, 26.6, 3.1, 3.22, 8.4, 10, '#d9dcd8', look('metal'));
    // Partition between waiting area and the consulting room, with a doorway.
    wall('z', 27.6, 16.8, 21.9, 0, 2.6, .12, '#cfe7dc', [{a: 17, b: 18.1, lo: 0, hi: 2.2}], {material: 'paint'});
    wall('x', 16.8, 27.6, 31.9, 0, 2.6, .12, '#cfe7dc', [], {material: 'paint'});
    // Counter, waiting benches, consulting desk, record shelves and a scale.
    slab(20.2, 21.4, 0, 1.05, 13.6, 18, '#d6d1c4', solid('wood'));
    box(20.7, 1.25, 15.4, .5, .36, .04, '#202426', look('metal', {ry: Math.PI / 2}));
    for (const x of [24.2, 25.4, 26.6]) { slab(x - .5, x + .5, .42, .48, 13.1, 13.6, '#4f7fa0', solid('fabric')); slab(x - .5, x + .5, .48, .95, 13.55, 13.62, '#4f7fa0', look('fabric')); }
    table(29.8, 19.2, .8, 1.4, .76, '#cfc4ad');
    chair(30.75, 19.2, -Math.PI / 2, '#566b78'); chair(28.85, 19.2, Math.PI / 2, '#566b78');
    box(30.0, 1.02, 18.8, .45, .3, .04, '#202426', look('metal', {ry: Math.PI / 2}));
    slab(30.4, 31.7, .5, .55, 20.3, 21.7, '#e7eae6', solid('fabric'));
    for (let k = 0; k < 3; k++) shelf(18.6, 18.2 + k * 1.15, 1.05, .45, 2.1, Math.PI / 2, false, '#7f8a8c');
    for (let k = 0; k < 60; k++) box(18.88, .25 + (k % 5) * .42, 17.8 + Math.floor(k / 5) * .27, .24, .3, .045, pick(['#e8d38a', '#d9b4a0', '#a9c4d6', '#eee9da']), look('fabric'));
    slab(22.2, 23.2, 1.2, 2.1, 10.16, 10.2, '#f4f1e2', look('fabric'));
    api.room(id, 18.3, 31.7, 10.25, 21.75);
  }

  // ---------- Community activity center (活動中心) and village office ----------
  {
    const id = 'hall', roof = id, tone = BL.hall.tone;
    wall('x', 2, 18, 34, 0, H1, .25, tone, [{a: 25.1, b: 26.9, lo: 0, hi: 2.6}, {a: 19, b: 23.5, lo: .9, hi: 2.6, glass: '#a5bbbd'}, {a: 28.5, b: 33, lo: .9, hi: 2.6, glass: '#a5bbbd'}]);
    wall('x', -10, 18, 34, 0, H1, .25, tone, [{a: 27, b: 32, lo: 1, hi: 2.5, glass: '#a5bbbd'}]);
    for (const x of [18.1, 33.9]) wall('z', x, -10, 2, 0, H1, .2, tone, [{a: -7, b: -3, lo: 1, hi: 2.5, glass: '#a5bbbd'}]);
    wall('x', 2, 18, 34, H1, H1 + HN, .25, tone, [{a: 19.5, b: 32.5, lo: H1 + .9, hi: H1 + 2.2, glass: '#a5bbbd'}], {roof});
    wall('x', -10, 18, 34, H1, H1 + HN, .25, tone, [], {roof});
    for (const x of [18.1, 33.9]) wall('z', x, -10, 2, H1, H1 + HN, .2, tone, [], {roof});
    slab(17.8, 34.2, H1 + HN, H1 + HN + .25, -10.2, 2.2, '#a5a39a', look('stone', {roof}));
    slab(18.2, 33.8, H1 - .3, H1 - .25, -9.8, 1.8, '#f3e9d4', look('paint', {roof}));
    slab(18.2, 33.8, .01, .03, -9.8, 1.8, '#c9c0ae', look('stone'));
    sign('x', 2.13, 1, 20.5, 31.5, H1 + .15, H1 + .9, '#f2efe6', '#3a5a3c', roof, signText.hall);
    // A low partition separates the office from the reading room.
    wall('z', 26.5, -9.8, -3.2, 0, 2.2, .1, '#f1dba4', [], {material: 'paint'});
    table(22, -6.4, 1.6, .8, .76, '#b39a78'); chair(21.4, -5.8, Math.PI, '#5b4b3b');
    box(22.4, 1.0, -6.6, .5, .32, .04, '#202426', look('metal'));
    shelf(19, -8.6, 1.6, .45, 2, Math.PI / 2, false, '#7c6b56');
    for (let k = 0; k < 18; k++) box(19.27, .3 + (k % 4) * .45, -9.3 + Math.floor(k / 4) * .33, .26, .34, .06, pick(['#3e5f8a', '#8a3e3e', '#4c6e4c', '#d9d2c0']), look('fabric'));
    slab(19, 21, 1.4, 2.4, 1.86, 1.9, '#e8e2cc', look('fabric'));
    table(30.1, -4.3, 2.2, 1.1, .74, '#c4ad8a');
    for (const [x, z, h] of [[29, -5.2, 0], [31.2, -5.2, 0], [29, -3.4, Math.PI], [31.2, -3.4, Math.PI]]) chair(x, z, h, '#6f5a45');
    for (let k = 0; k < 4; k++) shelf(28 + k * 1.6, -9.4, 1.4, .4, 2.1, 0, true, '#7b6a54');
    for (const [x, z] of [[19.6, 1.2], [32.6, 1.2]]) pot(x, z, 1.1);
    // Notice board outside.
    slab(24.6, 27.4, 1.0, 2.2, 2.28, 2.36, '#7a6247', look('wood'));
    for (let k = 0; k < 5; k++) slab(24.8 + k * .5, 25.2 + k * .5, 1.2 + (k % 2) * .4, 1.65 + (k % 2) * .4, 2.37, 2.38, pick(['#f2eedf', '#f6e4a8', '#dfe8ec']), look('fabric'));
    for (const x of [24.7, 27.3]) box(x, .5, 2.32, .08, 1, .08, '#6a553d', solid('wood'));
    api.room(id, 18.3, 33.7, -9.75, 1.75);
  }

  // ---------- Temple (天后宮) and plaza ----------
  {
    const id = 'temple', roof = id;
    const red = '#9c2f25', brick = '#b0614a', gold = '#c99a3d', stoneCol = '#b7b2a6';
    slab(-6.6, 10.6, 0, .1, -30.6, -12.6, '#bdb6a6', look('stone'));
    wall('x', -30, -6, 10, 0, 5.2, .35, brick, [], {material: 'brick'});
    for (const x of [-5.85, 9.85]) wall('z', x, -30, -16, 0, 5.2, .3, brick, [{a: -24, b: -21.5, lo: 1.4, hi: 2.6, glass: '#7f8d84'}], {material: 'brick'});
    wall('x', -16, -6, 10, 0, 5.2, .3, brick, [{a: .7, b: 3.3, lo: 0, hi: 3.3}, {a: -3.9, b: -2.3, lo: 0, hi: 2.8}, {a: 6.3, b: 7.9, lo: 0, hi: 2.8}]);
    for (const [a, c] of [[.7, 3.3], [-3.9, -2.3], [6.3, 7.9]]) slab(a - .2, c + .2, 2.8, 3.5, -16.2, -15.8, red, look('wood'));
    // Porch columns, lintel and the doorway steps.
    for (const x of [-5.2, -1.2, 5.2, 9.2]) {
      cone(x, 2.4, -13.4, .26, .24, 4.8, red, solid('wood', {segments: 14}));
      slab(x - .38, x + .38, 0, .35, -13.78, -13.02, stoneCol, look('stone'));
    }
    slab(-6, 10, 4.6, 5.0, -16.2, -12.8, red, look('wood', {roof}));
    slab(-6, 10, 4.2, 4.6, -13.6, -13.2, gold, look('wood', {roof}));
    // Two-tier curved roofs with upturned ends.
    function curvedRoof(x0, x1, z0, z1, y0, rise, col) {
      const cx = (x0 + x1) / 2, n = 12, verts = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const f = i / n, x = x0 + (x1 - x0) * f, curl = Math.pow(Math.abs(f - .5) * 2, 4) * .55;
        verts.push(x, y0 + curl, z0, x, y0 + rise + curl * .7, (z0 + z1) / 2, x, y0 + curl, z1);
      }
      for (let i = 0; i < n; i++) { const a = i * 3; idx.push(a, a + 3, a + 4, a, a + 4, a + 1, a + 1, a + 4, a + 5, a + 1, a + 5, a + 2, a, a + 4, a + 3, a, a + 1, a + 4, a + 1, a + 5, a + 4, a + 1, a + 2, a + 5); }
      mesh(verts, idx, col, {material: 'rooftile', roof});
      // Ridge and its two dragon-tail ends, reduced to curling forms.
      for (let i = 0; i < n; i++) {
        const f0 = i / n, f1 = (i + 1) / n, c0 = Math.pow(Math.abs(f0 - .5) * 2, 4) * .55, c1 = Math.pow(Math.abs(f1 - .5) * 2, 4) * .55;
        rod([x0 + (x1 - x0) * f0, y0 + rise + c0 * .7 + .12, (z0 + z1) / 2], [x0 + (x1 - x0) * f1, y0 + rise + c1 * .7 + .12, (z0 + z1) / 2], .16, .16, '#3f6e5c', 'stone', 6);
      }
      for (const s of [-1, 1]) ellipsoid(cx + s * (x1 - x0) * .5, y0 + rise + .85, (z0 + z1) / 2, .25, .5, .18, '#3f6e5c', look('stone', {roof, segments: 8}));
      ellipsoid(cx, y0 + rise + .6, (z0 + z1) / 2, .5, .35, .3, gold, look('metal', {roof, segments: 10}));
    }
    curvedRoof(-7.2, 11.2, -31.2, -14.6, 5.1, 3.2, '#8a3e2a');
    curvedRoof(-6.4, 10.4, -16.2, -12.2, 4.95, 1.2, '#8a3e2a');
    slab(-5.6, 9.6, 5.0, 5.15, -29.6, -16.3, '#6b3123', look('wood', {roof}));
    // Interior: altar, statue, lanterns, kneeling cushions, offering table, the keeper's desk.
    slab(-5.6, 9.6, .1, .12, -29.6, -16.4, '#9e8f7a', look('stone'));
    slab(-1.2, 5.2, 0, 1.15, -29.2, -26.8, red, solid('wood'));
    slab(-1.4, 5.4, 1.15, 1.22, -29.3, -26.7, gold, look('wood'));
    slab(.2, 3.8, 1.22, 3.6, -29.6, -28.3, '#5c2a20', look('wood'));
    ellipsoid(2, 1.75, -28.9, .32, .45, .28, '#2f3d4a', look('fabric', {segments: 12}));
    ellipsoid(2, 2.32, -28.85, .16, .19, .16, '#3a2c22', look('skin', {segments: 12}));
    box(2, 2.55, -28.85, .38, .12, .3, gold, look('metal'));
    slab(-.4, 4.4, 0, .9, -26.2, -25.2, '#a8442f', solid('wood'));
    for (let k = 0; k < 5; k++) ellipsoid(.2 + k * .9, .98, -25.7, .16, .1, .16, pick(['#d9a23a', '#c74d35', '#e7d3a2', '#8db14f']), look('fabric', {segments: 8}));
    cone(2, 1.05, -25.7, .22, .28, .3, '#8e6d3a', look('metal', {segments: 14}));
    for (const x of [1, 3]) { slab(x - .3, x + .3, 0, .14, -22.2, -21.6, '#9a2b24', look('fabric')); }
    for (const [x, z] of [[-3, -24], [7, -24], [-3, -19], [7, -19], [2, -18]]) {
      rod([x, 5, z], [x, 4.1, z], .01, .01, '#3b2d24', 'metal', 4);
      ellipsoid(x, 3.75, z, .32, .42, .32, '#c4362a', look('lamp', {segments: 12})); lamps.push([x, 3.5, z, .9]);
    }
    table(7.6, -18.5, 1.2, .7, .78, '#7a5a40'); chair(6.4, -19.5, Math.PI / 2, '#5b4434');
    slab(-5.4, -4.4, 0, 1.1, -21, -18.6, '#8a2c23', solid('wood'));
    api.room(id, -5.65, 9.65, -29.75, -16.2);
    // Plaza: paving, big incense burner, stone lions, gold-paper furnace.
    slab(-12, 16, .002, .02, -12.6, 2, '#c49a80', look('paving'));
    for (let x = -12; x < 16; x += 1.6) slab(x, x + .02, .021, .023, -12.6, 2, '#94705a', look('stone'));
    for (let z = -12.6; z < 2; z += 1.6) slab(-12, 16, .021, .023, z, z + .02, '#94705a', look('stone'));
    cone(2, .35, -10.6, .85, .95, .7, '#5b5248', solid('metal', {segments: 18}));
    cone(2, 1.0, -10.6, .7, .55, .6, '#6b5d4b', look('metal', {segments: 18}));
    for (let k = 0; k < 9; k++) rod([1.6 + (k % 3) * .4, 1.28, -11 + Math.floor(k / 3) * .4], [1.6 + (k % 3) * .4 + (rnd() - .5) * .1, 1.75, -11 + Math.floor(k / 3) * .4], .008, .006, '#b03a2a', 'wood', 4);
    for (const x of [-3.4, 7.4]) {
      slab(x - .5, x + .5, 0, .7, -13.3, -12.3, stoneCol, solid('stone'));
      ellipsoid(x, 1.15, -12.8, .38, .45, .34, '#a49f93', look('stone', {segments: 12}));
      ellipsoid(x, 1.6, -12.62, .3, .28, .3, '#a49f93', look('stone', {segments: 12}));
    }
    slab(12.4, 14, 0, 2.4, -14.4, -12.8, '#9b4632', solid('stone'));
    cone(13.2, 2.9, -13.6, .6, .15, 1.0, '#7f3a2b', look('stone', {segments: 8}));
    slab(12.8, 13.6, .7, 1.3, -12.79, -12.75, '#2c2420', look('stone'));
  }
  // The banyan (榕樹): a buttressed trunk, aerial roots, and a ring bench around it.
  {
    const x = -3, z = -4;
    for (let k = 0; k < 7; k++) {
      const a = k * TAU / 7 + rnd() * .3;
      rod([x + Math.cos(a) * .9, 0, z + Math.sin(a) * .9], [x + Math.cos(a) * .2, 3.2, z + Math.sin(a) * .2], .38, .3, '#6f6354', 'wood', 9);
    }
    rod([x, 0, z], [x + .2, 4.6, z - .1], 1.0, .7, '#6c6050', 'wood', 14);
    const crown = [];
    for (let k = 0; k < 9; k++) {
      const a = k * TAU / 9 + rnd() * .4, r = 3.2 + rnd() * 2.4, tip = [x + Math.cos(a) * r, 5.4 + rnd() * 1.6, z + Math.sin(a) * r];
      rod([x + .2, 4.2, z], tip, .38, .16, '#6f6354', 'wood', 8); crown.push(tip);
      for (let j = 0; j < 3; j++) rod([tip[0] + (rnd() - .5), tip[1] - .2, tip[2] + (rnd() - .5)], [tip[0] + (rnd() - .5) * .6, 2.4 + rnd() * 1.4, tip[2] + (rnd() - .5) * .6], .03, .02, '#7d705c', 'wood', 5, true);
    }
    for (let k = 0; k < 46; k++) {
      const a = rnd() * TAU, r = rnd() * 7.2, y = 6.2 + rnd() * 2.6 - r * .12;
      ellipsoid(x + Math.cos(a) * r, y, z + Math.sin(a) * r, 1.3 + rnd() * .9, .8 + rnd() * .5, 1.3 + rnd() * .9, pick(['#3f5a33', '#476438', '#3b5530', '#4d6a3c', '#56713f']), look('leaf', {segments: 9, wind: true}));
    }
    // Ring bench, open at the sides so people can sit facing four ways.
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16, a2 = (k + 1) * TAU / 16, r0 = 2.35, r1 = 2.95;
      const v = [[Math.cos(a) * r0, .45, Math.sin(a) * r0], [Math.cos(a2) * r0, .45, Math.sin(a2) * r0], [Math.cos(a2) * r1, .45, Math.sin(a2) * r1], [Math.cos(a) * r1, .45, Math.sin(a) * r1]].map(([dx, y, dz]) => [x + dx, y, z + dz]);
      quad(v, '#b9b2a2', look('stone'));
    }
    for (let k = 0; k < 16; k++) { const a = (k + .5) * TAU / 16; box(x + Math.cos(a) * 2.65, .22, z + Math.sin(a) * 2.65, .55, .45, .55, '#a29b8b', look('stone', {ry: -a})); }
    api.block(x, z, 5.4, 5.4, 0, .45);
    for (const [sx, sz, h] of [[0, -2.9, Math.PI], [0, 2.9, 0], [2.9, 0, Math.PI / 2], [-2.9, 0, -Math.PI / 2]]) api.seat(x + sx, z + sz, h, .48);
  }
  // Stone chess tables and stools where the old men sit.
  {
    cone(8.4, .38, -3.4, .55, .45, .76, '#a7a197', solid('stone', {segments: 14}));
    slab(8, 8.8, .765, .77, -3.8, -3, '#d4c9a4', look('wood'));
    for (const [x, z, h] of [[7.2, -3.4, Math.PI / 2], [9.6, -3.4, -Math.PI / 2], [8.4, -1.9, Math.PI]]) {
      cone(x, .22, z, .2, .18, .44, '#a7a197', solid('stone', {segments: 10})); api.seat(x, z, h, .45);
    }
    for (let k = 0; k < 10; k++) cone(8.1 + (k % 4) * .2, .79, -3.7 + Math.floor(k / 4) * .25, .05, .05, .02, k % 2 ? '#b03a2a' : '#2a2a2a', look('wood', {segments: 10}));
    cone(9.0, .82, -3.6, .07, .06, .1, '#f2f0ea', look('stone', {segments: 10}));
    slab(12.2, 13.8, .42, .48, -1.3, -.7, '#7c6450', solid('wood')); api.seat(13, -1, Math.PI, .48);
    for (const x of [12.35, 13.65]) box(x, .21, -1, .08, .42, .5, '#5b5246', look('metal'));
  }

  // ---------- The Cai family courtyard house (三合院) ----------
  {
    const id = 'cai', roof = id, brick = '#a65a42', white = '#e6dfd0', tile = '#9b4a33';
    function gable(x0, x1, z0, z1, y0, rise, alongX, col = tile, r = roof) {
      const v = alongX
        ? [[x0 - .5, y0, z0 - .5], [x1 + .5, y0, z0 - .5], [x1 + .5, y0 + rise, (z0 + z1) / 2], [x0 - .5, y0 + rise, (z0 + z1) / 2], [x0 - .5, y0, z1 + .5], [x1 + .5, y0, z1 + .5]]
        : [[x0 - .5, y0, z0 - .5], [x0 - .5, y0, z1 + .5], [(x0 + x1) / 2, y0 + rise, z1 + .5], [(x0 + x1) / 2, y0 + rise, z0 - .5], [x1 + .5, y0, z0 - .5], [x1 + .5, y0, z1 + .5]];
      mesh(v.flat(), [0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4, 0, 2, 1, 0, 3, 2, 3, 5, 2, 3, 4, 5], col, {material: 'rooftile', roof: r});
      const ends = alongX ? [[x0, x0], [x1, x1]] : [[z0, z0], [z1, z1]];
      for (const [e] of ends) {
        if (alongX) mesh([e, y0, z0, e, y0 + rise, (z0 + z1) / 2, e, y0, z1], [0, 1, 2, 0, 2, 1], brick, {material: 'brick', roof: r});
        else mesh([x0, y0, e, (x0 + x1) / 2, y0 + rise, e, x1, y0, e], [0, 1, 2, 0, 2, 1], brick, {material: 'brick', roof: r});
      }
      if (alongX) rod([x0 - .5, y0 + rise + .05, (z0 + z1) / 2], [x1 + .5, y0 + rise + .05, (z0 + z1) / 2], .12, .12, '#8a3c2a', 'stone', 6);
      else rod([(x0 + x1) / 2, y0 + rise + .05, z0 - .5], [(x0 + x1) / 2, y0 + rise + .05, z1 + .5], .12, .12, '#8a3c2a', 'stone', 6);
    }
    // Main hall faces the courtyard to the south.
    wall('x', -37, -54, -40, 0, 3.6, .3, brick, [], {material: 'brick'});
    wall('x', -28, -54, -40, 0, 3.6, .3, brick, [{a: -47.9, b: -46.1, lo: 0, hi: 2.6}, {a: -51.8, b: -50.2, lo: 1, hi: 2.2, glass: '#7c8a82'}, {a: -43.8, b: -42.2, lo: 1, hi: 2.2, glass: '#7c8a82'}], {material: 'brick'});
    for (const x of [-53.85, -40.15]) wall('z', x, -37, -28, 0, 3.6, .3, brick, [], {material: 'brick'});
    gable(-54, -40, -37, -28, 3.6, 2.2, true);
    slab(-53.7, -40.3, .01, .03, -36.85, -28.15, '#a88d74', look('stone'));
    slab(-53.7, -40.3, 3.45, 3.5, -36.85, -28.15, '#5c4a3a', look('wood', {roof}));
    slab(-48.4, -45.6, 2.6, 3.1, -27.98, -27.9, '#b23b2c', look('fabric'));
    // Ancestral altar, an eight-immortals table, chairs, a sideboard with a TV, a desk.
    slab(-49.4, -44.6, 0, 1.2, -36.8, -36, '#7a3424', solid('wood'));
    slab(-48.4, -45.6, 1.2, 2.1, -36.8, -36.6, '#4e2b20', look('wood'));
    for (let k = 0; k < 3; k++) box(-47.6 + k * .8, 1.5, -36.4, .22, .52, .06, '#c99a3d', look('wood'));
    ellipsoid(-47, 3.0, -35.8, .24, .3, .24, '#c4362a', look('fabric', {segments: 10}));
    table(-45.4, -33.2, 1.0, 1.0, .82, '#6b4a33', '#5a3f2c');
    for (const [x, z, h] of [[-46.3, -33.2, Math.PI / 2], [-44.5, -33.2, -Math.PI / 2]]) chair(x, z, h, '#5d4030');
    chair(-48.8, -31.9, Math.PI / 2, '#5d4030');
    slab(-53.5, -52.2, 0, .8, -35.5, -33, '#6e5a46', solid('wood'));
    box(-52.85, 1.05, -34.2, .1, .42, .62, '#2a2d2e', look('metal'));
    table(-51.2, -33.6, 1.1, .6, .76, '#8a6c52');
    slab(-41.2, -40.4, 0, 2, -36.6, -34.8, '#7b5d45', solid('wood'));
    slab(-42.6, -41.8, 1.4, 2.0, -36.82, -36.78, '#e8e3d2', look('fabric'));
    api.room(id, -53.7, -40.3, -36.85, -28.15);
    // Two wings frame the yard; their doors stay shut.
    for (const [x0, x1, inner, face] of [[-58, -54, -54.15, -53.98], [-40, -36, -39.85, -40.02]]) {
      wall('x', -17, x0, x1, 0, 3.2, .3, brick, [{a: x0 + 1, b: x1 - 1, lo: 1, hi: 2.1, glass: '#7c8a82'}], {material: 'brick'});
      wall('x', -28, x0, x1, 0, 3.2, .3, brick, [], {material: 'brick'});
      for (const x of [x0 + .15, x1 - .15]) wall('z', x, -28, -17, 0, 3.2, .3, brick, x === inner ? [{a: -25.4, b: -24, lo: 1, hi: 2.1, glass: '#7c8a82'}] : [], {material: 'brick'});
      gable(x0, x1, -28, -17, 3.2, 1.6, false, tile, undefined);
      slab(Math.min(face, face + (face > inner ? .05 : -.05)), Math.max(face, face + (face > inner ? .05 : -.05)), 0, 2.3, -22.6, -21.4, '#7b5d45', look('wood'));
    }
    // Courtyard: red-brick paving, drying trays, a water jar, laundry, a scooter, chickens' coop.
    slab(-53, -41, .002, .022, -28, -15.5, '#b0705a', look('brick'));
    for (let z = -28; z < -15.5; z += .6) slab(-53, -41, .023, .025, z, z + .02, '#8f5846', look('stone'));
    for (let k = 0; k < 3; k++) {
      cone(-50 + k * 1.3, .45, -18.6, .52, .52, .04, '#b59a6a', look('wood', {segments: 16}));
      for (let j = 0; j < 9; j++) ellipsoid(-50 + k * 1.3 + (rnd() - .5) * .7, .5, -18.6 + (rnd() - .5) * .7, .09, .03, .06, k ? '#e8e0c8' : '#d5b45f', look('fabric', {segments: 6}));
      box(-50 + k * 1.3, .22, -18.6, .1, .44, .1, '#6c5a43', look('wood'));
    }
    cone(-42.2, .4, -26.6, .38, .3, .8, '#5c3d2d', solid('stone', {segments: 14}));
    rod([-52.4, 1.9, -24], [-42.6, 1.9, -24], .02, .02, '#c2c0b8');
    for (let k = 0; k < 7; k++) slab(-51.6 + k * 1.3, -51.0 + k * 1.3, 1.2, 1.88, -24.02, -23.98, pick(['#d9d4c6', '#7d93ab', '#b86b5a', '#e8dfa8']), look('fabric'));
    for (const x of [-52.4, -42.6]) box(x, 1, -24, .08, 2, .08, '#7a6b58', solid('wood'));
    slab(-44.8, -43.6, .42, .48, -27.5, -26.9, '#6b5a46', solid('wood')); api.seat(-44.2, -27.2, 0, .48);
    scooter(-41.8, -19.5, 0, '#8f1f24');
    slab(-52.8, -51, 0, 1.1, -27.6, -26, '#7b6b55', solid('wood'));
    for (let k = 0; k < 8; k++) slab(-52.8 + k * .25, -52.76 + k * .25, 0, 1.1, -26.02, -25.98, '#3f3d38', look('metal'));
    pot(-48.6, -16.6, 1.2); pot(-45.4, -16.6, 1.2);
  }

  // ---------- Brewery (酒坊) ----------
  {
    const id = 'brewery', roof = id, tone = BL.brewery.tone;
    wall('x', -34, 24, 38, 0, 3.6, .25, tone);
    wall('x', -22, 24, 38, 0, 3.6, .25, tone, [{a: 30, b: 32, lo: 0, hi: 2.6}, {a: 25, b: 28, lo: 1, hi: 2.2, glass: '#8d9e9c'}, {a: 34, b: 37, lo: 1, hi: 2.2, glass: '#8d9e9c'}]);
    for (const x of [24.1, 37.9]) wall('z', x, -34, -22, 0, 3.6, .2, tone, [{a: -30, b: -27, lo: 1.2, hi: 2.2, glass: '#8d9e9c'}]);
    const v = [[23.5, 3.6, -34.6], [38.5, 3.6, -34.6], [38.5, 4.6, -28], [23.5, 4.6, -28], [23.5, 3.6, -21.4], [38.5, 3.6, -21.4]];
    mesh(v.flat(), [0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4, 0, 2, 1, 0, 3, 2, 3, 5, 2, 3, 4, 5], '#8b9796', {material: 'metal', roof});
    for (const x of [24.1, 37.9]) mesh([x, 3.6, -34, x, 4.6, -28, x, 3.6, -22], [0, 1, 2, 0, 2, 1], tone, {material: 'stone', roof});
    slab(24.3, 37.7, .01, .03, -33.8, -22.2, '#9a958a', look('stone'));
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
      const x = 25.4 + k * 1.15, z = -32.8 + r * 1.2;
      cone(x, .38, z, .38, .3, .76, '#6e4a32', solid('stone', {segments: 14}));
      ellipsoid(x, .78, z, .3, .12, .3, '#5e3e2a', look('stone', {segments: 12}));
      cone(x, .9, z, .17, .17, .14, '#c23f2c', look('fabric', {segments: 10}));
    }
    cone(29, .7, -29.8, .7, .7, 1.4, '#9aa09d', solid('metal', {segments: 18}));
    cone(29, 1.55, -29.8, .62, .3, .4, '#8c918e', look('metal', {segments: 18}));
    slab(33.2, 34.4, 0, .9, -27.4, -25.6, '#8a7458', solid('wood'));
    shelf(36.4, -31.4, 2.2, .45, 2.0, -Math.PI / 2, false, '#6e5c46');
    for (let k = 0; k < 24; k++) cone(36.62, .4 + (k % 4) * .48, -32.4 + Math.floor(k / 4) * .36, .05, .05, .3, pick(['#3f6a4a', '#7a5a2c', '#d8d2c0']), look('glass', {segments: 8}));
    for (let k = 0; k < 5; k++) slab(26 + k * .62, 26.55 + k * .62, 0, .45, -23.6, -22.8, '#d9cfb2', look('fabric'));
    sign('x', -21.87, 1, 28.2, 33.8, 2.65, 3.4, '#7b2a20', '#f0e4c8', roof, signText.brewery);
    api.room(id, 24.25, 37.75, -33.8, -22.2);
  }
  // Yi-jun's desk, laptop stand and books inside her family house.
  {
    const b = BL.yijun;
    table(44.4, -29.4, 1.4, .7, .76, '#bba98d');
    chair(44.4, -28.6, Math.PI, '#4c5563');
    shelf(50.6, -30.6, 1.6, .4, 2.0, -Math.PI / 2, true, '#7a6a55');
    slab(47, 50, 0, .45, -31.6, -30.2, '#6f7f8a', solid('fabric')); slab(47, 50, .45, .9, -31.6, -31.3, '#6f7f8a', look('fabric'));
    slab(45.6, 47.6, 1.5, 2.4, -31.88, -31.84, '#e2dccb', look('fabric'));
    void b;
  }

  // ---------- Harbor works ----------
  {
    // Auction shed: concrete floor, steel columns, a pitched sheet roof.
    const x0 = -32, x1 = -14, z0 = 16, z1 = 26;
    slab(x0, x1, .02, .06, z0, z1, '#a19f97', look('stone'));
    for (const x of [x0 + .3, (x0 + x1) / 2, x1 - .3]) for (const z of [z0 + .3, z1 - .3]) rod([x, 0, z], [x, 4.5, z], .12, .12, '#5b7f86', 'metal', 10), api.block(x, z, .3, .3);
    const v = [[x0 - .6, 4.4, z0 - .6], [x1 + .6, 4.4, z0 - .6], [x1 + .6, 5.6, (z0 + z1) / 2], [x0 - .6, 5.6, (z0 + z1) / 2], [x0 - .6, 4.4, z1 + .6], [x1 + .6, 4.4, z1 + .6]];
    mesh(v.flat(), [0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4, 0, 2, 1, 0, 3, 2, 3, 5, 2, 3, 4, 5], '#6f9297', {material: 'metal'});
    for (let k = 0; k < 10; k++) for (let j = 0; j < 2; j++) crate(-30 + k * 1.1, j * .3, 21 + (k % 3) * .5, pick(['#3f78a8', '#c24b3a', '#3f8a5a']));
    for (let k = 0; k < 8; k++) foam(-20 + (k % 4) * .75, Math.floor(k / 4) * .34, 22.8 + (k % 2) * .1);
    table(-23, 18.8, 1.6, .7, .8, '#8a8e8a', '#555', {material: 'metal'});
    box(-23.4, .95, 18.8, .4, .3, .3, '#e2e0d8', look('metal'));
    slab(-30.4, -27.6, 0, .9, 22.6, 24.2, '#d6d8d4', solid('metal'));
    slab(-30.4, -27.6, .9, 1.0, 22.5, 24.3, '#9aa2a2', look('metal'));
    // Net shed with floats and coiled rope.
    wall('x', 21, -45, -38, 0, 2.8, .25, '#b8b2a3');
    wall('x', 28, -45, -38, 0, 2.8, .25, '#b8b2a3');
    wall('z', -44.9, 21, 28, 0, 2.8, .25, '#b8b2a3');
    slab(-45.4, -37.6, 2.8, 2.95, 20.6, 28.4, '#7f8b8b', look('metal'));
    for (let k = 0; k < 14; k++) ellipsoid(-44 + (k % 5) * .4, .2 + Math.floor(k / 5) * .3, 22 + (k % 3) * .4, .17, .17, .17, '#e0802f', look('fabric', {segments: 8}));
    for (let k = 0; k < 4; k++) ellipsoid(-43.4 + k * .9, .25, 26.4, .55, .25, .55, pick(['#2f6a5f', '#3c7a6b', '#4f5d6a']), look('fabric', {segments: 10}));
    cone(-41.6, .2, 24.6, .2, .18, .4, '#3b6f9c', solid('fabric', {segments: 10})); api.seat(-41.5, 24.5, Math.PI / 2, .42);
    // Nets spread on the quay to be mended.
    for (let k = 0; k < 3; k++) ellipsoid(-27 + k * 1.6, .06, 27.6, 1.1, .08, .7, '#2f5f58', look('fabric', {segments: 10}));
    // Boats moored along the quay. buildHarborBoat draws at its own origin, so wrap the writer.
    function moved(ox, oz, rot) {
      const c = Math.cos(rot), s = Math.sin(rot), X0 = 6.4, Z0 = 21.2;
      const at = (x, z) => [ox + (x - X0) * c + (z - Z0) * s, oz - (x - X0) * s + (z - Z0) * c];
      return {
        box(x, y, z, w, h, d, col, opt = {}) { const [a, b] = at(x, z); box(a, y, b, w, h, d, col, {...opt, ry: (opt.ry || 0) + rot, collision: false}); },
        cone(x, y, z, rb, rt, h, col, opt = {}) { const [a, b] = at(x, z); cone(a, y, b, rb, rt, h, col, {...opt, ry: (opt.ry || 0) + rot, collision: false}); },
        ellipsoid(x, y, z, rx, ry, rz, col, opt = {}) { const [a, b] = at(x, z); ellipsoid(a, y, b, rx, ry, rz, col, {...opt, ry: (opt.ry || 0) + rot, collision: false}); },
        mesh(v, i, col, opt = {}) { const out = []; for (let k = 0; k < v.length; k += 3) { const [a, b] = at(v[k], v[k + 2]); out.push(a, v[k + 1], b); } mesh(out, i, col, {...opt}); }
      };
    }
    if (window.buildHarborBoat) {
      window.buildHarborBoat(moved(-30, 33.2, 0));
      window.buildHarborBoat(moved(-12, 33.4, Math.PI));
      window.buildHarborBoat(moved(-40, 40, Math.PI / 2 + .1));
    }
  }

  // ---------- Bus stop, school, shrine, farm and fish ponds ----------
  {
    slab(4.4, 7.6, 2.4, 2.5, -44.2, -42.6, '#7b8d8f', look('metal'));
    slab(4.4, 7.6, 0, 2.4, -42.7, -42.6, '#b7c9cb', look('glass'));
    for (const x of [4.45, 7.55]) box(x, 1.2, -43.4, .07, 2.4, .07, '#4f5b5c', look('metal'));
    slab(4.8, 7.2, .42, .47, -43, -42.7, '#9a8c74', solid('wood')); api.seat(6, -43.2, Math.PI, .47);
    rod([8.2, 0, -44.2], [8.2, 2.6, -44.2], .04, .04, '#6c7572'); slab(7.9, 8.5, 2.2, 2.6, -44.25, -44.15, '#2f6a9f', look('metal'));
  }
  {
    const x0 = -28, x1 = -15, z0 = -41, z1 = -34, tone = '#e1d9c8';
    for (const z of [z0, z1]) wall('x', z, x0, x1, 0, 3.4, .25, tone, Array.from({length: 4}, (_, k) => ({a: x0 + 1.2 + k * 3.1, b: x0 + 3 + k * 3.1, lo: 1, hi: 2.6, glass: '#9db0b3'})));
    for (const z of [z0, z1]) wall('x', z, x0, x1, 3.4, 6.8, .26, tone, Array.from({length: 4}, (_, k) => ({a: x0 + 1.2 + k * 3.1, b: x0 + 3 + k * 3.1, lo: 4.3, hi: 5.9, glass: '#9db0b3'})));
    for (const x of [x0, x1]) wall('z', x, z0, z1, 0, 6.8, .25, tone);
    slab(x0 - .3, x1 + .3, 6.8, 7.1, z0 - .3, z1 + .3, '#b9b3a4', look('stone'));
    slab(x0, x1, 3.3, 3.5, z1, z1 + 1.6, tone, look('stone'));
    for (let x = x0 + .4; x < x1; x += 3.1) box(x, 1.65, z1 + 1.4, .3, 3.3, .3, '#c9c0ae', solid('stone'));
    slab(x0, x1, 4.3, 4.4, z1 + 1.5, z1 + 1.6, '#8d9b8f', look('metal'));
    rod([-16, 0, -30], [-16, 8, -30], .05, .03, '#c7c5bd');
    slab(-15.95, -14.9, 7.0, 7.7, -30.02, -29.98, '#d6584a', look('fabric', {wind: true}));
    slab(-28, -15, .001, .015, -32.4, -22, '#b98a67', look('ground'));
    // The yard's running track (操場): two red lanes round a small grass infield.
    stadium(-21.5, -27.2, 1.6, 3, 4.6, .018, '#b5523e');
    stadium(-21.5, -27.2, 1.6, 0, 3, .017, '#7f9a55', 'grass');
    for (const r of [3, 3.8, 4.6]) stadium(-21.5, -27.2, 1.6, r - .03, r + .03, .023, '#eee9dc');
    for (let x = -28; x <= -15; x += 1.6) if (x < -23 || x > -20) box(x, .6, -22, .05, 1.2, .05, '#55706c', look('metal'));
    slab(-28, -23, 1.15, 1.2, -22.03, -21.97, '#55706c', look('metal')); slab(-20, -15, 1.15, 1.2, -22.03, -21.97, '#55706c', look('metal'));
    api.block(-25.5, -22, 5, .3); api.block(-17.5, -22, 5, .3);
    for (const x of [-28, -15]) api.block(x, -27.2, .3, 10.4);
  }
  {
    // Earth god shrine at the corner of the fields.
    slab(54.8, 57.2, 0, 1.6, -42.4, -40.8, '#b33c2c', solid('stone'));
    slab(54.6, 57.4, 1.6, 1.75, -42.6, -40.6, '#3f6e5c', look('stone'));
    ellipsoid(56, 2.0, -41.6, .9, .35, .7, '#a3402e', look('stone', {segments: 10}));
    slab(55.4, 56.6, .6, 1.3, -40.81, -40.78, '#2c2420', look('stone'));
    cone(56, .55, -39.8, .2, .25, .3, '#7d6a4a', look('metal', {segments: 12}));
  }
  {
    // Rice paddies with raised bunds; the flooded plots block walking, the bunds do not.
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
      const x0 = 58.6 + i * 11, x1 = x0 + 9.8, z0 = -44 + j * 9.4, z1 = z0 + 8.2;
      // Shallow water over mud, a little above the surrounding ground so it reads as flooded.
      slab(x0, x1, .02, .06, z0, z1, '#4f6658', look('water'));
      api.nogo?.(x0 + .12, x1 - .12, z0 + .12, z1 - .12);
      for (let r = z0 + .35; r < z1 - .2; r += .55) for (let c = x0 + .3; c < x1 - .2; c += .5)
        if (rnd() < .93) tuft(c + (rnd() - .5) * .08, r + (rnd() - .5) * .08, .5 + rnd() * .12, 4, .05, pick(['#7aa04a', '#6f9644', '#86a852']));
      // Raised earth bunds around each plot.
      for (const [a, b, c, d] of [[x0 - .5, x1 + .5, z0 - .5, z0], [x0 - .5, x1 + .5, z1, z1 + .5], [x0 - .5, x0, z0, z1], [x1, x1 + .5, z0, z1]])
        slab(a, b, 0, .14, c, d, '#7d7451', look('ground'));
    }
    slab(58, 82, -.02, .01, -44.6, -6.4, '#867f58', look('ground'));
    // Farm shed and tools.
    wall('x', -6, 60, 66, 0, 2.6, .2, '#9d9e96'); wall('z', 65.9, -6, -1, 0, 2.6, .2, '#9d9e96');
    slab(59.6, 66.4, 2.6, 2.7, -6.4, -.6, '#83908f', look('corrugated'));
    box(60.1, 1.3, -1, .1, 2.6, .1, '#6b6b64', solid('metal'));
    slab(61.8, 63, .42, .47, -4, -3.2, '#8a7b62', solid('wood')); api.seat(62.4, -3.6, -Math.PI / 2, .47);
    rod([64.8, 0, -5.6], [65.2, 1.6, -5.7], .02, .02, '#7a6448', 'wood', 5); rod([65.3, 0, -5.6], [65.5, 1.5, -5.7], .02, .02, '#7a6448', 'wood', 5);
    cone(63.6, .4, -5.4, .3, .3, .8, '#3f6d9a', look('fabric', {segments: 10}));
  }
  {
    // Fish ponds (魚塭) with concrete rims and paddlewheel aerators.
    for (const [z0, z1] of [[-30, -10]]) {
      slab(-80, -62, -.5, -.48, z0, z1, '#56786f', look('water'));
      slab(-80.3, -80, -.6, 0, z0 - .3, z1 + .3, '#a3a093', look('stone'));
      slab(-80, -62, -.6, 0, z0 - .3, z0, '#a3a093', look('stone'));
      slab(-80, -62, -.6, 0, z1, z1 + .3, '#a3a093', look('stone'));
      slab(-62, -61.7, -.6, 0, z0, z1, '#a3a093', look('stone'));
      api.nogo?.(-80, -62, z0, z1);
      for (const [x, z] of [[-74, z0 + 6], [-68, z1 - 5]]) {
        box(x, -.35, z, 1.4, .25, .6, '#e6e2d6', look('fabric'));
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6; box(x + .9, -.4 + Math.sin(a) * .35, z + Math.cos(a) * .35, .1, .24, .1, '#d14a3a', look('metal')); }
      }
    }
    wall('x', -38, -70, -64, 0, 2.5, .2, '#a6a394'); wall('z', -69.9, -38, -33, 0, 2.5, .2, '#a6a394');
    slab(-70.4, -63.6, 2.5, 2.6, -38.4, -32.6, '#7f8b88', look('corrugated'));
    slab(-67.2, -66, .42, .47, -36, -35.2, '#8a7b62', solid('wood')); api.seat(-66.5, -35.6, Math.PI / 2, .47);
    for (let k = 0; k < 6; k++) slab(-69.6, -68.8, k * .22, k * .22 + .2, -37.6, -36.6, '#d6c79a', look('fabric'));
  }

  // ---------- Benches by the shore and the street ----------
  // The two on the beach stand on the sloping sand, on legs.
  for (const [x, z, h] of [[24, 30.5, 0], [44, 30.8, 0]]) {
    const g = window.villageGround?.(x, z) || 0;
    slab(x - 1, x + 1, g + .42, g + .47, z - .25, z + .25, '#8a7b62', solid('wood'));
    slab(x - 1, x + 1, g + .5, g + .9, z - .3, z - .26, '#8a7b62', look('wood'));
    for (const dx of [-.85, .85]) { slab(x + dx - .05, x + dx + .05, g - .05, g + .42, z - .22, z + .22, '#6f6250', look('wood')); slab(x + dx - .04, x + dx + .04, g + .47, g + .5, z - .3, z - .24, '#6f6250', look('wood')); }
    api.seat(x, z, h, g + .47);
  }
  // Inn breakfast table seat, clinic waiting seats and other places to sit inside.
  for (const id of ['inn.table', 'clinic.wait1', 'clinic.wait2', 'clinic.desk', 'clinic.patient', 'hall.office', 'hall.read1', 'hall.read2', 'yijun.desk', 'cai.chair', 'temple.keeper', 'sundry.stool', 'noodle.t1', 'noodle.t2', 'noodle.t3', 'noodle.t4', 'noodle.t5']) {
    const s = L.spots[id]; api.seat(s.x, s.z, s.heading, .46);
  }

  // ---------- Utility poles, wires, street lamps ----------
  {
    const poles = [];
    for (let x = -62; x <= 62; x += 18) poles.push([x, 2.5]);
    for (const [x, z] of poles) {
      rod([x, 0, z], [x, 8.2, z], .14, .1, '#a9a69c', 'stone', 10); api.block(x, z, .32, .32);
      slab(x - .9, x + .9, 7.6, 7.72, z - .05, z + .05, '#5f625e', look('metal'));
      cone(x + .5, 6.9, z, .22, .22, .6, '#7e8480', look('metal', {segments: 10}));
      rod([x, 6.2, z], [x, 6.4, z + 1.6], .03, .03, '#5f625e');
      box(x, 6.3, z + 1.7, .3, .08, .5, '#5f625e', look('metal'));
      box(x, 6.24, z + 1.7, .24, .03, .42, '#fff1d6', look('lamp')); lamps.push([x, 6.0, z + 1.7, 2.4]);
    }
    for (let k = 0; k + 1 < poles.length; k++) for (const dx of [-.8, -.3, .3, .8]) {
      const [a, z] = poles[k], [b] = poles[k + 1], sag = .45, n = 6;
      for (let j = 0; j < n; j++) {
        const f0 = j / n, f1 = (j + 1) / n, y0 = 7.72 - sag * Math.sin(Math.PI * f0), y1 = 7.72 - sag * Math.sin(Math.PI * f1);
        rod([a + (b - a) * f0, y0, z + dx * .05], [a + (b - a) * f1, y1, z + dx * .05], .012, .012, '#262826', 'metal', 4);
      }
    }
  }

  // ---------- Trees, palms, bamboo and shrubs ----------
  function palm(x, z, h, betel = false) { onSand(x, z, () => palmAt(x, z, h, betel)); }
  function palmAt(x, z, h, betel) {
    const lean = (rnd() - .5) * .5, top = [x + lean, h, z + (rnd() - .5) * .5];
    rod([x, 0, z], top, betel ? .12 : .2, betel ? .1 : .15, betel ? '#8f8f78' : '#7d6a55', 'wood', 8);
    for (let k = 0; k < (betel ? 7 : 9); k++) {
      const a = k * TAU / (betel ? 7 : 9) + rnd() * .3, len = betel ? 1.6 : 2.8, droop = betel ? .5 : 1.2;
      const mid = [top[0] + Math.cos(a) * len * .5, top[1] + .25, top[2] + Math.sin(a) * len * .5], end = [top[0] + Math.cos(a) * len, top[1] - droop, top[2] + Math.sin(a) * len];
      const side = [-Math.sin(a) * .35, 0, Math.cos(a) * .35];
      mesh([...top, ...mid.map((v, i) => v + side[i]), ...end, ...mid.map((v, i) => v - side[i])], [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], pick(['#5b7a3d', '#4e6d35', '#668542']), {material: 'leaf', wind: true});
    }
    if (betel) for (let k = 0; k < 3; k++) ellipsoid(top[0] + (rnd() - .5) * .2, h - .5 - k * .1, top[2] + (rnd() - .5) * .2, .12, .16, .12, '#7a8a3a', look('leaf', {segments: 6}));
    api.block(x, z, .4, .4);
  }
  // A running track: two straights joined by semicircles, so every lane keeps its width. (cx, cz) is the
  // center, L half the length of each straight, r0 and r1 the inner and outer distance from the center line.
  // With r0 = 0 it fills the infield.
  function stadium(cx, cz, L, r0, r1, y, col, material = 'paving') {
    const v = [], idx = [], n = 24, pts = [];
    for (const [ox, a0] of [[L, -Math.PI / 2], [-L, Math.PI / 2]]) for (let k = 0; k <= n; k++) pts.push([cx + ox, a0 + k / n * Math.PI]);
    for (const [x, a] of pts) { const c = Math.cos(a), s = Math.sin(a); v.push(x + c * r0, y, cz + s * r0, x + c * r1, y, cz + s * r1); }
    for (let k = 0; k < pts.length; k++) { const a = 2 * k, b = 2 * ((k + 1) % pts.length); idx.push(a, a + 1, b + 1, a, b + 1, b, a, b + 1, a + 1, a, b, b + 1); }
    mesh(v, idx, col, look(material));
  }
  function broadTree(x, z, h) { onSand(x, z, () => broadTreeAt(x, z, h)); }
  function broadTreeAt(x, z, h) {
    rod([x, 0, z], [x + (rnd() - .5) * .6, h * .45, z + (rnd() - .5) * .6], .22, .16, '#6a5d4b', 'wood', 9);
    for (let k = 0; k < 9; k++) {
      const a = rnd() * TAU, r = rnd() * h * .3;
      ellipsoid(x + Math.cos(a) * r, h * (.55 + rnd() * .3), z + Math.sin(a) * r, h * (.18 + rnd() * .1), h * (.14 + rnd() * .08), h * (.18 + rnd() * .1), pick(['#486538', '#53703e', '#3f5b31', '#5d7a45']), look('leaf', {segments: 9, wind: true}));
    }
    api.block(x, z, .45, .45);
  }
  function bamboo(x, z) {
    for (let k = 0; k < 14; k++) {
      const a = rnd() * TAU, r = rnd() * .9, h = 5 + rnd() * 3, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r;
      rod([bx, 0, bz], [bx + (rnd() - .5) * 1.4, h, bz + (rnd() - .5) * 1.4], .04, .03, '#7f9a52', 'wood', 5, true);
      ellipsoid(bx + (rnd() - .5) * 1.2, h * .8, bz + (rnd() - .5) * 1.2, .8, 1.3, .8, pick(['#6b8a3f', '#5f7d39']), look('leaf', {segments: 7, wind: true}));
    }
    api.block(x, z, 1.8, 1.8);
  }
  // A clump of thin leaf blades leaning out from one root: rice seedlings, grass.
  function tuft(x, z, h, n, spread, col) {
    const v = [], idx = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + rnd() * .8, lean = spread * (.5 + rnd()), w = .012 + rnd() * .01, ca = Math.cos(a), sa = Math.sin(a);
      const b = v.length / 3, hh = h * (.75 + rnd() * .35);
      v.push(x - sa * w, 0, z + ca * w, x + sa * w, 0, z - ca * w, x + ca * lean, hh, z + sa * lean);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 1);
    }
    if (!indoors(x, z)) mesh(v, idx, col, {material: 'leaf', wind: true});
  }
  function shrub(x, z, s = 1) { onSand(x, z, () => { const col = pick(['#4f6b3d', '#5a7643', '#476236']); if (!indoors(x, z)) ellipsoid(x, .45 * s, z, .7 * s, .55 * s, .7 * s, col, look('leaf', {segments: 9, wind: true})); }); }
  for (const [x, z] of [[11, 31], [16, 33], [30, 33.5], [38, 32], [56, 33], [64, 31], [72, 34]]) palm(x, z, 6.5 + rnd() * 2.5);
  for (const [x, z] of [[-60, -40], [-62, -36], [-36, -40], [52, -36], [50, -40], [40, -38], [-8, -36], [62, -55], [70, -55], [76, -55]]) palm(x, z, 7 + rnd() * 3, true);
  for (const [x, z] of [[-62, -24], [-27.1, -22.9], [20, -38], [58, -2.5], [-70, 24], [-56, 26], [70, 20], [-15.9, -22.9], [12.5, -26], [-66, -44], [44, -14], [-8, -42.5]]) broadTree(x, z, 6 + rnd() * 3);
  for (const [x, z] of [[-60, -18], [-35.5, -12], [40, -24], [-76, -40], [78, -2]]) bamboo(x, z);
  for (let k = 0; k < 40; k++) { const x = -80 + rnd() * 160, z = -60 + rnd() * 8; if (Math.abs(x - 6) > 4 && (x < 14.5 || x > 33.5) && (x < -36.5 || x > -19.5)) shrub(x, z, .8 + rnd() * .6); }
  for (let k = 0; k < 46; k++) { const x = -80 + rnd() * 160, z = -75 + rnd() * 3; if (x < 14.5 || x > 33.5) shrub(x, z, 1 + rnd() * .8); }
  for (const [x, z] of [[-37.4, -14.6], [11, -11.6], [37, -12], [57, -12], [-10.5, -20], [-10.5, -26], [20.5, -30], [-58.5, -11]]) shrub(x, z, .9 + rnd() * .5);
  // Bougainvillea spilling over walls and arcades, and weeds where walls meet the ground.
  function bougainvillea(x, y, z, w) {
    for (let k = 0; k < 16; k++) ellipsoid(x + (rnd() - .5) * w, y - rnd() * 1.1, z + (rnd() - .5) * .5, .22 + rnd() * .2, .16 + rnd() * .14, .2, pick(['#c2307a', '#d2418a', '#a8295f', '#4f6b3d', '#5d7a45']), look('leaf', {segments: 7, wind: true}));
  }
  for (const [x, y, z, w] of [[-46, 3.4, 9.7, 3], [50, 3.6, 9.7, 2.4], [-26, 3.6, 2.3, 2.2], [40, 3.5, 2.3, 2.4], [-44.6, 3.4, -15.9, 2.6], [32.6, 3.2, -21.6, 2], [16.4, 1.3, -52.5, 1.6]]) bougainvillea(x, y, z, w);
  for (const b of Object.values(BL)) {
    if (!b.floors && !b.room) continue;
    for (let k = 0; k < 7; k++) {
      const along = rnd(), side = Math.floor(rnd() * 4);
      const x = side < 2 ? b.x0 + (b.x1 - b.x0) * along : side === 2 ? b.x0 - .15 : b.x1 + .15;
      const z = side >= 2 ? b.z0 + (b.z1 - b.z0) * along : side === 0 ? b.z0 - .15 : b.z1 + .15;
      tuft(x, z, .14 + rnd() * .16, 5, .1, pick(['#6f8446', '#7c8d4f', '#657a40', '#5c7038']));
    }
  }
  // Grass tufts in the open ground.
  for (let k = 0; k < 900; k++) {
    const x = -80 + rnd() * 160, z = -74 + rnd() * 100;
    const busy = (x > 15 && x < 33 && z < -52) || (x > -37 && x < -19 && z < -52) || (z > 1 && z < 23) || (x > -13 && x < 17 && z > -31 && z < 3) || (x > -59 && x < -35 && z > -39 && z < -15) || (x > 57 && z > -45 && z < -6) || (x < -61 && z > -31 && z < 15) || (z > -53 && z < -43);
    if (busy) continue;
    tuft(x, z, .22 + rnd() * .22, 6, .16, pick(['#6f8446', '#7c8d4f', '#657a40', '#8a9257']));
  }
  // Distant hills behind the village.
  for (let k = 0; k < 14; k++) {
    const x = -320 + k * 50 + rnd() * 20, z = -330 - rnd() * 90, h = 40 + rnd() * 60;
    ellipsoid(x, 0, z, 60 + rnd() * 40, h, 50 + rnd() * 30, pick(['#5d7457', '#61795c', '#57705a', '#68805f']), look('leaf', {segments: 14}));
  }
  ellipsoid(260, -2, 200, 60, 18, 26, '#6b7f66', look('leaf', {segments: 12}));

  // ---------- 朱教授's house: a Japanese-era timber dormitory behind a stone garden wall ----------
  {
    const id = 'prof', roof = id, wood = '#5c4636', dark = '#3b2d23', plaster = '#e2d9c6', tile = '#383b3f', glassC = '#c7d1cd';
    const x0 = 18, x1 = 30, z0 = -66, z1 = -57, eave = 2.4, top = 3.05;
    // Stone footing around the base, weatherboard walls, a plaster band under the eaves.
    for (const [a, b, c, d] of [[x0 - .12, x1 + .12, z1 - .02, z1 + .12], [x0 - .12, x1 + .12, z0 - .12, z0 + .02], [x0 - .12, x0 + .02, z0, z1], [x1 - .02, x1 + .12, z0, z1]])
      slab(a, b, 0, .42, c, d, '#8a877d', look('stone'));
    const win = (a, b, lo = .85, hi = 2.1) => ({a, b, lo, hi, glass: glassC, frame: dark});
    wall('x', z1, x0, x1, 0, eave, .16, wood, [win(18.7, 22.3), {a: 23.2, b: 24.8, lo: 0, hi: 2.25}, win(25.7, 29.3)]);
    wall('x', z0, x0, x1, 0, eave, .16, wood, [win(19.4, 21.2, 1.55, 2.25)]);
    wall('z', x0, z0, z1, 0, eave, .16, wood, [win(-63.7, -60.7)]);
    wall('z', x1, z0, z1, 0, eave, .16, wood);
    wall('x', z1, x0, x1, eave, top, .16, plaster); wall('x', z0, x0, x1, eave, top, .16, plaster);
    wall('z', x0, z0, z1, eave, top, .16, plaster); wall('z', x1, z0, z1, eave, top, .16, plaster);
    // Weatherboard lines where the walls are unbroken.
    for (let y = .5; y < eave; y += .21) {
      slab(x0 - .1, x0 - .085, y, y + .025, z0, -63.75, dark, look('wood')); slab(x0 - .1, x0 - .085, y, y + .025, -60.65, z1, dark, look('wood'));
      slab(x1 + .085, x1 + .1, y, y + .025, z0, z1, dark, look('wood'));
      slab(21.25, x1, y, y + .025, z0 - .1, z0 - .085, dark, look('wood'));
      if (y < .85 || y > 2.12) { slab(x0, 23.15, y, y + .025, z1 + .085, z1 + .1, dark, look('wood')); slab(24.85, x1, y, y + .025, z1 + .085, z1 + .1, dark, look('wood')); }
    }
    for (const x of [x0, x1]) for (const z of [z0, z1]) box(x, top / 2, z, .2, top, .2, dark, look('wood'));
    // Gabled tile roof running east to west, with a deep eave over the porch.
    {
      const yE = top - .05, yR = top + 1.85, zm = (z0 + z1) / 2, za = z0 - .9, zb = z1 + 1.45, xa = x0 - .8, xb = x1 + .8;
      const v = [[xa, yE, za], [xb, yE, za], [xb, yR, zm], [xa, yR, zm], [xa, yE, zb], [xb, yE, zb]];
      mesh(v.flat(), [0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4, 0, 2, 1, 0, 3, 2, 3, 5, 2, 3, 4, 5], tile, {material: 'stone', roof});
      for (const e of [x0, x1]) mesh([e, top, z0, e, yR - .1, zm, e, top, z1], [0, 1, 2, 0, 2, 1], plaster, {material: 'stone', roof});
      // Rows of tiles: darker ridges laid just above each slope.
      for (let t = .06; t < 1; t += .07) for (const [zs, zm2] of [[za, zm], [zb, zm]]) {
        const z = zs + (zm2 - zs) * t, y = yE + (yR - yE) * t + .03, w = .035 * Math.sign(zm2 - zs);
        quad([[xa, y, z], [xb, y, z], [xb, y + .03, z + w], [xa, y + .03, z + w]], '#26292c', {material: 'stone', roof});
      }
      slab(xa, xb, yR - .02, yR + .16, zm - .14, zm + .14, '#2a2c2f', look('stone', {roof}));
      for (const x of [xa, xb]) slab(x - .12, x + .12, yR - .05, yR + .3, zm - .2, zm + .2, '#2a2c2f', look('stone', {roof}));
      slab(x0 + .1, x1 - .1, top - .06, top - .02, z0 + .1, z1 - .1, '#8c7356', look('wood', {roof}));
    }
    // The porch (緣側): a plank deck under the eave, its posts clear of the door.
    slab(x0, x1, 0, .05, z1, z1 + 1.25, '#8a6b4f', look('wood'));
    for (let x = x0 + .3; x < x1; x += .3) slab(x, x + .012, .05, .052, z1, z1 + 1.25, dark, look('wood'));
    for (const x of [x0 + .2, 21.6, 26.4, x1 - .2]) { box(x, (top - .1) / 2, z1 + 1.3, .13, top - .1, .13, dark, look('wood')); api.block(x, z1 + 1.3, .2, .2); }
    slab(x0, x1, top - .25, top - .1, z1 + 1.22, z1 + 1.38, dark, look('wood'));
    // Inside: tatami with dark borders, the desk by the west window, a tea table, bookshelves.
    slab(x0 + .1, x1 - .1, .01, .03, z0 + .1, z1 - .1, '#b9ae7d', look('fabric'));
    for (let x = x0 + 1.9; x < x1; x += 1.9) slab(x - .025, x + .025, .03, .034, z0 + .1, z1 - .1, '#3f3b2b', look('fabric'));
    for (let z = z0 + .95; z < z1; z += .95) slab(x0 + .1, x1 - .1, .03, .034, z - .025, z + .025, '#3f3b2b', look('fabric'));
    table(20.05, -62.2, .66, 1.5, .74, '#4f3828', '#36271c');
    chair(20.9, -62.2, -Math.PI / 2, '#4f3828', roof);
    for (let k = 0; k < 4; k++) box(19.9, .78 + k * .05, -62.85, .24, .045, .32, pick(['#7b2f2a', '#2f4b6b', '#ddd3bd', '#5c6b3e']), look('fabric'));
    box(20.05, .755, -62.05, .34, .015, .24, '#2a2c2e', look('metal'));
    box(19.9, .99, -61.62, .08, .48, .08, '#2e2b27', look('metal'));
    box(20.02, 1.24, -61.62, .3, .05, .18, '#fff0d0', look('lamp')); lamps.push([20.1, 1.1, -61.6, .8]);
    cone(20.25, .8, -61.75, .05, .045, .1, '#e7e1d1', look('stone', {segments: 10}));
    for (let k = 0; k < 6; k++) box(20.1 + (rnd() - .5) * .25, .742 + k * .004, -62.5 + (rnd() - .5) * .3, .21, .003, .3, pick(['#f1ece0', '#e9e1cc', '#f4f0e6']), look('fabric', {ry: rnd() - .5}));
    table(24, -61.55, .9, .7, .7, '#6b4c35', '#4a3527'); chair(24, -60.75, Math.PI, '#6b4c35', roof); chair(24, -62.35, 0, '#6b4c35', roof);
    cone(23.85, .78, -61.55, .08, .06, .13, '#3d4a45', look('stone', {segments: 12})); ellipsoid(23.85, .86, -61.55, .055, .03, .055, '#3d4a45', look('stone', {segments: 10}));
    for (const [dx, dz] of [[.18, .1], [.25, -.12]]) cone(24 + dx, .74, -61.55 + dz, .035, .03, .06, '#ece6d6', look('stone', {segments: 10}));
    for (const z of [-64.6, -62.85, -61.1]) shelf(29.6, z, 1.6, .36, 2.15, -Math.PI / 2, true, '#5a4434', roof);
    cone(29.3, .25, -58.3, .14, .11, .3, '#8a5a3e', look('stone', {segments: 10}));
    for (let k = 0; k < 5; k++) rod([29.3, .4, -58.3], [29.3 + (rnd() - .5) * .3, .75 + rnd() * .2, -58.3 + (rnd() - .5) * .3], .006, .004, '#8a7a4e', 'wood', 4);
    box(18.6, 1.0, -58.4, .4, .3, .25, '#2e3236', look('metal')); box(18.6, .42, -58.4, .5, .84, .4, '#6b5240', solid('wood'));
    box(18.13, 1.6, -64.6, .02, .5, .36, '#f2eee3', look('fabric')); box(18.13, 1.45, -64.6, .021, .12, .3, '#c33b2e', look('fabric'));
    box(24, top - .14, -61.5, .5, .04, .5, '#fff3dc', look('lamp', {roof})); lamps.push([24, 2.7, -61.5, 1.1]);
    // The pinned wall: a cork board with a village map, notes, photographs, pins and red string.
    slab(24.1, 28.7, .9, 2.35, z0 + .09, z0 + .12, '#9a7450', look('fabric'));
    slab(24.5, 26.7, 1.28, 2.22, z0 + .12, z0 + .125, '#e6dfc8', look('fabric'));
    for (let k = 0; k < 16; k++) box(24.7 + rnd() * 1.8, 1.4 + rnd() * .7, z0 + .127, .05 + rnd() * .2, .03 + rnd() * .1, .003, pick(['#b9b2a0', '#c9c1aa', '#a9a596', '#8fa0a8']), look('fabric'));
    const pins = [];
    for (let k = 0; k < 15; k++) {
      const x = 24.35 + rnd() * 4.1, y = 1.05 + rnd() * 1.15, ph = rnd() < .3, w = ph ? .1 : .14, h = ph ? .13 : .1;
      if (x > 24.5 && x < 26.7 && y > 1.28) { pins.push([x, y]); ellipsoid(x, y, z0 + .14, .018, .018, .018, '#c8281f', look('lamp', {segments: 6})); continue; }
      box(x, y - h / 2 + .02, z0 + .128, w, h, .004, ph ? '#6e6a62' : pick(['#f5f1e6', '#f3e7a8', '#e9efe9']), look('fabric'));
      ellipsoid(x, y + .02, z0 + .14, .018, .018, .018, '#c8281f', look('lamp', {segments: 6})); pins.push([x, y + .02]);
    }
    for (let k = 0; k + 1 < pins.length; k += 1 + (k % 2)) rod([pins[k][0], pins[k][1], z0 + .145], [pins[k + 1][0], pins[k + 1][1], z0 + .145], .003, .003, '#b3261e', 'fabric', 3);
    api.room(id, x0 + .2, x1 - .2, z0 + .2, z1 - .2);
    for (const k of ['prof.desk', 'prof.tea', 'prof.porch']) { const sp = L.spots[k]; api.seat(sp.x, sp.z, sp.heading, k === 'prof.porch' ? .43 : .46); }
    // Garden: a stone wall with a gate, stepping stones, a lantern, potted plants, a persimmon tree,
    // washing on a line, and bamboo behind.
    const gw = '#8f8b7f';
    slab(15.8, 23.1, 0, .8, -52.8, -52.45, gw, solid('stone')); slab(24.9, 32.2, 0, .8, -52.8, -52.45, gw, solid('stone'));
    for (const x of [15.8, 32.2]) slab(x - .18, x + .18, 0, .95, -69, -52.45, gw, solid('stone'));
    for (const x of [23.1, 24.9]) box(x, .65, -52.62, .32, 1.3, .32, '#7c786d', solid('stone'));
    box(25.25, 1.05, -52.42, .26, .18, .03, '#e9e3d3', look('fabric')); box(25.25, 1.05, -52.405, .1, .12, .005, '#2b2b2b', look('fabric'));
    box(22.7, .95, -52.36, .22, .28, .16, '#b83a2c', look('metal'));
    for (const [x, z] of [[24, -53.6], [24.2, -54.5], [23.9, -55.4], [24.1, -56.2]]) ellipsoid(x, .03, z, .34, .05, .27, '#9d998e', look('stone', {segments: 10}));
    {
      const lx = 20.2, lz = -54.3;
      box(lx, .15, lz, .5, .3, .5, '#8b887f', solid('stone')); cone(lx, .55, lz, .1, .13, .5, '#8b887f', look('stone', {segments: 8}));
      box(lx, .9, lz, .44, .2, .44, '#8b887f', look('stone')); box(lx, 1.12, lz, .34, .26, .34, '#5d5a52', look('stone'));
      box(lx, 1.12, lz, .2, .14, .36, '#ffd9a0', look('lamp')); cone(lx, 1.38, lz, .42, .05, .28, '#7d7a71', look('stone', {segments: 6}));
      lamps.push([lx, 1.15, lz, .6]);
    }
    for (const [x, z] of [[19, -55.5], [29, -55.5], [22.5, -55.3], [25.6, -55.3]]) pot(x, z, .8);
    broadTree(30.5, -54.2, 5.2);
    for (let k = 0; k < 6; k++) ellipsoid(30.5 + (rnd() - .5) * 2.4, 3.2 + rnd() * 1.2, -54.2 + (rnd() - .5) * 2.4, .07, .07, .07, '#e0782a', look('leaf', {segments: 6}));
    for (const z of [-58.6, -64.4]) rod([31.1, 0, z], [31.1, 1.95, z], .03, .03, '#7d7a72');
    rod([31.1, 1.9, -58.6], [31.1, 1.9, -64.4], .008, .008, '#d8d4c8', 'metal', 4);
    for (let k = 0; k < 6; k++) {
      const z = -59.2 - k * .9, w = .5 + rnd() * .3, h = .5 + rnd() * .35, c = pick(['#e8e4da', '#7c8ca0', '#b65a4a', '#d9cfa6', '#6b7b5e']);
      mesh([31.1, 1.9, z, 31.1, 1.9, z - w, 31.1, 1.9 - h, z - w, 31.1, 1.9 - h, z], [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], c, {material: 'fabric', wind: true});
    }
    for (const [x, z] of [[18.5, -69.5], [22.5, -70.5], [26.5, -69.8], [30.2, -70.6], [20.5, -73.2], [24.6, -73.8], [28.6, -73.2]]) bamboo(x, z);
    for (let k = 0; k < 70; k++) { const x = 16.3 + rnd() * 15.5, z = -68.5 + rnd() * 15.6; if ((z > -66.4 && z < -55.4 && x < 30.4) || Math.abs(x - 24) < .7) continue; tuft(x, z, .2 + rnd() * .2, 6, .14, pick(['#6f8446', '#7c8d4f', '#657a40'])); }
  }

  // ---------- 羊教授's house: a 1970s concrete house with a tiled front, a vegetable plot and a goat ----------
  {
    const id = 'yang', roof = id, tone = '#d9d4c6', trim = '#8f8b80', glassC = '#a9bcbc';
    const x0 = -34, x1 = -22, z0 = -66, z1 = -57, top = 3.3;
    const win = (a, b, lo = .95, hi = 2.25) => ({a, b, lo, hi, glass: glassC});
    wall('x', z1, x0, x1, 0, top, .22, tone, [win(-33.2, -30.2), {a: -28.8, b: -27.2, lo: 0, hi: 2.3}, win(-25.6, -22.8)]);
    wall('x', z0, x0, x1, 0, top, .22, tone, [win(-31.5, -30, 1.5, 2.2)]);
    wall('z', x0, z0, z1, 0, top, .22, tone, [win(-63.6, -60.8)]);
    wall('z', x1, z0, z1, 0, top, .22, tone);
    // Front: small square wall tiles up to the windows, iron grilles, an aluminum door, a rain canopy.
    for (let y = .05; y < .92; y += .1) for (let x = x0; x < x1 - .05; x += .1)
      if (!(x > -28.85 && x < -27.15)) slab(x, x + .095, y, y + .095, z1 + .11, z1 + .125, pick(['#b9b19c', '#bdb5a0', '#b3ab97']), look('stone'));
    for (const [a, b] of [[-33.2, -30.2], [-25.6, -22.8]]) grille('x', z1, 1, a, b, .95, 2.25, roof);
    // An aluminum-framed glass door that slides open as someone comes up to it.
    api.door(-28, z1, 0, 1.6, id);
    slab(x0 - .2, x1 + .2, 2.55, 2.65, z1, z1 + 1.1, '#9aa09e', look('metal', {roof}));
    slab(x0, x1, top, top + .18, z0, z1, '#a7a399', look('stone', {roof}));
    for (const z of [z0, z1]) slab(x0, x1, top, top + .9, z - .08, z + .08, tone, look('stone', {roof}));
    for (const x of [x0, x1]) slab(x - .08, x + .08, top, top + .9, z0, z1, tone, look('stone', {roof}));
    waterTank(-24.5, top + .18, -63.5, roof);
    slab(x0 + .4, x0 + 4.4, top + .18, top + 2.2, z0 + .4, z0 + 3.6, '#b4b8b3', look('metal', {roof}));
    slab(x0 + .2, x0 + 4.6, top + 2.2, top + 2.3, z0 + .2, z0 + 3.8, '#8c9290', look('metal', {roof}));
    slab(x1 - .32, x1 - .22, 0, top + .2, z1 + .02, z1 + .12, '#8c8f8a', look('metal', {roof}));
    // Inside: terrazzo floor, a fluorescent tube, the desk with ledgers, the tally chart, newspapers.
    slab(x0 + .1, x1 - .1, .01, .03, z0 + .1, z1 - .1, '#bdb8ac', look('stone'));
    slab(x0 + .1, x1 - .1, top - .08, top - .04, z0 + .1, z1 - .1, '#f3e9d4', look('paint', {roof}));
    box(-28, top - .14, -61.5, 1.2, .05, .1, '#f4f6ff', look('lamp', {roof})); lamps.push([-28, 2.9, -61.5, 1.1]);
    table(-33.05, -62.2, .7, 1.6, .76, '#7a6046', '#4a4a48');
    chair(-32.15, -62.2, -Math.PI / 2, '#5d6a72', roof);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) box(-33.15, .8 + k * .045, -62.75 + j * .3, .26, .04, .2, pick(['#2f4b6b', '#7b2f2a', '#3d5a3a', '#6b5a3e']), look('fabric'));
    box(-33.0, .79, -61.8, .3, .02, .22, '#f2eee2', look('fabric')); box(-32.95, .8, -61.45, .12, .02, .17, '#3a3c3e', look('metal'));
    box(-33.15, 1.05, -61.3, .12, .5, .12, '#2e2b27', look('metal')); box(-33.05, 1.32, -61.3, .3, .05, .18, '#fff0d0', look('lamp')); lamps.push([-33, 1.2, -61.3, .7]);
    // The tally chart: graph paper with rows of hand-drawn tallies, and a village map stuck with pins.
    slab(-27.6, -23.4, 1.0, 2.4, z0 + .11, z0 + .13, '#efece2', look('fabric'));
    for (let y = 1.1; y < 2.35; y += .1) slab(-27.5, -25.7, y, y + .006, z0 + .131, z0 + .133, '#a9b8c0', look('fabric'));
    for (let r = 0; r < 11; r++) for (let k = 0, n = 2 + Math.floor(rnd() * 9); k < n; k++) slab(-27.4 + k * .07, -27.385 + k * .07, 1.13 + r * .1, 1.2 + r * .1, z0 + .133, z0 + .135, '#2a2a2a', look('fabric'));
    slab(-25.4, -23.6, 1.3, 2.3, z0 + .131, z0 + .133, '#dfe6d8', look('fabric'));
    for (let k = 0; k < 24; k++) { const x = -25.3 + rnd() * 1.6, y = 1.36 + rnd() * .9; ellipsoid(x, y, z0 + .145, .018, .018, .018, k < 15 ? '#c8281f' : pick(['#2f6db0', '#e0b13a']), look('lamp', {segments: 6})); }
    for (let k = 0; k < 6; k++) slab(-25.3 + rnd() * 1.4, -25.25 + rnd() * 1.4 + .3, 1.35 + rnd() * .8, 1.36 + rnd() * .8, z0 + .135, z0 + .137, '#5a6a8a', look('fabric'));
    // Tea table with plastic stools, newspapers in stacks, bookshelves, a wall clock and a calendar.
    roundTable(-28, -61.4, .45, '#c9c2b0');
    stool(-28, -60.5, '#2f6db0', roof); stool(-28.8, -61.9, '#2f6db0', roof); stool(-27.2, -61.9, '#e2b33c', roof);
    cone(-28.1, .78, -61.4, .07, .055, .12, '#8a5a3e', look('stone', {segments: 12})); for (const dx of [.15, .26]) cone(-28 + dx, .74, -61.3, .03, .028, .05, '#ece6d6', look('stone', {segments: 8}));
    for (const [x, z, n] of [[-33.4, -65.2, 9], [-32.7, -65.3, 6], [-33.4, -58, 7]]) for (let k = 0; k < n; k++) box(x + (rnd() - .5) * .04, .02 + k * .05, z, .58, .045, .4, pick(['#e6e1d4', '#ddd7c8', '#ece8dc']), look('fabric', {ry: (rnd() - .5) * .2}));
    for (const z of [-64.6, -62.85, -61.1, -59.35]) shelf(-22.4, z, 1.6, .36, 2.15, Math.PI / 2, true, '#6d6a62', roof);
    ellipsoid(-29.5, 2.55, z0 + .14, .2, .2, .03, '#f4f1e8', look('stone', {segments: 14})); box(-29.5, 2.55, z0 + .17, .015, .14, .01, '#222', look('metal'));
    box(x0 + .13, 1.7, -59.6, .02, .55, .38, '#f2eee3', look('fabric')); box(x0 + .135, 1.52, -59.6, .02, .14, .32, '#c33b2e', look('fabric'));
    api.room(id, x0 + .2, x1 - .2, z0 + .2, z1 - .2);
    for (const k of ['yang.desk', 'yang.tea', 'yang.porch']) { const sp = L.spots[k]; if (sp) api.seat(sp.x, sp.z, sp.heading, k === 'yang.tea' ? .45 : .46); }
    // Front yard: a low brick wall with an iron gate, a bench, a bicycle, a vegetable plot and the goat.
    const brick = '#a5664c';
    // A knee-high brick wall with iron railings on top, so the yard shows from the road.
    slab(-36, -28.9, 0, .55, -52.8, -52.5, brick, solid('brick')); slab(-27.1, -20, 0, .55, -52.8, -52.5, brick, solid('brick'));
    for (const x of [-36, -20]) slab(x - .15, x + .15, 0, .9, -67.5, -52.5, brick, solid('brick'));
    for (const [a, b] of [[-36, -28.9], [-27.1, -20]]) {
      slab(a, b, .55, .6, -52.85, -52.45, '#c9c3b4', look('stone'));
      for (let x = a + .12; x < b; x += .16) rod([x, .6, -52.65], [x, 1.15, -52.65], .01, .01, '#3d4a4e', 'metal', 4);
      slab(a, b, 1.13, 1.17, -52.68, -52.62, '#3d4a4e', look('metal'));
    }
    for (const x of [-28.9, -27.1]) box(x, .6, -52.65, .3, 1.2, .3, '#c9c3b4', solid('stone'));
    // The iron gate stands open, folded back against the yard side of its west post, and blocks like a fence.
    for (let k = 0; k < 9; k++) rod([-28.66, 0, -52.95 - k * .2], [-28.66, 1.05, -52.95 - k * .2], .012, .012, '#3d4a4e', 'metal', 4);
    for (const y of [.08, 1.0]) rod([-28.66, y, -52.85], [-28.66, y, -54.65], .015, .015, '#3d4a4e', 'metal', 4);
    api.block(-28.66, -53.75, .1, 1.8, 0, 1.1);
    box(-26.7, 1.05, -52.44, .28, .18, .03, '#e9e3d3', look('fabric')); box(-26.7, 1.05, -52.425, .12, .12, .005, '#2b2b2b', look('fabric'));
    slab(-32, -30, .42, .47, -56.7, -56.3, '#7a6046', look('wood')); for (const x of [-31.8, -30.2]) box(x, .21, -56.5, .06, .42, .35, '#4a4a48', look('metal'));
    {
      // A black bicycle on its stand by the wall.
      HP.place(api, 'bicycle', -33.4, -56.45, Math.PI / 2, {color: '#2a2d2e'});
    }
    for (let r = 0; r < 2; r++) {
      slab(-26.6, -21, .0, .12, -56.4 + r * 1.0, -55.9 + r * 1.0, '#6e5a44', look('ground'));
      for (let x = -26.3; x < -21.3; x += .45) ellipsoid(x, .22, -56.15 + r * 1.0, .17, .14 + (r === 1 ? .08 : 0), .17, pick(['#5f8a3c', '#6f9a44', '#4f7a34']), look('leaf', {segments: 7, wind: true}));
    }
    {
      // 院長's stake and the patch it has grazed bare; the goat itself is an animal (village-map.js).
      cone(-25.6, .12, -53.1, .03, .03, .25, '#6e5a44', look('wood', {segments: 6}));
      ellipsoid(-24.7, .04, -53.2, .45, .04, .35, '#7d6a44', look('ground', {segments: 10}));
    }
    for (const [x, z] of [[-35.2, -55], [-35.2, -58.5], [-21, -58]]) pot(x, z, 1.1);
    broadTree(-35, -64.6, 5.4);
    for (let k = 0; k < 50; k++) { const x = -35.8 + rnd() * 15.6, z = -67.5 + rnd() * 14.8; if ((z > -66.4 && z < -52.8 && x > -34.4 && x < -21.6) || Math.abs(x + 28) < .8) continue; tuft(x, z, .2 + rnd() * .2, 6, .14, pick(['#6f8446', '#7c8d4f', '#657a40'])); }
  }

  // ---------- Village clutter: what people leave outside ----------
  {
    const nearDoor = (x, z, r = 1.6) => Object.values(L.doors).some(([dx, dz]) => Math.hypot(dx - x, dz - z) < r);
    // Scooters parked nose-in along both arcades, the way every street in Taiwan looks.
    for (const [x0, x1, z, h] of [[-58, -50, 11.5, Math.PI], [-42, -34, 11.5, Math.PI], [6, 14, 11.5, Math.PI], [36, 46, 11.5, Math.PI], [54, 62, 11.5, Math.PI],
      [-60, -44, .5, 0], [-44, -36, .5, 0], [-30, -14, .5, 0], [36, 52, .5, 0]])
      for (let x = x0 + .9; x < x1 - .6; x += .85) if (rnd() < .55 && !nearDoor(x, z, 1.7) && !nearDoor(x, z + (h ? -1.2 : 1.2), 1.7))
        scooter(x, z, h + (rnd() - .5) * .25, pick(['#c9c5bc', '#8f1f24', '#2d4a68', '#e7e3da', '#6b7a57', '#1f1f1f', '#b7b9bd', '#d8c25a']));
    // Styrofoam boxes of green onions and chillies, potted plants and a few red stools by house fronts.
    for (const [x0, x1, z] of [[-60, -44, -.2], [-30, -14, -.2], [36, 52, -.2], [-50, -42, 12.2], [46, 54, 12.2]])
      for (let x = x0 + .7; x < x1 - .5; x += 1.4) {
        if (nearDoor(x, z, 1.3)) continue;
        const r = rnd();
        if (r < .3) { foam(x, 0, z); for (let k = 0; k < 5; k++) tuft(x - .25 + k * .12, z + (rnd() - .5) * .2, .16 + rnd() * .1, 4, .04, pick(['#5f8a3c', '#6f9a44', '#c0392b'])); }
        else if (r < .6) pot(x, z, .7 + rnd() * .5);
        else if (r < .7) stool(x, z, pick(['#c23d2f', '#2f6db0', '#e2b33c']));
      }
    // Bamboo laundry poles on stands in front of a few houses.
    for (const [x, z] of [[-57.5, -1.2], [-27.6, -1.2], [40.4, -1.2]]) {
      for (const dx of [-1.1, 1.1]) rod([x + dx, 0, z], [x + dx, 1.9, z], .03, .03, '#8d7a55', 'wood', 6);
      rod([x - 1.1, 1.9, z], [x + 1.1, 1.9, z], .025, .025, '#b9a46e', 'wood', 6);
      for (let k = 0; k < 4; k++) { const cx = x - .9 + k * .5; slab(cx, cx + .38, 1.3 + rnd() * .2, 1.88, z - .01, z + .01, pick(['#e9e4d6', '#3f6c8e', '#d6584a', '#f1efe8', '#7a8f6a']), look('fabric', {wind: true})); }
    }
    // Manhole covers and curb drains on the main street, and green and red post boxes by the office.
    for (const x of [-34, -6, 22, 47]) cone(x, .015, 5.6, .36, .36, .03, '#45474a', look('metal', {segments: 16}));
    for (let x = -60; x <= 60; x += 7.5) for (const z of [2.25, 9.05]) slab(x, x + .9, .005, .032, z - .14, z + .14, '#2e3032', look('metal'));
    for (const [x, col] of [[16.4, '#2f7a46'], [17.2, '#b8322a']]) {
      slab(x - .07, x + .07, 0, .8, 1.25, 1.39, '#6b6d6a', look('metal'));
      box(x, 1.05, 1.32, .5, .55, .42, col, look('metal')); box(x, 1.36, 1.32, .55, .08, .47, col, look('metal'));
    }
    // Red lanterns strung across the plaza for the goddess's festival month.
    for (const z of [-11.2, -7.8]) {
      for (const x of [-7.6, 11.6]) rod([x, 0, z], [x, 4, z], .06, .06, '#6e5a44', 'wood', 8);
      for (let k = 0; k <= 12; k++) {
        const t = k / 12, x = -7.6 + 19.2 * t, y = 3.85 - Math.sin(Math.PI * t) * .55;
        if (k < 12) rod([x, y, z], [x + 1.6, 3.85 - Math.sin(Math.PI * (k + 1) / 12) * .55, z], .008, .008, '#2a2a2a', 'metal', 4);
        if (k > 0 && k < 12) { ellipsoid(x, y - .3, z, .2, .24, .2, '#c8312a', look('lamp', {segments: 10})); cone(x, y - .02, z, .08, .08, .06, '#d8b23c', look('metal', {segments: 8})); }
      }
    }
    // Harbor: crates, foam boxes, floats, coiled rope and a fish-drying rack.
    for (const [x, z, n] of [[-9, 27.4, 3], [-8.3, 28.1, 2], [1.6, 26.8, 4], [-36.5, 26.2, 2], [-17.5, 26.6, 3]])
      for (let k = 0; k < n; k++) crate(x + (rnd() - .5) * .05, k * .3, z, pick(['#3f78a8', '#c24b3a', '#e0b13a', '#3f8a5a']));
    for (const [x, z] of [[-6, 27.2], [-5.25, 27.2], [-5.6, 27.9], [-14.5, 27.5]]) { foam(x, 0, z); if (rnd() < .5) foam(x, .34, z); }
    for (let k = 0; k < 14; k++) ellipsoid(-38.8 + (rnd() - .5) * 1.6, .22 + (k > 8 ? .3 : 0), 28.9 + (rnd() - .5) * .9, .22, .22, .22, pick(['#e8692c', '#f07a2f', '#d95a26']), look('fabric', {segments: 9}));
    for (const [x, z] of [[-16, 29.6], [-3.8, 29.5], [-28.4, 29.7]]) for (let k = 0; k < 3; k++) cone(x, .03 + k * .05, z, .34 - k * .05, .3 - k * .05, .05, '#c9b07a', look('fabric', {segments: 14}));
    {
      const x0 = -3.2, x1 = 1.2, z = 23.6;
      for (const x of [x0, x1]) rod([x, 0, z], [x, 1.7, z], .04, .04, '#8d7a55', 'wood', 6);
      for (const y of [1.65, 1.2]) rod([x0, y, z], [x1, y, z], .015, .015, '#9a9c9e', 'metal', 5);
      for (let k = 0; k < 22; k++) { const x = x0 + .2 + (k % 11) * .38, y = k < 11 ? 1.65 : 1.2; slab(x, x + .1, y - .34, y - .02, z - .015, z + .015, pick(['#b8a17c', '#a88f68', '#c4ae88']), look('fabric', {wind: true})); }
    }
    // Beach: a bamboo raft pulled up on the sand, driftwood, a lost float.
    // Heights follow the sloping sand.
    const sand = (x, y, z) => [x, y + (window.villageGround?.(x, z) || 0), z];
    for (let k = 0; k < 9; k++) rod(sand(15.5, .1, 35.4 + k * .22), sand(21.5, .1 + (k % 2) * .01, 35.4 + k * .22), .1, .1, '#b59a62', 'wood', 8);
    for (const zz of [35.6, 37.0]) rod(sand(15.8, .23, zz), sand(15.8, .23, zz + .1), .05, .05, '#7a6a4a', 'wood', 6);
    for (const [a, b] of [[[27, .07, 40.2], [29.6, .07, 40.9]], [[40.5, .06, 38.4], [41.8, .06, 37.6]], [[47, .07, 42.6], [48.1, .07, 42.1]]]) rod(sand(...a), sand(...b), .09, .06, '#9c8c74', 'wood', 7);
    ellipsoid(...sand(33.4, .19, 43.3), .24, .2, .24, '#e8692c', look('fabric', {segments: 9}));
    // Paddy: a scarecrow in an old shirt and straw bundles by the shed.
    {
      const x = 71.5, z = -21;
      rod([x, 0, z], [x, 1.95, z], .035, .035, '#7a6a4a', 'wood', 6);
      rod([x - .6, 1.45, z], [x + .6, 1.45, z], .03, .03, '#7a6a4a', 'wood', 6);
      box(x, 1.25, z, .62, .55, .16, '#5d7aa0', look('fabric', {wind: true}));
      ellipsoid(x, 1.75, z, .15, .17, .15, '#cdb98e', look('fabric', {segments: 9}));
      cone(x, 1.88, z, .36, .05, .12, '#d8c48a', look('fabric', {segments: 14}));
      for (let k = 0; k < 5; k++) cone(63.2 + k * .55, .3, -6.9 + (k % 2) * .4, .2, .12, .6, '#c9b27a', look('fabric', {segments: 9}));
    }
  }

  // ---------- The edge of the village ----------
  // A river levee closes the west side, an irrigation ditch and a windbreak of casuarinas the east, and a
  // retaining wall under a bamboo slope the north. The roads run up to them and stop at signed barriers.
  function casuarina(x, z, h, y0 = 0) { onSand(x, z, () => casuarinaAt(x, z, h, y0)); }
  function casuarinaAt(x, z, h, y0) {
    if (!mute) api.block(x, z, .3, .3);
    rod([x, y0, z], [x + (rnd() - .5) * .5, y0 + h * .8, z + (rnd() - .5) * .5], .14, .06, '#5e4f40', 'wood', 6);
    for (let k = 0; k < 4; k++) {
      const y = y0 + h * (.42 + k * .15), r = h * (.15 - k * .022);
      ellipsoid(x + (rnd() - .5) * .6, y, z + (rnd() - .5) * .6, r, h * .13, r, pick(['#55654b', '#4d5d45', '#5f6d53', '#4a5843']), look('leaf', {segments: 8, wind: true}));
    }
  }
  // Silvergrass (芒草): tall arching blades, some ending in pale plumes.
  function silvergrass(x, z, h) { onSand(x, z, () => silvergrassAt(x, z, h)); }
  function silvergrassAt(x, z, h) {
    const v = [], idx = [];
    for (let k = 0; k < 12; k++) {
      const a = rnd() * TAU, lean = .25 + rnd() * .5, w = .02, ca = Math.cos(a), sa = Math.sin(a), hh = h * (.6 + rnd() * .45), b = v.length / 3;
      v.push(x - sa * w, 0, z + ca * w, x + sa * w, 0, z - ca * w, x + ca * lean, hh, z + sa * lean);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 1);
      if (k % 3 === 0) ellipsoid(x + ca * lean * 1.05, hh + .12, z + sa * lean * 1.05, .05, .2, .05, pick(['#d9d2bd', '#cfc6ae', '#e2dccb']), look('leaf', {segments: 5, wind: true}));
    }
    mesh(v, idx, pick(['#8a915e', '#7f8a55', '#949a66']), {material: 'leaf', wind: true});
  }
  // Red and white barrier boards across a road end, with a sign saying the road goes no further.
  function roadEnd(x, z0, z1, face) {
    for (const z of [z0 + .3, (z0 + z1) / 2, z1 - .3]) rod([x, 0, z], [x, 1.05, z], .05, .05, '#d8d6cf', 'metal', 6);
    for (const y of [.45, .85]) for (let z = z0 + .2, k = 0; z < z1 - .2; z += .6, k++) slab(x - .03, x + .03, y, y + .2, z, Math.min(z + .6, z1 - .2), k % 2 ? '#c8312a' : '#f1efe8', look('metal'));
    api.block(x, (z0 + z1) / 2, .4, z1 - z0, 0, 1.2);
    const sz = z1 - .5, sx = x - face * .2;
    rod([sx, 0, sz], [sx, 2.4, sz], .04, .04, '#9aa0a0', 'metal', 6);
    slab(sx - .02, sx + .02, 1.7, 2.35, sz - .55, sz + .55, '#2f5f9a', look('metal'));
    api.label?.({x: sx + face * .025, y: 2.025, z: sz, ry: face * Math.PI / 2, w: 1.06, h: .61, lines: ['此路不通', 'NO THROUGH ROAD', '行き止まり'], bg: '#2f5f9a', fg: '#ffffff', border: '#ffffff'});
  }
  {
    // West: a concrete river levee with a railing along its top, cut where the main road crosses the river.
    const z0 = B.z0 - 2, z1 = 30, base = -79.2, crest = -80.6, top = 2.2;
    for (const [a, b] of [[z0, 2], [10, z1]]) {
      quad([[base, 0, a], [base, 0, b], [crest, top, b], [crest, top, a]], '#a6a294', look('stone'));
      slab(-82.6, crest, top - .1, top, a, b, '#9c988b', look('stone'));
      quad([[-82.6, top, a], [-82.6, top, b], [-84, -.4, b], [-84, -.4, a]], '#97938a', look('stone'));
      api.block(base - .3, (a + b) / 2, 1.4, b - a, 0, 2.2);
      for (const y of [top + .55, top + .95]) rod([-81, y, a + 1], [-81, y, b - 1], .025, .025, '#c9c6bc', 'metal', 6);
    }
    const cut = z => z > 1 && z < 11;
    for (let z = z0 + 2; z < z1; z += 4) if (!cut(z)) rod([base, .01, z], [crest, top + .01, z], .02, .02, '#86837a', 'stone', 4);
    for (let z = z0 + 1; z < z1; z += 2) if (!cut(z)) rod([-81, top, z], [-81, top + 1, z], .03, .03, '#c9c6bc', 'metal', 6);
    // The casuarinas that stood behind the levee would now stand in the river.
    mute = true;
    for (let z = z0 + 1; z < z1; z += 2.6) casuarina(-84.5 + (rnd() - .5) * 1.5, z + (rnd() - .5), 8 + rnd() * 4, -.4);
    for (let z = z0 + 2; z < z1 - 1; z += 1.7) { mute = cut(z); silvergrass(-78.6 + (rnd() - .5) * .4, z + (rnd() - .5) * .6, 1.2 + rnd() * .6); }
    mute = false;
    // The main road runs on through the cut; the north road stops at the levee.
    slab(-79.2, -66, 0, .02, 2, 10, '#5b5e5b', look('asphalt'));
    slab(-79.2, -66, 0, .018, -52, -44, '#575a58', look('asphalt'));
    roadEnd(-77.6, -52, -44, 1);
  }
  {
    // East: a raised irrigation ditch, a strip of silvergrass, then two rows of casuarinas down to the beach.
    const x0 = 80.2, x1 = 81.5, z0 = B.z0 - 2, z1 = 25.6;
    for (const [a, b] of [[z0, 2], [10, z1]]) {
      for (const x of [x0, x1 - .18]) slab(x, x + .18, 0, .6, a, b, '#a29f95', look('stone'));
      slab(x0 + .18, x1 - .18, 0, .42, a, b, '#536b5f', look('water'));
      api.block((x0 + x1) / 2, (a + b) / 2, x1 - x0, b - a, 0, 1.2);
    }
    slab(x0, x1, 0, .03, 2, 10, '#8f8d85', look('stone'));
    const gap = z => z > -.6 && z < 11.6;
    for (let z = z0 + 1; z < 46; z += 2.4) { mute = gap(z); casuarina(83 + (rnd() - .5), z, 9 + rnd() * 4); mute = gap(z + 1.2); if (rnd() < .85) casuarina(86 + (rnd() - .5), z + 1.2, 9 + rnd() * 4); }
    for (let z = z0 + 1; z < 45; z += 1.5) { mute = gap(z); silvergrass(z < z1 ? 82 + rnd() * .5 : 80 + rnd() * 1.5, z + (rnd() - .5) * .5, 1.3 + rnd() * .7); }
    mute = false;
    slab(66, 79.6, 0, .02, 2, 10, '#5b5e5b', look('asphalt'));
    slab(66, 79.6, 0, .018, -52, -44, '#575a58', look('asphalt'));
    roadEnd(79.2, -52, -44, -1);
    // Tetrapods (消波塊) piled at the waterline (z 46), the seaward rows standing in the surf.
    for (let k = 0; k < 16; k++) {
      const cx = 76 + (k % 4) * 2 + (rnd() - .5), cz = 45 + Math.floor(k / 4) * 3 + (rnd() - .5), y = -.25 + (k % 3) * .25, s = .85 + rnd() * .2;
      onSand(cx, cz, () => { for (const [dx, dy, dz] of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]])
        rod([cx, y + .5, cz], [cx + dx * s, y + .5 + dy * s, cz + dz * s], .38, .2, pick(['#b9b6ad', '#aeaba2', '#c2bfb6']), 'stone', 7); });
      api.block(cx, cz, 2, 2, 0, 1.4);
    }
  }
  // The north bank: a retaining wall at z -74.6, a planted top at 2.6 m, and a grass slope down to the
  // town behind it at z -99. Roads pass through it in cuts with walls of their own.
  const BANK = {zf: -74.6, h: 2.6, back: -95, foot: -99}, CUTS = [[-21.5, -15.5], [11, 16.5], [31, 37], [-114, -109.4], [87, 91.5]];
  const inCut = (x, pad = 0) => CUTS.some(([a, b]) => x > a - pad && x < b + pad);
  const outsideCuts = (xa, xb) => { const out = []; let a = xa; for (const [c, d] of CUTS.filter(([c, d]) => d > xa && c < xb).sort((u, v) => u[0] - v[0])) { if (c > a) out.push([a, c]); a = Math.max(a, d); } if (a < xb) out.push([a, xb]); return out; };
  function bankBody(xa, xb, top = '#66734a') {
    const {zf, h, back, foot} = BANK;
    for (const [a, b] of outsideCuts(xa, xb)) {
      slab(a, b, 0, h, zf - .8, zf, '#a7a497', look('stone'));
      for (let y = .65; y < h; y += .65) slab(a, b, y - .015, y + .015, zf + .004, zf + .012, '#8f8c80', look('stone'));
      slab(a, b, h - .1, h, back, zf - .8, top, look('grass'));
      mesh([a, h, back, b, h, back, b, 0, foot, a, 0, foot], [0, 1, 2, 0, 2, 3], '#6c7a4b', look('grass'));
      api.block((a + b) / 2, (zf + foot) / 2, b - a, zf - foot, 0, h);
    }
    for (const [a, b] of CUTS) if (b > xa && a < xb) {
      // The cut: a paved lane between two stone walls the height of the bank.
      slab(a, b, 0, .02, foot, zf, '#5b5e5b', look('asphalt'));
      for (const x of [a, b]) { slab(x - .2, x + .2, 0, h + .3, foot, zf, '#a29e92', look('stone')); slab(x - .25, x + .25, h + .3, h + .42, foot, zf, '#8f8b80', look('stone')); }
    }
  }
  {
    // North: a stone retaining wall with weep pipes and stains, a bamboo slope above it.
    const zf = -74.6, h = 2.6;
    bankBody(B.x0 - 4, B.x1 + 4, '#66734a');
    for (let x = B.x0 + 1.5; x < B.x1; x += 3) {
      if (inCut(x, .5)) continue;
      cone(x, .9, zf + .12, .06, .06, .26, '#3b3d3a', look('metal', {segments: 8, rx: Math.PI / 2}));
      slab(x - .1, x + .1, .1, .85, zf + .005, zf + .01, '#6f7466', look('stone'));
    }
    for (let x = B.x0 + 1; x < B.x1; x += 2.8) {
      mute = inCut(x, 2.2);
      if (rnd() < .55) casuarina(x + (rnd() - .5), -77 - rnd() * 3, 8 + rnd() * 4, h);
      else for (let k = 0; k < 8; k++) { const bx = x + (rnd() - .5) * 2, bz = -76.5 - rnd() * 3, bh = 5 + rnd() * 3;
        rod([bx, h, bz], [bx + (rnd() - .5) * 1.2, h + bh, bz + (rnd() - .5) * 1.2], .04, .03, '#7f9a52', 'wood', 5, true);
        ellipsoid(bx + (rnd() - .5) * 1.2, h + bh * .8, bz + (rnd() - .5), .8, 1.2, .8, pick(['#6b8a3f', '#5f7d39']), look('leaf', {segments: 7, wind: true})); }
      mute = false;
    }
    for (let x = B.x0 + 2; x < B.x1 - 1; x += 3.3) if (x < 14 || x > 34) { mute = inCut(x, 1.2); silvergrass(x + rnd(), zf + .6 + rnd() * .5, 1 + rnd() * .5); mute = false; }
  }

  // ---------- More houses: a row set back behind front yards along the north road ----------
  {
    for (const [x0, x1] of [[-80, -73], [-73, -66], [-66, -58], [-58, -50], [-50, -42], [-14, -6], [-6, 2], [2, 10], [38, 46], [46, 54], [54, 62], [62, 70], [70, 78]])
      shophouse('north' + x0, {x0, x1, z0: -71.5, z1: -64, front: 's', floors: 2 + (rnd() < .55 ? 1 : 0), arcade: 0, tone: pick(TONES)});
  }

  // ---------- Names on the temple, the school and the auction shed; a welcome gate; street names ----------
  {
    slab(.4, 3.6, 3.5, 4.2, -15.84, -15.7, '#3a1a14', look('wood'));
    api.label?.({x: 2, y: 3.85, z: -15.69, ry: 0, w: 3.1, h: .62, lines: ['天后宮'], bg: '#3a1a14', fg: '#e0b64a', border: '#c99a3d', serif: true});
    rod([12.4, 0, -11.6], [12.4, 1.2, -11.6], .04, .04, '#6b6d6a', 'metal', 6);
    slab(11.6, 13.2, 1.1, 2.0, -11.62, -11.56, '#7a2a22', look('metal'));
    api.label?.({x: 12.4, y: 1.55, z: -11.55, ry: 0, w: 1.56, h: .86, lines: ['汐尾天后宮', 'XIWEI MAZU TEMPLE', '媽祖廟'], bg: '#7a2a22', fg: '#f3e6c4', border: '#d6b25a', serif: true});
    api.label?.({x: -21.5, y: 6.35, z: -33.86, ry: 0, w: 9, h: .7, lines: ['汐尾國民小學', 'XIWEI ELEMENTARY SCHOOL', '小学校'], bg: '#e1d9c8', fg: '#1f4f7a'});
    for (const x of [-25.8, -20.2]) rod([x, 4.4, 15.5], [x, 4.3, 15.5], .01, .01, '#444', 'metal', 4);
    sign('x', 15.6, -1, -26.6, -19.4, 3.5, 4.3, '#1f4f7a', '#f4f1e6', undefined, ['漁會拍賣場', 'FISH AUCTION HALL', '魚市場']);
    // A welcome gate (牌樓) over the main street at the east end of the village.
    for (const z of [1.3, 10.7]) { box(72, 2.9, z, .6, 5.8, .6, '#b3372c', solid('stone')); box(72, .2, z, .9, .4, .9, '#9c9a90', look('stone')); }
    slab(71.7, 72.3, 5.2, 6.1, .6, 11.4, '#b3372c', look('wood'));
    slab(71.5, 72.5, 6.1, 6.35, .2, 11.8, '#2f6a5a', look('wood'));
    for (const side of [-1, 1]) api.label?.({x: 72 + side * .305, y: 5.65, z: 6, ry: side * Math.PI / 2, w: 9.6, h: .82, lines: ['汐尾村', 'XIWEI VILLAGE', 'ようこそ汐尾村へ'], bg: '#b3372c', fg: '#f6e3a8', border: '#e0b64a', serif: true});
    // Street name plates at two corners.
    for (const [x, z, a, b] of [[-31.4, 1.5, '漁港路', 'Yugang Rd.'], [16.6, 1.5, '漁港路', 'Yugang Rd.'], [16.6, -43.2, '中山路', 'Zhongshan Rd.']]) {
      rod([x, 0, z], [x, 2.9, z], .04, .04, '#8b918f', 'metal', 6);
      slab(x - .55, x + .55, 2.45, 2.85, z - .02, z + .02, '#2f5f9a', look('metal'));
      for (const side of [-1, 1]) api.label?.({x, y: 2.65, z: z + side * .025, ry: side > 0 ? 0 : Math.PI, w: 1.06, h: .36, lines: [a, b], bg: '#2f5f9a', fg: '#ffffff'});
    }
  }

  // ---------- Street life: a fruit stall, temple flags, a vending machine, front yards on the north road ----------
  {
    // Fruit stall under a red umbrella at the corner of the temple plaza.
    const ux = -10, uz = -4;
    rod([ux - .8, 0, uz], [ux - .8, 2.45, uz], .03, .03, '#8a8a84', 'metal', 6);
    cone(ux - .8, 2.5, uz, 1.6, .05, .42, '#c93a30', look('fabric', {segments: 12}));
    table(ux, uz, 1.5, .75, .8, '#e3dccb', '#6f6a60');
    for (let k = 0; k < 30; k++) ellipsoid(ux - .6 + (k % 10) * .13, .86 + Math.floor(k / 10) * .02, uz - .22 + Math.floor(k / 10) * .2, .055, .05, .055,
      ['#e88a2c', '#c2283a', '#9bbf4a'][Math.floor(k / 10)], look('skin', {segments: 7}));
    for (let k = 0; k < 3; k++) crate(ux - .5 + k * .5, 0, uz + .7, pick(['#3f78a8', '#c24b3a', '#e0b13a']));
    stool(ux + .3, uz - 1, '#2f6db0');
    api.label?.({x: ux, y: .55, z: uz - .385, ry: Math.PI, w: 1.2, h: .36, lines: ['當季水果', 'FRESH FRUIT', '果物'], bg: '#f3d34a', fg: '#a8231c'});
    slab(ux - .6, ux + .6, .37, .73, uz - .382, uz - .376, '#f3d34a', look('fabric'));
    // Temple flags on bamboo poles either side of the porch.
    for (const [x, col] of [[-6.8, '#e2b33c'], [-7.6, '#c8312a'], [11.6, '#3f8a5a'], [12.4, '#e2b33c']]) {
      rod([x, 0, -12.2], [x, 5.2, -12.2], .035, .03, '#a58f5c', 'wood', 6);
      slab(x + .04, x + .1, 3.2, 5.1, -12.22, -12.18, col, look('fabric', {wind: true}));
    }
    // A drinks machine in the gap between the pharmacy and the health station.
    box(15.2, .92, 10.95, .95, 1.84, .7, '#c8312a', solid('metal'));
    slab(14.82, 15.58, .75, 1.65, 10.58, 10.6, '#e8eef0', look('lamp'));
    slab(14.82, 15.58, .25, .45, 10.58, 10.6, '#2b2b2b', look('metal'));
    api.label?.({x: 15.2, y: 1.72, z: 10.595, ry: Math.PI, w: .76, h: .12, lines: ['冷飲  DRINKS  飲み物'], bg: '#c8312a', fg: '#ffffff'});
    // Front yards of the north road houses.
    const rows = [[-80, -73], [-73, -66], [-66, -58], [-58, -50], [-50, -42], [-14, -6], [-6, 2], [2, 10], [38, 46], [46, 54], [54, 62], [62, 70], [70, 78]];
    rows.forEach(([x0, x1], k) => {
      const door = x0 + (x1 - x0) * .3;
      for (let x = x0 + .7; x < x1 - .5; x += 1.3) if (Math.abs(x - door) > 1 && rnd() < .6) pot(x, -63.4, .7 + rnd() * .5);
      if (k % 2 === 0) scooter(x1 - 1.6, -62.4, Math.PI / 2 + (rnd() - .5) * .3, pick(['#c9c5bc', '#8f1f24', '#2d4a68', '#e7e3da', '#1f1f1f']));
      if (k % 3 === 1) { for (const dx of [-1, 1]) rod([x1 - 2.5 + dx, 0, -62.2], [x1 - 2.5 + dx, 1.9, -62.2], .03, .03, '#8d7a55', 'wood', 6);
        rod([x1 - 3.5, 1.9, -62.2], [x1 - 1.5, 1.9, -62.2], .025, .025, '#b9a46e', 'wood', 6);
        for (let j = 0; j < 3; j++) slab(x1 - 3.3 + j * .6, x1 - 2.9 + j * .6, 1.3 + rnd() * .2, 1.88, -62.21, -62.19, pick(['#e9e4d6', '#3f6c8e', '#d6584a', '#f1efe8']), look('fabric', {wind: true})); }
    });
  }

  // ---------- Beyond the old edge: the river and the station quarter to the west, farms to the east ----------
  // The outskirts draw from their own random sequence, so nothing built above moves.
  seed = 5550123;
  const WB = {...L.bounds, z0: -76};
  // A parked car facing `h` (0 faces +z), with an optional roof sign.
  function car(x, z, h, col, roofSign) {
    HP.place(api, 'car', x, z, h, {color: col, taxi: roofSign ? 1 : undefined});
    if (!roofSign) return;
    // Lettering on the front and back of the roof light (local z -.2, .2 deep).
    const c = Math.cos(h), s = Math.sin(h);
    for (const side of [-1, 1]) { const dz = -.2 + side * .102; api.label?.({x: x + s * dz, y: 1.55, z: z + c * dz, ry: side > 0 ? h : h + Math.PI, w: .44, h: .15, lines: [roofSign], bg: '#f4efe2', fg: '#1d1d1d'}); }
  }
  // A two-sided gable roof over a rectangle; `alongX` runs the ridge along x.
  function gableRoof(x0, x1, z0, z1, y0, rise, alongX, col, opt = {}) {
    const o = 0.45, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    const v = alongX
      ? [[x0 - o, y0, z0 - o], [x1 + o, y0, z0 - o], [x1 + o, y0 + rise, mz], [x0 - o, y0 + rise, mz], [x0 - o, y0, z1 + o], [x1 + o, y0, z1 + o]]
      : [[x0 - o, y0, z0 - o], [x0 - o, y0, z1 + o], [mx, y0 + rise, z1 + o], [mx, y0 + rise, z0 - o], [x1 + o, y0, z0 - o], [x1 + o, y0, z1 + o]];
    mesh(v.flat(), [0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4, 0, 2, 1, 0, 3, 2, 3, 5, 2, 3, 4, 5], col, {material: 'rooftile', ...opt});
    const tri = alongX ? e => [e, y0, z0, e, y0 + rise, mz, e, y0, z1] : e => [x0, y0, e, mx, y0 + rise, e, x1, y0, e];
    for (const e of alongX ? [x0, x1] : [z0, z1]) mesh(tri(e), [0, 1, 2, 0, 2, 1], opt.gableColor || '#e9e4d6', {material: opt.gableMaterial || 'stone', roof: opt.roof});
  }
  // A street lamp on a curved arm; it lights after dusk.
  function streetLamp(x, z, face) {
    rod([x, 0, z], [x, 5.6, z], .07, .06, '#7d8380', 'metal', 8); api.block(x, z, .25, .25);
    rod([x, 5.6, z], [x + face * 1.1, 5.9, z], .04, .04, '#7d8380', 'metal', 6);
    box(x + face * 1.2, 5.85, z, .45, .1, .22, '#5f625e', look('metal')); box(x + face * 1.2, 5.79, z, .38, .03, .17, '#fff1d6', look('lamp'));
    lamps.push([x + face * 1.2, 5.6, z, 2.2]);
  }
  // The north retaining wall and the slope above it, carried on past the old village.
  function northWall(xa, xb, skip0 = () => false) {
    const zf = -74.6, h = 2.6, skip = x => skip0(x) || inCut(x, 1.5);
    bankBody(xa, xb, '#66734a');
    for (let x = xa + 1.5; x < xb; x += 3) if (!skip(x)) { cone(x, .9, zf + .12, .06, .06, .26, '#3b3d3a', look('metal', {segments: 8, rx: Math.PI / 2})); slab(x - .1, x + .1, .1, .85, zf + .005, zf + .01, '#6f7466', look('stone')); }
    for (let x = xa + 1; x < xb; x += 2.8) {
      if (skip0(x)) continue;
      mute = inCut(x, 1.5);
      if (rnd() < .5) casuarina(x + (rnd() - .5), -77 - rnd() * 3, 8 + rnd() * 4, h);
      else for (let k = 0; k < 8; k++) { const bx = x + (rnd() - .5) * 2, bz = -76.5 - rnd() * 3, bh = 5 + rnd() * 3;
        rod([bx, h, bz], [bx + (rnd() - .5) * 1.2, h + bh, bz + (rnd() - .5) * 1.2], .04, .03, '#7f9a52', 'wood', 5, true);
        ellipsoid(bx + (rnd() - .5) * 1.2, h + bh * .8, bz + (rnd() - .5), .8, 1.2, .8, pick(['#6b8a3f', '#5f7d39']), look('leaf', {segments: 7, wind: true})); }
      mute = false;
    }
    for (let x = xa + 2; x < xb - 1; x += 3.3) if (!skip0(x)) { mute = inCut(x, 1.2); silvergrass(x + rnd(), zf + .6 + rnd() * .5, 1 + rnd() * .5); mute = false; }
  }

  // ----- 汐尾溪: the river beyond the west levee, and the bridge that carries the main road over it -----
  {
    const rz0 = -140, rz1 = 30;
    slab(-104, -84, -1.05, -.975, -74.6, rz1, '#4b7378', look('water'));
    slab(-102, -86, -1.05, -.975, rz0, -74.6, '#4b7378', look('water'));
    slab(-84.3, -84, -1.4, -.4, -74.6, rz1, '#8e8a7e', look('stone'));
    slab(-104, -103.7, -1.4, -.4, -74.6, rz1, '#8e8a7e', look('stone'));
    // North of the retaining wall the river runs in a walled gorge under the bamboo.
    for (const x of [-86.3, -102]) slab(x, x + .3, -1.4, 2.6, -95, -74.6, '#9c998d', look('stone'));
    // The west levee mirrors the east one; both are cut by floodgates where the road passes.
    for (const [a, b] of [[-78, 2], [10, rz1]]) {
      quad([[-108.8, 0, a], [-108.8, 0, b], [-107.4, 2.2, b], [-107.4, 2.2, a]], '#a6a294', look('stone'));
      slab(-107.4, -105.4, 2.1, 2.2, a, b, '#9c988b', look('stone'));
      quad([[-105.4, 2.2, a], [-105.4, 2.2, b], [-104, -.4, b], [-104, -.4, a]], '#97938a', look('stone'));
      for (let z = a + 2; z < b; z += 4) rod([-108.8, .01, z], [-107.4, 2.21, z], .02, .02, '#86837a', 'stone', 4);
      for (let z = a + 1; z < b; z += 2) rod([-106.4, 2.2, z], [-106.4, 3.2, z], .03, .03, '#c9c6bc', 'metal', 6);
      for (const y of [2.75, 3.15]) rod([-106.4, y, a + 1], [-106.4, y, b - 1], .025, .025, '#c9c6bc', 'metal', 6);
      api.block(-108.5, (Math.max(a, WB.z0) + b) / 2, 1.4, b - Math.max(a, WB.z0), 0, 2.2);
      for (let z = a + 1; z < b - 1; z += 1.9) silvergrass(-109 + (rnd() - .5) * .2, z + (rnd() - .5) * .6, 1.1 + rnd() * .6);
    }
    for (const e of [2, 10]) {
      quad([[-108.8, 0, e], [-107.4, 2.2, e], [-105.4, 2.2, e], [-104, -.4, e]], '#a29e92', look('stone'));
      quad([[-79.2, 0, e], [-80.6, 2.2, e], [-82.6, 2.2, e], [-84, -.4, e]], '#a29e92', look('stone'));
    }
    // Floodgates: two concrete piers on each side of the road and a raised steel gate leaf.
    for (const [xa, xb] of [[-84, -79.2], [-108.8, -104]]) {
      for (const [za, zb] of [[1.3, 2], [10, 10.7]]) slab(xa, xb, 0, 5, za, zb, '#b3afa4', solid('stone'));
      slab(xa, xb, 4.5, 5.1, 1.3, 10.7, '#b3afa4', look('stone'));
      const mx = (xa + xb) / 2;
      slab(mx - .15, mx + .15, 3.1, 4.5, 2, 10, '#53697a', look('corrugated'));
      for (const z of [2.6, 9.4]) rod([mx, 4.5, z], [mx, 5.6, z], .05, .05, '#6b6f6c', 'metal', 6);
      slab(mx - .3, mx + .3, 5.1, 5.9, 4.4, 7.6, '#7c8a86', look('metal'));
    }
    slab(-108.8, -104, 0, .02, 2, 10, '#5b5e5b', look('asphalt'));
    slab(-84, -79.2, 0, .02, 2, 10, '#5b5e5b', look('asphalt'));
    api.label?.({x: -79.18, y: 4.8, z: 6, ry: Math.PI / 2, w: 2.6, h: .52, lines: ['防潮閘門', 'FLOODGATE  水門'], bg: '#53697a', fg: '#ffffff'});
    // The bridge deck, its beams, piers and parapets.
    slab(-104, -84, -.45, .02, 2, 10, '#5b5e5b', look('asphalt'));
    slab(-104, -84, -.8, -.45, 1.7, 10.3, '#a19e94', look('stone'));
    for (const x of [-90.7, -97.3]) slab(x - .6, x + .6, -1.4, -.8, 2.4, 9.6, '#9a978c', look('stone'));
    for (const [za, zb] of [[1.7, 2.05], [9.95, 10.3]]) {
      slab(-108.8, -79.2, 0, .95, za, zb, '#c4c0b4', solid('stone'));
      slab(-108.8, -79.2, .95, 1.05, za - .03, zb + .03, '#b0ac9f', look('stone'));
    }
    for (const x of [-104.6, -83.4]) {
      slab(x - .3, x + .3, 0, 1.3, 1.6, 2.15, '#a9a598', solid('stone'));
      slab(x - .3, x + .3, 0, 1.3, 9.85, 10.4, '#a9a598', solid('stone'));
    }
    api.label?.({x: -83.09, y: .7, z: 1.875, ry: Math.PI / 2, w: .46, h: .95, lines: ['汐尾橋'], bg: '#2b2b28', fg: '#e8e2cf', serif: true, vertical: true});
    api.label?.({x: -104.91, y: .7, z: 10.125, ry: -Math.PI / 2, w: .46, h: .95, lines: ['汐尾溪'], bg: '#2b2b28', fg: '#e8e2cf', serif: true, vertical: true});
    api.label?.({x: -94, y: .55, z: 2.06, ry: 0, w: 2.2, h: .5, lines: ['汐尾橋', 'XIWEI BRIDGE'], bg: '#2f5f9a', fg: '#ffffff', border: '#ffffff'});
    for (const x of [-100, -88]) { streetLamp(x, 1.88, 1); }
    // Reeds along the water.
    for (let z = -70; z < 28; z += 1.3) for (const x of [-83.8, -104.2]) if (z < 0 || z > 12) { if (rnd() < .6) tuft(x + (rnd() - .5) * .3, z + (rnd() - .5), 1.1 + rnd() * .6, 7, .25, pick(['#7a8a4f', '#6c7f45', '#8a945c'])); }
    api.nogo?.(-104, -84, WB.z0, 1.7); api.nogo?.(-104, -84, 10.3, 30);
  }

  // ----- West district ground, shore and edges -----
  {
    slab(-142.5, -108.8, -.06, 0, WB.z0, 26, '#8d8a6b', look('grass'));
    quad([[-142.5, 0, 26], [-104, 0, 26], [-104, -1.0, 31], [-142.5, -1.0, 31]], '#8c887e', look('stone'));
    for (let k = 0; k < 18; k++) {
      const cx = -140 + k * 2 + (rnd() - .5), cz = 30.6 + (rnd() - .5) * 1.4, y = -1.1 + rnd() * .3, s = .8 + rnd() * .2;
      for (const [dx, dy, dz] of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]])
        rod([cx, y + .5, cz], [cx + dx * s, y + .5 + dy * s, cz + dz * s], .38, .2, pick(['#b9b6ad', '#aeaba2', '#c2bfb6']), 'stone', 7);
    }
    api.block(-123, 26.5, 38, .8);
    // Railing along the sea wall.
    for (let x = -133; x < -104.5; x += 2) rod([x, 0, 26.1], [x, 1, 26.1], .03, .03, '#c9c6bc', 'metal', 6);
    for (const y of [.55, .95]) rod([-133, y, 26.1], [-105, y, 26.1], .025, .025, '#c9c6bc', 'metal', 6);
    northWall(-146, -102, x => x > -142 && x < -136);
    // Riverside walk along the foot of the levee, with lamps.
    for (const [za, zb] of [[WB.z0, -12], [18, 26]]) slab(-111, -109.2, .001, .008, za, zb, '#a39f93', look('paving'));
    for (let z = -66; z < 26; z += 16) if (z < 0 || z > 12) streetLamp(-110.4, z, 1);
  }

  // ----- The branch line ends here: track, platform, a parked train and the old wooden station -----
  {
    // Ballast, sleepers and rails from the tunnel under the hill to the buffer stop.
    const tz0 = -74.6, tz1 = 23.5;
    // The track runs in two pieces either side of the level crossing at z -62 to -56 (village-districts.js).
    for (const [a, b] of [[tz0, -62], [-56, tz1]]) {
      slab(-141.6, -136.6, 0, .22, a, b, '#8a857c', look('stone'));
      for (let z = a + .3; z < b; z += .6) slab(-140.3, -137.7, .22, .3, z - .11, z + .11, '#8d8a83', look('stone'));
      for (const x of [-139.53, -138.47]) slab(x - .035, x + .035, .3, .44, a, b, '#6d6a66', look('metal'));
    }
    // Buffer stop: a steel frame with a red and white board.
    for (const x of [-139.53, -138.47]) rod([x, .3, tz1], [x, 1.2, tz1 - .9], .06, .06, '#5d5f5c', 'metal', 6);
    slab(-140, -138, .8, 1.25, tz1 - .1, tz1 + .05, '#c8312a', look('metal'));
    slab(-139.6, -138.4, .88, 1.17, tz1 + .052, tz1 + .06, '#f1efe8', look('metal'));
    // Tunnel portal in the retaining wall.
    slab(-142.6, -135.6, 0, 6.2, -75.6, -74.5, '#a29e92', look('stone'));
    slab(-141.2, -137, .2, 4.6, -74.52, -74.48, '#121314', look('stone'));
    slab(-142.8, -135.4, 6.2, 6.6, -75.8, -74.3, '#96928a', look('stone'));
    // Overhead line masts.
    for (let z = -70; z < 23; z += 15) { rod([-141.3, 0, z], [-141.3, 6.3, z], .1, .08, '#8d918d', 'metal', 8); rod([-141.3, 5.9, z], [-138.5, 5.9, z], .04, .04, '#8d918d', 'metal', 6); api.block(-141.3, z, .3, .3); }
    rod([-139, 5.6, -74], [-139, 5.6, 23], .015, .015, '#2c2d2c', 'metal', 4);
    // The platform: raised concrete with a yellow safety line and a canopy over its middle.
    slab(-136.6, -134.4, 0, .95, -30, 22, '#b5b1a6', solid('paving'));
    slab(-136.55, -136.25, .951, .956, -30, 22, '#d9b93b', look('paving'));
    for (let z = -12; z <= 12; z += 6) { rod([-135.2, .95, z], [-135.2, 4, z], .07, .07, '#4f6e6a', 'metal', 8); }
    slab(-136.4, -134.2, 4, 4.1, -15, 15, '#7d8a87', look('corrugated'));
    for (const z of [-24, 18]) {
      for (const dz of [-.8, .8]) rod([-135.4, .95, z + dz], [-135.4, 3, z + dz], .04, .04, '#7d8380', 'metal', 6);
      slab(-135.45, -135.35, 2.2, 3, z - 1, z + 1, '#f4f2ea', look('metal'));
      for (const side of [-1, 1]) api.label?.({x: -135.4 + side * .051, y: 2.6, z, ry: side * Math.PI / 2, w: 1.9, h: .72, lines: ['汐尾', 'XIWEI  汐尾駅'], bg: '#f4f2ea', fg: '#1f3f6b'});
    }
    // A three-car local train waiting at the platform.
    for (let k = 0; k < 3; k++) {
      const z0 = -27 + k * 17.6, z1 = z0 + 17.2;
      slab(-140.45, -137.55, .95, 3.75, z0, z1, '#c9ccc8', look('metal'));
      slab(-140.47, -137.53, 1.55, 1.85, z0, z1, '#2f5d9c', look('metal'));
      slab(-140.47, -137.53, 1.88, 1.95, z0, z1, '#e2b33c', look('metal'));
      for (let w = z0 + 1.2; w < z1 - 1; w += 2.4) if (Math.abs(((w - z0) % 4.3) - 2.1) > .5) slab(-140.49, -137.51, 2.2, 3.05, w, w + 1.7, '#30393d', look('glass'));
      for (const d of [z0 + 3.3, z0 + 8.6, z0 + 13.9]) slab(-140.5, -137.5, 1.05, 3.2, d - .65, d + .65, '#9fa3a0', look('metal'));
      slab(-140.3, -137.7, 3.75, 3.95, z0 + .3, z1 - .3, '#a8aba7', look('metal'));
      for (const b of [z0 + 2.6, z1 - 2.6]) slab(-140.2, -137.8, .3, .95, b - 1.2, b + 1.2, '#2e3030', look('metal'));
      box(-139, 4.05, z0 + 8.6, 1.4, .25, 2.4, '#6b6f70', look('metal'));
    }
    for (const z of [-27.02, 25.82]) { slab(-140.3, -137.7, 2.3, 3.2, z - .02, z + .02, '#2d3538', look('glass')); box(-139, 1.3, z, 1.6, .25, .06, '#e8e2cf', look('lamp')); }
    api.block(-139, -1, 3.4, 54, 0, 4);
    // Fences keep people off the track.
    for (const [za, zb] of [[-74.6, -62.5], [-55.5, -30], [22, 26]]) {
      for (let z = za; z <= zb; z += 2.5) rod([-134.4, 0, z], [-134.4, 1.6, z], .03, .03, '#7c827f', 'metal', 6);
      for (const y of [.4, 1.55]) rod([-134.4, y, za], [-134.4, y, zb], .02, .02, '#7c827f', 'metal', 4);
      slab(-134.42, -134.38, .4, 1.55, za, zb, '#9aa19e', look('metal', {material: 'glass'}));
      api.block(-134.4, (za + zb) / 2, .3, zb - za, 0, 1.6);
    }
    // The station: a 1930s timber building with white walls, dark posts and a tiled gable roof.
    const id = 'station', x0 = -134.4, x1 = -128.4, z0 = -7, z1 = 7, H = 3.6, wood = '#4c3a2c', white = '#f0e2c4';
    wall('x', z0, x0, x1, 0, H, .25, white, [{a: -132.6, b: -130.2, lo: 1, hi: 2.3, glass: '#8ea0a2'}]);
    wall('x', z1, x0, x1, 0, H, .25, white, [{a: -132.6, b: -130.2, lo: 1, hi: 2.3, glass: '#8ea0a2'}]);
    wall('z', x0, z0, z1, 0, H, .25, white, [{a: -1, b: 1, lo: 0, hi: 2.6, glass: '#8ea0a2'}, {a: -5.4, b: -3, lo: 1, hi: 2.3, glass: '#8ea0a2'}, {a: 3, b: 5.4, lo: 1, hi: 2.3, glass: '#8ea0a2'}]);
    wall('z', x1, z0, z1, 0, H, .25, white, [{a: -1.1, b: 1.1, lo: 0, hi: 2.7}, {a: -5.6, b: -2.8, lo: 1, hi: 2.4, glass: '#8ea0a2'}, {a: 2.8, b: 5.6, lo: 1, hi: 2.4, glass: '#8ea0a2'}]);
    for (const z of [z0, -2.8, -1.1, 1.1, 2.8, z1]) slab(x1 - .02, x1 + .16, 0, H, z - .09, z + .09, wood, look('plank'));
    slab(x1 - .02, x1 + .16, H - .3, H - .12, z0, z1, wood, look('plank'));
    slab(x0 - .15, x1 + .15, 0, .12, z0 - .15, z1 + .15, '#8f8a7f', look('stone'));
    gableRoof(x0, x1, z0, z1, H, 2.3, false, '#4d5257', {roof: id, gableColor: white});
    // Porch with its own small gable facing the square, carrying the station name.
    for (const z of [-2, 2]) { box(-126.3, 1.55, z, .22, 3.1, .22, wood, solid('plank')); }
    slab(-128.4, -126, 3.1, 3.25, -2.4, 2.4, wood, look('plank'));
    gableRoof(-128.4, -126, -2.2, 2.2, 3.25, 1.2, true, '#4d5257', {gableColor: '#f2ede0'});
    api.label?.({x: -125.98, y: 3.62, z: 0, ry: Math.PI / 2, w: 2.6, h: .62, lines: ['汐尾車站', 'XIWEI STATION  汐尾駅'], bg: '#f2ede0', fg: '#2b2723', serif: true});
    // A round clock over the door.
    cone(-128.2, 2.95, 0, .3, .3, .06, '#f4f1e8', look('metal', {segments: 18, rz: Math.PI / 2}));
    slab(-128.16, -128.14, 2.95, 3.18, -.015, .015, '#222', look('metal')); slab(-128.16, -128.14, 2.94, 2.96, -.15, .015, '#222', look('metal'));
    slab(x0 + .15, x1 - .15, .12, .13, z0 + .15, z1 - .15, '#a68e70', look('plank'));
    slab(x0 + .1, x1 - .1, H - .3, H - .25, z0, z1, '#efe9dc', look('stone', {roof: id}));
    api.room(id, x0 + .2, x1 - .2, z0 + .2, z1 - .2);
    // Inside: long wooden benches, a ticket window, the timetable and a map of the line.
    for (const [x, z, h] of [[-133.6, -4.4, Math.PI / 2], [-133.6, -2.4, Math.PI / 2], [-133.6, 2.4, Math.PI / 2], [-133.6, 4.4, Math.PI / 2]]) {
      slab(x - .25, x + .25, .42, .47, z - .9, z + .9, '#8a6a48', solid('plank'));
      slab(x - .3, x - .26, .47, .95, z - .9, z + .9, '#8a6a48', look('plank'));
      api.seat(x, z, h, .47);
    }
    slab(-133.8, -130.8, .45, 1.55, -6.7, -6, '#7a5c40', solid('plank'));
    slab(-133.8, -130.8, 1.55, 2.5, -6.75, -6.72, '#a9bcbc', look('glass'));
    api.label?.({x: -132.3, y: 2.75, z: -6.86, ry: 0, w: 1.6, h: .36, lines: ['售票', 'TICKETS  きっぷ'], bg: '#2b4f73', fg: '#ffffff'});
    slab(-130.4, -128.9, 1.2, 2.6, 6.83, 6.875, '#f4f1e8', look('metal'));
    api.label?.({x: -129.65, y: 1.9, z: 6.82, ry: Math.PI, w: 1.42, h: 1.3, lines: ['時刻表', 'TIMETABLE  時刻表'], bg: '#f4f1e8', fg: '#1f3f6b'});
    api.label?.({x: -131.7, y: 1.9, z: 6.86, ry: Math.PI, w: 1.6, h: .9, lines: ['汐尾線', 'XIWEI LINE  汐尾線'], bg: '#e6eef0', fg: '#2f5d9c', border: '#2f5d9c'});
    pot(-128.9, -6.3, 1.1); pot(-128.9, 6.3, 1.1);
  }

  // ----- The station square and the street to the bridge -----
  {
    slab(-128, -108.8, .001, .02, -12, 18, '#a8a397', look('paving'));
    slab(-112, -108.8, .021, .03, 2, 10, '#5b5e5b', look('asphalt'));
    for (let x = -111; x < -104; x += 6) slab(x, x + 3, .031, .035, 5.94, 6.06, '#d7b445', look('paint'));
    // A taxi rank, scooters, a bus shelter and flower beds with palms.
    car(-117.5, -3.4, Math.PI, '#e8b923', 'TAXI'); car(-117.5, 1.8, Math.PI, '#e8b923', 'TAXI');
    slab(-119.6, -115.4, .021, .024, -6.4, 4.4, '#d9d6cc', look('paint'));
    api.label?.({x: -115.3, y: 2.3, z: -6.6, ry: Math.PI / 2, w: .9, h: .5, lines: ['計程車', 'TAXI  タクシー'], bg: '#e8b923', fg: '#1d1d1d'});
    rod([-115.3, 0, -6.6], [-115.3, 2.6, -6.6], .04, .04, '#8d918d', 'metal', 6); api.block(-115.3, -6.6, .2, .2);
    for (let k = 0; k < 9; k++) scooter(-120.5 + k * .85, 13.6, Math.PI, pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a', '#e2b33c', '#1d1d1d']));
    for (let k = 0; k < 6; k++) { const x = -121 + k * .7; rod([x, 0, -10.9], [x + .02, .9, -10.9], .025, .025, '#4f5c5a', 'metal', 6); rod([x, .5, -11.35], [x, .5, -10.45], .3, .3, '#232323', 'fabric', 12); }
    api.block(-119.25, -10.9, 4.2, 1);
    {
      // Bus shelter.
      const bx = -113.5, bz = 15.6;
      for (const x of [bx - 1.6, bx + 1.6]) rod([x, 0, bz + .6], [x, 2.6, bz + .6], .05, .05, '#5e6a6f', 'metal', 6);
      slab(bx - 1.9, bx + 1.9, 2.6, 2.7, bz - .4, bz + .9, '#5e6a6f', look('corrugated'));
      slab(bx - 1.7, bx + 1.7, .6, 2.3, bz + .62, bz + .66, '#a8bec2', look('glass'));
      slab(bx - 1.3, bx + 1.3, .44, .48, bz + .2, bz + .55, '#7e8c90', solid('metal')); api.seat(bx, bz + .35, Math.PI, .48);
      rod([bx + 2.3, 0, bz], [bx + 2.3, 2.8, bz], .04, .04, '#8d918d', 'metal', 6); api.block(bx + 2.3, bz, .2, .2);
      slab(bx + 2.29, bx + 2.31, 2.1, 2.75, bz - .35, bz + .35, '#2f6a4f', look('metal'));
      for (const side of [-1, 1]) api.label?.({x: bx + 2.3 + side * .011, y: 2.42, z: bz, ry: side * Math.PI / 2, w: .66, h: .6, lines: ['公車站', 'BUS  バス'], bg: '#2f6a4f', fg: '#ffffff'});
      api.block(bx, bz + .62, 3.4, .2, 0, 2.3);
    }
    for (const [x, z] of [[-124, -8.6], [-124, 9.6], [-112.6, -8.6]]) {
      slab(x - 1.2, x + 1.2, 0, .4, z - 1.2, z + 1.2, '#a29e92', solid('stone')); slab(x - 1.1, x + 1.1, .4, .42, z - 1.1, z + 1.1, '#5e4b37', look('ground'));
      palm(x, z, 6 + rnd() * 2, rnd() < .4); for (let k = 0; k < 5; k++) shrub(x + (rnd() - .5) * 1.6, z + (rnd() - .5) * 1.6, .45);
    }
    for (const [x, z] of [[-121, -8.6], [-121, 9.8]]) { slab(x - .9, x + .9, .42, .47, z - .22, z + .22, '#8a7b62', solid('wood')); api.seat(x, z, z < 0 ? 0 : Math.PI, .47); }
    streetLamp(-122, -1.2, 1); streetLamp(-114, 11.2, -1); streetLamp(-114, -7.6, -1);
    // A betel nut stall: a glass kiosk under bright tube lights on the corner by the bridge.
    {
      const kx = -111.6, kz = 12.4;
      slab(kx - 1.2, kx + 1.2, 0, .9, kz - .8, kz + .8, '#d6d2c6', solid('stone'));
      slab(kx - 1.2, kx + 1.2, .9, 2.4, kz - .8, kz + .8, '#9fc2c6', look('glass'));
      slab(kx - 1.35, kx + 1.35, 2.4, 2.55, kz - .95, kz + .95, '#e8e3d6', look('metal'));
      for (const c of ['#e8417a', '#3ec7d8', '#7be04a']) { const o = ['#e8417a', '#3ec7d8', '#7be04a'].indexOf(c) * .05; slab(kx - 1.36, kx + 1.36, 2.42 + o, 2.45 + o, kz - .96, kz - .93, c, look('lamp')); }
      api.label?.({x: kx, y: 2.95, z: kz - .97, ry: Math.PI, w: 2.6, h: .7, lines: ['阿美檳榔', 'BETEL NUT  ビンロウ'], bg: '#1d1d1d', fg: '#ffd84a', glow: true});
      slab(kx - 1.3, kx + 1.3, 2.62, 3.3, kz - .97, kz - .95, '#1d1d1d', look('metal'));
      for (let k = 0; k < 6; k++) box(kx - .9 + k * .36, .98, kz - .3, .3, .12, .22, pick(['#3f7d3a', '#5a8c3a', '#d9d1bd']), look('fabric'));
      lamps.push([kx, 2.3, kz - 1.2, 1.4]);
    }
    // Shops on the north side of the square, a seafood restaurant and a police post on the south side.
    const north = [['cstore', -128, -123.4], ['bento', -123.4, -118.8], ['bubbletea', -118.8, -114.4], ['bikes', -114.4, -110.6]];
    for (const [id, x0, x1] of north) shophouse(id, {x0, x1, z0: -23, z1: -12, front: 's', floors: 2 + (rnd() < .5 ? 1 : 0), arcade: 2.4, tone: pick(TONES), room: true});
    const south = [['seafood', -128, -121.4, 3], ['houseW1', -121.4, -117.2, 3], ['police', -117.2, -112.6, 2]];
    for (const [id, x0, x1, floors] of south) shophouse(id, {x0, x1, z0: 18, z1: 25.6, front: 'n', floors, arcade: 0, tone: id === 'police' ? '#e8e6e0' : pick(TONES), room: id === 'seafood'});
    sign('x', 18, -1, -116.6, -113.2, 3.1, 3.75, '#ffffff', '#1f3f8a', undefined, ['汐尾派出所', 'POLICE  交番']);
    box(-114.9, 3.95, 17.95, .5, .5, .08, '#d33a2c', look('lamp')); lamps.push([-114.9, 3.6, 17.4, 1.2]);
    // Live seafood tanks and an ice chest in front of the restaurant.
    for (const [x, c] of [[-126.6, '#5f9db0'], [-125, '#6aa6b6']]) {
      slab(x - .7, x + .7, 0, .8, 16.9, 17.8, '#c7c4ba', solid('stone')); slab(x - .65, x + .65, .8, 1.6, 16.95, 17.75, c, look('glass'));
      for (let k = 0; k < 4; k++) ellipsoid(x - .4 + k * .27, 1.1 + (k % 2) * .2, 17.35, .1, .04, .05, pick(['#c74b3a', '#d8a35a', '#8a9aa3']), look('fabric', {segments: 6}));
    }
    foam(-123.3, 0, 17.4); foam(-123.3, .34, 17.4);
    for (const [x, z] of [[-127.2, 15.2], [-122.4, 15.2]]) { roundTable(x, z, .45, '#e9e3d4'); stool(x - .6, z, '#c23d2f'); stool(x + .6, z, '#2f6ab0'); }
  }

  // ----- Shop interiors in the station quarter -----
  {
    const z0 = -23, zf = -12, wz = zf - 2.4;
    // Convenience store: shelves in rows, a drinks fridge along the back, a counter by the door.
    for (const x of [-126.6, -125]) shelf(x, -18.2, .5, 4, 1.6, 0, true, '#d9d9d6');
    slab(-127.7, -123.7, 0, 2.1, -22.75, -22.2, '#e9ecec', solid('metal'));
    slab(-127.6, -123.8, .2, 2, -22.2, -22.18, '#9fc0c8', look('glass'));
    for (let k = 0; k < 24; k++) box(-127.4 + (k % 12) * .3, .5 + Math.floor(k / 12) * .6, -22.4, .12, .24, .1, pick(['#d24a3a', '#3f78a8', '#e8c94a', '#3f8a5a', '#f1efe8']), look('metal'));
    table(-124.3, wz - 1, 1.1, .6, 1, '#e6e1d6', '#8d8d88');
    // Bento shop: a steaming hot counter set back from the door, trays and a few tables.
    table(-121.7, wz - 2.6, 2.2, .7, .9, '#c8c2b4', '#77746d');
    for (let k = 0; k < 4; k++) box(-122.5 + k * .5, .95, wz - 2.6, .38, .06, .5, pick(['#b8743c', '#5f8a3a', '#e2c35a', '#7d4a2c']), look('metal'));
    for (const z of [-19.3, -21.5]) { table(-121.1, z, 1.1, .7, .74, '#d9d1c1', '#6f6a60'); stool(-121.9, z, '#2f6ab0'); stool(-120.3, z, '#2f6ab0'); }
    window.villageSmoke.push([-121.7, 1.2, wz - 2.6, 2]);
    // Bubble tea: a bright counter set back from the door, a sealing machine and cups.
    table(-117.2, wz - 2.2, 2.2, .6, 1, '#f4efe2', '#d8a73b');
    for (let k = 0; k < 7; k++) cone(-118.1 + k * .26, 1.1, wz - 2.2, .045, .04, .16, pick(['#c9a37a', '#e9e1cf', '#8c5a3c']), look('glass', {segments: 8}));
    box(-116.4, 1.25, wz - 2.2, .36, .5, .36, '#dcdcdc', look('metal'));
    // Bicycle shop: bikes in a row, a stand with one upside down, tires on the wall.
    for (let k = 0; k < 4; k++) HP.place(api, 'bicycle', -113.5, wz - 1.8 - k * .8, Math.PI / 2, {color: pick(['#2f6ab0', '#c23d2f', '#3f8a5a'])});
    for (let k = 0; k < 3; k++) cone(-113.6 + k * .8, 2.2, z0 + .3, .32, .32, .05, '#2a2a2a', look('fabric', {segments: 14, rx: Math.PI / 2}));
    // Seafood restaurant: round tables with red stools.
    for (const [x, z] of [[-126.4, 21], [-123.4, 21], [-126.4, 23.6], [-123.4, 23.6]]) {
      roundTable(x, z, .55, '#e9e3d4'); stool(x - .75, z, '#c23d2f'); stool(x + .75, z, '#c23d2f');
    }
  }

  // ----- A park north of the square: a pavilion, exercise frames and a playground -----
  {
    slab(-132, -112, .001, .018, -50, -28, '#7f8a58', look('grass'));
    slab(-123, -121, .002, .022, -50, -28, '#b3ab98', look('paving')); slab(-132, -112, .002, .022, -40, -38, '#b3ab98', look('paving'));
    // Pavilion (涼亭) with a red pillared frame and a green tiled roof, benches around its rim.
    const px = -127, pz = -45;
    for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) box(px + dx, 1.4, pz + dz, .22, 2.8, .22, '#a3352b', solid('wood'));
    slab(px - 2.2, px + 2.2, 0, .2, pz - 2.2, pz + 2.2, '#b6b1a4', look('paving'));
    const roofPts = [[px - 2.6, 2.8, pz - 2.6], [px + 2.6, 2.8, pz - 2.6], [px + 2.6, 2.8, pz + 2.6], [px - 2.6, 2.8, pz + 2.6], [px, 4.4, pz]];
    mesh(roofPts.flat(), [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4, 0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0], '#3f7a5a', {material: 'rooftile'});
    ellipsoid(px, 4.55, pz, .2, .3, .2, '#c99a3d', look('metal', {segments: 8}));
    for (const [x, z, h, w, d] of [[px, pz - 1.7, 0, 3, .4], [px, pz + 1.7, Math.PI, 3, .4]]) { slab(x - w / 2, x + w / 2, .2, .65, z - d / 2, z + d / 2, '#8a6a48', solid('wood')); api.seat(x, z, h, .65); }
    // Exercise frames, the kind every Taiwanese park has, and a small slide.
    for (let k = 0; k < 3; k++) {
      const x = -117.5 + k * 2.4, z = -46;
      rod([x - .6, 0, z], [x - .6, 1.8, z], .05, .05, '#d2632f', 'metal', 6); rod([x + .6, 0, z], [x + .6, 1.8, z], .05, .05, '#d2632f', 'metal', 6);
      rod([x - .6, 1.8, z], [x + .6, 1.8, z], .05, .05, '#d2632f', 'metal', 6);
      cone(x, 1.2, z, .25, .25, .06, '#2f6ab0', look('metal', {segments: 12, rx: Math.PI / 2}));
      api.block(x, z, 1.4, .3);
    }
    slab(-116, -114, 0, 1.6, -33.4, -32.6, '#e8b923', solid('metal')); quad([[-116, 1.6, -32.6], [-114, 1.6, -32.6], [-114, .2, -29.6], [-116, .2, -29.6]], '#d2632f', look('metal'));
    rod([-116, 0, -33.4], [-116, 1.6, -33.4], .04, .04, '#2f6ab0', 'metal', 6); api.block(-115, -31.5, 2, 3.4, 0, 1.6);
    for (const [x, z] of [[-130, -30.5], [-114, -49], [-130, -49], [-119.5, -30.5]]) broadTree(x, z, 6.5 + rnd() * 2.5);
    for (let k = 0; k < 14; k++) shrub(-131.5 + rnd() * 19, rnd() < .5 ? -50.4 : -27.6, .7 + rnd() * .4);
    for (const [x, z] of [[-120, -36.2], [-126, -36.2]]) { slab(x - .9, x + .9, .42, .47, z - .22, z + .22, '#8a7b62', solid('wood')); api.seat(x, z, Math.PI, .47); }
    streetLamp(-121.8, -41, 1);
  }

  // ----- Houses along a lane at the north end of the station quarter -----
  {
    for (const [x0, x1] of [[-133.6, -128.8], [-128.8, -124], [-124, -119.2], [-119.2, -114.4], [-114.4, -110.8]])
      shophouse('westrow' + x0, {x0, x1, z0: -72, z1: -63.5, front: 's', floors: 2 + (rnd() < .5 ? 1 : 0), arcade: 0, tone: pick(TONES)});
    slab(-134, -110.6, .001, .02, -63.5, -58, '#9f9c90', look('asphalt'));
    for (let k = 0; k < 6; k++) { const x = -132 + k * 4 + rnd(); pot(x, -63.1, .9 + rnd() * .4); if (rnd() < .5) scooter(x + 1.6, -62.2, Math.PI / 2, pick(['#8f1f24', '#d8d4c8', '#2d4a68'])); }
    // Grass tufts over the open ground of the quarter.
    for (let k = 0; k < 260; k++) {
      const x = -133 + rnd() * 22, z = -74 + rnd() * 98;
      if ((z > -51 && z < -27) || (z > -24 && z < 26 && x > -129) || (z > -73 && z < -57)) continue;
      tuft(x, z, .22 + rnd() * .2, 6, .16, pick(['#6f8446', '#7c8d4f', '#657a40', '#8a9257']));
    }
  }

  // ----- East: the road runs on over the ditch, between paddies, a farmhouse and fish ponds -----
  {
    // Ground east of the ditch, with holes left for the two fish ponds.
    for (const [x0, x1, z0, z1] of [[82, 142.5, WB.z0, 12.7], [82, 87.7, 12.7, 26], [109.3, 110.7, 12.7, 26], [132.3, 142.5, 12.7, 26], [87.7, 109.3, 24.8, 26], [110.7, 132.3, 24.8, 26]])
      slab(x0, x1, -.06, 0, z0, z1, '#8d8a6b', look('grass'));
    slab(79.6, 140, 0, .02, 2, 10, '#5b5e5b', look('asphalt'));
    for (let x = 80; x < 138; x += 6) slab(x, x + 3, .021, .025, 5.94, 6.06, '#d7b445', look('paint'));
    for (const z of [2.25, 9.75]) slab(79.6, 140, .021, .025, z - .05, z + .05, '#d9d6cc', look('paint'));
    // A culvert where the road crosses the irrigation ditch.
    for (const z of [1.7, 10.1]) slab(79.9, 81.8, 0, .7, z, z + .2, '#a7a498', solid('stone'));
    api.block(112, 41.5, 60, 1);
    // Utility poles carry the wires on east along the road.
    const poles = [];
    for (let x = 88; x <= 136; x += 16) poles.push(x);
    for (const x of poles) {
      rod([x, 0, 1.4], [x, 8.2, 1.4], .14, .1, '#a9a69c', 'stone', 10); api.block(x, 1.4, .32, .32);
      slab(x - .9, x + .9, 7.6, 7.72, 1.35, 1.45, '#5f625e', look('metal'));
      rod([x, 6.2, 1.4], [x, 6.4, 3], .03, .03, '#5f625e'); box(x, 6.3, 3.1, .3, .08, .5, '#5f625e', look('metal'));
      box(x, 6.24, 3.1, .24, .03, .42, '#fff1d6', look('lamp')); lamps.push([x, 6.0, 3.1, 2.4]);
    }
    for (let k = 0; k + 1 < poles.length; k++) for (const dx of [-.8, .3, .8]) {
      const a = poles[k], b = poles[k + 1], n = 6;
      for (let j = 0; j < n; j++) { const f0 = j / n, f1 = (j + 1) / n; rod([a + (b - a) * f0, 7.72 - .45 * Math.sin(Math.PI * f0), 1.4 + dx * .05], [a + (b - a) * f1, 7.72 - .45 * Math.sin(Math.PI * f1), 1.4 + dx * .05], .012, .012, '#262626', 'metal', 4); }
    }
    // The east edge: another raised ditch, a windbreak and silvergrass, and a groin of tetrapods at the waterline.
    // The ditch is bridged where the main street and the farm path carry on east (village-districts.js).
    const ex0 = 140.4, ex1 = 141.7, EB = [[-40.5, -37.5], [1.5, 10.5]], nearBridge = z => EB.some(([c, d]) => z > c - 2.4 && z < d + 2.4);
    const runs = []; let za = WB.z0 - 2; for (const [c, d] of EB) { runs.push([za, c]); za = d; } runs.push([za, 25.6]);
    for (const [a, b] of runs) {
      for (const x of [ex0, ex1 - .18]) slab(x, x + .18, 0, .6, a, b, '#a29f95', look('stone'));
      slab(ex0 + .18, ex1 - .18, 0, .42, a, b, '#536b5f', look('water'));
      api.block((ex0 + ex1) / 2, (a + b) / 2, ex1 - ex0, b - a, 0, 1.2);
    }
    for (const [c, d] of EB) slab(ex0 - .3, ex1 + .3, 0, .05, c, d, '#a29f95', look('stone'));
    for (let z = WB.z0; z < 46; z += 2.4) { mute = nearBridge(z); casuarina(143.5 + (rnd() - .5), z, 9 + rnd() * 4); mute = nearBridge(z + 1.2); if (rnd() < .85) casuarina(146.5 + (rnd() - .5), z + 1.2, 9 + rnd() * 4); mute = false; }
    for (let z = WB.z0 + 1; z < 45; z += 1.5) { mute = z < 25.6 && nearBridge(z); silvergrass(z < 25.6 ? 142.3 + rnd() * .5 : 140 + rnd() * 1.5, z + (rnd() - .5) * .5, 1.3 + rnd() * .7); mute = false; }
    for (let k = 0; k < 16; k++) {
      const cx = 136 + (k % 4) * 2 + (rnd() - .5), cz = 45 + Math.floor(k / 4) * 3 + (rnd() - .5), y = -.25 + (k % 3) * .25, s = .85 + rnd() * .2;
      onSand(cx, cz, () => { for (const [dx, dy, dz] of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]])
        rod([cx, y + .5, cz], [cx + dx * s, y + .5 + dy * s, cz + dz * s], .38, .2, pick(['#b9b6ad', '#aeaba2', '#c2bfb6']), 'stone', 7); });
      api.block(cx, cz, 2, 2, 0, 1.4);
    }
    api.block(141.6, 36, 1.6, 20, 0, 1.6);
    northWall(86, 146);
    for (const [x, z] of [[96, 30.5], [110, 33], [124, 31], [134, 33.5]]) palm(x, z, 6.5 + rnd() * 2.5);
    for (const [x, z] of [[104, 30.8], [120, 30.6]]) { const g = window.villageGround?.(x, z) || 0; onSand(x, z, () => { slab(x - 1, x + 1, .42, .47, z - .25, z + .25, '#8a7b62', solid('wood')); slab(x - 1, x + 1, .5, .9, z - .3, z - .26, '#8a7b62', look('wood')); for (const dx of [-.85, .85]) slab(x + dx - .04, x + dx + .04, 0, .42, z - .22, z + .22, '#6f6250', look('wood')); }); api.seat(x, z, 0, g + .47); }
  }

  // ----- Paddies, a lotus pond and the farm lanes -----
  {
    slab(91.5, 94.5, .001, .03, -72, 2, '#c0a487', look('paving'));
    slab(94.5, 139, .001, .03, -38.4, -36, '#c0a487', look('paving'));
    const plots = [];
    for (const x0 of [96, 106.6, 117.2, 127.8]) for (const z0 of [-71.8, -63.4, -55, -46.6, -34.6, -26, -17.4]) {
      if (z0 > -47 && x0 > 115) continue;
      plots.push([x0, z0]);
    }
    for (const [x0, z0] of plots) {
      const x1 = x0 + 9.4, z1 = z0 + 7.6, lotus = x0 === 96 && z0 === -63.4;
      const stage = lotus ? 'lotus' : pick(['young', 'grown', 'grown', 'ripe', 'young']);
      slab(x0, x1, .02, .06, z0, z1, lotus ? '#4b6a62' : '#4f6658', look('water'));
      api.nogo?.(x0 + .12, x1 - .12, z0 + .12, z1 - .12);
      for (const [a, b, c, d] of [[x0 - .5, x1 + .5, z0 - .5, z0], [x0 - .5, x1 + .5, z1, z1 + .5], [x0 - .5, x0, z0, z1], [x1, x1 + .5, z0, z1]])
        slab(a, b, 0, .14, c, d, '#7d7451', look('grass'));
      if (lotus) {
        for (let k = 0; k < 70; k++) {
          const x = x0 + .5 + rnd() * (x1 - x0 - 1), z = z0 + .5 + rnd() * (z1 - z0 - 1), r = .25 + rnd() * .3, y = .07 + rnd() * .5;
          rod([x, .05, z], [x, y, z], .012, .012, '#5d7a3a', 'leaf', 4);
          cone(x, y, z, r, r * .8, .03, pick(['#4f7d3a', '#5a8a42', '#46733a']), look('leaf', {segments: 12, wind: true}));
          if (rnd() < .14) ellipsoid(x + .05, y + .25, z, .09, .12, .09, pick(['#e89ab3', '#f2b8c9', '#f6f0f0']), look('fabric', {segments: 8, wind: true}));
        }
        continue;
      }
      const h = stage === 'young' ? .3 : stage === 'grown' ? .62 : .78, col = stage === 'ripe' ? ['#c9b45a', '#b9a74e', '#d2bd66'] : ['#7aa04a', '#6f9644', '#86a852'];
      for (let r = z0 + .35; r < z1 - .2; r += .55) for (let c = x0 + .3; c < x1 - .2; c += .5)
        if (rnd() < .92) tuft(c + (rnd() - .5) * .08, r + (rnd() - .5) * .08, h + rnd() * .12, 4, stage === 'young' ? .04 : .07, pick(col));
    }
    // A scarecrow in a ripe field and a hand tractor parked on the lane.
    {
      const sx = 101, sz = -51;
      rod([sx, 0, sz], [sx, 1.9, sz], .04, .04, '#6f5a40', 'wood', 5); rod([sx - .7, 1.45, sz], [sx + .7, 1.45, sz], .03, .03, '#6f5a40', 'wood', 5);
      box(sx, 1.35, sz, .5, .55, .25, '#3f6d9a', look('fabric', {wind: true})); ellipsoid(sx, 1.85, sz, .17, .19, .17, '#d9c99a', look('fabric', {segments: 8}));
      cone(sx, 2.02, sz, .38, .02, .2, '#c9b47a', look('fabric', {segments: 12}));
    }
    {
      const tx = 93, tz = -30;
      box(tx, .62, tz, .7, .5, 1.1, '#c23d2f', look('metal')); for (const dx of [-.5, .5]) cone(tx + dx, .42, tz + .2, .42, .42, .18, '#222', look('fabric', {segments: 14, rz: Math.PI / 2}));
      for (const dx of [-.3, .3]) rod([tx + dx, .8, tz - .5], [tx + dx * 1.5, 1.15, tz - 1.6], .025, .025, '#555', 'metal', 6);
      api.block(tx, tz - .3, 1.2, 2.2);
    }
    // A small earth god shrine where the lane meets the road.
    {
      const sx = 96.4, sz = -1.8;
      slab(sx - .8, sx + .8, 0, 1.1, sz - .6, sz + .6, '#b33c2c', solid('stone'));
      slab(sx - .95, sx + .95, 1.1, 1.22, sz - .75, sz + .75, '#3f6e5c', look('rooftile'));
      slab(sx - .45, sx + .45, .35, .9, sz + .6, sz + .62, '#2c2420', look('stone'));
      cone(sx, .3, sz + 1.1, .16, .2, .26, '#7d6a4a', look('metal', {segments: 12}));
      window.villageSmoke.push([sx, .6, sz + 1.1, 1]);
    }
    // Egrets' favorite perches, and silvergrass along the lanes.
    for (let z = -70; z < -2; z += 1.8) if (rnd() < .5) silvergrass(91 + rnd() * .4, z, .9 + rnd() * .5);
    for (let k = 0; k < 10; k++) palm(91 - rnd() * .4, -66 + k * 6.6, 7 + rnd() * 2.5, true);
  }

  // ----- A farmhouse (三合院) with a drying yard -----
  {
    const brick = '#a65a42', tile = '#9b4a33', id = 'farm';
    wall('x', -35, 118, 137, 0, 3.4, .3, brick, [], {material: 'brick'});
    api.room(id, 124.1, 130.9, -34.8, -29.2);
    slab(124.1, 130.9, 0, .012, -34.8, -29.2, '#b07a5e', look('paving'));
    wall('x', -29, 118, 124, 0, 3.4, .3, brick, [], {material: 'brick'});
    wall('x', -29, 131, 137, 0, 3.4, .3, brick, [], {material: 'brick'});
    wall('x', -29, 124, 131, 0, 3.4, .3, brick, [{a: 126.6, b: 128.4, lo: 0, hi: 2.5}, {a: 124.6, b: 125.9, lo: 1, hi: 2.1, glass: '#7c8a82'}, {a: 129.1, b: 130.4, lo: 1, hi: 2.1, glass: '#7c8a82'}], {material: 'brick'});
    for (const x of [118.15, 136.85]) wall('z', x, -35, -12, 0, 3.4, .3, brick, [], {material: 'brick'});
    for (const x of [123.85, 131.15]) wall('z', x, -29, -12, 0, 3.4, .3, brick, [{a: -24, b: -22.6, lo: 1, hi: 2.1, glass: '#7c8a82'}, {a: -18.2, b: -16.4, lo: 0, hi: 2.3, glass: '#5a4636', frame: '#3e3026'}], {material: 'brick'});
    for (const [xa, xb] of [[118, 124], [131, 137]]) wall('x', -12.15, xa, xb, 0, 3.4, .3, brick, [], {material: 'brick'});
    gableRoof(118, 137, -35, -29, 3.4, 2, true, tile, {gableColor: brick, gableMaterial: 'brick', roof: id});
    slab(124.1, 130.9, 3.1, 3.15, -34.8, -29.2, '#7a5c40', look('plank', {roof: id}));
    // The hall: an altar table with red lamps and an incense burner under the ancestors' tablets.
    slab(126.2, 128.8, 0, 1.05, -34.8, -34.1, '#6b2a1f', solid('wood'));
    slab(126.6, 128.4, 1.05, 1.9, -34.8, -34.7, '#3a2a22', look('wood'));
    for (const x of [126.5, 128.5]) { cone(x, 1.25, -34.4, .1, .07, .32, '#d43a2c', look('lamp', {segments: 10})); }
    cone(127.5, 1.12, -34.35, .12, .14, .14, '#8a6a3a', look('metal', {segments: 12}));
    window.villageSmoke.push([127.5, 1.25, -34.35, 1]); lamps.push([127.5, 1.6, -33.8, 1]);
    for (const x of [125.2, 129.8]) { chair(x, -32.6, x < 127 ? Math.PI / 2 : -Math.PI / 2, '#6b4a33'); api.seat(x, -32.6, x < 127 ? Math.PI / 2 : -Math.PI / 2, .46); }
    gableRoof(118, 124, -29, -12, 3.2, 1.7, false, tile, {gableColor: brick, gableMaterial: 'brick'});
    gableRoof(131, 137, -29, -12, 3.2, 1.7, false, tile, {gableColor: brick, gableMaterial: 'brick'});
    slab(126.4, 128.6, 2.55, 2.8, -28.83, -28.8, '#c43a2e', look('metal'));
    api.label?.({x: 127.5, y: 2.68, z: -28.78, ry: 0, w: 2, h: .24, lines: ['吳家'], bg: '#c43a2e', fg: '#f2d27a', serif: true});
    for (const x of [125.9, 129.1]) { slab(x - .12, x + .12, .6, 2.4, -28.83, -28.8, '#c43a2e', look('metal')); }
    // Drying yard: rice spread thin and raked into furrows, a rake, sacks and a bamboo basket.
    slab(124.2, 130.8, .002, .022, -28.8, -12, '#b0705a', look('brick'));
    slab(124.8, 130.2, .023, .04, -27, -14, '#d4b85e', look('sand'));
    for (let z = -26.6; z < -14; z += .5) slab(124.8, 130.2, .04, .05, z, z + .08, '#c2a650', look('sand'));
    rod([125, .02, -15], [126.5, .9, -16.4], .02, .02, '#7a6448', 'wood', 5); slab(124.7, 125.3, .02, .08, -15.1, -14.9, '#7a6448', look('wood'));
    for (let k = 0; k < 4; k++) box(130.4, .3 + (k % 2) * .5, -27.5 + Math.floor(k / 2) * .7, .55, .5, .4, '#d8cfb4', look('fabric'));
    api.block(130.4, -27.15, .7, 1.5);
    cone(123.2, .22, -13.4, .4, .35, .44, '#a2834e', look('wood', {segments: 14}));
    car(121, -6, -Math.PI / 2, '#2f5f9e');
    // Behind the house: a water tower on legs, a pump house, the chickens' coop and a vegetable patch.
    for (const [dx, dz] of [[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]]) rod([119.5 + dx, 0, -44.5 + dz], [119.5 + dx * .7, 6, -44.5 + dz * .7], .07, .06, '#8b8f8b', 'metal', 6);
    cone(119.5, 7, -44.5, 1.1, 1.1, 2, '#c9c3b2', look('metal', {segments: 16})); cone(119.5, 8.1, -44.5, 1.1, .2, .3, '#a7a294', look('metal', {segments: 16}));
    api.block(119.5, -44.5, 1.8, 1.8);
    slab(121.5, 123.5, 0, 2.2, -46.5, -44.5, '#b3afa4', solid('stone')); slab(121.3, 123.7, 2.2, 2.3, -46.7, -44.3, '#7f8b88', look('corrugated'));
    slab(121.5, 124.5, 0, 1.2, -42, -40, '#8a7b62', solid('plank')); slab(121.3, 124.7, 1.2, 1.3, -42.2, -39.8, '#83908f', look('corrugated'));
    for (let r = -46.2; r < -39.6; r += .55) for (let c = 126.3; c < 136.8; c += .6) tuft(c, r, .3 + rnd() * .12, 7, .14, pick(['#5f8f3a', '#6aa03f', '#4f7d33']));
    slab(126, 137, .001, .05, -46.5, -39.3, '#6a5a44', look('ground'));
    api.nogo?.(126.1, 136.9, -46.4, -39.4);
    for (const [x, z] of [[116.5, -15], [138, -33], [116.6, -32]]) broadTree(x, z, 6.5 + rnd() * 2);
    bamboo(138, -20); bougainvillea(124, 3.2, -11.95, 2.2);
  }

  // ----- Fish ponds south of the road, with aerators, a guard hut and feed -----
  {
    for (const [x0, x1] of [[88, 109], [111, 132]]) {
      const z0 = 13, z1 = 24.5;
      slab(x0, x1, -.5, -.48, z0, z1, '#56786f', look('water'));
      slab(x0 - .3, x0, -.6, .12, z0 - .3, z1 + .3, '#a3a093', look('stone')); slab(x1, x1 + .3, -.6, .12, z0 - .3, z1 + .3, '#a3a093', look('stone'));
      slab(x0, x1, -.6, .12, z0 - .3, z0, '#a3a093', look('stone')); slab(x0, x1, -.6, .12, z1, z1 + .3, '#a3a093', look('stone'));
      api.nogo?.(x0, x1, z0, z1);
      for (const [x, z] of [[x0 + 5, z0 + 3.5], [x1 - 6, z1 - 3.5]]) {
        box(x, -.35, z, 1.4, .25, .6, '#e6e2d6', look('fabric'));
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6; box(x + .9, -.4 + Math.sin(a) * .35, z + Math.cos(a) * .35, .1, .24, .1, '#d14a3a', look('metal')); }
        rod([x, -.25, z], [x0 - .2, .1, z], .015, .015, '#202020', 'metal', 4);
      }
    }
    slab(85, 88, .001, .02, 11, 26, '#c0a487', look('paving'));
    slab(109, 111, .001, .02, 11, 26, '#c0a487', look('paving'));
    // Guard hut on short stilts with a corrugated roof, a bench and feed sacks.
    const hx = 135.6, hz = 17;
    for (const [dx, dz] of [[-1.4, -1.6], [1.4, -1.6], [1.4, 1.6], [-1.4, 1.6]]) rod([hx + dx, 0, hz + dz], [hx + dx, .6, hz + dz], .08, .08, '#8b8f8b', 'stone', 6);
    slab(hx - 1.6, hx + 1.6, .6, .7, hz - 1.8, hz + 1.8, '#8a7b62', look('plank'));
    wall('z', hx + 1.5, hz - 1.8, hz + 1.8, .7, 2.9, .12, '#a89c82', [], {material: 'plank'});
    wall('x', hz - 1.75, hx - 1.6, hx + 1.6, .7, 2.9, .12, '#a89c82', [{a: hx - .6, b: hx + .6, lo: 1.5, hi: 2.3}], {material: 'plank'});
    wall('x', hz + 1.75, hx - 1.6, hx + 1.6, .7, 2.9, .12, '#a89c82', [], {material: 'plank'});
    slab(hx - 2, hx + 2, 2.9, 3, hz - 2.2, hz + 2.2, '#7f8b88', look('corrugated'));
    api.block(hx, hz, 3.2, 3.6, 0, 2.9);
    slab(hx - 2.6, hx - 1.8, .42, .47, hz - 1, hz + 1, '#8a7b62', solid('wood')); api.seat(hx - 2.2, hz, -Math.PI / 2, .47);
    for (let k = 0; k < 6; k++) slab(133.2 + (k % 3) * .6, 133.8 + (k % 3) * .6, Math.floor(k / 3) * .22, Math.floor(k / 3) * .22 + .2, 13.2, 14, '#d6c79a', look('fabric'));
    api.block(134.1, 13.6, 1.9, .9);
  }

  // ----- Grass and wild plants over the open ground east of the ditch -----
  for (let k = 0; k < 420; k++) {
    const x = 82 + rnd() * 58, z = -74 + rnd() * 100;
    const busy = (x > 95.5 && x < 138 && z > -72.5 && z < -9) || (x > 117.5 && x < 137.5 && z > -36 && z < -11) || (z > 1 && z < 11) || (x > 87.5 && x < 132.5 && z > 12.5 && z < 25) || (x > 91 && x < 95);
    if (busy) continue;
    tuft(x, z, .22 + rnd() * .24, 6, .16, pick(['#6f8446', '#7c8d4f', '#657a40', '#8a9257']));
  }

  // ---------- Things to do: small interactions with no case content ----------
  // Each is drawn as its own pickable object; game.js says what happens (window.villageThing).
  let thingId = 10000;
  function thing(key, x, z, verb, draw) {
    const id = thingId++;
    api.beginObject(id); draw(); api.endObject();
    api.secret(id, x, z, () => window.villageThing?.(key), verb);
  }
  {
    // The temple: divination blocks and a cup of fortune sticks on the offering table, incense by the burner.
    thing('blocks', 3.4, -24.5, '擲筊', () => { for (const dx of [-.09, .09]) ellipsoid(3.4 + dx, .93, -25.6, .08, .03, .045, '#b8322a', look('wood', {segments: 8})); });
    thing('lots', .8, -24.5, '抽籤', () => {
      cone(.8, 1.05, -25.6, .1, .09, .3, '#7d5a32', look('wood', {segments: 12}));
      for (let k = 0; k < 9; k++) { const a = k * TAU / 9; rod([.8 + Math.cos(a) * .05, 1.1, -25.6 + Math.sin(a) * .05], [.8 + Math.cos(a) * .07, 1.4, -25.6 + Math.sin(a) * .07], .008, .008, '#c9a76a', 'wood', 4); }
    });
    thing('incense', 3.6, -9.4, '上香', () => { box(3.6, .45, -10, .26, .9, .26, '#a8442f', look('wood')); for (let k = 0; k < 6; k++) rod([3.52 + (k % 3) * .08, .9, -10.04 + Math.floor(k / 3) * .08], [3.52 + (k % 3) * .08, 1.25, -10.04 + Math.floor(k / 3) * .08], .006, .006, '#b8322a', 'wood', 4); });
    // The drinks machine, the notice board, the fish pond, the morning catch and the fruit stall.
    thing('drink', 15.2, 9.9, '買一罐飲料', () => { box(15.5, 1.1, 10.57, .14, .34, .02, '#2c2c2c', look('metal')); box(15.2, .3, 10.57, .5, .16, .02, '#1d1d1d', look('metal')); });
    thing('notices', 26, 3.1, '看公告', () => slab(26.75, 27.2, 1.75, 2.1, 2.38, 2.39, '#f6c9c0', look('fabric')));
    thing('fish', -66, -9, '餵魚', () => { cone(-65.2, .18, -9.35, .17, .14, .36, '#3f78a8', look('metal', {segments: 12})); });
    thing('catch', -26, 20.2, '看漁獲', () => { box(-26.4, .17, 20.6, .7, .34, .45, '#f0efe9', look('fabric')); for (let k = 0; k < 3; k++) ellipsoid(-26.6 + k * .2, .36, 20.6, .06, .03, .2, pick(['#c8ccd0', '#d98a7a', '#b9c2c6']), look('metal', {segments: 6})); });
    thing('fruit', -10.6, -4.9, '挑水果', () => { cone(-9.45, .86, -4.05, .16, .2, .12, '#a2834e', look('wood', {segments: 10})); for (let k = 0; k < 4; k++) ellipsoid(-9.5 + (k % 2) * .1, .95, -4.1 + Math.floor(k / 2) * .1, .05, .05, .05, '#9bbf4a', look('skin', {segments: 7})); });
    // The station quarter.
    thing('timetable', -129.65, 5.6, '看時刻表', () => slab(-130.3, -129, 1.26, 1.42, 6.8, 6.82, '#f3d34a', look('fabric')));
    thing('betel', -111.6, 11, '看檳榔攤', () => box(-111.6, .96, 11.56, .6, .1, .06, '#e8417a', look('lamp')));
    thing('tanks', -125.8, 16.3, '看水族箱', () => slab(-126.1, -125.5, 1.6, 1.75, 17.25, 17.45, '#e9e6dd', look('fabric')));
    thing('river', -90.5, 2.8, '看河', () => { for (let k = 0; k < 8; k++) slab(-90.6, -90.4, .95 + k * .1, 1.05 + k * .1, 1.98, 2.02, k % 2 ? '#c8312a' : '#f1efe8', look('metal')); });
    thing('busstop', -111.2, 14.6, '看站牌', () => slab(-111.22, -111.18, 1.2, 1.8, 15.3, 15.9, '#f1efe8', look('metal')));
    thing('exercise', -117.5, -45.2, '轉一轉', () => cone(-117.5, 1.2, -45.95, .12, .12, .08, '#e2b33c', look('metal', {segments: 10, rx: Math.PI / 2})));
    // The farm: the rake in the drying yard, the shrine by the road, the lotus pond and the aerators.
    thing('rice', 126.8, -17.2, '翻穀', () => { rod([126.1, .04, -16.2], [126.9, 1.1, -17.4], .02, .02, '#7a6448', 'wood', 5); slab(125.6, 126.6, .03, .09, -16.25, -16.15, '#7a6448', look('wood')); });
    thing('shrine', 96.4, -.1, '拜土地公', () => {
      slab(95.9, 96.9, 0, .55, -1.12, -.9, '#8a3c2a', look('wood'));
      for (const dx of [-.25, .25]) cone(96.4 + dx, .62, -1, .03, .03, .14, '#d43a2c', look('lamp', {segments: 8}));
      for (const dx of [-.06, .06]) ellipsoid(96.4 + dx, .6, -1, .05, .05, .05, '#e88a2c', look('skin', {segments: 7}));
    });
    thing('lotus', 95, -59.6, '看荷花', () => {
      rod([95.2, 0, -58.2], [95.2, 1.1, -58.2], .03, .03, '#6f5a40', 'wood', 5);
      slab(95.18, 95.22, .8, 1.15, -58.65, -57.75, '#e9e2cf', look('wood'));
      for (const side of [-1, 1]) api.label?.({x: 95.2 + side * .021, y: .975, z: -58.2, ry: side * Math.PI / 2, w: .86, h: .31, lines: ['荷花池', 'LOTUS POND  蓮池'], bg: '#e9e2cf', fg: '#3f6e3a'});
    });
    thing('aerator', 110.3, 18, '看水車', () => { rod([109.7, 0, 18], [109.7, 1.1, 18], .04, .04, '#8b8f8b', 'metal', 6); box(109.7, 1.2, 18, .3, .36, .2, '#c9c3b2', look('metal')); });
  }

  // ---------- Items that can be examined ----------
  for (const a of api.items || []) {
    if (a.type !== 'item') continue;
    api.beginObject(a.index);
    window.villageItemModel?.(api, a.model, a.x, a.y || 0, a.z, a.heading || 0);
    api.endObject();
  }
  api.spawn(L.spots.arrive.x, L.spots.arrive.z);
  // ---------- Beyond the old edges: the town, the port, the hamlets and the coast (village-districts.js) ----------
  const kit = {box, cone, ellipsoid, mesh, slab, quad, rod, wall, grille, sign, look, solid, rnd, pick, HP, BANK, CUTS,
    stadium, shophouse, gableRoof, casuarina, silvergrass, tuft, shrub, palm, broadTree, bamboo, bougainvillea, pot, crate, foam, scooter, stool, table,
    roundTable, chair, shelf, car, streetLamp, waterTank, lamps, setMute: v => { mute = v; }, seed: v => v === undefined ? seed : (seed = v)};
  window.buildVillageDistricts?.(api, kit);
  // ---------- The institute and the city hospital (village-intern-world.js), last so nothing else moves ----------
  window.buildInternPlaces?.(api, kit);
  // ---------- Furniture and wall pieces for every room (village-rooms.js), fitted around everything above ----------
  window.buildVillageRooms?.(api, kit);
};

// Vehicles that drive through, built at the origin facing +Z: the same sedan and scooter that stand parked
// around the village. A scooter's rider is a seated person drawn by world.js, not part of the model.
window.villageVehicleModel = function (api, kind, col, lite = false) {
  const {box, cone, ellipsoid} = api;
  if (kind === 'boat') {
    // Reuse the moored workboat, shifted from its quay position to the origin.
    const dx = -6.4, dy = .95, dz = -21.2, at = (x, y, z) => [x + dx, y + dy, z + dz];
    window.buildHarborBoat?.({...api,
      box: (x, y, z, ...r) => box(...at(x, y, z), ...r), cone: (x, y, z, ...r) => cone(...at(x, y, z), ...r), ellipsoid: (x, y, z, ...r) => ellipsoid(...at(x, y, z), ...r),
      mesh: (v, idx, ...r) => api.mesh(v.map((c, i) => c + [dx, dy, dz][i % 3]), idx, ...r)});
    return;
  }
  const HP = window.harborProps;
  HP.models[kind === 'scooter' ? 'scooter' : 'car'].build(HP.parts.kit(api, {color: col}), lite, {});
};

// Small examinable things, modelled at true size and resting on whatever surface y gives.
window.villageItemModel = function villageItemModel(api, kind, x, y, z, h) {
  const {box, cone, ellipsoid} = api, o = (m = 'fabric') => ({material: m, ry: h});
  const at = (dx, dz) => [x + Math.cos(h) * dx + Math.sin(h) * dz, z - Math.sin(h) * dx + Math.cos(h) * dz];
  const put = (dx, dy, dz, w, hh, d, c, m) => { const [a, b] = at(dx, dz); box(a, y + dy, b, w, hh, d, c, o(m)); };
  const rod = (dx, dy, dz, r, hh, c, m) => { const [a, b] = at(dx, dz); cone(a, y + dy, b, r, r, hh, c, {material: m || 'metal', ry: h, segments: 10}); };
  switch (kind) {
    // A photo album: a padded cover with a title plate, brass corners and a block of thick pages.
    case 'album':
      put(0, .03, 0, .34, .06, .27, '#6d3a2c'); put(0, .062, 0, .3, .004, .23, '#e9e2cf');
      put(-.155, .031, 0, .035, .058, .27, '#5c3024');
      put(.02, .062, -.07, .15, .003, .05, '#cbb087');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(sx * .15, .061, sz * .115, .035, .003, .035, '#b79a62');
      break;
    // A ring binder: a spine with a written label, loose papers inside, and a corner band.
    case 'folder':
      put(0, .015, 0, .24, .03, .32, '#3d6c8e'); put(.02, .032, .01, .21, .004, .29, '#f1eee4');
      put(-.112, .017, 0, .022, .034, .32, '#2f5876');
      put(-.112, .035, -.05, .016, .002, .12, '#eceadf');
      put(.085, .036, .09, .09, .002, .11, '#c9d6de');
      break;
    // A letter half out of its envelope, with a stamp and the ink of a postmark.
    case 'letter':
      put(0, .004, 0, .21, .006, .29, '#f3f0e6'); put(.03, .009, -.04, .22, .006, .11, '#dbe4ea');
      put(0, .008, .06, .19, .002, .09, '#eae6d8');
      put(.065, .009, .105, .032, .002, .042, '#b8463a');
      put(.02, .009, .1, .05, .002, .05, '#8d8c86');
      break;
    // Newspaper cuttings, the top one showing its masthead and one marked column.
    case 'clipping':
      for (let k = 0; k < 3; k++) put(-.05 + k * .06, .004 + k * .002, k * .03, .19, .004, .26, k % 2 ? '#e6dfc9' : '#efe9d6');
      put(.07, .013, .15, .15, .002, .035, '#55524a');
      put(.03, .013, .02, .05, .002, .16, '#d8cf9e');
      for (let k = 0; k < 4; k++) put(.1, .013, .12 - k * .05, .06, .001, .03, '#9d9a90');
      break;
    // A folded leaflet with a picture panel and a line of type.
    case 'leaflet':
      put(0, .004, 0, .15, .006, .21, '#f6e7b5'); put(0, .009, -.05, .12, .002, .05, '#c94b3a');
      put(0, .008, .04, .1, .002, .07, '#7fa9b8');
      put(0, .008, -.005, .11, .001, .012, '#8a7f63');
      put(0, .0075, 0, .004, .003, .21, '#e0d19d');
      break;
    // A glass bottle with a paper label and a sealed cap.
    case 'bottle':
      cone(x, y + .06, z, .035, .035, .12, '#e9e6dd', {material: 'glass', segments: 12});
      cone(x, y + .125, z, .035, .018, .015, '#e9e6dd', {material: 'glass', segments: 12});
      cone(x, y + .145, z, .018, .018, .028, '#e9e6dd', {material: 'glass', segments: 12});
      cone(x, y + .055, z, .037, .037, .06, '#e4dcc4', {material: 'paint', segments: 12});
      cone(x, y + .162, z, .021, .021, .018, '#d24a3a', {material: 'stone', segments: 12});
      break;
    // A wall calendar: a red month block over a grid of weeks, hung on a ring.
    case 'calendar':
      put(0, .25, 0, .32, .46, .01, '#f4f1e8'); put(0, .43, -.005, .32, .08, .01, '#c43a2e');
      put(0, .378, -.005, .3, .018, .008, '#e8e2d2');
      for (let k = 0; k < 5; k++) put(0, .34 - k * .055, -.006, .29, .004, .006, '#aeb3ae');
      for (let k = 0; k < 6; k++) put(-.12 + k * .048, .265, -.006, .004, .17, .006, '#aeb3ae');
      put(.06, .285, -.008, .03, .03, .006, '#c43a2e');
      rod(0, .49, 0, .012, .03, '#9ea19c');
      break;
    // A laptop: a keyboard deck with a trackpad, and a screen in its bezel on a hinge.
    case 'laptop': {
      put(0, .012, 0, .33, .02, .23, '#9da3a6', 'metal');
      put(0, .023, .01, .27, .003, .13, '#4a4f52', 'metal');
      put(0, .023, -.07, .09, .003, .06, '#b6bbbd', 'metal');
      const [a, b] = at(0, -.11); box(a, y + .13, b, .33, .22, .012, '#2b3033', {material: 'metal', ry: h});
      const [c2, d2] = at(0, -.116); box(c2, y + .133, d2, .29, .18, .004, '#55707c', {material: 'glass', ry: h});
      put(0, .026, -.105, .33, .018, .018, '#7f8588', 'metal'); break;
    }
    // A framed photograph with a mount, a figure in it, and a leg behind.
    case 'photo':
      put(0, .12, 0, .2, .25, .02, '#5a4030', 'wood'); put(0, .12, .012, .16, .2, .004, '#cbb79c');
      put(0, .125, .015, .12, .15, .003, '#9fb0ab');
      put(0, .105, .017, .04, .07, .002, '#6d7f82');
      put(0, .08, -.045, .03, .14, .004, '#4e3728', 'wood');
      break;
    // A cardboard box, taped shut, with a hand-written label.
    case 'box':
      put(0, .1, 0, .34, .2, .26, '#b48f5e');
      put(0, .198, 0, .345, .012, .265, '#c29a68');
      put(0, .206, 0, .05, .004, .27, '#ddd6c4');
      put(0, .206, .04, .36, .004, .05, '#ddd6c4');
      put(.06, .15, .132, .14, .07, .004, '#efe9da');
      break;
    // A pocket notebook: a soft cover, the white edge of its pages, a spiral and an elastic.
    case 'notebook':
      put(0, .01, 0, .17, .016, .23, '#41604f');
      put(0, .011, .005, .158, .013, .215, '#f0ece0');
      put(0, .012, 0, .17, .017, .225, '#41604f');
      for (let k = 0; k < 7; k++) rod(-.086, .011, -.09 + k * .03, .005, .02, '#b9bcb7');
      put(.055, .02, 0, .008, .003, .23, '#2d2f33');
      break;
    // A hardbound journal with a ribbon marker between its pages.
    case 'journal':
      put(0, .02, 0, .21, .035, .28, '#7e2f2b'); put(0, .039, 0, .19, .004, .26, '#ece6d4');
      put(-.098, .021, 0, .024, .037, .28, '#6b2623');
      put(.01, .041, .17, .012, .002, .07, '#d8b24a');
      put(0, .04, -.09, .11, .002, .035, '#cfa96a');
      break;
    // A printed chart: a titled sheet with an axis and a row of bars.
    case 'chart':
      put(0, .004, 0, .3, .006, .21, '#eef1ee');
      put(0, .008, .085, .22, .002, .014, '#5c6a72');
      put(-.125, .008, -.01, .004, .002, .16, '#5c6a72');
      put(0, .008, -.088, .25, .002, .003, '#5c6a72');
      for (let k = 0; k < 5; k++) put(-.1 + k * .05, .009, .03 - (k % 3) * .02, .02, .004, .05, '#3c76a8');
      break;
    // A poster with a border, a picture panel and tape at its corners.
    case 'poster':
      put(0, .6, 0, .6, .84, .012, '#f1ead6'); put(0, .82, -.008, .5, .14, .006, '#2f6a9f');
      put(0, .58, -.008, .44, .34, .005, '#9fb6ae');
      put(0, .34, -.008, .46, .025, .005, '#6c7a74');
      for (const sx of [-1, 1]) put(sx * .27, .99, -.009, .07, .05, .004, '#e3dfd0');
      break;
    // A glass jar with a screw lid, a label, and something kept inside.
    case 'jar':
      cone(x, y + .1, z, .09, .085, .2, '#d8d0bc', {material: 'glass', segments: 14});
      cone(x, y + .055, z, .091, .091, .07, '#e7e0cc', {material: 'paint', segments: 14});
      cone(x, y + .035, z, .082, .082, .07, '#b0a98e', {material: 'stone', segments: 14});
      cone(x, y + .212, z, .086, .086, .026, '#8d8f8a', {material: 'metal', segments: 14});
      break;
    default: put(0, .02, 0, .2, .04, .2, '#bbb');
  }
};
