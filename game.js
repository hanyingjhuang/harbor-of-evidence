// Runs 汐尾村: the clock, where everyone is, conversations, the notebook and the save.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const V = window.Village, L = window.villageLayout;
const panel = $('panel'), body = $('body');
// Progress is saved on this device. The internship save takes over from the earlier village save: who the
// player has met, trusts and works with carries over, the retired cases do not. Which data versions have
// been played is kept under its own key, so starting over still draws the version not yet played.
const KEY = 'harborInternV1', OLD_KEY = 'harborVillageV2', PLAYED_KEY = 'harborInternPlayed';
const MEETING_AFTER = 4;
let resumed = false, saveFailed = false;
try { V.played = JSON.parse(localStorage.getItem(PLAYED_KEY)) || {}; } catch { V.played = {}; }
const baseNodes = V.nodes.slice();
let s = load(), engine = null, pending = false, saveAt = 0, real = 0;
V.nodes = baseNodes.concat(V.rumorNodes(s.seed));

function load() {
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved && saved.v === 3) { resumed = true; return saved; } } catch {}
  const fresh = V.fresh((Math.random() * 2 ** 32) >>> 0);
  try {
    const old = JSON.parse(localStorage.getItem(OLD_KEY));
    if (old && old.v === 2) {
      fresh.seed = old.seed >>> 0; fresh.met = old.met || []; fresh.trust = old.trust || {};
      fresh.flags = (old.flags || []).filter(f => /^(partner\.|partnered$|prof\.known$|hint\.)/.test(f));
    }
  } catch {}
  return fresh;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem(PLAYED_KEY, JSON.stringify(V.played)); }
  catch { if (!saveFailed) { saveFailed = true; toast('這台裝置無法存檔，關掉頁面後進度不會留下。'); } }
}
const esc = v => { const el = document.createElement('span'); el.textContent = V.fill(s, String(v ?? '')); return el.innerHTML; };
// The professor the player works with, by name; before joining one, just 教授.
const profName = () => V.profs[V.partner(s)] || '教授';
const clock = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

