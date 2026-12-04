// Runs 汐尾村: the clock, where everyone is, conversations, the notebook and the save.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const V = window.Village, L = window.villageLayout;
const panel = $('panel'), body = $('body');
const KEY = 'harborVillageV2', DAY_START = 6 * 60 + 50, DUSK = 18 * 60 + 30, NIGHT = 19 * 60 + 30;
const MEETING_AFTER = Math.min(4, V.cases.length);

V.linkFacts(cases);
const baseNodes = V.nodes.slice();
let s = load(), engine = null, pending = false, saveAt = 0, duskWarned = false;
V.nodes = baseNodes.concat(V.rumorNodes(s.seed));

function load() {
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved && saved.v === 2) return saved; } catch {}
  return V.fresh((Math.random() * 2 ** 32) >>> 0);
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
const esc = v => { const el = document.createElement('span'); el.textContent = V.fill(s, String(v ?? '')); return el.innerHTML; };
// The professor the player works with, by name and pronoun; before joining one, just 教授.
const profName = () => V.profs[V.partner(s)] || '教授', profHe = () => V.partner(s) === 'pyang' ? '他' : '她';
const clock = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
const caseOf = id => V.cases.find(c => c.id === id);

// ---- People and things in the world ----
const people = V.people;
for (const p of people) window.harborFigureCast?.set(p.name, {form:p.form, years:p.years, cut:p.cut, role:p.role, palette:p.palette, hair:p.hair, hairLight:p.hairLight});
const placed = V.items.filter(i => !i.noplace && i.at);
// Passers-by: villagers with no case of their own who walk a loop by day and nod when spoken to.
const extras = [
  {name:'散步的阿伯', form:'man', years:76, cut:'crop', pace:.72, hours:[6, 18.6], period:44,
   route:[[-.1, -4], [12, 1.2], [24, 30.5], [34, 29], [14, 1.2]], lines:['「散步啦，醫生叫我每天走。」', '「少年欸，你不是這裡人喔？」', '「海風吹一吹，比吃藥有效。」']},
  {name:'提菜籃的阿桑', form:'woman', years:61, cut:'crop', pace:.85, hours:[6.5, 12], period:38,
   route:[[-25, 18.5], [-38, 9.4], [-10, 9.4], [2, 9.4], [-21, 21]], lines:['「今天的白帶魚很漂亮，你要不要？」', '「我趕著回去煮飯，歹勢。」']},
  {name:'送貨的少年', form:'man', years:24, cut:'swept', pace:1.35, hours:[8, 17.5], period:26,
   route:[[-38, 9.4], [8, 9.4], [40, 9.4], [12, 1.2], [-30, 1.2]], lines:['「借過借過，這箱很重。」', '「阿珠姐的貨，下午還有一趟。」']},
  {name:'拍照的遊客', form:'woman', years:28, cut:'tied', pace:.8, hours:[9, 16.5], period:52,
   route:[[2, -12.5], [-3, -1.5], [10, -8], [6, 40], [24, 31]], lines:['「請問，媽祖廟可以拍照嗎？」', '「這裡好安靜喔，跟台北差好多。」']},
  {name:'陪拍照的男友', form:'man', years:30, cut:'parted', pace:.8, hours:[9, 16.5], period:52, lag:3,
   route:[[3.2, -12.2], [-2, -1], [11, -7.4], [7, 40.5], [25, 31.4]], lines:['「她拍，我負責拿東西。」']},
  {name:'健走的阿姨', form:'woman', years:55, cut:'bob', pace:1.3, hours:[6, 8.5], period:30,
   route:[[24, 30.5], [50, 34], [34, 29], [12, 1.2], [-20, 1.2], [12, 1.2]], lines:['「早！一天一萬步喔。」']},
  {name:'健走的阿姨', form:'woman', years:55, cut:'bob', pace:1.3, hours:[16.8, 18.5], period:30, alias:true,
   route:[[24, 30.5], [50, 34], [34, 29], [12, 1.2]], lines:['「傍晚走比較涼。」']},
  {name:'補網的阿叔', form:'man', years:66, cut:'crop', pace:.8, hours:[7, 16], period:90,
   route:[[-33, 28.2], [-35, 27.6]], action:'inspect', lines:['「網破了就補，補到不能補再換。」', '「你踩到我的網了……沒關係啦。」']},
  {name:'釣魚的阿伯', form:'man', years:70, cut:'crop', pace:.7, hours:[6.2, 17], period:600,
   route:[[6, 48]], action:'look', lines:['「噓，魚會跑掉。」', '「今天沒什麼咬，昨天比較多。」']},
  {name:'等公車的學生', form:'woman', years:19, cut:'tied', pace:1.1, hours:[7, 8.3], period:600,
   route:[[7.2, -43.2]], lines:['「公車又慢了。」']},
  {name:'廟口的志工', form:'woman', years:64, cut:'bob', pace:.8, hours:[7, 11.5], period:40,
   route:[[-1, -12], [5, -12], [8, -9], [-4, -9]], action:'inspect', lines:['「香爐的灰要常常清，不然會燒起來。」', '「你要拜拜嗎？香在那邊，自由樂捐。」']},
  {name:'騎樓下的阿嬤', form:'woman', years:83, cut:'crop', pace:.5, hours:[8, 17], period:600,
   route:[[48.5, 11.3]], action:'idle', lines:['阿嬤笑一笑，用台語說了什麼，你只聽懂「吃飽沒」。']},
  {name:'巡田水的阿伯', form:'man', years:69, cut:'crop', pace:.8, hours:[6, 10], period:60,
   route:[[64, -25.8], [69, -12], [62.4, -5]], action:'inspect', lines:['「水夠了，再多稻子會爛根。」']}
];
for (const e of extras) if (!e.alias) window.harborFigureCast?.set(e.name, {form:e.form, years:e.years, cut:e.cut});
// A passer-by's target changes every `period` game minutes along their route; outside their hours they are indoors.
function extraPlan(e, k) {
  return () => {
    const h = s.min / 60;
    if (h < e.hours[0] || h >= e.hours[1]) return {key:'off', x:e.route[0][0], z:e.route[0][1], hidden:true};
    const step = Math.floor((s.min + (e.lag || 0) + k * 7) / e.period), [x, z] = e.route[step % e.route.length];
    return {key:s.day + ':' + step, x, z, action:e.action || 'idle', from:{x:e.route[0][0], z:e.route[0][1]}};
  };
}
function passerby(k) {
  const e = extras[k];
  show(`<small>路人</small><h2>${e.name}</h2><p>${V.pick(e.lines, e.name + s.day + Math.floor(s.min / 30), s.seed)}</p>`);
  button('點點頭，繼續走', close);
}
const stations = [
  ...people.map(p => ({name:p.name, place:p.title, type:'person', pace:p.pace, scale:p.scale, plan:planFor(p), ...start(p)})),
  ...placed.map((i, k) => {
    // Different things left on one spot sit side by side instead of inside each other.
    const at = V.spot(s, i), sp = L.spots[at], h = sp.heading || 0, kinds = [...new Set(placed.filter(o => V.spot(s, o) === at).map(o => o.model))];
    const off = (kinds.indexOf(i.model) - (kinds.length - 1) / 2) * .34;
    return {name:i.name, place:i.name, type:'item', model:i.model, x:sp.x + Math.cos(h) * off, y:i.y ?? .8, z:sp.z - Math.sin(h) * off, heading:h};
  }),
  ...extras.map((e, k) => ({name:e.name, place:'路人', type:'person', pace:e.pace, plan:extraPlan(e, k), x:e.route[0][0], z:e.route[0][1]}))
];
function start(p) { const d = L.doors[p.id] || [0, 0]; return {x:d[0], z:d[1]}; }
const door = p => { const d = L.doors[p.id] || [0, 0]; return {x:d[0], z:d[1]}; };

