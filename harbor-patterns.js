// Surface patterns for the village: twelve tileable grayscale images packed four to a texture, one in
// each color channel. The shader picks a pattern by material and uses it both as a brightness map
// over the vertex color and as a height map for small relief.
//   texture 0: brick courses, square floor tiles, barrel roof tiles, plaster
//   texture 1: asphalt, grass, sand, wooden planks
//   texture 2: corrugated sheet metal, fur and hair strands, feathers, leaves
(function (root) {
  'use strict';

  function patterns(N = 512) {
    let seed = 20261205;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const hash = (a, b) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) >>> 0; h = Math.imul(h ^ h >>> 13, 1274126177) >>> 0; return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    // Value noise that repeats across the tile: `px` and `py` lattice cells per tile.
    function lattice(px, py, salt) {
      const L = new Float32Array(px * py);
      for (let i = 0; i < L.length; i++) L[i] = hash(i + salt * 7919, salt);
      return (u, v) => {
        const x = u * px, y = v * py, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
        const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        const a = ((i % px) + px) % px, b = (a + 1) % px, c = ((j % py) + py) % py, d = (c + 1) % py;
        const top = L[c * px + a] + (L[c * px + b] - L[c * px + a]) * sx, bot = L[d * px + a] + (L[d * px + b] - L[d * px + a]) * sx;
        return top + (bot - top) * sy;
      };
    }
    function fbm(px, py, octaves, salt) {
      const layers = Array.from({length: octaves}, (_, k) => lattice(px << k, py << k, salt + k));
      return (u, v) => { let s = 0, w = .5, t = 0; for (const f of layers) { s += f(u, v) * w; t += w; w *= .5; } return s / t; };
    }
    const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    // One pattern computed pixel by pixel.
    function field(f) {
      const out = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[y * N + x] = clamp(f((x + .5) / N, (y + .5) / N, x, y));
      return out;
    }
    // One pattern drawn with strokes on a canvas; every stroke is repeated across the tile edges.
    function drawn(paint) {
      const c = document.createElement('canvas'); c.width = c.height = N;
      const g = c.getContext('2d');
      // Draw a stroke centered near (x, y) with reach r, again on the far side of any edge it crosses.
      const wrap = (x, y, r, draw) => {
        for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
          if (x + ox < -r || x + ox > N + r || y + oy < -r || y + oy > N + r) continue;
          g.save(); g.translate(ox, oy); draw(); g.restore();
        }
      };
      const gray = (v, a = 1) => `rgba(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0},${a})`;
      paint(g, wrap, gray);
      const d = g.getImageData(0, 0, N, N).data, out = new Float32Array(N * N);
      for (let i = 0; i < out.length; i++) out[i] = d[i * 4] / 255;
      return out;
    }

    // Brick courses: four bricks across, eight courses up, half-bond, with light mortar joints.
    const brickGrain = fbm(16, 16, 3, 11);
    const brick = field((u, v, px, py) => {
      const row = Math.floor(v * 8), fu = u * 4 + (row % 2) * .5, col = Math.floor(fu) % 4;
      const lu = fu - Math.floor(fu), lv = v * 8 - row;
      const eu = Math.min(lu, 1 - lu) * 128, ev = Math.min(lv, 1 - lv) * 64;
      const inside = smooth(2.2, 4, Math.min(eu, ev * 1.1));
      const tone = .5 + .38 * hash(col + 17, row) + .14 * (brickGrain(u, v) - .5) + .08 * (hash(px, py) - .5);
      const bevel = .82 + .18 * smooth(3, 9, Math.min(eu, ev));
      return .08 + .05 * hash(py, px) + (tone * bevel - .08) * inside;
    });
    // Square floor tiles, four by four, with a fine speckle and narrow grout lines.
    const tiles = field((u, v, px, py) => {
      const fu = u * 4, fv = v * 4, i = Math.floor(fu), j = Math.floor(fv);
      const e = Math.min(fu - i, 1 - fu + i, fv - j, 1 - fv + j) * 128;
      const inside = smooth(1.5, 3.2, e);
      const tone = .62 + .22 * hash(i + 41, j + 3) + .07 * (hash(px * 3, py) - .5) + (hash(px, py * 5) > .985 ? .12 : 0);
      return .12 + (tone - .12) * inside;
    });
    // Barrel roof tiles: eight rounded runs across, four overlapping courses down the slope.
    const roof = field((u, v, px, py) => {
      const fu = u * 8, i = Math.floor(fu), x = (fu - i) * 2 - 1, course = Math.floor(v * 4), lv = v * 4 - course;
      const cap = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / .78, 2)));
      const pan = .22 + .12 * (1 - Math.sqrt(Math.max(0, 1 - x * x)));
      const h = Math.max(cap, pan), lip = .5 + .5 * smooth(0, .22, lv);
      const tone = .82 + .3 * (hash(i + 5, course + 9) - .5) + .05 * (hash(px, py) - .5);
      return (.18 + .78 * h) * lip * tone;
    });
    // Plaster: broad blotches, a fine grain and the odd hairline crack.
    const blot = fbm(4, 4, 4, 23), crackA = fbm(3, 3, 4, 29);
    const plaster = field((u, v, px, py) => {
      const c = Math.abs(crackA(u, v) - .5), crack = 1 - smooth(.002, .009, c);
      return .58 + .5 * (blot(u, v) - .5) + .07 * (hash(px, py) - .5) - .28 * crack * smooth(.45, .6, blot(v, u));
    });

    // Asphalt: dark binder with pale aggregate, patched and cracked.
    const patch = fbm(3, 3, 3, 31), stones = lattice(170, 170, 37), crackB = fbm(4, 4, 4, 41);
    const asphalt = field((u, v, px, py) => {
      const s = stones(u, v), grain = hash(px, py);
      let t = .48 + .16 * (patch(u, v) - .5) + (s > .78 ? .28 * smooth(.78, .86, s) : 0) - (s < .16 ? .12 : 0) + .1 * (grain - .5);
      if (Math.abs(crackB(u, v) - .5) < .0045 && patch(v, u) > .55) t *= .4;
      return t;
    });
    // Grass seen from above: short blades over patches of bare soil.
    const grass = drawn((g, wrap, gray) => {
      g.fillStyle = gray(.3); g.fillRect(0, 0, N, N);
      for (let k = 0; k < 260; k++) {
        const x = rand() * N, y = rand() * N, r = 6 + rand() * 26, v = .22 + rand() * .2, q = r * (.5 + rand() * .5), a = rand() * 3;
        wrap(x, y, r, () => { g.fillStyle = gray(v, .5); g.beginPath(); g.ellipse(x, y, r, q, a, 0, 7); g.fill(); });
      }
      for (let k = 0; k < 15000; k++) {
        const x = rand() * N, y = rand() * N, a = rand() * Math.PI * 2, l = 3 + rand() * 9, v = .45 + rand() * .55, w = .8 + rand() * 1.1;
        wrap(x, y, l, () => { g.strokeStyle = gray(v, .85); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); });
      }
    });
    // Sand: loose grains, wind ripples and a few shell bits.
    const ripple = fbm(4, 4, 3, 43);
    const sand = field((u, v, px, py) => {
      const r = Math.sin((v + .09 * ripple(u, v)) * Math.PI * 2 * 9);
      const h = hash(px, py);
      return .6 + .16 * (h - .5) + .07 * r + (h > .993 ? .3 : 0) - (h < .006 ? .25 : 0);
    });
    // Wooden planks: four boards across, each with its own tone, grain and a butt joint.
    const grainW = fbm(4, 2, 3, 47), fibers = lattice(96, 6, 53);
    const planks = field((u, v, px, py) => {
      const fu = u * 4, i = Math.floor(fu), lu = fu - i, joint = hash(i + 61, 3);
      const seam = Math.min(lu, 1 - lu) * 128, butt = Math.abs(((v - joint + 1) % 1) - .5);
      const fiber = Math.sin((lu * 22 + 4 * grainW(u, v)) * Math.PI) * .5 + .5;
      let t = .5 + .28 * hash(i + 71, 9) + .14 * (fiber - .5) + .12 * (fibers(u, v) - .5);
      t *= smooth(1, 2.6, seam);
      if (butt > .4985) t *= .35;
      return t;
    });

    // Corrugated sheet: sixteen ridges across, with rust runs that start at the top of the sheet.
    const rust = fbm(16, 2, 3, 59);
    const corrugated = field((u, v, px, py) => {
      const ridge = .5 + .5 * Math.sin(u * Math.PI * 2 * 16);
      const r = smooth(.55, .75, rust(u, v)) * (.6 + .4 * Math.sin(v * Math.PI * 2));
      return .3 + .55 * ridge - .32 * r + .04 * (hash(px, py) - .5);
    });
    // Fur and hair: fine strands lying mostly one way.
    const strands = drawn((g, wrap, gray) => {
      g.fillStyle = gray(.5); g.fillRect(0, 0, N, N);
      for (let k = 0; k < 9000; k++) {
        const x = rand() * N, y = rand() * N, a = Math.PI / 2 + (rand() - .5) * .55, l = 10 + rand() * 22, v = .18 + rand() * .8, w = .7 + rand() * .9, bend = (rand() - .5) * 4;
        wrap(x, y, l, () => { g.strokeStyle = gray(v, .55); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + bend, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); });
      }
    });
    // Feathers: overlapping rows, each feather with a pale shaft and barbs.
    const feathers = drawn((g, wrap, gray) => {
      g.fillStyle = gray(.35); g.fillRect(0, 0, N, N);
      for (let row = -1; row < 9; row++) for (let k = 0; k < 8; k++) {
        const cx = k * 64 + (row % 2 ? 32 : 0), cy = row * 64 + 20, tone = .5 + rand() * .3;
        wrap(cx, cy, 50, () => {
          g.fillStyle = gray(tone); g.strokeStyle = gray(tone * .55); g.lineWidth = 2;
          g.beginPath(); g.ellipse(cx, cy, 30, 46, 0, 0, 7); g.fill(); g.stroke();
          g.strokeStyle = gray(tone * .72, .7); g.lineWidth = 1;
          for (let y = cy - 38; y < cy + 40; y += 4) { g.beginPath(); g.moveTo(cx, y); g.lineTo(cx - 24, y + 14); g.moveTo(cx, y); g.lineTo(cx + 24, y + 14); g.stroke(); }
          g.strokeStyle = gray(Math.min(1, tone + .35)); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, cy - 44); g.lineTo(cx, cy + 44); g.stroke();
        });
      }
    });
    // Leaves: a dense layer of small leaves over dark gaps.
    const leaves = drawn((g, wrap, gray) => {
      g.fillStyle = gray(.1); g.fillRect(0, 0, N, N);
      for (let k = 0; k < 2600; k++) {
        const x = rand() * N, y = rand() * N, a = rand() * Math.PI * 2, l = 7 + rand() * 9, w = l * (.35 + rand() * .15), v = .35 + rand() * .65;
        wrap(x, y, l, () => {
          g.save(); g.translate(x, y); g.rotate(a);
          g.fillStyle = gray(v); g.beginPath(); g.ellipse(0, 0, w, l, 0, 0, 7); g.fill();
          g.strokeStyle = gray(v * .7); g.lineWidth = .8; g.beginPath(); g.moveTo(0, -l); g.lineTo(0, l); g.stroke();
          g.restore();
        });
      }
    });

    const pack = list => {
      const out = new Uint8Array(N * N * 4);
      for (let i = 0; i < N * N; i++) for (let c = 0; c < 4; c++) out[i * 4 + c] = Math.round(list[c][i] * 255);
      return out;
    };
    return [pack([brick, tiles, roof, plaster]), pack([asphalt, grass, sand, planks]), pack([corrugated, strands, feathers, leaves])];
  }
  root.harborPatterns = patterns;
})(typeof window !== 'undefined' ? window : globalThis);