// ---- People and things in the world ----
// How the investigator handles each kind of thing: the action offered, the pose, the sound, and how it is put back.
const handling = {
  letter:{verb:'拆開來看', pose:'read', sound:'paper', done:'摺好收回信封'},
  folder:{verb:'翻開資料夾', pose:'read', sound:'pages', done:'闔上，放回原處'},
  chart:{verb:'翻閱講義', pose:'read', sound:'pages', done:'放回去'},
  laptop:{verb:'看看螢幕', pose:'inspect', sound:'item', done:'把螢幕轉回去'},
  poster:{verb:'湊近看', pose:'look', sound:'inspect', done:'退後一步'},
  album:{verb:'一頁頁翻', pose:'read', sound:'pages', done:'闔上，放回去'},
  clipping:{verb:'拿起來讀', pose:'read', sound:'paper', done:'放回原處'},
  notebook:{verb:'翻開來看', pose:'read', sound:'pages', done:'闔上，放回去'},
  jar:{verb:'打開鐵罐', pose:'inspect', sound:'item', done:'把蓋子蓋回去'},
  box:{verb:'翻一翻', pose:'inspect', sound:'item', done:'收好'},
  journal:{verb:'翻閱', pose:'read', sound:'pages', done:'放回架上'},
  leaflet:{verb:'拿起來看', pose:'read', sound:'paper', done:'放回去'}
};
const people = V.people;
for (const p of people) window.harborFigureCast?.set(p.name, {form:p.form, years:p.years, cut:p.cut, role:p.role, palette:p.palette, hair:p.hair, hairLight:p.hairLight});
const placed = V.items.filter(i => !i.noplace && i.at);
// Passers-by: villagers with no case of their own who walk a loop by day and nod when spoken to.
const extras = [
  {name:'散步的阿伯', form:'man', years:76, cut:'crop', pace:.72, hours:[6, 18.6], period:44,
   route:[[.2, -4], [12, 1.2], [24.2, 31.1], [34, 29], [14, 1.2]], lines:['「散步啦，醫生叫我每天走。」', '「小姐，你不是這裡人喔？」', '「海風吹一吹，比吃藥有效。」']},
  {name:'提菜籃的阿桑', form:'woman', years:61, cut:'crop', pace:.85, hours:[6.5, 12], period:38,
   route:[[-25, 18.5], [-38, 9.4], [-10, 9.4], [2, 9.4], [-21, 21]], lines:['「今天的白帶魚很漂亮，你要不要？」', '「我趕著回去煮飯，歹勢。」']},
  {name:'送貨的少年', form:'man', years:24, cut:'swept', pace:1.35, hours:[8, 17.5], period:26,
   route:[[-38, 9.4], [8, 9.4], [40, 9.4], [12, 1.2], [-30, 1.2]], lines:['「借過借過，這箱很重。」', '「阿珠姐的貨，下午還有一趟。」']},
  {name:'拍照的遊客', form:'woman', years:28, cut:'tied', pace:.8, hours:[9, 16.5], period:52,
   route:[[2, -12.5], [-2.7, -1], [10, -8], [6, 40], [24.3, 31.1]], lines:['「請問，媽祖廟可以拍照嗎？」', '「這裡好安靜喔，跟台北差好多。」']},
  {name:'陪拍照的男友', form:'man', years:30, cut:'parted', pace:.8, hours:[9, 16.5], period:52, lag:3,
   route:[[3.2, -12.2], [-2, -1], [11, -7.4], [7, 40.5], [25, 31.4]], lines:['「她拍，我負責拿東西。」']},
  {name:'健走的阿姨', form:'woman', years:55, cut:'bob', pace:1.3, hours:[6, 8.5], period:30,
   route:[[24.2, 31.1], [50, 34], [34, 29], [12, 1.2], [-20, 1.2], [12, 1.2]], lines:['「早！一天一萬步喔。」']},
  {name:'健走的阿姨', form:'woman', years:55, cut:'bob', pace:1.3, hours:[16.8, 18.5], period:30, alias:true,
   route:[[24.2, 31.1], [50, 34], [34, 29], [12, 1.2]], lines:['「傍晚走比較涼。」']},
  {name:'補網的阿叔', form:'man', years:66, cut:'crop', pace:.8, hours:[7, 16], period:90,
   route:[[-33, 28.2], [-35, 27.6]], action:'inspect', lines:['「網破了就補，補到不能補再換。」', '「你踩到我的網了……沒關係啦。」']},
  {name:'釣魚的阿伯', form:'man', years:70, cut:'crop', pace:.7, hours:[6.2, 17], period:600,
   route:[[6, 48]], action:'look', lines:['「噓，魚會跑掉。」', '「今天沒什麼咬，昨天比較多。」']},
  {name:'等公車的學生', form:'woman', years:19, cut:'tied', pace:1.1, hours:[7, 8.3], period:600,
   route:[[7.2, -43.2]], lines:['「公車又慢了。」']},
  {name:'廟口的志工', form:'woman', years:64, cut:'bob', pace:.8, hours:[7, 11.5], period:40,
   route:[[-1, -12], [5, -12], [8, -9], [-4, -9]], action:'inspect', lines:['「香爐的灰要常常清，不然會燒起來。」', '「你要拜拜嗎？香在那邊，自由樂捐。」']},
  {name:'騎樓下的阿嬤', form:'woman', years:83, cut:'crop', pace:.5, hours:[8, 17], period:600,
   route:[[48, 11.3]], action:'look', lines:['阿嬤笑一笑，用台語說了什麼，你只聽懂「吃飽沒」。']},
  {name:'放學的小學生', form:'man', years:10, cut:'crop', scale:.66, pace:1.25, hours:[15.8, 17.6], period:14,
   route:[[-21.5, -30], [-18, -24], [-14, -12], [-12, 1.2], [-2, 1.2], [6, -6]], lines:['「我要去買飲料！」', '「阿嬤說不可以跟陌生人講話。」']},
  {name:'放學的小女孩', form:'woman', years:9, cut:'tied', scale:.64, pace:1.2, hours:[15.8, 17.6], period:14, lag:2,
   route:[[-20.5, -30.4], [-20.6, -24.4], [-13.4, -12.4], [-11.4, 1.6], [-1.4, 1.6], [6.6, -5.4]], lines:['「我們老師今天出好多功課。」']},
  {name:'補網的漁夫', form:'man', years:58, cut:'crop', pace:.7, hours:[7, 17], period:70,
   route:[[-36.5, 24.6], [-38.2, 25.8], [-36.8, 27.2]], action:'inspect', lines:['「網子破了要趁早補，不然整張都完了。」', '「今天風大，船不出去。」']},
  {name:'推車的阿婆', form:'woman', years:78, cut:'crop', pace:.55, hours:[7.5, 15], period:64,
   route:[[-47, 1.6], [-20, 1.2], [6, 1.2], [-14, 1.2]], lines:['「慢慢走，不要急。」', '「回收的紙箱，攢一點是一點。」']},
  {name:'騎樓下聊天的阿姨', form:'woman', years:63, cut:'bob', pace:.6, hours:[9, 11.5], period:90,
   route:[[49.4, 10.9], [49.4, 10.9]], action:'chat', lines:['「我們在講隔壁那家的孫子要結婚了。」']},
  {name:'騎樓下聊天的阿嬸', form:'woman', years:66, cut:'crop', pace:.6, hours:[9, 11.5], period:90, lag:1,
   route:[[51.3, 11.7], [51.3, 11.7]], action:'chat', lines:['「你是記者嗎？不是喔，那就好。」']},
  {name:'廟口泡茶的阿伯', form:'man', years:72, cut:'crop', pace:.6, hours:[13, 17], period:120,
   route:[[6.4, -9.6], [6.8, -9.4]], action:'chat', lines:['「坐啦，喝一杯茶再走。」', '「這間廟比我阿公的年紀還大。」']},
  {name:'釣魚的年輕人', form:'man', years:33, cut:'swept', pace:.75, hours:[6, 10.5], period:150,
   route:[[5.4, 47.5], [5.6, 48.5]], action:'look', lines:['「噓，魚快上鉤了。」']},
  {name:'巡田水的阿伯', form:'man', years:69, cut:'crop', pace:.8, hours:[6, 10], period:60,
   route:[[64, -25.8], [69, -12], [62.4, -5]], action:'inspect', lines:['「水夠了，再多稻子會爛根。」']},
  // Beyond the river: the station quarter.
  {name:'下車的高中生', form:'man', years:17, cut:'swept', pace:1.2, hours:[7, 8.6], period:40,
   route:[[-127, 0], [-112, 5], [-94, 9.4], [-70, 9.4], [-20, 9.4], [-94, 9.4], [-118, 8]], lines:['「火車又誤點五分鐘。」', '「我要趕早自習，先走了！」']},
  {name:'下車的高中生', form:'man', years:17, cut:'swept', pace:1.2, hours:[16.4, 18], period:40, alias:true,
   route:[[-20, 9.4], [-70, 9.4], [-94, 9.4], [-112, 5], [-127, 0]], lines:['「補習班在鎮上，要坐火車去。」']},
  {name:'候車的阿婆', form:'woman', years:74, cut:'bob', pace:.6, hours:[6.5, 18], period:600,
   route:[[-131.6, 3.4]], action:'look', lines:['「下一班要等四十分鐘，坐著等就好。」', '「我去鎮上看孫子。」']},
  {name:'計程車司機', form:'man', years:58, cut:'crop', pace:.7, hours:[6.5, 21], period:70,
   route:[[-115.6, -.8], [-115.6, 4.8], [-119.4, 5]], action:'look', lines:['「要坐車嗎？去鎮上跳表的。」', '「火車來了才有客人。」']},
  {name:'檳榔攤的阿美', form:'woman', years:41, cut:'tied', pace:.8, hours:[7, 22], period:600,
   route:[[-109.9, 12.6]], action:'inspect', lines:['「要不要來一包？」', '「不吃也沒關係，坐一下啦。」']},
  {name:'海產店老闆', form:'man', years:52, cut:'crop', pace:.8, hours:[10.5, 21], period:60,
   route:[[-124, 16.6], [-126.6, 16.3]], action:'inspect', lines:['「今天的花枝很新鮮，晚上來吃。」', '「魚是早上港口拍來的。」']},
  {name:'打太極的阿公', form:'man', years:79, cut:'crop', pace:.5, hours:[6, 8.4], period:600,
   route:[[-121, -43]], action:'idle', lines:['「慢慢來，呼吸跟著動作。」']},
  {name:'打太極的阿嬤', form:'woman', years:76, cut:'bob', pace:.5, hours:[6, 8.4], period:600,
   route:[[-119.6, -43.6]], action:'idle', lines:['「每天早上都來，三十年了。」']},
  {name:'坐火車來的觀光客', form:'woman', years:29, cut:'bob', pace:.85, hours:[9.5, 16.5], period:60,
   route:[[-125, 2], [-118, 8.6], [-94, 9.4], [-60, 9.4], [-20, 9.4], [-60, 1.2], [-94, 9.4], [-120.2, 3.6]], lines:['「請問老街往哪邊走？」', '「這座橋拍起來好漂亮。」']},
  // East of the ditch: the farm and the fish ponds.
  {name:'顧田的阿伯', form:'man', years:68, cut:'crop', pace:.8, hours:[5.5, 11], period:80,
   route:[[93, 0], [93, -36.6], [104, -37.2], [114, -37.2], [93, -37.2], [93, -62], [93, 0]], action:'look', lines:['「水要顧好，稻子才會漂亮。」', '「今年雨水還可以。」']},
  {name:'曬穀的吳阿嬸', form:'woman', years:61, cut:'bob', pace:.7, hours:[8, 16.5], period:50,
   route:[[127.5, -13.2], [125.2, -16], [129.8, -16], [127.5, -25.6]], action:'inspect', lines:['「穀子要翻，不然會悶壞。」', '「午後如果下雨就慘了。」']},
  {name:'餵魚的少年', form:'man', years:22, cut:'swept', pace:1, hours:[7, 17.5], period:45,
   route:[[110, 18], [110, 11.6], [133, 11.6], [133.4, 15]], action:'inspect', lines:['「飼料一天撒兩次。」', '「水車不能停，魚會缺氧。」']},
  // North of the bank: the town.
  {name:'掃街的清潔隊員', form:'man', years:51, cut:'crop', pace:.6, hours:[6, 11], period:50,
   route:[[-60, -151.2], [-30, -151.2], [10, -151.2], [36, -151.2], [-6, -140.8]], action:'inspect', lines:['「落葉掃完又落，跟日子一樣。」', '「早啊，過馬路看一下車。」']},
  {name:'趕上班的小姐', form:'woman', years:34, cut:'bob', pace:1.15, hours:[7, 9.2], period:24,
   route:[[-80, -140.8], [-40, -140.8], [0, -140.8], [-18.5, -120], [-18.5, -96]], lines:['「蛋餅加蛋，外帶，謝謝。」', '「要遲到了，下次再聊！」']},
  {name:'送信的郵差', form:'man', years:45, cut:'crop', pace:1.15, hours:[9, 16], period:30,
   route:[[70, -151.2], [100, -140.8], [130, -140.8], [118, -196.8], [90, -196.8], [70, -140.8]], lines:['「信要送到手上才算數。」', '「這條街每一戶的門牌我都記得。」']},
  {name:'市場賣菜的阿姨', form:'woman', years:58, cut:'bob', pace:.6, hours:[6, 12.5], period:80,
   route:[[-46, -165.6], [-44, -165.6]], action:'inspect', lines:['「青菜早上剛摘的，你看這個葉子。」', '「多買一把算你便宜啦。」']},
  {name:'提著菜的阿伯', form:'man', years:70, cut:'crop', pace:.7, hours:[6.5, 11], period:40,
   route:[[-55, -178.8], [-30, -172.2], [-50, -159], [-35, -151.2]], lines:['「市場要早點來，晚了好的都被挑走。」', '「我太太交代的，買錯會被念。」']},
  {name:'公園散步的阿姨', form:'woman', years:47, cut:'tied', pace:.75, hours:[6, 9.5], period:36,
   route:[[-2.5, -158], [-9.2, -168.4], [-2.5, -179], [5.2, -167.6]], lines:['「早上的公園空氣最好。」', '「走個幾圈，流點汗就舒服了。」']},
  {name:'公園散步的阿姨', form:'woman', years:47, cut:'tied', pace:.75, hours:[17, 19], period:36, alias:true,
   route:[[-2.5, -158], [-9.2, -168.4], [-2.5, -179], [5.2, -167.6]], lines:['「傍晚出來走走，吃飯比較香。」']},
  {name:'打籃球的國中生', form:'man', years:14, cut:'swept', scale:.9, pace:1.3, hours:[16, 18.3], period:6,
   route:[[-11, -181], [-8, -183], [-12.4, -183.2], [-7, -180.6]], lines:['「要不要一起打？少一個人。」', '「投不進啦，籃框歪的。」']},
  {name:'搶籃板的國中生', form:'man', years:15, cut:'crop', scale:.92, pace:1.3, hours:[16, 18.3], period:6, lag:3,
   route:[[-8.4, -181.4], [-11.6, -182.6], [-7.6, -183.4], [-12, -180.8]], lines:['「再一球就換人！」']},
  {name:'盪鞦韆的小女孩', form:'woman', years:7, cut:'tied', scale:.6, pace:1.1, hours:[15.5, 17.8], period:12,
   route:[[3.6, -160.6], [4, -163.6], [2.4, -166]], lines:['「你看，我可以盪很高！」', '「阿嬤說再玩一下就要回家了。」']},
  {name:'帶孫的阿嬤', form:'woman', years:68, cut:'crop', pace:.55, hours:[15.5, 17.8], period:40,
   route:[[1.6, -165], [-2.5, -169.6]], action:'look', lines:['「慢一點，跌倒我不管你喔。」', '「這孩子一放學就吵著要來公園。」']},
  {name:'等客運的上班族', form:'man', years:39, cut:'parted', pace:.9, hours:[7, 9], period:600,
   route:[[-69, -155.6]], action:'phone', lines:['「客運都會等一下，不用跑。」', '「在車上還可以睡一下。」']},
  {name:'客運司機', form:'man', years:55, cut:'crop', pace:.7, hours:[6.5, 19], period:45,
   route:[[-79, -151.2], [-61.5, -151.2]], action:'inspect', lines:['「發車前我都會繞一圈看輪胎。」', '「這條線我開很久了，哪裡有坑都知道。」']},
  {name:'圖書館的志工', form:'woman', years:60, cut:'bob', pace:.6, hours:[9, 17], period:60,
   route:[[24, -151.2], [20, -151.2]], action:'browse', lines:['「借書要用借書證，沒有的話可以現場辦。」', '「小聲一點喔，裡面有人在讀書。」']},
  {name:'鄉公所的職員', form:'man', years:32, cut:'parted', pace:.95, hours:[8, 17.5], period:50,
   route:[[42, -151.2], [61, -151.2], [40, -140.8]], lines:['「辦證件請先抽號碼牌。」', '「中午休息，下午再來喔。」']},
  {name:'消防隊員', form:'man', years:29, cut:'crop', pace:.9, hours:[8, 20], period:45,
   route:[[97, -151.2], [107, -151.2]], action:'inspect', lines:['「車子每天都要檢查，出勤才不會出問題。」', '「消防栓前面不要停車喔。」']},
  {name:'派出所的警員', form:'man', years:36, cut:'crop', pace:.8, hours:[7, 22], period:55,
   route:[[78, -151.4], [84.6, -151.2]], action:'look', lines:['「迷路了嗎？你要去哪裡？」', '「騎車記得戴安全帽。」']},
  {name:'放學的國中女生', form:'woman', years:14, cut:'tied', scale:.9, pace:1.1, hours:[16.2, 18], period:12,
   route:[[-54, -197], [-54, -188.8], [-30, -188.8], [-18.5, -170], [-18.5, -152], [0, -140.8]], lines:['「明天要考試，我要回去讀書了。」', '「我們學校的操場是全鎮最大的。」']},
  {name:'體育老師', form:'man', years:41, cut:'crop', pace:1.15, hours:[8, 16], period:16,
   route:[[-54, -200.6], [-30, -207.5], [-54, -214.4], [-78, -207.5]], lines:['「跑不動可以用走的，就是不要停下來。」', '「同學，拉筋拉好再跑。」']},
  {name:'剪花的阿姨', form:'woman', years:57, cut:'bob', pace:.6, hours:[6, 11], period:70,
   route:[[58, -208], [58, -222]], action:'inspect', lines:['「花要趁早剪，太陽出來就軟掉了。」', '「剪的時候要斜斜地剪，花才活得久。」']},
  {name:'涼亭泡茶的阿伯', form:'man', years:74, cut:'crop', pace:.6, hours:[9, 17], period:600,
   route:[[47.3, -212.4]], action:'drink', lines:['「喝茶喝茶，自己泡的。」', '「坐這裡看花園，心就靜下來了。」']},
  {name:'爬瞭望台的遊客', form:'woman', years:26, cut:'tied', pace:.85, hours:[9.5, 16.5], period:40,
   route:[[128.6, -197.4], [110, -196.8], [130, -196.8]], lines:['「上面看得到海喔，你要不要上去？」', '「花田一塊一塊不同顏色，好好拍。」']},
  // West of the railway: the fishing port and the seafood street.
  {name:'喊價的魚販', form:'man', years:47, cut:'crop', pace:.8, hours:[5.5, 10], period:30,
   route:[[-243.6, 24.6], [-246.4, 23.6]], action:'chat', lines:['「來來來，看貨看貨！」', '「喊價要快，慢了就是別人的。」']},
  {name:'搬魚箱的工人', form:'man', years:33, cut:'swept', pace:1.2, hours:[5.5, 11], period:25,
   route:[[-250, 20.2], [-236, 23.6], [-230, 28.4], [-255, 28.4]], action:'inspect', lines:['「借過，冰塊很重。」', '「船一進港就要趕快卸貨。」']},
  {name:'補網的阿嬸', form:'woman', years:62, cut:'crop', pace:.6, hours:[7, 16], period:90,
   route:[[-316, 27.8], [-305, 27.8]], action:'inspect', lines:['「網子補好了，下一趟才放心。」', '「這種結要多繞一圈才不會鬆。」']},
  {name:'整理纜繩的船員', form:'man', years:40, cut:'crop', pace:.8, hours:[6, 15], period:50,
   route:[[-290, 28.6], [-262, 28.6]], action:'inspect', lines:['「繩子要盤好，出海才不會打結。」', '「船長在睡覺，晚上才出去。」']},
  {name:'港邊散步的女生', form:'woman', years:27, cut:'bob', pace:.8, hours:[15, 19.5], period:36,
   route:[[-200, 27.6], [-240, 34], [-240, 47], [-216, 27.6]], lines:['「夕陽從這邊看最漂亮。」', '「等一下去吃海產好不好？」']},
  {name:'港邊散步的男生', form:'man', years:29, cut:'parted', pace:.8, hours:[15, 19.5], period:36, lag:3,
   route:[[-199, 28.2], [-239, 34.6], [-239, 46.4], [-215, 28.2]], lines:['「她說要拍燈塔，我負責拍她。」']},
  {name:'堤防釣魚的大叔', form:'man', years:50, cut:'crop', pace:.7, hours:[5.5, 17], period:600,
   route:[[-157, 45]], action:'look', lines:['「堤防這邊比較有魚。」', '「噓，浮標在動。」']},
  {name:'看燈塔的學生', form:'woman', years:21, cut:'tied', pace:.85, hours:[9, 17], period:45,
   route:[[-208, 58], [-157, 40], [-180, 28.6]], lines:['「紅色那座燈塔好可愛。」', '「從這裡看得到整個港。」']},
  {name:'海巡隊員', form:'man', years:30, cut:'crop', pace:.8, hours:[8, 20], period:45,
   route:[[-176, 27.6], [-165, 28.6], [-188, 28.6]], action:'look', lines:['「堤防上走路小心，浪打上來很滑。」', '「颱風天千萬不要來港邊看浪。」']},
  {name:'海產店老闆娘', form:'woman', years:50, cut:'bob', pace:.7, hours:[10.5, 21], period:40,
   route:[[-268, -9.2], [-252, -9.2]], action:'inspect', lines:['「今天的魚很新鮮，要不要進來坐？」', '「炒一盤青菜配白飯，最簡單也最好吃。」']},
  {name:'來吃海產的觀光客', form:'man', years:35, cut:'swept', pace:.85, hours:[11, 20], period:30,
   route:[[-290, -5], [-240, -5], [-215, -5.4], [-180, -5]], lines:['「這家排隊的人好多，一定很好吃。」', '「烤小卷要不要也來一份？」']},
  {name:'一起來吃海產的女生', form:'woman', years:33, cut:'bob', pace:.85, hours:[11, 20], period:30, lag:2,
   route:[[-289, -4.4], [-239, -4.4], [-214, -4.6], [-179, -4.4]], lines:['「下次要帶我媽來。」']},
  {name:'乾貨行老闆', form:'man', years:64, cut:'crop', pace:.6, hours:[8, 19], period:600,
   route:[[-190, -9]], action:'inspect', lines:['「魚乾要曬得夠乾，才放得久。」', '「要送人的話，我幫你包漂亮一點。」']},
  {name:'騎樓下挑菜的阿嬤', form:'woman', years:80, cut:'crop', pace:.5, hours:[8, 17], period:600,
   route:[[-300, -11.4]], action:'inspect', lines:['「坐這邊吹風，比在家裡涼。」', '阿嬤把一把菜遞給你看，笑著點點頭。']},
  // North-west: the farm hamlets.
  {name:'巡水的農夫', form:'man', years:63, cut:'crop', pace:.8, hours:[5.5, 10.5], period:60,
   route:[[-244, -130], [-244, -90], [-244, -170]], action:'look', lines:['「早晚都要來看一下田水。」', '「秧苗長得很整齊，今年應該不錯。」']},
  {name:'曬被子的阿嬸', form:'woman', years:59, cut:'bob', pace:.6, hours:[8, 16], period:60,
   route:[[-289, -93], [-292, -90]], action:'inspect', lines:['「今天太陽好，被子拿出來曬。」', '「曬過的被子晚上睡起來特別香。」']},
  {name:'三合院的阿公', form:'man', years:82, cut:'crop', pace:.45, hours:[7, 17], period:600,
   route:[[-169, -103]], action:'idle', lines:['「坐啦，這裡比較涼。」', '「孫子都在台北，過年才回來。」']},
  {name:'割草的工人', form:'man', years:45, cut:'swept', pace:.8, hours:[8, 15], period:45,
   route:[[-300, -151.2], [-260, -151.2], [-220, -140.8]], action:'inspect', lines:['「草長得比人還快。」', '「站遠一點，石頭會噴起來。」']},
  {name:'找蝸牛的小男孩', form:'man', years:8, cut:'crop', scale:.62, pace:1.1, hours:[15.5, 18], period:10,
   route:[[-180, -188], [-176, -184.6], [-184, -185]], action:'inspect', lines:['「我在找蝸牛！」', '「下雨過後蝸牛最多。」']},
  // East of the ditch: the coast, the ponds and the hamlets.
  {name:'慢跑的年輕人', form:'man', years:27, cut:'swept', pace:1.6, hours:[6, 8.5], period:14,
   route:[[150, 18.5], [200, 18.5], [260, 18.5], [320, 18.5], [260, 18.5], [200, 18.5]], lines:['「早！跑完再去上班。」']},
  {name:'慢跑的年輕人', form:'man', years:27, cut:'swept', pace:1.6, hours:[17, 19], period:14, alias:true,
   route:[[150, 18.5], [200, 18.5], [260, 18.5], [320, 18.5], [260, 18.5], [200, 18.5]], lines:['「海風吹著跑，比健身房舒服。」']},
  {name:'看風車的遊客', form:'woman', years:30, cut:'bob', pace:.8, hours:[9, 17], period:40,
   route:[[184, 28], [226, 28.4], [240, 22.4]], action:'look', lines:['「風車好大，站在下面才知道。」', '「聽，風吹過去的聲音。」']},
  {name:'顧魚塭的工人', form:'man', years:44, cut:'crop', pace:.8, hours:[7, 17], period:45,
   route:[[217, -12], [229, -24], [241, -12]], action:'inspect', lines:['「早上要先看水色，綠綠的才是好水。」', '「鳥會來偷吃魚，要常常趕。」']},
  {name:'東邊三合院的阿嬤', form:'woman', years:77, cut:'crop', pace:.45, hours:[7, 17], period:600,
   route:[[231, -93]], action:'idle', lines:['「吃飽沒？進來喝杯茶。」', '「這間厝比我還老，颱風都吹不倒。」']},
  {name:'送便當的阿姨', form:'woman', years:52, cut:'bob', pace:1.05, hours:[11, 13.5], period:20,
   route:[[170, 6], [198, -30], [198, -88], [231, -91], [198, -60]], lines:['「便當要趁熱送，涼了就不好吃。」', '「田裡的人忙，沒空回家煮。」']},
  {name:'看田的農夫', form:'man', years:66, cut:'crop', pace:.8, hours:[6, 11], period:55,
   route:[[278, -60], [278, -120], [278, -170]], action:'look', lines:['「今年的雨下得剛剛好。」', '「稻子開始抽穗了，再等一陣子。」']},
  {name:'撿貝殼的小女孩', form:'woman', years:9, cut:'tied', scale:.64, pace:1.05, hours:[15, 18], period:10,
   route:[[250, 28.6], [256, 29.4], [262, 28.4]], action:'inspect', lines:['「你看，這個貝殼有條紋！」', '「媽媽說不可以走到水裡。」']}
];
for (const e of extras) if (!e.alias) window.harborFigureCast?.set(e.name, {form:e.form, years:e.years, cut:e.cut});
// Passers-by keep moving between slots. The village clock moves only when a slot is spent, so their walk runs on
// real seconds: each leg of the route lasts at least `period` seconds, and long enough to walk it with detours.
// Outside their hours (village clock) they are indoors.
function extraPlan(e, k) {
  const n = e.route.length, legs = e.route.map((p, i) => {
    const q = e.route[(i + 1) % n];
    return Math.max(e.period, Math.hypot(q[0] - p[0], q[1] - p[1]) / (e.pace || 1.1) * 1.6 + 3);
  });
  const cycle = legs.reduce((a, b) => a + b, 0);
  return () => {
    const h = s.min / 60;
    if (h < e.hours[0] || h >= e.hours[1]) return {key:'off', x:e.route[0][0], z:e.route[0][1], hidden:true};
    let t = (real + (e.lag || 0) + k * 7) % cycle, i = 0;
    while (t >= legs[i]) t -= legs[i++];
    const lap = Math.floor((real + (e.lag || 0) + k * 7) / cycle), [x, z] = e.route[(i + 1) % n];
    return {key:lap + ':' + i, x, z, action:e.action || 'idle', from:{x:e.route[0][0], z:e.route[0][1]}};
  };
}
function passerby(k) {
  const e = extras[k];
  show(`<small>路人</small><h2>${e.name}</h2><p class="answer">${V.pick(e.lines, e.name + s.day + Math.floor(s.min / 30), s.seed)}</p>`, false, 'conversation');
}
const stations = [
  ...people.map(p => ({name:p.name, place:p.title, type:'person', pace:p.pace, scale:p.scale, plan:planFor(p), ...start(p)})),
  ...placed.map((i, k) => {
    // Different things left on one spot sit side by side instead of inside each other.
    const at = V.spot(s, i), sp = L.spots[at], h = sp.heading || 0, kinds = [...new Set(placed.filter(o => V.spot(s, o) === at).map(o => o.model))];
    const off = (kinds.indexOf(i.model) - (kinds.length - 1) / 2) * .34;
    return {name:i.name, place:i.name, type:'item', model:i.model, verb:(handling[i.model] || handling.folder).verb, x:sp.x + Math.cos(h) * off, y:i.y ?? .8, z:sp.z - Math.sin(h) * off, heading:h};
  }),
  ...extras.map((e, k) => ({name:e.name, place:'路人', type:'person', pace:e.pace, scale:e.scale, plan:extraPlan(e, k), x:e.route[0][0], z:e.route[0][1]}))
];
function door(p) { const d = L.doors[p.id]; if (d) return {x:d[0], z:d[1]}; const sp = L.spots[p.day[0]?.[1]]; return sp ? {x:sp.x, z:sp.z} : {x:0, z:0}; }
function start(p) { return door(p); }