// A day's timetable, with each entry nudged a few minutes so no two days look rehearsed.
function today(p) {
  if (p.id === 'doctor' && s.day % 2 === 0) return [];
  return p.day.map((e, k) => [e[0] + ((V.hash(p.id + '|' + s.day + '|' + k) % 21) - 10) / 100, e[1], e[2]]);
}
function planFor(p) {
  return () => {
    const h = s.min / 60, list = today(p);
    let k = -1;
    for (let i = 0; i < list.length; i++) if (h >= list[i][0]) k = i;
    const home = door(p), key = s.day + ':' + k;
    if (k < 0) return {key, ...home, hidden:true};
    const [, where, what] = list[k], prev = list[k - 1];
    const from = !prev || prev[1] === 'home' ? home : prev[1] === 'hide' ? L.spots[prev[2]] : null;
    if (where === 'home') return {key, ...home, hidden:true, from};
    if (where === 'hide') { const sp = L.spots[what]; return {key, x:sp.x, z:sp.z, hidden:true, from}; }
    const sp = L.spots[where];
    return {key, x:sp.x, z:sp.z, heading:sp.heading, seat:Boolean(sp.seat), action:what || 'idle', from};
  };
}
// Where someone can usually be found, as the notebook phrases it.
function haunt(p) {
  const counts = {};
  p.day.forEach((e, k) => { if (e[1] !== 'home' && e[1] !== 'hide') { const n = V.placeOf(e[1]); const span = (p.day[k + 1]?.[0] ?? 19) - e[0]; counts[n] = (counts[n] || 0) + span; } });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]).join('、') || '村子裡';
}

