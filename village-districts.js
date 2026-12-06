// The land beyond the old edges of 汐尾村. North of the bank lies the town, with its main street,
// civic buildings, market hall, park, bus station and junior high school, and tea fields under the
// hills. Houses, trees and vehicles are models stored once and placed as copies, so a town of them
// costs little memory. Built after the village, with the village's own helpers.
window.buildVillageDistricts = function buildVillageDistricts(api, K) {
  'use strict';
  const {box, cone, ellipsoid, mesh, slab, quad, rod, wall, sign, look, solid, rnd, pick, HP, BANK, lamps} = K;
  const TAU = Math.PI * 2, H1 = 3.9, HN = 3.1;
  const ASPHALT = '#5b5e5b', WALK = '#bf8f74', GRASS = '#8d8a6b';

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
  const WALL = '#d7cbb6', TONES = ['#efe0c2', '#e9cf9c', '#e8bca4', '#cfe0c6', '#c9dbe3', '#f2ebdc', '#e0ae86', '#ead5b0'];
  const WIDTHS = [6.5, 7.5, 8.5, 10];
  // Which equipment a given roof carries is decided by where the house stands, not by the random
  // sequence, so adding a piece here leaves everything already placed exactly where it was.
  const atPlace = (x, z, k = 0) => Math.abs(Math.sin(x * 12.9898 + z * 78.233 + k * 37.719)) * 43758.5453 % 1;
  const atPick = (list, x, z, k) => list[Math.floor(atPlace(x, z, k) * list.length)];
  const SIGN_COLORS = [['#b33a2e', '#f2ead8'], ['#f1ede2', '#2a4f7a'], ['#2f5f8a', '#f4efe2'], ['#d8a73b', '#6b2219'], ['#f4f1e8', '#b03228'], ['#2f6b4a', '#f4efe2']];
  function townHouse(x0, w, zf, front, o = {}) {
    const d = o.depth || 13, floors = o.floors || pick([2, 3, 3, 4]), arcade = o.arcade || 0, tone = o.tone || pick(TONES);
    // Each shape is built once in a neutral wall color that every copy tints with its own tone.
    const name = `house:${w}:${d}:${floors}:${arcade}`;
    model(name, () => K.shophouse(name, {x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, front: 's', floors, arcade, tone: WALL}), {tint: WALL, shareLite: false});
    const sgn = front === 's' ? 1 : -1, cx = x0 + w / 2, cz = zf - sgn * d / 2;
    api.instance?.(name, cx, 0, cz, front === 's' ? 0 : Math.PI, tone);
    // The body blocks walking; the arcade in front stays open between its two corner pillars.
    api.block(cx, cz - sgn * arcade / 2, w, d - arcade, 0, H1);
    if (arcade) for (const x of [x0 + .3, x0 + w - .3]) api.block(x, zf - sgn * .25, .5, .5, 0, H1);
    if (o.sign) { const [bg, fg] = pick(SIGN_COLORS); sign('x', zf, sgn, x0 + .8, x0 + w - .8, H1 + .2, H1 + 1.05, bg, fg, undefined, o.sign); }
    // What stands on this roof: most have a solar heater, many an aerial, some an extra tank or plants.
    // Positions are given in the house's own frame, where the stored model keeps its water tank at
    // (-0.2w, +2) and its stair housing across the back, and are then turned to face the street.
    const top = H1 + (floors - 1) * HN, roofY = top + .2;
    const onRoof = (what, lx, lz, spin, o) => HP.place(api, what, cx + sgn * lx, cz + sgn * lz, spin, {y: roofY, noFoot: true, ...o});
    if (atPlace(cx, cz, 1) < .62) onRoof('solarHeater', w * .22, 3.6, front === 's' ? 0 : Math.PI, {color: atPick(['#d9d6cc', '#cfccc0', '#dedbd2'], cx, cz, 11)});
    if (atPlace(cx, cz, 2) < .5) onRoof('roofAerial', -w * .34, 4.3, atPlace(cx, cz, 5) * TAU, {});
    if (atPlace(cx, cz, 3) < .3) onRoof('waterTank', w * .3, -.4, 0, {s: .8, color: atPick(['#c9c3b2', '#bfb7a4', '#d2ccbc'], cx, cz, 12)});
    if (atPlace(cx, cz, 4) < .45) for (let k = 0, n = 2 + Math.floor(atPlace(cx, cz, 6) * 3); k < n; k++)
      onRoof('pot', -w * .12 + k * .55, 5.1, atPlace(cx + k, cz, 7) * TAU,
        {s: .7 + atPlace(cx, cz + k, 8) * .4, color: atPick(['#a65a3c', '#8f4f37', '#9aa39b'], cx + k, cz, 13)});
    return {x0, x1: x0 + w, zf, cx, cz, arcade, sgn, top};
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
    // Washing hung out on the roof deck.
    if (rnd() < .4) HP.place(api, 'laundryRack', h.cx + (rnd() - .5) * (w - 3.2), h.cz + sgn * 2.6, 0, {y: h.top + .02, v: Math.floor(rnd() * 3), noFoot: true});
    if (arcade) {
      const z = zf - sgn * arcade * .55, n = Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) HP.place(api, 'scooter', x0 + 1.2 + k * .85, z, sgn > 0 ? 0 : Math.PI, {color: pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a', '#e8e2cf', '#1f1f1f', '#b8b49a'])});
      for (let k = 0, n = 1 + Math.floor(rnd() * 2); k < n; k++) HP.place(api, 'pot', x1 - .6 - k * .62, zf - sgn * .5, rnd() * TAU, {s: .8 + rnd() * .5, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])});
      // Against the shop front: goods stacked by the door, or a table with stools where food is sold.
      const zi = zf - sgn * (arcade - .45);
      if (rnd() < .5) for (let k = 0, n = 3 + Math.floor(rnd() * 4); k < n; k++) HP.place(api, rnd() < .5 ? 'crate' : 'foam', x1 - 2.3 + (k % 3) * .72, zi, 0, {y: Math.floor(k / 3) * .32, color: pick(['#3f78a8', '#c24b3a', '#e0b23b', '#3f8a5a'])});
      else if (rnd() < .6) { HP.place(api, 'foldTable', x1 - 1.6, zi + sgn * .1, 0, {w: 1.1, d: .65, h: .74, color: '#e9e4d6', legs: '#6f6a60'}); for (const dx of [-.5, .5]) HP.place(api, 'stool', x1 - 1.6 + dx, zi + sgn * .75, rnd() * TAU, {color: pick(['#c23d2f', '#2f6ab0'])}); }
      if (w >= 7.5 && rnd() < .3) HP.place(api, 'bicycle', x0 + w * .5 + .3, zf - sgn * arcade * .55, 0, {color: pick(['#2f6ab0', '#c23d2f', '#3f8a5a', '#2a2d2e', '#d8d4c8'])});
    } else {
      if (rnd() < .45) HP.place(api, 'scooter', x0 + w * .7, zf + sgn * .9, sgn > 0 ? Math.PI / 2 : -Math.PI / 2, {color: pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a'])});
      if (rnd() < .75) for (let k = 0; k < 1 + Math.floor(rnd() * 3); k++) HP.place(api, 'pot', x0 + .4 + k * .36, zf + sgn * .4, rnd() * TAU, {s: .8 + rnd() * .4, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])});
      if (rnd() < .25) HP.place(api, 'bicycle', x0 + w * .3 - 1.05, zf + sgn * 1.0, 0, {color: pick(['#2f6ab0', '#c23d2f', '#3f8a5a', '#2a2d2e'])});
      if (rnd() < .2) HP.place(api, 'pot', x1 - .55, zf + sgn * .5, 0, {s: 1.7, color: pick(['#6f4a32', '#5a5a52'])});
      else if (rnd() < .12) HP.place(api, 'bins', x0 + w * .45, zf + sgn * .55, sgn > 0 ? 0 : Math.PI, {color: pick(['#2f6ab0', '#2f8a4a'])});
    }
  }

  // ---------- Roads ----------
  // Kerbside paint: a red line where stopping is barred, yellow where only parking is. Each run is
  // broken where a driveway crosses it, and which color a stretch carries is fixed by where it lies.
  // Every carriageway in the village, listed as [low, high, from, to] across and along. A pavement is
  // broken wherever another road crosses it: carried through a junction, its kerb leaves a 12 cm bar
  // lying across the lane, which is what a car would hit.
  const EWROAD = [[-106, -100, -133.5, 140], [-150, -142, -330, 330], [-196, -190, -133.5, 140],
    [-62, -56, -330, -143.6], [-8, -2, -320, -150], [2, 10, 141.7, 330]];
  const NSROAD = [[-114, -109.4, -228, -99], [-21.5, -15.5, -228, -99], [11, 16.5, -228, -99],
    [31, 37, -228, -99], [87, 91.5, -228, -99], [-206, -200, -142, 14], [-246, -242, -228, -62],
    [196, 200, -228, 20], [276, 280, -228, 20]];
  // One pavement strip, drawn in the pieces left between the roads that cross it.
  function walkRun(along, lo, hi, a, b) {
    const put = (p, q) => { if (q - p > .05) along === 'x' ? slab(p, q, 0, .12, a, b, WALK, look('paving'))
      : slab(a, b, 0, .12, p, q, WALK, look('paving')); };
    const cross = (along === 'x' ? NSROAD : EWROAD)
      .filter(([u, v, from, to]) => b > from && a < to && v > lo && u < hi)
      .map(([u, v]) => [u - .1, v + .1]).sort((m, n) => m[0] - n[0]);
    let t = lo;
    for (const [u, v] of cross) { if (u > t) put(t, Math.min(u, hi)); t = Math.max(t, v); }
    if (t < hi) put(t, hi);
  }
  // Does a stretch of kerb run into a junction? Its paint stops there, as it does on a real street.
  function crossed(along, p, q, a) {
    return (along === 'x' ? NSROAD : EWROAD).some(([u, v, from, to]) => a > from && a < to && v > p - .6 && u < q + .6);
  }
  function kerbX(x0, x1, z, side) {
    const col = atPlace(x0, z, 21) < .45 ? '#b4382c' : '#d8a93a';
    for (let x = x0 + 1; x < x1 - 2; x += 7) {
      if (atPlace(x, z, 22) < .22) continue;
      const len = Math.min(6.2, x1 - 2 - x);
      if (crossed('x', x, x + len, z)) continue;
      if (len > 1) slab(x, x + len, .021, .026, z + side * .18, z + side * .32, col, look('paint'));
    }
  }
  function kerbZ(z0, z1, x, side) {
    const col = atPlace(x, z0, 23) < .45 ? '#b4382c' : '#d8a93a';
    for (let z = z0 + 1; z < z1 - 2; z += 7) {
      if (atPlace(x, z, 24) < .22) continue;
      const len = Math.min(6.2, z1 - 2 - z);
      if (crossed('z', z, z + len, x)) continue;
      if (len > 1) slab(x + side * .18, x + side * .32, .021, .026, z, z + len, col, look('paint'));
    }
  }
  function roadX(x0, x1, z0, z1, walks = 2) {
    slab(x0, x1, 0, .02, z0, z1, ASPHALT, look('asphalt'));
    for (let x = x0 + 2; x < x1 - 3; x += 6) slab(x, x + 3, .021, .025, (z0 + z1) / 2 - .06, (z0 + z1) / 2 + .06, '#e6e2d6', look('paint'));
    if (walks) for (const [a, b] of [[z0 - walks, z0], [z1, z1 + walks]]) walkRun('x', x0, x1, a, b);
    kerbX(x0, x1, z0, 1); kerbX(x0, x1, z1, -1);
  }
  function roadZ(x0, x1, z0, z1, walks = 1.5) {
    slab(x0, x1, 0, .02, z0, z1, ASPHALT, look('asphalt'));
    for (let z = z0 + 2; z < z1 - 3; z += 6) slab((x0 + x1) / 2 - .06, (x0 + x1) / 2 + .06, .021, .025, z, z + 3, '#e6e2d6', look('paint'));
    if (walks) for (const [a, b] of [[x0 - walks, x0], [x1, x1 + walks]]) walkRun('z', z0, z1, a, b);
    kerbZ(z0, z1, x0, 1); kerbZ(z0, z1, x1, -1);
  }

  // ---------- Ground beyond the bank, the river's upper reach and the railway north of the tunnel ----------
  const N0 = BANK.foot, NZ = -300;
  for (const [x0, x1, z0, z1] of [[-342, -102, NZ, N0], [-86, 342, NZ, N0], [-342, -146, N0, -76], [146, 342, N0, -76]]) slab(x0, x1, -.4, 0, z0, z1, GRASS, look('grass'));
  for (const x of [-146.3, 146]) slab(x, x + .3, 0, BANK.h, BANK.foot, BANK.zf, '#a29e92', look('stone'));
  {
    // 汐尾溪 above the bank: a walled channel with railings, crossed by three road bridges.
    slab(-102, -86, -1.05, -.975, -236, -140, '#4b7378', look('water'));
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
    // The bridge is named on both parapets, each plate facing the road that comes to it.
    for (const [z, ry] of [[-141.68, 0], [-150.32, Math.PI]])
      api.label?.({x: -94, y: .55, z, ry, w: 2.2, h: .5, lines: ['中正橋', 'ZHONGZHENG BRIDGE'], bg: '#2f5f9a', fg: '#ffffff', border: '#ffffff'});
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
  walkRun('x', -133.5, 140, R0[0] - 2, R0[0]);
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
    slab(x0, x1, top, top + .25, z0, zN, '#b8664a', look('stone'));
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
    // The front half of the block is the city hospital (village-intern-world.js); the park keeps the back half.
    const x0 = -14, x1 = 9.5, z0 = -188, z1 = -169;
    slab(x0, x1, 0, .03, z0, z1, '#7f9a55', look('grass'));
    slab(-3.4, -1.6, .03, .05, z0, z1, '#b9b3a3', look('paving'));
    slab(x0, x1, .03, .05, -171, -169, '#b9b3a3', look('paving'));
    for (const [x, z] of [[-12, -172.5], [8, -172], [-8.5, -174.5], [5.5, -177], [-11, -176], [7, -175], [-12, -185], [8, -185], [-6, -187], [3, -182]]) tree(rnd() < .7 ? 'broad' : 'palm', x, z);
    for (const [x, z, h] of [[-5, -170.8, 0], [1.4, -170.8, 0], [-2.5, -183, Math.PI / 2], [-2.5, -177, -Math.PI / 2]]) HP.place(api, 'bench', x, z, h);
    // Basketball court with two hoops.
    slab(-14, -5, .05, .07, -186, -178, '#3d6f8f', look('paving'));
    for (const x of [-13.6, -5.4]) { rod([x, 0, -182], [x, 3.4, -182], .06, .06, '#5d6763', 'metal', 8); slab(x - .05, x + .05, 3, 3.9, -182.6, -181.4, '#f1efe8', look('metal')); api.block(x, -182, .3, .3); }
    // Playground: a slide, swings and a sandpit.
    slab(1, 9, .05, .08, -186, -180, '#d9c9a0', look('sand'));
    slab(2, 3.2, 0, 1.6, -184.5, -183.3, '#d94a3a', solid('metal'));
    quad([[2, 1.6, -183.3], [3.2, 1.6, -183.3], [3.2, .25, -180.6], [2, .25, -180.6]], '#e9b23b', look('metal'));
    for (const x of [5, 8]) { rod([x, 0, -185], [x + .4, 2.4, -184], .05, .05, '#2f6ab0', 'metal', 6); rod([x, 0, -183], [x + .4, 2.4, -184], .05, .05, '#2f6ab0', 'metal', 6); }
    rod([5.4, 2.4, -184], [8.4, 2.4, -184], .05, .05, '#2f6ab0', 'metal', 6);
    for (const x of [6.3, 7.4]) { for (const dz of [-.2, .2]) rod([x + dz, 2.38, -184], [x + dz, .55, -184], .01, .01, '#777', 'metal', 4); box(x, .5, -184, .5, .05, .2, '#2b2d2c', look('fabric')); }
    api.block(6.9, -184, 3.6, 1.4, 0, 2.4);
    api.label?.({x: -2.5, y: 1.25, z: z0 - .3, ry: Math.PI, w: 2.2, h: .5, lines: ['中正公園', 'ZHONGZHENG PARK'], bg: '#3c5a3e', fg: '#f4efe2'});
    rod([-2.5, 0, z0 - .25], [-2.5, 1, z0 - .25], .04, .04, '#555', 'metal', 6);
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
      slab(x0, x1, y0 + 3.2, y0 + 3.42, bz0, bz1, '#c8c1af', look('stone'));
      if (f) { slab(x0, x1, y0, y0 + 1.05, bz1 - .15, bz1, '#e9e2d0', look('stone')); slab(x0, x1, y0 + 1.05, y0 + 1.12, bz1 - .2, bz1 + .05, '#b0503a', look('stone')); }
    }
    // Inside each room: a blackboard with its chalk rail, the teacher's desk and lectern, a notice
    // board, a cupboard and a wall clock, with the pupils' desks and chairs in four ranks of four.
    // One room is modelled and set in place eighteen times, once per room on each of the three floors.
    model('classroom', lite => {
      const d = -3.4, w = 4.2;
      slab(-w, w, 1.0, 2.05, d - .09, d - .02, '#2f4a3c', look('paint'));
      slab(-w, w, .94, 1.0, d - .14, d - .02, '#b2a98f', look('wood'));
      for (const [cx, cw] of [[-2.1, .5], [1.2, .34]]) slab(cx - cw, cx + cw, 1.35, 1.75, d - .095, d - .09, '#dcd8cc', look('paint'));
      slab(-1.1, 1.1, 0, .76, d + 1.0, d + 1.62, '#9c7b4f', look('wood'));
      slab(-1.1, 1.1, .76, .82, d + .94, d + 1.68, '#b08a58', look('wood'));
      slab(-2.9, -1.9, .78, 1.16, d + 1.1, d + 1.5, '#a07f52', look('wood'));
      slab(w - 1.5, w - .1, 0, 1.9, d + .06, d + .52, '#8d9a96', look('metal'));
      slab(-w + .15, -w + 1.9, 1.3, 2.1, d + .02, d + .07, '#c8c3b2', look('paint'));
      if (!lite) cone(0, 2.5, d + .04, .17, .17, .05, '#e7e3d6', look('paint', {segments: 14}));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const px = -2.85 + c * 1.9, pz = d + 2.9 + r * 1.35;
        slab(px - .3, px + .3, .7, .745, pz - .22, pz + .22, '#c6a978', look('wood'));
        slab(px - .27, px + .27, .42, .7, pz - .2, pz - .16, '#b09764', look('wood'));
        for (const sx of [-.26, .26]) slab(px + sx - .02, px + sx + .02, 0, .7, pz + .18, pz + .22, '#8d9298', look('metal'));
        slab(px - .2, px + .2, .42, .46, pz + .42, pz + .74, '#a8814f', look('wood'));
        slab(px - .2, px + .2, .46, .82, pz + .70, pz + .74, '#a8814f', look('wood'));
        for (const sx of [-.17, .17]) slab(px + sx - .02, px + sx + .02, 0, .42, pz + .66, pz + .70, '#8d9298', look('metal'));
      }
    }, {near: 70, far: 320});
    for (let f = 0; f < 3; f++) for (let k = 0; k < 6; k++) api.instance?.('classroom', x0 + 5 + k * 10, f * 3.4, bz0 + 3.5, 0);
    for (let x = x0; x <= x1; x += 4) slab(x - .2, x + .2, 0, top, bz1 - .4, bz1, '#e9e2d0', solid('stone'));
    for (const x of [x0, x1]) wall('z', x, bz0, bz1, 0, top, .22, '#e9e2d0');
    api.block((x0 + x1) / 2, bz0 + 3.9, x1 - x0, 7.8, 0, 3);
    api.label?.({x: (x0 + x1) / 2, y: top - .7, z: bz1 + .06, ry: 0, w: 12, h: .9, lines: ['汐尾國民中學', 'XIWEI JUNIOR HIGH SCHOOL'], bg: '#e9e2d0', fg: '#1f4f7a'});
    // The playing field: a red running track with four lanes around a grass pitch.
    const cx = (x0 + x1) / 2, cz = (bz1 + zg) / 2 + .5, L = 19.6, ri = 5.2, ro = 8.4;
    slab(x0 + 1, x1 - 1, 0, .03, bz1 + 1, zg - .5, '#7f9a55', look('grass'));
    K.stadium(cx, cz, L, ri, ro, .04, '#b5523e');
    for (let r = ri; r <= ro + .01; r += .8) K.stadium(cx, cz, L, r - .03, r + .03, .045, '#eee9dc');
    for (const x of [cx - 20, cx + 20]) { for (const dz of [-1.5, 1.5]) rod([x, 0, cz + dz], [x, 2.2, cz + dz], .05, .05, '#f1efe8', 'metal', 6); rod([x, 2.2, cz - 1.5], [x, 2.2, cz + 1.5], .05, .05, '#f1efe8', 'metal', 6); }
    rod([x1 - 3, 0, zg - 2], [x1 - 3, 9, zg - 2], .06, .05, '#c9cbcc', 'metal', 8); api.block(x1 - 3, zg - 2, .3, .3);
    // A school wall along the back street with a gate.
    for (const [a, b] of [[x0, -57], [-51, x1]]) { slab(a, b, 0, 1.6, zg - .2, zg, '#d6cfbf', solid('stone')); slab(a, b, 1.6, 1.7, zg - .25, zg + .05, '#b0503a', look('stone')); }
    for (const x of [-57.4, -50.6]) slab(x - .4, x + .4, 0, 2.6, zg - .5, zg + .3, '#d6cfbf', solid('stone'));
    api.label?.({x: -54, y: 2.25, z: zg + .32, ry: 0, w: 5.2, h: .45, lines: ['汐尾國民中學'], bg: '#d6cfbf', fg: '#1f4f7a', serif: true});
  }
  {
    // A rest pavilion (涼亭) at the edge of the tea fields: four posts, a tiled roof, benches, a tea urn.
    const x = 48, z = -214;
    slab(x - 4, x + 4, 0, .15, z - 4, z + 4, '#b9b4a6', look('paving'));
    for (const [dx, dz] of [[-3.2, -3.2], [3.2, -3.2], [3.2, 3.2], [-3.2, 3.2]]) { slab(x + dx - .18, x + dx + .18, 0, 3, z + dz - .18, z + dz + .18, '#8a2a20', look('wood')); api.block(x + dx, z + dz, .4, .4, 0, 3); }
    K.gableRoof(x - 3.6, x + 3.6, z - 3.6, z + 3.6, 3, 1.4, true, '#2f6b4a', {gableColor: '#8a2a20'});
    for (const [dx, h] of [[-2, Math.PI / 2], [2, -Math.PI / 2]]) HP.place(api, 'bench', x + dx, z, h);
    HP.place(api, 'foldTable', x, z - 2.2, 0, {w: 1.2, d: .6, h: .8, color: '#c7b89c', legs: '#6f6a60'});
    cone(x, 1.0, z - 2.2, .16, .14, .4, '#b8b6ae', look('metal', {segments: 14}));
    api.label?.({x, y: 3.25, z: z + 3.62, ry: 0, w: 2, h: .4, lines: ['花園涼亭'], bg: '#8a2a20', fg: '#f3e6c4', serif: true});
    tree('broad', x + 6, z + 1, 3);
  }
  {
    // The flower farm: long beds on flat ground below the hills, with paths between the blocks.
    // Each block grows one kind, so the field reads as bands of color rather than a single green.
    const BLOOMS = [['#d8657a', '#f0d98a'], ['#e8a33c', '#9c5e23'], ['#b7629f', '#f2e6c0'],
      ['#e4e0d2', '#e8c24a'], ['#c8422f', '#2f2a24'], ['#8f7ac4', '#efe3b4']];
    let block = 0;
    for (let bx = 62; bx < 136; bx += 12) for (let bz = -226; bz < -204; bz += 11) {
      const [bloom, heart] = BLOOMS[block++ % BLOOMS.length];
      for (let x = bx; x < bx + 10.5; x += 1.5) HP.place(api, 'flowerBed', x, bz + 5, 0, {noFoot: true, bloom, heart});
    }
    api.nogo?.(61.4, 144.6, -226.5, -204.5);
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

  // ---------- Rural pieces shared by the west and the east ----------
  // A three-sided brick farmhouse (三合院) around its drying yard, facing +z, as a model.
  function sanheyuanModel(v) {
    const name = 'sanheyuan:' + v;
    model(name, () => {
      const brick = ['#a8553f', '#b0603f', '#9c4f3a'][v], tile = '#8f3b2c', glass = '#9fb0aa', b = {material: 'brick'};
      wall('x', 0, -9, 9, 0, 3.4, .3, brick, [{a: -1, b: 1, lo: 0, hi: 2.4}, {a: -5, b: -3.2, lo: 1, hi: 2.2, glass}, {a: 3.2, b: 5, lo: 1, hi: 2.2, glass}], b);
      wall('x', -6, -9, 9, 0, 3.4, .3, brick, [], b);
      for (const x of [-9, 9]) wall('z', x, -6, 0, 0, 3.4, .3, brick, [], b);
      K.gableRoof(-9, 9, -6, 0, 3.4, 2, true, tile, {gableColor: brick, gableMaterial: 'brick'});
      slab(-1, 1, 0, 2.4, -.08, .02, '#7a2a20', look('wood'));
      slab(-1.3, 1.3, 2.5, 3.0, .15, .2, '#c2402e', look('metal'));
      for (const [x0, x1] of [[-9, -5], [5, 9]]) {
        const inner = x0 < 0 ? x1 : x0, outer = x0 < 0 ? x0 : x1, mid = (x0 + x1) / 2;
        wall('z', inner, 0, 12, 0, 3, .3, brick, [{a: 3, b: 4.2, lo: 0, hi: 2.2}, {a: 6.5, b: 8, lo: 1, hi: 2, glass}, {a: 9.5, b: 10.7, lo: 0, hi: 2.2}], b);
        wall('z', outer, 0, 12, 0, 3, .3, brick, [], b);
        wall('x', 12, x0, x1, 0, 3, .3, brick, [{a: mid - .6, b: mid + .6, lo: 1, hi: 2, glass}], b);
        K.gableRoof(x0, x1, 0, 12, 3, 1.5, false, tile, {gableColor: brick, gableMaterial: 'brick'});
      }
      slab(-5, 5, 0, .04, 0, 14, '#c9c2b0', look('stone'));
      slab(-9, -5, 0, .04, 12, 14, '#c9c2b0', look('stone')); slab(5, 9, 0, .04, 12, 14, '#c9c2b0', look('stone'));
    });
    return name;
  }
  function farmShed() {
    const C = '#a9aea9', b = {material: 'corrugated'};
    wall('x', -1.5, -1.8, 1.8, 0, 2.5, .08, C, [], b);
    wall('x', 1.5, -1.8, 1.8, 0, 2.3, .08, C, [{a: -1.2, b: -.1, lo: 0, hi: 2}, {a: .5, b: 1.3, lo: 1, hi: 1.6, glass: '#7f8f8a'}], b);
    for (const x of [-1.8, 1.8]) wall('z', x, -1.5, 1.5, 0, 2.3, .08, C, [], b);
    K.gableRoof(-1.95, 1.95, -1.7, 1.7, 2.35, .35, true, '#7c8a86', {gableColor: C, gableMaterial: 'corrugated'});
    HP.place(api, 'waterTank', .9, -.6, 0, {y: 2.6});
    rod([-1.95, 0, 1.6], [-1.85, 1.6, 1.62], .02, .02, '#7a5a3a', 'wood', 5); slab(-2.02, -1.88, 0, .3, 1.55, 1.7, '#8e908c', look('metal'));
    rod([1.95, 0, 1.6], [1.88, 1.5, 1.62], .02, .02, '#7a5a3a', 'wood', 5);
    for (let k = 0; k < 3; k++) HP.place(api, 'crate', 1.2 - k * .65, 1.9, 0, {color: pick(['#3f78a8', '#c24b3a', '#e0b23b'])});
  }
  function sanheyuan(cx, cz, heading = 0) {
    const name = sanheyuanModel(Math.floor(rnd() * 3)), c = Math.cos(heading), s = Math.sin(heading);
    const at = (dx, dz) => [cx + dx * c + dz * s, cz - dx * s + dz * c];
    api.instance?.(name, cx, 0, cz, heading);
    { const [x, z] = at(0, -3); api.block(x, z, 18.6, 6.6, heading, 3.4); }
    for (const dx of [-7, 7]) { const [x, z] = at(dx, 6); api.block(x, z, 4.6, 12.3, heading, 3); }
    // Life in the yard: scooters by the wing, a tub, potted plants; bamboo and a tree behind.
    { const [x, z] = at(-4.2, 9); HP.place(api, 'scooter', x, z, heading + Math.PI / 2, {color: pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a'])}); }
    for (let k = 0; k < 3; k++) { const [x, z] = at(-3 + k * .7, .8); HP.place(api, 'pot', x, z, rnd() * TAU, {color: pick(['#9a5a3e', '#6f7b7a'])}); }
    { const [x, z] = at(4, 4); HP.place(api, 'stool', x, z, rnd() * TAU, {color: '#2f6ab0'}); }
    { const [x, z] = at(1, 2.6); HP.place(api, 'laundryRack', x, z, heading, {v: Math.floor(rnd() * 3)}); }
    { const [x, z] = at(3, 7.2); HP.place(api, 'foldTable', x, z, heading, {w: 1.1, d: .7, h: .74, color: '#e9e4d6', legs: '#6f6a60'});
      for (const [dx, dz, h] of [[-.85, 0, Math.PI / 2], [.85, 0, -Math.PI / 2], [0, .75, Math.PI]]) { const [a, b] = at(3 + dx, 7.2 + dz); HP.place(api, 'chair', a, b, heading + h + (rnd() - .5) * .3); } }
    { const [x, z] = at(4.3, 10.4); HP.place(api, 'bicycle', x, z, heading + Math.PI / 2 + (rnd() - .5) * .2, {color: pick(['#2f5f8a', '#b33a2e', '#3f8a5a', '#d8d4c8'])}); }
    { const [x, z] = at(-4.3, 1.3); HP.place(api, 'pot', x, z, 0, {s: 1.9, color: '#6f4a32'}); }
    if (heading === 0 && rnd() < .7) { slab(cx - 4.2, cx - .4, .04, .05, cz + 4.6, cz + 9.4, '#2f5f9a', look('fabric')); slab(cx - 4, cx - .6, .05, .07, cz + 4.8, cz + 9.2, '#d8b45a', look('grain')); }
    { const [x, z] = at(13, 6); model('farmShed', farmShed); api.instance?.('farmShed', x, 0, z, heading); api.block(x, z, 3.8, 3.2, heading, 2.6); }
    { const [x, z] = at(13, 9.6); HP.place(api, 'powerTiller', x, z, heading + Math.PI / 2 + (rnd() - .5) * .4, {color: pick(['#c8462a', '#2f7a4a', '#d89a2a', '#2f5f9a'])}); }
    { const [x, z] = at(-14, 9); HP.place(api, 'strawStack', x, z, rnd() * TAU); }
    for (let k = 0; k < 5; k++) { const [x, z] = at(1.2 + k * .62, .7); HP.place(api, 'pot', x, z, rnd() * TAU, {s: .8 + rnd() * .5, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])}); }
    for (let k = 0; k < 4; k++) { const [x, z] = at(15.6, 5 + (k % 2) * .7); HP.place(api, rnd() < .5 ? 'crate' : 'foam', x, z, heading, {y: Math.floor(k / 2) * .32, color: pick(['#3f78a8', '#c24b3a', '#e0b23b'])}); }
    { const [x, z] = at(10.6, 10.8); HP.place(api, 'handcart', x, z, heading + rnd(), {color: pick(['#4f6f8a', '#3f8a5a'])}); }
    if (rnd() < .6) { const [x, z] = at(-4.2, 10.6); HP.place(api, 'scooter', x, z, heading + Math.PI / 2, {color: pick(['#d8d4c8', '#2d4a68', '#8f1f24'])}); }
    for (const dx of [-8, -3, 3, 8]) { const [x, z] = at(dx, -9); tree('bamboo', x, z); }
    { const [x, z] = at(12, 2); tree(rnd() < .5 ? 'broad' : 'betel', x, z); }
    return at;
  }
  // Paddies in a rectangle: low berms on paths you can walk, flooded green rice you cannot.
  const RICE = ['#7e9a4c', '#86a253', '#779447', '#8aa65a'];
  function fields(x0, x1, z0, z1, avoid = [], cw = 14, cd = 10) {
    for (let x = x0; x + cw <= x1 + .01; x += cw + 1.2) for (let z = z0; z + cd <= z1 + .01; z += cd + 1.2) {
      if (avoid.some(([a, b, c, d]) => x < b && x + cw > a && z < d && z + cd > c)) continue;
      slab(x, x + cw, -.02, .04, z, z + cd, pick(RICE), look('grass'));
      for (const [a, b, c, d] of [[x - .6, x + cw + .6, z - .6, z], [x - .6, x + cw + .6, z + cd, z + cd + .6], [x - .6, x, z, z + cd], [x + cw, x + cw + .6, z, z + cd]]) slab(a, b, 0, .1, c, d, '#93875f', look('ground'));
      api.nogo?.(x + .1, x + cw - .1, z + .1, z + cd - .1);
      const r = rnd();
      if (r < .22) HP.place(api, 'scarecrow', x + 2 + rnd() * (cw - 4), z + 2 + rnd() * (cd - 4), (rnd() - .5) * 1.4, {color: pick(['#3f6fa0', '#b33a2e', '#e9e6dc', '#4f8a5a', '#8a6a4a'])});
      else if (r < .38) HP.place(api, 'irrigationGate', x + 1.2, z + .3, 0, {noFoot: true});
    }
  }
  // Fish ponds (魚塭) with a paddlewheel aerator each.
  function ponds(x0, x1, z0, z1, w = 22, d = 16) {
    for (let x = x0; x + w <= x1 + .01; x += w + 2) for (let z = z0; z + d <= z1 + .01; z += d + 2) {
      slab(x, x + w, .02, .06, z, z + d, '#5e7f7a', look('water'));
      for (const [a, b, c, e] of [[x - 1, x + w + 1, z - 1, z], [x - 1, x + w + 1, z + d, z + d + 1], [x - 1, x, z, z + d], [x + w, x + w + 1, z, z + d]]) slab(a, b, 0, .15, c, e, '#9a926f', look('ground'));
      api.nogo?.(x, x + w, z, z + d);
      const ax = x + w * .5, az = z + d * .5;
      box(ax, .15, az, 1.6, .3, .5, '#2f6ab0', look('metal'));
      for (const s of [-1, 1]) cone(ax + s * 1.1, .1, az, .45, .45, .12, '#e8e2cf', look('metal', {segments: 10, rz: Math.PI / 2}));
    }
  }

  // ---------- West of the railway: the fishing port, its fish market and the seafood street ----------
  {
    const R4 = [-62, -56], R3 = [-8, -2], P1 = [-206, -200], F1 = [-246, -242];
    roadX(-330, -143.6, ...R4, 0);
    roadZ(...P1, -142, 14, 0);
    roadZ(...F1, -228, -62, 0);
    roadX(-320, -150, ...R3, 2);
    // The apron, the quay wall with bollards and tire fenders, and the sea kept off by no-go zones.
    slab(-330, -142.5, 0, .03, 14, 30, '#a6a49b', look('stone'));
    slab(-334, -142.5, -1.1, .055, 29.6, 30.2, '#8f8c82', look('stone'));
    for (let x = -326; x < -146; x += 6) if (x < -246 || x > -234) {
      cone(x, .3, 29.7, .16, .2, .6, '#3b3f3e', look('metal', {segments: 10})); ellipsoid(x, .62, 29.7, .2, .07, .2, '#3b3f3e', look('metal', {segments: 10}));
      ellipsoid(x + 3, -.45, 30.32, .28, .28, .12, '#232523', look('fabric', {segments: 12}));
    }
    for (const r of [[-345, -334, 30.3, 70], [-334, -280, 60, 70], [-328, -243, 30.3, 56], [-243, -237, 50, 56], [-237, -160, 30.3, 56], [-280, -215, 56, 70], [-215, -154, 60, 70], [-154, -142, 30.3, 70]]) api.nogo?.(...r);
    api.block(-142.3, 28.5, .4, 4.4, 0, 1.2);
    // Breakwaters with a parapet on the sea side and tetrapods outside it; a pier into the basin.
    model('tetrapod', () => { for (const [dx, dy, dz] of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]]) rod([0, .5, 0], [dx * .9, .5 + dy * .9, dz * .9], .38, .2, '#b9b6ad', 'stone', 7); });
    const pod = (x, z) => api.instance?.('tetrapod', x, -.7 + rnd() * .3, z, rnd() * TAU);
    const deck = (x0, x1, z0, z1) => slab(x0, x1, -1.2, 0, z0, z1, '#a3a198', look('stone'));
    deck(-334, -328, 30, 60); deck(-334, -280, 56, 60); deck(-160, -154, 30, 60); deck(-215, -154, 56, 60); deck(-243, -237, 30, 50);
    slab(-335, -334, 0, 1.2, 30, 61, '#b0ada4', solid('stone')); slab(-334, -280, 0, 1.2, 60, 61, '#b0ada4', solid('stone'));
    slab(-154, -153, 0, 1.2, 30, 61, '#b0ada4', solid('stone')); slab(-215, -153, 0, 1.2, 60, 61, '#b0ada4', solid('stone'));
    for (let z = 31; z < 61; z += 1.6) { pod(-336.5, z); pod(-151.5, z); }
    for (let x = -333; x < -280; x += 1.6) pod(x, 62);
    for (let x = -214; x < -153; x += 1.6) pod(x, 62);
    for (const [x0, x1, z0, z1] of [[-328, -327.6, 30.3, 56], [-280.4, -280, 56, 60], [-160, -159.6, 30.3, 56], [-215, -214.6, 56, 60], [-243, -242.6, 30.3, 50], [-237.4, -237, 30.3, 50], [-243, -237, 49.6, 50], [-328, -280, 55.6, 56], [-215, -160, 55.6, 56]])
      api.block((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, 1.2);
    // Harbor lights: a white tower with a red lantern on the east arm, a green one on the west arm.
    for (const [x, col] of [[-212.5, '#c8312a'], [-282.5, '#2f8a4a']]) {
      cone(x, 5, 58, 1.1, .8, 10, '#f1efe8', look('stone', {segments: 18}));
      for (const y of [3, 6]) cone(x, y, 58, 1.02, .98, .8, col, look('stone', {segments: 18}));
      cone(x, 10.6, 58, .7, .7, 1.2, '#cfe6e8', look('glass', {segments: 14}));
      cone(x, 11.5, 58, .85, .1, .7, col, look('metal', {segments: 14}));
      api.block(x, 58, 2.2, 2.2, 0, 10); lamps.push([x, 10.6, 58, 3]);
    }
    // Boats moored along the quay, two deep in places, and on both sides of the pier.
    const hulls = ['#2f6a9a', '#2c8a8a', '#3a5f8a', '#f0efe8', '#2f7a5e', '#b33a2e'];
    for (let x = -320; x < -150; x += 13.5) if (x < -252 || x > -228) {
      HP.place(api, 'fishingBoat', x, 32.4, Math.PI / 2, {y: -1, color: pick(hulls), lamps: rnd() < .4 ? 1 : undefined, noFoot: true});
      if (rnd() < .45) HP.place(api, 'fishingBoat', x + 2, 36.4, Math.PI / 2, {y: -1, color: pick(hulls), lamps: rnd() < .5 ? 1 : undefined, noFoot: true});
    }
    for (const x of [-245.2, -234.8]) HP.place(api, 'fishingBoat', x, 41, 0, {y: -1, color: pick(hulls), lamps: 1, noFoot: true});
    // The fish market: an open hall over a wet floor, with foam boxes, crates, carts and a scale.
    {
      const x0 = -262, x1 = -224, z0 = 16, z1 = 27.5, top = 6.2;
      for (let x = x0; x <= x1 + .01; x += 4.75) for (const z of [z0, z1]) slab(x - .22, x + .22, 0, top, z - .22, z + .22, '#8d9592', solid('metal'));
      K.gableRoof(x0, x1, z0, z1, top, 2.2, true, '#6f8a8c', {gableColor: '#d9d6cc', gableMaterial: 'corrugated'});
      slab(x0, x1, .03, .05, z0, z1, '#8f9a98', look('stone'));
      sign('x', z1 + .3, 1, -251, -235, 4.6, 5.5, '#2f5f8a', '#f4efe2', undefined, ['汐尾漁港 魚市場', 'XIWEI FISH MARKET']);
      for (let r = 0; r < 3; r++) for (let x = x0 + 3; x < x1 - 2; x += 2.6) {
        const z = z0 + 2.4 + r * 3.4;
        for (let k = 0; k < 2 + Math.floor(rnd() * 3); k++) (rnd() < .6 ? HP.place(api, 'foam', x + (k % 2) * .75, z, 0, {y: Math.floor(k / 2) * .34}) : HP.place(api, 'crate', x + (k % 2) * .65, z, 0, {y: Math.floor(k / 2) * .3, color: pick(['#3f78a8', '#c24b3a', '#e0b23b'])}));
      }
      box(-243, .45, 26, .8, .9, .6, '#c9cbcc', solid('metal')); box(-243, .95, 26, .6, .05, .5, '#9aa0a2', look('metal'));
      for (let x = x0 + 5; x < x1; x += 9) { box(x, top - .9, (z0 + z1) / 2, .5, .12, .5, '#fff4d8', look('lamp')); lamps.push([x, top - 1, (z0 + z1) / 2, 1.6]); }
    }
    // Net sheds: open-fronted sheds with nets heaped in green, blue and orange, and float buoys.
    for (let k = 0; k < 3; k++) {
      const x0 = -322 + k * 11, x1 = x0 + 9, z0 = 15, z1 = 25;
      wall('x', z0, x0, x1, 0, 3.4, .2, '#b4b8b3', [], {material: 'corrugated'});
      for (const x of [x0, x1]) wall('z', x, z0, z1, 0, 3.4, .2, '#b4b8b3', [], {material: 'corrugated'});
      K.gableRoof(x0, x1, z0, z1, 3.4, 1, true, '#7c8a86');
      for (let n = 0; n < 3; n++) ellipsoid(x0 + 2 + n * 2.6, .45, z0 + 3 + rnd() * 3, 1.2, .6, 1.4, pick(['#2f6a4a', '#2f5f8a', '#d96a2a', '#3f7f6a']), look('fabric', {segments: 10}));
      for (let n = 0; n < 6; n++) ellipsoid(x0 + 1 + rnd() * 7, .25, z1 + .8 + rnd() * 2, .25, .25, .25, pick(['#e8702a', '#f2efe6']), look('fabric', {segments: 8}));
      api.block((x0 + x1) / 2, z0 + 3.5, 8, 6, 0, 1);
    }
    // The coast guard post, a small two-storey building facing the quay, with its name over the door.
    K.shophouse('coastguard', {x0: -182, x1: -170, z0: 15, z1: 26, front: 's', floors: 2, arcade: 0, tone: '#e9ece8'});
    sign('x', 26, 1, -181, -171, H1 + .2, H1 + 1.05, '#24476e', '#ffffff', undefined, ['海巡安檢所', 'COAST GUARD']);
    // The seafood street: restaurants on both sides, tables out front, lamps and palms.
    const SEA = [['活海產', 'LIVE SEAFOOD'], ['熱炒', 'STIR-FRY'], ['海鮮餐廳', 'SEAFOOD RESTAURANT'], ['魚丸', 'FISH BALLS'], ['小卷米粉', 'SQUID NOODLES'], ['烤小卷', 'GRILLED SQUID'],
      ['蚵仔煎', 'OYSTER OMELET'], ['海產粥', 'SEAFOOD CONGEE'], ['漁具行', 'FISHING TACKLE'], ['釣具店', 'FISHING GEAR'], ['冰店', 'SHAVED ICE'], ['乾貨行', 'DRIED SEAFOOD'],
      ['魚湯', 'FISH SOUP'], ['海鮮快炒', 'WOK SEAFOOD'], ['旗魚黑輪', 'FISH CAKES'], ['伴手禮', 'SOUVENIRS']];
    const seaSigns = [...SEA, ...SEA];
    for (const [a, b] of [[-320, -208], [-198, -150]]) {
      for (const h of houseRow(a + .3, b - .3, R3[0] - 2, 's', {arcade: 2.6, signRate: .75, signs: seaSigns.splice(0, 7)})) frontLife(h);
      for (const h of houseRow(a + .3, b - .3, R3[1] + 2, 'n', {signRate: .75, signs: seaSigns.splice(0, 7)})) {
        frontLife(h);
        const tables = rnd() < .8 ? (h.x1 - h.x0 >= 8.5 ? 2 : 1) : 0;
        for (let t = 0; t < tables; t++) { const x = (tables === 2 ? h.x0 + 2.2 + t * 3.6 : h.cx + (rnd() - .5) * 2); HP.place(api, 'foldTable', x, R3[1] + 1, 0, {w: 1.2, d: .7, h: .74, color: '#e9e4d6', legs: '#6f6a60'}); for (const dx of [-.45, .45]) HP.place(api, 'stool', x + dx, R3[1] + 1.6, rnd() * TAU, {color: pick(['#c23d2f', '#2f6ab0'])}); }
      }
      for (let x = a + 6; x < b - 4; x += 24) K.streetLamp(x, R3[1] + 1.6, 1);
    }
    for (let x = -284; x < -150; x += 14) if ((x < -266 || x > -220) && (x < -186 || x > -166)) tree('palm', x, 15);
    // Fishing families' houses along the crossing road, gardens behind them.
    for (const [a, b] of [[-320, -248], [-240, -208], [-198, -150]]) for (const h of houseRow(a + .3, b - .3, R4[1] + 2, 'n', {alleys: .3})) frontLife(h);
    for (let k = 0; k < 26; k++) { const x = -318 + rnd() * 166, z = -38 + rnd() * 22; if (Math.abs(x + 203) > 6 && Math.abs(x + 244) > 4) tree(pick(['broad', 'betel', 'palm', 'broad']), x, z); }
    for (let x = -300; x < -150; x += 30) K.streetLamp(x, R4[1] + 1, 1);
  }

  // ---------- North-west: farm hamlets among paddies ----------
  {
    const homes = [[-290, -100], [-170, -110], [-290, -185], [-180, -196], [-320, -215], [-225, -100], [-225, -195], [-320, -130], [-265, -130]];
    for (const [x, z] of homes) sanheyuan(x, z, 0);
    const avoid = homes.map(([x, z]) => [x - 14, x + 14, z - 12, z + 18]);
    for (const [x0, x1, z0, z1] of [[-334, -252, -138, -112], [-240, -210, -138, -66], [-196, -150, -138, -124], [-334, -252, -228, -156], [-240, -210, -228, -156], [-196, -150, -228, -156], [-334, -302, -104, -66], [-270, -252, -110, -66]])
      fields(x0, x1, z0, z1, avoid);
  }

  // ---------- East of the ditch: the main street runs on to the coast, hamlets, paddies, ponds ----------
  {
    roadX(141.7, 330, 2, 10, 0);
    slab(141.7, 330, .001, .008, -40.5, -37.5, '#a6a297', look('paving'));
    for (const [a, b] of [[196, 200], [276, 280]]) roadZ(a, b, -228, 20, 0);
    // A red cycle path along the coast between the windbreak and the beach.
    slab(146, 330, .001, .03, 17, 20, '#a5493b', look('paving'));
    for (const z of [17.1, 19.9]) slab(146, 330, .031, .035, z - .05, z + .05, '#eeeae0', look('paint'));
    for (let x = 150; x < 330; x += 3.6) if (Math.abs(x - 198) > 4 && Math.abs(x - 278) > 4) { tree('casuarina', x + rnd(), 12 + rnd() * 2); if (rnd() < .6) tree('casuarina', x + 1.8 + rnd(), 15 + rnd()); }
    for (let x = 160; x < 330; x += 40) HP.place(api, 'bench', x, 21.2, Math.PI);
    // Wind turbines on the beach; the waterline is kept by a barrier.
    for (const x of [182, 228, 302]) { HP.place(api, 'windTurbine', x, 40, Math.PI, {y: -.75, noFoot: true}); api.block(x, 40, 4.6, 4.6, 0, 3); }
    api.block(241.9, 44.6, 200.4, .8, 0, 1.2);
    const homes = [[230, -100], [305, -96], [228, -195], [306, -190], [170, -62], [165, -115], [250, -60], [305, -128], [165, -212], [318, -22], [160, -20]];
    for (const [x, z] of homes) sanheyuan(x, z, 0);
    const avoid = [...homes.map(([x, z]) => [x - 14, x + 14, z - 12, z + 18]), [194, 202, -240, 30], [274, 282, -240, 30], [140, 340, -153, -139], [140, 340, -42, -36]];
    fields(150, 330, -228, -44, avoid);
    ponds(206, 272, -32, -2);
    fields(150, 192, -32, -2, avoid);
    fields(284, 330, -32, -2, avoid);
  }

  // ---------- Street furniture and utilities across the new land ----------
  {
    // Utility poles with three sagging power lines between them; every fourth pole carries a transformer.
    const sag = (a, b) => { const n = 5, L = Math.hypot(b[0] - a[0], b[2] - a[2]); let p = a;
      for (let i = 1; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - L * .012 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t]; rod(p, q, .012, .012, '#2b2d2c', 'metal', 3); p = q; } };
    const poleLine = (pts, skip = () => false) => {
      pts = pts.filter(([x, z]) => !skip(x, z)); let last = null;
      pts.forEach(([x, z], k) => {
        const [nx, nz] = pts[Math.min(k + 1, pts.length - 1)], [px, pz] = pts[Math.max(k - 1, 0)], h = Math.atan2(nx - px, nz - pz);
        HP.place(api, 'utilityPole', x, z, h, {t: k % 4 === 2 ? 1 : undefined});
        const tops = [-.95, 0, .95].map(lx => [x + lx * Math.cos(h), 9.17, z - lx * Math.sin(h)]);
        if (last && Math.hypot(x - last.x, z - last.z) < 50) for (let j = 0; j < 3; j++) sag(last.tops[j], tops[j]);
        last = {x, z, tops};
      });
    };
    const along = (a, b, step, f) => { const out = []; for (let t = a; t <= b + .01; t += step) out.push(f(t)); return out; };
    const nearX = (list, d) => (x) => list.some(c => Math.abs(x - c) < d);
    poleLine(along(-326, -152, 34.8, x => [x, -152.6]), (x) => nearX([-244, -203], 5)(x));
    poleLine(along(150, 326, 35.2, x => [x, -152.6]), (x) => nearX([198, 278, 230], 5)(x));
    poleLine(along(-224, -68, 31.2, z => [-247.6, z]), (x, z) => Math.abs(z + 146) < 8);
    poleLine(along(-326, -152, 34.8, x => [x, -63.4]), (x) => nearX([-244, -280], 5)(x));
    poleLine(along(152, 326, 34.8, x => [x, .9]), (x) => nearX([198, 278], 5)(x));
    for (const xr of [194.6, 281.4]) poleLine(along(-224, -8, 36, z => [xr, z]), (x, z) => Math.abs(z + 146) < 8 || Math.abs(z + 39) < 4);
    poleLine(along(150, 326, 35.2, x => [x, -36.6]), (x) => nearX([198, 278], 5)(x));

    // Bus stops: the name board on the flag, the route number under it, and the route and its
    // direction on the shelter's side panel, which is what that blank board is for.
    const stop = (x, z, h, name, no, route, dest) => {
      HP.place(api, 'busStop', x, z, h, {color: '#2f6a8a'});
      const c = Math.cos(h), sn = Math.sin(h);
      const put = (lx, lz, y, o) => api.label?.({x: x + lx * c + lz * sn, y, z: z - lx * sn + lz * c, ...o});
      put(1.75, .62, 2.45, {ry: h, w: .56, h: .3, lines: [name, 'BUS STOP'], bg: '#2f6a8a', fg: '#ffffff'});
      put(1.75, .625, 2.1, {ry: h, w: .5, h: .22, lines: [no], bg: '#efe7d6', fg: '#b4382c'});
      // The side panel reads downward, the way these route boards are printed.
      put(1.46, .22, 1.42, {ry: h + Math.PI / 2, w: .6, h: 1.0, lines: [route], bg: '#efe7d6', fg: '#2f4a63', vertical: true});
      put(1.46, .22, .72, {ry: h + Math.PI / 2, w: .62, h: .26, lines: ['往 ' + dest], bg: '#2f4a63', fg: '#f2efe4'});
      for (let k = 0; k < 3; k++) { const bx = -2.3 - k * .72, bz = .3; HP.place(api, 'bicycle', x + bx * c + bz * sn, z - bx * sn + bz * c, h, {color: pick(['#2f5f8a', '#b33a2e', '#3f8a5a', '#d8d4c8', '#2b2d2c'])}); }
    };
    stop(-285, -153.3, 0, '中正路西', '1021', '汐尾幹線', '海岸');
    stop(230, -153.3, 0, '中正路東', '1021', '汐尾幹線', '漁村');
    stop(-170, -153.3, 0, '三合院', '1021', '汐尾幹線', '海岸');
    stop(-215, -138.7, Math.PI, '漁港路口', '1035', '漁港線', '汐尾');
    stop(-280, -63.6, 0, '漁村', '1035', '漁港線', '汐尾');
    stop(238, 11.6, Math.PI, '海岸', '1038', '海岸線', '汐尾');

    // Fire hydrants on the town sidewalks, the quay and the seafood street.
    for (const x of [-120, -70, -25, 30, 66, 115]) HP.place(api, 'hydrant', x, -151.65, 0);
    for (const x of [-125, -45, 5, 60, 125]) HP.place(api, 'hydrant', x, -141.65, Math.PI);
    for (const x of [-300, -196, -158]) HP.place(api, 'hydrant', x, 15.4, 0);
    for (const x of [-310, -250, -170]) HP.place(api, 'hydrant', x, -1.2, 0);

    // Waste bins where people wait, sit or buy.
    for (const [x, z, h] of [[-75.5, -154.6, Math.PI], [10.8, -153.6, 0], [-24.8, -158, Math.PI / 2], [-61.5, -197.2, 0], [53.6, -210.5, -Math.PI / 2],
      [-266, 15.2, 0], [-219.5, 15.2, 0], [-318, -1.2, 0], [-152, -1.2, 0], [166, 21.5, Math.PI], [246, 21.5, Math.PI], [306, 21.5, Math.PI], [128, -188.8, Math.PI]])
      HP.place(api, 'bins', x, z, h, {color: pick(['#2f6ab0', '#2f8a4a'])});

    // The quay: life rings on posts, rope coils by the bollards, hand carts and stacks of fish boxes.
    for (let x = -322; x < -150; x += 24) if (Math.abs(x + 240) > 5) HP.place(api, 'lifeRing', x, 29.05, 0);
    for (let x = -326; x < -150; x += 12) if (Math.abs(x + 240) > 6 && rnd() < .65) HP.place(api, 'ropeCoil', x + 1.3, 28.6, rnd() * TAU, {color: pick(['#2f6a6a', '#2f5f8a', '#d96a2a', '#e9e2c8'])});
    for (const [x, z, h] of [[-266.4, 21.5, .2], [-220.2, 20, -.3], [-220.6, 24.5, 1.4], [-296, 24, 2.6]]) HP.place(api, 'handcart', x, z, h, {color: pick(['#4f6f8a', '#3f8a5a'])});
    for (const x of [-312, -284, -206, -186, -164]) for (let k = 0; k < 6; k++) HP.place(api, rnd() < .6 ? 'foam' : 'crate', x + (k % 3) * .7, 16.4 + Math.floor(k / 3) * .6, 0, {y: (k % 2) * .3, color: pick(['#3f78a8', '#c24b3a', '#e0b23b'])});

    // Fish ponds: a pump shed, a cart, feed sacks; school bicycles inside the gate.
    model('farmShed', farmShed); api.instance?.('farmShed', 241, 0, -7, 0); api.block(241, -7, 3.8, 3.2, 0, 2.6);
    HP.place(api, 'handcart', 236.5, -8, .4, {color: '#3f8a5a'});
    for (let k = 0; k < 5; k++) HP.place(api, 'crate', 238.2 + (k % 3) * .66, -9.6, 0, {y: Math.floor(k / 3) * .3, color: '#c9b98a'});
    for (let k = 0; k < 8; k++) HP.place(api, 'bicycle', -80 + k * .72, -216.95, 0, {color: pick(['#2f5f8a', '#b33a2e', '#3f8a5a', '#d8d4c8', '#2b2d2c'])});
  }

  // ---------- Back lanes, side-street parking, the quay's working clutter ----------
  {
    // Behind the houses: scooters, bicycles, laundry, water jars, bins and stacked crates against the
    // back walls, leaving the middle of the lane clear.
    const backLane = (xa, xb, zA, zB, skip = () => false) => {
      for (const [zw, side] of [[zA, 1], [zB, -1]]) for (let x = xa + 1.5; x < xb - 1.5; x += 2.4) {
        if (skip(x) || rnd() > .62) continue;
        const z = zw + side * .7, r = rnd();
        if (r < .26) HP.place(api, 'scooter', x, z, Math.PI / 2, {color: pick(['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a', '#1f1f1f'])});
        else if (r < .42) { for (let k = 0; k < 2 + Math.floor(rnd() * 2); k++) HP.place(api, 'pot', x - .5 + k * .5, zw + side * .35, rnd() * TAU, {s: .9 + rnd() * .5, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])}); }
        else if (r < .54) HP.place(api, 'pot', x, zw + side * .5, 0, {s: 1.8, color: pick(['#6f4a32', '#5a5a52'])});
        else if (r < .66) { HP.place(api, 'laundryRack', x, zw + side * .55, 0, {v: Math.floor(rnd() * 3)}); x += 1.2; }
        else if (r < .76) HP.place(api, 'bins', x, zw + side * .5, side > 0 ? 0 : Math.PI, {color: pick(['#2f6ab0', '#2f8a4a'])});
        else if (r < .88) HP.place(api, 'bicycle', x, z, Math.PI / 2, {color: pick(['#2f6ab0', '#c23d2f', '#3f8a5a', '#2a2d2e'])});
        else for (let k = 0; k < 4; k++) HP.place(api, rnd() < .5 ? 'crate' : 'foam', x - .35 + (k % 2) * .7, zw + side * .4, 0, {y: Math.floor(k / 2) * .32, color: pick(['#3f78a8', '#c24b3a', '#e0b23b'])});
      }
    };
    for (const [a, b] of SEGS) backLane(a, b, R1[1] + 2 + 13, R0[0] - 2 - 13);
    backLane(-320, -150, -23, -41, x => Math.abs(x + 203) < 5);

    // Cars parked along the frontage road, the back street, the fishing-village road and the coast road.
    const PAINT = ['#d9d6cc', '#2f5f9e', '#8a1f24', '#3b3d3f', '#c9c3b2', '#1f3f2f', '#e8e2cf', '#6f7478'];
    const clearOfRoads = x => (x < -104 || x > -84) && NS.every(([a, b]) => x < a - 4 || x > b + 4);
    for (let x = -128; x < 136; x += 8 + rnd() * 10) if (clearOfRoads(x)) K.car(x, R0[1] - 1.2, Math.PI / 2, pick(PAINT));
    for (let x = -128; x < 136; x += 8 + rnd() * 12) if (clearOfRoads(x) && rnd() < .7) K.car(x, R2[1] - 1.2, Math.PI / 2, pick(PAINT));
    for (let x = -320; x < -152; x += 14 + rnd() * 16) if (Math.abs(x + 244) > 6 && Math.abs(x + 280) > 5) K.car(x, -57.2, -Math.PI / 2, pick(PAINT));
    for (let x = 156; x < 324; x += 18 + rnd() * 20) if (Math.abs(x - 198) > 6 && Math.abs(x - 278) > 6 && Math.abs(x - 238) > 5) K.car(x, 8.8, -Math.PI / 2, pick(PAINT));

    // The quay: more stacks of fish boxes and crates at the back of the apron, and rope by the bollards.
    for (let x = -320; x < -150; x += 9) {
      if (Math.abs(x + 243) < 22 || Math.abs(x + 176) < 8 || Math.abs(x + 203) < 5 || x < -287 || rnd() < .3) continue;
      for (let k = 0, n = 4 + Math.floor(rnd() * 5); k < n; k++) HP.place(api, rnd() < .6 ? 'foam' : 'crate', x + (k % 3) * .72, 16.4 + Math.floor(k / 6) * .5, 0, {y: (Math.floor(k / 3) % 2) * .32, color: pick(['#3f78a8', '#c24b3a', '#e0b23b', '#3f8a5a'])});
    }
    for (let x = -320; x < -150; x += 6) if (Math.abs(x + 240) > 6 && rnd() < .35) HP.place(api, 'ropeCoil', x + .9, 28.9, rnd() * TAU, {color: pick(['#2f6a6a', '#2f5f8a', '#d96a2a', '#e9e2c8'])});

    // The coast path: more benches and bins between the trees.
    for (let x = 170; x < 330; x += 40) { HP.place(api, 'bench', x + 10, 21.2, Math.PI); if (rnd() < .5) HP.place(api, 'bins', x + 12.4, 21.5, Math.PI, {color: '#2f8a4a'}); }
  }

  // ---------- Scooter bays, market produce, vending machines, more lamps and bicycles ----------
  {
    const SC = ['#8f1f24', '#d8d4c8', '#2d4a68', '#3f8a5a', '#e8e2cf', '#1f1f1f', '#b8b49a', '#c9a23a', '#6f7478'];
    // A marked bay of scooters nosed in to the curb, the way they park along every town street.
    const bay = (x, zc, side, n) => {
      slab(x - .45, x + n * .82 - .35, .021, .025, zc - .02, zc + .02, '#e6e2d6', look('paint'));
      for (let k = 0; k < n; k++) if (rnd() < .82) HP.place(api, 'scooter', x + k * .82 + (rnd() - .5) * .1, zc + side * .85, side > 0 ? 0 : Math.PI, {color: pick(SC)});
    };
    const clear = x => (x < -106 || x > -82) && NS.every(([a, b]) => x + 9 < a - 2 || x > b + 2);
    for (let x = -130; x < 128; x += 26) if (clear(x)) bay(x, R1[0] + .05, 1, 10);
    for (let x = -130; x < 128; x += 24) if (clear(x)) bay(x, R2[0] + .05, 1, 9);
    for (let x = -130; x < 128; x += 28) if (clear(x)) bay(x, R0[0] + .05, 1, 8);
    for (let x = -316; x < -158; x += 22) if (Math.abs(x + 203) > 12) { bay(x, -7.95, 1, 9); bay(x + 9, -2.05, -1, 8); }
    for (let x = -318; x < -160; x += 30) if (Math.abs(x + 244) > 12 && Math.abs(x + 280) > 10) bay(x, -55.95, -1, 8);
    // Bays along the north-south roads through the bank, scooters nosed in to the west curb.
    for (const [a] of NS) for (const z of [-180, -168, -134, -122]) for (let k = 0; k < 8; k++) if (rnd() < .82) HP.place(api, 'scooter', a + .85, z + k * .82, -Math.PI / 2, {color: pick(SC)});
    // The park: benches along the paths and bins at the gates.
    for (const [x, z, h] of [[-8.5, -172.2, 0], [3.5, -172.2, 0], [-8.5, -186.2, Math.PI], [3.5, -186.2, Math.PI], [-12.6, -170.8, Math.PI / 2], [8.2, -176, -Math.PI / 2]]) HP.place(api, 'bench', x, z, h);
    for (const [x, z] of [[-14.8, -153.6], [-14.8, -187], [10.8, -187]]) HP.place(api, 'bins', x, z, 0, {color: '#2f8a4a'});
    // Bicycles in front of the market hall and potted plants along the park's middle path.
    for (let k = 0; k < 12; k++) HP.place(api, 'bicycle', -56 + k * .72, -154.2, 0, {color: pick(['#2f5f8a', '#b33a2e', '#3f8a5a', '#d8d4c8', '#2b2d2c'])});
    for (let k = 0; k < 12; k++) HP.place(api, 'pot', -4 + (k % 2) * 3, -173 - Math.floor(k / 2) * 2.4, rnd() * TAU, {s: 1.1 + rnd() * .4, color: pick(['#9a5a3e', '#6f7b7a', '#b9a58a'])});
    // Produce on the market stalls.
    for (let r = 0; r < 4; r++) for (let x = -55; x < -28; x += 4) if (rnd() < .8) for (let k = 0; k < 3; k++) HP.place(api, 'crate', x - .75 + k * .75, -182 + r * 6.6, 0, {y: .8, color: pick(['#3f78a8', '#c24b3a', '#3f8a5a', '#e0b23b']), noFoot: true});
    // Vending machines outside shops, the station and the school.
    const vm = (x, z, h) => HP.place(api, 'vendingMachine', x, z, h, {color: pick(['#c7342b', '#2f6ab0', '#e9e6dc', '#2f8a4a'])});
    for (const [x, z, h] of [[-79.6, -153.2, 0], [-62.6, -153.2, 0], [-26.4, -152.6, 0], [26.6, -152.6, 0], [-48.6, -198.6, 0], [130.2, -152.6, 0], [-262.8, 15, 0], [-222.6, 15, 0], [-186.6, -11.2, Math.PI], [-232.2, -11.2, Math.PI], [-298.4, -11.2, Math.PI], [236.4, -5, 0]]) vm(x, z, h);
    // Street lamps along the back street, the frontage road, the fishing-village road and the coast road.
    for (let x = -120; x < 136; x += 24) if (clear(x - 4)) { K.streetLamp(x, R2[0] - 1.6, 1); K.streetLamp(x + 12, R0[1] + .4, -1); }
    for (let x = -312; x < -152; x += 26) if (Math.abs(x + 244) > 6 && Math.abs(x + 280) > 6) K.streetLamp(x, -63.6 + 7.9, -1);
    for (let x = 160; x < 326; x += 26) if (Math.abs(x - 198) > 6 && Math.abs(x - 278) > 6) K.streetLamp(x, 11.2, -1);
    // Bicycles along the yard wall, between the classroom block and the running track.
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) if (rnd() < .85) HP.place(api, 'bicycle', -74.2 + (r * 12 + k) * .72, -216.95, 0, {color: pick(['#2f5f8a', '#b33a2e', '#3f8a5a', '#d8d4c8', '#2b2d2c'])});
  }

  // ---------- The rim: what stops the investigator at the edge of the map ----------
  // North and west, the land rises into wooded hills behind a stone retaining wall, and the roads that reach
  // the wall end at barriers. East, a grass levee with a river beyond it and the far bank's hills. South,
  // the sea, with a jetty and tetrapods where the beach meets the levee. Hills, river and sea run on past
  // the far plane, so no view, however high, reaches the end of the world.
  {
    const WN = -230.7, WW = -340.7, FOOT = 336.8, BANK2 = 430;
    const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const rise = d => 26 * (1 - Math.exp(-d / 45)) + 30 * ss(90, 320, d);
    const bumps = (x, z) => 4 * Math.sin(x * .021 + 1.3) * Math.sin(z * .017 + .4) + 2.5 * Math.sin(x * .047 + z * .031) + 1.2 * Math.sin(x * .13 - z * .09);
    const toSea = (z, h) => z > 12 ? -1.2 + (h + 1.2) * ss(34, 14, z) : h;
    // The levee's cross-section: inner foot, crest path, outer slope down into the river.
    const levee = x => x < FOOT ? 0 : x < 340.4 ? 2.5 * (x - FOOT) / 3.6 : x < 343.4 ? 2.5 : x < 348.8 ? 2.5 - 3.75 * (x - 343.4) / 5.4 : -1.25;
    function hill(x, z) {
      const dN = WN - z, dW = WW - x, d = dN > 0 && dW > 0 ? Math.hypot(dN, dW) : Math.max(dN, dW);
      let h = 1.6 + rise(d) + bumps(x, z) * ss(0, 30, d);
      if (x > 318) h += (levee(x) - h) * ss(318, 336.8, x);
      return toSea(z, h);
    }
    const farBank = (x, z) => { const d = x - BANK2; return toSea(z, -1.2 + 1.4 * ss(0, 6, d) + rise(Math.max(0, d - 6)) + bumps(x, z) * ss(6, 40, d)); };
    const axis = runs => { const s = new Set(); for (const [a, b, step] of runs) for (let v = a; v < b - 1e-6; v += step) s.add(+v.toFixed(3)); s.add(runs[runs.length - 1][1]); return [...s].sort((p, q) => p - q); };
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
    // Grass at the foot of the slope, woods above it, bare rock where it is steep.
    const tone = (x, z, d) => { const n = .5 + .5 * Math.sin(x * .07 + z * .05) * Math.sin(x * .031 - z * .043), g = hex('#71804d'), w = hex(n > .5 ? '#486441' : '#4f6b47');
      const k = ss(4, 16, d); return g.map((c, i) => c + (w[i] - c) * k); };
    function terrain(xs, zs, h, dist, skip) {
      const v = [], idx = [], col = [], nx = xs.length;
      for (const z of zs) for (const x of xs) { v.push(x, h(x, z), z); col.push(...tone(x, z, dist(x, z))); }
      for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) {
        if (skip((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) continue;
        const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1; idx.push(a, c, b, b, c, e);
      }
      mesh(v, idx, '#4f6b47', look('grass', {colors: col, smooth: true}));
    }
    terrain(axis([[-1000, -480, 32], [-480, -360, 8], [-360, WW, 5], [WW, 352, 8]]), axis([[-1000, -480, 32], [-480, -260, 8], [-260, WN, 5], [WN, 34, 4]]),
      hill, (x, z) => Math.max(WN - z, WW - x), (x, z) => x > WW && z > WN);
    terrain(axis([[BANK2, 436, 1.5], [436, 520, 7], [520, 1000, 32]]), axis([[-1000, -480, 32], [-480, 34, 8]]), farBank, x => x - BANK2, () => false);
    // The river, joining the sea at the beach.
    slab(348.5, BANK2 + .5, -1.05, -1.0, -1000, 30.5, '#4f7d84', look('water'));
    // Retaining walls with a coping, north and west.
    slab(WW, FOOT, 0, 1.7, WN, WN + .5, '#8f8c84', look('stone')); slab(WW, FOOT, 1.7, 1.8, WN - .05, WN + .58, '#a9a69d', look('stone'));
    slab(WW, WW + .5, 0, 1.7, WN, 30.3, '#8f8c84', look('stone')); slab(WW - .05, WW + .58, 1.7, 1.8, WN, 30.3, '#a9a69d', look('stone'));
    for (let x = WW + 6; x < FOOT; x += 6) slab(x - .07, x + .07, .35, .5, WN + .49, WN + .51, '#3f3d39', look('stone'));
    // Barriers where the north-south roads meet the wall.
    for (const [a, b] of [[-114, -109.4], [-21.5, -15.5], [11, 16.5], [31, 37], [87, 91.5], [-246, -242], [196, 200], [276, 280]]) {
      for (const x of [a + .2, b - .2]) rod([x, 0, -229.95], [x, 1.05, -229.95], .05, .05, '#d8d6cf', 'metal', 6);
      for (const y of [.45, .85]) for (let x = a + .2, k = 0; x < b - .2; x += .6, k++) slab(x, Math.min(x + .6, b - .2), y, y + .2, -229.98, -229.92, k % 2 ? '#c8312a' : '#f1efe8', look('metal'));
    }
    // The levee: grass slopes and a concrete path on the crest, from the hills to the beach; a jetty and
    // tetrapods carry it into the sea.
    {
      const xs = [FOOT, 340.4, 343.4, 348.8], ys = xs.map(levee), z0 = WN, z1 = 26, v = [], idx = [];
      for (const z of [z0, z1]) for (let i = 0; i < 4; i++) v.push(xs[i], ys[i], z);
      const face = (a, b, col, mat) => mesh([v[a * 3], v[a * 3 + 1], v[a * 3 + 2], v[b * 3], v[b * 3 + 1], v[b * 3 + 2], v[(b + 4) * 3], v[(b + 4) * 3 + 1], v[(b + 4) * 3 + 2], v[(a + 4) * 3], v[(a + 4) * 3 + 1], v[(a + 4) * 3 + 2]], [0, 3, 1, 1, 3, 2], col, look(mat));
      face(0, 1, '#77884f', 'grass'); face(1, 2, '#b4b0a6', 'stone'); face(2, 3, '#6f8049', 'grass');
      mesh([FOOT, 0, z1, 340.4, 2.5, z1, 343.4, 2.5, z1, 348.8, -1.25, z1, FOOT, -1.25, z1], [0, 1, 4, 1, 2, 4, 2, 3, 4], '#a9a69d', look('stone'));
      for (const s of [340.55, 343.25]) for (let z = z0 + 2; z < z1; z += 2.5) rod([s, 2.5, z], [s, 3.4, z], .03, .03, '#c9c6bc', 'metal', 6);
      for (const s of [340.55, 343.25]) slab(s - .025, s + .025, 3.3, 3.36, z0 + 2, z1 - .5, '#c9c6bc', look('metal'));
      slab(337.6, 342, -1.4, 1.1, z1, 66, '#a9a69c', look('stone'));
      model('rim:tetrapod', () => { for (const [dx, dy, dz] of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]]) rod([0, .5, 0], [dx * .9, .5 + dy * .9, dz * .9], .38, .2, '#b9b6ad', 'stone', 7); }, {far: 600});
      for (let z = 28; z < 67; z += 1.7) for (const x of [342.9, 344.6]) api.instance?.('rim:tetrapod', x + (rnd() - .5) * .4, Math.max(-1.1, -(z - 26) / 20) - .3 + rnd() * .3, z, rnd() * TAU);
      for (let x = 338; x < 345; x += 1.7) api.instance?.('rim:tetrapod', x, -.9 + rnd() * .3, 67.6 + rnd() * .4, rnd() * TAU);
      api.nogo?.(FOOT, 360, -240, 72);
      // The sea: walkers stop at the beach's waterline and at the harbor's quay, never on open water.
      api.nogo?.(-142, 3.5, 30.3, 72); api.nogo?.(8.5, FOOT, 46.4, 72); api.nogo?.(3.5, 8.5, 54.6, 72);
    }
    // Woods on the slopes: trees along the foot, clumps of canopy higher up.
    const at = (x, z) => [x, hill(x, z) - .15, z];
    const plant = (kind, x, z) => { const v = Math.floor(rnd() * 4), name = 'tree:' + kind + ':' + (kind === 'bamboo' ? 0 : v); model(name, () => TREE[kind](v), {far: 600}); api.instance?.(name, ...at(x, z), rnd() * TAU); };
    for (let x = WW + 3; x < 316; x += 7 + rnd() * 5) { plant(rnd() < .25 ? 'bamboo' : 'broad', x, WN - 3 - rnd() * 6); if (rnd() < .7) plant('broad', x + 3, WN - 12 - rnd() * 14); }
    for (let z = WN - 4; z < 8; z += 7 + rnd() * 5) { plant(rnd() < .25 ? 'bamboo' : 'broad', WW - 3 - rnd() * 6, z); if (rnd() < .7) plant('broad', WW - 12 - rnd() * 14, z + 3); }
    for (let k = 0; k < 3; k++) model('rim:clump:' + k, lite => { const n = 3 + k; for (let j = 0; j < n; j++) ellipsoid((j - n / 2) * 2.6 + rnd(), 4 + rnd() * 2, (rnd() - .5) * 4, 3.2 + rnd(), 3 + rnd() * 1.5, 3.2 + rnd(), pick(['#45603f', '#4c6844', '#3f5a3a']), look('leaf', {segments: lite ? 6 : 9})); }, {far: 900});
    for (let k = 0; k < 260; k++) {
      const north = rnd() < .62, d = 30 + rnd() * 170, s = rnd();
      const x = north ? WW - 40 + s * (318 - WW + 40) : WW - d, z = north ? WN - d : WN - 40 + s * (WN + 40 - 8);
      api.instance?.('rim:clump:' + Math.floor(rnd() * 3), x, hill(x, z) - 1.2, z, rnd() * TAU);
    }
    for (let k = 0; k < 70; k++) { const x = BANK2 + 12 + rnd() * 160, z = -700 + rnd() * 700; api.instance?.('rim:clump:' + Math.floor(rnd() * 3), x, farBank(x, z) - 1.2, z, rnd() * TAU); }
  }
};