// A day's timetable, with each entry nudged a few minutes so no two days look rehearsed.
function today(p) {
  if (p.id === 'doctor' && s.day % 2 === 0) return [];
  return p.day.map((e, k) => [e[0] + ((V.hash(p.id + '|' + s.day + '|' + k) % 21) - 10) / 100, e[1], e[2]]);
}
function planFor(p) {
  return () => {
    const come = comingOver(p); if (come) return come;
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
  blame:'消息隔天就上了地方新聞。魚價跌了兩成，阿忠在拍賣場一句話也沒說。怡君在說明會後找到你：「你看過的那幾家，沒有一家的證據指向水或土。」村子吵了好一陣子，誰也說服不了誰。',
  dismiss:'村長鬆了一口氣，大家也是。只有阿水伯在散會的時候嘟囔了一句：「我抽了五十年的菸，也是遺傳的喔？」幾個人笑了，笑完又安靜下來。怡君後來跟你說，不是每一家都跟遺傳有關，這樣講太快了。'
};

// ---- Panels ----
// A panel is a conversation (lower left, ended by walking away), the map, or a page read in the middle.
function show(markup, locked = false, mode = '') {
  body.innerHTML = '<button class="close" aria-label="返回探索">×</button>' + markup;
  body.firstChild.onclick = leave;
  panel.className = mode;
  body.dataset.leave = mode !== 'conversation' ? '' : locked ? '走開也可以，下次見面時再回答。' : '走開就結束對話。';
  pending = locked;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
// Leaving keeps an unanswered question for the person who asked it; they ask again at the next meeting.
function leave() {
  if (!panel.open) return false;
  if (pending && s.pending) hold(s.pending);
  pending = false; panel.close(); afterTalk(); return true;
}
function hold(id) {
  const n = V.node(id); s.pending = null;
  if (n?.npc) { (s.waiting = s.waiting || {})[V.role(s, n.npc)] = id; persist(); }
}
function close() { leave(); }
panel.addEventListener('cancel', e => { e.preventDefault(); leave(); });
// A tap beside a conversation or the map ends it, like walking off.
panel.addEventListener('click', e => { if (e.target === panel && /conversation|map/.test(panel.className)) leave(); });
window.villageLeave = () => /conversation|map/.test(panel.className) && leave();
function banner(kicker, title) {
  const el = $('banner'); el.querySelector('small').textContent = kicker; el.querySelector('strong').textContent = title;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}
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
    if (e.type === 'slot') toast('用了 ' + e.n + ' 格時間（今天 ' + Math.min(s.slot, V.SLOTS) + '／' + V.SLOTS + '）');
    else if (e.type === 'card') { toast('收下：' + V.cardText(s, V.icase(e.id), e.card)[0]); window.questAudio?.play('paper'); }
    else if (e.type === 'accept') {
      // Taking a case on has to be unmistakable: the banner names who asked, the question they asked
      // goes up beside it, and the tracker switches to the first step straight away.
      banner('接下委託', e.client + '　委託你查');
      window.questAudio?.play('success');
      if (e.ask) setTimeout(() => toast('「' + String(e.ask).replace(/\s+/g, ' ').slice(0, 58) + '」'), 900);
      setTimeout(() => { const st = leads()[0]?.steps?.[0]; if (st) toast('接下來：' + st.text); }, 2300);
      document.getElementById('threads')?.classList.add('fresh');
      setTimeout(() => document.getElementById('threads')?.classList.remove('fresh'), 6000);
    }
  }
  syncItems();
  persist();
  hud();
}
function hud() { $('chapter').textContent = clock(s.min) + '　今天 ' + Math.min(s.slot || 0, V.SLOTS) + '／' + V.SLOTS + ' 格'; }