V.presence = npc => {
  const i = people.findIndex(p => p.id === npc), a = engine?.actor?.(i), me = engine?.where?.();
  return Boolean(a && me && !a.hidden && Math.hypot(a.x - me.x, a.z - me.z) < 9);
};
// Two cases can leave the same kind of thing on the same spot (怡君's laptop); one copy is drawn.
function syncItems() {
  const visible = new Set(V.items_here(s).map(i => i.id)), drawn = new Set();
  placed.forEach((item, k) => {
    const key = V.spot(s, item) + '|' + item.model, show = visible.has(item.id) && !drawn.has(key);
    if (show) drawn.add(key);
    engine?.setHidden?.(people.length + k, !show);
  });
}

// ---- The village meeting closes the story once enough households have answers ----
V.nodes.push({id:'gen.chief.meeting', npc:'chief', ask:'村長，大家想開的那個說明會……', if:'closed>=' + MEETING_AFTER + ' !flag:village.met',
  say:'對啦，我想就這禮拜開。活動中心晚上七點，大家都會來，聽說連記者也要來。你要上去講。大家只想知道一件事：我們這裡，到底是不是癌症村？',
  opts:[
    {t:'我會照實講。我看過的那幾家，病是各自走不同的路來的。村子是不是真的比較多人得癌症，要跟別的地方用一樣的方法算過才知道，這次調查還沒做到這一步。', do:'flag:village.met flag:village.honest'},
    {t:'我會說，大家生病一定跟這裡的水跟土有關，要政府來查。', do:'flag:village.met flag:village.blame'},
    {t:'我會說，那些都是遺傳的，跟村子沒關係，大家可以放心。', do:'flag:village.met flag:village.dismiss'}
  ]});
const meetingEndings = {
  honest:'說明會開到快十點。有人不滿意，說講了半天還是不知道。阿娥站起來說：「至少他沒有騙我們。」村長隔天把衛生局的電話抄在公告欄上，說要請他們來好好算一次。記者寫的那篇，後來沒有人再提起。',
  blame:'消息隔天就上了地方新聞。魚價跌了兩成，阿忠在拍賣場一句話也沒說。怡君在說明會後找到你：「你看過的那幾家，沒有一家的證據指向水或土。」宋小姐也搖搖頭。村子吵了好一陣子，誰也說服不了誰。',
  dismiss:'村長鬆了一口氣，大家也是。只有阿水伯在散會的時候嘟囔了一句：「我抽了五十年的菸，也是遺傳的喔？」幾個人笑了，笑完又安靜下來。怡君後來跟你說，不是每一家都跟遺傳有關，這樣講太快了。'
};

