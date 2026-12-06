// Detailed furniture, vehicles and small objects for the village.
// Every model is built from smooth indexed parts (rounded boxes, tubes swept along curves,
// lathe-turned solids, tori) in its own frame (x right, y up, z forward), then placed and
// drawn through the world's mesh call.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  const mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const rot = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

  // ---------- Parts: each returns {P, N, I}, positions and normals in the part's frame ----------

  // A box with every edge and corner rounded to radius r (a box swept by a sphere).
  function rbox(w, h, d, r, k = 3) {
    const half = [w / 2, h / 2, d / 2];
    r = Math.min(r, ...half) * .999;
    const inner = half.map(v => v - r);
    const samples = c => {
      const a = [];
      for (let j = k; j >= 0; j--) a.push(-c - r * Math.tan(j / k * Math.PI / 4));
      for (let j = 0; j <= k; j++) a.push(c + r * Math.tan(j / k * Math.PI / 4));
      return a;
    };
    const P = [], N = [], I = [];
    for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) {
      const u = (axis + 1) % 3, v = (axis + 2) % 3, su = samples(inner[u]), sv = samples(inner[v]), base = P.length;
      for (const a of su) for (const b of sv) {
        const p = [0, 0, 0]; p[axis] = s * half[axis]; p[u] = a; p[v] = b;
        const q = p.map((x, i) => Math.max(-inner[i], Math.min(inner[i], x)));
        let dir = sub(p, q);
        if (Math.hypot(...dir) < 1e-9) { dir = [0, 0, 0]; dir[axis] = s; }
        dir = unit(dir);
        P.push(add(q, mul(dir, r))); N.push(dir);
      }
      const nv = sv.length;
      for (let i = 0; i < su.length - 1; i++) for (let j = 0; j < nv - 1; j++) {
        const a = base + i * nv + j, b = a + nv;
        I.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    return orient({P, N, I});
  }

  // A tube swept along a polyline; r is a number, an array per point, or a function of 0..1.
  function tube(pts, r, sides = 8, caps = true) {
    const n = pts.length, P = [], N = [], I = [];
    const T = pts.map((p, i) => unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])));
    let nrm = unit(Math.abs(T[0][1]) < .9 ? cross(T[0], [0, 1, 0]) : cross(T[0], [1, 0, 0]));
    const radius = i => typeof r === 'function' ? r(i / (n - 1)) : Array.isArray(r) ? r[i] : r;
    for (let i = 0; i < n; i++) {
      if (i) nrm = unit(sub(nrm, mul(T[i], dot(nrm, T[i]))));
      const b = cross(T[i], nrm), ri = radius(i);
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, d = add(mul(nrm, Math.cos(a)), mul(b, Math.sin(a)));
        P.push(add(pts[i], mul(d, ri))); N.push(d);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + (j + 1) % sides;
      I.push(a, b, b + sides, a, b + sides, a + sides);
    }
    if (caps) for (const [i, t] of [[0, mul(T[0], -1)], [n - 1, T[n - 1]]]) {
      const c = P.length; P.push(pts[i]); N.push(t);
      for (let j = 0; j < sides; j++) { P.push(P[i * sides + j]); N.push(t); }
      for (let j = 0; j < sides; j++) I.push(c, c + 1 + j, c + 1 + (j + 1) % sides);
    }
    return orient({P, N, I});
  }

  // A solid of revolution about y from a profile of [radius, height] points, written bottom to top
  // along the outside. Repeat a point to make a crease there.
  function lathe(prof, seg = 24) {
    const n = prof.length, P = [], N = [], I = [];
    const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
    for (let i = 0; i < n; i++) {
      const p = prof[i], prev = prof[i - 1], next = prof[i + 1];
      let t;
      if (next && prev && !same(next, p) && !same(prev, p)) t = [next[0] - prev[0], next[1] - prev[1]];
      else if (next && !same(next, p)) t = [next[0] - p[0], next[1] - p[1]];
      else t = [p[0] - prev[0], p[1] - prev[1]];
      const l = Math.hypot(t[0], t[1]) || 1, nr = t[1] / l, ny = -t[0] / l;
      for (let j = 0; j < seg; j++) {
        const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a);
        P.push([p[0] * c, p[1], p[0] * s]); N.push([nr * c, ny, nr * s]);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = i * seg + (j + 1) % seg;
      I.push(a, b, b + seg, a, b + seg, a + seg);
    }
    return orient({P, N, I});
  }

  // A ring in the x-y plane (axle along z). sx and sy stretch the cross-section radially and
  // along the axle; a0..a1 draws only an arc.
  function torus(R, r, seg = 32, sides = 8, o = {}) {
    const sx = o.sx || 1, sy = o.sy || 1, a0 = o.a0 || 0, a1 = o.a1 ?? TAU, full = a1 - a0 >= TAU - 1e-6;
    const P = [], N = [], I = [], rings = full ? seg : seg + 1;
    for (let i = 0; i < rings; i++) {
      const u = a0 + (a1 - a0) * i / seg, cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j < sides; j++) {
        const v = j / sides * TAU, cv = Math.cos(v), sv = Math.sin(v), rr = R + r * sx * cv;
        P.push([rr * cu, rr * su, r * sy * sv]);
        N.push(unit([cv / sx * cu, cv / sx * su, sv / sy]));
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) {
      const i2 = full ? (i + 1) % seg : i + 1, a = i * sides + j, b = i * sides + (j + 1) % sides;
      I.push(a, b, i2 * sides + (j + 1) % sides, a, i2 * sides + (j + 1) % sides, i2 * sides + j);
    }
    return orient({P, N, I});
  }

  // An ellipsoid; shape(p) may move each point, after which normals are recomputed.
  function blob(rx_, ry_, rz_, seg = 20, rings = 12, shape = null) {
    const P = [], N = [], I = [];
    for (let i = 0; i <= rings; i++) {
      const b = i / rings * Math.PI - Math.PI / 2, cb = Math.cos(b), sb = Math.sin(b);
      for (let j = 0; j < seg; j++) {
        const a = j / seg * TAU, n = [cb * Math.cos(a), sb, cb * Math.sin(a)];
        P.push([rx_ * n[0], ry_ * n[1], rz_ * n[2]]); N.push(unit([n[0] / rx_, n[1] / ry_, n[2] / rz_]));
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = i * seg + (j + 1) % seg;
      I.push(a, b, b + seg, a, b + seg, a + seg);
    }
    const g = orient({P, N, I});
    if (!shape) return g;
    g.P = g.P.map(shape);
    return smooth(g);
  }

  // Normals averaged from the faces around each vertex (after a shape was deformed).
  function smooth(g) {
    const N = g.P.map(() => [0, 0, 0]);
    for (let t = 0; t < g.I.length; t += 3) {
      const [a, b, c] = [g.I[t], g.I[t + 1], g.I[t + 2]], f = cross(sub(g.P[b], g.P[a]), sub(g.P[c], g.P[a]));
      for (const k of [a, b, c]) N[k] = add(N[k], f);
    }
    // Vertices that share a position (seams) share a normal.
    const key = p => p.map(x => Math.round(x * 1e5)).join(','), sum = new Map();
    g.P.forEach((p, i) => { const k = key(p); sum.set(k, add(sum.get(k) || [0, 0, 0], N[i])); });
    g.N = g.P.map(p => unit(sum.get(key(p))));
    return g;
  }

  // Wind every triangle so that it faces the way its vertex normals point.
  function orient(g) {
    for (let t = 0; t < g.I.length; t += 3) {
      const [a, b, c] = [g.I[t], g.I[t + 1], g.I[t + 2]], f = cross(sub(g.P[b], g.P[a]), sub(g.P[c], g.P[a]));
      if (dot(f, add(add(g.N[a], g.N[b]), g.N[c])) < 0) { g.I[t + 1] = c; g.I[t + 2] = b; }
    }
    return g;
  }

  // Bend a part around a vertical axis at z = R in front of it (a chair's curved back rail).
  function bendY(g, R) {
    g.P = g.P.map(([x, y, z]) => { const a = x / R; return [(R - z) * Math.sin(a), y, R - (R - z) * Math.cos(a)]; });
    g.N = g.N.map(([nx, ny, nz], i) => {
      const a = g.P[i] && Math.atan2(g.P[i][0], R - g.P[i][2]);
      return [nx * Math.cos(a) - nz * Math.sin(a), ny, nx * Math.sin(a) + nz * Math.cos(a)];
    });
    return g;
  }

  // A smooth curve through control points (Catmull-Rom), n samples per span.
  function curve(ctrl, n = 8) {
    const out = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(ctrl[ctrl.length - 1]);
    return out;
  }


  // ---------- Drawing ----------

  // The color a copy chooses: parts drawn in TINT take each placed copy's own color.
  const TINT = 'tint';
  const hexCache = new Map();
  const hex = c => { if (!hexCache.has(c)) { let h = String(c).replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); hexCache.set(c, [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]); } return hexCache.get(c); };

  // A skin stretched through cross-sections along z: rings[i] is a closed loop of points at one
  // station. Returns the surface with smooth normals; color(p) may paint each vertex.
  function loft(rings, color = null) {
    const n = rings.length, m = rings[0].length, P = [], I = [];
    for (const r of rings) for (const p of r) P.push(p);
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) {
      const a = i * m + j, b = i * m + (j + 1) % m;
      I.push(a, b, b + m, a, b + m, a + m);
    }
    // Close both ends with a fan around the ring's center.
    for (const [i, flip] of [[0, true], [n - 1, false]]) {
      const c = P.length, ctr = rings[i].reduce((s, p) => add(s, p), [0, 0, 0]).map(v => v / m);
      P.push(ctr);
      for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; flip ? I.push(c, b, a) : I.push(c, a, b); }
    }
    const g = smooth({P, N: [], I});
    if (color) g.C = g.P.map(color);
    return orientOut(g);
  }
  // Wind each triangle so its face points away from the part's center (closed convex-ish skins).
  function orientOut(g) {
    const ctr = g.P.reduce((s, p) => add(s, p), [0, 0, 0]).map(v => v / g.P.length);
    for (let t = 0; t < g.I.length; t += 3) {
      const [a, b, c] = [g.I[t], g.I[t + 1], g.I[t + 2]], f = cross(sub(g.P[b], g.P[a]), sub(g.P[c], g.P[a]));
      if (dot(f, sub(g.P[a], ctr)) < 0) { g.I[t + 1] = c; g.I[t + 2] = b; }
    }
    return smooth(g);
  }
  // A rounded-rectangle loop (superellipse) of m points, starting at the bottom and going toward +x.
  function superRing(cx, cy, a, b, z, m, p = 4, taper = null) {
    const out = [];
    for (let j = 0; j < m; j++) {
      const t = j / m * TAU - Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
      const y = cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / p), w = taper ? taper((y - (cy - b)) / (2 * b)) : 1;
      out.push([cx + a * w * Math.sign(c) * Math.pow(Math.abs(c), 2 / p), y, z]);
    }
    return out;
  }

  // A kit draws parts for one model. As a stored model (proto) it draws at the origin and marks
  // tinted parts; drawn directly it places them at (x, y, z), turned by heading ry and tipped by m.
  function kit(api, at) {
    const frame = mm(ry(at.ry || 0), at.m || ID), origin = [at.x || 0, at.y || 0, at.z || 0];
    function put(g, color, material, o = {}) {
      const m = mm(frame, o.m || ID), local = o.at || [0, 0, 0], v = [], n = [];
      for (let i = 0; i < g.P.length; i++) {
        const p = add(origin, rot(frame, add(local, rot(o.m || ID, g.P[i])))), q = rot(m, g.N[i]);
        v.push(p[0], p[1], p[2]); n.push(q[0], q[1], q[2]);
      }
      if (g.C) {
        const cols = [], flags = [];
        for (const c of g.C) { const t = c === TINT, f = hex(t ? (at.proto ? '#ffffff' : at.color) : c); cols.push(f[0], f[1], f[2]); flags.push(t && at.proto ? 1 : 0); }
        api.mesh(v, g.I, '#ffffff', {material, normals: n, roof: at.roof, colors: cols, bones: flags});
        return;
      }
      const tinted = color === TINT;
      api.mesh(v, g.I, tinted ? (at.proto ? '#ffffff' : at.color) : color, {material, normals: n, roof: at.roof, bone: tinted && at.proto ? 1 : 0});
    }
    return {put};
  }

  // Segment counts shrink for the light version drawn farther away.
  const lod = lite => n => Math.max(3, Math.round(lite ? n * .45 : n));

  // ---------- Models: build(K, lite, o) draws at the origin, front toward +z ----------

  const TIRE = '#1c1c1b', CHROME = '#c9ccce', DARK = '#2a2b2c';
  const models = {};

  // A step-through city bicycle with a wire basket, chain guard, rear rack, fenders and a
  // sprung saddle, leaning a little on its kickstand.
  models.bicycle = {color: '#2f5f8a', foot: [.55, 1.75, 1.0], block: true, build(K, lite) {
    const s_ = lod(lite), col = TINT;
    const R = .315, A = [0, R + .015, -.52], F = [0, R + .015, .53], BB = [0, .29, -.04], wheelM = ry(Math.PI / 2);
    for (const W of [A, F]) {
      K.put(torus(R, .021, s_(48), lite ? 5 : 9, {sx: .9, sy: 1.15}), TIRE, 'fabric', {at: W, m: wheelM});
      K.put(torus(R - .026, .008, s_(48), lite ? 4 : 6, {sx: 1.4}), CHROME, 'metal', {at: W, m: wheelM});
      K.put(lathe([[0, -.055], [.011, -.055], [.011, -.04], [.03, -.036], [.03, -.031], [.016, -.026], [.018, 0], [.016, .026], [.03, .031], [.03, .036], [.011, .04], [.011, .055], [0, .055]], s_(14)), CHROME, 'metal', {at: W, m: rz(Math.PI / 2)});
      const spokes = lite ? 12 : 32;
      for (let i = 0; i < spokes; i++) {
        const side = i % 2 ? 1 : -1, a = i / spokes * TAU, h = a + side * .35;
        const hub = add(W, [side * .033, .03 * Math.cos(h), .03 * Math.sin(h)]), rim = add(W, [0, (R - .03) * Math.cos(a), (R - .03) * Math.sin(a)]);
        K.put(tube([hub, rim], lite ? .003 : .0017, 3, false), CHROME, 'metal');
      }
    }
    K.put(torus(R + .035, .03, s_(36), lite ? 4 : 6, {sx: .18, sy: 1.5, a0: .4, a1: 3.55}), col, 'metal', {at: A, m: wheelM});
    K.put(torus(R + .035, .03, s_(36), lite ? 4 : 6, {sx: .18, sy: 1.5, a0: -.45, a1: 2.45}), col, 'metal', {at: F, m: wheelM});
    K.put(rbox(.05, .028, .012, .004, lite ? 1 : 3), '#c0201b', 'lamp', {at: add(A, [0, .1, -.34]), m: rx(-.3)});
    const H0 = [0, .62, .37], H1 = [0, .8, .33], steer = unit(sub(H0, H1));
    K.put(tube(curve([[0, .66, .35], [0, .52, .24], [0, .36, .07], BB], lite ? 3 : 6), .021, s_(10)), col, 'metal');
    K.put(tube(curve([[0, .74, .34], [0, .62, .25], [0, .48, .12], [0, .33, .0]], lite ? 3 : 6), .014, s_(8)), col, 'metal');
    const ST = [0, .8, -.23];
    K.put(tube([BB, ST], .017, s_(10)), col, 'metal');
    for (const s of [-1, 1]) {
      K.put(tube([add(BB, [s * .02, 0, -.02]), add(A, [s * .062, 0, .02])], .01, s_(7)), col, 'metal');
      K.put(tube([[s * .018, .73, -.21], add(A, [s * .062, .01, .015])], .009, s_(7)), col, 'metal');
    }
    K.put(tube([add(H0, mul(steer, .03)), add(H1, mul(steer, -.03))], .02, s_(12)), col, 'metal');
    const crown = add(H0, mul(steer, .06));
    K.put(rbox(.12, .025, .04, .01, lite ? 1 : 3), col, 'metal', {at: crown});
    for (const s of [-1, 1]) K.put(tube(curve([add(crown, [s * .045, 0, 0]), add(crown, [s * .048, -.12, .03]), add(F, [s * .052, .1, -.005]), add(F, [s * .052, 0, 0])], lite ? 3 : 6), .01, s_(7)), col, 'metal');
    const stemTop = [0, 1.0, .3];
    K.put(tube([add(H1, mul(steer, -.02)), stemTop], .012, s_(8)), CHROME, 'metal');
    K.put(tube(curve([[-.3, .99, .15], [-.23, 1.0, .25], [-.1, 1.01, .3], [0, 1.01, .305], [.1, 1.01, .3], [.23, 1.0, .25], [.3, .99, .15]], lite ? 2 : 6), .011, s_(8)), CHROME, 'metal');
    for (const s of [-1, 1]) {
      K.put(tube(curve([[s * .305, .99, .14], [s * .285, .995, .18], [s * .255, 1.0, .225]], lite ? 2 : 4), .017, s_(10)), '#3b2a20', 'fabric');
      if (!lite) K.put(tube(curve([[s * .2, 1.005, .27], [s * .24, .99, .31], [s * .28, .975, .32]], 3), .005, 5), DARK, 'metal');
    }
    if (!lite) K.put(lathe([[.026, 0], [.026, .004], [.022, .016], [.012, .024], [0, .027]], 14), CHROME, 'metal', {at: [.12, 1.02, .3]});
    // The wire basket, its stays and the lamp under it.
    const bw = .34, bd = .25, bh = .22, by = .86, bz = .52, wire = '#d4d6d6';
    const ring = (y, inset = 0) => {
      const pts = [], hw = bw / 2 - inset, hd = bd / 2 - inset, c = .03;
      for (const [cx, cz, a0] of [[hw - c, hd - c, 0], [-hw + c, hd - c, Math.PI / 2], [-hw + c, -hd + c, Math.PI], [hw - c, -hd + c, 3 * Math.PI / 2]])
        for (let k = 0; k <= 3; k++) { const a = a0 + k / 3 * Math.PI / 2; pts.push([cx + c * Math.cos(a), y, bz + cz + c * Math.sin(a)]); }
      pts.push(pts[0]);
      return pts;
    };
    for (const y of lite ? [by, by + bh] : [by, by + bh * .5, by + bh]) K.put(tube(ring(y, y === by ? .01 : 0), y === by + bh || lite ? .004 : .0025, 4, false), wire, 'metal');
    const pitch = lite ? .09 : .034;
    for (let t = -bw / 2 + .02; t < bw / 2 - .01; t += pitch) for (const s of [-1, 1]) K.put(tube([[t, by, bz + s * (bd / 2 - .01)], [t, by + bh, bz + s * bd / 2]], lite ? .003 : .002, 3, false), wire, 'metal');
    for (let t = -bd / 2 + .02; t < bd / 2 - .01; t += pitch) for (const s of [-1, 1]) K.put(tube([[s * (bw / 2 - .01), by, bz + t], [s * bw / 2, by + bh, bz + t]], lite ? .003 : .002, 3, false), wire, 'metal');
    if (!lite) for (let t = -bw / 2 + .04; t < bw / 2; t += .05) K.put(tube([[t, by, bz - bd / 2 + .01], [t, by, bz + bd / 2 - .01]], .002, 3, false), wire, 'metal');
    for (const s of [-1, 1]) K.put(tube([[s * .07, by, bz - .02], add(F, [s * .056, .01, 0])], .004, 4), wire, 'metal');
    K.put(tube([[0, by + .02, bz - bd / 2], [0, .96, .34]], .006, 5), wire, 'metal');
    K.put(lathe([[0, 0], [.018, 0], [.022, .008], [.023, .04], [.023, .04], [.019, .044], [0, .044]], s_(14)), CHROME, 'metal', {at: [0, .8, .57], m: rx(Math.PI / 2)});
    K.put(lathe([[0, 0], [.02, 0], [.02, .003], [0, .005]], s_(14)), '#fff6d8', 'lamp', {at: [0, .8, .614], m: rx(Math.PI / 2)});
    // Rear rack over the back wheel.
    for (const s of [-1, 1]) {
      K.put(tube([[s * .075, .72, -.25], [s * .075, .72, -.74]], .006, s_(6)), DARK, 'metal');
      K.put(tube([[s * .075, .72, -.7], add(A, [s * .07, .01, -.02])], .005, s_(5)), DARK, 'metal');
      K.put(tube([[s * .075, .72, -.26], [s * .02, .7, -.2]], .005, s_(5)), DARK, 'metal');
    }
    for (let t = -.3; t > -.75; t -= lite ? .2 : .09) K.put(tube([[-.075, .72, t], [.075, .72, t]], .004, s_(5)), DARK, 'metal');
    // Saddle on its post, with two coil springs under the back.
    K.put(tube([ST, [0, .89, -.25]], .012, s_(8)), CHROME, 'metal');
    K.put(blob(.11, .035, .14, s_(24), lite ? 6 : 10, ([px, py, pz]) => {
      const t = (pz + .14) / .28, w = .35 + .65 * Math.pow(1 - t, .6);
      return [px * w, py + (py < 0 ? .015 : 0) - .02 * t * t, pz];
    }), '#4a2c1e', 'fabric', {at: [0, .94, -.27]});
    if (!lite) for (const s of [-1, 1]) {
      const helix = [];
      for (let k = 0; k <= 48; k++) { const a = k / 48 * 7 * TAU; helix.push([s * .055 + .012 * Math.cos(a), .87 + k / 48 * .05, -.34 + .012 * Math.sin(a)]); }
      K.put(tube(helix, .0022, 4, false), DARK, 'metal');
    }
    // Drivetrain: chainring and spider, rear sprocket, chain, guard, cranks and pedals.
    const right = .07, ringR = .095, cogR = .036;
    K.put(torus(ringR, .006, s_(40), 5, {sy: .5}), '#9a9c9c', 'metal', {at: add(BB, [right, 0, 0]), m: wheelM});
    if (!lite) {
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; K.put(tube([add(BB, [right, 0, 0]), add(BB, [right, (ringR - .006) * Math.cos(a), (ringR - .006) * Math.sin(a)])], .006, 4), '#8d8f8f', 'metal'); }
      K.put(torus(cogR, .005, 24, 5, {sy: .5}), '#7c7e7e', 'metal', {at: add(A, [right - .004, 0, 0]), m: wheelM});
      const chain = [];
      for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + k / 16 * Math.PI; chain.push(add(BB, [right, (ringR + .004) * Math.sin(a), (ringR + .004) * Math.cos(a)])); }
      for (let k = 0; k <= 16; k++) { const a = Math.PI / 2 + k / 16 * Math.PI; chain.push(add(A, [right - .004, (cogR + .004) * Math.sin(a), (cogR + .004) * Math.cos(a)])); }
      chain.push(chain[0]);
      K.put(tube(chain, .0035, 4, false), '#3b3a38', 'metal');
    }
    const guardLen = Math.hypot(A[2] - BB[2], A[1] - BB[1]) + .14, slope = Math.atan2(A[1] - BB[1], BB[2] - A[2]);
    K.put(rbox(.006, .07, guardLen, .003, lite ? 1 : 3), col, 'metal', {at: mix(add(BB, [right + .016, ringR - .01, 0]), add(A, [right + .016, cogR + .02, 0]), .5), m: rx(slope)});
    for (const s of [-1, 1]) {
      const end = add(BB, [s * .1, -s * .165 * Math.cos(.7), s * .165 * Math.sin(.7)]);
      K.put(tube([add(BB, [s * .085, 0, 0]), add(end, [s * -.012, 0, 0])], .009, s_(6)), CHROME, 'metal');
      K.put(rbox(.09, .022, .06, .008, lite ? 1 : 3), '#232323', 'fabric', {at: add(end, [s * .05, 0, 0])});
    }
    K.put(lathe([[.02, -.075], [.024, -.07], [.024, .07], [.02, .075]], s_(12)), CHROME, 'metal', {at: BB, m: rz(Math.PI / 2)});
    K.put(tube([add(A, [-.06, -.02, .12]), [-.16, .0, -.36]], .008, s_(6)), CHROME, 'metal');
  }};

  // A step-through 125 cc scooter: cast five-spoke wheels, telescopic fork, leg shield with a
  // headlamp, floorboard, long seat over the engine cover, muffler, grab rail, mirrors, signals.
  models.scooter = {color: '#8f1f24', foot: [.62, 1.8, .9], block: true, build(K, lite) {
    const s_ = lod(lite), col = TINT, R = .2, Fw = [0, .245, .62], Rw = [0, .245, -.58], wheelM = ry(Math.PI / 2);
    for (const W of [Fw, Rw]) {
      K.put(torus(R, .048, s_(40), lite ? 6 : 12, {sx: .8, sy: 1.05}), TIRE, 'fabric', {at: W, m: wheelM});
      K.put(lathe([[0, -.05], [.03, -.05], [.03, -.04], [.15, -.035], [.155, -.04], [.162, -.04], [.162, .04], [.155, .04], [.15, .035], [.03, .04], [.03, .05], [0, .05]], s_(28)), '#9ea2a4', 'metal', {at: W, m: rz(Math.PI / 2)});
      if (!lite) for (let k = 0; k < 5; k++) K.put(rbox(.028, .11, .03, .01), '#2d2e30', 'metal', {at: add(W, [.051, .09 * Math.cos(k / 5 * TAU), .09 * Math.sin(k / 5 * TAU)]), m: rx(k / 5 * TAU)});
    }
    if (!lite) K.put(torus(.11, .008, 32, 4, {sx: 2.5, sy: .4}), '#b9bcbd', 'metal', {at: add(Fw, [-.06, 0, 0]), m: wheelM});
    // Front: fork legs, fender, the leg shield and apron with the headlamp and signals.
    for (const s of [-1, 1]) K.put(tube([add(Fw, [s * .075, 0, 0]), [s * .075, .62, .5]], [.022, .026], s_(10)), '#3b3d3f', 'metal');
    K.put(torus(R + .06, .045, s_(24), lite ? 4 : 8, {sx: .25, sy: 1.4, a0: .2, a1: 2.3}), col, 'metal', {at: Fw, m: wheelM});
    K.put(blob(.31, .4, .12, s_(28), lite ? 8 : 16, ([x, y, z]) => [x * (1 - .25 * Math.max(0, y) / .4), y, z + .08 * (y / .4) * (y / .4) - .06 * (x / .31) * (x / .31)]), col, 'metal', {at: [0, .78, .46], m: rx(-.22)});
    K.put(blob(.27, .33, .05, s_(24), lite ? 6 : 12), '#2b2c2e', 'fabric', {at: [0, .72, .36], m: rx(-.22)});
    K.put(blob(.11, .055, .04, s_(16), 8), '#f2f0e6', 'lamp', {at: [0, .98, .57], m: rx(-.2)});
    for (const s of [-1, 1]) K.put(blob(.035, .02, .02, s_(10), 6), '#e8a33a', 'lamp', {at: [s * .2, .93, .54]});
    // Handlebar cover, grips, levers, speedometer and two mirrors on stalks.
    K.put(blob(.33, .07, .13, s_(28), lite ? 6 : 12, ([x, y, z]) => [x, y + .03 * Math.abs(x) / .33, z]), col, 'metal', {at: [0, 1.1, .4]});
    K.put(blob(.075, .012, .05, s_(14), 6), '#16181b', 'metal', {at: [0, 1.165, .37], m: rx(-.45)});
    for (const s of [-1, 1]) {
      K.put(tube([[s * .3, 1.11, .38], [s * .42, 1.1, .36]], .019, s_(10)), '#262626', 'fabric');
      if (!lite) K.put(tube(curve([[s * .28, 1.13, .43], [s * .36, 1.14, .47], [s * .42, 1.12, .46]], 3), .006, 5), '#bfc2c4', 'metal');
      K.put(tube(curve([[s * .22, 1.14, .38], [s * .25, 1.24, .37], [s * .3, 1.31, .35]], 3), .006, s_(6)), DARK, 'metal');
      K.put(blob(.055, .038, .012, s_(16), 6), '#2c2d2f', 'metal', {at: [s * .33, 1.34, .345], m: rz(s * .25)});
      K.put(blob(.048, .031, .004, s_(12), 4), '#9fb0b8', 'glass', {at: [s * .33, 1.34, .358], m: rz(s * .25)});
    }
    // Floorboard, center body, the long seat and the tail with its lamp and plate.
    K.put(rbox(.36, .06, .5, .025, lite ? 1 : 3), '#26282a', 'fabric', {at: [0, .31, .12]});
    K.put(blob(.25, .28, .62, s_(28), lite ? 8 : 14, ([x, y, z]) => [x * (.75 + .25 * (z / .62 + 1) * .5), y < 0 ? y * .6 : y, z]), col, 'metal', {at: [0, .58, -.42]});
    K.put(blob(.19, .07, .48, s_(24), lite ? 6 : 12, ([x, y, z]) => [x * (z > .2 ? .7 : 1), y + .02 * (z / .48), z]), '#1e1e1f', 'fabric', {at: [0, .86, -.33]});
    K.put(blob(.13, .045, .03, s_(14), 6), '#c11d1d', 'lamp', {at: [0, .69, -1.02]});
    K.put(rbox(.2, .11, .012, .004, lite ? 1 : 2), '#f2f1ea', 'metal', {at: [0, .56, -1.04], m: rx(.2)});
    for (const s of [-1, 1]) K.put(blob(.03, .018, .02, s_(10), 6), '#e8a33a', 'lamp', {at: [s * .17, .72, -.99]});
    if (!lite) K.put(tube(curve([[-.17, .86, -.62], [-.18, .9, -.82], [0, .92, -.92], [.18, .9, -.82], [.17, .86, -.62]], 4), .012, 6), '#2b2c2e', 'metal');
    // Engine unit, swing arm and the muffler with its heat shield on the right.
    K.put(rbox(.16, .2, .52, .05, lite ? 1 : 3), '#55585a', 'metal', {at: [-.05, .3, -.38]});
    K.put(lathe([[0, 0], [.055, 0], [.065, .04], [.065, .3], [.05, .36], [0, .37]], s_(16)), '#3e4042', 'metal', {at: [.17, .34, -.33], m: mm(rx(Math.PI / 2 + .12), ID)});
    K.put(rbox(.02, .08, .26, .015, lite ? 1 : 3), '#b7babb', 'metal', {at: [.24, .36, -.42], m: rx(.12)});
    K.put(tube([[-.14, .25, -.05], [-.22, .02, -.18]], .012, s_(6)), DARK, 'metal');
  }};

  // A dining chair: turned front legs, back posts that rake back, stretchers, an apron, a seat
  // with eased edges and a curved two-rail back with spindles. Seat faces +z.
  models.chair = {color: '#7a5136', foot: [.44, .44, .46], build(K, lite) {
    const s_ = lod(lite), col = TINT, mat = 'grain';
    const leg = lathe(lite ? [[0, 0], [.016, 0], [.018, .43], [0, .43]] : [[0, 0], [.014, 0], [.014, 0], [.017, .008], [.015, .1], [.016, .14], [.021, .16], [.021, .175], [.014, .2], [.014, .23], [.016, .3], [.02, .33], [.02, .345], [.017, .36], [.018, .43], [.018, .43], [0, .43]], s_(14));
    for (const s of [-1, 1]) K.put(leg, col, mat, {at: [s * .19, 0, .17]});
    for (const s of [-1, 1]) K.put(tube(curve([[s * .19, 0, -.18], [s * .19, .44, -.19], [s * .19, .7, -.215], [s * .185, .93, -.25]], lite ? 2 : 6), i => .019 - .004 * i, s_(10)), col, mat);
    if (!lite) {
      for (const s of [-1, 1]) K.put(lathe([[.006, 0], [.009, .02], [.011, .17], [.009, .33], [.006, .35]], 8), col, mat, {at: [s * .19, .13, -.175], m: rx(Math.PI / 2)});
      K.put(lathe([[.006, 0], [.009, .02], [.011, .18], [.009, .36], [.006, .38]], 8), col, mat, {at: [-.19, .16, .17], m: rz(-Math.PI / 2)});
    }
    for (const s of [-1, 1]) K.put(rbox(.025, .065, .36, .008, lite ? 1 : 3), col, mat, {at: [s * .185, .4, 0]});
    K.put(rbox(.36, .065, .025, .008, lite ? 1 : 3), col, mat, {at: [0, .4, .175]});
    K.put(rbox(.46, .034, .44, .014, lite ? 1 : 3), col, mat, {at: [0, .45, 0]});
    K.put(bendY(rbox(.38, .085, .024, .009, lite ? 1 : 3), .9), col, mat, {at: [0, .89, -.245]});
    K.put(bendY(rbox(.38, .05, .02, .007, lite ? 1 : 3), .9), col, mat, {at: [0, .62, -.213]});
    for (const t of lite ? [0] : [-.1, 0, .1]) K.put(lathe([[.008, 0], [.01, .02], [.013, .11], [.01, .2], [.008, .22]], s_(8)), col, mat, {at: [t, .645, -.218 - Math.abs(t) * .03]});
  }};

  // The plastic stool of every noodle stand: a round seat with a rolled edge, four splayed legs
  // with stiffening ribs and a ring between them.
  models.stool = {color: '#c8312a', foot: [.3, .3, .47], build(K, lite) {
    const s_ = lod(lite), col = TINT;
    K.put(lathe([[0, .432], [.15, .432], [.15, .432], [.162, .436], [.17, .447], [.17, .458], [.163, .466], [.15, .47], [0, .47]], s_(32)), col, 'metal');
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      K.put(tube([[c * .11, .44, s * .11], [c * .135, .22, s * .135], [c * .162, .005, s * .162]], [.024, .021, .018], s_(10)), col, 'metal');
      if (!lite) K.put(rbox(.01, .38, .035, .004), col, 'metal', {at: [c * .14, .23, s * .14], m: mm(ry(-a), rz(-.12))});
    }
    K.put(torus(.142, .007, s_(40), lite ? 4 : 6), col, 'metal', {at: [0, .15, 0], m: rx(Math.PI / 2)});
  }};

  // A wooden table: a top with eased edges, an apron, and turned legs. o: {w, d, h}.
  models.woodTable = {color: '#8a5a3a', block: true, build(K, lite, o) {
    const s_ = lod(lite), col = TINT, mat = 'grain', w = o.w, d = o.d, h = o.h, lh = h - .03;
    K.put(rbox(w, .03, d, .01, lite ? 1 : 3), col, mat, {at: [0, h - .015, 0]});
    for (const s of [-1, 1]) {
      K.put(rbox(w - .14, .08, .022, .006, lite ? 1 : 2), col, mat, {at: [0, h - .07, s * (d / 2 - .07)]});
      K.put(rbox(.022, .08, d - .14, .006, lite ? 1 : 2), col, mat, {at: [s * (w / 2 - .07), h - .07, 0]});
    }
    const prof = lite ? [[0, 0], [.02, 0], [.024, lh], [0, lh]] : [[0, 0], [.018, 0], [.018, 0], [.021, .01], [.019, lh * .3], [.024, lh * .36], [.024, lh * .39], [.018, lh * .45], [.022, lh * .78], [.026, lh * .8], [.026, lh], [0, lh]];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.put(lathe(prof, s_(14)), col, mat, {at: [sx * (w / 2 - .06), 0, sz * (d / 2 - .06)]});
  }};

  // A shop or stall table: a laminate top with a rounded edge band on square steel legs joined by
  // rails, with leveling feet. o: {w, d, h, legs}.
  models.foldTable = {color: '#e3dccb', block: true, build(K, lite, o) {
    const s_ = lod(lite), w = o.w, d = o.d, h = o.h, legs = o.legs || '#6f6a60';
    K.put(rbox(w, .028, d, .012, lite ? 1 : 3), TINT, 'stone', {at: [0, h - .014, 0]});
    K.put(rbox(w - .01, .01, d - .01, .004, 1), '#2b2b2a', 'metal', {at: [0, h - .031, 0]});
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (w / 2 - .05), z = sz * (d / 2 - .05);
      K.put(rbox(.032, h - .04, .032, .006, lite ? 1 : 2), legs, 'metal', {at: [x, (h - .04) / 2 + .015, z]});
      if (!lite) K.put(lathe([[0, 0], [.02, 0], [.02, .012], [.008, .016]], 10), '#202020', 'fabric', {at: [x, 0, z]});
    }
    for (const s of [-1, 1]) {
      K.put(rbox(w - .1, .045, .02, .005, lite ? 1 : 2), legs, 'metal', {at: [0, h - .06, s * (d / 2 - .05)]});
      K.put(rbox(.02, .045, d - .1, .005, lite ? 1 : 2), legs, 'metal', {at: [s * (w / 2 - .05), h - .06, 0]});
      K.put(rbox(.02, .02, d - .1, .005, 1), legs, 'metal', {at: [s * (w / 2 - .05), .16, 0]});
    }
  }};

  // A café table: a round top with a rolled edge on a column and a weighted base. o: {r}.
  models.cafeTable = {color: '#d9d1c1', block: true, build(K, lite, o) {
    const s_ = lod(lite), r = o.r;
    K.put(lathe([[0, .715], [r - .015, .715], [r - .015, .715], [r, .722], [r + .004, .735], [r, .748], [r - .01, .752], [0, .752]], s_(40)), TINT, 'stone');
    K.put(lathe([[0, 0], [.24, 0], [.25, .01], [.24, .03], [.08, .045], [.035, .07], [.03, .3], [.032, .62], [.05, .68], [.08, .705], [.08, .715], [0, .715]], s_(28)), '#4d4c48', 'metal');
  }};

  // A round banquet table under a cloth that falls in soft folds to a hem.
  models.banquetTable = {color: '#b8282a', foot: [1.55, 1.55, .76], block: true, build(K, lite) {
    const r = .9, h = .76, seg = lite ? 40 : 96, rows = lite ? 5 : 10, folds = 17, P = [], N = [], I = [];
    const top = [[0, h + .012], [r - .03, h + .012], [r, h + .004]];
    for (let i = 0; i < rows; i++) top.push([r + .02 * Math.sin(i / (rows - 1) * Math.PI / 2), h - i / (rows - 1) * .5]);
    for (let i = 0; i < top.length; i++) for (let j = 0; j < seg; j++) {
      const a = j / seg * TAU, drop = Math.max(0, (h - top[i][1]) / .5), rr = top[i][0] + .028 * drop * Math.sin(a * folds + Math.sin(a * 3) * .8);
      P.push([rr * Math.cos(a), top[i][1], rr * Math.sin(a)]); N.push([0, 1, 0]);
    }
    for (let i = 0; i < top.length - 1; i++) for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = i * seg + (j + 1) % seg;
      I.push(a, b, b + seg, a, b + seg, a + seg);
    }
    K.put(orient(smooth({P, N, I})), TINT, 'fabric');
    K.put(lathe([[0, 0], [.3, 0], [.3, .02], [.06, .03], [.05, .26], [.05, .26]], lod(lite)(24)), '#3d3d3b', 'metal');
  }};

  // A four-door sedan: a lofted body with wheel arches, a lofted cabin whose glass is painted in,
  // alloy wheels, lamps, grille, plates, mirrors, handles and door seams. o.taxi adds the roof light.
  const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ramp = (pts, x) => { for (let i = 0; i < pts.length - 1; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) { const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]), u = t * t * (3 - 2 * t); return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; } return x < pts[0][0] ? pts[0][1] : pts[pts.length - 1][1]; };
  models.car = {color: '#b8bcc0', foot: [1.85, 4.6, 1.4], block: true, build(K, lite, o) {
    const s_ = lod(lite), WZ = [1.36, -1.34], TR = .316, LINER = '#191a1b', GLASS = '#22303a';
    const halfW = z => .885 - .13 * Math.pow(smoothstep(1.75, 2.32, Math.abs(z)), 1.4);
    const bottom = z => .19 + .14 * smoothstep(1.95, 2.32, Math.abs(z));
    const top = z => ramp([[-2.32, .84], [-2.15, .95], [-1.55, .99], [-1.3, .97], [.95, .93], [1.3, .9], [2.0, .8], [2.32, .7]], z);
    const rings = [], nz = lite ? 24 : 70, m = lite ? 16 : 40;
    for (let i = 0; i <= nz; i++) {
      const z = -2.32 + 4.64 * i / nz, y0 = bottom(z), y1 = top(z), ring = superRing(0, (y0 + y1) / 2, halfW(z), (y1 - y0) / 2, z, m, 7);
      // Wheel arches: side points under the arch move in to the well wall, and the two points that
      // straddle the arch's edge meet at its height, so the edge is a clean step rather than a slope.
      for (const wz of WZ) {
        const dz = z - wz;
        if (Math.abs(dz) >= .43) continue;
        const archY = .33 + Math.sqrt(.43 * .43 - dz * dz);
        for (const sg of [-1, 1]) {
          const side = ring.map((p, j) => j).filter(j => sg * ring[j][0] > .66), inside = side.filter(j => ring[j][1] < archY), outside = side.filter(j => ring[j][1] >= archY);
          for (const j of inside) ring[j][0] = sg * .66;
          if (inside.length && outside.length) {
            const a = inside.reduce((u, j) => ring[j][1] > ring[u][1] ? j : u), b = outside.reduce((u, j) => ring[j][1] < ring[u][1] ? j : u);
            ring[a][1] = archY; ring[b][1] = archY;
          }
        }
      }
      rings.push(ring);
    }
    K.put(loft(rings, p => Math.abs(Math.abs(p[0]) - .66) < .002 && p[1] < .82 && Math.min(Math.abs(p[2] - WZ[0]), Math.abs(p[2] - WZ[1])) < .44 ? LINER : p[1] < .24 ? '#2a2b2c' : TINT), null, 'metal');
    // Cabin: the glass is painted where windows are, leaving pillars and roof in the body color.
    const roofY = z => ramp([[-1.58, .96], [-1.32, 1.15], [-1.0, 1.36], [-.75, 1.43], [.25, 1.44], [.45, 1.38], [.75, 1.18], [1.02, .95]], z);
    const crings = [], cz = lite ? 14 : 48, cm = lite ? 16 : 44;
    for (let i = 0; i <= cz; i++) {
      const z = -1.58 + 2.6 * i / cz, yt = roofY(z), yb = .88, hb = halfW(z) - .05;
      crings.push(superRing(0, (yt + yb) / 2, hb, (yt - yb) / 2, z, cm, 3.2, t => 1 - .3 * Math.pow(Math.max(0, t), 1.6)));
    }
    K.put(loft(crings, p => {
      const [x, y, z] = p, yt = roofY(z), ax = Math.abs(x);
      if (y < .985) return TINT;
      // The windshield and the rear window are the raked ends of the cabin, so they lie across the
      // TOP of their rings, not down the sides: both run up to the roof, bounded only in width by
      // the A and C pillars. Cutting them at the roof rail, as the side glass is cut, left the car
      // with no screen at either end.
      if (z > .52) return ax < .56 ? GLASS : TINT;
      if (z < -1.12) return ax < .54 ? GLASS : TINT;
      // Between them: the roof panel, and the rail the side glass stops under.
      if (ax < .5 || y > yt - .05) return TINT;
      if (Math.abs(z + .3) < .06 || z < -.98 && z > -1.12) return TINT;
      return GLASS;
    }), null, 'metal');
    // Wheels: tire, five-spoke alloy rim and a center cap.
    for (const wz of WZ) for (const s of [-1, 1]) {
      const W = [s * .765, TR, wz], wm = ry(Math.PI / 2);
      K.put(torus(TR - .055, .055, s_(40), lite ? 5 : 10, {sx: 1, sy: 1.85}), TIRE, 'fabric', {at: W, m: wm});
      K.put(lathe([[0, -.06], [.04, -.06], [.05, -.05], [.19, -.05], [.19, .07], [0, .07]], s_(28)), '#1e1f20', 'fabric', {at: W, m: rz(Math.PI / 2)});
      K.put(torus(.2, .012, s_(32), 5, {sy: 2}), '#c3c6c8', 'metal', {at: add(W, [s * .055, 0, 0]), m: ry(Math.PI / 2)});
      if (!lite) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; K.put(rbox(.03, .16, .045, .012), '#b4b8bb', 'metal', {at: add(W, [s * .075, .1 * Math.cos(a), .1 * Math.sin(a)]), m: rx(a)}); }
      K.put(lathe([[0, 0], [.045, 0], [.04, .015], [0, .02]], s_(16)), '#c7cacc', 'metal', {at: add(W, [s * .08, 0, 0]), m: rz(-s * Math.PI / 2)});
    }
    // Lamps, grille, plates, mirrors, handles and seams.
    for (const s of [-1, 1]) {
      K.put(blob(.24, .065, .08, s_(16), 8, ([x, y, z]) => [x, y, z - .07 * (s * x / .24 + 1)]), '#eef1f2', 'lamp', {at: [s * .56, .74, 2.24]});
      K.put(blob(.17, .06, .05, s_(14), 6), '#a3191c', 'lamp', {at: [s * .63, .9, -2.24]});
      K.put(blob(.09, .055, .035, s_(12), 6), TINT, 'metal', {at: [s * .95, 1.03, .78]});
      K.put(blob(.075, .045, .01, s_(10), 4), '#7f9aa6', 'metal', {at: [s * .95, 1.03, .745]});
      for (const z of [.25, -.75]) K.put(rbox(.02, .025, .12, .008, lite ? 1 : 2), '#c3c6c8', 'metal', {at: [s * .87, .9, z]});
      if (!lite) for (const z of [.98, -.27, -1.18]) {
        const pts = [];
        for (let y = .3; y <= .96; y += .06) {
          const y0 = bottom(z), y1 = top(z), yc = (y0 + y1) / 2, b = (y1 - y0) / 2, a = halfW(z), q = Math.min(.999, Math.abs((y - yc) / b));
          pts.push([s * (a * Math.pow(1 - Math.pow(q, 5), .2) + .002), y, z]);
        }
        K.put(tube(pts, .0035, 3, false), '#3b3d3f', 'metal');
      }
    }
    K.put(rbox(.9, .1, .03, .02, lite ? 1 : 3), '#1e1f20', 'metal', {at: [0, .62, 2.3]});
    if (!lite) for (let k = 0; k < 5; k++) K.put(rbox(.86, .006, .01, .002, 1), '#5a5c5e', 'metal', {at: [0, .58 + k * .02, 2.32]});
    for (const z of [2.33, -2.33]) K.put(rbox(.34, .12, .01, .004, lite ? 1 : 2), '#f2f1ea', 'metal', {at: [0, z > 0 ? .45 : .55, z]});
    if (o.taxi) {
      K.put(rbox(.5, .2, .2, .04, lite ? 1 : 3), '#f4efe2', 'lamp', {at: [0, 1.55, -.2]});
      K.put(rbox(.54, .03, .24, .01, lite ? 1 : 2), '#2b2b2b', 'metal', {at: [0, 1.445, -.2]});
    }
  }};

  // A plastic fish crate: ribbed walls with hand holds, an open top and a slatted floor.
  models.crate = {color: '#3f78a8', foot: [.6, .42, .3], build(K, lite) {
    const col = TINT, H = .3, W = .6, D = .42, t = .012;
    K.put(rbox(W, .015, D, .006, lite ? 1 : 2), col, 'fabric', {at: [0, .008, 0]});
    for (const s of [-1, 1]) {
      K.put(rbox(W, H, t, .005, lite ? 1 : 2), col, 'fabric', {at: [0, H / 2, s * (D / 2 - t / 2)]});
      K.put(rbox(t, H, D, .005, lite ? 1 : 2), col, 'fabric', {at: [s * (W / 2 - t / 2), H / 2, 0]});
      K.put(rbox(.14, .035, t + .004, .012, lite ? 1 : 2), '#15212b', 'fabric', {at: [s * (W / 2 - .002), H - .06, 0], m: ry(Math.PI / 2)});
      if (!lite) for (let k = -3; k <= 3; k++) K.put(rbox(.012, H - .04, .008, .003, 1), col, 'fabric', {at: [k * .08, H / 2, s * (D / 2 + .002)]});
    }
    K.put(tube([[-W / 2, H, -D / 2], [W / 2, H, -D / 2], [W / 2, H, D / 2], [-W / 2, H, D / 2], [-W / 2, H, -D / 2]], .009, 4, false), col, 'fabric');
  }};

  // A white foam fish box with its lid and a strip of tape.
  models.foam = {color: '#f0efe9', foot: [.7, .45, .34], build(K, lite) {
    K.put(rbox(.7, .3, .45, .02, lite ? 1 : 3), TINT, 'fabric', {at: [0, .15, 0]});
    K.put(rbox(.72, .05, .47, .015, lite ? 1 : 3), TINT, 'fabric', {at: [0, .325, 0]});
    if (!lite) K.put(rbox(.06, .002, .48, .001, 1), '#c9b98e', 'fabric', {at: [0, .351, 0]});
  }};

  // A potted plant: a lathe-turned pot with a rolled rim, soil, and a bushy plant of leaf clusters.
  models.pot = {color: '#9a5a3e', foot: [.4, .4, .5], build(K, lite, o) {
    const s_ = lod(lite), sc = o.s || 1;
    K.put(lathe([[0, 0], [.14 * sc, 0], [.14 * sc, 0], [.15 * sc, .02 * sc], [.19 * sc, .3 * sc], [.205 * sc, .31 * sc], [.21 * sc, .34 * sc], [.205 * sc, .36 * sc], [.18 * sc, .36 * sc], [.18 * sc, .33 * sc], [0, .33 * sc]], s_(24)), TINT, 'stone');
    const leaves = lite ? 5 : 14;
    for (let k = 0; k < leaves; k++) {
      const a = k * 2.4, r = (.04 + (k % 4) * .045) * sc, h = (.42 + (k % 5) * .045) * sc;
      K.put(blob((.09 + (k % 3) * .02) * sc, (.08 + (k % 2) * .03) * sc, (.09 + (k % 3) * .02) * sc, s_(10), lite ? 4 : 6), ['#4f6b3d', '#5e7a44', '#47633a', '#6c8248'][k % 4], 'leaf', {at: [r * Math.cos(a), h, r * Math.sin(a)]});
    }
  }};

  // A rooftop water tank: a stainless barrel on a welded stand, with an inlet pipe and a lid.
  models.waterTank = {color: '#c9c3b2', build(K, lite) {
    const s_ = lod(lite);
    for (const [dx, dz] of [[-.45, -.45], [.45, -.45], [.45, .45], [-.45, .45]]) K.put(rbox(.06, .9, .06, .01, lite ? 1 : 2), '#59605d', 'metal', {at: [dx, .45, dz]});
    for (const y of [.3, .88]) for (const s of [-1, 1]) {
      K.put(rbox(.96, .04, .04, .008, 1), '#59605d', 'metal', {at: [0, y, s * .45]});
      K.put(rbox(.04, .04, .96, .008, 1), '#59605d', 'metal', {at: [s * .45, y, 0]});
    }
    const ribs = lite ? [] : [.25, .55, .85, 1.15];
    K.put(lathe([[0, .9], [.58, .9], [.62, .94], [.62, 2.16], [.6, 2.2], [.3, 2.32], [0, 2.34]], s_(32)), TINT, 'metal');
    for (const y of ribs) K.put(torus(.625, .012, s_(32), 4), TINT, 'metal', {at: [0, .9 + y, 0], m: rx(Math.PI / 2)});
    K.put(lathe([[0, 0], [.14, 0], [.14, .05], [0, .06]], s_(16)), '#a7a294', 'metal', {at: [0, 2.33, 0]});
    K.put(tube(curve([[.55, 1.0, .3], [.75, .95, .4], [.8, .4, .45], [.8, -.2, .45]], 4), .025, s_(8)), '#7a7f80', 'metal');
  }};

  // An air conditioner's outdoor unit on wall brackets: a ribbed case, a round fan grille with
  // rings and spokes, side fins and the refrigerant pipes. Faces +z, back against the wall.
  models.acUnit = {color: '#e7e5de', build(K, lite) {
    const s_ = lod(lite);
    K.put(rbox(.8, .55, .3, .02, lite ? 1 : 3), TINT, 'metal', {at: [0, .275, 0]});
    K.put(lathe([[0, 0], [.21, 0], [.23, .01], [.23, .012], [0, .012]], s_(28)), '#3a3d3f', 'metal', {at: [-.13, .29, .15], m: rx(Math.PI / 2)});
    if (!lite) {
      for (const r of [.07, .12, .17, .215]) K.put(torus(r, .004, 32, 4), '#2a2c2d', 'metal', {at: [-.13, .29, .163]});
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; K.put(tube([[-.13, .29, .164], [-.13 + .22 * Math.cos(a), .29 + .22 * Math.sin(a), .164]], .003, 3, false), '#2a2c2d', 'metal'); }
      for (let k = 0; k < 9; k++) K.put(rbox(.17, .008, .01, .002, 1), '#c9c8c2', 'metal', {at: [.27, .1 + k * .045, .152]});
    }
    for (const s of [-1, 1]) K.put(rbox(.04, .03, .4, .008, 1), '#8e908c', 'metal', {at: [s * .3, -.02, -.05]});
    K.put(tube(curve([[.36, .12, .1], [.46, .1, .05], [.47, .05, -.15]], 3), .01, s_(6)), '#d8d6cf', 'metal');
    K.put(tube(curve([[.36, .18, .1], [.49, .16, .05], [.5, .1, -.15]], 3), .008, s_(6)), '#d8d6cf', 'metal');
  }};

  // A park bench: two cast-iron side frames with scrolled arms, three seat slats and two back slats.
  models.bench = {color: '#8a5a36', foot: [1.7, .62, .5], build(K, lite) {
    const s_ = lod(lite), IRON = '#2f3330';
    for (const x of [-.72, .72]) {
      K.put(tube(curve([[x, 0, .2], [x, .2, .16], [x, .42, .1], [x, .45, -.05], [x, .52, -.2], [x, .9, -.28]], 6), .022, s_(6)), IRON, 'metal');
      K.put(tube(curve([[x, 0, -.24], [x, .25, -.2], [x, .42, -.12]], 4), .022, s_(6)), IRON, 'metal');
      K.put(tube(curve([[x, .45, -.2], [x, .62, -.05], [x, .64, .15], [x, .58, .25], [x, .52, .22]], 6), .02, s_(6)), IRON, 'metal');
    }
    for (let k = 0; k < 3; k++) K.put(rbox(1.62, .035, .11, .012, lite ? 1 : 2), TINT, 'grain', {at: [0, .44, .12 - k * .13]});
    for (let k = 0; k < 2; k++) K.put(rbox(1.62, .1, .03, .012, lite ? 1 : 2), TINT, 'grain', {at: [0, .62 + k * .16, -.24 - k * .03], m: rx(-.22)});
  }};

  // A city bus: a rounded body with a window band, doors, wheels in arches and a lit route sign.
  // A heavy vehicle's wheel at `at` on side s: tire, steel rim with a raised hub and eight wheel nuts.
  function heavyWheel(K, lite, at, s, r = .52) {
    const s_ = lod(lite);
    K.put(torus(r - .1, .1, s_(32), lite ? 5 : 9, {sy: 1.6}), TIRE, 'fabric', {at, m: ry(Math.PI / 2)});
    K.put(lathe([[0, -.13], [r - .2, -.13], [r - .16, -.11], [r - .16, .11], [r - .2, .13], [0, .13]], s_(24)), '#1d1e1f', 'fabric', {at, m: rz(Math.PI / 2)});
    K.put(lathe([[0, 0], [r - .2, 0], [r - .22, .025], [.15, .035], [.13, .07], [0, .075]], s_(24)), '#b9bcbd', 'metal', {at: add(at, [s * .1, 0, 0]), m: rz(-s * Math.PI / 2)});
    if (!lite) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; K.put(rbox(.03, .03, .03, .008, 1), '#8d9092', 'metal', {at: add(at, [s * .18, .1 * Math.cos(a), .1 * Math.sin(a)])}); }
  }

  // A rounded-rectangle loop of fixed point count, from the bottom center toward +x like superRing, with
  // side points at the heights ys (clamped into the side), so paint lines and wheel arches fall on vertices.
  function roundRing(cy, a, b, r, z, ys, nc = 5, ne = 3) {
    const half = [], lo = cy - b + r, hi = cy + b - r;
    for (let i = 0; i < ne; i++) half.push([(a - r) * i / ne, cy - b]);
    for (let i = 0; i < nc; i++) { const q = -Math.PI / 2 + Math.PI / 2 * i / nc; half.push([a - r + r * Math.cos(q), lo + r * Math.sin(q)]); }
    for (const y of ys) half.push([a, Math.max(lo, Math.min(hi, y))]);
    for (let i = 0; i < nc; i++) { const q = Math.PI / 2 * i / nc; half.push([a - r + r * Math.cos(q), hi + r * Math.sin(q)]); }
    for (let i = 0; i < ne; i++) half.push([(a - r) * (1 - i / ne), cy + b]);
    return half.concat(half.slice(1).reverse().map(([x, y]) => [-x, y])).map(([x, y]) => [x, y, z]);
  }

  // A Taiwanese city bus: a low-floor body with rounded corners, a two-tone livery, a deep window band,
  // the doors on the curb (right, -x) side, a roof air-conditioner and a destination sign.
  models.bus = {color: '#2f7a5e', foot: [2.5, 11, 3.2], block: true, build(K, lite) {
    const s_ = lod(lite), Z = 5.5, HW = 1.24, WALL = HW - .13, AX = [3.4, -2.65], AR = .6, GLASS = '#1d2830', WHITE = '#eef0ec', LINER = '#1a1b1c';
    const e = z => Math.pow(smoothstep(Z - .45, Z, Math.abs(z)), 1.3);
    const halfW = z => HW - .1 * e(z), bottom = z => .3 + .12 * e(z), top = z => 3.1 - (z > 0 ? .16 : .08) * e(z);
    const rings = [], nz = lite ? 22 : 72;
    const SIDE = [.47, .49, .6, .7, .8, .9, .98, 1.05, 1.12, 1.18, 1.31, 1.33, 1.8, 2.3, 2.8];
    for (let i = 0; i <= nz; i++) {
      const z = -Z + 2 * Z * i / nz, y0 = bottom(z), y1 = top(z), ring = roundRing((y0 + y1) / 2, halfW(z), (y1 - y0) / 2, .16, z, SIDE, lite ? 3 : 5, lite ? 2 : 4);
      for (const wz of AX) {
        const dz = z - wz; if (Math.abs(dz) >= AR) continue;
        const archY = .52 + Math.sqrt(AR * AR - dz * dz);
        for (const sg of [-1, 1]) {
          const side = ring.map((p, j) => j).filter(j => sg * ring[j][0] > WALL), inside = side.filter(j => ring[j][1] < archY), outside = side.filter(j => ring[j][1] >= archY);
          for (const j of inside) ring[j][0] = sg * WALL;
          if (inside.length && outside.length) { const a = inside.reduce((u, j) => ring[j][1] > ring[u][1] ? j : u), b = outside.reduce((u, j) => ring[j][1] < ring[u][1] ? j : u); ring[a][1] = archY; ring[b][1] = archY; }
        }
      }
      rings.push(ring);
    }
    K.put(loft(rings, p => Math.abs(Math.abs(p[0]) - WALL) < .002 && p[1] < 1.15 ? LINER : p[1] < .48 ? '#333536' : p[1] < 1.32 ? TINT : WHITE), null, 'metal');
    // A chrome line hides the livery's blend; a colored band runs under the roof.
    for (const s of [-1, 1]) {
      K.put(rbox(.03, .06, 2 * Z - .95, .01, 1), '#c9ccce', 'metal', {at: [s * (HW + .006), 1.32, 0]});
      K.put(rbox(.03, .16, 2 * Z - .95, .01, 1), TINT, 'metal', {at: [s * (HW + .005), 2.93, 0]});
    }
    // Side glass with white pillars; on the curb side, a front door ahead of the front wheels and a middle door.
    const pane = (s, z0, z1, y0, y1, c = GLASS) => K.put(rbox(.03, y1 - y0, z1 - z0, .04, lite ? 1 : 2), c, 'metal', {at: [s * (HW + .004), (y0 + y1) / 2, (z0 + z1) / 2]});
    const pillar = (s, z, y0 = 1.55, y1 = 2.82) => K.put(rbox(.035, y1 - y0, .09, .01, 1), WHITE, 'metal', {at: [s * (HW + .01), (y0 + y1) / 2, z]});
    pane(1, -4.95, 4.95, 1.55, 2.82);
    for (let z = -4.95; z <= 4.96; z += 1.65) pillar(1, z);
    for (const [z0, z1] of [[-4.95, -1.0], [.25, 4.25]]) { pane(-1, z0, z1, 1.55, 2.82); for (let z = z0; z <= z1 + .01; z += (z1 - z0) / Math.round((z1 - z0) / 1.6)) pillar(-1, z); }
    for (const [z0, z1] of [[4.35, 5.3], [-.95, .2]]) {
      pane(-1, z0, z1, .45, 2.82, '#3b3e40');
      for (const zz of [z0 + .04, (z0 + z1) / 2 + .015]) pane(-1.004, zz, zz + (z1 - z0) / 2 - .06, .6, 2.72, GLASS);
      if (!lite) K.put(rbox(.04, 2.3, .02, .005, 1), '#202224', 'metal', {at: [-(HW + .012), 1.6, (z0 + z1) / 2]});
    }
    // Front: raked windscreen, destination sign, lamps, bumper, plate, wipers and mirrors on stalks.
    K.put(rbox(2.16, 1.6, .05, .08, lite ? 1 : 3), GLASS, 'metal', {at: [0, 2.12, Z + .004], m: rx(-.05)});
    K.put(rbox(1.9, .3, .04, .03, 1), '#141516', 'metal', {at: [0, 2.98, Z - .02]});
    K.put(rbox(1.55, .1, .02, .01, 1), '#ffb43a', 'lamp', {at: [0, 2.98, Z + .005]});
    K.put(rbox(2.2, 1.0, .05, .08, lite ? 1 : 3), TINT, 'metal', {at: [0, .86, Z + .004]});
    K.put(rbox(2.36, .26, .16, .06, lite ? 1 : 2), '#2a2c2d', 'metal', {at: [0, .42, Z]});
    K.put(rbox(.34, .12, .01, .004, 1), '#f2f1ea', 'metal', {at: [0, .62, Z + .03]});
    for (const s of [-1, 1]) {
      K.put(rbox(.34, .14, .04, .05, lite ? 1 : 2), '#f3f2e8', 'lamp', {at: [s * .82, .78, Z + .01]});
      K.put(rbox(.12, .1, .04, .03, 1), '#f0a03a', 'lamp', {at: [s * 1.04, .78, Z + .005]});
      if (!lite) K.put(rbox(.7, .025, .025, .008, 1), '#151617', 'metal', {at: [s * .5, 1.36, Z + .05], m: rz(s * .25)});
      K.put(tube(curve([[s * 1.1, 2.75, Z - .1], [s * 1.42, 2.8, Z + .2], [s * 1.48, 2.3, Z + .32]], 4), .025, 6), '#2a2c2d', 'metal');
      K.put(rbox(.06, .42, .2, .03, 1), '#1c1d1e', 'metal', {at: [s * 1.48, 2.1, Z + .32]});
    }
    // Rear: window, engine grille, tall tail lamps, bumper and plate.
    K.put(rbox(2.0, .95, .05, .08, lite ? 1 : 2), GLASS, 'metal', {at: [0, 2.3, -Z - .002]});
    K.put(rbox(2.2, 1.6, .05, .08, lite ? 1 : 3), TINT, 'metal', {at: [0, 1.05, -Z - .004]});
    if (!lite) for (let k = 0; k < 7; k++) K.put(rbox(1.3, .03, .03, .01, 1), '#2b2d2e', 'metal', {at: [0, 1.1 + k * .07, -Z - .02]});
    K.put(rbox(2.36, .26, .16, .06, lite ? 1 : 2), '#2a2c2d', 'metal', {at: [0, .42, -Z]});
    K.put(rbox(.34, .12, .01, .004, 1), '#f2f1ea', 'metal', {at: [0, .72, -Z - .04]});
    for (const s of [-1, 1]) K.put(rbox(.14, .62, .04, .04, 1), '#b51d1d', 'lamp', {at: [s * 1.02, 1.12, -Z - .01]});
    // Roof air-conditioner with its grilles.
    K.put(rbox(1.7, .24, 2.8, .1, lite ? 1 : 3), WHITE, 'metal', {at: [0, 3.2, .8]});
    if (!lite) for (const z of [-.2, 1.8]) K.put(rbox(1.2, .02, .8, .01, 1), '#9ea2a4', 'metal', {at: [0, 3.33, z]});
    for (const wz of AX) for (const s of [-1, 1]) heavyWheel(K, lite, [s * 1.0, .52, wz], s);
  }};

  // Taiwan's post boxes: green for ordinary mail, red for express, side by side on one plinth.
  models.mailbox = {color: '#2c7a3e', foot: [1.1, .5, 1.2], build(K, lite) {
    const s_ = lod(lite);
    for (const [x, col] of [[-.28, '#2c7a3e'], [.28, '#c7342b']]) {
      K.put(rbox(.46, .92, .4, .04, lite ? 1 : 3), col, 'metal', {at: [x, .56, 0]});
      K.put(blob(.23, .12, .2, s_(16), 6, ([X, Y, Z]) => [X, Math.max(0, Y), Z]), col, 'metal', {at: [x, 1.02, 0]});
      K.put(rbox(.26, .03, .04, .01, 1), '#1e2422', 'metal', {at: [x, .86, .2]});
      K.put(rbox(.3, .12, .01, .005, 1), '#f2efe4', 'metal', {at: [x, .66, .202]});
    }
    K.put(rbox(1.04, .1, .48, .02, 1), '#8e8b82', 'stone', {at: [0, .05, 0]});
  }};

  // A Taiwanese fire engine: a crew cab over the front axle, a white stripe, a body of shuttered lockers,
  // a ladder and roof rails, a light bar, fenders over tandem rear wheels.
  models.fireTruck = {color: '#c42a22', foot: [2.4, 8, 3.1], block: true, build(K, lite) {
    const s_ = lod(lite), HW = 1.18, GLASS = '#1d2830', WHITE = '#f1efe8', AX = [2.75, -1.75, -2.95], ZF = 3.95, ZC = 1.3;
    K.put(rbox(1.0, .28, 7.4, .04, 1), '#232526', 'metal', {at: [0, .72, -.35]});
    // Cab: a rounded box from z 1.3 to the front, its roof and front corners eased.
    const cr = [], nz = lite ? 10 : 30, m = lite ? 18 : 44;
    for (let i = 0; i <= nz; i++) {
      const z = ZC + (ZF - ZC) * i / nz, f = Math.pow(smoothstep(ZF - .35, ZF, z), 1.3), b = smoothstep(ZC + .12, ZC, z);
      const y0 = 1.02, y1 = 2.98 - .12 * f - .05 * b, hw = HW - .1 * f - .04 * b;
      cr.push(superRing(0, (y0 + y1) / 2, hw, (y1 - y0) / 2, z, m, 8));
    }
    K.put(loft(cr, p => p[1] < 1.12 ? '#2b2c2d' : TINT), null, 'metal');
    K.put(rbox(2.12, 1.0, .05, .08, lite ? 1 : 3), GLASS, 'metal', {at: [0, 2.32, ZF + .004], m: rx(-.06)});
    for (const s of [-1, 1]) {
      // Cab doors: front door window, crew door window, handles; a step below each.
      for (const [z0, z1] of [[2.85, 3.75], [1.55, 2.6]]) {
        K.put(rbox(.03, .72, z1 - z0, .05, 1), GLASS, 'metal', {at: [s * (HW + .004), 2.4, (z0 + z1) / 2]});
        if (!lite) K.put(rbox(.03, 1.9, .02, .005, 1), '#7d1a16', 'metal', {at: [s * (HW + .006), 1.95, z0 - .03]});
        K.put(rbox(.04, .04, .16, .01, 1), '#c9cbcc', 'metal', {at: [s * (HW + .02), 1.85, z1 - .12]});
        K.put(rbox(.3, .05, z1 - z0 - .1, .01, 1), '#9a9d9f', 'metal', {at: [s * (HW - .1), .82, (z0 + z1) / 2]});
      }
      K.put(tube(curve([[s * HW, 2.6, 3.7], [s * (HW + .35), 2.62, 3.75], [s * (HW + .42), 2.3, 3.75]], 4), .022, 6), '#2a2c2d', 'metal');
      K.put(rbox(.06, .5, .22, .03, 1), '#1c1d1e', 'metal', {at: [s * (HW + .42), 2.1, 3.75]});
      K.put(rbox(.36, .16, .04, .05, lite ? 1 : 2), '#f3f2e8', 'lamp', {at: [s * .78, 1.32, ZF + .01]});
      K.put(rbox(.12, .1, .04, .03, 1), '#f0a03a', 'lamp', {at: [s * 1.02, 1.32, ZF + .005]});
    }
    K.put(rbox(1.2, .42, .03, .03, 1), '#1e1f20', 'metal', {at: [0, 1.5, ZF + .005]});
    if (!lite) for (let k = 0; k < 5; k++) K.put(rbox(1.14, .02, .01, .004, 1), '#6a6d6f', 'metal', {at: [0, 1.34 + k * .08, ZF + .02]});
    K.put(rbox(2.4, .3, .2, .06, lite ? 1 : 2), '#c9cbcc', 'metal', {at: [0, .9, ZF + .06]});
    K.put(rbox(.34, .12, .01, .004, 1), '#f2f1ea', 'metal', {at: [0, .9, ZF + .17]});
    // Light bar: red lamps with clear ends.
    K.put(rbox(1.7, .16, .32, .06, lite ? 1 : 2), '#e3302a', 'lamp', {at: [0, 3.07, 3.25]});
    for (const s of [-1, 1]) K.put(rbox(.2, .16, .32, .06, 1), '#f3f2e8', 'lamp', {at: [s * .95, 3.07, 3.25]});
    // Body: lockers with roller shutters, frames and handle bars; the white stripe along cab and body.
    K.put(rbox(2.36, 1.95, 5.15, .1, lite ? 2 : 3), TINT, 'metal', {at: [0, 1.98, -1.4]});
    for (const s of [-1, 1]) {
      K.put(rbox(.03, .16, 7.6, .01, 1), WHITE, 'metal', {at: [s * (HW + .006), 1.3, -.1]});
      for (let k = 0; k < 3; k++) {
        const zc = -3.25 + k * 1.72;
        K.put(rbox(.03, 1.32, 1.5, .03, 1), '#d9d8d2', 'corrugated', {at: [s * (HW + .008), 2.18, zc]});
        if (!lite) K.put(rbox(.04, .04, 1.3, .01, 1), '#a6a9ab', 'metal', {at: [s * (HW + .03), 1.58, zc]});
      }
    }
    // Rear: shutter, tail lamps, a ladder up to the roof, the step.
    K.put(rbox(1.9, 1.5, .03, .03, 1), '#d9d8d2', 'corrugated', {at: [0, 2.05, -3.99]});
    for (const s of [-1, 1]) {
      K.put(rbox(.14, .42, .04, .03, 1), '#b51d1d', 'lamp', {at: [s * 1.05, 1.35, -3.99]});
      K.put(rbox(.04, 2.1, .04, .01, 1), '#c9cbcc', 'metal', {at: [s * .25 + .75, 1.95, -4.05]});
    }
    if (!lite) for (let k = 0; k < 7; k++) K.put(rbox(.5, .03, .03, .01, 1), '#c9cbcc', 'metal', {at: [.75, 1.0 + k * .3, -4.05]});
    K.put(rbox(2.2, .12, .4, .03, 1), '#9a9d9f', 'metal', {at: [0, .82, -4.05]});
    // Roof: rails and the ladder.
    for (const s of [-1, 1]) K.put(rbox(.04, .04, 5.0, .01, 1), '#c9cbcc', 'metal', {at: [s * 1.1, 3.05, -1.4]});
    for (const s of [-1, 1]) K.put(rbox(.06, .08, 6.2, .02, 1), '#c9cbcc', 'metal', {at: [s * .42, 3.13, -.9]});
    if (!lite) for (let k = 0; k < 20; k++) K.put(rbox(.84, .03, .03, .01, 1), '#c9cbcc', 'metal', {at: [0, 3.13, -3.9 + k * .31]});
    // Wheels under black fenders.
    for (const wz of AX) for (const s of [-1, 1]) {
      heavyWheel(K, lite, [s * .98, .52, wz], s);
      K.put(torus(.62, .05, s_(20), 4, {a0: 0, a1: Math.PI, sy: 4}), '#1f2021', 'fabric', {at: [s * .98, .52, wz], m: ry(Math.PI / 2)});
    }
  }};

  // A clipped row of tea bushes, ten meters long: a rounded hedge with an uneven top.
  // A long flower bed: a low mound of foliage with two staggered rows of blooms along it. The bloom
  // color is given per bed, so a block of beds reads as several kinds of flower rather than one.
  models.flowerBed = {color: '#4a6b39', build(K, lite, o) {
    const n = lite ? 10 : 30, m = lite ? 8 : 14, rings = [];
    for (let i = 0; i <= n; i++) {
      const z = -5 + 10 * i / n, bump = .05 * Math.sin(z * 2.7) + .03 * Math.sin(z * 6.1 + 1), end = Math.min(1, (5 - Math.abs(z)) / .6);
      rings.push(superRing(0, .2, (.46 + bump) * Math.max(.2, end), (.2 + bump) * Math.max(.3, end), z, m, 2.2));
    }
    K.put(loft(rings, p => p[1] > .26 ? '#587d3e' : '#46603a'), null, 'leaf');
    const bloom = o.bloom || '#d8657a', heart = o.heart || '#f0d98a';
    if (!lite) for (let i = 0; i < 44; i++) {
      const z = -4.7 + 9.4 * i / 43, sx = (i % 2 ? .19 : -.19) + .04 * Math.sin(i * 2.3), y = .34 + .035 * Math.sin(i * 1.7);
      K.put(blob(.072, .044, .072, 9, 5), bloom, 'leaf', {at: [sx, y, z]});
      K.put(blob(.024, .016, .024, 6, 4), heart, 'leaf', {at: [sx, y + .032, z]});
      K.put(rbox(.012, .14, .012, .005, 1), '#4e6b36', 'leaf', {at: [sx, y - .1, z]});
    }
  }};

  models.teaRow = {color: '#4f6e3a', build(K, lite) {
    const n = lite ? 12 : 40, m = lite ? 10 : 18, rings = [];
    for (let i = 0; i <= n; i++) {
      const z = -5 + 10 * i / n, bump = .06 * Math.sin(z * 3.1) + .04 * Math.sin(z * 7.3 + 1), end = Math.min(1, (5 - Math.abs(z)) / .5);
      rings.push(superRing(0, .42, (.55 + bump) * Math.max(.2, end), (.42 + bump) * Math.max(.3, end), z, m, 2.6, t => t < .5 ? .8 + .4 * t : 1));
    }
    K.put(loft(rings, p => p[1] > .7 ? '#5d7f42' : TINT), null, 'leaf');
  }};

  // A coastal fishing boat about 12 m long, origin at the waterline: a lofted hull with a raised bow,
  // red below the water, a wheelhouse, a mast, gunwale rails, tire fenders and a net pile. o.lamps
  // adds the strings of squid-fishing lamps.
  models.fishingBoat = {color: '#2f6a9a', far: 400, build(K, lite, o) {
    const s_ = lod(lite), n = lite ? 16 : 44, m = lite ? 12 : 28, rings = [];
    const half = z => z > 0 ? 1.85 * Math.sqrt(Math.max(0, 1 - Math.pow(z / 6.2, 2.2))) : 1.85 - .25 * Math.pow(-z / 6, 2);
    const sheer = z => 1.25 + .5 * Math.pow(Math.max(0, z) / 6, 2) - .1 * Math.max(0, -z) / 6, keel = z => -1.1 + .6 * Math.pow(Math.max(0, z) / 6.2, 3);
    for (let i = 0; i <= n; i++) {
      const z = -6 + 12.15 * i / n, a = Math.max(.02, half(z)), y0 = keel(z), y1 = sheer(z);
      rings.push(superRing(0, (y0 + y1) / 2, a, (y1 - y0) / 2, z, m, 3, t => .35 + .65 * Math.pow(Math.min(1, t * 1.6), .7)));
    }
    K.put(loft(rings, p => p[1] < 0 ? '#a3352b' : p[1] < .14 ? '#f2efe6' : p[1] > 1.08 ? '#f2efe6' : TINT), null, 'metal');
    K.put(rbox(3.2, .08, 9.4, .04, 1), '#b7ab92', 'plank', {at: [0, 1.0, -.6]});
    K.put(rbox(2.3, 1.9, 3.0, .1, lite ? 1 : 3), '#f2efe6', 'metal', {at: [0, 1.95, -1.2]});
    K.put(rbox(2.34, .55, 2.6, .04, 1), '#25323a', 'metal', {at: [0, 2.45, -1.15]});
    K.put(rbox(2.5, .12, 3.3, .04, 1), TINT, 'metal', {at: [0, 2.96, -1.2]});
    K.put(tube([[0, 3, -.6], [0, 8.2, -.4]], .07, s_(8)), '#d9d6cc', 'metal');
    K.put(tube([[-1.4, 6.6, -.45], [1.4, 6.6, -.45]], .04, s_(6)), '#d9d6cc', 'metal');
    K.put(tube([[0, 7.5, -.42], [0, 1.4, 5.6]], .012, 4, false), '#3a3c3b', 'metal');
    K.put(tube([[0, 7.5, -.42], [0, 1.4, -5.6]], .012, 4, false), '#3a3c3b', 'metal');
    if (!lite) for (const sg of [-1, 1]) {
      const pts = []; for (let z = -5.6; z <= 5.4; z += .4) pts.push([sg * Math.max(.05, half(z) - .08), sheer(z) + .55, z]);
      K.put(tube(pts, .025, 5, false), '#d9d6cc', 'metal');
      for (let z = -5.2; z <= 5; z += 1.2) K.put(tube([[sg * Math.max(.05, half(z) - .08), sheer(z), z], [sg * Math.max(.05, half(z) - .08), sheer(z) + .55, z]], .02, 4, false), '#d9d6cc', 'metal');
      for (const z of [-3.5, -.5, 2.5]) K.put(torus(.3, .1, 14, 6), '#1e1f20', 'fabric', {at: [sg * (half(z) + .08), .45, z], m: ry(Math.PI / 2)});
    }
    K.put(blob(1, .4, 1.2, s_(14), 6), '#2f6a4a', 'fabric', {at: [.3, 1.35, -4.4]});
    if (o.lamps) for (const sg of [-1, 1]) for (let k = 0; k < (lite ? 4 : 9); k++) {
      const z = -4.4 + k * (lite ? 2.4 : 1.1);
      K.put(blob(.16, .2, .16, s_(10), 6), '#fdf6dc', 'lamp', {at: [sg * .9, 3.6, z]});
    }
    if (o.lamps) for (const sg of [-1, 1]) K.put(tube([[sg * .9, 3.82, -4.6], [sg * .9, 3.82, 4.6]], .015, 4, false), '#3a3c3b', 'metal');
    K.put(rbox(.8, .3, .02, .01, 1), '#f2efe6', 'metal', {at: [0, .7, -6.02]});
  }};

  // A wind turbine about 100 m tall: a tapered tower, a nacelle, a hub and three blades.
  models.windTurbine = {color: '#eef0ee', far: 2000, build(K, lite) {
    const s_ = lod(lite), H = 68;
    K.put(lathe([[0, 0], [2.3, 0], [2.3, .6], [2.1, 1], [1.35, H], [0, H]], s_(28)), TINT, 'metal');
    K.put(rbox(3.2, 3.4, 9, .8, lite ? 1 : 3), TINT, 'metal', {at: [0, H + 1.6, -1.6]});
    K.put(blob(1.4, 1.4, 2.2, s_(18), 10, ([x, y, z]) => [x, y, z > 0 ? z * 1.3 : z * .4]), TINT, 'metal', {at: [0, H + 1.6, 3.2]});
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * TAU + .4, L = 40, seg = lite ? 4 : 10, P = [], I = [];
      for (let i = 0; i <= seg; i++) {
        const r = 1.2 + (L - 1.2) * i / seg, w = 1.7 * (1 - .75 * i / seg) * (i === 0 ? .7 : 1), t = .25 * (1 - .6 * i / seg), tw = .5 * (1 - i / seg);
        for (const [u, v] of [[-w * .35, 0], [0, t], [w * .65, 0], [0, -t * .6]]) {
          const lx = u * Math.cos(tw) - v * Math.sin(tw), lz = u * Math.sin(tw) + v * Math.cos(tw);
          P.push([Math.cos(a) * r - Math.sin(a) * lx, Math.sin(a) * r + Math.cos(a) * lx, lz]);
        }
      }
      for (let i = 0; i < seg; i++) for (let j = 0; j < 4; j++) { const p = i * 4 + j, q = i * 4 + (j + 1) % 4; I.push(p, q, q + 4, p, q + 4, p + 4); }
      K.put(orientOut(smooth({P, N: [], I})), TINT, 'metal', {at: [0, H + 1.6, 3.6]});
    }
  }};

  // A concrete utility pole: tapered shaft, a crossarm with three porcelain insulators and braces, a
  // lower bracket for telephone lines, step bolts and a number plate. o.t adds a pole transformer.
  // The crossarm runs along local x, so the lines run along local z.
  models.utilityPole = {color: '#b9b6ad', foot: [.42, .42, 9.6], block: true, build(K, lite, o) {
    const s_ = lod(lite), STEEL = '#8f9192';
    K.put(lathe([[0, 0], [.17, 0], [.17, .3], [.15, .32], [.1, 9.4], [0, 9.45]], s_(14)), TINT, 'stone');
    K.put(rbox(2.1, .1, .1, .01, 1), STEEL, 'metal', {at: [0, 8.9, 0]});
    const ins = [[0, 0], [.045, 0], [.075, .03], [.045, .06], [.075, .09], [.045, .12], [.07, .15], [.035, .2], [0, .21]];
    for (const x of [-.95, 0, .95]) K.put(lathe(ins, s_(10)), '#ece8dc', 'stone', {at: [x, 8.95, 0]});
    for (const s of [-1, 1]) K.put(tube([[0, 8.3, 0], [s * .7, 8.86, 0]], .02, s_(5)), STEEL, 'metal');
    K.put(rbox(.9, .07, .07, .01, 1), STEEL, 'metal', {at: [0, 7.4, 0]});
    for (const x of [-.35, .35]) K.put(lathe(ins.slice(0, 5).concat([[0, .1]]), s_(8)), '#2b2d2c', 'fabric', {at: [x, 7.44, 0]});
    if (!lite) for (let k = 0, y = 2.6; y < 7.2; y += .42, k++) K.put(tube([[0, y, 0], [(k % 2 ? 1 : -1) * .21, y, 0]], .012, 4), '#6c6e6f', 'metal');
    K.put(rbox(.16, .3, .012, .004, 1), '#f2efe4', 'metal', {at: [0, 2.2, .125]});
    for (let k = 0; k < 3; k++) K.put(rbox(.11, .018, .006, .002, 1), '#2b2d2c', 'metal', {at: [0, 2.28 - k * .06, .132]});
    if (o.t) {
      K.put(lathe([[0, 0], [.26, 0], [.27, .05], [.27, .82], [.23, .9], [0, .93]], s_(18)), '#9ea3a4', 'metal', {at: [0, 6.2, .42]});
      if (!lite) for (let k = 0; k < 10; k++) { const a = Math.PI * (.15 + .07 * k); K.put(rbox(.012, .6, .07, .004, 1), '#8c9192', 'metal', {at: [Math.cos(a) * .3, 6.62, .42 + Math.sin(a) * .3], m: ry(-a + Math.PI / 2)}); }
      K.put(rbox(.56, .06, .5, .01, 1), STEEL, 'metal', {at: [0, 6.17, .34]});
      for (const x of [-.12, .12]) { K.put(lathe(ins, s_(8)), '#ece8dc', 'stone', {at: [x, 7.13, .42]}); K.put(tube([[x, 7.34, .42], [x * 5, 8.4, .2], [x * 7.9, 9.13, 0]], .008, 4, false), '#2b2d2c', 'metal'); }
      K.put(rbox(.3, .08, .02, .005, 1), '#f2efe4', 'metal', {at: [0, 6.75, .7]});
    }
  }};

  // A pillar fire hydrant in red with yellow caps, two side outlets on chains and a front outlet.
  models.hydrant = {color: '#c7342b', foot: [.42, .42, .9], build(K, lite) {
    const s_ = lod(lite), Y = '#e8c53a';
    K.put(lathe([[0, 0], [.2, 0], [.2, .06], [.15, .08], [.13, .12], [.13, .62], [.155, .64], [.155, .7], [.12, .72], [0, .74]], s_(20)), TINT, 'metal');
    K.put(lathe([[0, 0], [.135, 0], [.14, .05], [.1, .12], [.04, .16], [0, .17]], s_(18)), Y, 'metal', {at: [0, .73, 0]});
    K.put(lathe([[0, 0], [.03, 0], [.03, .05], [0, .05]], 6), Y, 'metal', {at: [0, .89, 0]});
    for (const s of [-1, 1]) {
      K.put(tube([[s * .1, .5, 0], [s * .24, .5, 0]], .055, s_(12)), TINT, 'metal');
      K.put(lathe([[0, -.03], [.07, -.03], [.075, 0], [.07, .03], [0, .03]], s_(12)), Y, 'metal', {at: [s * .27, .5, 0], m: rz(Math.PI / 2)});
      K.put(rbox(.03, .045, .045, .005, 1), Y, 'metal', {at: [s * .31, .5, 0]});
      if (!lite) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([s * (.27 - .14 * t), .46 - .13 * Math.sin(Math.PI * t), .045]); } K.put(tube(pts, .006, 4, false), CHROME, 'metal'); }
    }
    K.put(tube([[0, .34, .1], [0, .34, .21]], .06, s_(12)), TINT, 'metal');
    K.put(lathe([[0, -.03], [.08, -.03], [.085, 0], [.08, .03], [0, .03]], s_(12)), Y, 'metal', {at: [0, .34, .23], m: rx(Math.PI / 2)});
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; K.put(rbox(.03, .03, .03, .006, 1), '#8e908c', 'metal', {at: [Math.cos(a) * .17, .07, Math.sin(a) * .17]}); }
  }};

  // Two wheeled bins side by side: general waste in dark green, recycling in the copy's color.
  models.bins = {color: '#2f6ab0', foot: [1.45, .8, 1.15], build(K, lite) {
    const s_ = lod(lite);
    for (const [x, col, lidCol] of [[-.37, '#3f5148', '#2f3d36'], [.37, TINT, '#e7c54a']]) {
      K.put(rbox(.6, .92, .62, .07, lite ? 1 : 3), col, 'paint', {at: [x, .55, 0]});
      K.put(rbox(.66, .07, .7, .03, lite ? 1 : 2), lidCol, 'paint', {at: [x, 1.05, .02]});
      K.put(rbox(.3, .03, .05, .01, 1), lidCol, 'paint', {at: [x, 1.02, .37]});
      K.put(tube([[x - .3, 1.0, -.36], [x + .3, 1.0, -.36]], .025, s_(8)), DARK, 'metal');
      if (!lite) for (const dx of [-.22, 0, .22]) K.put(rbox(.04, .7, .02, .01, 1), col, 'paint', {at: [x + dx, .55, .315]});
      K.put(rbox(.3, .22, .01, .01, 1), '#f2efe4', 'paint', {at: [x, .78, .32]});
      K.put(torus(.07, .028, s_(14), 5), x > 0 ? '#2f8a4a' : '#6b6d6b', 'paint', {at: [x, .78, .328]});
      for (const s of [-1, 1]) {
        K.put(torus(.08, .035, s_(16), 6), TIRE, 'fabric', {at: [x + s * .26, .1, -.3], m: ry(Math.PI / 2)});
        K.put(lathe([[0, -.03], [.06, -.03], [.06, .03], [0, .03]], s_(10)), '#7d807f', 'metal', {at: [x + s * .26, .1, -.3], m: rz(Math.PI / 2)});
      }
      K.put(tube([[x - .28, .1, -.3], [x + .28, .1, -.3]], .012, 5), '#7d807f', 'metal');
    }
  }};

  // A walk-behind power tiller (耕耘機): engine, fuel tank, air filter, muffler, belt cover,
  // lugged wheels, long handlebars with grips and levers, and the rotary tiller under its hood.
  models.powerTiller = {color: '#c8462a', foot: [1.0, 2.3, 1.2], block: true, build(K, lite) {
    const s_ = lod(lite), Z = .25;
    K.put(rbox(.48, .4, .52, .06, lite ? 1 : 3), '#3a3c3b', 'metal', {at: [0, .78, .5 + Z]});
    if (!lite) for (let k = 0; k < 6; k++) K.put(rbox(.5, .02, .3, .005, 1), '#4a4c4b', 'metal', {at: [0, .66 + k * .05, .62 + Z]});
    K.put(lathe([[0, -.25], [.15, -.25], [.17, -.22], [.17, .22], [.15, .25], [0, .25]], s_(16)), TINT, 'metal', {at: [0, 1.1, .45 + Z], m: rz(Math.PI / 2)});
    K.put(lathe([[0, 0], [.04, 0], [.04, .05], [0, .05]], 8), DARK, 'metal', {at: [.1, 1.27, .45 + Z]});
    K.put(lathe([[0, 0], [.1, 0], [.11, .1], [.1, .16], [0, .17]], s_(14)), DARK, 'metal', {at: [-.18, .98, .78 + Z]});
    K.put(tube([[.2, .8, .7 + Z], [.32, .8, .7 + Z], [.32, .95, .55 + Z]], .045, s_(8)), '#6e6a64', 'metal');
    K.put(rbox(.04, .5, .62, .03, 1), TINT, 'metal', {at: [.27, .55, .18 + Z]});
    K.put(rbox(.32, .4, .3, .05, lite ? 1 : 2), TINT, 'metal', {at: [0, .42, .2 + Z]});
    for (const s of [-1, 1]) {
      K.put(torus(.29, .075, s_(28), lite ? 5 : 8, {sy: 1.3}), TIRE, 'fabric', {at: [s * .44, .37, .25 + Z], m: ry(Math.PI / 2)});
      K.put(lathe([[0, -.07], [.22, -.07], [.24, 0], [.22, .07], [0, .07]], s_(18)), TINT, 'metal', {at: [s * .44, .37, .25 + Z], m: rz(Math.PI / 2)});
      if (!lite) for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; K.put(rbox(.16, .05, .06, .01, 1), TIRE, 'fabric', {at: [s * .44, .37 + Math.sin(a) * .36, .25 + Z + Math.cos(a) * .36], m: rx(Math.PI / 2 - a + (k % 2 ? .4 : -.4))}); }
    }
    K.put(tube([[-.44, .37, .25 + Z], [.44, .37, .25 + Z]], .03, s_(8)), '#6e6a64', 'metal');
    for (const s of [-1, 1]) {
      K.put(tube(curve([[s * .12, .75, .15 + Z], [s * .2, .85, -.4 + Z], [s * .3, 1.0, -1.05 + Z], [s * .36, 1.04, -1.3 + Z]], 6), .02, s_(7)), '#4a4c4b', 'metal');
      K.put(tube([[s * .36, 1.04, -1.3 + Z], [s * .38, 1.05, -1.45 + Z]], .028, s_(8)), '#1e1f20', 'fabric');
      if (!lite) K.put(tube([[s * .33, 1.06, -1.2 + Z], [s * .27, 1.14, -1.32 + Z]], .008, 4), CHROME, 'metal');
    }
    K.put(tube([[-.26, .96, -.9 + Z], [.26, .96, -.9 + Z]], .016, s_(6)), '#4a4c4b', 'metal');
    K.put(rbox(.78, .05, .5, .03, 1), TINT, 'metal', {at: [0, .5, -.5 + Z], m: rx(.2)});
    for (const s of [-1, 1]) K.put(rbox(.03, .3, .48, .01, 1), TINT, 'metal', {at: [s * .38, .38, -.5 + Z]});
    if (!lite) for (let k = 0; k < 8; k++) { const x = -.32 + k * .09, a = k * 1.3; K.put(tube(curve([[x, .2, -.5 + Z], [x + .03, .2 + Math.sin(a) * .15, -.5 + Z + Math.cos(a) * .15], [x + .06, .2 + Math.sin(a + .5) * .2, -.5 + Z + Math.cos(a + .5) * .2]], 3), .01, 4, false), '#5a5c5b', 'metal'); }
  }};

  // A flat hand cart: a plank deck on a steel frame, four caster wheels and a U-shaped push handle.
  models.handcart = {color: '#4f6f8a', foot: [.8, 1.25, 1.0], build(K, lite) {
    const s_ = lod(lite);
    K.put(rbox(.72, .05, 1.12, .015, 1), '#a88a62', 'plank', {at: [0, .26, 0]});
    if (!lite) for (let k = 1; k < 6; k++) K.put(rbox(.72, .052, .006, .002, 1), '#7e6648', 'plank', {at: [0, .262, -.56 + k * .187]});
    for (const s of [-1, 1]) K.put(rbox(.03, .05, 1.14, .01, 1), TINT, 'metal', {at: [s * .35, .22, 0]});
    for (const [x, z] of [[-.28, .45], [.28, .45], [-.28, -.45], [.28, -.45]]) {
      K.put(rbox(.06, .1, .04, .01, 1), TINT, 'metal', {at: [x, .15, z]});
      K.put(torus(.06, .025, s_(14), 5), TIRE, 'fabric', {at: [x, .085, z], m: ry(Math.PI / 2)});
      K.put(lathe([[0, -.02], [.04, -.02], [.04, .02], [0, .02]], 8), '#c9cbcc', 'metal', {at: [x, .085, z], m: rz(Math.PI / 2)});
    }
    K.put(tube([[-.33, .27, -.56], [-.33, .95, -.66], [.33, .95, -.66], [.33, .27, -.56]], .016, s_(7), false), TINT, 'metal');
    K.put(tube([[-.2, .95, -.66], [.2, .95, -.66]], .022, s_(8)), '#1e1f20', 'fabric');
  }};

  // A life ring in orange with white bands, on a post by the quay, with its throwing line looped.
  models.lifeRing = {color: '#e8702a', foot: [.28, .28, 1.5], block: true, build(K, lite) {
    const s_ = lod(lite);
    K.put(rbox(.1, 1.55, .1, .02, 1), '#e9e6dc', 'metal', {at: [0, .775, 0]});
    for (const y of [.25, .55]) K.put(rbox(.104, .12, .104, .02, 1), '#c7342b', 'metal', {at: [0, y, 0]});
    K.put(rbox(.04, .06, .14, .01, 1), '#8e908c', 'metal', {at: [0, 1.42, .08]});
    K.put(torus(.29, .065, s_(32), lite ? 5 : 10), TINT, 'fabric', {at: [0, 1.12, .12]});
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + Math.PI / 4; K.put(rbox(.14, .07, .15, .03, 1), '#f4f2ec', 'fabric', {at: [Math.cos(a) * .29, 1.12 + Math.sin(a) * .29, .12], m: rz(a + Math.PI / 2)}); }
    if (!lite) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; pts.push([Math.cos(a) * .36, 1.12 + Math.sin(a) * .36, .12 + .01 * Math.sin(a * 8)]); } K.put(tube(pts, .008, 4, false), '#e9e2c8', 'fabric'); }
  }};

  // A coil of mooring rope lying flat: stacked turns and a loose end.
  models.ropeCoil = {color: '#2f6a6a', build(K, lite) {
    const s_ = lod(lite);
    for (let k = 0; k < 4; k++) K.put(torus(.3 - k * .035, .03, s_(26), lite ? 4 : 6), TINT, 'fabric', {at: [0, .03 + k * .052, 0], m: rx(Math.PI / 2)});
    K.put(tube(curve([[.27, .2, 0], [.4, .1, .15], [.55, .03, .1], [.75, .03, .3]], 6), .03, s_(6)), TINT, 'fabric');
  }};

  // A scarecrow: a pole and crossbar dressed in an old shirt, straw spilling from the cuffs,
  // a straw head with a painted face and a conical bamboo hat (斗笠).
  models.scarecrow = {color: '#3f6fa0', build(K, lite) {
    const s_ = lod(lite), STRAW = '#cdb26a';
    K.put(tube([[0, 0, 0], [0, 1.95, 0]], .03, s_(6)), '#7a5a3a', 'wood');
    K.put(tube([[-.62, 1.38, 0], [.62, 1.38, 0]], .025, s_(6)), '#7a5a3a', 'wood');
    K.put(rbox(.46, .58, .22, .08, lite ? 1 : 3), TINT, 'fabric', {at: [0, 1.14, 0]});
    K.put(tube([[-.55, 1.38, 0], [.55, 1.38, 0]], .075, s_(10)), TINT, 'fabric');
    if (!lite) for (let k = 0; k < 4; k++) K.put(rbox(.03, .03, .02, .01, 1), '#e9e6dc', 'fabric', {at: [0, 1.32 - k * .13, .112]});
    for (const s of [-1, 1]) for (let k = 0; k < (lite ? 2 : 6); k++) { const a = k * 1.1; K.put(tube([[s * .58, 1.38, 0], [s * (.7 + .05 * Math.cos(a)), 1.3 + .1 * Math.sin(a), .06 * Math.sin(a * 2)]], .012, 3), STRAW, 'grain'); }
    for (let k = 0; k < (lite ? 3 : 10); k++) { const a = k / 10 * TAU; K.put(tube([[Math.cos(a) * .15, .88, Math.sin(a) * .08], [Math.cos(a) * .2, .72, Math.sin(a) * .12]], .012, 3), STRAW, 'grain'); }
    K.put(blob(.14, .16, .13, s_(16), 8), '#d9c58a', 'fabric', {at: [0, 1.62, 0]});
    for (const s of [-1, 1]) K.put(blob(.018, .022, .01, 8, 4), '#2b2d2c', 'fabric', {at: [s * .05, 1.65, .125]});
    K.put(tube(curve([[-.05, 1.57, .12], [0, 1.55, .13], [.05, 1.57, .12]], 4), .007, 4), '#8a2a20', 'fabric');
    K.put(lathe([[0, .2], [.04, .19], [.4, .01], [.41, 0], [.38, -.005], [0, .02]], s_(20)), '#cdb47a', 'grain', {at: [0, 1.7, 0]});
  }};

  // A laundry rack (曬衣架): two A-frame stands, a steel pole and a line of clothes on hangers.
  models.laundryRack = {color: '#c9ccce', foot: [2.7, .7, 1.8], build(K, lite, o) {
    const s_ = lod(lite), CL = ['#e9e6dc', '#3f6fa0', '#c7342b', '#f2d36b', '#4f8a5a', '#d98aa0', '#2f3a4a', '#efe9dd', '#8a6a4a'];
    for (const x of [-1.2, 1.2]) { K.put(tube([[x, 0, -.32], [x, 1.78, 0], [x, 0, .32]], .018, s_(6), false), TINT, 'metal'); }
    K.put(tube([[-1.3, 1.78, 0], [1.3, 1.78, 0]], .022, s_(8)), TINT, 'metal');
    const v = o.v || 0;
    for (let k = 0; k < (lite ? 5 : 8); k++) {
      const x = -1.0 + k * (lite ? .5 : .29), col = CL[(k * 5 + v * 3) % CL.length], kind = (k + v) % 3;
      if (!lite) K.put(tube([[x, 1.8, 0], [x, 1.7, 0]], .005, 3), '#8e908c', 'metal');
      if (kind === 0) { K.put(rbox(.36, .5, .02, .02, 1), col, 'fabric', {at: [x, 1.42, 0]}); for (const s of [-1, 1]) K.put(rbox(.12, .22, .02, .02, 1), col, 'fabric', {at: [x + s * .22, 1.56, 0], m: rz(s * .5)}); }
      else if (kind === 1) K.put(rbox(.3, .62, .015, .01, 1), col, 'fabric', {at: [x, 1.38, 0]});
      else for (const s of [-1, 1]) K.put(rbox(.13, .78, .02, .02, 1), col, 'fabric', {at: [x + s * .075, 1.3, 0]});
    }
  }};

  // A solar water heater: a bank of glass collector tubes sloping up to the storage drum, on a frame
  // that stands the whole thing clear of the roof deck. The commonest thing on a Taiwanese roof.
  models.solarHeater = {color: '#d9d6cc', foot: [2.1, 1.5, 1.3], build(K, lite, o) {
    const s_ = lod(lite), n = lite ? 6 : 12;
    for (const sx of [-.95, .95]) {
      K.put(tube([[sx, 0, .62], [sx, .46, .62]], .028, s_(6)), '#7c837f', 'metal');
      K.put(tube([[sx, 0, -.52], [sx, 1.06, -.52]], .028, s_(6)), '#7c837f', 'metal');
      K.put(tube([[sx, .46, .62], [sx, 1.06, -.52]], .024, s_(6)), '#7c837f', 'metal');
    }
    K.put(tube([[-.95, 1.06, -.52], [.95, 1.06, -.52]], .026, s_(6)), '#7c837f', 'metal');
    // The drum, lagged and capped, lying across the top of the frame.
    K.put(lathe([[0, -.52], [.21, -.52], [.23, -.5], [.23, .5], [.21, .52], [0, .52]], s_(20)), TINT, 'metal', {at: [0, 1.28, -.52], m: rz(Math.PI / 2)});
    for (const sx of [-.86, .86]) K.put(torus(.225, .018, s_(20), 4), '#b7b3a8', 'metal', {at: [sx, 1.28, -.52], m: ry(Math.PI / 2)});
    // Collector tubes running from the drum down to the lower rail.
    for (let k = 0; k < n; k++) {
      const x = -.84 + k * (1.68 / (n - 1));
      K.put(tube([[x, .52, .6], [x, 1.16, -.38]], .032, s_(8)), '#2f4450', 'glass');
    }
    K.put(tube([[-.95, .5, .6], [.95, .5, .6]], .022, s_(6)), '#7c837f', 'metal');
    if (!lite) for (const [a, b] of [[[.3, 1.12, -.72], [.3, .4, -.95]], [[-.3, 1.12, -.72], [-.3, .5, -.95]]])
      K.put(tube(curve([a, [a[0], (a[1] + b[1]) / 2, -.92], b], 3), .016, 6, false), '#cfccc2', 'metal');
  }};

  // A fish-bone television aerial on a guyed mast, with a small dish clamped below it.
  models.roofAerial = {color: '#b4b7b2', foot: [1.3, 1.3, 1.3], build(K, lite, o) {
    const s_ = lod(lite), H = 2.6;
    K.put(tube([[0, 0, 0], [0, H, 0]], .026, s_(6)), TINT, 'metal');
    for (const [dx, dz] of [[-.42, .36], [.42, .36], [0, -.5]]) {
      K.put(rbox(.16, .04, .16, .01, 1), '#8a8d88', 'metal', {at: [dx, .02, dz]});
      K.put(tube([[dx, .04, dz], [0, H * .62, 0]], .009, s_(4)), '#9fa29d', 'metal');
    }
    // The elements: a long reflector low down, then shorter directors up the mast.
    for (let k = 0; k < (lite ? 4 : 7); k++) {
      const y = H * .55 + k * (H * .42 / (lite ? 4 : 7)), half = .56 - k * .055;
      K.put(tube([[-half, y, 0], [half, y, 0]], .011, s_(4)), TINT, 'metal');
      if (!lite && k % 2 === 0) for (const s of [-1, 1]) K.put(tube([[s * half, y, 0], [s * half, y, -.1]], .009, 4), TINT, 'metal');
    }
    K.put(lathe([[0, 0], [.12, .012], [.22, .05], [.3, .11], [.3, .13], [.21, .07], [.11, .03], [0, .015]], s_(20)),
      '#ded9cc', 'metal', {at: [.34, 1.06, .1], m: mm(ry(-.6), rx(1.15))});
    K.put(tube([[.34, 1.06, .1], [.34, 1.3, -.08]], .012, s_(4)), '#b0aca2', 'metal');
    K.put(rbox(.07, .07, .07, .015, 1), '#4a4d4a', 'metal', {at: [.34, 1.33, -.09]});
    K.put(tube([[0, .95, 0], [.34, 1.0, .06]], .014, s_(4)), '#8a8d88', 'metal');
  }};

  // A stack of rice straw (稻草堆) round a center pole, with sheaves leaning at its foot.
  models.strawStack = {color: '#c9a85a', foot: [2.2, 2.2, 2], block: true, build(K, lite) {
    const s_ = lod(lite);
    K.put(blob(1, 1.05, 1, s_(22), lite ? 7 : 12, ([x, y, z]) => { const a = Math.atan2(z, x), w = 1 + .05 * Math.sin(a * 7) + .04 * Math.sin(y * 9); return [x * w * (y > 0 ? 1 - .25 * y : 1), Math.max(-.4, y), z * w * (y > 0 ? 1 - .25 * y : 1)]; }), TINT, 'grain', {at: [0, .42, 0]});
    K.put(blob(.38, .3, .38, s_(14), 6), '#a88a48', 'grain', {at: [0, 1.38, 0]});
    K.put(tube([[0, 1.3, 0], [0, 1.9, 0]], .03, 5), '#7a5a3a', 'wood');
    if (!lite) for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + .3; K.put(rbox(.16, .6, .16, .06, 1), '#d4b56a', 'grain', {at: [Math.cos(a) * 1.08, .27, Math.sin(a) * 1.08], m: mm(ry(-a), rz(.35))}); }
  }};

  // An irrigation sluice gate (水門): concrete posts and beam, a steel plate, a threaded stem and a handwheel.
  models.irrigationGate = {color: '#56606a', foot: [1.45, .42, 1.7], block: true, build(K, lite) {
    const s_ = lod(lite), CON = '#b5b2a8';
    for (const s of [-1, 1]) K.put(rbox(.26, 1.4, .32, .02, 1), CON, 'stone', {at: [s * .56, .7, 0]});
    K.put(rbox(1.38, .2, .32, .02, 1), CON, 'stone', {at: [0, 1.4, 0]});
    K.put(rbox(.86, .9, .04, .01, 1), TINT, 'metal', {at: [0, .5, .02]});
    if (!lite) for (let k = 0; k < 4; k++) K.put(rbox(.86, .03, .05, .005, 1), '#4a525a', 'metal', {at: [0, .15 + k * .25, .04]});
    K.put(tube([[0, .9, .02], [0, 1.95, .02]], .025, s_(8)), '#8e908c', 'metal');
    K.put(rbox(.24, .14, .24, .02, 1), '#4a525a', 'metal', {at: [0, 1.57, .02]});
    K.put(torus(.22, .018, s_(24), 5), '#c7342b', 'metal', {at: [0, 1.8, .02], m: rx(Math.PI / 2)});
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; K.put(tube([[0, 1.8, .02], [Math.cos(a) * .21, 1.8, .02 + Math.sin(a) * .21]], .01, 4), '#c7342b', 'metal'); }
  }};

  // A bus stop: a shelter with a curved roof, a glass back, a slatted bench, an ad panel at one
  // end and the stop's sign on its own pole. The sign plate faces +z at (1.75, 2.45, .62).
  models.busStop = {color: '#2f6a8a', foot: [3.0, .55, 1.2], build(K, lite) {
    const s_ = lod(lite);
    for (const x of [-1.4, 1.4]) for (const z of [-.25]) K.put(tube([[x, 0, z], [x, 2.42, z], [x, 2.5, z + .5]], .045, s_(8), false), '#9aa0a0', 'metal');
    K.put(rbox(3.2, .07, 1.55, .03, lite ? 1 : 2), TINT, 'metal', {at: [0, 2.5, .38], m: rx(-.06)});
    K.put(rbox(3.22, .12, .04, .01, 1), '#e9e6dc', 'metal', {at: [0, 2.48, 1.16]});
    K.put(rbox(2.72, 1.5, .02, .01, 1), '#a9c4c8', 'glass', {at: [0, 1.28, -.27]});
    K.put(rbox(2.76, .05, .05, .01, 1), '#9aa0a0', 'metal', {at: [0, 2.03, -.27]});
    for (let k = 0; k < 3; k++) K.put(rbox(2.2, .035, .09, .01, 1), '#b48a5a', 'grain', {at: [0, .46, -.06 - k * .1]});
    for (const x of [-.95, .95]) K.put(rbox(.05, .44, .3, .01, 1), '#6e7272', 'metal', {at: [x, .22, -.15]});
    K.put(rbox(.05, 1.7, .95, .02, 1), '#9aa0a0', 'metal', {at: [1.42, 1.22, .22]});
    K.put(rbox(.06, 1.4, .8, .01, 1), '#efe7d6', 'paint', {at: [1.42, 1.25, .22]});
    K.put(rbox(.065, .5, .62, .01, 1), '#e0a43a', 'paint', {at: [1.42, 1.5, .22]});
    K.put(tube([[1.75, 0, .6], [1.75, 2.75, .6]], .035, s_(8)), '#9aa0a0', 'metal');
    K.put(rbox(.6, .34, .03, .01, 1), TINT, 'metal', {at: [1.75, 2.45, .6]});
    K.put(rbox(.34, .5, .025, .01, 1), '#f2efe4', 'metal', {at: [1.75, 1.6, .6]});
  }};

  // A drinks vending machine: a body in the copy's color, a lit window with three shelves of cans
  // and bottles, a selection button under each, a coin panel and a pick-up flap.
  models.vendingMachine = {color: '#c7342b', foot: [1.0, .75, 1.85], block: true, build(K, lite) {
    const s_ = lod(lite), DRINK = ['#e9e6dc', '#2f6ab0', '#d9862a', '#3f8a5a', '#c7342b', '#f2d36b', '#7a4a8a', '#2b2d2c'];
    K.put(rbox(.98, 1.82, .72, .03, lite ? 1 : 3), TINT, 'paint', {at: [0, .91, 0]});
    K.put(rbox(.68, .98, .02, .01, 1), '#f4f6f2', 'lamp', {at: [-.1, 1.2, .361]});
    for (let r = 0; r < 3; r++) {
      const y = .86 + r * .32;
      K.put(rbox(.66, .015, .03, .005, 1), '#9aa0a0', 'metal', {at: [-.1, y - .02, .37]});
      for (let k = 0; k < 8; k++) {
        const x = -.4 + k * .086, col = DRINK[(k * 3 + r * 5) % DRINK.length];
        if (lite) K.put(rbox(.06, .18, .02, .01, 1), col, 'paint', {at: [x, y + .09, .372]});
        else { K.put(lathe([[0, 0], [.028, 0], [.03, .02], [.03, .14], [.016, .19], [.012, .21], [0, .21]], 8), col, 'paint', {at: [x, y, .345]}); K.put(rbox(.04, .018, .012, .004, 1), '#f2d36b', 'lamp', {at: [x, y - .06, .372]}); }
      }
    }
    K.put(rbox(.2, .6, .02, .01, 1), '#2b2d2c', 'metal', {at: [.36, 1.2, .361]});
    K.put(rbox(.06, .1, .012, .004, 1), '#c9ccce', 'metal', {at: [.36, 1.36, .372]});
    K.put(rbox(.12, .05, .012, .004, 1), '#3fbf6a', 'lamp', {at: [.36, 1.2, .372]});
    K.put(rbox(.7, .18, .03, .01, 1), '#2b2d2c', 'metal', {at: [-.05, .3, .37]});
    K.put(rbox(.98, .18, .74, .02, 1), '#f2efe4', 'paint', {at: [0, 1.85, 0]});
    K.put(rbox(.98, .06, .74, .01, 1), '#5a5c5b', 'metal', {at: [0, .03, 0]});
  }};

  // ---------- Placing ----------

  // Draw model `name` at (x, z) facing heading. o.color tints it; o.w/d/h/r size it; o.y lifts it.
  // With the world's instancing the model is stored once and placed as a copy.
  function place(api, name, x, z, heading = 0, o = {}) {
    const m = models[name];
    if (!m) throw Error('Unknown model ' + name);
    // Sizes are rounded so that copies of nearly the same size share one stored model.
    o = {...o};
    if (o.s !== undefined) o.s = Math.round(o.s * 10) / 10;
    for (const k of ['w', 'd', 'h', 'r']) if (o[k] !== undefined) o[k] = Math.round(o[k] * 20) / 20;
    const size = ['w', 'd', 'h', 'r', 's', 'legs', 'taxi', 'lamps', 't', 'v'].filter(k => o[k] !== undefined).map(k => k + o[k]).join(','), key = name + (size ? ':' + size : '');
    const color = o.color || m.color, lean = name === 'bicycle' ? rz(.07) : null;
    const inside = api.capturing?.();
    if (inside) {
      // Part of a larger model being captured: draw straight into it, at that model's detail.
      m.build(kit(api, {x, y: o.y, z, ry: heading, m: lean, color, roof: o.roof}), inside === 'lite', o);
      return;
    }
    if (api.model && api.instance) {
      api.model(key, lite => m.build(kit(api, {proto: true, m: lean}), lite, o), {near: o.near || m.near, far: o.far || m.far});
      api.instance(key, x, o.y || 0, z, heading, color, o.roof);
    } else m.build(kit(api, {x, y: o.y, z, ry: heading, m: lean, color, roof: o.roof}), false, o);
    const foot = m.foot || (o.w ? [o.w, o.d, o.h] : o.r ? [o.r * 1.6, o.r * 1.6, .76] : null);
    if (foot && !o.noFoot) (m.block ? api.block : api.solid || api.block)(x, z, foot[0], foot[1], heading, foot[2]);
  }

  window.harborProps = {place, models, parts: {rbox, tube, lathe, torus, blob, curve, kit, bendY, smooth, loft, superRing, rx, ry, rz, mm, TINT}};
})();