// ---- Conversations ----
let talker = -1;
function who(p) { return V.ok(s, 'met:' + p.id) ? p.name : p.title; }
function head(p) { return '<small>' + esc(V.ok(s, 'met:' + p.id) ? p.title : '') + '</small><h2>' + esc(who(p)) + '</h2>'; }
function converse(i) {
  const p = people[i]; talker = i; $('arrival').hidden = true;
  const forced = V.forced(s, p.id), came = arrived.get(i); arrived.delete(i);
  if (approach?.i === i) { (s.came = s.came || {})[approach.id] = s.day + ':' + Math.floor(s.min / 120); approach = null; approachEnd = real; }
  const held = s.waiting?.[p.id];
  if (held) { delete s.waiting[p.id]; const n = V.node(held); if (n) { s.pending = held; return node(i, n, null, true); } }
  if (forced) return node(i, forced);
  // Someone who came over to the investigator speaks first.
  if (came?.rumor && V.topics(s, p.id).includes(came.rumor)) return node(i, came.rumor);
  if (came) {
    const first = !V.ok(s, 'met:' + p.id);
    V.apply(s, 'met:' + p.id);
    return topics(i, '', V.pick(openers, p.id + s.day + s.min, s.seed) + (first ? '（' + p.name + '，' + p.title + '）' : ''));
  }
  const first = !V.ok(s, 'met:' + p.id);
  V.apply(s, 'met:' + p.id);
  const line = first ? V.pick(p.greet, p.id + 'first', s.seed) : V.pick(p.greet, p.id + '|' + s.day + '|' + s.min, s.seed);
  topics(i, '', line + (first ? '（' + p.name + '，' + p.title + '）' : ''));
}
function speak(i, text) { engine?.speak?.(i, text); window.questAudio?.play('talk'); }
function topics(i, said, reply) {
  const p = people[i];
  show(head(p) + (said ? '<p class="you">' + esc(said) + '</p>' : '') + (reply ? '<p class="answer">' + esc(reply) + '</p>' : ''), false, 'conversation');
  if (reply) speak(i, reply);
  const list = V.topics(s, p.id).filter(n => !n.smalltalk);
  list.forEach(n => button(n.ask, () => node(i, n, n.ask)));
  if (p.small?.length) button('聊聊天', () => chat(i), 'choice soft');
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
  show(head(p) + (said ? '<p class="you">' + esc(said) + '</p>' : '') + '<p class="answer">' + esc(text).replace(/\n/g, '<br>') + '</p>' + (n.prop ? propArt(V.icase(n.prop)) : '') + (n.field ? fieldArt(V.icase(n.field)) : '') + (n.chart ? chart(V.icase(n.chart)) : ''), opts.length > 0, 'conversation');
  speak(i, text); report(ev);
  if (!opts.length) { continueTopics(i); return; }
  opts.forEach(o => button(o.t, () => pick(i, n, o)));
}
function continueTopics(i) {
  const p = people[i];
  const list = V.topics(s, p.id).filter(n => !n.smalltalk);
  list.forEach(n => button(n.ask, () => node(i, n, n.ask)));
  if (p.small?.length) button('聊聊天', () => chat(i), 'choice soft');
}
function pick(i, n, o) {
  pending = false;
  for (const k in s.waiting || {}) if (s.waiting[k] === n.id) delete s.waiting[k];
  const ev = [], next = V.choose(s, n, o, ev);
  report(ev);
  const closed = ev.find(e => e.type === 'iclose');
  if (closed) return closing(closed.rec);
  if (n.id === 'gen.chief.meeting') return meeting();
  if (next) return next.model ? item(next, o.t) : node(i, next, o.t);
  topics(i, o.t, '');
}