// ---- Panels ----
function show(markup, locked = false) {
  body.innerHTML = (locked ? '' : '<button class="close" aria-label="返回探索">×</button>') + markup;
  if (!locked) body.firstChild.onclick = close;
  pending = locked;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function close() { if (pending) return; panel.close(); afterTalk(); }
panel.addEventListener('cancel', e => { if (pending) e.preventDefault(); else setTimeout(afterTalk); });
// Browsers let a repeated Escape through; an unanswered question simply comes back.
panel.addEventListener('close', () => { if (pending) panel.showModal(); });
function button(label, action, cls = 'choice') {
  const el = document.createElement('button'); el.className = cls; el.textContent = V.fill(s, label); el.onclick = action; body.append(el); return el;
}
function cite(text, sources) {
  return esc(text).replace(/\[([\d,\s]+)\]/g, (raw, list) => list.split(',').map(n => {
    const src = sources?.[Number(n) - 1];
    return src ? '<a class="ref" target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/' + src.pmid + '/">[' + n.trim() + ']</a>' : '[' + n + ']';
  }).join(''));
}
function toast(text) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = text;
  $('toasts').append(el); setTimeout(() => el.classList.add('gone'), 3400); setTimeout(() => el.remove(), 4200);
}
function report(events) {
  for (const e of events) {
    if (e.type === 'clue') { const f = V.factText(e.id); toast('記進手記：' + (V.facts[e.id] ? f.ask : f.text).slice(0, 30) + '…'); window.questAudio?.play('paper'); }
    else if (e.type === 'tool') { toast('拿到了：' + (V.tools[e.id]?.name || e.id)); window.questAudio?.play('collect'); }
    else if (e.type === 'quest' && e.state === 'active') { const c = caseOf(e.id); toast('你決定幫忙：' + c.title); window.questAudio?.play('success'); }
    else if (e.type === 'rumor') toast('你把這件事記了下來。');
    else if (e.type === 'run') toast(profName() + '答應去查了。過幾個鐘頭再去找' + profHe() + '。');
  }
  syncItems();
  persist();
  hud();
}
function hud() { $('chapter').textContent = '第 ' + s.day + ' 天 · ' + clock(s.min); }

// ---- Conversations ----
let talker = -1;
function who(p) { return V.ok(s, 'met:' + p.id) ? p.name : p.title; }
function head(p) { return '<small>' + esc(V.ok(s, 'met:' + p.id) ? p.title : '') + '</small><h2>' + esc(who(p)) + '</h2>'; }
function converse(i) {
  const p = people[i]; talker = i; $('arrival').hidden = true;
  const forced = V.forced(s, p.id);
  if (forced) return node(i, forced);
  const first = !V.ok(s, 'met:' + p.id);
  V.apply(s, 'met:' + p.id);
  const line = first ? V.pick(p.greet, p.id + 'first', s.seed) : V.pick(p.greet, p.id + '|' + s.day + '|' + s.min, s.seed);
  topics(i, '', line + (first ? '（' + p.name + '，' + p.title + '）' : ''));
}
function speak(i, text) { engine?.speak?.(i, text); window.questAudio?.play('talk'); }
function topics(i, said, reply) {
  const p = people[i];
  show(head(p) + (said ? '<p class="you">' + esc(said) + '</p>' : '') + (reply ? '<p class="answer">' + esc(reply) + '</p>' : ''));
  panel.classList.add('conversation');
  if (reply) speak(i, reply);
  const list = V.topics(s, p.id).filter(n => !n.smalltalk);
  list.forEach(n => button(n.ask, () => node(i, n, n.ask)));
  button('聊聊天', () => chat(i), 'choice soft');
  button('先這樣，下次再聊', close, 'choice soft');
}
function chat(i) {
  const p = people[i];
  const rumor = V.topics(s, p.id).find(n => n.smalltalk);
  if (rumor) return node(i, rumor, '最近村子裡有什麼事嗎？');
  s.chat = s.chat || {};
  const k = s.chat[p.id] = (s.chat[p.id] || 0) + 1;
  const order = p.small.map((x, j) => j).sort((a, b) => V.hash(p.id + a + s.seed) - V.hash(p.id + b + s.seed));
  const line = p.small[order[(k - 1) % order.length]];
  const ev = [];
  if (k === 1) V.apply(s, 'trust:' + p.id + '+1', ev);
  V.advance(s, 4); report(ev);
  topics(i, '（隨口聊了幾句）', line);
}
function node(i, n, said, resume) {
  const ev = resume ? [] : V.open(s, n), text = V.say(s, n), opts = V.options(s, n);
  const p = people[i];
  show(head(p) + (said ? '<p class="you">' + esc(said) + '</p>' : '') + '<p class="answer">' + esc(text) + '</p>', opts.length > 0);
  panel.classList.add('conversation');
  speak(i, text); report(ev);
  if (!opts.length) { continueTopics(i); return; }
  opts.forEach(o => button(o.t, () => pick(i, n, o)));
}
function continueTopics(i) {
  const p = people[i];
  const list = V.topics(s, p.id).filter(n => !n.smalltalk);
  list.forEach(n => button(n.ask, () => node(i, n, n.ask)));
  button('聊聊天', () => chat(i), 'choice soft');
  button('先這樣，下次再聊', close, 'choice soft');
}
function pick(i, n, o) {
  pending = false;
  const ev = [], next = V.choose(s, n, o, ev);
  report(ev);
  const closed = ev.find(e => e.type === 'closed');
  if (closed) return debrief(closed.id, o);
  if (n.id === 'gen.chief.meeting') return meeting();
  if (next) return next.model ? item(next, o.t) : node(i, next, o.t);
  topics(i, o.t, '');
}

