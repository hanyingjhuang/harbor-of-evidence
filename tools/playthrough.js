// Checks the internship cases without a browser.
//   node tools/playthrough.js [the course script .md]
// Given the course script, it also checks that every line a player may hear is spoken in the game.
// For every playable case and both data versions, plays the routes the script prices and compares the
// slots spent with the totals the script states: base, synchronized, with the side trip, and 乙 with its
// review and one rejection. Then checks that every quoted line of the script a player may hear appears
// in some conversation, that nothing past the last case leaked in, that no title, case number or paper
// shows before the closing meeting, and that a case saved halfway resumes with the same version.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = {console}; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename:f});
['village-map.js', 'village-talk.js', 'village-intern-data.js', 'village-people.js', 'village-intern.js'].forEach(run);
const V = ctx.Village;
let failures = 0;
const fail = m => { failures++; console.log('FAIL', m); };
const heard = new Set();
const note = t => { if (t) heard.add(String(t)); };

// ---- Playing one route ----
function fresh(id, ver) {
  V.played = {[id]: [ver === 'A' ? 'B' : 'A']};
  const s = V.fresh(7); s.flags.push('intern.opened');
  return s;
}
// Opens what this person says first, or the topic with this id, and answers in order; each answer is a
// function of the options shown (so a route can say "the one that is not the misreading").
function talk(s, npc, topic, ...answers) {
  const speaker = V.role(s, npc);
  let n = V.forced(s, speaker);
  if (topic) n = n && n.id.endsWith(topic) ? n : V.topics(s, speaker).find(x => x.id.endsWith(topic));
  if (!n) throw Error('nothing to say with ' + npc + (topic ? ' about ' + topic : '') + ' (flags ' + s.flags.filter(f => f.includes('.')).join(' ') + ')');
  note(n.ask); V.open(s, n); note(V.say(s, n));
  for (const pickOne of answers) {
    const opts = V.options(s, n); opts.forEach(o => note(o.t));
    const o = pickOne(opts, n);
    if (!o) throw Error(n.id + ': no such answer among ' + opts.map(x => x.t.slice(0, 12)).join(' | '));
    const next = V.choose(s, n, o);
    if (!next) return n;
    n = next; V.open(s, n); note(V.say(s, n));
  }
  V.options(s, n).forEach(o => note(o.t));
  return n;
}
const by = text => opts => opts.find(o => o.t === text);
const go = id => opts => opts.find(o => o.go && o.go.endsWith(id));

// The route the script calls base; `opt` adds the synchronized request, the side trip, or a rejection.
function route(c, ver, opt = {}, s = fresh(c.id, ver)) {
  const X = c.id, who = n => V.idOf(n);
  talk(s, who(c.client), '.01', go('.01a'), by(c.s02.say));
  if (s.ic?.ver !== ver) throw Error(X + ' drew ' + s.ic?.ver + ' instead of ' + ver);
  talk(s, who(c.mentor), '.03', go(opt.sync ? '.03r2' : '.03r1'));
  talk(s, who(c.informant), '.04', go('.04p'), go('.04ok'));
  talk(s, 'nurse', '.06', go('.06f'));
  talk(s, who(c.hospital), '.06r', go('.06ok'));
  talk(s, who(c.librarian), opt.sync ? '.08y' : '.08', go('.08a'));
  if (opt.side) talk(s, who(c.s09.local.who), '.09', go('.09a'));
  talk(s, who(c.s09b.who), '.9b', go('.9br'));
  talk(s, 'xiaoman', '.10', go('.10r' + (ver === 'B' ? 1 : 0)));
  talk(s, 'xiaoman', '.12', by(c.s14.next[0]));
  if (ver === 'B') talk(s, who(c.hospital), '.15b');
  if (opt.reject) talk(s, who(c.s16.who), '.16', by(c.s16.overreach));
  talk(s, who(c.s16.who), '.16', go('.16' + ver), go('.16ok'));
  talk(s, who(c.mentor), '.17', go('.17r'));
  if (opt.side) talk(s, who(c.client), '.18' + ver + 's', go('.18e'));
  else talk(s, who(c.client), '.18' + ver);
  if (opt.stop) return s;
  const closed = talk(s, who(c.mentor), '.19', opts => opts[0]);
  // The closing panel (game.js) shows what is handed in and the take-home report.
  note(c.s19.deliver); note(c.homework);
  const rec = s.done[s.done.length - 1];
  if (!rec || rec.id !== X) throw Error(X + ' did not close at ' + closed.id);
  return s;
}