// ---- Things ----
function item(it, said, done) {
  talker = -1;
  const how = handling[it.model] || handling.folder;
  const ev = done ? [] : V.open(s, it), opts = done ? [] : V.options(s, it);
  show('<small>' + esc(how.verb) + '</small><h2>' + esc(it.name) + '</h2>' + (said ? '<p class="you">' + esc(said) + '</p>' : '') + (done ? '' : '<p class="answer">' + esc(V.say(s, it)) + '</p>'), false, 'conversation');
  engine?.holdPose?.(how.pose);
  report(ev);
  window.questAudio?.play(how.sound);
  opts.forEach(o => button(o.t, () => {
    const ev2 = [], next = V.choose(s, it, o, ev2); report(ev2);
    if (next) item(next, o.t); else close();
  }));
}
// ---- Things to do around the village ----
// Small interactions with no case content. Each has its own action, pose and sound, and some turn out
// differently each time.
const roll = list => list[Math.floor(Math.random() * list.length)];
const things = {
  blocks:{verb:'擲筊', name:'筊杯', pose:'inspect', sound:'blocks', again:'再擲一次', done:'把筊杯放回桌上', say:() => roll([
    '一正一反，是聖筊。旁邊的志工說：「媽祖答應你了。」', '一正一反，是聖筊。你心裡踏實了一點。',
    '兩面都朝上，是笑筊。媽祖笑而不答，可以再問一次。', '兩面都朝下，是陰筊。媽祖不同意，換個問法吧。'])},
  lots:{verb:'抽籤', name:'籤筒', pose:'inspect', sound:'blocks', again:'再抽一支', done:'把籤放回籤筒', say:() => roll([
    '第七籤，上籤：「守得雲開見月明。」', '第十二籤，中籤：「凡事慢慢來，急不得。」', '第五籤，中籤：「行到水窮處，坐看雲起時。」',
    '第三十籤，中平：「平平順順，莫問前程。」', '第四十五籤，下籤：「且守舊業待時來。」'])},
  incense:{verb:'上香', name:'廟口的香爐', pose:'inspect', sound:'inspect', done:'退後一步', say:'你點了三炷香，對著廟門拜了三拜，把香插進爐裡。煙慢慢往上飄。'},
  drink:{verb:'買一罐飲料', name:'自動販賣機', pose:'inspect', sound:'can', again:'再買一罐', done:'收起來', say:() => roll([
    '匡啷一聲，一罐冰涼的冬瓜茶掉了出來。', '你按了檸檬紅茶，罐子冰得手指發麻。', '礦泉水賣完了，你改買了一罐麥茶。',
    '機器吃了你的硬幣，什麼也沒掉出來。你拍了拍它，一罐汽水滾了出來。'])},
  notices:{verb:'看公告', name:'社區公告欄', pose:'look', sound:'paper', done:'退後一步', say:'「資源回收：每週二、五早上，垃圾車停在廟口。」「長青班：週三上午在活動中心唱卡拉OK。」「颱風季節快到了，請檢查門窗和水溝。」'},
  fish:{verb:'餵魚', name:'魚塭邊的飼料桶', pose:'inspect', sound:'splash', again:'再撒一把', done:'蓋上飼料桶', say:() => roll([
    '你撒了一把飼料，水面一下子翻騰起來，幾十張嘴搶著吃。', '飼料一落水，魚從四面八方游過來，水花濺到你的鞋子上。'])},
  catch:{verb:'看漁獲', name:'保麗龍箱', pose:'inspect', sound:'item', done:'謝謝阿伯', say:'碎冰上躺著白帶魚、透抽，還有幾尾紅目鰱。旁邊的阿伯說：「早上剛拍的，新鮮啦。」'},
  fruit:{verb:'挑水果', name:'水果攤', pose:'inspect', sound:'item', again:'再挑一樣', done:'謝謝老闆娘', say:() => roll([
    '老闆娘塞給你一片試吃的芭樂，又脆又甜。', '你挑了兩顆蓮霧，老闆娘說：「這個甜，不甜我送你。」', '香蕉今天特價，老闆娘幫你挑了一串熟得剛好的。'])},
  timetable:{verb:'看時刻表', name:'車站時刻表', pose:'look', sound:'paper', done:'退後一步', say:'往鎮上的區間車，大約四十分鐘一班，末班車晚上九點多。旁邊的路線圖上，汐尾是最後一站。'},
  betel:{verb:'看檳榔攤', name:'阿美檳榔', pose:'look', sound:'inspect', done:'走開', say:'玻璃櫃裡排著一包包檳榔、香菸和提神飲料。霓虹燈管一閃一閃，到了晚上整條街都看得到。'},
  tanks:{verb:'看水族箱', name:'海產店的水族箱', pose:'look', sound:'splash', done:'退後一步', say:'石斑和沙蝦在水箱裡慢慢游，白板上寫著「時價」。'},
  river:{verb:'看河', name:'汐尾溪', pose:'look', sound:'splash', done:'離開橋邊', say:() => roll([
    '河水慢慢流向海口，幾隻白鷺鷥站在淺灘上找魚。', '漲潮了，海水倒灌進河口，水面映著橋的影子。', '橋欄杆上漆著紅白相間的水位刻度，今天的水離它還遠。'])},
  busstop:{verb:'看站牌', name:'公車站牌', pose:'look', sound:'paper', done:'退後一步', say:'「汐尾車站──鎮上」，一天六班。站牌下貼著一張尋狗啟事。'},
  exercise:{verb:'轉一轉', name:'公園的健身器材', pose:'inspect', sound:'inspect', done:'停下來', say:'你抓著把手轉了幾圈，肩膀鬆多了。'},
  rice:{verb:'翻穀', name:'曬穀場', pose:'inspect', sound:'item', again:'再翻一次', done:'把木耙放回去', say:() => roll([
    '你用木耙把穀子推成一條一條，好讓太陽曬到底下。', '穀子沙沙作響，底下一層還有點濕。'])},
  shrine:{verb:'拜土地公', name:'田邊的土地公廟', pose:'inspect', sound:'inspect', done:'退後一步', say:'你雙手合十拜了拜。小香爐裡的香還在冒煙，供桌上放著兩顆橘子。'},
  lotus:{verb:'看荷花', name:'荷花池', pose:'look', sound:'splash', done:'離開池邊', say:() => roll([
    '粉紅色的荷花開了幾朵，葉子上滾著水珠。', '一隻青蛙從荷葉上撲通跳進水裡。'])},
  aerator:{verb:'看水車', name:'魚塭的水車', pose:'look', sound:'splash', done:'離開', say:'水車打起白色的水花，嘩啦嘩啦響個不停，把空氣打進水裡。'}
};
function doThing(key) {
  const t = things[key];
  if (!t) return;
  talker = -1;
  show('<small>' + esc(t.verb) + '</small><h2>' + esc(t.name) + '</h2><p class="answer">' + esc(typeof t.say === 'function' ? t.say() : t.say) + '</p>', false, 'conversation');
  engine?.holdPose?.(t.pose);
  window.questAudio?.play(t.sound);
  if (t.again) button(t.again, () => doThing(key));
}
function ride() {
  talker = -1;
  const w = engine?.where?.(), city = w && w.z < -100, to = window.villageIntern.ride[city ? 'village' : 'city'];
  show('<small>公車站</small><h2>' + (city ? '往汐尾村' : '往市區醫院') + '</h2><p class="answer">往返的時間已含在每一格裡，搭車不另外計時。</p>', false, 'conversation');
  button(city ? '搭公車回汐尾村' : '搭公車去市區醫院', () => {
    leave(); engine?.place?.(to.x, to.z, to.h); engine?.settle?.(); s.pos = {x:to.x, z:to.z, h:to.h}; persist();
    window.questAudio?.play('collect'); toast(city ? '回到汐尾村的站牌。' : '到了市區醫院門口。');
  });
}
window.villageThing = key => key === 'ride' ? ride() : doThing(key);
function visit(i) {
  if (i >= people.length + placed.length) return passerby(i - people.length - placed.length);
  if (i < people.length) return converse(i);
  const it = placed[i - people.length], here = V.items_here(s);
  if (!it || !here.includes(it)) return;
  const together = placed.filter(o => here.includes(o) && V.spot(s, o) === V.spot(s, it));
  if (together.length < 2) return item(it);
  show('<small>查看</small><h2>這裡有幾樣東西</h2>', false, 'conversation');
  together.forEach(o => button(o.name, () => item(o)));
}

// ---- Closing a case ----
// Shown once, when the closing meeting ends a case. Only here do the case's number, title and paper appear.
const fixText = (c, k) => ({w05:'收回「' + c.s05.wrong + '」，改用有紀錄的資料', m06:'重讀了醫院原件', '9b':'回去核對後，重答了現場追問',
  16:'教授退回了第一個說法', 17:'下一步的做法改過一次'})[k] || k;
function closing(rec) {
  const c = V.icase(rec.id), t = c.s19.totals;
  show('<small>結案會議・汐尾研究所</small><h2>' + esc(c.id + '　' + c.title) + '</h2><p class="answer">' + esc(c.s19.deliver) + '</p>' +
    '<h3>最初的預測</h3><p>' + esc(rec.firstPred || '') + '</p>' +
    '<h3>改過想法的地方</h3>' + (rec.fixes.length ? '<ul>' + rec.fixes.map(k => '<li>' + esc(fixText(c, k)) + '</li>').join('') + '</ul>' : '<p>沒有需要收回的判讀。</p>') +
    '<h3>這一局</h3><p>' + V.kindName[rec.kind] + '，' + (rec.side ? '走過選修的支線' : '沒有走選修的支線') + '，資料是' + (rec.ver === 'A' ? '甲' : '乙') + '版。共用 ' + rec.slots +
    ' 格。這件的參考：基準 ' + t.base + ' 格，同步 ' + t.sync + ' 格，加支線 ' + t.side + ' 格，乙版複核加一次退件 ' + t.worst + ' 格。</p>' +
    // The mentor's line is for the player who took the shortest path and never went back, which is what it answers.
    (!rec.fixes.length && rec.slots <= t.base ? '<p>' + esc(c.mentor) + '：「' + esc(V.iintro.shortcut) + '」</p>' : '') +
    '<h3>背後的研究</h3><p><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/' + c.paper.pmid + '/">' + esc(c.paper.cite) + '</a></p>' +
    '<h3>課後另發</h3><p>個人報告：' + esc(c.homework) + '</p>' +
    '<p class="lead">文獻支持研究問題。所有數字、分支、姓名及角色台詞皆為模擬，未引用真實病人的說話。</p>');
  window.questAudio?.play('success');
  button('回到村子裡', close);
}
// The result a case's experiment shows: one bar per reading, labeled with its value.
// The course's own pictures for a case (art/, copied from the case-set archive by
// tools/internship/import-materials.py): the field evidence, the result chart of the version being
// played, and the client's object.
const art = (c, file, alt, cls = 'ichart') => '<figure class="' + cls + '"><img src="art/cases/' + c.id + '/' + file + '" alt="' + esc(alt) + '"></figure>';
const chart = c => art(c, 'result-' + V.ver(s, c.id) + '.svg', V.chartOf(s, c).title);
const fieldArt = c => art(c, 'field.svg', '現場物證');
const propArt = c => art(c, 'prop.jpg', c.prop, 'iprop');
function meeting() {
  const kind = ['honest', 'blame', 'dismiss'].find(k => s.flags.includes('village.' + k));
  s.ending = kind; persist();
  const rows = (s.done || []).map(r => '<li>' + esc(V.icase(r.id).client + '：' + V.icase(r.id).title) + '，' + V.kindName[r.kind] + '</li>').join('');
  show('<small>說明會那天晚上</small><h2>汐尾村</h2><p class="answer">' + esc(meetingEndings[kind]) + '</p><h3>你經手的事</h3><ul>' + rows + '</ul><p class="lead">還沒問完的人家還在村子裡。你可以繼續待著，也可以從選單重新開始一次，換一條路走。</p>');
  button('繼續待在村子裡', close);
}