// ---- Things ----
function item(it, said, done) {
  talker = -1;
  const ev = done ? [] : V.open(s, it), opts = done ? [] : V.options(s, it);
  show('<small>查看</small><h2>' + esc(it.name) + '</h2>' + (said ? '<p class="you">' + esc(said) + '</p>' : '') + (done ? '' : '<p class="answer">' + esc(V.say(s, it)) + '</p>'), false);
  report(ev);
  window.questAudio?.play('paper');
  opts.forEach(o => button(o.t, () => {
    const ev2 = [], next = V.choose(s, it, o, ev2); report(ev2);
    if (next) item(next, o.t); else close();
  }));
  if (!opts.length) button('放回去', close, 'choice soft');
}
function visit(i) {
  if (i >= people.length + placed.length) return passerby(i - people.length - placed.length);
  if (i < people.length) return converse(i);
  const it = placed[i - people.length], here = V.items_here(s);
  if (!it || !here.includes(it)) return;
  const together = placed.filter(o => here.includes(o) && V.spot(s, o) === V.spot(s, it));
  if (together.length < 2) return item(it);
  show('<small>查看</small><h2>這裡有幾樣東西</h2>');
  together.forEach(o => button(o.name + '（' + caseOf(o.case).title + '）', () => item(o)));
  button('先不看', close, 'choice soft');
}

