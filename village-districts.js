// The land beyond the old edges of 汐尾村. North of the bank lies the town, with its main street,
// civic buildings, market hall, park, bus station and junior high school, and tea fields under the
// hills. Houses, trees and vehicles are models stored once and placed as copies, so a town of them
// costs little memory. Built after the village, with the village's own helpers.
window.buildVillageDistricts = function buildVillageDistricts(api, K) {
  'use strict';
  const {box, cone, ellipsoid, slab, quad, rod, wall, sign, look, solid, rnd, pick, HP, BANK} = K;
  const TAU = Math.PI * 2, H1 = 3.9, HN = 3.1;
  const ASPHALT = '#5b5e5b', WALK = '#a6a297', GRASS = '#8d8a6b';

  // ---------- Models made from the village's own builders ----------
  // The random sequence is rewound for the lighter copy, so both copies of a model match.
  function model(name, draw, opt = {}) {
    api.model?.(name, lite => { const s = K.seed(); draw(lite); if (!lite) K.seed(s); }, {near: 80, far: 900, shareLite: true, ...opt});
  }
  const TREE = {
    broad: v => K.broadTree(0, 0, 6 + v * 1.1),
    palm: v => K.palm(0, 0, 6.5 + v),
    betel: v => K.palm(0, 0, 7 + v, true),
    casuarina: v => K.casuarina(0, 0, 9 + v * 1.2),
    bamboo: () => K.bamboo(0, 0)
  };
  function tree(kind, x, z, v = Math.floor(rnd() * 4)) {
    const name = 'tree:' + kind + ':' + (kind === 'bamboo' ? 0 : v);
    model(name, () => TREE[kind](v), {far: 600});
    api.instance?.(name, x, 0, z, rnd() * TAU);
    const r = kind === 'bamboo' ? 1.8 : .4;
    api.block(x, z, r, r);
  }

  // Town houses (透天厝) as copies. zf is the street-side face; front 's' means the street lies south.
  const WALL = '#d7cbb6', TONES = ['#d6cab4', '#c9bba2', '#dcd3c2', '#cbbfa8', '#e0d8c6', '#bfb39c', '#d3c7b0', '#c7c1b3'];
  const WIDTHS = [6.5, 7.5, 8.5, 10];
  const SIGN_COLORS = [['#b33a2e', '#f2ead8'], ['#f1ede2', '#2a4f7a'], ['#2f5f8a', '#f4efe2'], ['#d8a73b', '#6b2219'], ['#f4f1e8', '#b03228'], ['#2f6b4a', '#f4efe2']];
  function townHouse(x0, w, zf, front, o = {}) {
    const d = o.depth || 13, floors = o.floors || pick([2, 3, 3, 4]), arcade = o.arcade || 0, tone = o.tone || pick(TONES);
    // Each shape is built once in a neutral wall color that every copy tints with its own tone.
    const name = `house:${w}:${d}:${floors}:${arcade}`;
    model(name, () => K.shophouse(name, {x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, front: 's', floors, arcade, tone: WALL}), {tint: WALL});
    const sgn = front === 's' ? 1 : -1, cx = x0 + w / 2, cz = zf - sgn * d / 2;
    api.instance?.(name, cx, 0, cz, front === 's' ? 0 : Math.PI, tone);
    // The body blocks walking; the arcade in front stays open between its two corner pillars.
    api.block(cx, cz - sgn * arcade / 2, w, d - arcade, 0, H1);
    if (arcade) for (const x of [x0 + .3, x0 + w - .3]) api.block(x, zf - sgn * .25, .5, .5, 0, H1);
    if (o.sign) { const [bg, fg] = pick(SIGN_COLORS); sign('x', zf, sgn, x0 + .8, x0 + w - .8, H1 + .2, H1 + 1.05, bg, fg, undefined, o.sign); }
    return {x0, x1: x0 + w, zf, cx, cz, arcade, sgn, top: H1 + (floors - 1) * HN};
  }
  // A row of houses along one street edge from xa to xb; leftover room becomes an alley.
  function houseRow(xa, xb, zf, front, o = {}) {
    const out = [], signs = [...(o.signs || [])];
    let x = xa;
    while (xb - x >= 6.5) {
      const fits = WIDTHS.filter(w => w <= xb - x), w = fits[Math.floor(rnd() * fits.length)];
      out.push(townHouse(x, w, zf, front, {...o, sign: rnd() < (o.signRate || 0) ? signs.shift() : undefined}));
      x += w;
      if (o.alleys && rnd() < o.alleys) x += 1.6 + rnd() * 1.2;
    }
    return out;
  }
  const SHOPS = [['早餐店', 'BREAKFAST'], ['五金行', 'HARDWARE'], ['書局', 'BOOKS'], ['麵包店', 'BAKERY'], ['水電行', 'PLUMBING'], ['茶行', 'TEA'],
    ['銀樓', 'JEWELRY'], ['眼鏡行', 'OPTICIAN'], ['文具店', 'STATIONERY'], ['電器行', 'APPLIANCES'], ['機車行', 'SCOOTER REPAIR'], ['小吃部', 'EATERY'],
    ['冰果室', 'ICE & FRUIT'], ['便利商店', 'CONVENIENCE STORE'], ['洗衣店', 'LAUNDRY'], ['鐘錶行', 'WATCHES'], ['米店', 'RICE'], ['花店', 'FLORIST'],
    ['豆花', 'TOFU PUDDING'], ['牛肉麵', 'BEEF NOODLES'], ['理髮廳', 'BARBER'], ['布莊', 'FABRICS'], ['鞋店', 'SHOES'], ['滷味', 'BRAISED SNACKS'],
    ['刈包', 'GUA BAO'], ['水餃', 'DUMPLINGS'], ['自助餐', 'BUFFET'], ['手搖飲', 'TEA DRINKS'], ['影印店', 'COPY SHOP'], ['寵物美容', 'PET GROOMING']];

  // Street furniture along a frontage: scooters in the arcades, plants, a bicycle or two.
  function frontLife(h) {
    const {x0, x1, zf, arcade, sgn} = h, w = x1 - x0;
    if (arcade) {
      const z = zf - sgn * arcade * .55, n = Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) HP.place(api, 'scooter', x0 + 1.2 + k * .85, z, sgn > 0 ? 0 : Math.PI, {color: pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a', '#e8e2cf', '#1f1f1f', '#b8b49a'])});
      if (rnd() < .5) HP.place(api, 'pot', x1 - .6, zf - sgn * .5, rnd() * TAU, {color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])});
    } else {
      if (rnd() < .45) HP.place(api, 'scooter', x0 + w * .7, zf + sgn * .9, sgn > 0 ? Math.PI / 2 : -Math.PI / 2, {color: pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a'])});
      if (rnd() < .5) for (let k = 0; k < 1 + Math.floor(rnd() * 3); k++) HP.place(api, 'pot', x0 + .5 + k * .55, zf + sgn * .4, rnd() * TAU, {s: .8 + rnd() * .4, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])});
      if (rnd() < .15) HP.place(api, 'bicycle', x0 + w * .35, zf + sgn * .7, Math.PI / 2, {color: pick(['#2f6ab0', '#c23d2f', '#3f8a5a', '#2a2d2e'])});
    }
  }

  // ---------- Roads ----------
  function roadX(x0, x1, z0, z1, walks = 2) {
    slab(x0, x1, 0, .02, z0, z1, ASPHALT, look('asphalt'));
    for (let x = x0 + 2; x < x1 - 3; x += 6) slab(x, x + 3, .021, .025, (z0 + z1) / 2 - .06, (z0 + z1) / 2 + .06, '#e6e2d6', look('ground'));
    if (walks) for (const [a, b] of [[z0 - walks, z0], [z1, z1 + walks]]) slab(x0, x1, 0, .12, a, b, WALK, look('paving'));
  }
  function roadZ(x0, x1, z0, z1, walks = 1.5) {
    slab(x0, x1, 0, .02, z0, z1, ASPHALT, look('asphalt'));
    for (let z = z0 + 2; z < z1 - 3; z += 6) slab((x0 + x1) / 2 - .06, (x0 + x1) / 2 + .06, .021, .025, z, z + 3, '#e6e2d6', look('ground'));
    if (walks) for (const [a, b] of [[x0 - walks, x0], [x1, x1 + walks]]) slab(a, b, 0, .12, z0, z1, WALK, look('paving'));
  }

  // ---------- Ground beyond the bank, the river's upper reach and the railway north of the tunnel ----------
  const N0 = BANK.foot, NZ = -300;
  for (const [x0, x1, z0, z1] of [[-342, -102, NZ, N0], [-86, 342, NZ, N0], [-342, -146, N0, -76], [146, 342, N0, -76]]) slab(x0, x1, -.4, 0, z0, z1, GRASS, look('grass'));
  for (const x of [-146.3, 146]) slab(x, x + .3, 0, BANK.h, BANK.foot, BANK.zf, '#a29e92', look('stone'));
  {
    // 汐尾溪 above the bank: a walled channel with railings, crossed by three road bridges.
    slab(-102, -86, -1.05, -1.0, -236, -140, '#4b7378', look('water'));
    for (const x of [-102.3, -86]) slab(x, x + .3, -1.4, .3, -236, BANK.back, '#9c998d', look('stone'));
    const bridges = [[-106, -100], [-150, -142], [-196, -190]], open = [[-236, -196], [-190, -150], [-142, -106], [-100, BANK.back]];
    for (const [a, b] of open) {
      api.nogo?.(-102.3, -85.7, a, b);
      for (const x of [-102.15, -86.15]) {
        for (let z = a + 1; z < b; z += 2) rod([x, .3, z], [x, 1.25, z], .025, .025, '#c9c6bc', 'metal', 6);
        for (const y of [.8, 1.2]) rod([x, y, a + .5], [x, y, b - .5], .02, .02, '#c9c6bc', 'metal', 4);
      }
      for (let z = a + 1; z < b - 1; z += 1.4) for (const x of [-101.6, -86.4]) if (rnd() < .5) K.tuft(x, z, .9 + rnd() * .5, 7, .25, pick(['#7a8a4f', '#6c7f45']));
    }
    api.nogo?.(-102, -86, BANK.back, -76);
    for (const [a, b] of bridges) {
      slab(-102.4, -85.6, -.45, .02, a, b, ASPHALT, look('asphalt'));
      slab(-102.4, -85.6, -.8, -.45, a - .3, b + .3, '#a19e94', look('stone'));
      for (const z of [a - .3, b]) { slab(-102.4, -85.6, 0, .95, z, z + .3, '#c4c0b4', solid('stone')); slab(-102.4, -85.6, .95, 1.05, z - .03, z + .33, '#b0ac9f', look('stone')); }
    }
    api.label?.({x: -94, y: .55, z: -142.32 + .3 + .02, ry: 0, w: 2.2, h: .5, lines: ['中正橋', 'ZHONGZHENG BRIDGE'], bg: '#2f5f9a', fg: '#ffffff', border: '#ffffff'});
  }
  {
    // The branch line comes out of the bank in a second portal and runs north between fences.
    const tz0 = -236, tz1 = BANK.foot - 1;
    for (const [a, b] of [[tz0, -152], [-140, tz1]]) {
      slab(-141.6, -136.6, 0, .22, a, b, '#8a857c', look('stone'));
      for (let z = a + .3; z < b; z += .6) slab(-140.3, -137.7, .22, .3, z - .11, z + .11, '#8d8a83', look('stone'));
      for (const x of [-139.53, -138.47]) slab(x - .035, x + .035, .3, .44, a, b, '#6d6a66', look('metal'));
    }
    slab(-142.6, -135.6, 0, 6.2, tz1, tz1 + 1.1, '#a29e92', look('stone'));
    slab(-141.2, -137, .2, 4.6, tz1 - .04, tz1, '#121314', look('stone'));
    slab(-142.8, -135.4, 6.2, 6.6, tz1 - .2, tz1 + 1.3, '#96928a', look('stone'));
    api.block(-139, tz1 + .5, 7, 1, 0, 6.2);
    // Masts for the overhead line every 40 m.
    for (let z = tz1 - 20; z > tz0; z -= 40) { rod([-142.2, 0, z], [-142.2, 6.4, z], .1, .08, '#7b7f7c', 'metal', 8); rod([-142.2, 6, z], [-136.6, 6, z], .04, .04, '#7b7f7c', 'metal', 6); api.block(-142.2, z, .3, .3); }
    rod([-139, 5.6, tz0], [-139, 5.6, tz1], .012, .012, '#3d3f3e', 'metal', 4);
    // Fences on both sides, open at the level crossings: the main street up here and a lane by the station.
    const fence = (x, za, zb) => {
      for (let z = za; z <= zb; z += 2.5) rod([x, 0, z], [x, 1.6, z], .03, .03, '#7c827f', 'metal', 6);
      for (const y of [.4, 1.55]) rod([x, y, za], [x, y, zb], .02, .02, '#7c827f', 'metal', 4);
      slab(x - .02, x + .02, .4, 1.55, za, zb, '#9aa19e', look('metal', {material: 'glass'}));
      api.block(x, (za + zb) / 2, .3, zb - za, 0, 1.6);
    };
    for (const [za, zb] of [[tz0, -152.5], [-139.5, tz1]]) { fence(-134.4, za, zb); fence(-143.8, za, zb); }
    for (const [za, zb] of [[-74.6, -62.5], [-55.5, 26]]) fence(-143.8, za, zb);
    // Level crossings: rubber decking over the rails, barrier arms raised on posts, warning signs.
    for (const [a, b] of [[-152, -140], [-62, -56]]) {
      slab(-143.6, -134.6, 0, .05, a, b, '#3c3e3d', look('fabric'));
      for (const x of [-139.53, -138.47]) slab(x - .035, x + .035, .05, .07, a, b, '#6d6a66', look('metal'));
      for (const [x, z, face] of [[-144.6, b + .8, 1], [-133.6, a - .8, -1]]) {
        rod([x, 0, z], [x, 1.3, z], .09, .08, '#e9e6dc', 'metal', 8); api.block(x, z, .35, .35);
        for (let k = 0; k < 6; k++) rod([x, 1.15 + k * .66, z], [x, 1.15 + (k + 1) * .66, z], .04, .04, k % 2 ? '#f1efe8' : '#c8312a', 'metal', 6);
        rod([x + face * .5, 0, z + face * .2], [x + face * .5, 3.1, z + face * .2], .05, .05, '#2b2d2c', 'metal', 6);
        box(x + face * .5, 2.6, z + face * .2, .9, .9, .06, '#f2d34a', look('metal', {ry: Math.PI / 4}));
        for (const s of [-1, 1]) ellipsoid(x + face * .5 + s * .2, 2.0, z + face * .2 + .04, .1, .1, .04, '#a51c1c', look('lamp', {segments: 10}));
      }
      api.label?.({x: -133.6 + .4, y: 3.25, z: a - .8 + .2, ry: 0, w: .9, h: .3, lines: ['平交道', 'RAIL CROSSING'], bg: '#f2d34a', fg: '#1d1d1d'});
    }
    slab(-143.6, -134.6, 0, .03, -62, -56, '#77746c', look('paving'));
  }

  // ---------- The town north of the bank ----------
  // East-west: a frontage road along the foot of the bank (R0), the main street 中正路 (R1) and a
  // back street (R2). North-south: the five roads that come through the cuts in the bank.
  const R0 = [-106, -100], R1 = [-150, -142], R2 = [-196, -190];
  const NS = [[-114, -109.4], [-21.5, -15.5], [11, 16.5], [31, 37], [87, 91.5]];
  roadX(-133.5, 140, ...R0, 0);
  slab(-133.5, 140, 0, .12, R0[0] - 2, R0[0], WALK, look('paving'));
  roadX(-330, 330, ...R1, 2);
  roadX(-133.5, 140, ...R2, 2);
  for (const [a, b] of NS) roadZ(a, b, -228, BANK.foot, 1.5);
  // Gaps in the sidewalks over the river are bridges already; fill the river ends of the roads.
  for (let x = -128; x < 136; x += 24) for (const [z, face] of [[R1[0] - 1.6, 1], [R1[1] + 1.6, -1]]) if (x < -104 || x > -84) K.streetLamp(x, z, face);
  for (let x = -122; x < 136; x += 28) if (x < -104 || x > -84) K.streetLamp(x, R0[0] - 1.6, 1);
  for (let x = -116; x < 136; x += 28) if (x < -104 || x > -84) K.streetLamp(x, R2[1] + 1.6, -1);

  // Blocks between the frontage road and the main street: houses back to back, a lane between.
  // Building plots between the north-south roads, clear of their sidewalks and of the river.
  const SEGS = [[-133.5, -115.5], [-85.5, -23], [-14, 9.5], [18, 29.5], [38.5, 85.5], [93, 140]];
  const shopSigns = [...SHOPS];
  for (const [a, b] of SEGS) {
    for (const h of houseRow(a + .3, b - .3, R0[0] - 2, 's', {alleys: .2, signRate: .25, signs: shopSigns.splice(0, 3)})) frontLife(h);
    for (const h of houseRow(a + .3, b - .3, R1[1] + 2, 'n', {arcade: 2.6, signRate: .7, signs: shopSigns.splice(0, 5)})) frontLife(h);
    if (!shopSigns.length) shopSigns.push(...SHOPS);
  }

  // ---------- Civic buildings along the north side of the main street ----------
  const zN = R1[0] - 2;   // their fronts, on the north sidewalk of 中正路
  const civic = (x0, x1, depth, floors, tone, text, colors, opt = {}) => {
    K.shophouse('civic' + x0, {x0, x1, z0: zN - depth, z1: zN, front: 's', floors, arcade: opt.arcade || 0, tone});
    sign('x', zN, 1, x0 + 1, x1 - 1, H1 + .25, H1 + 1.15, colors[0], colors[1], undefined, text);
  };
  civic(39, 63, 16, 3, '#e6e2d8', ['汐尾鄉公所', 'XIWEI TOWNSHIP OFFICE'], ['#f4f1e8', '#1f4f7a']);
  for (const x of [46, 51, 56]) { rod([x, 0, zN + 1.2], [x, 9, zN + 1.2], .05, .04, '#c9cbcc', 'metal', 8); api.block(x, zN + 1.2, .25, .25); }
  slab(39, 63, 0, .14, zN, zN + .01, WALK, look('paving'));
  civic(64, 75, 13, 2, '#dfe3dc', ['汐尾郵局', 'XIWEI POST OFFICE'], ['#2c7a3e', '#ffffff']);
  HP.place(api, 'mailbox', 72.5, zN + .9, 0);
  civic(76, 85.5, 13, 3, '#e3e6ea', ['汐尾派出所', 'XIWEI POLICE STATION'], ['#24476e', '#ffffff']);
  HP.place(api, 'scooter', 80, zN + .9, Math.PI / 2, {color: '#f1f1ee'}); HP.place(api, 'scooter', 81, zN + .9, Math.PI / 2, {color: '#f1f1ee'});
  {
    // The fire station: three tall bays with red doors rolled up, two engines inside, a hose tower.
    const x0 = 93, x1 = 111, d = 16, z0 = zN - d, top = 9;
    wall('x', z0, x0, x1, 0, top, .25, '#e9e4dc');
    for (const x of [x0, x1]) wall('z', x, z0, zN, 0, top, .25, '#e9e4dc');
    wall('x', zN, x0, x1, 0, top, .25, '#e9e4dc', [0, 1, 2].map(k => ({a: x0 + .8 + k * 5.6, b: x0 + 5.6 + k * 5.6, lo: 0, hi: 4.6})));
    for (let k = 0; k < 3; k++) slab(x0 + .8 + k * 5.6, x0 + 5.6 + k * 5.6, 4.1, 4.6, zN - .3, zN - .1, '#b8302a', look('corrugated'));
    slab(x0, x1, top, top + .25, z0, zN, '#9a978e', look('stone'));
    slab(x0, x1, 4.6, 4.8, z0, zN, '#d9d4ca', look('stone'));
    slab(x0, x1, .01, .03, z0, zN, '#b9b4a8', look('stone'));
    sign('x', zN, 1, x0 + 2, x1 - 2, 5.6, 6.6, '#b8302a', '#ffffff', undefined, ['汐尾消防分隊', 'XIWEI FIRE STATION']);
    for (const x of [x0 + 3.2, x0 + 8.8]) HP.place(api, 'fireTruck', x, zN - 5, Math.PI);
    slab(x1 - 3, x1, top, top + 6, z0, z0 + 3, '#e9e4dc', look('stone'));
    slab(x0, x1, 0, .02, zN, R1[0], '#c9c4b8', look('paving'));
  }
  civic(18, 29.5, 14, 2, '#ece6d8', ['汐尾鄉立圖書館', 'TOWNSHIP LIBRARY'], ['#3c5a3e', '#f4efe2']);
  {
    // 農會: the farmers' association office, its rice mill and a grain silo by the railway.
    K.shophouse('farmers', {x0: -133, x1: -118, z0: zN - 14, z1: zN, front: 's', floors: 3, arcade: 2.6, tone: '#dcd5c3'});
    sign('x', zN, 1, -132.2, -118.8, H1 + .25, H1 + 1.15, '#2f6b4a', '#f4efe2', undefined, ['汐尾鄉農會', 'XIWEI FARMERS ASSOCIATION']);
    const mz0 = -186, mz1 = -170, mx0 = -133, mx1 = -122, mh = 7;
    wall('x', mz1, mx0, mx1, 0, mh, .25, '#c9c3b2', [{a: -129, b: -125, lo: 0, hi: 4.2}]);
    wall('x', mz0, mx0, mx1, 0, mh, .25, '#c9c3b2');
    for (const x of [mx0, mx1]) wall('z', x, mz0, mz1, 0, mh, .25, '#c9c3b2', x === mx1 ? [{a: -182, b: -176, lo: 2.5, hi: 4}] : []);
    K.gableRoof(mx0, mx1, mz0, mz1, mh, 2.2, true, '#7d8486', {gableColor: '#c9c3b2'});
    sign('x', mz1, 1, -131, -127, 4.6, 5.6, '#f4f1e8', '#2f6b4a', undefined, ['碾米廠', 'RICE MILL']);
    for (const [x, z] of [[-118, -182], [-118, -176.5]]) {
      api.block(x, z, 4.2, 4.2, 0, 12);
      cone(x, 5, z, 2, 2, 10, '#c9ccc9', look('metal', {segments: 20}));
      cone(x, 10.8, z, 2.05, .3, 1.6, '#b9bcb9', look('metal', {segments: 20}));
      for (let y = 1.2; y < 10; y += 1.8) cone(x, y, z, 2.03, 2.03, .08, '#a8aba8', look('metal', {segments: 20}));
    }
    for (let k = 0; k < 6; k++) HP.place(api, 'crate', -131 + (k % 3) * .7, -168.6, 0, {y: Math.floor(k / 3) * .3, color: '#b48f5e'});
  }
  {
    // The bus station: a waiting hall with benches, a long shelter and two buses at the bays.
    const x0 = -84, x1 = -64, z0 = -168;
    K.shophouse('busHall', {x0: -84, x1: -74, z0: z0 - 2, z1: zN, front: 's', floors: 1, arcade: 2.6, tone: '#e4dfd2'});
    sign('x', zN, 1, -83.2, -74.8, 3.95, 4.75, '#2f7a5e', '#ffffff', undefined, ['汐尾客運站', 'XIWEI BUS STATION']);
    slab(-74, x1, 0, .14, z0, zN, '#b5b0a3', look('paving'));
    for (let x = -73; x < x1; x += 4) { rod([x, 0, zN - 1], [x, 3, zN - 1], .06, .06, '#5d6763', 'metal', 8); api.block(x, zN - 1, .25, .25); }
    slab(-73.5, x1 + .5, 3, 3.15, zN - 3.5, zN + .3, '#8fa3a8', look('metal'));
    for (const x of [-71, -67]) HP.place(api, 'bench', x, zN - 2.6, Math.PI);
    for (const x of [-71.5, -66.5]) HP.place(api, 'bus', x, z0 + 1.5, Math.PI, {color: x < -70 ? '#2f7a5e' : '#c25a2a'});
    api.label?.({x: -69, y: 2.7, z: zN - .95, ry: 0, w: 4, h: .4, lines: ['往 汐尾車站・漁港・海邊'], bg: '#2f7a5e', fg: '#ffffff'});
    slab(x0, x1, 0, .02, z0 - 6, z0, ASPHALT, look('asphalt'));
  }
  {
    // The market hall (市場): a steel roof on columns over rows of stalls.
    const x0 = -58, x1 = -26, z0 = -186, z1 = -156, top = 6;
    for (let x = x0; x <= x1; x += 4) for (const z of [z0, z1]) { slab(x - .2, x + .2, 0, top, z - .2, z + .2, '#8d9592', solid('metal')); }
    for (let z = z0 + 6; z < z1; z += 6) for (const x of [x0, x1]) slab(x - .2, x + .2, 0, top, z - .2, z + .2, '#8d9592', solid('metal'));
    K.gableRoof(x0, x1, z0, z1, top, 2.4, true, '#7a8a8c', {gableColor: '#d9d6cc', gableMaterial: 'corrugated'});
    slab(x0, x1, 0, .03, z0, z1, '#a9a69c', look('stone'));
    sign('x', z1 + .3, 1, -48, -36, 4.4, 5.3, '#b33a2e', '#f4efe2', undefined, ['汐尾市場', 'XIWEI MARKET']);
    const goods = ['#d44a3a', '#e9a23b', '#7bb24b', '#f0e2a0', '#c25a8a', '#e0d3b8', '#8a5a3a', '#4f8a4a'];
    for (let r = 0; r < 4; r++) for (let x = x0 + 3; x < x1 - 3; x += 3.6) {
      const z = z0 + 4 + r * 6.6;
      HP.place(api, 'foldTable', x, z, 0, {w: 2.4, d: 1.1, h: .8, color: '#c7b89c', legs: '#6f6a60'});
      for (let k = 0; k < 4; k++) box(x - .9 + k * .6, .86, z + (rnd() - .5) * .3, .44, .1, .5, pick(goods), look('fabric'));
      if (rnd() < .6) HP.place(api, 'stool', x + 1.4, z + .9, rnd() * TAU, {color: pick(['#c23d2f', '#2f6ab0', '#3f8a5a'])});
      if (rnd() < .5) for (let k = 0; k < 2; k++) HP.place(api, 'crate', x - 1.2 + k * .65, z - .95, 0, {color: pick(['#3f78a8', '#c24b3a', '#3f8a5a'])});
    }
    for (let x = x0 + 4; x < x1; x += 8) for (let z = z0 + 4; z < z1; z += 8) { rod([x, top - .1, z], [x, top - .9, z], .01, .01, '#333', 'metal', 4); box(x, top - 1, z, .35, .12, .35, '#fff4d8', look('lamp')); }
  }
  {
    // The park (中正公園): lawns, paths, trees, benches, a basketball court and a playground.
    const x0 = -14, x1 = 9.5, z0 = -188, z1 = -152;
    slab(x0, x1, 0, .03, z0, z1, '#7f9a55', look('grass'));
    slab(-3.4, -1.6, .03, .05, z0, z1, '#b9b3a3', look('paving'));
    slab(x0, x1, .03, .05, -171, -169, '#b9b3a3', look('paving'));
    for (const [x, z] of [[-12, -156], [7, -157], [-12, -166], [8, -166], [-11, -176], [7, -175], [-12, -185], [8, -185], [-6, -160], [3, -182]]) tree(rnd() < .7 ? 'broad' : 'palm', x, z);
    for (const [x, z, h] of [[-5, -170.8, 0], [1.4, -170.8, 0], [-2.5, -164, Math.PI / 2], [-2.5, -177, -Math.PI / 2]]) HP.place(api, 'bench', x, z, h);
    // Basketball court with two hoops.
    slab(-14, -5, .05, .07, -186, -178, '#3d6f8f', look('paving'));
    for (const x of [-13.6, -5.4]) { rod([x, 0, -182], [x, 3.4, -182], .06, .06, '#5d6763', 'metal', 8); slab(x - .05, x + .05, 3, 3.9, -182.6, -181.4, '#f1efe8', look('metal')); api.block(x, -182, .3, .3); }
    // Playground: a slide, swings and a sandpit.
    slab(1, 9, .05, .08, -164, -158, '#d9c9a0', look('sand'));
    slab(2, 3.2, 0, 1.6, -162.5, -161.3, '#d94a3a', solid('metal'));
    quad([[2, 1.6, -161.3], [3.2, 1.6, -161.3], [3.2, .25, -158.6], [2, .25, -158.6]], '#e9b23b', look('metal'));
    for (const x of [5, 8]) { rod([x, 0, -163], [x + .4, 2.4, -162], .05, .05, '#2f6ab0', 'metal', 6); rod([x, 0, -161], [x + .4, 2.4, -162], .05, .05, '#2f6ab0', 'metal', 6); }
    rod([5.4, 2.4, -162], [8.4, 2.4, -162], .05, .05, '#2f6ab0', 'metal', 6);
    for (const x of [6.3, 7.4]) { for (const dz of [-.2, .2]) rod([x + dz, 2.38, -162], [x + dz, .55, -162], .01, .01, '#777', 'metal', 4); box(x, .5, -162, .5, .05, .2, '#2b2d2c', look('fabric')); }
    api.block(6.9, -162, 3.6, 1.4, 0, 2.4);
    api.label?.({x: -2.5, y: 1.25, z: z1 + .3, ry: 0, w: 2.2, h: .5, lines: ['中正公園', 'ZHONGZHENG PARK'], bg: '#3c5a3e', fg: '#f4efe2'});
    rod([-2.5, 0, z1 + .25], [-2.5, 1, z1 + .25], .04, .04, '#555', 'metal', 6);
  }
  // Houses on the main street's north side past the fire station, and along both sides of the back
  // street wherever nothing civic stands.
  for (const h of houseRow(111.3, 139.7, zN, 's', {arcade: 2.6, signRate: .6, signs: SHOPS.slice(20)})) frontLife(h);
  for (const [a, b] of [[18, 29.5], [38.5, 85.5], [93, 140]]) for (const h of houseRow(a + .3, b - .3, R2[1] + 2, 'n', {alleys: .25})) frontLife(h);
  for (const [a, b] of [[-14, 9.5], [18, 29.5], [-133.5, -115.5]]) for (const h of houseRow(a + .3, b - .3, R2[0] - 2, 's', {alleys: .25})) frontLife(h);
  // Parked cars along the main street.
  for (let x = -126; x < 136; x += 9 + rnd() * 14) if ((x < -104 || x > -84) && NS.every(([a, b]) => x < a - 4 || x > b + 4)) K.car(x, R1[1] - 1.3, Math.PI / 2, pick(['#d9d6cc', '#2f5f9e', '#8a1f24', '#3b3d3f', '#c9c3b2', '#1f3f2f', '#e8e2cf']));

  // ---------- North of the back street: the junior high school, a shrine, tea fields, a lookout ----------
  {
    const x0 = -84, x1 = -24, zb = -228, zg = R2[0] - 2;
    // A long three-storey classroom block with open corridors and railings, facing the playing field.
    const bz0 = zb, bz1 = zb + 10, top = 3 * 3.4;
    for (let f = 0; f < 3; f++) {
      const y0 = f * 3.4, y1 = y0 + 3.4, wins = [];
      for (let x = x0 + 2; x < x1 - 2; x += 4) wins.push({a: x, b: x + 2.6, lo: y0 + .9, hi: y0 + 2.6, glass: '#9fb4b2'});
      wall('x', bz1 - 2.2, x0, x1, y0, y1, .22, '#e9e2d0', wins);
      wall('x', bz0, x0, x1, y0, y1, .22, '#e9e2d0', wins.map(w => ({...w, lo: y0 + 1.1})));
      slab(x0, x1, y0 + 3.2, y0 + 3.4, bz0, bz1, '#c8c1af', look('stone'));
      if (f) { slab(x0, x1, y0, y0 + 1.05, bz1 - .15, bz1, '#e9e2d0', look('stone')); slab(x0, x1, y0 + 1.05, y0 + 1.12, bz1 - .2, bz1 + .05, '#b0503a', look('stone')); }
    }
    for (let x = x0; x <= x1; x += 4) slab(x - .2, x + .2, 0, top, bz1 - .4, bz1, '#e9e2d0', solid('stone'));
    for (const x of [x0, x1]) wall('z', x, bz0, bz1, 0, top, .22, '#e9e2d0');
    api.block((x0 + x1) / 2, bz0 + 3.9, x1 - x0, 7.8, 0, 3);
    api.label?.({x: (x0 + x1) / 2, y: top - .7, z: bz1 + .06, ry: 0, w: 12, h: .9, lines: ['汐尾國民中學', 'XIWEI JUNIOR HIGH SCHOOL'], bg: '#e9e2d0', fg: '#1f4f7a'});
    // The playing field: a red running track around a grass pitch.
    const cx = (x0 + x1) / 2, cz = (bz1 + zg) / 2 + .5, rx = 26, rz = 6.6;
    slab(x0 + 1, x1 - 1, 0, .03, bz1 + 1, zg - .5, '#7f9a55', look('grass'));
    const ring = (r0, r1, y, col) => { const v = [], idx = [], n = 64; for (let k = 0; k <= n; k++) { const t = k / n * TAU, c = Math.cos(t), s = Math.sin(t); v.push(cx + c * (rx + r0), y, cz + s * (rz + r0 * .3), cx + c * (rx + r1), y, cz + s * (rz + r1 * .3)); if (k < n) idx.push(2 * k, 2 * k + 1, 2 * k + 3, 2 * k, 2 * k + 3, 2 * k + 2, 2 * k, 2 * k + 3, 2 * k + 1, 2 * k, 2 * k + 2, 2 * k + 3); } K.mesh(v, idx, col, look('paving')); };
    ring(0, 3.2, .04, '#b5523e');
    for (const r of [.8, 1.6, 2.4]) ring(r - .03, r + .03, .045, '#eee9dc');
    for (const x of [cx - 20, cx + 20]) { for (const dz of [-1.5, 1.5]) rod([x, 0, cz + dz], [x, 2.2, cz + dz], .05, .05, '#f1efe8', 'metal', 6); rod([x, 2.2, cz - 1.5], [x, 2.2, cz + 1.5], .05, .05, '#f1efe8', 'metal', 6); }
    rod([x1 - 3, 0, zg - 2], [x1 - 3, 9, zg - 2], .06, .05, '#c9cbcc', 'metal', 8); api.block(x1 - 3, zg - 2, .3, .3);
    // A school wall along the back street with a gate.
    for (const [a, b] of [[x0, -57], [-51, x1]]) { slab(a, b, 0, 1.6, zg - .2, zg, '#d6cfbf', solid('stone')); slab(a, b, 1.6, 1.7, zg - .25, zg + .05, '#b0503a', look('stone')); }
    for (const x of [-57.4, -50.6]) slab(x - .4, x + .4, 0, 2.6, zg - .5, zg + .3, '#d6cfbf', solid('stone'));
    api.label?.({x: -54, y: 2.25, z: zg + .32, ry: 0, w: 5.2, h: .45, lines: ['汐尾國民中學'], bg: '#d6cfbf', fg: '#1f4f7a', serif: true});
  }
  {
    // A small shrine to the earth god (福德祠) under a banyan, with an incense burner and a bench.
    const x = 48, z = -214;
    slab(x - 4, x + 4, 0, .3, z - 4, z + 4, '#a9a59a', solid('stone'));
    wall('x', z - 3, x - 3, x + 3, .3, 3.4, .25, '#c2402e');
    for (const xx of [x - 3, x + 3]) wall('z', xx, z - 3, z + 1, .3, 3.4, .25, '#c2402e');
    for (const xx of [x - 2.8, x + 2.8]) slab(xx - .2, xx + .2, .3, 3.4, z + .8, z + 1.2, '#c2402e', solid('stone'));
    K.gableRoof(x - 3.2, x + 3.2, z - 3.4, z + 1.6, 3.4, 1.6, true, '#2f6b4a', {gableColor: '#c2402e'});
    for (const s of [-1, 1]) { rod([x + s * 3.6, 4.9, z - .9], [x + s * 4.4, 5.6, z - .9], .1, .02, '#2f6b4a', 'stone', 6); }
    slab(x - 1, x + 1, .3, 1.3, z - 2.8, z - 2.2, '#8a2a20', look('wood'));
    cone(x, .7, z + 2.5, .35, .45, .8, '#7a6a4a', solid('metal', {segments: 14}));
    api.label?.({x, y: 3.1, z: z + 1.22, ry: 0, w: 2, h: .4, lines: ['福德祠'], bg: '#c2402e', fg: '#f3e6c4', serif: true});
    tree('broad', x + 6, z + 1, 3);
    HP.place(api, 'bench', x - 5, z + 3, 0);
  }
  {
    // Tea fields: clipped rows on flat ground below the hills, with paths between blocks of rows.
    for (let bx = 62; bx < 136; bx += 12) for (let bz = -226; bz < -204; bz += 11)
      for (let x = bx; x < bx + 10.5; x += 1.5) HP.place(api, 'teaRow', x, bz + 5, 0, {noFoot: true});
    api.nogo?.(61.4, 136.4, -226.5, -204.5);
    for (let x = 60; x < 138; x += 20) { const z = -202.5; HP.place(api, 'crate', x, z, 0, {color: '#b48f5e'}); }
    // A timber lookout tower at the corner of the tea fields; its ladder climbs to the deck.
    const tx = 132, tz = -199.5, th = 7;
    for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) rod([tx + dx, 0, tz + dz], [tx + dx * .8, th, tz + dz * .8], .12, .1, '#6a5544', 'wood', 8);
    for (const y of [2.4, 4.8]) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) rod([tx + a[0] * 1.1, y, tz + a[1] * 1.1], [tx + b[0] * 1.1, y, tz + b[1] * 1.1], .05, .05, '#6a5544', 'wood', 6);
    slab(tx - 1.4, tx + 1.4, th, th + .15, tz - 1.4, tz + 1.4, '#7a6250', solid('plank'));
    for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[-1, 1], [-1, -1]]]) rod([tx + a[0] * 1.35, th + 1.05, tz + a[1] * 1.35], [tx + b[0] * 1.35, th + 1.05, tz + b[1] * 1.35], .04, .04, '#6a5544', 'wood', 6);
    for (const [dx, dz] of [[-1.35, -1.35], [1.35, -1.35], [1.35, 1.35], [-1.35, 1.35]]) rod([tx + dx, th, tz + dz], [tx + dx, th + 1.1, tz + dz], .04, .04, '#6a5544', 'wood', 6);
    K.gableRoof(tx - 1.5, tx + 1.5, tz - 1.5, tz + 1.5, th + 2.2, .9, true, '#4d5257');
    for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) rod([tx + dx, th, tz + dz], [tx + dx, th + 2.2, tz + dz], .05, .05, '#6a5544', 'wood', 6);
    for (const x of [tx - .3, tx + .3]) rod([x, 0, tz + 1.9], [x, th + .2, tz + 1.4], .03, .03, '#6a5544', 'wood', 5);
    for (let y = .3; y < th; y += .32) rod([tx - .3, y, tz + 1.9 - y / th * .5], [tx + .3, y, tz + 1.9 - y / th * .5], .02, .02, '#6a5544', 'wood', 4);
    api.block(tx, tz, 2.6, 2.6, 0, th);
    api.climb?.(tx, tz + 2.3, tx, tz + .4, th + .15);
  }
  // Bamboo and trees at the town's north edge, and the green foothills behind.
  for (let x = -132; x < -104; x += 4.5) tree('bamboo', x + rnd(), -224 + rnd() * 3);
  for (let x = -12; x < 30; x += 6) tree('broad', x + rnd() * 2, -226 + rnd() * 2);
  for (let k = 0; k < 16; k++) {
    const x = -330 + k * 44 + rnd() * 16, z = -276 - rnd() * 24, h = 22 + rnd() * 22;
    ellipsoid(x, -2, z, 34 + rnd() * 22, h, 26 + rnd() * 14, pick(['#5f7a52', '#64805a', '#5a7450', '#6b875c']), look('leaf', {segments: 14}));
  }
  // Street trees along the main street's north sidewalk where no building stands in front.
  for (let x = -12; x < 11; x += 7) tree('broad', x, R1[0] - 1);
};