// ---- Notebook ----
function journal(tab = 'case') {
  const tabs = [['case', '委託'], ['cards', '資料卡'], ['pred', '預測與更正'], ['done', '結案紀錄'], ['people', '村民'], ['said', '說過的話']];
  show('<small>' + clock(s.min) + '</small><h2>調查手記</h2><nav class="tabs">' + tabs.map(([k, t]) => '<button data-tab="' + k + '"' + (k === tab ? ' aria-current="true"' : '') + '>' + t + '</button>').join('') + '</nav><div id="page"></div>');
  body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => journal(b.dataset.tab));
  const page = $('page'), ic = s.ic, c = ic && V.icase(ic.id);
  if (tab === 'case') {
    if (!c) {
      const waiting = V.icases.filter(x => s.flags.includes(x.id + '.wait') && !s.flags.includes(x.id + '.done'));
      page.innerHTML = '<p class="lead">' + (waiting.length ? esc(waiting.map(x => x.client).join('、')) + '還在等你回去，把話聽完。' : '手上沒有委託。到街上走走，聽聽大家今天最掛心什麼。') + '</p>';
      return;
    }
    page.innerHTML = '<section class="entry">' + propArt(c) + '<strong>' + esc(c.client) + '</strong><span class="tag">' + esc(c.clientRole.split('，')[0]) + '</span><p>' + esc(c.s01.ask) + '</p></section>' +
      '<section class="entry"><strong>時間</strong><p>這件已用 ' + ic.slots + ' 格；今天 ' + Math.min(s.slot, V.SLOTS) + '／' + V.SLOTS + ' 格。每一格是十分鐘，已含往返。</p></section>' +
      '<section class="entry"><strong>接下來</strong><ul>' + leads()[0].steps.map(x => '<li>' + esc(x.text) + '</li>').join('') + '</ul></section>' +
      (ic.hints ? '<section class="entry"><strong>提示</strong>' + hintText(c, ic.hints) + '</section>' : '');
    if ((ic.hints || 0) < 3) button(ic.hints ? '再給一點提示' : '需要提示', () => { ic.hints = (ic.hints || 0) + 1; persist(); journal('case'); }, 'choice soft');
  } else if (tab === 'cards') {
    page.innerHTML = !c ? '<p class="lead">手上沒有委託。</p>' : ic.cards.map(k => { const [name, text] = V.cardText(s, c, k); return '<section class="entry fact"><strong>' + esc(name) + '</strong><p>' + esc(text) + '</p>' + (k === 'c14' ? chart(c) : k === 'field' ? fieldArt(c) : '') + '</section>'; }).join('') || '<p class="lead">還沒有收下任何資料。</p>';
  } else if (tab === 'pred') {
    page.innerHTML = !c ? '<p class="lead">手上沒有委託。</p>' : '<section class="entry"><strong>封存的預測</strong><p>' + esc(ic.firstPred || '還沒寫下。看結果之前，研究所會請你先寫。') + '</p></section>' +
      '<section class="entry"><strong>改過想法的地方</strong>' + (ic.fixes.length ? '<ul>' + ic.fixes.map((k, j) => '<li>' + esc(fixText(c, k)) + (j === ic.fixes.length - 1 ? '<span class="tag">最近一次</span>' : '') + '</li>').join('') + '</ul>' : '<p>還沒有。</p>') + '</section>';
  } else if (tab === 'done') {
    page.innerHTML = (s.done || []).map(r => { const d = V.icase(r.id); return '<section class="entry"><strong>' + esc(d.id + '　' + d.title) + '</strong><span class="tag">' + V.kindName[r.kind] + '・' + r.slots + ' 格</span><p>' + esc(d.client) + '。<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/' + d.paper.pmid + '/">背後的研究</a></p></section>'; }).join('') || '<p class="lead">還沒有結案的委託。</p>';
  } else if (tab === 'people') {
    page.innerHTML = people.filter(p => s.met.includes(p.id)).map(p => '<section class="entry"><strong>' + esc(p.name) + '</strong><span class="tag">' + esc(p.title) + '</span><p>常在' + esc(haunt(p)) + '。</p></section>').join('') || '<p class="lead">你還沒跟誰說過話。</p>';
  } else {
    page.innerHTML = s.log.slice().reverse().map(l => '<section class="entry"><span class="tag">' + ago(l) + '</span><p>' + esc(l.said) + '</p></section>').join('') || '<p class="lead">你還沒做過什麼選擇。</p>';
  }
}
// Hints, one step at a time: the side trip's question, then the two items still missing, then two cards side by side.
function hintText(c, n) {
  const ic = s.ic, f = t => s.flags.includes(c.id + '.' + t);
  const names = (c.s03.missing.match(/說出(.+)各自從/) || [, ''])[1].split('、');
  const need = [[!f('c04'), names[0]], [!f('c06'), names[1]], [!f('c08'), names[2]], [!f('e12'), '研究所的結果圖'], [!f('r15'), '醫院的獨立紀錄']].filter(x => x[0] && x[1]).map(x => x[1]).slice(0, 2);
  const two = ic.cards.slice(-2).map(k => V.cardText(s, c, k));
  return '<p>' + esc(c.s09.local.who + '問：「' + c.s09.local.say + '」') + '</p>' +
    (n > 1 ? '<p>' + (need.length ? '還缺：' + esc(need.join('、')) + '。' : '能調的資料都調齊了。') + '</p>' : '') +
    (n > 2 ? (two.length === 2 ? '<div class="pair">' + two.map(([a, b]) => '<section><strong>' + esc(a) + '</strong><p>' + esc(b) + '</p></section>').join('') + '</div>' : '<p>收下兩張資料以後，可以把它們並排比對。</p>') : '');
}

// ---- Time ----
function ago(l) { const d = s.day - l.day; return d === 0 ? '今天 ' + clock(l.min) : d === 1 ? '昨天 ' + clock(l.min) : '更早'; }
// The day turns over where the investigator is standing: the slots used past the day's end are carried
// into the new one, and nothing else happens. No panel, and the player is not moved.
function newDay() {
  s.overflow = false; s.day += 1; s.slot = Math.max(0, s.slot - V.SLOTS); s.min = V.DAY0 + 10 * s.slot;
  syncItems(); persist(); hud();
}
function menu() {
  show('<small>汐尾村</small><h2>選單</h2><p class="lead">進度存在這台裝置上。關掉頁面再回來，會從同一個地方繼續。</p>');
  button('看看操作方式', () => $('guide').click());
  button('暫停', pause);
  button('從頭開始（目前的進度會消失）', () => {
    show('<h2>確定要重新開始嗎？</h2><p>手記、委託和大家對你的印象都會清空。玩過的資料版本會記著，下次接同一件委託會換另一版。</p>');
    button('確定，重新開始', () => { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); location.reload(); });
    button('不要', close, 'choice soft');
  });
  button('繼續', close, 'choice soft');
}
function pause() {
  persist();
  const c = s.ic && V.icase(s.ic.id);
  show('<small>暫停</small><h2>趙佩珊</h2><p class="answer">' + esc(V.iintro.pause) + '</p>' + (c ? '<p class="lead">' + esc(c.client) + '的委託：這件已用 ' + s.ic.slots + ' 格，收下 ' + s.ic.cards.length + ' 張資料' + (s.ic.firstPred ? '，預測已封存' : '') + '。</p>' : ''));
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
  real += dt; saveAt += dt;
  if (s.overflow && !panel.open) return newDay();
  if (saveAt > 5) { saveAt = 0; const w = engine?.where?.(); if (w) s.pos = {x:w.x, z:w.z, h:w.heading}; persist(); }
  hud(); overlay();
};