// ---- Closing a case ----
function debrief(caseId, chosen) {
  const c = caseOf(caseId), q = V.quest(s, caseId);
  const ending = q.outcome === 'wrong' ? (c.epilogue.wrong[chosen.dec] || Object.values(c.epilogue.wrong)[0]) : c.epilogue[q.outcome];
  const verdictWord = {clear:'水落石出', 'clear.lied':'水落石出，但你說過一個謊', 'shaky.thin':'方向對了，證據還不夠', 'shaky.misled':'和教授走岔了路', 'shaky.alone':'一個人下的結論'}[V.ending(s, caseId)] || '走錯了方向';
  const missing = (c.needs || []).filter(id => !s.clues.includes(id) && V.facts[id]).map(id => V.facts[id]);
  const original = c.decisions[chosen.dec];
  show('<small>' + esc(c.title) + '</small><h2>' + verdictWord + '</h2><p class="answer">' + esc(ending) + '</p>' +
    '<h3>回頭看這件事</h3><p>' + cite(original[1], c.sources) + '</p>' +
    (missing.length ? '<h3>你還沒弄清楚的地方</h3><ul>' + missing.map(f => '<li>' + esc(f.ask) + '</li>').join('') + '</ul>' : '') +
    (s.flags.includes(caseId + '.mech.done') ? '' : V.partner(s) === 'pyang' ? '<h3>羊教授的簿子</h3><p>這一家的那一頁，機制那一欄還空著。你沒有和羊教授一起把它想清楚。</p>' : V.partner(s) ? '<h3>朱教授的牆上</h3><p>這一家的圖釘旁邊，還沒有寫上任何機制。你沒有和朱教授一起把它想清楚。</p>' : '<h3>沒有找教授</h3><p>你沒有找村子裡的教授一起把這一家的機制想清楚。</p>') +
    '<h3>這件事背後的研究</h3><p class="lead">' + esc(c.original.title) + '：' + esc(c.original.topic || '') + '</p><ol class="sources">' +
    c.sources.map(src => '<li><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/' + src.pmid + '/">' + esc(src.title) + '</a></li>').join('') + '</ol>');
  window.questAudio?.play(q.outcome === 'wrong' ? 'wrong' : 'success');
  button('回到村子裡', close);
}
function meeting() {
  const kind = ['honest', 'blame', 'dismiss'].find(k => s.flags.includes('village.' + k));
  s.ending = kind; persist();
  const rows = V.cases.map(c => { const q = V.quest(s, c.id); return q.state === 'closed' ? '<li>' + esc(c.title) + '：' + {clear:'說清楚了', shaky:'說了，但根據不足', wrong:'說錯了'}[q.outcome] + '</li>' : ''; }).join('');
  show('<small>說明會那天晚上</small><h2>汐尾村</h2><p class="answer">' + esc(meetingEndings[kind]) + '</p><h3>你經手的事</h3><ul>' + rows + '</ul><p class="lead">還沒問完的人家還在村子裡。你可以繼續待著，也可以從選單重新開始一次，換一條路走。</p>');
  button('繼續待在村子裡', close);
}

