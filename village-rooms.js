// Furniture and wall decoration for every room the player can walk into.
// Each piece is a model drawn once and placed as a copy (harbor-props.js). The rooms are furnished last,
// after everything else is built, so that the planner can see what already stands in each room: it reads
// the solid walls, the doorways and windows, the existing furniture, and the posts where people stand,
// then sets furniture against free stretches of solid wall and hangs boards, posters and pictures at eye
// height where nothing tall stands in front. The posts, the doorways and the straight paths between them
// stay clear. Placement draws from its own random stream per room, so nothing else in the village moves.
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;

  // ---------- Models: furniture (x right, y up, the front facing +z, the back at z = -d/2) ----------
  function addModels() {
    const HP = root.harborProps;
    if (!HP || HP.models.cabinet) return;
    const {rbox, tube, lathe, torus, blob, rx, TINT} = HP.parts, M = HP.models;
    const lo = lite => lite ? 1 : 2;
    // A low sideboard with two doors, round knobs and a few things on top.
    M.cabinet = {color: '#8a5b3c', foot: [1.2, .45, .8], build(K, lite) {
      K.put(rbox(1.2, .72, .45, .015, lo(lite)), TINT, 'grain', {at: [0, .42, 0]});
      K.put(rbox(1.24, .04, .48, .01, 1), TINT, 'grain', {at: [0, .8, 0]});
      K.put(rbox(1.16, .06, .41, .01, 1), '#3a2c22', 'wood', {at: [0, .03, 0]});
      for (const x of [-.29, .29]) { K.put(rbox(.54, .6, .02, .01, 1), TINT, 'grain', {at: [x, .43, .226]}); K.put(lathe([[0, 0], [.014, 0], [.016, .02], [0, .03]], 8), '#c8b27a', 'metal', {at: [x + (x < 0 ? .22 : -.22), .5, .235], m: rx(Math.PI / 2)}); }
      if (!lite) {
        K.put(lathe([[0, 0], [.07, 0], [.09, .08], [.06, .22], [.03, .3], [.035, .32], [0, .32]], 14), '#3f6c8e', 'paint', {at: [-.38, .82, 0]});
        for (let k = 0; k < 3; k++) K.put(rbox(.22, .03, .3, .005, 1), ['#c9b48a', '#8f3a2e', '#e9e4d6'][k], 'paint', {at: [.3, .835 + k * .03, -.02]});
      }
    }};
    // A tall bookcase with five shelves of books in mixed colors and heights.
    const BOOKS = ['#8f3a2e', '#2f5f8a', '#d9b24a', '#3f7a52', '#e9e4d6', '#5b3a6e', '#c76a3a', '#2b2d2c', '#9fb4c4', '#b8484a'];
    M.bookcase = {color: '#7a5236', foot: [.9, .32, 1.9], build(K, lite) {
      for (const x of [-.44, .44]) K.put(rbox(.03, 1.9, .32, .006, 1), TINT, 'grain', {at: [x, .95, 0]});
      K.put(rbox(.9, 1.9, .015, .004, 1), TINT, 'grain', {at: [0, .95, -.155]});
      for (let r = 0; r < 6; r++) K.put(rbox(.88, .025, .3, .005, 1), TINT, 'grain', {at: [0, .04 + r * .37, 0]});
      for (let r = 0; r < 5; r++) {
        let x = -.41;
        for (let k = 0; x < .4; k++) {
          const w = .025 + ((k * 7 + r * 3) % 5) * .008, h = .2 + ((k * 5 + r) % 4) * .03, col = BOOKS[(k * 3 + r * 7) % BOOKS.length];
          if ((k + r) % 9 !== 8) K.put(rbox(w, h, .22, .003, 1), col, 'paint', {at: [x + w / 2, .055 + r * .37 + h / 2, .01]});
          x += w + .004;
          if (lite && k > 4) break;
        }
      }
    }};
    // A three-seat sofa: base, back, arms, cushions and short legs.
    M.sofa = {color: '#4f7a8a', foot: [1.8, .82, .8], build(K, lite) {
      const k = lo(lite);
      K.put(rbox(1.8, .26, .8, .05, k), TINT, 'fabric', {at: [0, .26, 0]});
      K.put(rbox(1.8, .5, .2, .07, k), TINT, 'fabric', {at: [0, .62, -.3]});
      for (const x of [-.82, .82]) K.put(rbox(.16, .34, .8, .06, k), TINT, 'fabric', {at: [x, .52, 0]});
      for (const x of [-.48, 0, .48]) K.put(rbox(.48, .12, .6, .05, k), TINT, 'fabric', {at: [x, .44, .07]});
      if (!lite) for (const x of [-.55, .5]) K.put(rbox(.36, .32, .1, .06, 2), x < 0 ? '#e9c46a' : '#e8e2d2', 'fabric', {at: [x, .66, -.16], m: rx(-.2)});
      for (const [x, z] of [[-.8, -.32], [.8, -.32], [-.8, .32], [.8, .32]]) K.put(rbox(.05, .13, .05, .01, 1), '#3a2c22', 'wood', {at: [x, .065, z]});
    }};
    // A table lamp on a round side table.
    M.sideTable = {color: '#8a5b3c', foot: [.46, .46, .56], build(K, lite) {
      K.put(lathe([[0, .53], [.23, .53], [.23, .56], [0, .56]], lite ? 10 : 24), TINT, 'grain');
      K.put(lathe([[0, 0], [.13, 0], [.13, .02], [.03, .04], [.025, .53], [0, .53]], lite ? 8 : 16), TINT, 'grain');
      K.put(lathe([[0, .56], [.06, .56], [.03, .62], [.015, .78], [0, .78]], 12), '#d8cfb8', 'paint');
      K.put(lathe([[.07, .76], [.15, .76], [.1, .96], [.07, .96]], 16), '#f3ead2', 'lamp');
    }};
    // A low TV cabinet with a flat television and a remote.
    M.tvStand = {color: '#6f4a33', foot: [1.4, .42, .5], build(K, lite) {
      K.put(rbox(1.4, .46, .42, .012, lo(lite)), TINT, 'grain', {at: [0, .25, 0]});
      for (const x of [-.35, .35]) K.put(rbox(.62, .3, .02, .006, 1), '#3a2c22', 'wood', {at: [x, .25, .21]});
      K.put(rbox(1.0, .6, .05, .01, 1), '#1d1f20', 'metal', {at: [0, .86, -.06]});
      K.put(rbox(.94, .54, .01, .004, 1), '#2d3a44', 'glass', {at: [0, .86, -.03]});
      K.put(rbox(.3, .03, .16, .006, 1), '#1d1f20', 'metal', {at: [0, .5, -.06]});
      K.put(rbox(.05, .1, .05, .01, 1), '#1d1f20', 'metal', {at: [0, .56, -.06]});
    }};
    // A kitchen refrigerator.
    M.fridge = {color: '#e8e6de', foot: [.7, .66, 1.8], block: true, build(K, lite) {
      K.put(rbox(.7, 1.8, .64, .03, lo(lite)), TINT, 'metal', {at: [0, .9, 0]});
      K.put(rbox(.66, .02, .01, .004, 1), '#9aa0a0', 'metal', {at: [0, 1.22, .325]});
      for (const y of [.75, 1.5]) K.put(rbox(.03, .3, .04, .01, 1), '#b8bcbc', 'metal', {at: [.28, y, .34]});
      if (!lite) for (const [x, y, c] of [[-.15, 1.55, '#d6584a'], [0, 1.6, '#e3c45a'], [-.05, 1.42, '#3f7a52']]) K.put(rbox(.08, .08, .01, .004, 1), c, 'paint', {at: [x, y, .325]});
    }};
    // A shop's glass-door drinks cooler.
    const DRINK = ['#e9e6dc', '#2f6ab0', '#d9862a', '#3f8a5a', '#c7342b', '#f2d36b', '#7a4a8a'];
    M.showFridge = {color: '#2f5f8a', foot: [.9, .66, 1.95], block: true, build(K, lite) {
      K.put(rbox(.9, 1.95, .64, .02, lo(lite)), TINT, 'metal', {at: [0, .975, 0]});
      K.put(rbox(.78, 1.5, .02, .005, 1), '#f4f6f2', 'lamp', {at: [0, 1.0, .29]});
      for (let r = 0; r < 4; r++) for (let k = 0; k < (lite ? 3 : 7); k++)
        K.put(rbox(.07, .2, .07, .02, 1), DRINK[(k * 3 + r) % DRINK.length], 'paint', {at: [-.3 + k * (lite ? .3 : .1), .4 + r * .36, .2]});
      K.put(rbox(.82, 1.56, .015, .004, 1), '#cfe0e6', 'glass', {at: [0, 1.0, .325]});
      K.put(rbox(.9, .3, .04, .01, 1), '#f2efe4', 'paint', {at: [0, 1.82, .33]});
    }};
    // A water dispenser with a blue bottle.
    M.waterCooler = {color: '#e8e6de', foot: [.36, .36, 1.3], build(K, lite) {
      K.put(rbox(.34, .95, .34, .03, lo(lite)), TINT, 'metal', {at: [0, .475, 0]});
      K.put(lathe([[0, .95], [.14, .95], [.15, 1.0], [.15, 1.22], [.06, 1.3], [0, 1.3]], lite ? 10 : 18), '#7fb3d6', 'glass');
      for (const [x, c] of [[-.06, '#c7342b'], [.06, '#2f6ab0']]) K.put(rbox(.04, .05, .05, .01, 1), c, 'metal', {at: [x, .7, .18]});
      K.put(rbox(.24, .02, .1, .005, 1), '#9aa0a0', 'metal', {at: [0, .55, .14]});
    }};
    // A four-drawer steel filing cabinet.
    M.fileCabinet = {color: '#8a9a8e', foot: [.5, .6, 1.3], build(K, lite) {
      K.put(rbox(.5, 1.3, .6, .01, 1), TINT, 'metal', {at: [0, .65, 0]});
      for (let k = 0; k < 4; k++) {
        K.put(rbox(.46, .28, .015, .004, 1), TINT, 'metal', {at: [0, .2 + k * .31, .305]});
        K.put(rbox(.14, .025, .03, .006, 1), '#c9ccce', 'metal', {at: [0, .29 + k * .31, .32]});
        if (!lite) K.put(rbox(.08, .04, .01, .002, 1), '#f2efe4', 'paint', {at: [0, .24 + k * .31, .315]});
      }
    }};
    // A family altar: a tall red table with red lamps, an incense pot and fruit.
    M.altar = {color: '#8a2a20', foot: [1.6, .56, 1.05], build(K, lite) {
      K.put(rbox(1.6, .06, .56, .01, 1), TINT, 'grain', {at: [0, 1.02, 0]});
      K.put(rbox(1.52, .16, .5, .01, 1), TINT, 'grain', {at: [0, .9, 0]});
      for (const [x, z] of [[-.72, -.22], [.72, -.22], [-.72, .22], [.72, .22]]) K.put(rbox(.06, .84, .06, .01, 1), TINT, 'grain', {at: [x, .42, z]});
      K.put(rbox(1.5, .04, .44, .005, 1), TINT, 'grain', {at: [0, .14, 0]});
      K.put(lathe([[0, 1.05], [.1, 1.05], [.12, 1.12], [.11, 1.17], [0, 1.17]], 14), '#b8942e', 'metal');
      for (const x of [-.55, .55]) { K.put(lathe([[0, 1.05], [.05, 1.05], [.02, 1.2], [.02, 1.3], [0, 1.3]], 10), '#b8942e', 'metal', {at: [x, 0, 0]}); K.put(blob(.07, .09, .07, 10, 6), '#e2483a', 'lamp', {at: [x, 1.38, 0]}); }
      if (!lite) for (let k = 0; k < 5; k++) K.put(blob(.05, .05, .05, 8, 5), ['#e08a2e', '#d9c23a', '#c7342b'][k % 3], 'paint', {at: [-.3 + (k % 3) * .06, 1.1 + Math.floor(k / 3) * .06, .1]});
      for (let k = 0; k < 3; k++) K.put(tube([[.02 * k - .02, 1.15, 0], [.02 * k - .02, 1.42, -.01]], .004, 4), '#7a2a20', 'wood');
    }};
    // A tall potted plant.
    M.plantTall = {color: '#c26a46', foot: [.5, .5, 1.4], build(K, lite) {
      K.put(lathe([[0, 0], [.16, 0], [.21, .36], [.23, .38], [.2, .4], [0, .4]], lite ? 10 : 18), TINT, 'stone');
      K.put(tube([[0, .38, 0], [.02, .8, .01], [-.01, 1.1, 0]], .025, 6), '#5b4a32', 'wood');
      const n = lite ? 4 : 11;
      for (let k = 0; k < n; k++) { const a = k * 2.4, r = .1 + (k % 3) * .09, y = .8 + (k % 4) * .16; K.put(blob(.18, .14, .18, lite ? 6 : 9, lite ? 4 : 6), ['#4f7a3d', '#5f8a44', '#46703a'][k % 3], 'leaf', {at: [Math.cos(a) * r, y, Math.sin(a) * r]}); }
    }};
    // A shoe rack by the door with a few pairs.
    M.shoeRack = {color: '#8a6a4a', foot: [.8, .3, .55], build(K, lite) {
      for (const x of [-.38, .38]) K.put(rbox(.03, .55, .3, .006, 1), TINT, 'grain', {at: [x, .275, 0]});
      for (const y of [.05, .27, .5]) K.put(rbox(.78, .025, .28, .004, 1), TINT, 'grain', {at: [0, y, 0]});
      if (!lite) for (let k = 0; k < 4; k++) for (const y of [.08, .3]) K.put(rbox(.1, .07, .24, .03, 2), ['#2b2d2c', '#e9e4d6', '#8f3a2e', '#2f5f8a'][(k + (y > .1 ? 2 : 0)) % 4], 'paint', {at: [-.27 + k * .18, y + .035, 0]});
    }};
    // A desk with a drawer pedestal, a lamp, papers and a mug.
    M.desk = {color: '#9a7652', foot: [1.2, .6, .76], build(K, lite) {
      K.put(rbox(1.2, .04, .6, .008, 1), TINT, 'grain', {at: [0, .74, 0]});
      K.put(rbox(.42, .7, .56, .008, 1), TINT, 'grain', {at: [.36, .36, 0]});
      for (let k = 0; k < 3; k++) K.put(rbox(.04, .02, .02, .004, 1), '#c9ccce', 'metal', {at: [.36, .2 + k * .2, .29]});
      for (const z of [-.26, .26]) K.put(rbox(.04, .72, .04, .006, 1), TINT, 'grain', {at: [-.56, .36, z]});
      if (!lite) {
        K.put(rbox(.3, .01, .22, .002, 1), '#f4f1e8', 'paint', {at: [-.15, .765, .05]});
        K.put(lathe([[0, 0], [.04, 0], [.04, .1], [0, .1]], 10), '#c7342b', 'paint', {at: [.15, .76, .12]});
        K.put(tube([[-.45, .76, -.2], [-.45, 1.05, -.15], [-.35, 1.12, -.05]], .01, 5), '#2b2d2c', 'metal');
        K.put(lathe([[.02, 1.1], [.08, 1.04], [.08, 1.03], [.02, 1.08]], 12), '#2b2d2c', 'metal', {at: [.1, 0, 0]});
      }
    }};
    // A floor rug with a border; walked on, never blocking.
    M.rug = {color: '#a8483a', build(K, lite, o) {
      const w = o.w || 2.2, d = o.d || 1.5;
      K.put(rbox(w, .012, d, .004, 1), TINT, 'fabric', {at: [0, .012, 0]});
      K.put(rbox(w - .24, .014, d - .24, .004, 1), '#e8dcc2', 'fabric', {at: [0, .013, 0]});
      K.put(rbox(w - .4, .016, d - .4, .004, 1), TINT, 'fabric', {at: [0, .014, 0]});
      if (!lite) K.put(lathe([[0, .0175], [Math.min(w, d) * .18, .0175], [0, .0175]], 6), '#e8dcc2', 'fabric');
    }};
    // A low coffee table.
    M.coffeeTable = {color: '#7a5236', foot: [.9, .5, .42], build(K, lite) {
      K.put(rbox(.9, .04, .5, .01, 1), TINT, 'grain', {at: [0, .4, 0]});
      for (const [x, z] of [[-.4, -.2], [.4, -.2], [-.4, .2], [.4, .2]]) K.put(rbox(.04, .38, .04, .006, 1), TINT, 'grain', {at: [x, .19, z]});
      K.put(rbox(.82, .02, .42, .004, 1), TINT, 'grain', {at: [0, .1, 0]});
      if (!lite) { K.put(lathe([[0, 0], [.05, 0], [.05, .09], [0, .09]], 10), '#e9e4d6', 'paint', {at: [.2, .42, 0]}); K.put(lathe([[0, 0], [.12, 0], [.13, .04], [0, .04]], 14), '#3f6c8e', 'paint', {at: [-.15, .42, .02]}); }
    }};

    // ---------- Wall pieces: built against the wall plane z = 0, facing +z, from y = 0 up ----------
    // A cork notice board in a wooden frame with pinned papers.
    const PAPER = ['#f4f1e8', '#f2e08a', '#f3c2b2', '#bfe0d0', '#c9dbef', '#ffffff'];
    M.board = {color: '#7a5236', build(K, lite, o) {
      const w = o.w || 1.2, h = o.h || .9;
      K.put(rbox(w, h, .03, .006, 1), TINT, 'grain', {at: [0, h / 2, .015]});
      K.put(rbox(w - .08, h - .08, .01, .003, 1), '#c49a66', 'fabric', {at: [0, h / 2, .033]});
      if (lite) return;
      const n = Math.round(w * 4);
      for (let k = 0; k < n; k++) {
        const pw = .16 + (k % 3) * .04, ph = .2 + ((k * 5) % 3) * .04, x = -w / 2 + .12 + (k % (n / 2 | 0 || 1)) * ((w - .24) / Math.max(1, (n / 2 | 0) - 1)) * .92, y = k < n / 2 ? h * .68 : h * .3;
        K.put(rbox(pw, ph, .004, .001, 1), PAPER[(k * 7) % PAPER.length], 'paint', {at: [x + ((k * 13) % 5 - 2) * .01, y + ((k * 3) % 4 - 1.5) * .02, .04]});
        K.put(lathe([[0, 0], [.008, 0], [.008, .008], [0, .01]], 6), ['#c7342b', '#2f6ab0', '#e3c45a'][k % 3], 'paint', {at: [x, y + ph / 2 - .03, .042], m: rx(Math.PI / 2)});
      }
    }};
    // A printed poster: a picture above a white panel for its title.
    M.poster = {color: '#3f7a8c', build(K, lite) {
      K.put(rbox(.56, .8, .006, .001, 1), '#f4f1e8', 'paint', {at: [0, .4, .004]});
      K.put(rbox(.5, .5, .004, .001, 1), TINT, 'paint', {at: [0, .53, .009]});
      if (!lite) { K.put(lathe([[0, 0], [.1, 0], [0, .002]], 18), '#f2d36b', 'paint', {at: [.12, .66, .012], m: rx(Math.PI / 2)}); K.put(rbox(.5, .14, .004, .001, 1), '#ffffff', 'paint', {at: [0, .35, .012]}); }
    }};
    // A framed landscape: sky, sea, hills and a little boat.
    M.painting = {color: '#8a5b3c', build(K, lite) {
      K.put(rbox(.94, .64, .04, .008, 1), TINT, 'grain', {at: [0, .32, .02]});
      K.put(rbox(.84, .54, .005, .001, 1), '#9fc4d8', 'paint', {at: [0, .32, .043]});
      K.put(rbox(.84, .18, .005, .001, 1), '#2f7a8c', 'paint', {at: [0, .14, .046]});
      if (lite) return;
      K.put(blob(.32, .12, .004, 12, 4), '#5f8a54', 'paint', {at: [-.18, .25, .048]});
      K.put(blob(.24, .09, .004, 12, 4), '#7a9a5c', 'paint', {at: [.24, .24, .049]});
      K.put(rbox(.1, .03, .004, .001, 1), '#c7342b', 'paint', {at: [.12, .14, .05]});
      K.put(lathe([[0, 0], [.05, 0], [0, .002]], 14), '#f6e7b0', 'paint', {at: [.3, .5, .047], m: rx(Math.PI / 2)});
    }};
    // A hanging month calendar: a red header and a grid of days.
    M.calendar = {color: '#c7342b', build(K, lite) {
      K.put(rbox(.36, .5, .006, .001, 1), '#f7f4ec', 'paint', {at: [0, .25, .004]});
      K.put(rbox(.36, .1, .008, .001, 1), TINT, 'paint', {at: [0, .45, .006]});
      if (!lite) for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) K.put(rbox(.035, .03, .002, .0005, 1), c === 0 ? '#d6584a' : '#8a8f8c', 'paint', {at: [-.15 + c * .05, .34 - r * .06, .008]});
      K.put(lathe([[0, 0], [.008, 0], [.008, .01], [0, .012]], 6), '#2b2d2c', 'metal', {at: [0, .52, .004], m: rx(Math.PI / 2)});
    }};
    // A round wall clock.
    M.clock = {color: '#2b2d2c', build(K, lite) {
      K.put(torus(.16, .018, lite ? 16 : 36, 6), TINT, 'metal', {at: [0, .17, .02]});
      K.put(lathe([[0, 0], [.155, 0], [0, .004]], lite ? 14 : 32), '#f7f4ec', 'paint', {at: [0, .17, .012], m: rx(Math.PI / 2)});
      K.put(rbox(.012, .1, .004, .002, 1), '#1d1f20', 'metal', {at: [.02, .2, .03], m: [[Math.cos(-.5), -Math.sin(-.5), 0], [Math.sin(-.5), Math.cos(-.5), 0], [0, 0, 1]]});
      K.put(rbox(.012, .07, .004, .002, 1), '#1d1f20', 'metal', {at: [-.025, .16, .032], m: [[Math.cos(2.1), -Math.sin(2.1), 0], [Math.sin(2.1), Math.cos(2.1), 0], [0, 0, 1]]});
      if (!lite) for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; K.put(rbox(.01, .02, .003, .001, 1), '#2b2d2c', 'paint', {at: [Math.sin(a) * .13, .17 + Math.cos(a) * .13, .016]}); }
    }};
    // Three framed photographs.
    M.photos = {color: '#2b2d2c', build(K, lite) {
      for (const [x, y, w, h, c] of [[-.32, .26, .24, .32, '#b9a48a'], [0, .22, .3, .24, '#8fa7b4'], [.32, .26, .24, .32, '#c4a991']]) {
        K.put(rbox(w, h, .02, .004, 1), TINT, 'grain', {at: [x, y, .01]});
        K.put(rbox(w - .05, h - .05, .004, .001, 1), '#f4f1e8', 'paint', {at: [x, y, .021]});
        K.put(rbox(w - .09, h - .09, .004, .001, 1), c, 'paint', {at: [x, y, .024]});
        if (!lite) K.put(blob((w - .1) * .22, (h - .1) * .26, .002, 8, 4), '#5a4a3e', 'paint', {at: [x, y + .01, .027]});
      }
    }};
    // A menu board; its lines are lettered separately.
    M.menu = {color: '#2b3a32', build(K, lite, o) {
      const w = o.w || 1.3, h = o.h || .8;
      K.put(rbox(w, h, .03, .01, 1), '#7a5236', 'grain', {at: [0, h / 2, .015]});
      K.put(rbox(w - .08, h - .08, .005, .002, 1), TINT, 'paint', {at: [0, h / 2, .032]});
    }};
    // A hanging scroll on two dark rods; its words are lettered separately.
    M.scroll = {color: '#efe3c4', build(K, lite) {
      K.put(rbox(.44, 1.2, .004, .001, 1), '#8a6a3a', 'fabric', {at: [0, .62, .006]});
      K.put(rbox(.36, 1.0, .004, .001, 1), TINT, 'fabric', {at: [0, .62, .009]});
      for (const y of [.02, 1.22]) K.put(tube([[-.26, y, .015], [.26, y, .015]], .014, 6), '#3a2c22', 'wood');
    }};
    // A framed certificate with a gold seal.
    M.certificate = {color: '#8a6a3a', build(K, lite) {
      K.put(rbox(.42, .32, .02, .004, 1), TINT, 'grain', {at: [0, .16, .01]});
      K.put(rbox(.36, .26, .004, .001, 1), '#f7f4ec', 'paint', {at: [0, .16, .021]});
      if (!lite) { for (let k = 0; k < 3; k++) K.put(rbox(.22, .012, .002, .0005, 1), '#8a8f8c', 'paint', {at: [0, .22 - k * .04, .024]}); K.put(lathe([[0, 0], [.03, 0], [0, .002]], 12), '#d9b24a', 'paint', {at: [.11, .08, .024], m: rx(Math.PI / 2)}); }
    }};
    // A wall shelf with jars, a plant and a framed photo.
    M.shelfWall = {color: '#8a5b3c', build(K, lite) {
      K.put(rbox(.9, .03, .22, .006, 1), TINT, 'grain', {at: [0, .0, .11]});
      for (const x of [-.36, .36]) K.put(rbox(.03, .12, .16, .004, 1), '#3a2c22', 'metal', {at: [x, -.07, .08]});
      if (lite) return;
      K.put(lathe([[0, 0], [.05, 0], [.06, .1], [.04, .14], [0, .14]], 10), '#3f6c8e', 'paint', {at: [-.3, .015, .1]});
      K.put(lathe([[0, 0], [.04, 0], [.045, .08], [0, .08]], 10), '#e9e4d6', 'paint', {at: [-.15, .015, .1]});
      K.put(rbox(.16, .2, .02, .004, 1), '#2b2d2c', 'grain', {at: [.05, .115, .05]});
      K.put(lathe([[0, 0], [.05, 0], [.06, .08], [0, .08]], 10), '#c26a46', 'stone', {at: [.28, .015, .1]});
      for (let k = 0; k < 5; k++) K.put(blob(.05, .04, .05, 7, 4), '#5f8a44', 'leaf', {at: [.28 + Math.cos(k * 2.4) * .04, .12 + (k % 2) * .04, .1 + Math.sin(k * 2.4) * .04]});
    }};
    // A printed map of the coast in a frame.
    M.map = {color: '#7a5236', build(K, lite) {
      K.put(rbox(1.0, .7, .03, .006, 1), TINT, 'grain', {at: [0, .35, .015]});
      K.put(rbox(.92, .62, .004, .001, 1), '#bfdbe4', 'paint', {at: [0, .35, .032]});
      if (lite) return;
      K.put(blob(.34, .22, .003, 14, 4), '#e8dcb4', 'paint', {at: [-.16, .42, .035]});
      K.put(blob(.2, .12, .003, 12, 4), '#cfe0b4', 'paint', {at: [.22, .5, .036]});
      for (let k = 0; k < 5; k++) K.put(rbox(.18, .006, .002, .001, 1), '#c7342b', 'paint', {at: [-.2 + k * .06, .36 - k * .03, .038]});
    }};
  }

  // ---------- What each room is for ----------
  // furn: pieces set against the walls; mid: a group in the free middle of the floor; decor: wall pieces,
  // with their words where a piece carries any. more: further wall pieces, placed after the first list.
  // dado: the paint of the lower wall, or none; wall: the paint
  // above it, for rooms whose plaster would otherwise read grey.
  const ROOMS = {
    photo: {dado: '#6f8f9e', wall: '#f1d3b8', furn: ['cabinet', 'sofa', 'plantTall', 'sideTable', 'bookcase'], more: ['plantTall', 'sideTable'], mid: 'lounge',
      decor: [['photos'], ['painting'], ['poster', '證件快照', '#c7342b'], ['photos'], ['calendar'], ['clock'], ['certificate']]},
    sundry: {dado: '#b98a63', wall: '#f0dca0', furn: ['showFridge', 'cabinet', 'plantTall'], more: ['cabinet', 'plantTall'],
      decor: [['calendar'], ['poster', '新貨到', '#e3a33a'], ['clock'], ['shelfWall'], ['poster', '本店不賒帳', '#c7342b']]},
    noodle: {dado: '#a8624f', wall: '#f2d9a6', furn: ['fridge', 'cabinet', 'tvStand', 'plantTall'], more: ['cabinet', 'plantTall'],
      decor: [['menu', ['陽春麵　40', '乾麵　45', '餛飩湯　50', '燙青菜　40']], ['calendar'], ['clock'], ['painting'], ['poster', '內用請稍候', '#3f7a52']]},
    pharmacy: {dado: '#6f9e8a', wall: '#d5ead2', furn: ['fileCabinet', 'waterCooler', 'cabinet', 'plantTall'], more: ['plantTall', 'sideTable'],
      decor: [['poster', '按時服藥', '#2f6ab0'], ['certificate'], ['certificate'], ['poster', '用藥諮詢', '#3f8a5a'], ['clock'], ['calendar'], ['board', '藥局公告']]},
    inn: {dado: '#5f8fa8', wall: '#cfe2ee', furn: ['sofa', 'sideTable', 'bookcase', 'plantTall', 'shoeRack', 'cabinet'], more: ['bookcase', 'plantTall', 'sideTable'], mid: 'lounge',
      decor: [['map', '汐尾港散步地圖'], ['painting'], ['board', '旅客留言'], ['clock'], ['poster', '退房時間 11:00', '#2f6ab0'], ['photos'], ['painting']]},
    yijun: {dado: '#8aa36f', wall: '#efd9a8', furn: ['desk', 'bookcase', 'bookcase', 'sofa', 'plantTall', 'shoeRack'], more: ['plantTall', 'cabinet', 'sideTable'], mid: 'lounge',
      decor: [['board', '待辦事項'], ['poster', '細胞週期', '#5b3a6e'], ['calendar'], ['clock'], ['painting'], ['photos'], ['poster', '期末考加油', '#c76a3a']]},
    clinic: {dado: '#7fa7a0', wall: '#cfe7dc', furn: ['waterCooler', 'fileCabinet', 'plantTall', 'cabinet', 'fileCabinet'], more: ['plantTall', 'waterCooler', 'sofa', 'bookcase', 'cabinet', 'plantTall'],
      decor: [['board', '衛生所公告'], ['poster', '勤洗手', '#2f6ab0'], ['poster', '量血壓 保健康', '#c7342b'], ['clock'], ['poster', '請依序候診', '#3f8a5a'], ['calendar'], ['certificate']]},
    hall: {dado: '#c4a05a', wall: '#f1dba4', furn: ['bookcase', 'bookcase', 'waterCooler', 'plantTall', 'cabinet', 'fileCabinet'], more: ['bookcase', 'bookcase', 'plantTall', 'sofa', 'cabinet', 'sideTable', 'plantTall'], mid: 'dining',
      decor: [['board', '社區公告'], ['board', '活動花絮'], ['poster', '長青學苑', '#c76a3a'], ['clock'], ['poster', '閱讀角', '#3f7a52'], ['photos'], ['painting'], ['calendar']]},
    temple: {dado: null, furn: ['cabinet', 'plantTall', 'plantTall'], more: ['plantTall', 'plantTall', 'cabinet'],
      decor: [['scroll', '國泰民安'], ['scroll', '風調雨順'], ['scroll', '合境平安'], ['board', '添油香芳名']]},
    cai: {dado: '#9e7f5f', wall: '#efd2a8', furn: ['altar', 'cabinet', 'sofa', 'tvStand', 'plantTall', 'shoeRack'], more: ['bookcase', 'plantTall', 'sideTable'], mid: 'dining',
      decor: [['calendar'], ['clock'], ['scroll', '家和萬事興'], ['photos'], ['painting']]},
    brewery: {dado: '#8a5a3e', wall: '#f0c890', furn: ['cabinet', 'cabinet', 'bookcase', 'plantTall'], more: ['cabinet', 'cabinet', 'plantTall', 'shoeRack'], mid: 'dining',
      decor: [['poster', '老酒坊', '#8f3a2e'], ['calendar'], ['clock'], ['painting'], ['board', '出貨紀錄'], ['scroll', '酒香不怕巷子深']]},
    prof: {dado: '#7a8f6a', furn: ['bookcase', 'bookcase', 'desk', 'plantTall', 'sofa'], more: ['plantTall', 'sideTable', 'cabinet', 'fileCabinet'],
      decor: [['painting'], ['clock'], ['photos'], ['calendar'], ['certificate']]},
    yang: {dado: '#8a7a9e', furn: ['bookcase', 'bookcase', 'fileCabinet', 'desk', 'plantTall'], more: ['plantTall', 'sideTable', 'cabinet', 'fileCabinet'],
      decor: [['calendar'], ['clock'], ['painting'], ['scroll', '溫故知新'], ['certificate'], ['photos']]},
    station: {dado: '#5f7f9e', wall: '#efdcb0', furn: ['waterCooler', 'plantTall', 'cabinet', 'plantTall'], more: ['plantTall', 'fileCabinet', 'sideTable'],
      decor: [['board', '列車時刻表'], ['map', '汐尾沿線地圖'], ['clock'], ['poster', '請勿跨越黃線', '#e3a33a'], ['poster', '歡迎來汐尾', '#2f6ab0'], ['board', '失物招領']]},
    cstore: {dado: null, furn: ['showFridge', 'showFridge'], more: ['plantTall'],
      decor: [['poster', '新品上市', '#c7342b'], ['poster', '咖啡第二杯半價', '#3f8a5a'], ['clock']]},
    bento: {dado: '#c4864a', wall: '#f5d7a3', furn: ['fridge', 'cabinet'], more: ['plantTall'],
      decor: [['menu', ['排骨便當　90', '雞腿便當　100', '魚排便當　95']], ['calendar'], ['clock'], ['poster', '外帶自取', '#c76a3a']]},
    bubbletea: {dado: '#d98a9a', wall: '#f6d0d4', furn: ['showFridge', 'plantTall'], more: ['sideTable'],
      decor: [['menu', ['珍珠奶茶　55', '紅茶　30', '綠茶　30', '冬瓜檸檬　45']], ['poster', '少糖少冰', '#3f8a5a'], ['clock']]},
    bikes: {dado: '#5f8f6a', wall: '#d6e8c8', furn: ['cabinet', 'fileCabinet'], more: ['plantTall'],
      decor: [['poster', '單車出租', '#2f6ab0'], ['map', '汐尾單車路線'], ['calendar'], ['clock'], ['shelfWall']]},
    seafood: {dado: '#4f8aa0', wall: '#cfe6ea', furn: ['fridge', 'cabinet', 'plantTall', 'tvStand'], more: ['plantTall', 'cabinet'],
      decor: [['menu', ['今日鮮魚', '炒海瓜子', '鹽酥蝦', '鮮魚湯']], ['painting'], ['calendar'], ['clock'], ['poster', '新鮮直送', '#2f6ab0']]},
    farm: {dado: '#9e8a5f', wall: '#eedcaa', furn: ['altar', 'cabinet', 'shoeRack'], more: ['plantTall', 'cabinet'],
      decor: [['calendar'], ['scroll', '五穀豐收'], ['clock'], ['photos']]},
    institute: {dado: null, furn: ['bookcase', 'fileCabinet', 'plantTall', 'waterCooler', 'bookcase'], more: ['bookcase', 'fileCabinet', 'plantTall', 'bookcase', 'cabinet'],
      decor: [['board', '研究所公告'], ['poster', '實驗室安全守則', '#c7342b'], ['clock'], ['calendar'], ['poster', '樣本請先登錄', '#2f6ab0'], ['certificate'], ['painting']]},
    hospital: {dado: null, furn: ['plantTall', 'waterCooler', 'fileCabinet', 'plantTall', 'cabinet'], more: ['plantTall', 'waterCooler', 'plantTall', 'sofa', 'cabinet'],
      decor: [['board', '檢驗科公告'], ['poster', '請保持安靜', '#2f6ab0'], ['clock'], ['poster', '候診須知', '#3f8a5a'], ['painting'], ['calendar'], ['poster', '勤洗手', '#2f6ab0']]},
  };
  // Footprints along the wall (w), into the room (d) and height (h), and colors to pick from.
  const FURN = {
    cabinet: [1.2, .45, .82, ['#8a5b3c', '#6f4a33', '#a47a52', '#e2d6bd']],
    bookcase: [.9, .32, 1.9, ['#7a5236', '#5e3f2a', '#a47a52']],
    sofa: [1.8, .82, .8, ['#4f7a8a', '#8a4a3e', '#6f8a5a', '#c49a5a', '#3f5f7a']],
    sideTable: [.46, .46, .96, ['#8a5b3c', '#6f4a33']],
    tvStand: [1.4, .42, 1.16, ['#6f4a33', '#8a5b3c', '#e2d6bd']],
    fridge: [.7, .66, 1.8, ['#e8e6de', '#d9e4e6', '#f0e6d2']],
    showFridge: [.9, .66, 1.95, ['#2f5f8a', '#c7342b', '#3f7a52']],
    waterCooler: [.36, .36, 1.3, ['#e8e6de']],
    fileCabinet: [.5, .6, 1.3, ['#8a9a8e', '#9aa6b4', '#c9c3b2']],
    altar: [1.6, .56, 1.45, ['#8a2a20']],
    plantTall: [.5, .5, 1.4, ['#c26a46', '#e9e4d6', '#3f6c8e']],
    shoeRack: [.8, .3, .55, ['#8a6a4a', '#a47a52']],
    desk: [1.2, .6, 1.1, ['#9a7652', '#7a5236', '#c9b48a']],
  };
  // Wall pieces: width, height, bottom edge above the floor.
  const DECOR = {board: [1.2, .9, 1.05], poster: [.56, .8, 1.2], painting: [.94, .64, 1.35], calendar: [.36, .52, 1.3], clock: [.36, .36, 1.95],
    photos: [.9, .45, 1.4], menu: [1.3, .8, 1.45], scroll: [.52, 1.24, 1.0], certificate: [.42, .32, 1.55], shelfWall: [.9, .3, 1.6], map: [1.0, .7, 1.25]};
  const DADO = 1.0;

  // ---------- The planner ----------
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const stream = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gap = (c, x, z) => { const dx = x - c.x, dz = z - c.z, u = dx * c.ca - dz * c.sa, w = dx * c.sa + dz * c.ca; return Math.hypot(Math.max(0, Math.abs(u) - c.w), Math.max(0, Math.abs(w) - c.d)); };
  const segGap = (px, pz, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / l)); return Math.hypot(px - ax - t * vx, pz - az - t * vz); };

  const report = root.villageRoomsReport = {};
  function furnish(api, K, R, P) {
    const rep = report[R.id] = {faces: [], doors: 0, furn: [], decor: [], dado: 0, spots: 0};
    const HP = root.harborProps, rand = stream(hash(R.id)), pick = list => list[Math.floor(rand() * list.length)];
    const B = api.boxes(R.minX - 1, R.maxX + 1, R.minZ - 1, R.maxZ + 1);
    // A wall is anything solid and thicker than a pane of glass.
    const wallAt = (x, z, y) => B.some(c => Math.min(c.w, c.d) >= .05 && c.bottom <= y && c.top >= y && gap(c, x, z) < 1e-3);
    const sides = [
      {axis: 'x', edge: R.minZ, out: -1, heading: 0, a: R.minX, b: R.maxX},
      {axis: 'x', edge: R.maxZ, out: 1, heading: Math.PI, a: R.minX, b: R.maxX},
      {axis: 'z', edge: R.minX, out: -1, heading: Math.PI / 2, a: R.minZ, b: R.maxZ},
      {axis: 'z', edge: R.maxX, out: 1, heading: -Math.PI / 2, a: R.minZ, b: R.maxZ}];
    const pt = (S, s, off) => S.axis === 'x' ? [s, S.edge + S.out * off] : [S.edge + S.out * off, s];
    // Where each wall's inner face lies, and which stretches of it are solid at which heights.
    for (const S of sides) {
      const found = [];
      for (let s = S.a + .4; s < S.b - .4; s += .5) for (let off = -.05; off <= .4; off += .01) if (wallAt(...pt(S, s, off), 1.2)) { found.push(off); break; }
      found.sort((p, q) => p - q);
      S.face = found.length ? found[found.length >> 1] : .1;
      S.solid = (s, y) => wallAt(...pt(S, s, S.face + .04), y);
      S.used = [];
    }
    // Ground that stays clear: every post in the room, the space inside each opening, and the paths between them.
    const spots = Object.values(root.villageLayout?.spots || {}).filter(p => p.x > R.minX - .3 && p.x < R.maxX + .3 && p.z > R.minZ - .3 && p.z < R.maxZ + .3);
    const doors = [];
    rep.spots = spots.length; rep.faces = sides.map(S => +S.face.toFixed(2));
    for (const S of sides) {
      let run = null;
      // Whole steps, plus one past the end so that an opening reaching the corner is closed too.
      for (let k = 0, n = Math.ceil((S.b - S.a) / .1); k <= n; k++) {
        const s = S.a + .05 + k * .1, open = k < n && s < S.b - .05 && !S.solid(s, .3) && !S.solid(s, 1.2);
        if (open && !run) run = [s, s]; else if (open) run[1] = s;
        else if (run) { if (run[1] - run[0] > .45) doors.push({S, a: run[0], b: run[1], c: pt(S, (run[0] + run[1]) / 2, 0)}); run = null; }
      }
    }
    rep.doors = doors.length;
    const clear = (x, z) => spots.some(p => Math.hypot(x - p.x, z - p.z) < .85) ||
      doors.some(d => { const [s, n] = d.S.axis === 'x' ? [x, (z - d.S.edge) * -d.S.out] : [z, (x - d.S.edge) * -d.S.out]; return s > d.a - .35 && s < d.b + .35 && n < 1.5; }) ||
      doors.some(d => spots.some(p => segGap(x, z, d.c[0], d.c[1], p.x, p.z) < .55));
    // A rectangle is free when no existing piece stands in it at the given heights and none of it is kept clear.
    const free = (x0, x1, z0, z1, y1) => {
      if (x0 < R.minX - .3 || x1 > R.maxX + .3 || z0 < R.minZ - .3 || z1 > R.maxZ + .3) return false;
      if (B.some(c => c.bottom < y1 && c.top > .04 && c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1)) return false;
      for (let x = x0 + .04; x <= x1 - .03; x += Math.max(.05, Math.min(.2, (x1 - x0 - .08) / 2)))
        for (let z = z0 + .04; z <= z1 - .03; z += Math.max(.05, Math.min(.2, (z1 - z0 - .08) / 2))) {
          if (clear(x, z)) return false;
          if (B.some(c => c.bottom < y1 && c.top > .04 && gap(c, x, z) < .02)) return false;
        }
      return true;
    };
    const claim = (x0, x1, z0, z1, h) => B.push({x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2, ca: 1, sa: 0, bottom: 0, top: h, radius: Math.hypot(x1 - x0, z1 - z0) / 2});
    // The rectangle a piece of width w and depth d covers with its back on wall S at s.
    const along = (S, s, w, d) => { const f = S.edge + S.out * S.face, n = [f - S.out * (d + .01), f - S.out * .01].sort((p, q) => p - q);
      return S.axis === 'x' ? [s - w / 2, s + w / 2, n[0], n[1]] : [n[0], n[1], s - w / 2, s + w / 2]; };
    const order = () => sides.map(S => [rand(), S]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

    // Paint the lower wall wherever it is solid from the floor to the rail.
    if (P.dado) for (const S of sides) {
      let a = null;
      for (let k = 0, n = Math.ceil((S.b - S.a) / .05); k <= n; k++) {
        const s = Math.min(S.b, S.a + k * .05), ok = k < n && S.solid(s, .15) && S.solid(s, DADO - .05);
        if (ok && a === null) a = s;
        if (!ok && a !== null) {
          if (s - a > .2) {
            const f = S.edge + S.out * S.face, [p0, p1] = [f - S.out * .012, f].sort((p, q) => p - q), [q0, q1] = [f - S.out * .022, f].sort((p, q) => p - q);
            rep.dado += s - a;
            if (S.axis === 'x') { K.slab(a, s, 0, DADO, p0, p1, P.dado, K.look('paint')); K.slab(a, s, DADO, DADO + .04, q0, q1, '#5a4636', K.look('wood')); }
            else { K.slab(p0, p1, 0, DADO, a, s, P.dado, K.look('paint')); K.slab(q0, q1, DADO, DADO + .04, a, s, '#5a4636', K.look('wood')); }
          }
          a = null;
        }
      }
    }

    // Paint the upper wall in the room's own color, from the rail to the ceiling, over every wall piece standing
    // on this face. The pieces are read as boxes, so the paint stops exactly at windows and doors.
    if (P.wall) for (const S of sides) {
      const span = c => S.axis === 'x' ? [c.x, Math.abs(c.ca) * c.w + Math.abs(c.sa) * c.d] : [c.z, Math.abs(c.sa) * c.w + Math.abs(c.ca) * c.d];
      const pieces = [];
      for (const c of B) {
        if (Math.min(c.w, c.d) < .05 || c.bottom > 3 || c.top < DADO + .2) continue;
        const [m, h] = span(c), a = Math.max(S.a, m - h), b = Math.min(S.b, m + h);
        if (b - a < .05 || gap(c, ...pt(S, (a + b) / 2, S.face + .04)) > 1e-3) continue;
        pieces.push({a, b, lo: Math.max(c.bottom, DADO + .04), hi: Math.min(c.top, 3.9)});
      }
      const ys = [...new Set(pieces.flatMap(q => [q.lo, q.hi]).map(y => +y.toFixed(3)))].sort((p, q) => p - q);
      const f = S.edge + S.out * S.face, [p0, p1] = [f - S.out * .012, f].sort((p, q) => p - q);
      let open = [];
      const emit = (r, y1) => { if (S.axis === 'x') K.slab(r.a, r.b, r.y0, y1, p0, p1, P.wall, K.look('paint')); else K.slab(p0, p1, r.y0, y1, r.a, r.b, P.wall, K.look('paint')); };
      for (let k = 0; k + 1 < ys.length; k++) {
        const y0 = ys[k], y1 = ys[k + 1];
        if (y1 - y0 < .005) continue;
        const runs = [];
        for (const q of pieces.filter(q => q.lo <= y0 + 1e-3 && q.hi >= y1 - 1e-3).sort((p, q) => p.a - q.a)) {
          const last = runs[runs.length - 1];
          if (last && q.a <= last.b + .02) last.b = Math.max(last.b, q.b); else runs.push({a: q.a, b: q.b});
        }
        // A run that carries on unchanged from the band below grows upward; any other closes.
        const next = [];
        for (const r of runs) {
          const same = open.find(o => Math.abs(o.a - r.a) < 1e-3 && Math.abs(o.b - r.b) < 1e-3 && Math.abs(o.y1 - y0) < 1e-3);
          next.push(same ? {...same, y1} : {...r, y0, y1});
        }
        for (const o of open) if (!next.some(n => n.y0 === o.y0 && n.a === o.a && n.b === o.b)) emit(o, o.y1);
        open = next;
      }
      for (const o of open) emit(o, o.y1);
    }

    // Furniture against the walls.
    for (const kind of [...P.furn, ...(P.more || [])]) {
      const [w, d, h, cols] = FURN[kind];
      let done = false;
      for (const S of order()) {
        const start = S.a + w / 2 + .05 + rand() * .6;
        for (let s = start; s <= S.b - w / 2 - .05 && !done; s += .2) {
          const heights = [.3, .9, Math.min(2.1, h - .05)];
          if (![s - w / 2 + .06, s, s + w / 2 - .06].every(t => heights.every(y => S.solid(t, y)))) continue;
          const [x0, x1, z0, z1] = along(S, s, w, d);
          if (!free(x0, x1, z0, z1, h)) continue;
          const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
          HP.place(api, kind, x, z, S.heading, {color: pick(cols)});
          if (kind === 'desk') HP.place(api, 'chair', x + Math.sin(S.heading) * .55 + Math.cos(S.heading) * -.15, z + Math.cos(S.heading) * .55 - Math.sin(S.heading) * -.15, S.heading + Math.PI, {color: '#5e3f2a', noFoot: true});
          claim(x0, x1, z0, z1, h); S.used.push([s - w / 2, s + w / 2, 0, h]); done = true; rep.furn.push(kind);
        }
        if (done) break;
      }
    }

    // Groups on the open floor, nearest the middle first: a rug, and a low table with seats. Larger rooms get
    // two or three.
    const area = (R.maxX - R.minX) * (R.maxZ - R.minZ), groups = area > 150 ? 3 : area > 90 ? 2 : 1;
    if (P.mid) for (let g = 0; g < groups; g++) {
      const cx = (R.minX + R.maxX) / 2, cz = (R.minZ + R.maxZ) / 2, [gw, gd] = P.mid === 'dining' ? [1.9, 1.9] : [2.0, 1.4];
      const reach = Math.max(R.maxX - R.minX, R.maxZ - R.minZ) / 2;
      let best = null;
      for (let r = 0; r < reach && !best; r += .25) for (let k = 0; k < 16 && !best; k++) {
        const a = k / 16 * TAU, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * .7;
        // A little room to walk around the group as well.
        if (free(x - gw / 2 - .25, x + gw / 2 + .25, z - gd / 2 - .25, z + gd / 2 + .25, 1.2)) best = [x, z];
      }
      if (best) {
        const [x, z] = best;
        HP.place(api, 'rug', x, z, 0, {w: gw + .4, d: gd + .4, color: pick(['#a8483a', '#3f6c8e', '#6f8a5a', '#b8863a']), noFoot: true});
        if (P.mid === 'dining') {
          HP.place(api, 'cafeTable', x, z, 0, {color: pick(['#8a5b3c', '#c9b48a'])});
          for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; HP.place(api, 'stool', x + Math.sin(a) * .62, z + Math.cos(a) * .62, a, {color: pick(['#c8312a', '#2f6ab0', '#e3c45a'])}); }
        } else {
          HP.place(api, 'coffeeTable', x, z, 0, {color: pick(['#7a5236', '#a47a52'])});
          for (const s of [-1, 1]) HP.place(api, 'chair', x + s * .75, z, -s * Math.PI / 2, {color: pick(['#7a5136', '#5e3f2a'])});
        }
        claim(x - gw / 2, x + gw / 2, z - gd / 2, z + gd / 2, .9);
      }
    }

    // What already hangs on each wall, lettering and placed pieces alike, is kept clear as well.
    for (const m of api.marks?.(R.minX - .5, R.maxX + .5, R.minZ - .5, R.maxZ + .5) || []) {
      let w = m.w, d = 0, lo = m.y - m.h / 2, hi = m.y + m.h / 2;
      if (m.name) {
        const [base, size = ''] = m.name.split(':'), foot = HP.models[base]?.foot;
        if (!foot) continue;
        const o = Object.fromEntries(size.split(',').filter(Boolean).map(kv => [kv[0], +kv.slice(1)]));
        [w, d] = [o.w ?? foot[0], o.d ?? foot[1]];
        lo = m.y; hi = m.y + (o.h ?? foot[2]);
      }
      if (hi < .5) continue;
      for (const S of sides) {
        const inward = ((S.axis === 'x' ? m.z : m.x) - (S.edge + S.out * S.face)) * -S.out;
        if (inward < -.05 || inward > .35) continue;
        const turn = m.ry - S.heading, half = (Math.abs(Math.cos(turn)) * w + Math.abs(Math.sin(turn)) * d) / 2, s = S.axis === 'x' ? m.x : m.z;
        S.used.push([s - half, s + half, lo, hi]);
      }
    }

    // Things on the walls, at eye height, never behind tall furniture or over an opening.
    const label = (spec) => api.label?.(spec);
    for (const [kind, words, tint] of P.decor) {
      const [w, h, y0] = DECOR[kind];
      let done = false;
      for (const S of order()) {
        for (let s = S.a + w / 2 + .15 + rand() * .5; s <= S.b - w / 2 - .15 && !done; s += .15) {
          const ys = [y0 + .04, y0 + h / 2, y0 + h - .04];
          if (![s - w / 2 + .03, s, s + w / 2 - .03].every(t => ys.every(y => S.solid(t, y)))) continue;
          if (S.used.some(([a, b, lo, hi]) => s + w / 2 + .12 > a && s - w / 2 - .12 < b && y0 < hi + .1 && y0 + h > lo - .1)) continue;
          // Nothing taller than the piece's bottom edge may stand in front of it (the wall itself and what
          // lies beyond it do not count).
          const [x0, x1, z0, z1] = along(S, s, w, .7), faceAt = S.edge + S.out * S.face;
          const beyond = c => ((S.axis === 'x' ? c.z : c.x) - faceAt) * S.out > -.02;
          if (B.some(c => !beyond(c) && c.top > y0 - .05 && c.bottom < y0 + h && gap(c, Math.max(x0, Math.min(x1, c.x)), Math.max(z0, Math.min(z1, c.z))) < .02)) continue;
          const [x, z] = pt(S, s, S.face - .016);
          const opt = {y: y0, noFoot: true, color: tint || undefined};
          if (kind === 'board' || kind === 'menu') { opt.w = w; opt.h = h; }
          HP.place(api, kind, x, z, S.heading, opt);
          const nx = Math.sin(S.heading), nz = Math.cos(S.heading), at = (dy, depth) => ({x: x + nx * depth, y: y0 + dy, z: z + nz * depth, ry: S.heading});
          if (kind === 'poster' && words) label({...at(.35, .022), w: .48, h: .12, lines: [words], bg: '#ffffff', fg: tint || '#2b2d2c'});
          if (kind === 'board' && words) label({...at(h + .1, .02), w: Math.min(w, .2 * [...words].length + .2), h: .16, lines: [words], bg: '#f4f1e8', fg: '#2b3a32'});
          if (kind === 'map' && words) label({...at(.62, .042), w: .7, h: .08, lines: [words], bg: '#bfdbe4', fg: '#1f4f7a'});
          if (kind === 'scroll' && words) label({...at(.62, .018), w: .3, h: .92, lines: [words], bg: tint || '#efe3c4', fg: '#2b2d2c', vertical: true, serif: true});
          if (kind === 'menu') (words || []).forEach((line, k, all) => label({...at(h - .12 - k * (h - .16) / all.length, .042), w: w - .2, h: Math.min(.14, (h - .2) / all.length * .8), lines: [line], bg: tint || '#2b3a32', fg: '#f4efe2'}));
          S.used.push([s - w / 2, s + w / 2, y0, y0 + h]); done = true; rep.decor.push(kind);
        }
        if (done) break;
      }
    }
  }

  root.buildVillageRooms = function (api, K) {
    if (!api.rooms || !api.boxes || !root.harborProps) return;
    addModels();
    for (const R of api.rooms()) {
      const P = ROOMS[R.id];
      if (!P) continue;
      try { furnish(api, K, R, P); } catch (e) { console.warn('Room ' + R.id + ' was left unfurnished', e); }
    }
  };
})(window);
