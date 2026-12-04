// 九個裡面的六個: 阿雄 was just told he has chronic leukemia, and a forum post says six of nine
// patients become resistant to his pill. Facts come from the BCR::ABL1 and imatinib case
// (PMID 11287972); villagers only ever paraphrase them.
Village.addCase({
  id:'cml',source:'11287972',title:'九個裡面的六個',giver:'xiong',
  // Publication years villagers mention, checked against PubMed: 11287972 (2001), 11423618 (2001), 12637609 (2003).
  years:['2001','2003'],
  teaser:'漁夫阿雄這幾天都坐在漁具間，網子一個洞也沒補。他手上那張紙寫著：「九個人裡面，有六個抗藥。」',
  lead:'漁夫阿雄，聽說整天坐在漁具間，手上捏著一張紙。',
  rumors:[
    {from:['keeper','shui','ae'],say:'阿雄這幾天都沒出海，風浪明明不大。他說網子要補，可是我看他坐在漁具間，手上一直捏著一張紙，網子一個洞都沒補。那個人平常話就少，現在更少了。'},
    {from:['hui','lan','wang'],err:'cml.err.onlymut',say:'聽說阿雄去市區醫院看報告，回來說他血裡面有一個什麼「費城」的東西。他說那種病吃藥會抗藥，抗藥就是一個基因突變，只要驗那個突變就知道了。我是聽不太懂啦，費城不是在美國嗎？'},
    {from:['tu','keeper','ae'],say:'我看到阿雄在雜貨店買了一個一週七格的藥盒，隔天又拿回去退。阿珠問他怎麼了，他說：「反正會沒效。」他那個人嘴硬，可是我看他是真的在怕。'}
  ],
  clues:{
    'cml.dx':'阿雄上個月在市區醫院被告知是慢性的白血病，剛確診。醫生開了一種叫 imatinib 的藥丸給他。',
    'cml.forum':'阿雄在病友網站看到一篇貼文，說「九個人裡面有六個抗藥」。他把那篇印出來，捏在手上好幾天。',
    'cml.complete':'醫生跟阿雄說，吃這種藥很多人會「完全反應」。阿雄以為「完全」就是好了。',
    'cml.chain':'阿忠把幾篇研究的數字接起來看，說一路往下掉，跟魚價一樣。',
    'cml.trip':'阿雄下禮拜要跟船出海好幾天。他在想，藥乾脆先不要帶了。',
    'cml.consent':'阿雄同意你去問王醫師他的事。',
    'cml.pushed':'你逼阿雄吃藥，說他不吃你就去告訴醫生。他把那些紙收起來了。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'cml.err.six':'cml/bank','cml.err.onlymut':'cml/copy','cml.err.chain':'cml/calendar','cml.err.complete':'cml/feel','cml.err.found':'cml/endpoint','cml.err.coincide':'cml/test','cml.err.prof':'cml/phase'},
  nodes:[
    // How the case opens: 阿忠 sends you to his friend, or enough talk reaches you first.
    {id:'cml.zhong.send',npc:'zhong',ask:'阿忠，阿雄最近還好嗎？',if:'quest:cml=rumor rumors:cml>=1',
     say:'你也發現了喔？那個人嘴硬心軟，你問他，他一定說沒事。上個月他去市區醫院看報告，回來就不太對勁，連冰都不來搬了。他下午都坐在漁具間，你去找他。不要一開口就問病，他會翻臉。',do:'flag:cml.sent'},
    {id:'cml.xiong.open',npc:'xiong',ask:'雄哥，網子補得怎麼樣？',if:'quest:cml=rumor rumors:cml>=2|flag:cml.sent',err:'cml.err.six',
     say:'……補什麼補，坐著發呆而已。（他把一張紙揉了又攤開）阿忠叫你來的齁。好啦，跟你講。上個月醫院說我是慢性的白血病，剛發現的，開了一種叫 imatinib 的藥丸給我。我上網問病友，有人貼了一篇，說九個人裡面有六個，吃到後來會抗藥。九個有六個耶，那我吃了，不就三個有兩個是白吃？',
     do:'clue:cml.dx clue:cml.forum',
     opts:[
      {t:'雄哥，那個「九個六個」是怎麼來的，我幫你查清楚。',do:'quest:cml=active trust:xiong+1',go:'cml.xiong.open2'},
      {t:'我先幫你補網，補完再說。',do:'quest:cml=active trust:xiong+1',go:'cml.xiong.open3'},
      {t:'你這樣想，是不是想偷懶不吃藥？',do:'quest:cml=active trust:xiong-1',go:'cml.xiong.hurt'}
     ]},
    {id:'cml.xiong.open2',npc:'xiong',say:'好，你們讀書人比較會查。病友貼的那篇我印出來了，跟醫院給的藥袋放在一起，就在漁具間靠牆那疊浮球上面。你要看就看，看完放回來。',do:'flag:cml.bagok'},
    {id:'cml.xiong.open3',npc:'xiong',say:'……你會補網喔？那個洞，從下面穿過來……對，就這樣。（補了一陣）我爸以前跟我說，船跟網子都要顧，你不顧它，它就不顧你。……我下禮拜要跟船出去好幾天。我在想，藥乾脆先不要帶了，反正會抗藥。',do:'clue:cml.trip'},
    {id:'cml.xiong.hurt',npc:'xiong',say:'偷懶？我捕魚捕了三十幾年，你說我偷懶？……我是怕吃了也沒用，你懂不懂。',
     opts:[
      {t:'對不起，我講錯話了。那個「九個六個」，我去幫你查。',do:'trust:xiong+1',go:'cml.xiong.open2'},
      {t:'我只是怕你不吃藥。',do:'trust:xiong-1 flag:cml.xiong.cold',go:'cml.xiong.cold'}
     ]},
    {id:'cml.xiong.cold',npc:'xiong',say:'藥是我在吃，不是你在吃。我要去港邊了。'},

    // 阿雄 tries to make sense of it alone.
    {id:'cml.xiong.bag',npc:'xiong',ask:'雄哥，病友貼的那篇，我可以看嗎？',if:'quest:cml=active trust:xiong>=0 !flag:cml.bagok !flag:cml.xiong.cold !flag:cml.pushed',
     say:'在漁具間靠牆那疊浮球上面，跟藥袋放在一起。看完放回來，不要給別人看。',do:'flag:cml.bagok'},
    {id:'cml.xiong.bagno',npc:'xiong',ask:'雄哥，病友貼的那篇，我可以看嗎？',if:'quest:cml=active trust:xiong<0 !flag:cml.bagok',
     say:'不用了，我自己會看。'},
    {id:'cml.xiong.complete',npc:'xiong',ask:'醫生怎麼跟你說那個藥？',if:'quest:cml=active !flag:cml.xiong.cold',err:'cml.err.complete',
     say:'醫生說，吃這種藥，很多人都會「完全反應」。完全耶，完全就是好了嘛。那我想說，好了還要一直吃？可是病友又說會抗藥……我都搞不清楚了。',do:'clue:cml.complete'},
    {id:'cml.xiong.found',npc:'xiong',ask:'雄哥，你覺得那些研究有用嗎？',if:'quest:cml=active !flag:cml.xiong.cold',err:'cml.err.found',
     say:'有效的試驗都做那麼多了，有效就有效啊。那些抗藥的人，再去查他們的什麼檢體，有什麼用？浪費錢。要嘛有效，要嘛沒效，就這樣。'},
    // Pushing him feels righteous and closes him off.
    {id:'cml.xiong.stop',npc:'xiong',ask:'雄哥，你說藥先不要帶，是認真的嗎？',if:'quest:cml=active clue:cml.trip|clue:cml.forum !flag:cml.xiong.cold',
     say:'……認真的啦。反正九個有六個會抗藥，我下禮拜跟船出去好幾天，海上又沒有醫生，帶了也是白吃。',
     opts:[
      {t:'藥怎麼吃，是你跟醫生要談的。我先把「九個六個」弄清楚，回來跟你講。',do:''},
      {t:'你不吃，我就去跟王醫師講，叫他打給你，看你敢不敢。',do:'trust:xiong-2 flag:cml.pushed clue:cml.pushed',go:'cml.xiong.pushed'},
      {t:'你說的也有道理，會抗藥的話，吃了也是白吃。',do:'flag:cml.agreed'}
     ]},
    {id:'cml.xiong.pushed',npc:'xiong',say:'……你是調查員，還是我老爸？我爸都沒這樣跟我講過話。要講你就去講，你自己去問王醫師我的事，看他跟你講什麼。（他把揉皺的紙塞進口袋）浮球上那些東西我收起來了，你不用看了。',do:'clue:cml.consent'},
    {id:'cml.xiong.consent',npc:'xiong',ask:'雄哥，我可以去問王醫師你的事嗎？',if:'quest:cml=active trust:xiong>=1 !clue:cml.consent !flag:cml.pushed',
     say:'王醫師？他又不是我的醫生……好啦，你去問，跟他說是我說可以的。不要問到全村都知道就好。',do:'clue:cml.consent'},
    {id:'cml.xiong.backtrack',npc:'xiong',force:true,if:'flag:cml.agreed clue:cml/bank|clue:cml/iris',
     say:'欸，你上次說，會抗藥的話吃了也是白吃。我這幾天藥都放在抽屜裡。你現在問到的，還是一樣嗎？',
     opts:[
      {t:'我上次講太快了，對不起。我問到的不是那樣，我重新講給你聽。',do:'trust:xiong-1'},
      {t:'是你自己先這樣講的啊，我只是附和。',do:'trust:xiong-2'}
     ]},

    {id:'cml.xiong.prof',npc:'xiong',ask:'雄哥，這件事你有跟誰商量過嗎？',if:'quest:cml=active !met:prof',
     say:'商量什麼，我又不是讀書人。……阿土伯說，竹林那間日本宿舍的朱教授，以前是研究癌症基因的。我又不認識，去了要講什麼？你要問就去問，跟朱教授講沒關係，別人就不要了。',do:'flag:prof.known flag:hint.zhu'},

    // 阿忠 reads every number like a fish price.
    {id:'cml.zhong.chain',npc:'zhong',ask:'阿忠，你覺得阿雄吃的那個藥有效嗎？',if:'quest:cml=active',err:'cml.err.chain',
     say:'我拍賣看數字看習慣了，我幫他算過喔。一開始那篇，54 個有 53 個血球都好了，差不多全部。後來那篇剩 76.2%。再後來，九個有六個抗藥。你把它接起來看，就是一路往下掉嘛，跟魚價一樣。',do:'clue:cml.chain'},
    {id:'cml.zhong.pushed',npc:'zhong',force:true,if:'flag:cml.pushed',
     say:'欸，你是不是跟阿雄講，他不吃藥你就去告訴醫生？他昨天來拍賣場，氣到連魚都不收。他那個人，你越逼他越不動。',do:'trust:zhong-1'},

    // 阿土伯 judges by his vats.
    {id:'cml.tu.coincide',npc:'tu',ask:'阿土伯，你聽說阿雄的事了嗎？',if:'quest:cml=active',err:'cml.err.coincide',
     say:'有啦，他來我這裡坐，酒缸聞一聞又不喝，他本來就不喝。他跟我講什麼突變、抗藥的。我跟你講，那個突變喔，我看就是剛好在那裡而已。我的酒酸掉的時候，缸裡什麼菌都有，你哪知道是哪一隻害的？突變跟抗藥，沒關係啦。'},

    // 王醫師, on his clinic mornings: general answers freely, 阿雄 only with consent.
    {id:'cml.doc.feel',npc:'doctor',ask:'醫師，「完全反應」是指病好了嗎？',if:'quest:cml=active',
     say:'先問清楚看的是什麼。一種是看血球的數字有沒有回到正常；另一種是去數正在分裂的細胞，還有多少帶著費城染色體，就是這個病那條不正常的染色體。早期的研究，這兩種結果是分開報告的。',do:'clue:cml/feel'},
    {id:'cml.doc.phase',npc:'doctor',ask:'早期那個試驗，同一群人，換個標準看，差多少？',if:'quest:cml=active',
     say:'那個劑量範圍裡有 54 個人。看血球，53 個達到完全反應。換成看染色體，達到完全緩解的只有 7 個。同一群人、同一個分母，標準一換，人數就差那麼多。',do:'clue:cml/phase'},
    {id:'cml.doc.iris',npc:'doctor',ask:'IRIS 那個試驗，收的是什麼樣的人？',if:'quest:cml=active',
     say:'剛確診、還在慢性期的病人，1,106 個，抽籤分成兩組，各 553 個。一組吃 imatinib，一組打干擾素，再加低劑量的 cytarabine。治療失敗或受不了的，符合條件可以換到另一組。',do:'clue:cml/iris'},
    {id:'cml.doc.endpoint',npc:'doctor',ask:'既然試驗都看到藥有效，還要查那些抗藥的檢體嗎？',if:'quest:cml=active',
     say:'要。第一個試驗是在看劑量、安不安全、有沒有作用；IRIS 是抽籤比兩種治療哪個好。兩個都沒有拿抗藥病人的檢體，去找復發是怎麼來的。你問的是「原本有效，後來怎麼沒效」，那要回頭查抗藥檢體。',do:'clue:cml/endpoint'},
    {id:'cml.doc.calendar',npc:'doctor',ask:'可以把那幾篇的數字接起來，看病情怎麼變嗎？',if:'quest:cml=active',
     say:'不行。那兩篇收的是不同的人：一篇是干擾素沒效的慢性期病人，一篇是剛確診的。之前用過什麼藥、試驗怎麼設計、看的指標，都不一樣。你不能把一群人的反應率，接成另一群人的追蹤紀錄。',do:'clue:cml/calendar'},
    {id:'cml.doc.copy',npc:'doctor',ask:'抗藥的那九個人裡，沒有突變的那三個是怎麼回事？',if:'quest:cml=active',
     say:'那三個，是 BCR::ABL1 那段基因一份一份越變越多，叫「擴增」，抗藥跟這個有關。如果只看點突變的報告，這條路就整個漏掉了。',do:'clue:cml/copy'},
    {id:'cml.doc.closed',npc:'doctor',ask:'醫師，可以請教阿雄的事嗎？',if:'quest:cml=active !clue:cml.consent',once:false,
     say:'病人的事，我不能跟你講。他本人同意再說。一般的問題你可以問。'},
    {id:'cml.doc.xiong',npc:'doctor',ask:'醫師，阿雄同意了。他說「九個有六個抗藥」，是在講他嗎？',if:'quest:cml=active clue:cml.consent',
     say:'他不是我的病人，我只講那篇研究。那九個人，是晚期、先有反應後來又復發的病例，拿來研究抗藥是怎麼來的。他們不是從 IRIS 那種剛確診的病人裡面抽出來的代表。要問剛確診的人，要看另一種數字。',do:'clue:cml/bank trust:xiong+1'},

    // 阿凱 knows the drug's old code name and how it grips its target.
    {id:'cml.kai.target',npc:'kai',ask:'阿凱，imatinib 你熟嗎？',if:'quest:cml=active',
     say:'熟啊，它以前的代號叫 STI-571。它擋的是 BCR::ABL1 那個融合蛋白上的「酪胺酸激酶」，你就想成一個一直開著、關不掉的開關。藥把開關壓下去以後，早期的研究從血球跟染色體都看到反應，所以才有理由一直追這個標的。',do:'clue:cml/target'},
    {id:'cml.kai.variant',npc:'kai',ask:'藥怎麼會被一個突變擋掉？',if:'quest:cml=active',
     say:'那篇研究的九個病人裡，有六個的抗藥，跟激酶上同一個位置的胺基酸被換掉有關。原本那個位置是一個「蘇胺酸」，它會跟藥形成一個很重要的氫鍵，你就想成藥是靠它抓住的。',do:'clue:cml/variant'},
    {id:'cml.kai.test',npc:'kai',ask:'那個胺基酸真的會影響藥效嗎？有人單獨測過嗎？',if:'quest:cml=active',
     say:'有。他們在實驗系統裡，把那個蘇胺酸換成異白胺酸，就測得到對 STI-571 的抗性。這比只在復發的人身上看到這個變異，多了一層證據。我念書的時候，老師最愛考這一題。',do:'clue:cml/test'},
    {id:'cml.kai.endpoint',npc:'kai',ask:'第一個試驗跟 IRIS，有在找抗藥的原因嗎？',if:'quest:cml=active',
     say:'沒有。第一個是在試劑量、安不安全、有沒有作用；IRIS 是抽籤比兩種治療的效果。兩個都沒有拿抗藥病人的檢體去查復發是怎麼來的，那是另一篇在做的事。誰來問過我這些，我不會講出去。',do:'clue:cml/endpoint'},

    // 美玲 knows what a blood count does and does not show.
    {id:'cml.nurse.feel',npc:'nurse',ask:'美玲姐，血液科說的「完全反應」，是看什麼？',if:'quest:cml=active',
     say:'我們衛生所抽血，看的是血球。可是血液科說的「完全」，有時候是另一種：去數正在分裂的細胞，還有多少帶著費城染色體。早期的研究，這兩種是分開報的。兩個差很多，你要先問是哪一種。',do:'clue:cml/feel'},

    // 佳蓉老師 has seen this mistake on every math test.
    {id:'cml.teacher.calendar',npc:'teacher',ask:'老師，兩篇研究的數字，可以接成一條線嗎？',if:'quest:cml=active',
     say:'我最常抓學生犯這個錯。你拿五年級的考卷跟六年級的考卷，不能接起來說「這班退步了」，因為根本不是同一班。你說的那兩篇也是：收的人不一樣，之前用過什麼藥不一樣，設計跟看的指標也不一樣。一組的反應率，不能串成另一組的追蹤紀錄。',do:'clue:cml/calendar'},

    // 怡君 works on DNA and is glad someone asked.
    {id:'cml.yj.mechanism',npc:'yijun',ask:'復發的人，檢體裡會先看什麼？',if:'quest:cml=active',
     say:'先看 BCR::ABL1 的訊號。那篇研究檢查的抗藥病例，訊號全部都重新開起來了。這是大家共同的現象；可是每一個人是怎麼走到這一步的，還要一個一個分開查。',do:'clue:cml/mechanism'},
    {id:'cml.yj.copy',npc:'yijun',ask:'抗藥，一定是突變嗎？',if:'quest:cml=active',
     say:'不一定喔！那九個人裡，另外三個，是 BCR::ABL1 那段基因一份一份越變越多，叫「擴增」。你如果只讀點突變的報告，這條路就整條漏掉。我們實驗室常常吵這個：大家都只顧著找錯字，忘了數有幾份。',do:'clue:cml/copy'},
    {id:'cml.yj.test',npc:'yijun',ask:'那個胺基酸被換掉，真的就會抗藥嗎？',if:'quest:cml=active',
     say:'有人動手換過！在實驗系統裡，把那個蘇胺酸換成異白胺酸，系統就對 STI-571 有抗性了。這叫重建實驗。比起只在病人身上「看到」這個變異，這是真的換過一次看看。',do:'clue:cml/test'},

    // The conversation that closes the case: in the net shed, with the crumpled printout.
    {id:'cml.xiong.final',npc:'xiong',ask:'雄哥，那個「九個六個」，我大概查清楚了。',if:'quest:cml=active facts:cml>=3 !flag:cml.xiong.cold|trust:xiong>=0',
     say:'……坐。（他把那張揉皺的紙攤在膝蓋上）你直接講，不要拐彎。那個九個有六個，是不是在講我？抗藥是不是驗那個突變就好？',
     opts:[
      {t:'雄哥，九個有六個是研究裡真的數字。你們剛確診的人，大概就是三個有兩個會碰到那個突變抗藥，藥吃了不一定有用，要有心理準備。',verdict:'wrong',dec:1},
      {t:'雄哥，那九個是已經復發的晚期病人。抗藥有兩條路，六個是突變、三個是基因變多，突變那條有實驗證明。那個比例，不能套在剛確診的人身上。',verdict:'right',dec:2},
      {t:'雄哥，抗藥就是那個突變。以後只要定期驗那個突變，驗不到就是沒抗藥，驗到了再換藥，其他的都不用管，你可以放心。',verdict:'wrong',dec:0}
     ]},
    {id:'cml.zhong.final.cold',npc:'zhong',ask:'阿忠，阿雄那個「九個六個」，我大概查清楚了。',if:'quest:cml=active facts:cml>=3 flag:cml.xiong.cold trust:xiong<0',
     say:'他說不想再跟你講了。你們怎麼了我不問。可是那張紙，他還是天天捏在手上。你跟我講，我去跟他講。他說不要，就是要；我講的他會聽。',
     opts:[
      {t:'阿忠，九個有六個是研究裡真的數字。阿雄這種剛確診的，大概就是三個有兩個會碰到那個突變抗藥，藥吃了不一定有用，要有心理準備。',verdict:'wrong',dec:1},
      {t:'阿忠，那九個是已經復發的晚期病人。抗藥有兩條路，六個是突變、三個是基因變多，突變那條有實驗證明。那個比例，不能套在剛確診的人身上。',verdict:'right',dec:2},
      {t:'阿忠，抗藥就是那個突變。以後只要定期驗那個突變，驗不到就是沒抗藥，驗到了再換藥，其他的都不用管，叫他放心。',verdict:'wrong',dec:0}
     ]},

    // Afterwards the village remembers what you said.
    {id:'cml.after.clear',npc:'xiong',ask:'雄哥，出海還順利嗎？',if:'flag:cml.clear',after:true,
     say:'順利啦，撈了兩箱，算不錯了。藥盒我有帶，照醫生講的吃。那張紙我丟了，要看數字，我回診再問醫生。'},
    {id:'cml.after.shaky',npc:'xiong',ask:'雄哥，出海還順利嗎？',if:'flag:cml.shaky',after:true,
     say:'還可以。你講的我記得一半，另一半我回診問醫生，醫生講的跟你差不多，又好像多了好幾句。'},
    {id:'cml.after.wrong',npc:'xiong',ask:'雄哥，出海還順利嗎？',if:'flag:cml.wrong',after:true,
     say:'……醫生聽完我講的，問了我好幾個我答不出來的問題。我不怪你啦。海上的事我懂，紙上的事，我們都不懂。'}
  ],
  items:[
    // 阿雄's medicine bag and the forum printout, on the floats piled by the net-shed wall.
    {id:'cml.bag',name:'浮球上的藥袋',model:'leaflet',at:'netshed.floats',y:1.0,if:'quest:cml=active flag:cml.bagok !flag:cml.pushed',
     say:'漁具間靠牆那疊浮球上面，放著一個醫院的藥袋，旁邊壓著一張印出來的網頁，邊角被揉得皺巴巴。網頁的標題寫著：「九個人有六個抗藥？」',
     opts:[
      {t:'讀貼文裡附的研究摘要',if:'!clue:cml/bank|!clue:cml/variant|!clue:cml/copy',do:'clue:cml/bank',mins:8,go:'cml.bag.post'},
      {t:'看藥袋裡的說明單',do:'clue:cml/iris',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'cml.bag.post',name:'浮球上的藥袋',model:'leaflet',noplace:true,
     say:'貼文的人沒寫自己的病況，只貼了一段研究摘要的翻譯。第一句說，研究的是先有反應、後來又復發的晚期病人。',
     opts:[
      {t:'讀「九個裡面六個」那一段',do:'clue:cml/variant',mins:5},
      {t:'讀下面沒人回應的那一段',do:'clue:cml/copy',mins:5},
      {t:'先放回去',do:''}
     ]},
    // A hospital leaflet left on a clinic waiting-room seat.
    {id:'cml.leaflet',name:'衛教單張',model:'leaflet',at:'clinic.wait2',y:.48,if:'quest:cml=active',
     say:'衛生所候診區的椅子上，有人留下一疊市區醫院血液科的衛教單張，標題是〈剛確診，數字要怎麼看？〉。',
     opts:[
      {t:'讀「剛確診的人可以參考哪個試驗」',if:'!clue:cml/iris|!clue:cml/trend|!clue:cml/qc',do:'clue:cml/iris',mins:5,go:'cml.leaflet.b'},
      {t:'讀「完全反應有兩種」那一欄',do:'clue:cml/feel',mins:5},
      {t:'讀「早期試驗的病人是誰」那一欄',do:'clue:cml/schedule',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'cml.leaflet.b',name:'衛教單張',model:'leaflet',noplace:true,
     say:'單張的背面印著一張小表，左邊寫 imatinib，右邊寫干擾素。',
     opts:[
      {t:'讀表格裡 18 個月的數字',do:'clue:cml/trend',mins:5},
      {t:'讀表格下面的小字',if:'clue:cml/trend',do:'clue:cml/qc',mins:5},
      {t:'先放回去',do:''}
     ]},
    // An old popular-science magazine in the reading-room cabinet.
    {id:'cml.magazine',name:'舊科普雜誌',model:'leaflet',at:'hall.shelf',y:1.64,if:'quest:cml=active tool:key.hall',
     say:'玻璃櫃上層有一疊舊的科普雜誌。2001 年那一本的封面寫著〈標靶藥為什麼會失效？〉，書背已經裂開了。',
     opts:[
      {t:'讀「復發的人身上看到什麼」那一段',do:'clue:cml/mechanism',mins:8},
      {t:'讀「九個病人，兩條路」那一段',if:'!clue:cml/variant|!clue:cml/copy',do:'clue:cml/variant',mins:8,go:'cml.magazine.b'},
      {t:'讀最後一頁的實驗',do:'clue:cml/test',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'cml.magazine.b',name:'舊科普雜誌',model:'leaflet',noplace:true,
     say:'作者畫了一個分岔的箭頭，一邊寫著六個病人，一邊寫著三個病人。',
     opts:[{t:'讀另外三個病人那一邊',do:'clue:cml/copy',mins:5},{t:'先放回去',do:''}]},
    // 怡君's laptop and her school's journal access.
    {id:'cml.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:cml=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，游標在搜尋列上一閃一閃。',
     opts:[
      {t:'搜尋 2001 年那篇早期的劑量試驗',do:'clue:cml/phase',mins:15},
      {t:'搜尋 2003 年的 IRIS 試驗',do:'clue:cml/iris',mins:15},
      {t:'搜尋 2001 年那篇抗藥的研究',if:'!clue:cml/bank|!clue:cml/copy|!clue:cml/test',do:'clue:cml/bank',mins:15,go:'cml.laptop.res'},
      {t:'把兩個試驗的收案和目的放在一起看',if:'clue:cml/phase clue:cml/iris',do:'clue:cml/endpoint clue:cml/calendar',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'cml.laptop.res',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'這篇很短，只有幾頁。表格上列著九個病人，六個打了勾，三個打了圈。',
     opts:[
      {t:'讀打勾的六個',do:'clue:cml/variant',mins:8},
      {t:'讀打圈的三個',do:'clue:cml/copy',mins:8},
      {t:'讀最後那個實驗',do:'clue:cml/test',mins:8},
      {t:'先關掉',do:''}
     ]}
  ],
  // The professor: what the partner wants to hear about 阿雄, the studies to look into, and the
  // mechanism the player and the partner have to be able to state: in the resistant cases the same BCR::ABL1 signal comes back
  // on, by a substitution shown to confer resistance or by the gene's copies building up.
  lab:{
    open:{say:'阿雄？那個漁夫……阿熊？阿雄。話很少、手很大的那個。他怎麼了？……你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'forum',ask:'雄哥在病友網站看到一篇貼文，說「九個人裡面有六個抗藥」。',if:'clue:cml.forum',
       say:'九個裡面六個。……九個人是誰？從哪裡來的？剛確診的，還是吃了一陣子又復發的？這個我不知道，貼文也沒寫吧。沒有分母的分數，最會嚇人。先釘上去，打個問號。'},
      {id:'complete',ask:'醫生跟雄哥說很多人會「完全反應」，他以為「完全」就是好了。',if:'clue:cml.complete',
       say:'完全，什麼完全？先問清楚看的是什麼：是血球的數字回到正常，還是去數正在分裂的細胞，還有多少帶著費城染色體。早期的研究，這兩種結果是分開報告的。兩個「完全」，差很多。',do:'clue:cml/feel'},
      {id:'chain',ask:'阿忠把幾篇研究的數字接起來看，說一路往下掉，跟魚價一樣。',if:'clue:cml.chain',
       say:'接起來？先問是不是同一群人。早的那篇，收的是干擾素治療沒成功的慢性期病人；IRIS 收的是剛確診的。之前用過什麼藥、試驗怎麼設計、看什麼指標，都不一樣。一群人的反應率，不能接成另一群人的追蹤紀錄。魚價至少還是同一種魚。',do:'clue:cml/schedule clue:cml/calendar'},
      {id:'trip',ask:'雄哥下禮拜要跟船出海好幾天，他在想，藥乾脆先不要帶了。',if:'clue:cml.trip',
       say:'……藥帶不帶，是他跟他的醫生要講的，我不替醫生說話，你也不要。我只知道，一個人怕的時候，數字會被讀成最壞的那一種。我們先把那個「九個六個」弄清楚，再去跟他講。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是「九個裡面六個」在講誰，還有那些人的藥為什麼後來沒效。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。阿雄手上那張紙，我們還缺哪一塊？'],
    designs:[
      {id:'early',t:'找干擾素沒效的慢性期病人，試這個藥不同的劑量，同一群人用血球跟染色體兩種標準看。',err:'cml.err.prof',
       say:'這是最早的那個試驗，我年輕的時候大家都在講。我記得換成看染色體，完全緩解的也有二十幾個吧……我記性不好，我請以前的學生把原文寄來，數字以原文為準。',
       result:'寄來了，2001 年那篇。收的是干擾素治療沒成功的慢性期病人。BCR::ABL1 那個融合蛋白的酪胺酸激酶一直開著，藥把它壓下去以後，血球和染色體都看到反應，所以才有理由追這個標的。我記錯了：在那個劑量範圍的 54 個人裡，看血球，53 個達到完全反應；換成看染色體，達到完全緩解的只有 7 個，不是二十幾個。同一個分母，標準一換，人數就差那麼多。',
       do:'clue:cml/phase clue:cml/target clue:cml/schedule'},
      {id:'iris',t:'找剛確診的慢性期病人，抽籤分兩組，一組吃這個藥、一組打干擾素，比一年半以後的結果。',if:'clue:cml.dx|flag:cml.res.early',
       say:'你講的，就是 IRIS。阿雄是剛確診的，這個比較靠近他。我請醫院的老同事把發表的東西寄來。',
       result:'寄來了，2003 年。1,106 個剛確診的慢性期病人，抽籤分兩組，各 553 個：一組吃 imatinib，一組打干擾素加低劑量的 cytarabine。治療失敗或受不了、符合條件的，可以換組。18 個月的時候，完全細胞遺傳學反應的估計值，imatinib 組 76.2%，另一組 14.5%。你記住，這是試驗的估計，不是哪一個人的預後。',
       do:'clue:cml/iris clue:cml/trend'},
      {id:'samples',t:'找先有反應、後來又復發的病人，拿他們抗藥的檢體，看那個標的出了什麼事。',
       say:'這個問得好。試驗只會告訴你有沒有效，不會告訴你後來為什麼沒效。我寫給以前隔壁實驗室的老朋友，他做過這種檢體。',
       result:'他回信了，是 2001 年另一篇。他們查的是晚期、先有反應後來復發的病例，拿來研究抗藥是怎麼來的，不是從 IRIS 兩組抽出來的代表。查到的抗藥病例，BCR::ABL1 的訊號全都重新開起來了，這是共同的現象，每個人怎麼走到這一步還要分開看。九個人裡面，六個的抗藥跟激酶上同一個胺基酸被換掉有關；原本那個位置是一個蘇胺酸，會跟藥形成一個很重要的氫鍵。',
       do:'clue:cml/bank clue:cml/mechanism clue:cml/variant'},
      {id:'swap',t:'在實驗系統裡，把那個蘇胺酸換成異白胺酸，看藥還壓不壓得住。',if:'flag:cml.res.samples|clue:cml/variant',
       say:'對，看到不等於證明。動手換一次，才知道是不是它。我問問看當年有沒有人做過。',
       result:'做過。在實驗系統裡，把那個蘇胺酸換成異白胺酸，就足以對 STI-571 產生抗性。STI-571 就是 imatinib 以前的代號。這比只在復發的人身上看到這個變異，多了一層證據：不是剛好在那裡，是換了就有抗性。',
       do:'clue:cml/test'},
      {id:'point',t:'以後只要驗那個激酶的點突變。驗不到，就表示沒有抗藥。',
       say:'只驗一種……我先不說好不好。我去問做過抗藥檢體的人，看他怎麼說。',
       result:'他回信說：「那另外三個呢？」九個裡面，另外三個的抗藥，跟 BCR::ABL1 那段基因一份一份越變越多有關，叫擴增。只讀點突變的報告，這條路就整條漏掉了。這個設計不能用，可是這個教訓值得。',
       do:'clue:cml/copy'},
      {id:'ratio',t:'用「九個裡面六個」，去算剛確診的病人以後會抗藥的機會。',if:'clue:cml.forum',
       say:'用那九個人，去講所有剛確診的人……我去問做統計的老同學，這個能不能算。',
       result:'老同學問我一句：「那九個人是怎麼來的？」那篇研究查的是晚期、先有反應後來復發的病例，是拿來研究抗藥機制的，不是從剛確診的病人裡抽出來的代表。這個分母來自已經復發的人，搬到剛確診的人身上，就換了一群人。要講剛確診的人，要回到像 IRIS 那樣收案的群體另外看。這個設計不能用。',
       do:'clue:cml/bank'},
      {id:'again',t:'去病友網站問問看，那篇貼文是誰貼的、他後來怎麼樣。',
       say:'網站……好吧。我請以前的助理幫我留言問問看。',
       result:'她留了言，等了兩天。貼文的人帳號已經刪了，底下只有幾個人在吵要不要停藥，沒有人講得出出處。我們缺的不是貼文的人，是原始的研究。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，那些人的藥為什麼後來沒效了。',
      if:'facts:cml>=4',
      say:'好，你說。那些先有反應、後來復發的人，身上到底發生了什麼？……想清楚再說。說錯了，阿雄出海就不帶藥了。',
      needs:'clue:cml/mechanism clue:cml/variant clue:cml/copy clue:cml/test flag:cml.res.early|flag:cml.res.iris|flag:cml.res.samples|flag:cml.res.swap',
      opts:[
        {t:'那個蘇胺酸被換掉就會抗藥。九個裡面六個，所以剛確診吃這個藥的人，大概三個有兩個會碰到這個突變。',
         no:'不對。那九個是晚期、先有反應後來復發的病例，拿來研究抗藥是怎麼來的，不是從剛確診的人裡抽出來的代表。這個分母不能搬到剛確診的人身上。你這樣講，阿雄出海就把藥盒留在抽屜裡了。'},
        {t:'復發的人，BCR::ABL1 的訊號又被打開了。六個跟激酶上同一個蘇胺酸被換掉有關，換成異白胺酸的實驗就做出了抗性；另外三個是那段基因越變越多。抗藥的路有兩條，而且這是晚期復發的人身上看到的。',right:true},
        {t:'抗藥就是那個激酶的點突變。以後只要定期驗那個突變，驗不到就是沒有抗藥。',
         no:'不對。九個裡面另外三個，抗藥跟 BCR::ABL1 那段基因越變越多有關，不是點突變。只讀點突變的報告，這條路整條會漏掉。你這樣講，阿雄驗不到突變就以為沒事了。'}
      ],
      ok:'……對。共同的是那個訊號又開起來了；走過去的路有兩條，一條是那個胺基酸被換掉，有人動手換過、證明換了就有抗性，一條是基因一份一份變多。而且這些都是晚期復發的人，不是在講阿雄會怎樣。他是剛確診的，要看的是另一種數字。你用他聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？兩條抗藥的路、換胺基酸的實驗，我們手上總有一塊是空的，親手查過的東西也太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：那篇研究檢查的抗藥病例，BCR::ABL1 的訊號都重新被打開了。九個人裡，六個跟激酶上同一個胺基酸被換掉有關，原本那個蘇胺酸會跟藥形成重要的氫鍵，把它換成異白胺酸的重建實驗就有抗性；另外三個跟 BCR::ABL1 基因漸漸擴增有關。這些都是晚期復發的病例，比例不能套到剛確診的人。'
    },
    after:{
      clear:'阿雄那根圖釘，我換成綠色的了。綠色的意思是：那九個人的藥為什麼後來沒效，我們說得出來；那九個人不是阿雄，我們也說得出來。他會不會抗藥，我不知道。可是他知道要看哪一種數字了。',
      shaky:'阿雄那根，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。他要是問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'阿雄那件事，我想了好幾個晚上。我們讓那九個人，替一個剛確診的漁夫說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'阿雄把那張揉皺的紙攤平，看了很久才說：「所以那九個人，是另一種人的事。我是剛確診的，要看的是另一種數字。」下禮拜出海，他把藥盒帶上了，還叫阿忠記得打電話提醒他。',
    shaky:'阿雄聽完，點了點頭，又搖搖頭：「你講的好像有道理，可是你是聽誰講的？」他說要再去問醫生。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿雄回診的時候，叫醫生每次都幫他驗那個突變，說驗不到就放心。醫生問他：那另外三個沒有突變的人，是怎麼抗藥的？阿雄答不出來，回到漁具間補了一下午的網。',
      1:'阿雄聽完，沉默了很久：「三個有兩個，那我吃什麼吃。」出海那幾天，藥盒留在抽屜裡。阿忠聽說以後跑來找你，臉很臭：「那九個人是哪裡來的，你有問清楚嗎？」'
    }
  }
});