// ---- Notebook ----
function journal(tab = 'cases') {
  const tabs = [['cases', '委託'], ['clues', '線索'], ['lab', '教授'], ['people', '村民'], ['tools', '隨身物品'], ['said', '說過的話']];
  show('<small>第 ' + s.day + ' 天 ' + clock(s.min) + '</small><h2>調查手記</h2><nav class="tabs">' + tabs.map(([k, t]) => '<button data-tab="' + k + '"' + (k === tab ? ' aria-current="true"' : '') + '>' + t + '</button>').join('') + '</nav><div id="page"></div>');
  body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => journal(b.dataset.tab));
  const page = $('page');
  if (tab === 'cases') {
    const list = V.cases.map(c => ({c, q:V.quest(s, c.id)})).filter(x => x.q.state !== 'unknown');
    page.innerHTML = list.length ? list.map(({c, q}) => '<section class="entry"><strong>' + esc(q.state === 'rumor' ? '聽說的事' : c.title) + '</strong><span class="tag">' + {rumor:'傳聞', active:'進行中', closed:{clear:'已說明', shaky:'根據不足', wrong:'判斷錯誤'}[q.outcome]}[q.state] + '</span><p>' + esc(q.state === 'rumor' ? c.rumors[+q.rumors[0]]?.say.slice(0, 60) + '……' : c.teaser) + '</p></section>').join('') : '<p class="lead">還沒有人託你什麼事。先在村子裡走走，跟大家聊聊。</p>';
  } else if (tab === 'clues') {
    const groups = V.cases.map(c => ({c, ids:s.clues.filter(id => id.startsWith(c.id + '/') || id.startsWith(c.id + '.'))})).filter(g => g.ids.length);
    page.innerHTML = groups.length ? groups.map(({c, ids}) => '<h3>' + esc(V.quest(s, c.id).state === 'rumor' ? '傳聞' : c.title) + '</h3>' + ids.map(id => {
      const f = V.factText(id);
      return V.facts[id] ? '<section class="entry fact"><strong>' + esc(f.ask) + '</strong><p>' + cite(f.text, c.sources) + '</p></section>' : '<section class="entry"><p>' + esc(f.text) + '</p></section>';
    }).join('')).join('') : '<p class="lead">手記還是空的。</p>';
  } else if (tab === 'lab') {
    const work = V.cases.filter(c => c.lab && s.flags.includes(c.id + '.lab'));
    const seen = Object.keys(V.profs).filter(id => s.met.includes(id)).map(id => V.profs[id]);
    page.innerHTML = !V.partner(s) ? '<p class="lead">' + (seen.length ? '你見過' + seen.join('和') + '，還沒答應跟誰一起查。' : s.flags.includes('hint.zhu') && !s.flags.includes('hint.yang') ? '村子裡的人說，後面那條路對面、竹林前那間日本宿舍，住著一位退休的朱教授。' : s.flags.includes('hint.yang') && !s.flags.includes('hint.zhu') ? '村子裡的人說，後面那條路的路尾，門口綁一隻羊的水泥厝，住著一位退休的羊教授。' : s.flags.includes('prof.known') ? '村子裡的人說，後面那條路的兩頭住著兩位退休教授：竹林前日本宿舍的朱教授，和路尾那間水泥厝的羊教授。兩個人四十年沒講話。' : '你還不認識村子裡的教授。') + '</p>' :
      work.length ? work.map(c => {
        const runs = c.lab.designs.filter(d => s.runs[c.id + '.' + d.id]).map(d => {
          const k = c.id + '.' + d.id, done = s.flags.includes(c.id + '.res.' + d.id);
          return '<li>' + esc(d.t) + '<span class="tag">' + (done ? '結果已讀' : V.test(s, 'ready:' + k) ? '有消息了，去找' + profHe() : '等' + profHe() + '回音') + '</span></li>';
        }).join('');
        const mech = s.flags.includes(c.id + '.mech.done') ? (s.clues.includes(c.id + '.mech') ? '機制已經拼出來了。' : '機制那一步，沒能說服' + profHe() + '。') : '還沒和' + profHe() + '一起說出機制。';
        return '<section class="entry"><strong>' + esc(c.title) + '</strong><span class="tag">還能請' + profHe() + '查 ' + Math.max(0, V.runsLeft(s, c.id)) + ' 項</span>' + (runs ? '<ul>' + runs + '</ul>' : '<p>還沒請' + profHe() + '查任何東西。</p>') + '<p>' + mech + '</p></section>';
      }).join('') : '<p class="lead">' + profName() + '在等你帶消息回去。哪一家的事讓你放心不下，就去' + profHe() + '那裡坐坐。</p>';
  } else if (tab === 'people') {
    page.innerHTML = people.filter(p => s.met.includes(p.id)).map(p => '<section class="entry"><strong>' + esc(p.name) + '</strong><span class="tag">' + esc(p.title) + '</span><p>常在' + esc(haunt(p)) + '。</p></section>').join('') || '<p class="lead">你還沒跟誰說過話。</p>';
  } else if (tab === 'tools') {
    page.innerHTML = s.tools.map(id => '<section class="entry"><strong>' + esc(V.tools[id]?.name) + '</strong><p>' + esc(V.tools[id]?.text) + '</p></section>').join('') || '<p class="lead">背包裡只有筆記本和一支快沒水的原子筆。</p>';
  } else {
    page.innerHTML = s.log.slice().reverse().map(l => '<section class="entry"><span class="tag">第 ' + l.day + ' 天 ' + clock(l.min) + '</span><p>' + esc(l.said) + '</p></section>').join('') || '<p class="lead">你還沒做過什麼選擇。</p>';
  }
}