for (const c of V.icases) {
  const t = c.s19.totals;
  const plans = [
    ['甲 base', 'A', {}, t.base], ['甲 synchronized', 'A', {sync:true}, t.sync], ['甲 with the side trip', 'A', {side:true}, t.side],
    ['乙 base with its review', 'B', {}, t.base + c.s15.Bcost], ['乙 with its review and one rejection', 'B', {reject:true}, t.worst]];
  for (const [name, ver, opt, want] of plans) {
    try {
      const s = route(c, ver, opt), rec = s.done.at(-1);
      if (rec.slots !== want) fail(c.id + ' ' + name + ': ' + rec.slots + ' slots, the script says ' + want);
      const kind = opt.reject ? 'corrected' : 'plain';
      if (rec.kind !== kind) fail(c.id + ' ' + name + ': closed as ' + rec.kind + ', expected ' + kind);
      if (s.ic || s.flags.includes('case.on')) fail(c.id + ' ' + name + ': still open after the meeting');
    } catch (e) { fail(c.id + ' ' + name + ': ' + e.message); }
  }
  // The other paths the script names: deferring, the misleading reading, misreading the original twice,
  // the side trip's other answers, a wrong turn at 09b, holding back, and the wrong next step.
  try {
    const X = c.id, s = fresh(X, 'A'), who = n => V.idOf(n);
    talk(s, who(c.client), '.01', go('.01c'));
    talk(s, 'nurse', '.01n');
    talk(s, who(c.client), '.01', go('.01b'), by(c.s02.say));
    talk(s, who(c.mentor), '.03', go('.03r3'));
    talk(s, who(c.librarian), '.08', go('.08c'));
    talk(s, who(c.librarian), '.08', go('.08b'));
    talk(s, who(c.librarian), '.08', go('.08a'));
    talk(s, 'xiaoman', '.03m');
    talk(s, who(c.informant), '.04', go('.04p'), go('.05'), by(c.s05.opts[1]));
    talk(s, who(c.s09.local.who), '.09', go('.09c'));
    talk(s, who(c.s09.local.who), '.09', go('.09b'));
    talk(s, 'nurse', '.06', go('.06s'));
    talk(s, who(c.hospital), '.07');
    talk(s, who(c.hospital), '.06r', go('.06m0'));
    talk(s, who(c.hospital), '.06r', go('.06m1'));
    talk(s, who(c.hospital), '.06r', go('.06ok'));
    talk(s, who(c.s09.ask), '.09q');
    talk(s, who(c.informant), '.04q', go('.04ok'));
    talk(s, who(c.s09b.who), '.9b', go('.9bw'));
    const back = {field:c.informant, side:c.s09.local.who, entry:c.s01.bystander?.who || c.client}[c.s09b.back];
    talk(s, who(back), '.9bf');
    talk(s, who(c.s09b.who), '.9b', go('.9bs'));
    talk(s, 'xiaoman', '.10', go('.10r2'));
    talk(s, 'xiaoman', '.11'); talk(s, 'xiaoman', '.13s');
    talk(s, 'xiaoman', '.12', by(c.s14.next[1]));
    talk(s, who(c.hospital), '.15a'); talk(s, who(c.hospital), '.15x');
    talk(s, who(c.s16.who), '.16', go('.16h'));
    talk(s, who(c.mentor), '.17', go('.17w'));
    talk(s, who(c.librarian), '.17v' + who(c.librarian), opts => opts[1]);
    talk(s, who(c.mentor), '.17', go('.17r'));
    talk(s, who(c.client), '.18x');
    talk(s, who(c.client), '.18l', go('.18e'));
    talk(s, who(c.mentor), '.19', opts => opts[0]);
    const rec = s.done.at(-1);
    if (rec.kind !== 'limited') fail(c.id + ' the long way closed as ' + rec.kind + ', expected limited');
    // The misleading reading, two misreadings and the wrong turn: none of them costs past its first time.
    const t = c.s19.totals, want = t.base + 1 + 1 + 1 + c.s09.cost + 1 + 1;
    if (rec.slots !== want) fail(c.id + ' the long way: ' + rec.slots + ' slots, expected ' + want);
  } catch (e) { fail(c.id + ' the long way: ' + e.message); }
  // A save taken halfway resumes in the same version, with the same slots.
  for (const ver of ['A', 'B']) {
    try {
      const s = fresh(c.id, ver), who = n => V.idOf(n);
      talk(s, who(c.client), '.01', go('.01a'), by(c.s02.say));
      talk(s, who(c.mentor), '.03', go('.03r1'));
      const back = JSON.parse(JSON.stringify(s));
      V.played = {};
      talk(back, who(c.informant), '.04', go('.04p'), go('.04ok'));
      if (back.ic.ver !== ver || back.ic.slots !== 4) fail(c.id + ' resumed as ' + back.ic.ver + ' with ' + back.ic.slots + ' slots');
    } catch (e) { fail(c.id + ' resume ' + ver + ': ' + e.message); }
  }
  // Replays draw the version not yet played.
  V.played = {[c.id]: ['A']}; let s = V.fresh(3); s.flags.push('intern.opened');
  talk(s, V.idOf(c.client), '.01', go('.01a'), by(c.s02.say));
  if (s.ic.ver !== 'B') fail(c.id + ' replay drew ' + s.ic.ver + ' after 甲');
}

