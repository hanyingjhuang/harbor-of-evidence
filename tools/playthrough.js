// Checks the village's conversations without a browser.
//   node tools/playthrough.js [runs] [--case id[,id...]]
// Static checks: every link, condition and effect parses; every fact a case needs exists and can
// be earned; every planted mistake has a reachable correction. Then many random playthroughs:
// after any random prefix a determined player must still be able to close each case, and at least
// two different sets of evidence must reach a clear resolution. Cases worked with a professor must need
// her (no clear resolution without her, or without asking her to look into anything), and every
// named ending must be reached in some run.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = {console}; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename:f});
// --case limits the run to some case files, so stories can be checked while others are unfinished.
const only = (process.argv.find((a, i) => process.argv[i - 1] === '--case') || '').split(',').filter(Boolean);
['cases.js', ...fs.readdirSync(root).filter(f => /^cases-.*\.js$/.test(f)).sort(), 'village-map.js', 'village-talk.js', 'village-people.js',
 ...fs.readdirSync(root).filter(f => /^village-case-.*\.js$/.test(f) && (!only.length || only.includes(f.slice(13, -3)))).sort()].forEach(run);
const V = ctx.Village, L = ctx.villageLayout, cases = vm.runInContext('cases', ctx);
V.linkFacts(cases);
const base = V.nodes.slice(), RUNS = +(process.argv[2] > 0 ? process.argv[2] : 400);
let failures = 0;
const fail = m => { failures++; console.log('FAIL', m); };

// ---- Static checks ----
const tokens = e => String(e || '').trim().split(/\s+/).filter(Boolean);
const produced = new Set();
const all = [...base, ...V.rumorNodes(1), ...V.items];
for (const n of all) {
  for (const t of [...tokens(n.do), ...(n.opts || []).flatMap(o => tokens(o.do))]) if (/^(clue|tool|flag):/.test(t)) produced.add(t);
  for (const o of n.opts || []) if (o.go && !V.node(o.go)) fail(n.id + ' links to missing ' + o.go);
  const probe = V.fresh(1);
  try {
    for (const e of [n.if, ...(n.opts || []).map(o => o.if)]) tokens(e).flatMap(x => x.split('|')).forEach(x => V.test(probe, x));
    V.apply(probe, n.do); (n.opts || []).forEach(o => V.apply(probe, o.do));
  } catch (e) { fail(n.id + ': ' + e.message); }
  for (const t of [n.if, ...(n.opts || []).map(o => o.if)].flatMap(tokens).flatMap(t => t.split('|')).map(t => t.replace(/^!/, ''))) {
    if (/^(clue|tool):/.test(t) && !all.some(m => [m.do, ...(m.opts || []).map(o => o.do)].some(d => tokens(d).includes(t)))) fail(n.id + ' waits on ' + t + ', which nothing gives');
    if (/^clue:/.test(t)) { const id = t.slice(5); if (!V.factText(id)) fail(n.id + ' tests unknown clue ' + id); }
  }
  for (const t of [...tokens(n.do), ...(n.opts || []).flatMap(o => tokens(o.do))]) if (t.startsWith('clue:') && !V.factText(t.slice(5))) fail(n.id + ' gives unknown clue ' + t.slice(5));
}
// The map: every place a schedule, door or item names must exist, and two people never stand on
// the same spot at the same hour.
const occupied = {};
for (const p of V.people) {
  if (!L.doors[p.id]) fail(p.id + ' has no front door');
  p.day.forEach((e, k) => {
    const sp = e[1] === 'hide' ? e[2] : e[1];
    if (sp !== 'home' && !L.spots[sp]) fail(p.id + ' walks to missing spot ' + sp);
    if (e[1] === 'home' || e[1] === 'hide') return;
    const end = p.day[k + 1]?.[0] ?? 24;
    for (const [other, a, b] of occupied[sp] || []) if (e[0] < b && a < end) fail(p.id + ' and ' + other + ' both stand at ' + sp + ' around ' + Math.max(e[0], a) + 'h');
    (occupied[sp] ||= []).push([p.id, e[0], end]);
  });
}
for (const it of V.items) for (const at of [].concat(it.at || [])) if (!L.spots[at]) fail(it.id + ' rests on missing spot ' + at);
const tested = new Set(all.flatMap(n => [n.if, ...(n.opts || []).map(o => o.if)]).flatMap(tokens).flatMap(t => t.split('|')).map(t => t.replace(/^!/, '')));
if (!only.length) for (const id of Object.keys(V.tools)) if (![...tested].some(t => t === 'tool:' + id)) fail('tool ' + id + ' is never needed for anything');
// Numbers a villager says while handing over a fact must come from that case's records, or be a
// publication year listed in the case (checked against PubMed).
for (const c of V.cases) {
  const record = JSON.stringify([c.original.rows, c.original.decisions, c.original.intro, c.original.hook]) + (c.years || []).join(' ');
  for (const n of all.filter(n => n.case === c.id)) {
    const gives = [n.do, ...(n.opts || []).map(o => o.do)].flatMap(tokens).some(t => t.startsWith('clue:' + c.id + '/'));
    if (!gives) continue;
    for (const d of (Array.isArray(n.say) ? n.say.join(' ') : String(n.say || '')).match(/\d+/g) || []) if (!record.includes(d)) fail(n.id + ' says the number ' + d + ', which is not in the case records');
  }
}
for (const c of V.cases) {
  for (const id of c.needs) if (!produced.has('clue:' + id)) fail(c.id + ' needs ' + id + ', which nothing gives');
  const finals = base.filter(n => n.case === c.id && n.opts?.some(o => o.verdict));
  if (!finals.length) fail(c.id + ' has no closing conversation');
  for (const f of finals) {
    const decs = f.opts.map(o => o.dec).sort().join();
    if (decs !== c.decisions.map((d, i) => i).join()) fail(f.id + ' does not offer every original decision');
    f.opts.forEach(o => { if ((o.verdict === 'right') !== Boolean(c.decisions[o.dec][2])) fail(f.id + ' marks decision ' + o.dec + ' wrongly'); });
  }
  for (const [err, fix] of Object.entries(c.errors || {})) {
    if (!all.some(n => n.err === err)) fail(c.id + ' lists mistake ' + err + ' that nobody says');
    if (!produced.has('clue:' + fix)) fail(c.id + ' mistake ' + err + ' is corrected by ' + fix + ', which nothing gives');
  }
  for (const n of all.filter(n => n.err)) if (!(c.errors || {})[n.err] && n.case === c.id) fail(n.id + ' says an unlisted mistake ' + n.err);
}