// ---- What to follow up, shown below the map ----
// Where someone is at this moment, by their timetable.
function nowAt(p) {
  const h = s.min / 60, list = today(p);
  let k = -1;
  for (let j = 0; j < list.length; j++) if (h >= list[j][0]) k = j;
  const where = list[k]?.[1];
  return !where || where === 'home' || where === 'hide' ? null : V.placeOf(where);
}
// The open case and the person who can move it forward now. Before any case, the clients around the village.
function idx(name) { const id = V.role(s, V.idOf(name)); return people.findIndex(p => p.id === id); }
function stepTo(name, what = '找') {
  const i = idx(name), p = people[i], at = p && nowAt(p);
  return {person:i >= 0 ? i : undefined, text:what + (p ? p.name : name) + (at ? '，在' + at : '')};
}
function leads() {
  const ic = s.ic;
  if (!ic) return [];
  const c = V.icase(ic.id), f = t => s.flags.includes(c.id + '.' + t), steps = [];
  const back = {field:c.informant, side:c.s09.local.who, entry:c.s01.bystander?.who || c.client}[c.s09b.back];
  if (!f('r')) steps.push(stepTo(c.mentor, '回研究所找'));
  else if (!f('ready')) {
    if (!f('c04')) steps.push(stepTo(c.informant));
    if (!f('c06')) steps.push(f('h06') ? stepTo(c.hospital, '搭公車到市區醫院找') : stepTo('美玲', '到衛生所找'));
    if (!f('c08')) steps.push(stepTo(c.librarian));
  } else if (!f('t9b')) steps.push(f('w9b') && !f('f9b') ? stepTo(back, '回去核對：找') : stepTo(c.s09b.who));
  else if (!f('pred')) steps.push(stepTo('何小滿', '回研究所找'));
  else if (!f('e12')) steps.push(stepTo('何小滿', '選一個實驗：找'));
  else if (!f('claim')) { if (f('to15') && !f('r15')) steps.push(stepTo(c.hospital, '調回獨立紀錄：找')); steps.push(stepTo(c.s16.who)); }
  else if (!f('next')) steps.push(f('nw') && !f('rev') ? stepTo(c.librarian, '回去修訂：找') : stepTo(c.mentor, '回研究所找'));
  else if (!f('d18')) steps.push(stepTo(c.client, '回去告訴'));
  else steps.push(stepTo(c.mentor, '結案會議：找'));
  if (f('q09') && !f('side')) steps.push(stepTo(c.s09.ask, '帶新問題去找'));
  return [{id:c.id, title:c.client + '的委託', state:'active', day:ic.day, steps}];
}
// On the first morning the one task is to meet the chief at the bus stop.
function chiefIndex() { return s.flags.includes('intern.opened') ? -1 : people.findIndex(p => p.id === 'chief'); }
function threads(list) {
  const el = $('threads');
  if (!list.length) {
    const k = chiefIndex();
    if (k >= 0) { el.innerHTML = '<li><strong>剛到汐尾村</strong><span>' + esc(stepTo('林村長').text) + '</span></li>'; return; }
    const free = V.icases.filter(c => !s.flags.includes(c.id + '.done')).sort((a, b) => s.flags.includes(b.id + '.wait') - s.flags.includes(a.id + '.wait'));
    el.innerHTML = '<li><strong>到街上走走</strong>' + (free.length ? free.slice(0, 3).map(c => '<span>' + esc(stepTo(c.client).text) + '</span>').join('') : '<span>找村民聊聊天</span>') + '</li>';
    return;
  }
  el.innerHTML = list.map(t => '<li class="' + t.state + '"><strong>' + esc(t.title) + '</strong>' +
    [...new Set(t.steps.map(x => x.text))].slice(0, 2).map(x => '<span>' + esc(x) + '</span>').join('') + '</li>').join('');
}

// ---- The map in the corner ----
const mini = $('minimap'), mapView = 64;
// The corner map works the same way as the big one: tap a place and the investigator walks there.
if (mini) mini.onclick = e => {
  const me = engine?.where?.(); if (!me) return;
  const r = mini.getBoundingClientRect(), k = r.width / mapView;
  const x = me.x + (e.clientX - r.left - r.width / 2) / k, z = me.z + (e.clientY - r.top - r.height / 2) / k;
  if (engine?.walk?.(x, z)) toast('往那裡走'); else toast('那裡過不去');
};
let mapArt = null, mapTried = false, marks = [];
function drawMap() {
  const me = engine?.where?.(); if (!me || !mini) return;
  const dpr = window.devicePixelRatio || 1, size = mini.clientWidth || 160, px = Math.round(size * dpr);
  if (mini.width !== px) { mini.width = mini.height = px; }
  if (!mapTried && engine.mapImage) { mapTried = true; mapArt = engine.mapImage(4096); }
  const c = mini.getContext('2d'), B = L.bounds, k = px / mapView;
  const sx = x => px / 2 + (x - me.x) * k, sy = z => px / 2 + (z - me.z) * k;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#5c8d99'; c.fillRect(0, 0, px, px);
  if (mapArt) {
    const ppm = mapArt.width / (B.x1 - B.x0);
    c.drawImage(mapArt, (me.x - mapView / 2 - B.x0) * ppm, (me.z - mapView / 2 - B.z0) * ppm, mapView * ppm, mapView * ppm, 0, 0, px, px);
  } else {
    c.fillStyle = '#b9b49a'; c.fillRect(sx(B.x0), sy(B.z0), (B.x1 - B.x0) * k, (B.z1 - B.z0) * k);
    for (const b of Object.values(L.buildings)) { c.fillStyle = b.tone || '#d2c8b6'; c.fillRect(sx(b.x0), sy(b.z0), (b.x1 - b.x0) * k, (b.z1 - b.z0) * k); }
  }
  // Marks for people and things that move a thread forward; those out of view sit on the rim, pointing the way.
  const r = 4.2 * dpr, edge = px / 2 - r * 1.8;
  for (const m of marks) {
    const pos = m.person !== undefined ? engine.actor(m.person) : engine.actor(people.length + m.item);
    if (!pos || pos.hidden && m.person !== undefined) continue;
    let dx = sx(pos.x) - px / 2, dy = sy(pos.z) - px / 2;
    const out = Math.max(Math.abs(dx), Math.abs(dy)) > edge;
    if (out) { const f = edge / Math.max(Math.abs(dx), Math.abs(dy)); dx *= f; dy *= f; }
    const x = px / 2 + dx, y = px / 2 + dy;
    c.save(); c.translate(x, y);
    if (out) { c.rotate(Math.atan2(dy, dx)); c.beginPath(); c.moveTo(r * 1.5, 0); c.lineTo(-r, -r); c.lineTo(-r, r); c.closePath(); }
    else if (m.item !== undefined) { c.beginPath(); c.rect(-r * .8, -r * .8, r * 1.6, r * 1.6); }
    else { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); }
    c.fillStyle = m.coming ? '#f08a3c' : '#f2c14e'; c.strokeStyle = '#2a2417'; c.lineWidth = 1.4 * dpr; c.fill(); c.stroke(); c.restore();
  }
  // The investigator, pointing the way they face.
  c.save(); c.translate(px / 2, px / 2); c.rotate(-me.heading);
  c.beginPath(); c.moveTo(0, 7.5 * dpr); c.lineTo(5 * dpr, -5 * dpr); c.lineTo(0, -2.5 * dpr); c.lineTo(-5 * dpr, -5 * dpr); c.closePath();
  c.fillStyle = '#ffffff'; c.strokeStyle = '#173d43'; c.lineWidth = 1.6 * dpr; c.fill(); c.stroke(); c.restore();
  // The corner map opens the whole map.
  c.fillStyle = '#13292dcc'; c.fillRect(px - 22 * dpr, px - 22 * dpr, 22 * dpr, 22 * dpr);
  c.fillStyle = '#ffffff'; c.font = '600 ' + 15 * dpr + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⤢', px - 11 * dpr, px - 11 * dpr);
}

// ---- The whole map, opened from the corner map or with M ----
// Labels: the places the tracker names, then the larger signs the village put up.
function placeLabels() {
  if (placeLabels.list) return placeLabels.list;
  const groups = {};
  for (const [id, p] of Object.entries(L.spots)) {
    const name = V.placeNames[id.split('.')[0]];
    if (name && !['街上', '家裡'].includes(name)) (groups[name] = groups[name] || []).push(p);
  }
  const list = Object.entries(groups).map(([text, ps]) => ({text, main:true, x:ps.reduce((a, p) => a + p.x, 0) / ps.length, z:ps.reduce((a, p) => a + p.z, 0) / ps.length}));
  for (const g of engine?.signs?.() || []) if (!list.some(l => l.text === g.text || Math.hypot(l.x - g.x, l.z - g.z) < 14)) list.push(g);
  return placeLabels.list = list;
}
let atlas = null;
function openMap() {
  show('<small>汐尾村</small><h2>地圖</h2><div class="atlas"><canvas id="atlas"></canvas><div class="atlas-zoom"><button type="button" data-z="1.5" aria-label="放大">＋</button><button type="button" data-z="0.67" aria-label="縮小">－</button><button type="button" data-z="me">回到我這裡</button></div></div><p class="lead">拖曳可以移動地圖，滾輪或右上角的按鈕可以縮放。黃色圓點是能推進調查的人，方塊是東西。按 M 或點旁邊就關上。</p>', false, 'map');
  const me = engine?.where?.() || {x:0, z:0}, cv = $('atlas');
  atlas = {x:me.x, z:me.z, k:0};
  const zoom = (f, fx, fy) => {
    const W = cv.width, H = cv.height, k0 = atlas.k, k = Math.min(Math.max(k0 * f, W / (L.bounds.x1 - L.bounds.x0)), 16 * (window.devicePixelRatio || 1));
    if (fx !== undefined) { atlas.x += (fx - W / 2) / k0 - (fx - W / 2) / k; atlas.z += (fy - H / 2) / k0 - (fy - H / 2) / k; }
    atlas.k = k; drawAtlas();
  };
  body.querySelectorAll('[data-z]').forEach(b => b.onclick = () => {
    if (b.dataset.z === 'me') { const w = engine?.where?.(); if (w) { atlas.x = w.x; atlas.z = w.z; } drawAtlas(); } else zoom(+b.dataset.z);
  });
  let drag = null;
  cv.onpointerdown = e => { drag = {x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY}; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => {
    if (!drag) return; const dpr = window.devicePixelRatio || 1;
    atlas.x -= (e.clientX - drag.x) * dpr / atlas.k; atlas.z -= (e.clientY - drag.y) * dpr / atlas.k; drag = {x:e.clientX, y:e.clientY}; drawAtlas();
  };
  // A tap that did not drag is a destination: close the map and set off walking.
  cv.onpointerup = e => {
    const moved = drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6;
    drag = null;
    if (moved) return;
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const x = atlas.x + ((e.clientX - r.left) * dpr - cv.width / 2) / atlas.k;
    const z = atlas.z + ((e.clientY - r.top) * dpr - cv.height / 2) / atlas.k;
    if (engine?.walk?.(x, z)) { leave(); toast('往那裡走'); } else toast('那裡過不去');
  };
  cv.onpointercancel = () => { drag = null; };
  cv.onwheel = e => { e.preventDefault(); const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, (e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr); };
  drawAtlas();
}
function drawAtlas() {
  const cv = $('atlas'); if (!cv || !atlas) return;
  const dpr = window.devicePixelRatio || 1, W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr), B = L.bounds;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  if (!atlas.k) atlas.k = W / 200;
  const k = atlas.k, sx = x => W / 2 + (x - atlas.x) * k, sy = z => H / 2 + (z - atlas.z) * k, c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#5c8d99'; c.fillRect(0, 0, W, H);
  if (mapArt) { c.imageSmoothingQuality = 'high'; c.drawImage(mapArt, sx(B.x0), sy(B.z0), (B.x1 - B.x0) * k, (B.z1 - B.z0) * k); }
  else {
    c.fillStyle = '#b9b49a'; c.fillRect(sx(B.x0), sy(B.z0), (B.x1 - B.x0) * k, (B.z1 - B.z0) * k);
    for (const b of Object.values(L.buildings)) { c.fillStyle = b.tone || '#d2c8b6'; c.fillRect(sx(b.x0), sy(b.z0), (b.x1 - b.x0) * k, (b.z1 - b.z0) * k); }
  }
  // Place names, the tracker's places first; a label that would overlap one already drawn is left out.
  const taken = [];
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const l of placeLabels()) {
    const x = sx(l.x), y = sy(l.z), size = (l.main ? 17 : 14) * dpr;
    if (x < -50 || y < -20 || x > W + 50 || y > H + 20) continue;
    c.font = (l.main ? '700 ' : '600 ') + size + 'px "Noto Serif TC","Source Han Serif TC","Songti TC","PMingLiU",serif';
    const w = c.measureText(l.text).width, box = [x - w / 2 - 4, y - size / 2 - 3, x + w / 2 + 4, y + size / 2 + 3];
    if (taken.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
    taken.push(box);
    c.strokeStyle = '#fffaf0'; c.lineWidth = 4 * dpr; c.strokeText(l.text, x, y);
    c.fillStyle = l.main ? '#2a231b' : '#4a5a55'; c.fillText(l.text, x, y);
  }
  const r = 6 * dpr;
  for (const m of marks) {
    const pos = m.person !== undefined ? engine.actor(m.person) : engine.actor(people.length + m.item);
    if (!pos || pos.hidden && m.person !== undefined) continue;
    c.beginPath();
    if (m.item !== undefined) c.rect(sx(pos.x) - r * .8, sy(pos.z) - r * .8, r * 1.6, r * 1.6); else c.arc(sx(pos.x), sy(pos.z), r, 0, Math.PI * 2);
    c.fillStyle = m.coming ? '#f08a3c' : '#f2c14e'; c.strokeStyle = '#2a2417'; c.lineWidth = 1.6 * dpr; c.fill(); c.stroke();
  }
  const me = engine?.where?.(); if (!me) return;
  c.save(); c.translate(sx(me.x), sy(me.z)); c.rotate(-me.heading); c.scale(1.5, 1.5);
  c.beginPath(); c.moveTo(0, 7.5 * dpr); c.lineTo(5 * dpr, -5 * dpr); c.lineTo(0, -2.5 * dpr); c.lineTo(-5 * dpr, -5 * dpr); c.closePath();
  c.fillStyle = '#ffffff'; c.strokeStyle = '#173d43'; c.lineWidth = 1.6 * dpr; c.fill(); c.stroke(); c.restore();
}
mini?.addEventListener('click', () => { if (!panel.open) openMap(); });
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.key === 'm' || e.key === 'M') { e.preventDefault(); if (!panel.open) openMap(); else if (panel.className === 'map') leave(); return; }
  // In a conversation, 1 to 9 pick the numbered replies.
  if (panel.open && panel.className === 'conversation' && /^[1-9]$/.test(e.key)) {
    const b = body.querySelectorAll('.choice')[e.key - 1]; if (b) { e.preventDefault(); b.click(); }
  }
});