// ---- Time ----
function sleep(text) {
  const learned = s.clues.length - (s.cluesAtDawn || 0);
  s.day += 1; s.min = DAY_START - 20; s.cluesAtDawn = s.clues.length; duskWarned = false;
  s.pos = {x:41, z:7.2, h:Math.PI};
  engine?.place?.(41, 7.2, Math.PI); engine?.settle?.(); syncItems(); persist(); hud();
  show('<small>海角民宿</small><h2>第 ' + s.day + ' 天</h2><p class="answer">' + esc(text) + '</p><p class="lead">昨天你的手記多了 ' + learned + ' 條。</p>');
  button('出門', close);
}
function rest() {
  show('<small>' + clock(s.min) + '</small><h2>找個地方歇一下</h2><p>村子裡的人各有各的作息。等一等，想找的人也許就出現了。</p>');
  const wait = m => () => { V.advance(s, m); engine?.settle?.(); syncItems(); persist(); close(); };
  button('坐一下，半個鐘頭', wait(30));
  button('等一個鐘頭', wait(60));
  if (s.min >= 16 * 60) button('回民宿休息', () => sleep('你早早回到民宿。老闆娘端來一碗熱湯，說今天的風比較大。你翻了翻手記，不知不覺就睡著了。'));
  button('先不用', close, 'choice soft');
}
function menu() {
  show('<small>汐尾村</small><h2>選單</h2><p class="lead">村子裡的對話一旦說出口就收不回來。重新開始會換一批傳聞的來源與物品的位置，你也得重新認識每一個人。</p>');
  button('看看操作方式', () => $('guide').click());
  button('從頭開始（目前的進度會消失）', () => {
    show('<h2>確定要重新開始嗎？</h2><p>手記、委託和大家對你的印象都會清空。</p>');
    button('確定，重新開始', () => { localStorage.removeItem(KEY); location.reload(); });
    button('不要', close, 'choice soft');
  });
  button('繼續', close, 'choice soft');
}
function afterTalk() {
  talker = -1; pending = false;
  syncItems();
}
window.villageClockMinutes = () => s.min;
window.villageDay = () => s.day;
window.villageSeed = () => s.seed;
window.villageTick = dt => {
  s.min += dt;
  if (s.min >= DUSK && !duskWarned) { duskWarned = true; toast('天色暗下來了。民宿的晚餐七點半開飯。'); }
  if (s.min >= NIGHT) return sleep('天黑了，街上的店一家家拉下鐵門。你沿著海風走回民宿，躺下沒多久就睡著了。');
  saveAt += dt;
  for (const k of Object.keys(s.runs)) if (!s.runs[k].told && V.test(s, 'ready:' + k)) { s.runs[k].told = true; toast(profName() + '託人帶話：「你上次問的，有消息了。」'); }
  if (saveAt > 5) { saveAt = 0; const w = engine?.where?.(); if (w) s.pos = {x:w.x, z:w.z, h:w.heading}; persist(); }
  hud();
};

// ---- Start ----
$('journal').onclick = () => journal();
$('menu').onclick = menu;
$('rest').onclick = rest;
$('jump').onclick = () => engine?.jump?.();
$('dismiss').onclick = () => $('arrival').hidden = true;
window.questAudio?.scene('village');
engine = window.startWorld($('world'), stations, visit, false, 'village');
engine?.settle?.();
if (s.pos) engine?.place?.(s.pos.x, s.pos.z, s.pos.h);
else {
  engine?.place?.(13.5, -40.5, 0);
  $('sender').textContent = '林村長傳來的簡訊';
  $('hook').textContent = '調查員您好，我是汐尾村的村長。新聞說我們這裡是「癌症村」，村民都很不安。您到了以後先到海角民宿放行李，鑰匙在櫃檯。有空來活動中心找我，或是到廟口的麵店坐坐，大家都在那裡。';
  $('arrival').hidden = false;
}
syncItems();
$('chapter').textContent = '第 ' + s.day + ' 天 · ' + clock(s.min);
// A question left unanswered when the page closed is waiting when it opens again.
if (s.pending) { const n = V.node(s.pending), i = people.findIndex(p => p.id === n?.npc); if (i >= 0) node(i, n, null, true); else s.pending = null; }
window.villageDebug = {state:() => s, V, engine:() => engine, visit, journal};
})();