// ---- Playthroughs ----
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = Math.imul(x ^ x >>> 15, 2246822507) ^ Math.imul(x ^ x >>> 13, 3266489909), x ^= x >>> 16) >>> 0) / 2 ** 32; }
// The browser knows who is standing nearby; here each check is a coin toss per playthrough step.
let nearby = () => false;
V.presence = npc => nearby(npc);
// An hour passes while the investigator walks around; after dark they sleep until the next morning.
const DAY_START = 6 * 60 + 50, NIGHT = 19 * 60 + 30;
function pass(s) { s.min += 60; if (s.min >= NIGHT) { s.day++; s.min = DAY_START; } }
const waiting = (s, caseId) => Object.keys(s.runs).some(k => k.startsWith(caseId + '.') && !V.test(s, 'ready:' + k) && !s.flags.includes(caseId + '.res.' + k.slice(caseId.length + 1)));
function actions(s) {
  if (s.pending) return [{n:V.node(s.pending), resume:true}];
  const out = [];
  for (const p of V.people) for (const n of V.topics(s, p.id)) out.push({n});
  for (const p of V.people) { const f = V.forced(s, p.id); if (f) out.push({n:f}); }
  for (const it of V.items_here(s)) if (!it.noplace) out.push({n:it});
  return out;
}
function play(n, s, choose, resume, abandon) {
  let guard = 0;
  while (n && guard++ < 20) {
    if (!resume) V.open(s, n);
    resume = false;
    if (abandon && abandon()) return;
    const opts = V.options(s, n);
    if (!opts.length) return;
    const o = choose(opts, n);
    if (!o) return;
    n = V.choose(s, n, o);
  }
}
const isClosing = n => n.opts?.some(o => o.verdict);
// A determined player: tries every unspent conversation and item, keeps choices polite, and closes
// the case with the right answer once every topic has run dry.
const careful = (opts, n) => {
  if (/\.lab\.mech$/.test(n.id)) {
    const ok = opts.find(o => /clue:\w+\.mech/.test(o.do || ''));
    return ok || (careful.giveUp ? opts.find(o => /mech\.thin/.test(o.do || '')) : opts.find(o => o.keep));
  }
  if (/\.lab\.design$/.test(n.id)) { const d = opts.filter(o => !o.keep); return d.length ? d[Math.floor(careful.r() * d.length)] : opts[0]; }
  return opts.find(o => /trust:\w+\+/.test(o.do || '')) || opts.find(o => !/trust:\w+-/.test(o.do || '') && !o.verdict && !o.keep) || opts.find(o => !o.keep) || opts[0];
};
function finish(s, caseId, r) {
  careful.giveUp = false; careful.r = r;
  for (let round = 0; round < 90; round++) {
    const q = V.quest(s, caseId); if (q.state === 'closed') return true;
    if (s.pending) { const a = actions(s)[0]; play(a.n, s, (opts, n) => opts.find(o => o.verdict === 'right') || careful(opts, n), true); continue; }
    const acts = actions(s).filter(a => !isClosing(a.n));
    const fresh = acts.filter(a => !(a.n.model && V.options(s, a.n).length === 0 && s.spent.includes(a.n.id)));
    if (!fresh.length) {
      const fin = actions(s).find(a => isClosing(a.n) && a.n.case === caseId);
      if (!fin) return false;
      play(fin.n, s, opts => opts.find(o => o.verdict === 'right') || opts[0]);
      continue;
    }
    const before = JSON.stringify([s.clues, s.flags, s.spent, s.tools]);
    for (const a of fresh) play(a.n, s, careful);
    if (before === JSON.stringify([s.clues, s.flags, s.spent, s.tools])) {
      if (waiting(s, caseId)) { pass(s); continue; }
      if (!careful.giveUp && V.nodes.some(n => n.id === caseId + '.lab.mech') && !s.flags.includes(caseId + '.mech.done')) { careful.giveUp = true; continue; }
      const fin = actions(s).find(a => isClosing(a.n) && a.n.case === caseId);
      if (!fin) return false;
      play(fin.n, s, opts => opts.find(o => o.verdict === 'right') || opts[0]);
    }
  }
  return V.quest(s, caseId).state === 'closed';
}
const tally = {};
for (const c of V.cases) tally[c.id] = {clear:0, shaky:0, wrong:0, stuck:0, routes:new Set(), fixed:new Set(), random:{clear:0, shaky:0, wrong:0, open:0}, endings:new Set(), partners:new Set()};
for (let k = 1; k <= RUNS; k++) {
  const r = rng(k * 7919), s = V.fresh(k);
  V.nodes = base.concat(V.rumorNodes(k));
  nearby = () => r() < .35;
  // Random play wanders across every loaded case, so it gets more steps when more cases share the village.
  const steps = Math.floor(r() * 40 * Math.max(2, V.cases.length));
  for (let i = 0; i < steps; i++) {
    if (!s.pending && r() < .08) { pass(s); continue; }
    const acts = actions(s); if (!acts.length) break;
    const a = acts[Math.floor(r() * acts.length)];
    play(a.n, s, opts => opts[Math.floor(r() * opts.length)], a.resume, () => r() < .1);
  }
  for (const c of V.cases) {
    const t = tally[c.id], q = V.quest(s, c.id);
    t.random[q.state === 'closed' ? q.outcome : 'open']++;
    if (q.state === 'closed') t.endings.add(V.ending(s, c.id));
    for (const [err, fix] of Object.entries(c.errors || {})) if (s.clues.includes(fix)) t.fixed.add(err);
    if (q.state !== 'closed' && !finish(s, c.id, r)) { t.stuck++; if (t.stuck <= 3) console.log('STUCK', c.id, 'seed', k, 'state', q.state, 'flags', s.flags.filter(f => f.startsWith(c.id)).join(' '), 'trust', JSON.stringify(s.trust)); }
    if (q.state === 'closed') {
      t[q.outcome]++;t.endings.add(V.ending(s, c.id));
      for (const [err, fix] of Object.entries(c.errors || {})) if (s.clues.includes(fix)) t.fixed.add(err);
      if (q.outcome === 'clear') t.partners.add(V.partner(s));
      if (q.outcome === 'clear') t.routes.add(s.spent.filter(id => id.startsWith(c.id + '.') && V.node(id)?.npc).map(id => V.node(id).npc).filter((v, i, a) => a.indexOf(v) === i).sort().join('+'));
    }
  }
}
// Knock out one source at a time (a person's lines in this case, or one item) and check that a
// clear resolution is still reachable. The person who opens the case and the one who closes it
// are excluded: without them there is no case.
const knockouts = {};
for (const c of V.cases) {
  const mine = base.filter(n => n.case === c.id);
  const essential = new Set(mine.filter(n => n.opts?.some(o => o.verdict || /quest:\w+=active/.test(o.do || '')) || /quest:\w+=active/.test(n.do || '')).map(n => n.npc));
  essential.add('prof');
  const sources = [...new Set(mine.map(n => n.npc))].filter(p => !essential.has(p)).map(p => ['npc', p]).concat(V.items.filter(i => i.case === c.id && !i.noplace).map(i => ['item', i.id]));
  const itemsAll = V.items.slice();
  for (const [kind, id] of sources) {
    let ok = false;
    for (let k = 1; k <= 300 && !ok; k++) {
      const r = rng(k * 104729), s = V.fresh(k);
      V.nodes = base.filter(n => !(kind === 'npc' && n.case === c.id && n.npc === id)).concat(V.rumorNodes(k));
      V.items = kind === 'item' ? itemsAll.filter(i => i.id !== id) : itemsAll;
      nearby = () => r() < .35;
      finish(s, c.id, r);
      ok = V.quest(s, c.id).outcome === 'clear';
    }
    V.items = itemsAll;
    (knockouts[c.id] ||= []).push(id + (ok ? '' : ' (BLOCKS)'));
    if (!ok) fail(c.id + ': without ' + id + ' no clear resolution is reachable');
  }
}
// Without the partner professor, or without asking them to look into anything, no clear resolution.
const blockedWithout = (c, drop) => {
  for (let k = 1; k <= 200; k++) {
    const r = rng(k * 15485863), s = V.fresh(k);
    V.nodes = base.filter(n => !drop(n)).concat(V.rumorNodes(k));
    nearby = () => r() < .35;
    finish(s, c.id, r);
    if (V.quest(s, c.id).outcome === 'clear') return false;
  }
  return true;
};
for (const c of V.cases.filter(c => c.lab)) {
  if (!blockedWithout(c, n => n.case === c.id && n.npc === 'prof')) fail(c.id + ': a clear resolution is reachable without the professor');
  if (!blockedWithout(c, n => n.id === c.id + '.lab.design')) fail(c.id + ': a clear resolution is reachable without any experiment');
  const expect = ['clear', 'shaky.thin', 'shaky.alone', ...c.decisions.map((d, i) => d[2] ? null : 'wrong.' + i).filter(Boolean)];
  if (c.lab.mechanism.opts.some(o => !o.right)) expect.push('shaky.misled');
  for (const e of expect) if (!tally[c.id].endings.has(e)) fail(c.id + ': ending ' + e + ' was never reached');
}
for (const c of V.cases) {
  const t = tally[c.id];
  console.log(c.id.padEnd(8), 'random play:', JSON.stringify(t.random), '| determined:', 'clear', t.clear, 'shaky', t.shaky, 'wrong', t.wrong, 'stuck', t.stuck, '| clear routes', t.routes.size);
  if (t.stuck) fail(c.id + ' soft-locked in ' + t.stuck + ' of ' + RUNS + ' runs');
  console.log('         knocked out one at a time, clear still reachable without:', knockouts[c.id].join(', '));
  console.log('         endings reached:', [...t.endings].sort().join(', '), '| clear with:', [...t.partners].map(p => V.profs[p] || p).join(', '));
  // Either professor must be able to see every case through.
  if (c.lab) for (const p of Object.keys(V.profs)) if (!t.partners.has(p)) fail(c.id + ': no clear resolution with ' + V.profs[p]);
  for (const err of Object.keys(c.errors || {})) if (!t.fixed.has(err)) fail(c.id + ' mistake ' + err + ' was never corrected in any run');
}
console.log(failures ? failures + ' problem(s)' : 'All checks passed (' + V.cases.length + ' case(s), ' + RUNS + ' runs).');
process.exit(failures ? 1 : 0);