// ---- Villagers who come over on their own ----
// Someone with news or with a question the investigator should hear walks up and starts talking.
const callouts = ['實習生！', '欸，研究所的，等一下！', '實習生，你有空嗎？'];
const openers = ['我正想找你。', '你在忙嗎？有件事想跟你說。', '找你好一陣子了，你現在方便嗎？'];
// A visit counts against its two-hour window only once the villager has arrived. Someone who set off and gave
// up on the way (the investigator walked off, or no way through) waits two minutes before trying again.
let approach = null, approachEnd = -20, approachN = 0;
const gaveUp = new Map();
const arrived = new Map();
function visitor() {
  if (approach || real - approachEnd < 35 || engine?.seated?.()) return null;
  const me = engine?.where?.(); if (!me) return null;
  const tag = s.day + ':' + Math.floor(s.min / 120);
  let best = null;
  people.forEach((p, i) => {
    const a = engine.actor(i); if (!a || a.hidden) return;
    const d = Math.hypot(a.x - me.x, a.z - me.z);
    if (d > 38 || d < 2.4 || s.came?.[p.id] === tag || real - (gaveUp.get(p.id) ?? -1e9) < 120) return;
    const list = V.topics(s, p.id), open = n => n.case && ['unknown', 'rumor'].includes(V.quest(s, n.case).state);
    const f0 = V.forced(s, p.id), forced = f0 && !/\.01w$/.test(f0.id) ? f0 : null;
    const lead = list.find(n => !n.smalltalk && n.case && V.quest(s, n.case).state !== 'closed' && V.quest(s, n.case).state !== 'unknown');
    const rumor = list.find(n => n.smalltalk && open(n));
    const rank = forced ? 3 : lead ? 2 : rumor ? 1 : 0;
    if (!rank) return;
    const score = rank * 100 - d;
    if (!best || score > best.score) best = {i, id:p.id, score, rumor:forced || lead ? null : rumor};
  });
  return best;
}
function visitors() {
  const me = engine?.where?.(); if (!me) return;
  if (!approach) {
    const v = visitor(); if (!v) return;
    approach = {...v, n:++approachN, at:real, called:false};
    return;
  }
  const a = engine.actor(approach.i), p = people[approach.i];
  const d = a ? Math.hypot(a.x - me.x, a.z - me.z) : Infinity;
  // Arrived: they wait beside the investigator, and the conversation starts only when the player clicks them
  // or presses E. They give up once the investigator walks off or after a while; what they came to say
  // stays with them for the next meeting.
  if (approach.waiting) { if (!a || a.hidden || d > 7 || real - approach.waiting > 30) { approach = null; approachEnd = real; } return; }
  if (!a || a.hidden || d > 40 || real - approach.at > 40) { gaveUp.set(approach.id, real); approach = null; approachEnd = real; return; }
  if (!approach.called && d < 16) {
    approach.called = true; speak(approach.i, V.pick(callouts, p.id + s.min, s.seed));
    toast(who(p) + '朝你走過來，好像有話要說。');
  }
  if (d < 1.7 && (a.room || '') === (me.room || '') && !engine.seated?.()) {
    approach.waiting = real; approach.spot = {x:a.x, z:a.z, heading:Math.atan2(me.x - a.x, me.z - a.z)}; arrived.set(approach.i, approach);
    (s.came = s.came || {})[approach.id] = s.day + ':' + Math.floor(s.min / 120);
    toast(who(p) + '站在你旁邊，想跟你說話。');
  }
}
// While someone is coming over, their timetable waits: they walk to a spot just in front of the investigator.
function comingOver(p) {
  if (approach?.id !== p.id) return null;
  if (approach.spot) { const w = approach.spot; return {key:'come:' + approach.n + ':wait', x:w.x, z:w.z, heading:w.heading, action:'idle'}; }
  const me = engine?.where?.(), a = engine?.actor?.(approach.i); if (!me || !a) return null;
  const d = Math.hypot(a.x - me.x, a.z - me.z) || 1, ux = (a.x - me.x) / d, uz = (a.z - me.z) / d, x = me.x + ux * 1.2, z = me.z + uz * 1.2;
  return {key:'come:' + approach.n + ':' + Math.round(x / 1.5) + ':' + Math.round(z / 1.5), x, z, heading:Math.atan2(-ux, -uz), action:'idle', hurry:1.8};
}
let hudAt = 0;
function overlay() {
  if (real - hudAt < .25) return; hudAt = real;
  const list = leads();
  marks = list.flatMap(t => t.steps.filter(x => x.person !== undefined || x.item !== undefined));
  if (approach) marks.push({person:approach.i, coming:true});
  if (!list.length && chiefIndex() >= 0) marks.push({person:chiefIndex()});
  visitors(); drawMap();
  if (Math.floor(real) !== threads.at) { threads.at = Math.floor(real); threads(list); }
}

// ---- Start ----
$('journal').onclick = () => journal();
// The view button cycles the four camera modes; V does the same from the keyboard.
const viewNames = {auto:'自動視角', first:'第一人稱', high:'俯視', god:'上帝視角'};
$('view').onclick = () => engine?.camera?.('mode');
// A bad landing: the investigator picks herself up and walks it off. It costs no time.
window.harborFall = drop => toast(drop > 3.2 ? '摔得不輕，腳有點軟。走慢一點。' : '落地沒站穩，踉蹌了一下。');
window.harborViewMode = m => { $('view').textContent = viewNames[m] || viewNames.auto; toast('視角：' + (viewNames[m] || viewNames.auto)); };
$('menu').onclick = menu;
$('jump').onclick = () => engine?.jump?.();
$('dismiss').onclick = () => $('arrival').hidden = true;
window.questAudio?.scene('village');
engine = window.startWorld($('world'), stations, visit, false, 'village');
// The investigator is sixteen, and drawn at the height the junior-high characters are.
engine?.stature?.(.94);
engine?.settle?.();
if (s.pos) engine?.place?.(s.pos.x, s.pos.z, s.pos.h);
else {
  engine?.place?.(6.4, -41.4, Math.PI / 2);
  $('arrival').insertAdjacentHTML('afterbegin', '<img class="harbor" src="art/harbor.jpg" alt="汐尾村">');
  $('sender').textContent = '汐尾研究所';
  $('hook').textContent = '你是汐尾研究所新到任的研究實習生。第一天，帶教科學家把兩張看似相同的病理照片放在桌上，請你先去街上走走，回來告訴她，照片的主人最想知道什麼。照片背面只有兩個空欄，一個留給當事人的話，一個留給能讓你改變想法的證據。';
  $('arrival').hidden = false;
}
if (resumed) toast('趙佩珊：「' + V.iintro.pause + '」');
syncItems();
hud();
// A question left unanswered when the page closed waits for the person who asked it.
if (s.pending) hold(s.pending);
window.villageDebug = {state:() => s, V, engine:() => engine, visit, journal, leads, coming:() => approach && people[approach.i].id};
})();