// ---- All twenty on one save, one after another ----
{
  const s = V.fresh(11); s.flags.push('intern.opened'); V.played = {};
  for (const c of V.icases) {
    try {
      const before = s.done.length;
      V.played = {[c.id]: ['B']}; route(c, 'A', {}, s);
      if (s.done.length !== before + 1) fail(c.id + ' did not close on the shared save');
    } catch (e) { fail(c.id + ' on the shared save: ' + e.message); }
  }
}

// ---- Nothing names the case before its closing meeting ----
const before = [...heard].filter(t => !t.includes(V.icases[0]?.s19.say));
for (const c of V.icases) {
  for (const t of before) {
    if (t.includes(c.title)) fail('the title of ' + c.id + ' shows in: ' + t.slice(0, 40));
    if (new RegExp('\\b' + c.id + '\\b').test(t)) fail(c.id + ' is named in: ' + t.slice(0, 40));
    if (t.includes(c.paper.pmid)) fail('the paper of ' + c.id + ' shows in: ' + t.slice(0, 40));
  }
}

// ---- Every line a player may hear is spoken somewhere ----
const md = process.argv[2];
if (md && fs.existsSync(md)) {
  const text = fs.readFileSync(md, 'utf8'), corpus = [...heard].join('\n');
  const end = text.indexOf('\n## 六、');
  if (end < 0) fail('the script has no section 六 to stop before');
  for (const c of V.icases) {
    const a = text.indexOf('\n# ' + c.id + '　'), b = text.indexOf('\n# ', a + 3);
    const part = text.slice(a, b < 0 || b > end ? end : b).split('\n')
      // Lines only teachers and writers read.
      .filter(l => !/^\*\*(教師與編劇用|導演提示|館員備註|教師解說|課後另發|原始研究)\*\*/.test(l) && !/^(學生若|若能指出|保留 |否則)/.test(l)).join('\n');
    // The answer key at 04 (判讀要點為「…」) and the kind of error at 16 (犯下「…」) are notes for the teacher.
    const quotes = [...part.replace(/(判讀要點為|犯下)「[^「」]*」/g, '').matchAll(/「((?:[^「」]|「[^「」]*」)+)」/g)].map(m => m[1]);
    // 「甲版的X，或乙版的Y」 names one option per data version; each half is what that version shows.
    const said = q => { const v = q.match(/^甲版的(.+)，或乙版的(.+)$/); return v ? corpus.includes(v[1].trim()) && corpus.includes(v[2].trim()) : corpus.includes(q); };
    const missing = [...new Set(quotes)].filter(q => !said(q) && (V.minor[c.id] || q !== c.s02.guardian));
    for (const q of missing) fail(c.id + ' never says 「' + q.slice(0, 50) + '」');
  }
  if (V.icases.some(c => JSON.stringify(c).includes('跨案回訪'))) fail('text from section 六 is in the case data');
} else console.log('(no course script given; quote check skipped)');

console.log(failures ? failures + ' failures' : 'All checks passed: ' + V.icases.length + ' cases, ' + heard.size + ' lines heard');
process.exit(failures ? 1 : 0);
