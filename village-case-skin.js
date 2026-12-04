// 三張紙，三根叉: 阿德船長 keeps his melanoma to himself, and his nephew has printed him three
// reports from a published patient, "第 22 號". Facts come from the melanoma clonal-evolution case
// (PMID 24265155) and the COMBI-d trial; villagers only ever paraphrase them.
Village.addCase({
  id:'skin',source:'24265155',title:'三張紙，三根叉',giver:'de',
  // Publication years villagers mention, checked against PubMed: 24265155 (2014), 25265492 (2014).
  years:['2014'],
  teaser:'阿德船長把船交給姪子以後，每天傍晚都拿著三張英文的紙在海邊看。三張紙上的報告，寫的都不一樣。',
  lead:'阿德船長，聽說把船交給姪子，天天拿著幾張英文的紙在看。',
  rumors:[
    {from:['keeper','tu','zhu'],say:'阿德船長最近怪怪的。以前他最不信神，現在常常往廟裡跑，一跪就跪很久。船也不開了，給他姪子開。問他，他就說老了，眼睛不行了。'},
    {from:['ae','lan','zhong'],err:'skin.err.safer',say:'阿德最近傍晚在麵店，都拿著一張剪報在看，講皮膚的癌的新藥，說兩種一起吃，副作用比較少，比較安全。他看得好認真，我也不好意思問他看這個做什麼。'},
    {from:['hui','tu','teacher'],say:'阿德的姪子前幾天拿著一疊英文的紙，在港邊問人看不看得懂。上面畫了一棵樹，分三根叉，叉的尾巴寫什麼 DP1、DP2、DP3。我還以為是在講船的編號。'}
  ],
  clues:{
    'skin.secret':'阿德得了黑色素瘤，在吃一種標靶藥。他拜託你不要講出去，村子裡只有阿水伯知道。',
    'skin.nephew':'阿德的姪子現在開他的船。姪子在網路上找到一篇研究，裡面有個「第 22 號病人」，姪子說他吃的藥跟阿伯同一類，就把三張報告印給阿德看。',
    'skin.mek':'阿德看第一張寫 MEK1，就認定那是根本，想叫醫生「專門打 MEK1」。',
    'skin.combo':'阿德在報紙上看到「兩種藥一起吃比較好」，想下次回診叫醫生幫他「加一種藥」。',
    'skin.wife':'阿德的太太幾年前在市區那間醫院走的。他不太想去那裡。',
    'skin.consent':'阿德同意你去問醫生他的事。',
    'skin.told':'你跟阿忠說了阿德生病的事。阿德只跟阿水伯和你講過。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'skin.err.three':'skin/shared','skin.err.dp1':'skin/dp2','skin.err.add':'skin/bridge','skin.err.quarter':'skin/hazard','skin.err.safer':'skin/safety','skin.err.after':'skin/selection','skin.err.prof':'skin/dp3'},
  nodes:[
    // How the case opens: 阿水伯 points you to his old friend, or enough talk reaches you first.
    {id:'skin.shui.send',npc:'shui',ask:'阿水伯，阿德船長最近怎麼都不出海？',if:'quest:skin=rumor rumors:skin>=1',
     say:'……他喔。他的事，他自己會講。我只跟你說，他最近晚上睡不好，常常一個人坐在船上，船又不是他在開。你傍晚去海邊找他走一段，不要一開口就問。',do:'flag:skin.sent'},
    {id:'skin.de.open',npc:'de',ask:'船長，一起走一段嗎？',if:'quest:skin=rumor rumors:skin>=2|flag:skin.sent',err:'skin.err.three',
     say:'……阿水叫你來的齁。好啦，走。……我跟你講，這件事村子裡只有阿水知道，你不要到處講。我身上長了皮膚的癌，醫生叫它黑色素瘤，現在在吃一種標靶藥。前幾天我姪子拿了三張紙給我，說網路上一篇研究裡有個「第 22 號病人」，吃的藥跟我同一類，後來又長出來，三張報告寫的都不一樣。姪子說，三張不一樣，就是三個不一樣的癌。那一種藥，怎麼管得到三個？',
     do:'clue:skin.secret clue:skin.nephew',
     opts:[
      {t:'你放心，我不會講出去。這三張紙，我幫你弄懂。',do:'quest:skin=active trust:de+1',go:'skin.de.open2'},
      {t:'……走吧，邊走邊說。你想從哪裡講都可以。',do:'quest:skin=active trust:de+1',go:'skin.de.open3'},
      {t:'網路上的東西不能亂信啦，你直接問醫生比較準。',do:'quest:skin=active trust:de-1',go:'skin.de.hurt'}
     ]},
    {id:'skin.de.open2',npc:'de',say:'好。那三張紙夾在船上，駕駛艙儀表板旁邊那個鐵夾子。船現在姪子在開，回來都綁在堤防尾，你要看就去看。……還有，報紙說現在有兩種藥一起吃的，比一種的好。我在想，下次回診叫醫生幫我加上去。',do:'flag:skin.printok clue:skin.combo'},
    {id:'skin.de.open3',npc:'de',say:'……（他走了好一段才開口）我老婆走的時候，也是在市區那間醫院。所以我每次去，都在門口站很久。我姪子開船比我小心，也比我慢。他找到那些紙，比我還緊張。',do:'clue:skin.wife'},
    {id:'skin.de.hurt',npc:'de',say:'……醫生？醫生講十分鐘就叫下一個。我就是問了聽不懂，才在這裡跟你講。',
     opts:[
      {t:'對不起，是我說得太輕鬆。我陪你把它弄懂。',do:'trust:de+1',go:'skin.de.open2'},
      {t:'我只是說實話。',do:'trust:de-1 flag:skin.de.cold',go:'skin.de.cold'}
     ]},
    {id:'skin.de.cold',npc:'de',say:'那你去問醫生。我自己會看。'},

    // 阿德 reads the printouts his own way.
    {id:'skin.de.print',npc:'de',ask:'船長，你說的那三張紙，我可以看嗎？',if:'quest:skin=active trust:de>=0 !flag:skin.printok !flag:skin.de.cold',
     say:'可以，在船上，駕駛艙裡那個鐵夾子。船綁在堤防尾那邊。艙裡很暗，窗戶都是鹽，你帶個手電筒比較看得清楚。',do:'flag:skin.printok'},
    {id:'skin.de.printno',npc:'de',ask:'船長，你說的那三張紙，我可以看嗎？',if:'quest:skin=active trust:de<0 !flag:skin.printok',
     say:'不用了，那是我的事。'},
    {id:'skin.de.dp1',npc:'de',ask:'那三張報告，你看懂多少？',if:'quest:skin=active !flag:skin.de.cold',err:'skin.err.dp1',
     say:'第一張寫 MEK1，我姪子查了，說是一個基因。我想說，第一張就是最早的嘛，那就是 MEK1 壞了，後面兩張大概是同一回事，換個寫法而已。針對 MEK1 下手，三個地方不就一起解決？',do:'clue:skin.mek',
     opts:[
      {t:'後面兩張我還沒看，先比對完再說。',do:''},
      {t:'聽起來有道理，抓住第一張就對了。',do:'flag:skin.agreed'}
     ]},
    {id:'skin.de.add',npc:'de',ask:'你為什麼想加那一種藥？',if:'quest:skin=active !flag:skin.de.cold',err:'skin.err.add',
     say:'報紙寫的啊，兩種一起吃，比一種的好，試驗都做出來了。那個 22 號，不就是吃一種吃到又長出來？我現在加上去，就跟試驗裡吃兩種的人一樣了，對不對？',do:'clue:skin.combo'},
    {id:'skin.de.quarter',npc:'de',ask:'報紙上那個試驗，你記得寫什麼數字嗎？',if:'quest:skin=active clue:skin.combo !flag:skin.de.cold',err:'skin.err.quarter',
     say:'有一個 0.75，叫什麼風險比。我姪子說，那就是少了四分之一嘛。四個人裡面，就有一個會好起來。一個耶！我開船三十幾年，什麼浪沒看過，四分之一我敢拚。'},
    {id:'skin.de.consent',npc:'de',ask:'船長，我可以去問王醫師你的事嗎？',if:'quest:skin=active trust:de>=1 !clue:skin.consent !flag:skin.told',
     say:'王醫師喔……他不是我的醫生，我的藥是市區開的。你要問就問吧，跟他說是我說可以的。只有他，不要再多人知道了。',do:'clue:skin.consent'},
    {id:'skin.de.backtrack',npc:'de',force:true,if:'flag:skin.agreed clue:skin/dp2|clue:skin/map',
     say:'欸，你上次說，抓住第一張就對了。我這幾天叫姪子查第二張，他說寫的是 KRAS，不是 MEK1。你那時候是怎麼看的？',
     opts:[
      {t:'我那時候講太快了，對不起。我重新跟你講。',do:'trust:de-1'},
      {t:'那是你自己先這樣講的啊。',do:'trust:de-2'}
     ]},
    // Telling 阿忠 the secret reaches 阿德 by the next morning.
    {id:'skin.de.secretout',npc:'de',force:true,if:'flag:skin.told !flag:skin.toldknown',
     say:'……你站住。阿忠今天早上在拍賣場，當著一堆人的面問我：「阿德，聽說你在吃癌症的藥喔？」這件事，我只跟阿水跟你講過。',
     opts:[
      {t:'是我講的。對不起，我不該講。',do:'trust:de-2 flag:skin.toldknown'},
      {t:'不是我，可能是阿水不小心講的。',do:'trust:de-3 trust:shui-2 flag:skin.toldknown flag:skin.de.cold flag:skin.lied',go:'skin.de.cold'}
     ]},

    {id:'skin.de.prof',npc:'de',ask:'船長，這件事你有跟誰商量過嗎？',if:'quest:skin=active !met:prof',
     say:'商量？阿水啦，就他。……聽說竹林那邊的朱教授以前是研究這種病的。我跟她不熟，她那種看人的眼神，像在驗魚新不新鮮。你要問就去問，我的事只能講給朱教授聽，不要再多人知道。',do:'flag:prof.known flag:hint.zhu'},

    // 阿水伯: an old fisherman's guess.
    {id:'skin.shui.after',npc:'shui',ask:'阿水伯，你怎麼看阿德吃的那個藥？',if:'quest:skin=active',err:'skin.err.after',
     say:'我不懂啦。可是我活到七十九歲，看過的事也不少。我看那些什麼 MEK、KRAS 的，是藥吃出來的。藥吃久了，身體就亂長。以前我們討海人，哪有在吃這些。'},

    // 阿忠 fishes for gossip; this is the shortcut that costs a friendship.
    {id:'skin.zhong.fish',npc:'zhong',force:true,if:'quest:skin=active clue:skin.secret',
     say:'欸，調查員，你來得剛好。阿德最近船都給姪子開，人也瘦了一圈，大家都在猜。你跟他走那麼近，你一定知道吧？你跟我講，我跟你講他姪子前幾天問我什麼。',
     opts:[
      {t:'他的事，我不方便講。你想知道，自己去問他。',do:''},
      {t:'……他在吃藥啦，皮膚的。你不要講出去喔。',do:'flag:skin.told clue:skin.told',go:'skin.zhong.trade'},
      {t:'你這樣到處猜，他知道了會很難過。',do:'trust:zhong-1'}
     ]},
    {id:'skin.zhong.trade',npc:'zhong',say:'我就知道！放心，我嘴巴很緊。……跟你講，他姪子前幾天問我，阿輝那邊印東西貴不貴，說要印英文的，好幾張。阿輝那個人，印壞的都捨不得丟，你去他那裡找，說不定還有一份。',do:'flag:skin.huihint'},
    {id:'skin.hui.copy',npc:'hui',ask:'阿輝，阿德船長的姪子，是不是在你這裡印過東西？',if:'quest:skin=active flag:skin.huihint',
     say:'有啊，英文的，好幾張。我印壞了一份，墨水糊掉，堆在背景布旁邊的牆腳，本來要拿來包東西的。客人印什麼我本來不該講啦……反正是網路上的文章，不是什麼私人的信，你要看就看。',do:'flag:skin.huiok'},

    // 王醫師, on his clinic mornings: general answers freely, 阿德 only with consent.
    {id:'skin.doc.trial',npc:'doctor',ask:'醫師，那個兩種藥一起吃的試驗，是怎麼做的？',if:'quest:skin=active',
     say:'你說的是 COMBI-d。收了 423 個晚期的黑色素瘤病人，腫瘤帶 BRAF V600E 或 V600K 的變異，開刀拿不掉或已經轉移，而且之前都還沒治療過。大家都吃 dabrafenib，再抽籤決定加 trametinib，還是加一顆沒有藥的安慰劑。',do:'clue:skin/trial'},
    {id:'skin.doc.pfs',npc:'doctor',ask:'那個試驗的結果是多少？',if:'quest:skin=active clue:skin/trial',
     say:'2014 年的報告，主要看的是「無惡化存活」，就是多久沒有變壞、也沒有死亡。兩種一起的那組，中位數 9.3 個月；一種的那組 8.8 個月。風險比 0.75，範圍從 0.57 到 0.99。',do:'clue:skin/pfs'},
    {id:'skin.doc.hazard',npc:'doctor',ask:'風險比 0.75，是說每個人都多活四分之一嗎？',if:'quest:skin=active',
     say:'不是。風險比講的是追蹤的這段時間裡，兩組變壞或死亡的速度，相對差多少。中位數只說每一組有一半的人出事，是在什麼時候。這兩個都不能換算成某一個人可以多撐多久。',do:'clue:skin/hazard'},
    {id:'skin.doc.bridge',npc:'doctor',ask:'那個試驗，可以拿來說 22 號那種吃了又長的人，加藥會有效嗎？',if:'quest:skin=active',
     say:'不行。COMBI-d 比的是一開始怎麼用藥，收的都是還沒治療過的人。那個 22 號是另一個研究裡的病人，已經在治療中惡化了。兩個研究接不起來，我們手上沒有他這時候加藥的結果。',do:'clue:skin/bridge'},
    {id:'skin.doc.other',npc:'doctor',ask:'吃這類藥後來又長出來的人，都是走同一條路嗎？',if:'quest:skin=active',
     say:'不是全部。那篇抗藥的研究，惡化的組織裡，70% 找得到 MAPK 那條訊號又被打開的機制；22% 有可能加強另一條訊號的改變，叫 PI3K–PTEN–AKT。同一份檢體，兩種也可能同時都有。',do:'clue:skin/other'},
    {id:'skin.doc.closed',npc:'doctor',ask:'醫師，可以請教阿德船長的事嗎？',if:'quest:skin=active !clue:skin.consent',once:false,
     say:'病人的事，我不能跟你講。他本人同意再說。一般的問題可以問。'},
    {id:'skin.doc.de',npc:'doctor',ask:'醫師，船長同意我來問了。他手上那三張紙，跟他有關係嗎？',if:'quest:skin=active clue:skin.consent',
     say:'他的藥是市區開的，我只講我看得到的。那三張紙是一篇研究裡第 22 號病人的資料，不是他的。那個兩種藥的試驗，比的是沒治療過的人一開始怎麼用藥；22 號的抗藥分支，是另一個研究。兩個加起來，也證明不了那個病人惡化以後加藥會怎樣。他自己的狀況，要回去問開藥的醫生。',do:'clue:skin/bridge trust:de+1'},

    // 阿凱 knows the side effects, and keeps who asked to himself.
    {id:'skin.kai.safety',npc:'kai',ask:'阿凱，兩種藥一起吃，副作用會比較少嗎？',if:'quest:skin=active',
     say:'要看你問哪一個。那個試驗裡，兩種一起吃的，發燒的人比較多，51% 對 28%；可是皮膚上另外長出鱗狀細胞癌——就是另一種皮膚的癌——反而比較少，2% 對 9%。所以有人說「比較安全」，你要問他：是哪一項比較安全？',do:'clue:skin/safety'},
    {id:'skin.kai.bridge',npc:'kai',ask:'網路上有個「第 22 號病人」，吃一種吃到又長出來。看那個兩種藥的試驗，能知道他加第二種有沒有用嗎？',if:'quest:skin=active',
     say:'這個要問醫生最準啦，我只講我知道的。那個試驗收的是還沒治療過的人，一開始就分兩組。你說的那個 22 號，是另一篇研究的病人，已經吃到惡化了。兩件事不能拿一個去證明另一個，那個人惡化以後加藥會怎樣，這兩份資料答不了。誰來問我這個，我不會講出去。',do:'clue:skin/bridge'},

    // 美玲 heard it from the ward nurses.
    {id:'skin.nurse.safety',npc:'nurse',ask:'美玲姐，聽說皮膚癌的藥兩種一起吃，比較不會有副作用？',if:'quest:skin=active',
     say:'我上次去醫院支援，病房的學姊剛好在講這個。兩種一起吃的，發燒的人比較多，好像一半左右；吃一種的不到三成。可是皮膚另外長出那種鱗狀的癌，反而是兩種的那組比較少。所以「比較安全」，要講清楚是哪一樣。'
     ,do:'clue:skin/safety'},

    // 佳蓉老師 teaches math and explains the trial's numbers.
    {id:'skin.teacher.hazard',npc:'teacher',ask:'老師，「風險比」跟「中位數」，要怎麼跟老人家解釋？',if:'quest:skin=active',
     say:'這個我可以，我教數學的。中位數，就是把一組人等到出事的時間排好，剛好走到一半的那個點，它只講那一組。風險比是兩組放在一起看，追蹤的這段時間裡，出事的速度差多少。兩個都是在講「一群人」。你要拿它去算某一個人可以多撐幾個月，算不出來。',do:'clue:skin/hazard'},

    // 怡君 reads tumor family trees for fun.
    {id:'skin.yj.shared',npc:'yijun',ask:'同一個人身上三個地方，報告不一樣，就是三個不同的癌嗎？',if:'quest:skin=active',
     say:'不一定喔！你要把三份的基因資料排在一起，先找三份都有的變異，再找各自才有的。很多變異三份都有，就表示它們有同一個祖先，是同一個癌後來分家。只有一份才有的那幾個，可以拿來看分家以後各自怎麼走。',do:'clue:skin/shared'},
    {id:'skin.yj.map',npc:'yijun',ask:'MEK1 跟 KRAS 名字差那麼多，為什麼說是同一回事？',if:'quest:skin=active',
     say:'它們在同一條傳話的路上，叫 RAS–RAF–MEK–ERK。你就想成一條接力的路線，KRAS 跟 MEK1 是不同棒。三個地方出事的棒子不一樣，可是方向都一樣：那條叫 MAPK 的訊號，又被打開了。',do:'clue:skin/map'},
    {id:'skin.yj.selection',npc:'yijun',ask:'那些變異，是吃了藥以後才跑出來的嗎？',if:'quest:skin=active',
     say:'這個超容易搞錯。我們只知道「什麼時候採到它」。如果吃藥以前，帶這種變異的細胞只有一點點，之前那次採樣可能根本沒採到。所以採到的時間，不能直接當成它出現的時間。研究看到的是：吃藥這段期間長出來的分支，各自帶著不一樣的變異。',do:'clue:skin/selection'},
    {id:'skin.yj.other',npc:'yijun',ask:'其他病人，也都是走這條路嗎？',if:'quest:skin=active',
     say:'沒有全部喔。那篇研究的惡化組織裡，70% 找得到 MAPK 又被打開的機制，22% 有可能加強另一條訊號——叫 PI3K–PTEN–AKT——的改變。而且同一份檢體，兩種有可能同時都有。',do:'clue:skin/other'},

    // The conversation that closes the case: on the breakwater at dusk.
    {id:'skin.de.final',npc:'de',ask:'船長，那三張紙的事，我大概弄清楚了。',if:'quest:skin=active facts:skin>=3 !flag:skin.de.cold|trust:de>=0',
     say:'……走，去堤防那邊坐。（他從胸前口袋拿出那三張紙，攤在膝蓋上）你直接講。那個 22 號，三個地方三張報告，到底怎麼一回事？我下次回診，要不要叫醫生幫我加那一種藥？',
     opts:[
      {t:'船長，第一張寫 MEK1，那就是那個人抗藥的根本，後面兩張只是同一個東西長在別的地方。針對 MEK1 下手，三個地方應該都管得到。',verdict:'wrong',dec:0},
      {t:'船長，試驗的風險比是 0.75，意思是兩種藥一起吃，就有四分之一的機會好起來。22 號那個人加上去差不多是這個機會，你也是。',verdict:'wrong',dec:2},
      {t:'船長，三個地方變的位置不一樣，可是都走到同一條訊號路上。那個試驗比的是沒治療過的人，22 號這種吃了又長的，加藥有沒有用，這兩份資料答不了。',verdict:'right',dec:1}
     ]},
    {id:'skin.shui.final.cold',npc:'shui',ask:'阿水伯，阿德那三張紙的事，我大概弄清楚了。',if:'quest:skin=active facts:skin>=3 flag:skin.de.cold trust:de<0',
     say:'阿德說他不想再看到你。你們怎麼了我不問。可是那三張紙，他還是天天拿出來看。你跟我講，我去跟他講。我們兩個從十幾歲就一起出海，我講的他會聽。',
     opts:[
      {t:'阿水伯，第一張寫 MEK1，那就是那個人抗藥的根本，後面兩張只是同一個東西長在別的地方。針對 MEK1 下手，三個地方應該都管得到。',verdict:'wrong',dec:0},
      {t:'阿水伯，試驗的風險比是 0.75，意思是兩種藥一起吃，就有四分之一的機會好起來。22 號那個人加上去差不多是這個機會，阿德也是。',verdict:'wrong',dec:2},
      {t:'阿水伯，三個地方變的位置不一樣，可是都走到同一條訊號路上。那個試驗比的是沒治療過的人，22 號這種吃了又長的，加藥有沒有用，這兩份資料答不了。',verdict:'right',dec:1}
     ]},

    // Afterwards the village remembers what you said.
    {id:'skin.after.clear',npc:'de',ask:'船長，最近還好嗎？',if:'flag:skin.clear',after:true,
     say:'回診了，姪子開車載我去的。我把你講的問題寫在紙上，醫生一條一條回答。我自己的，就照我自己的檢查來。那三張紙，我收進抽屜了。'},
    {id:'skin.after.shaky',npc:'de',ask:'船長，最近還好嗎？',if:'flag:skin.shaky',after:true,
     say:'還可以啦。你講的我記得一半，另一半我叫姪子去查。他查一查，又印了更多紙回來。'},
    {id:'skin.after.wrong',npc:'de',ask:'船長，最近還好嗎？',if:'flag:skin.wrong',after:true,
     say:'……醫生聽完我講的，問了我好幾個我答不出來的問題。我不怪你啦。海上的事我懂，這種事，我們都不懂。'}
  ],
  items:[
    // The nephew's printouts, clipped in the dark wheelhouse of 阿德's old boat, tied up at the jetty end.
    {id:'skin.print',name:'駕駛艙裡的三張紙',model:'folder',at:'jetty.end',y:.6,if:'quest:skin=active flag:skin.printok',
     say:'阿德那艘船綁在堤防尾，隨著浪輕輕晃。駕駛艙很小，儀表板旁邊的鐵夾子夾著幾張印出來的英文。窗戶上結了一層鹽，艙裡暗暗的。',
     opts:[
      {t:'用手電筒照著看',if:'tool:flashlight !clue:skin/shared|!clue:skin/dp3|!clue:skin/selection',mins:3,go:'skin.print.lit'},
      {t:'湊到艙門口的光再看',if:'!tool:flashlight',mins:3,go:'skin.print.dim'},
      {t:'先放回去',do:''}
     ]},
    {id:'skin.print.lit',name:'駕駛艙裡的三張紙',model:'folder',noplace:true,do:'clue:skin/shared',
     say:'光一照，字就清楚了。第一頁畫著一棵樹，分成三根叉，叉的尾巴寫著 DP1、DP2、DP3。樹幹上密密麻麻標著三份都有的變異。',
     opts:[
      {t:'讀 DP1 那張',do:'clue:skin/dp1',mins:5},
      {t:'讀 DP2 那張',if:'clue:skin/dp1',do:'clue:skin/dp2',mins:5},
      {t:'讀 DP3 那張',if:'clue:skin/dp2',do:'clue:skin/dp3',mins:5},
      {t:'讀最後一頁，姪子用紅筆畫線的那段',do:'clue:skin/selection',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'skin.print.dim',name:'駕駛艙裡的三張紙',model:'folder',noplace:true,
     say:'門口的光是亮一點，可是紙被鹽霧弄得皺皺的，小字一片模糊。你只看得出來有一棵分三根叉的樹。要是有支手電筒就好了。'},
    // 阿輝's spoiled print run, found only through 阿忠's gossip.
    {id:'skin.copy',name:'印壞的英文資料',model:'clipping',at:'photo.wall',y:0,if:'quest:skin=active flag:skin.huiok',
     say:'照相館背景布旁邊的牆腳，放著一疊印壞的紙，墨水有點糊。最上面那張畫著一棵分三根叉的樹。',
     opts:[
      {t:'讀 DP1 那張',do:'clue:skin/dp1',mins:5},
      {t:'讀 DP2 那張',if:'clue:skin/dp1',do:'clue:skin/dp2',mins:5},
      {t:'讀 DP3 那張',if:'clue:skin/dp2',do:'clue:skin/dp3',mins:5},
      {t:'讀樹幹上標的那些變異',do:'clue:skin/shared',mins:5},
      {t:'讀後面討論的那段',do:'clue:skin/selection',mins:8},
      {t:'先放回去',do:''}
     ]},
    // A box of old newspapers in the reading-room cabinet.
    {id:'skin.papers',name:'舊報紙',model:'box',at:'hall.shelf',y:.02,if:'quest:skin=active tool:key.hall',
     say:'玻璃櫃最下面有一個紙箱，裝著村長留下來的舊報紙，一份一份按年份排好。2014 年那一疊裡，有一份被人摺了一角。',
     opts:[
      {t:'讀那篇兩種藥的報導',if:'!clue:skin/trial|!clue:skin/pfs',do:'clue:skin/trial',mins:8,go:'skin.papers.b'},
      {t:'讀旁邊「醫師說」的小方塊',do:'clue:skin/hazard',mins:5},
      {t:'讀報導最後一段，講副作用的',do:'clue:skin/safety',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'skin.papers.b',name:'舊報紙',model:'box',noplace:true,
     say:'報導說，這個試驗收的是還沒治療過的病人，一組兩種藥一起吃，一組吃一種再加安慰劑。',
     opts:[{t:'讀結果那一段',do:'clue:skin/pfs',mins:5},{t:'先放回去',do:''}]},
    // 怡君's laptop and her school's journal access.
    {id:'skin.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:skin=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，游標在搜尋列上一閃一閃。',
     opts:[
      {t:'搜尋 2014 年那篇黑色素瘤抗藥的研究',if:'!clue:skin/shared|!clue:skin/dp3|!clue:skin/selection|!clue:skin/map|!clue:skin/other',do:'clue:skin/shared',mins:15,go:'skin.laptop.shi'},
      {t:'搜尋 COMBI-d 試驗',if:'!clue:skin/trial|!clue:skin/pfs|!clue:skin/hazard|!clue:skin/safety',do:'clue:skin/trial',mins:15,go:'skin.laptop.combi'},
      {t:'把兩篇的收案對象放在一起看',if:'clue:skin/trial clue:skin/shared',do:'clue:skin/bridge',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'skin.laptop.shi',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'這篇有一張圖，是第 22 號病人的演化樹。三根叉的尾巴寫著 DP1、DP2、DP3。',
     opts:[
      {t:'讀 DP1',do:'clue:skin/dp1',mins:5},
      {t:'讀 DP2',if:'clue:skin/dp1',do:'clue:skin/dp2',mins:5},
      {t:'讀 DP3',if:'clue:skin/dp2',do:'clue:skin/dp3',mins:5},
      {t:'讀三個變異的共同點',if:'clue:skin/dp3',do:'clue:skin/map',mins:8},
      {t:'讀他們怎麼講「什麼時候出現」',do:'clue:skin/selection',mins:8},
      {t:'讀其他病人的統計',do:'clue:skin/other',mins:8},
      {t:'先關掉',do:''}
     ]},
    {id:'skin.laptop.combi',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'COMBI-d 的論文是 2014 年發表的。摘要下面有一張大表格。',
     opts:[
      {t:'讀主要結果',do:'clue:skin/pfs',mins:8},
      {t:'讀討論裡怎麼解釋風險比',if:'clue:skin/pfs',do:'clue:skin/hazard',mins:8},
      {t:'讀副作用的表',do:'clue:skin/safety',mins:8},
      {t:'先關掉',do:''}
     ]}
  ],
  // The professor: what the partner wants to hear about the captain, the studies to look into, and
  // the mechanism the player and the partner have to be able to state: three escape routes that differ in the gene
  // but all turn the same MAPK signal back on, with the PI3K route as a second path in other patients.
  lab:{
    open:{ask:'教授，港邊有一位老船長的事，想請您一起看看。',say:'船長？港邊的船長就那幾個……那個傍晚在海邊走路、曬得跟鹹魚一樣的？算了，你不用講是誰。……你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。他的名字我不釘在牆上，我用一個船的記號。'},
    pieces:[
      {id:'secret',ask:'船長生了病，拜託我不要講出去。我能講的，只有那三張紙。',if:'clue:skin.secret',
       say:'……好。那你也不要跟我講太多他的事，講那三張紙就好。我這面牆上，不寫他的名字。他要別人知道，他自己會講。'},
      {id:'print',ask:'船長的姪子印了三張紙，是一篇研究裡「第 22 號病人」三個地方的報告，寫的都不一樣。',if:'clue:skin.nephew',
       say:'三個地方，三張報告。不一樣，不代表是三個不同的癌。要把三份的資料排在一起，先找三份都有的變異，再找各自才有的。很多變異三份都有，就是同一個祖先後來分家；只有一份才有的那幾個，可以拿來看分家以後各自怎麼走。',do:'clue:skin/shared'},
      {id:'mek',ask:'船長說，第一張寫 MEK1，那一定是根本，針對 MEK1 下手就好。',if:'clue:skin.mek',
       say:'第一張是第一張，不是根本。MEK1、KRAS，名字差很多，可是它們在同一條傳話的路上，叫 RAS–RAF–MEK–ERK，只是不同的位置。三張紙要是變在不同的位置，卻都指向那條叫 MAPK 的訊號又被打開，那共同點就不在哪一個基因，在那條路。……這是方向，三張都看過才算數。',do:'clue:skin/map'},
      {id:'combo',ask:'船長看報紙說兩種藥一起吃比較好，想下次回診叫醫生幫他加一種。',if:'clue:skin.combo',
       say:'報紙寫的那種試驗，比的是什麼人？一開始怎麼用藥，還是吃到惡化以後才加？這兩個差很多。他要加什麼藥，是他跟他的醫生的事，我不替醫生說話。我們能做的，是先弄清楚那個試驗到底比了什麼。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們不是要替船長選藥，是要弄清楚那三張紙在講什麼，還有報紙那個試驗能講到哪裡。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。那三張紙，我們還缺哪一塊？'],
    designs:[
      {id:'tree',t:'把 22 號三個地方的檢體，基因資料排在一起，找三份都有的，跟各自才有的。',err:'skin.err.prof',
       say:'這就是那篇論文在做的事。我記得後面那兩份是同一個 KRAS 變化，長在兩個地方……我記性不好，我請以前的學生把原文的圖調出來，以原文為準。',
       result:'原文調出來了。我記錯了：後面那兩份雖然都是 KRAS，變的卻不是同一個。他們用三份的外顯子資料重建一棵樹，很多變異三份都有，支持同一個來源；少數只有一份才有的，用來看分家以後怎麼走。DP1 帶的是 MAP2K1 上的 K57N，就是 MEK1 K57N。DP2 帶 KRAS G12R，它跟 DP1 親緣比較近，逃脫的變異卻不一樣。DP3 帶 KRAS Q61H，它跟 DP2 在樹上比較早就分開了，兩根叉各自出了不同的 KRAS 變異。',
       do:'clue:skin/shared clue:skin/dp1 clue:skin/dp2 clue:skin/dp3'},
      {id:'others',t:'看看其他病人吃同一類藥、後來又長出來的檢體，是不是也都走同一條路。',if:'flag:skin.res.tree|flag:skin.res.aim|clue:skin/map',
       say:'好問題。一個病人只是一個病人。我問那篇論文的人，他們手上不只 22 號。',
       result:'回信來了。在那篇研究的惡化組織裡，70% 找得到 MAPK 訊號又被打開的機制；22% 有可能加強另一條訊號的改變，叫 PI3K–PTEN–AKT。而且同一份檢體，兩類可能同時都有。所以不是每個人都走同一條路；這兩類裡面，MAPK 那條比較常見。',
       do:'clue:skin/other'},
      {id:'trial',t:'找一大群還沒治療過的病人，抽籤分兩組，一組吃一種藥、一組兩種一起吃，看哪一組比較慢變壞。',
       say:'你講的，就是船長報紙上那個試驗。我請醫院的老同事把發表的東西寄給我。',
       result:'寄來了，叫 COMBI-d。收的是 423 個之前沒治療過、腫瘤帶 BRAF V600E 或 V600K、開刀拿不掉或已經轉移的病人。大家都吃 dabrafenib，再抽籤加 trametinib 或安慰劑。2014 年的報告：無惡化存活的中位數，兩種一起的 9.3 個月，一種的 8.8 個月；惡化或死亡的風險比 0.75，範圍 0.57 到 0.99。代價也要看：兩種一起的，發燒比較多，51% 對 28%；皮膚另外長出鱗狀細胞癌的反而比較少，2% 對 9%。「比較安全」要講是哪一項。',
       do:'clue:skin/trial clue:skin/pfs clue:skin/safety'},
      {id:'first',t:'查那些變異是哪一次採檢第一次被驗到，就知道它是吃了藥以後才出現的。',if:'flag:skin.res.tree|clue:skin/shared|clue:skin/dp1',
       say:'……用採到的日子，當作出生的日子。我先不說好不好，我去問做定序的老朋友。',
       result:'他回信說得很直接：「你們知道的，是什麼時候採到它，不是它什麼時候出現。」吃藥以前，帶這種變異的細胞如果只有一點點，之前那次採樣可能根本沒採到。那些樣本看得到的是：吃藥這段期間長出來的分支，各自帶著不一樣的變異。這個設計不能用，可是這個教訓值得。',
       do:'clue:skin/selection'},
      {id:'aim',t:'針對 DP1 那個 MEK1 變異，找專門打它的藥，三個地方一起解決。',
       say:'這是船長的想法。……好，我問問看，那三份報告到底是不是同一個變異。',
       result:'問了。第一份是 MEK1 K57N 沒錯。可是第二份是 KRAS G12R，第三份是 KRAS Q61H，三份的逃脫變異都不一樣。你拿一張紙上的變異當作三個地方共同的標記，另外兩張就落空了。三個結果的共同點，要往上一層找，不在哪一個變異上。這個設計不能用。',
       do:'clue:skin/dp1 clue:skin/dp2 clue:skin/dp3'},
      {id:'combo',t:'拿那個兩種藥試驗的風險比，算 22 號加上第二種藥以後，有多少機會好起來。',if:'flag:skin.res.trial|clue:skin.combo',
       say:'把試驗的數字，套到一個病人身上。……我去問做統計的老同學，這能不能算。',
       result:'老同學回了兩件事。第一，那個試驗比的是之前沒治療過的人，一開始怎麼用藥；22 號已經在治療中惡化了，是另一個研究的病人，兩個加起來，也不是他惡化以後加藥的療效驗證。第二，風險比講的是追蹤這段時間，兩組出事的速度相對差多少；中位數只講每一組有一半的人出事是什麼時候。兩個都不能換算成某一個人能多撐多久，更不是好起來的機會。這個設計不能用。',
       do:'clue:skin/bridge clue:skin/hazard'},
      {id:'again',t:'上網找找看，22 號後來怎麼樣了。',
       say:'網路……好吧。我請以前的助理幫我找，她比我會用。',
       result:'她找了一整個下午，找到的都是別人轉貼那張樹的圖，每一篇的說法都不一樣，沒有一篇講得出出處。22 號後來怎麼樣，我不知道。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，22 號那三個地方是怎麼逃過藥的。',
      if:'facts:skin>=4',
      say:'好，你說。三張紙，三個地方，共同點在哪裡？……想清楚再說。說錯了，船長回診就會跟醫生要錯的東西。',
      needs:'clue:skin/map clue:skin/other clue:skin/dp3|clue:skin/shared flag:skin.res.tree|flag:skin.res.others|flag:skin.res.trial',
      opts:[
        {t:'第一張寫 MEK1，那就是抗藥的根本。後面兩張只是同一個變化長在別的地方，針對 MEK1 就管得到全部。',
         no:'不對。第二張是 KRAS G12R，第三張是 KRAS Q61H，三個地方的逃脫變異都不一樣。拿一張紙上的變異當作三個地方共同的標記，另外兩張就落空了。共同點不在變異那一層。你這樣講，船長回診會跟醫生要一種專門打 MEK1 的藥。'},
        {t:'兩種藥一起吃的試驗，風險比 0.75，意思是 22 號加上第二種藥，就有四分之一的機會好起來。抗藥的事，加一種藥就解決了。',
         no:'不對。那個試驗比的是沒治療過的人一開始怎麼用藥；22 號已經在治療中惡化，是另一個研究的病人。風險比是兩組出事速度的相對關係，不能換算成哪一個人的機會。你這樣講，船長會以為加一顆藥就有四分之一的機會好起來。'},
        {t:'三個地方變的位置不一樣，有 MEK1 也有 KRAS，可是都在同一條 RAS–RAF–MEK–ERK 的路上，都指向 MAPK 訊號又被打開。其他病人裡，也有人走 PI3K 那條路，同一份檢體兩條都可能有。',right:true}
      ],
      ok:'……對。三個地方各走各的門，最後都回到同一條路上，把那個訊號又打開了。其他人還有另一條路可走。這是 22 號跟那篇研究的事，不是船長的檢查。他自己的，要回去問開藥的醫生。你用他聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？三張紙一張一張比、其他病人走哪條路，我們手上總有一塊是空的，親手查過的東西也太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：第 22 號病人三個惡化的地方，變的位置不一樣，有 MEK1 也有 KRAS，可是都在 RAS–RAF–MEK–ERK 這條路上，都支持 MAPK 訊號重新被打開。那篇研究的其他惡化組織裡，也有可能加強 PI3K–PTEN–AKT 訊號的改變，兩類可以同時出現。'
    },
    after:{
      clear:'那個船的記號，我換成綠色的了。綠色的意思是：22 號那三個地方是怎麼逃過藥的，我們說得出來。船長自己的病會怎麼走，我不知道，那要看他自己的檢查。可是那三張紙，他總算看懂了。',
      shaky:'船的那根，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。船長要是問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'船長那件事，我想了好幾個晚上。我們讓一張紙、或者一個試驗的數字，替整件事說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'阿德把三張紙摺好，塞回胸前的口袋：「所以 22 號是那個人的事，試驗是另外一群人的事。我自己的，要回去問我自己的醫生。」他看著海說：「下次回診，我叫姪子開車載我。」',
    shaky:'阿德點點頭：「你講的好像有道理。可是哪些是醫生說的，哪些是你猜的？」他把紙收起來，說再想想。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿德回診的時候，拿著第一張紙跟醫生說，要「專門打 MEK1 的藥」。醫生翻到第二張、第三張，問他那這兩張寫的 KRAS 呢？阿德答不出來。他回來以後，一個人在船上坐到天黑。',
      2:'阿德跟阿水說：「四個有一個會好，我拚了。」回診的時候，醫生聽完只問他一句：那個 0.75 是哪兩群人比出來的？阿德後來在麵店跟你擦身而過，沒有點頭。'
    }
  }
});
