// 同一張入場券: 阿坤's tumor report says only 「突變很多」, and he wants to know whether that gets
// him into a trial that takes every kind of cancer. Facts come from the mismatch-repair and PD-1
// case (PMID 28596308); villagers only ever paraphrase them.
Village.addCase({
  id:'pd1',source:'28596308',title:'同一張入場券',giver:'kun',
  // Publication years villagers mention, checked against PubMed: 26028255 (2015), 28596308 (2017).
  years:['2015','2017'],
  teaser:'麵店的阿坤拿著一張腫瘤報告，上面只寫「突變很多」。他想知道，這四個字能不能讓他參加一個什麼癌都收的試驗。',
  lead:'麵店的阿坤，聽說拿著一張報告到處問。',
  rumors:[
    {from:['shui','zhong','tu'],say:'阿坤最近下棋都不專心，下一步看一下口袋裡那張紙。我說你是要下棋還是要看報告？他說報告上寫「突變很多」，問我看不看得懂。我哪看得懂，我只看得懂棋盤。'},
    {from:['lan','zhu','keeper'],err:'pd1.err.longer',say:'聽說阿坤想去試那個新的免疫藥。我有客人說，那種藥吃了的人，比沒吃的多活好幾年，報紙都有寫。阿娥好像不太敢讓他去，我是覺得要去啦，有機會就要拚。'},
    {from:['zhiming','hui','chief'],say:'上禮拜我跟阿坤搭同一班公車進城，他手上拿一顆茶葉蛋，一路都沒吃。他說醫院有個什麼試驗，不管哪一種癌都收，他想去報名。講完又說，算了，阿娥會唸。'}
  ],
  clues:{
    'pd1.report':'阿坤的腫瘤報告是市區醫院給的，上面被螢光筆畫起來的那一句是「突變很多」。他每天拿出來看。',
    'pd1.trial':'阿坤在醫院候診的時候聽人說，有個試驗不管哪一種癌都收。他以為「突變很多」就是入場券。',
    'pd1.clip':'阿坤剪了兩篇講免疫新藥的舊報導，一篇 2015 年、一篇 2017 年，跟報告一起收在餅乾鐵盒裡。',
    'pd1.tcell':'阿坤讀報導讀到有個病人的 T 細胞用藥以後變很多，他認定「兵多就打贏」。',
    'pd1.daughter':'阿坤和阿娥的女兒在台北。她聽爸爸在電話裡講到「修復」兩個字，就說自己也要馬上去驗。',
    'pd1.noassay':'衛生所那份報告影本上，只有「突變很多」那一句，找不到修復功能那兩種檢查的結果。',
    'pd1.consent':'阿坤（或阿娥替他問過）同意你去問衛生所和醫生他報告的事。',
    'pd1.lied':'你跟美玲說阿坤同意讓你看報告，其實你根本還沒問過他。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'pd1.err.many':'pd1/eligibility','pd1.err.worse':'pd1/endpoint','pd1.err.family':'pd1/family','pd1.err.twice':'pd1/interpret','pd1.err.longer':'pd1/limits','pd1.err.tcell':'pd1/test','pd1.err.prof':'pd1/population'},
  nodes:[
    // How the case opens: 阿娥 sends you to her husband, or enough talk reaches you first.
    {id:'pd1.ae.send',npc:'ae',ask:'阿娥姐，坤伯最近還好嗎？',if:'quest:pd1=rumor rumors:pd1>=1',
     say:'……他喔，嘴巴都說沒事。常常坐早上那班公車去市區，回來就坐在最裡面那張桌子看報紙，看到湯都涼了。醫院給他一張報告，他每天拿出來看，看完又不知道收去哪裡。你去陪他下盤棋，他會跟你講。不要說是我叫你去的喔。',do:'flag:pd1.sent'},
    {id:'pd1.kun.open',npc:'kun',ask:'坤伯，聽說你最近常往市區跑？',if:'quest:pd1=rumor rumors:pd1>=2|flag:pd1.sent',err:'pd1.err.many',
     say:'……阿娥叫你來的齁？她就是愛操心。好啦，跟你講也沒關係。上個月醫院給我一張報告，上面有一句被畫起來：「突變很多」。候診的時候，隔壁的阿伯說現在有個試驗，什麼癌都收，看的就是突變多不多。我想說，我突變很多啊，那不就剛好有入場券？',
     do:'clue:pd1.report clue:pd1.trial',
     opts:[
      {t:'坤伯，這張報告能不能當入場券，我幫你去問清楚。',do:'quest:pd1=active trust:kun+1',go:'pd1.kun.open2'},
      {t:'先下一盤吧，邊下邊講。',do:'quest:pd1=active trust:kun+1',go:'pd1.kun.open3'},
      {t:'突變很多……聽起來不是什麼好事吧？',do:'quest:pd1=active trust:kun-1',go:'pd1.kun.hurt'}
     ]},
    {id:'pd1.kun.open2',npc:'kun',say:'好啊，你們讀書人比較會問。報告跟剪報都收在一個餅乾鐵盒裡，我放在漁具間靠牆那邊，跟我以前出海的雨衣放一起。放店裡，阿娥看到又要唸。你要看就自己去拿。……還有啦，我在電話裡跟台北的女兒講到醫生說的什麼「修復」，她就說她也要去驗。我是覺得她太緊張了。',do:'flag:pd1.boxok clue:pd1.daughter'},
    {id:'pd1.kun.open3',npc:'kun',say:'好，你先走。……（下了幾步）我跟你說，報紙我看了三十年，股票版從來沒看準過。這次我剪了兩篇講免疫新藥的，收在鐵盒子裡。我想說，總不會連這個也看不準吧。……換你了，你的馬要被我吃了。',do:'clue:pd1.clip'},
    {id:'pd1.kun.hurt',npc:'kun',say:'……不是好事？我自己不知道不是好事嗎？醫生講的我都聽過了。我是問你能不能去，不是問你好不好。',
     opts:[
      {t:'對不起，我講太快了。能不能去，我幫你問。',do:'trust:kun+1',go:'pd1.kun.open2'},
      {t:'我只是照字面講而已。',do:'trust:kun-1 flag:pd1.kun.cold',go:'pd1.kun.cold'}
     ]},
    {id:'pd1.kun.cold',npc:'kun',say:'那你去問醫生啦，來問我這個老人做什麼。我要去港邊吹風了。'},

    // 阿坤 reads the papers closely and draws his own conclusions.
    {id:'pd1.kun.box',npc:'kun',ask:'坤伯，你那個鐵盒子，我可以看看嗎？',if:'quest:pd1=active trust:kun>=0 !flag:pd1.boxok !flag:pd1.kun.cold',
     say:'可以啊，在漁具間靠牆那邊，雨衣下面，蓋子上寫一個「坤」字。阿雄下午在那裡補網，你跟他說一聲就好。看完放回去，不要拿回店裡。',do:'flag:pd1.boxok'},
    {id:'pd1.kun.boxno',npc:'kun',ask:'坤伯，你那個鐵盒子，我可以看看嗎？',if:'quest:pd1=active trust:kun<0 !flag:pd1.boxok',
     say:'那是我的東西，不用了。'},
    {id:'pd1.kun.twice',npc:'kun',ask:'你剪的那兩篇報導，在講什麼？',if:'quest:pd1=active !flag:pd1.kun.cold',err:'pd1.err.twice',
     say:'一篇是 2015 年的，講的主要是大腸癌的人；一篇是 2017 年的，什麼癌都有。兩次都說那個藥有效，等於人家證明了兩遍。兩遍耶，這樣還不夠喔？',do:'clue:pd1.clip',
     opts:[
      {t:'也要看是不是同一批人做的。我去查查看。',do:''},
      {t:'證明兩遍了，那應該是真的有效。',do:'flag:pd1.agreed'}
     ]},
    {id:'pd1.kun.tcell',npc:'kun',ask:'報導裡還寫了什麼？',if:'quest:pd1=active clue:pd1.clip',err:'pd1.err.tcell',
     say:'後面那篇有一段我看不太懂。說有一個病人用了藥，身體裡某一種 T 細胞一下子變很多。變多就是在打癌細胞嘛，兵多就打贏，這我懂。',do:'clue:pd1.tcell'},
    // Going behind his wife's back is tempting to encourage; it reaches her.
    {id:'pd1.kun.sneak',npc:'kun',ask:'坤伯，你很想去吧？',if:'quest:pd1=active clue:pd1.report !flag:pd1.kun.cold',
     say:'想啊。……我跟你講真的，我不怕什麼，我怕的是有機會沒去試。阿娥那個人，講了她就會擋。我在想，乾脆先偷偷去報名，報上了再跟她講。你覺得呢？',
     opts:[
      {t:'這種事要跟阿娥姐一起商量。我先把報告的事問清楚。',do:''},
      {t:'先報再說，阿娥姐那邊，我幫你擋著。',do:'trust:kun+1 flag:pd1.agreed flag:pd1.hid'}
     ]},
    {id:'pd1.kun.consent',npc:'kun',ask:'坤伯，我可以去問衛生所跟醫生你的報告嗎？',if:'quest:pd1=active trust:kun>=1 !clue:pd1.consent !flag:pd1.lied',
     say:'可以啊。美玲那邊有一份影本，她來家裡看我的時候拿去的。王醫師一個禮拜來三個早上。你問清楚，回來講給我聽，講我聽得懂的。',do:'clue:pd1.consent'},
    {id:'pd1.kun.backtrack',npc:'kun',force:true,if:'flag:pd1.agreed clue:pd1/eligibility|clue:pd1/interpret',
     say:'欸，我想了好幾天。你上次跟我講得很肯定。那你現在問到的，還是一樣嗎？我連要穿哪件襯衫去報名都想好了。',
     opts:[
      {t:'我上次講太快了，對不起。現在問得比較清楚，我重新講給你聽。',do:'trust:kun-1'},
      {t:'我也是照你給我看的報導講的啊。',do:'trust:kun-2'}
     ]},
    // Lying to the nurse comes back through a phone call.
    {id:'pd1.kun.liefound',npc:'kun',force:true,if:'flag:pd1.lied !flag:pd1.liefound',
     say:'……你過來一下。美玲剛剛打電話給我，說你跟她講，我同意讓你看我的報告。我什麼時候講過？我是不在意給你看啦，可是你不能拿我的名字去騙人。',
     opts:[
      {t:'對不起，是我說謊。我不該這樣。',do:'trust:kun-1 flag:pd1.liefound'},
      {t:'我想說你遲早會同意的。',do:'trust:kun-2 flag:pd1.liefound flag:pd1.kun.cold',go:'pd1.kun.cold'}
     ]},

    // 阿娥 repeats what she hears at the stove, half right at best.
    {id:'pd1.ae.worse',npc:'ae',ask:'阿娥姐，坤伯想參加那個試驗，妳怎麼看？',if:'quest:pd1=active',err:'pd1.err.worse',
     say:'我怎麼看？客人說那個藥一半的人有效。那另外一半呢？另外一半就是吃了沒用，越來越嚴重啊。我是怕他去當那個另外一半，白白多坐那麼多趟公車。',
     opts:[
      {t:'沒縮小的，不一定就是變嚴重。我去問清楚再跟妳講。',do:''},
      {t:'一半一半，就看運氣了。',do:'trust:ae-1',go:'pd1.ae.luck'}
     ]},
    {id:'pd1.ae.luck',npc:'ae',say:'運氣？你講得好像在擲筊。……算了，我去顧湯。'},
    {id:'pd1.ae.family',npc:'ae',ask:'你們女兒說要去驗，是怎麼回事？',if:'quest:pd1=active',err:'pd1.err.family',
     say:'她在台北聽她爸講什麼「修復出了問題」，就緊張得要命，說爸爸的基因壞了，一定會傳給她，要馬上去驗。我是想說，壞的是他身上那顆東西，跟女兒有什麼關係？可是她講得那麼肯定，我也被她嚇到了。',do:'clue:pd1.daughter'},
    {id:'pd1.ae.consent',npc:'ae',ask:'阿娥姐，我想去問衛生所坤伯的報告，妳可以幫我問他一聲嗎？',if:'quest:pd1=active !clue:pd1.consent !flag:pd1.lied',
     say:'問他喔？好啦，我去問。……（過了一會兒，阿娥回來）他說好啦，叫你問清楚一點，不要問一半就跑回來。',do:'clue:pd1.consent trust:ae+1'},
    {id:'pd1.ae.prof',npc:'ae',ask:'這件事，你們有找誰商量過嗎？',if:'quest:pd1=active !met:prof',
     say:'商量？他喔，什麼都自己悶著。……對了，竹林那間日本宿舍的朱教授，每天中午都叫我送一碗乾麵過去，不要蔥。聽說她以前就是研究這種東西的。我不好意思開口，你們讀書人去問比較好。',do:'flag:prof.known flag:hint.zhu'},
    // Encouraging him to sign up behind her back reaches her.
    {id:'pd1.ae.hid',npc:'ae',force:true,if:'flag:pd1.hid',
     say:'……我問你。阿坤說，你叫他先偷偷去報名，我這邊你會幫他擋？我們家的事，你幫他擋我？他生病，我是他老婆耶。',do:'trust:ae-2'},

    // 王醫師, on his clinic mornings: general answers freely, 阿坤 only with consent.
    {id:'pd1.doc.assay',npc:'doctor',ask:'醫師，報告上要看哪一欄，才知道是不是那種試驗要的人？',if:'quest:pd1=active',
     say:'你問的是「錯配修復」。細胞抄 DNA 會抄錯，有一套東西專門負責改。那篇研究用兩種檢查看它壞了沒：一種用 PCR 去量 DNA 裡一些短短重複的片段，長度有沒有跑掉；另一種是把切片拿去染色，看負責修復的那幾個蛋白還在不在。一個看 DNA，一個看蛋白，看的層次不一樣。',do:'clue:pd1/assay'},
    {id:'pd1.doc.elig',npc:'doctor',ask:'報告寫「突變很多」，算不算數？',if:'quest:pd1=active',
     say:'2017 年那篇研究收人的時候，要看到修復有缺陷的檢查證據。光是突變很多，或者剛好是同一個器官的癌，都不等於符合它當初收人的條件。',do:'clue:pd1/eligibility'},
    {id:'pd1.doc.endpoint',npc:'doctor',ask:'研究說的「有反應」是什麼意思？沒反應的人是不是就變壞了？',if:'quest:pd1=active',
     say:'「客觀反應」只算兩種：腫瘤完全看不到了，或者縮到夠多。沒到這個門檻的人，有的是病情穩住、沒有再長。那篇研究另外算了一個「疾病控制」，病情穩定撐過至少 12 週的也算進去。所以沒反應，不等於變壞。',do:'clue:pd1/endpoint'},
    {id:'pd1.doc.interpret',npc:'doctor',ask:'一篇 2015、一篇 2017，兩篇都說有效，這算證明了兩次嗎？',if:'quest:pd1=active',
     say:'先看是誰做的、收了哪些人。這兩篇是同一個試驗計畫先後發表的。前面那篇比修復有缺陷跟沒缺陷，支持照修復狀態分開看；後面那篇多收了很多種癌，支持在不同的癌繼續研究。可是它們不是兩群完全獨立的病人，不能算成驗證了兩次。',do:'clue:pd1/interpret'},
    {id:'pd1.doc.limits',npc:'doctor',ask:'用了那個藥，平均可以多活多久？',if:'quest:pd1=active',
     say:'這個我最常被問，答案也最不討喜。擴大收案的那一組，沒有同時拿一群不用藥的人來比。反應率告訴你用藥的這群人，有多少人腫瘤縮了；可是跟不用藥比能多活多久，光靠這個數字算不出來。',do:'clue:pd1/limits'},
    {id:'pd1.doc.closed',npc:'doctor',ask:'醫師，可以請教阿坤伯的報告嗎？',if:'quest:pd1=active !clue:pd1.consent !flag:pd1.lied',once:false,
     say:'病人的事我不能跟你講，這是規定。他本人或家屬同意再來。一般的問題你可以問。'},
    {id:'pd1.doc.heard',npc:'doctor',ask:'醫師，可以請教阿坤伯的報告嗎？',if:'quest:pd1=active flag:pd1.lied',once:false,
     say:'美玲跟我說了。病人沒同意的事，我這裡不會講。一般的問題你還是可以問。'},
    {id:'pd1.doc.report',npc:'doctor',ask:'醫師，坤伯同意了。他那份報告，你看過嗎？',if:'quest:pd1=active clue:pd1.consent !flag:pd1.lied',
     say:'美玲把衛生所那份影本拿給我看了。他不是我主治的，我只講報告上有什麼：上面只有「突變很多」那一句，修復那兩種檢查的結果，我沒看到。那個研究收人，看的是修復缺陷的檢查證據，不是突變多不多。叫他回診的時候，問醫生有沒有驗過。',do:'clue:pd1.noassay clue:pd1/eligibility'},

    // 美玲 reads reports all day; 阿坤's copy only with his say-so.
    {id:'pd1.nurse.assay',npc:'nurse',ask:'美玲姐，病理報告上，修復的檢查通常長什麼樣子？',if:'quest:pd1=active !flag:pd1.nurse.cold',
     say:'我每天幫人念報告，這個知道一點。醫院如果有驗，通常會有一欄寫「微衛星」，那是用 PCR 去量 DNA 裡短短重複的地方，長度有沒有變；或者有一欄寫那幾個修復蛋白，染不染得出來。一個看 DNA，一個看蛋白，不是同一件事。',do:'clue:pd1/assay'},
    {id:'pd1.nurse.records',npc:'nurse',ask:'美玲姐，坤伯的報告，衛生所有一份嗎？',if:'quest:pd1=active !clue:pd1.consent !flag:pd1.lied',
     say:'有啊，市區醫院轉了一份影本過來，我去家裡看他要用。不過那是病人的東西喔。阿坤伯同意讓你看了嗎？',
     opts:[
      {t:'還沒，我先去問他。',do:''},
      {t:'他同意了，他叫我來拿。',do:'flag:pd1.lied clue:pd1.lied',go:'pd1.nurse.lie'}
     ]},
    {id:'pd1.nurse.lie',npc:'nurse',say:'喔，好啊，阿坤伯人很好講話。我等一下打給他說一聲，誰看過病人的東西我都要記。你看，這裡。（她把影本攤在櫃台上）「突變很多」這句有，修復那兩種檢查……一欄都沒有。',do:'clue:pd1.noassay'},
    {id:'pd1.nurse.found',npc:'nurse',force:true,if:'flag:pd1.lied !flag:pd1.nurse.cold',
     say:'我打給阿坤伯了。他說他根本沒跟你講過。……那份影本我收起來了。以後阿坤伯的事你不要再來問我，一般的問題你去問王醫師。',do:'trust:nurse-3 flag:pd1.nurse.cold'},
    {id:'pd1.nurse.copy',npc:'nurse',ask:'美玲姐，坤伯同意了。衛生所那份影本，可以讓我看嗎？',if:'quest:pd1=active clue:pd1.consent !flag:pd1.lied',
     say:'他有打給我。你看，這裡。（她把影本攤在櫃台上）「突變很多」這句有，修復那兩種檢查，我找不到。我也是看過很多報告，才知道要找那兩欄。',do:'clue:pd1.noassay trust:nurse+1'},
    {id:'pd1.nurse.course',npc:'nurse',ask:'美玲姐，妳懂免疫治療嗎？',if:'quest:pd1=active !flag:pd1.nurse.cold',
     say:'我上個月才去市區上在職教育，剛好有一堂在講這個。老師講很快，我筆記抄得亂七八糟。講義是綠色那本，我放在候診區第一張椅子上，你坐那邊看，看完放著就好。',do:'flag:pd1.notesok'},

    // 阿凱 knows the drug and the study design, never who asked about them.
    {id:'pd1.kai.drug',npc:'kai',ask:'阿凱，pembrolizumab 這個藥你知道嗎？',if:'quest:pd1=active',
     say:'知道是知道，我這裡沒有，要醫院開。它是一種抗體，對付的是一個叫 PD-1 的東西，所以叫「抗 PD-1」。2017 年那個研究我在藥師的期刊上看過：86 個晚期的病人，12 種不同的癌，腫瘤都驗出修復有缺陷，用的就是這個藥。',do:'clue:pd1/population'},
    {id:'pd1.kai.count',npc:'kai',ask:'那個 53%，是怎麼算出來的？',if:'quest:pd1=active',
     say:'86 個人裡面，46 個達到客觀反應。這 46 個又分兩種：18 個是腫瘤完全看不到，28 個是縮了一部分。加起來才是 53%。而且它有個範圍，大概 42% 到 64%，人數不多，數字就會晃。',do:'clue:pd1/count'},
    {id:'pd1.kai.limits',npc:'kai',ask:'客人常問「吃了可以多活多久」，那個研究答得出來嗎？',if:'quest:pd1=active',
     say:'答不出來，這個我常常要跟客人解釋。那個研究裡用藥的人，旁邊沒有同時一群不用藥的人在比。所以它告訴你用藥的這群人有多少人腫瘤縮了；要說比不用藥多活多久，光看這個比例算不出來。誰來問過我這個，我是不會講出去的啦。',do:'clue:pd1/limits'},

    // 宋怡婷 answers the heredity question in general terms.
    {id:'pd1.song.family',npc:'song',ask:'宋小姐，爸爸的腫瘤報告講到修復，女兒要不要去驗？',if:'quest:pd1=active',
     say:'我不知道你說的是哪一家，我只講一般的。腫瘤報告講的是腫瘤。像那類研究，收人看的是腫瘤的修復表現；家人會不會遺傳是另一個問題，要先弄清楚那個缺陷是從哪裡來的。這個還沒弄清楚，女兒先別急著嚇自己。想談的話，可以來遺傳諮詢門診。',do:'clue:pd1/family'},

    // 怡君 works on exactly this kind of repair.
    {id:'pd1.yj.process',npc:'yijun',ask:'你說你在研究「改錯字」，那跟「修復出了問題」有關嗎？',if:'quest:pd1=active',
     say:'有關！這就是我在做的！細胞複製 DNA 的時候會抄錯，尤其是那種短短一直重複的地方，很容易多抄一段或少抄一段。正常會有人來改；改的人壞了，錯就留下來。所以檢體裡那些重複的片段，長度會跑掉，這就是看得出來的痕跡。',do:'clue:pd1/process'},
    {id:'pd1.yj.test',npc:'yijun',ask:'報紙說有個病人的 T 細胞變多了，那代表它在打癌細胞嗎？',if:'quest:pd1=active',
     say:'變多只是變多喔。要知道它認得什麼，要把腫瘤突變出來的那一小段蛋白——叫「胜肽」——跟正常版本的那一段分開，看同一批 T 細胞對哪一個有反應。只數 T 細胞有幾個，看不出它在認誰。',do:'clue:pd1/test'},

    // The conversation that closes the case: 阿坤 calls 阿娥 over from the stove.
    {id:'pd1.kun.final',npc:'kun',ask:'坤伯，你那張報告的事，我大概問清楚了。',if:'quest:pd1=active facts:pd1>=3 !flag:pd1.kun.cold|trust:kun>=0',
     say:'好，你講慢一點，我回去還要講給阿娥聽。……你直接講。我這張「突變很多」，到底能不能當入場券？報紙上那個一半一半，算不算我的？',
     opts:[
      {t:'坤伯，那個試驗算「有反應」的，就是腫瘤縮下去的人。沒縮到那個程度的，其實就是吃了還在變壞。所以真的去了，沒縮就早點停，不要拖。',verdict:'wrong',dec:2},
      {t:'坤伯，報告寫突變很多，就是那個試驗要找的人。研究裡 53% 的人有反應，你就當自己有一半的機會，這樣去拚，值得。',verdict:'wrong',dec:0},
      {t:'坤伯，突變很多不算數，要先請醫院驗修復有沒有缺陷。符合的話，那 53% 是 86 個人算出來的，有個範圍，也沒跟不用藥的人比過。',verdict:'right',dec:1}
     ]},
    {id:'pd1.ae.final.cold',npc:'ae',ask:'阿娥姐，坤伯那張報告的事，我大概問清楚了。',if:'quest:pd1=active facts:pd1>=3 flag:pd1.kun.cold trust:kun<0',
     say:'他說不想再跟你講了。你們男人的脾氣我不管，可是報告的事他還是天天在看。你跟我講，我晚上講給他聽。你講慢一點，我記性不好。',
     opts:[
      {t:'阿娥姐，那個試驗算「有反應」的，就是腫瘤縮下去的人。沒縮到那個程度的，其實就是吃了還在變壞。所以真的去了，沒縮就早點停。',verdict:'wrong',dec:2},
      {t:'阿娥姐，報告寫突變很多，就是那個試驗要找的人。研究裡 53% 的人有反應，坤伯就當自己有一半的機會，這樣去拚，值得。',verdict:'wrong',dec:0},
      {t:'阿娥姐，突變很多不算數，要先請醫院驗修復有沒有缺陷。符合的話，那 53% 是 86 個人算出來的，有個範圍，也沒跟不用藥的人比過。',verdict:'right',dec:1}
     ]},

    // Afterwards the village remembers what you said.
    {id:'pd1.after.clear',npc:'kun',ask:'坤伯，最近有進城嗎？',if:'flag:pd1.clear',after:true,
     say:'有啊，上禮拜回診，我把你講的寫在紙上，一條一條問。醫生說那兩種檢查要再送，等結果出來再講試驗的事。等就等，至少我知道在等什麼。茶葉蛋這次有吃。'},
    {id:'pd1.after.shaky',npc:'kun',ask:'坤伯，最近有進城嗎？',if:'flag:pd1.shaky',after:true,
     say:'有啦。醫生講的跟你講的，好像差不多，又好像不太一樣。我想說下次叫阿娥一起去，兩個人的耳朵比較聽得清楚。'},
    {id:'pd1.after.wrong',npc:'kun',ask:'坤伯，最近有進城嗎？',if:'flag:pd1.wrong',after:true,
     say:'……有。醫生聽完我講的，問了我好幾個我答不出來的問題。我不怪你啦，報紙我也看錯過三十年了。'}
  ],
  items:[
    // 阿坤's biscuit tin, kept in the net shed with his old rain gear so 阿娥 will not see it.
    {id:'pd1.box',name:'阿坤的餅乾鐵盒',model:'box',at:'netshed.wall',y:0,if:'quest:pd1=active flag:pd1.boxok',
     say:'漁具間靠牆掛著一件褪色的黃雨衣，下面壓著一個生鏽的餅乾鐵盒，蓋子上用奇異筆寫著「坤」。裡面是醫院的報告，還有兩張摺得整整齊齊的剪報。',
     opts:[
      {t:'看醫院的報告',if:'!flag:pd1.readrep|clue:pd1/assay !clue:pd1.noassay',do:'clue:pd1.report flag:pd1.readrep',mins:5,go:'pd1.box.report'},
      {t:'讀 2015 年那張剪報',if:'!clue:pd1/counter',do:'clue:pd1.clip clue:pd1/counter',mins:8,go:'pd1.box.early'},
      {t:'讀 2017 年那張剪報',if:'!clue:pd1/population|!clue:pd1/limits|!clue:pd1/immune',do:'clue:pd1.clip clue:pd1/population',mins:8,go:'pd1.box.late'},
      {t:'先放回去',do:''}
     ]},
    {id:'pd1.box.report',name:'阿坤的餅乾鐵盒',model:'box',noplace:true,
     say:'報告上一大堆英文縮寫，中間那一句「突變很多」被螢光筆畫了三次。你不知道該找哪一欄。',
     opts:[
      {t:'照醫師說的，找修復那兩種檢查',if:'clue:pd1/assay',do:'clue:pd1.noassay',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'pd1.box.early',name:'阿坤的餅乾鐵盒',model:'box',noplace:true,
     say:'剪報的標題寫著「免疫新藥，大腸癌病友看到曙光」。內文說，修復有缺陷的那一組，10 個人裡有 4 個有反應；修復正常的 18 個人，沒有人有反應。最後一行小字：人數很少，兩組也不是抽籤分的。'},
    {id:'pd1.box.late',name:'阿坤的餅乾鐵盒',model:'box',noplace:true,
     say:'這張比較大，是 2017 年的。阿坤在標題旁邊用原子筆寫了「一半！」兩個字。內文說，研究收了 86 個晚期病人，12 種不同的癌，腫瘤都有修復缺陷。',
     opts:[
      {t:'讀最下面那個「專家提醒」的小方塊',do:'clue:pd1/limits',mins:5},
      {t:'讀講 T 細胞的那一段',do:'clue:pd1/immune',mins:5},
      {t:'先放回去',do:''}
     ]},
    // The city hospital's patient poster on the clinic board.
    {id:'pd1.poster',name:'衛教海報',model:'poster',at:'clinic.board',y:1.0,if:'quest:pd1=active',
     say:'衛生所布告欄上貼著一張市區醫院的衛教海報，標題是〈免疫治療：你的報告要看哪一欄？〉。角落已經被人撕掉一小塊。',
     opts:[
      {t:'讀「修復出問題，看得出來嗎？」那一段',do:'clue:pd1/process',mins:5},
      {t:'讀「要看哪一欄」那一段',do:'clue:pd1/assay',mins:5},
      {t:'讀「什麼叫有反應」那一段',do:'clue:pd1/endpoint',mins:5},
      {t:'先不看',do:''}
     ]},
    // 美玲's course handout, left on a waiting-room seat with her permission.
    {id:'pd1.notes',name:'美玲的上課講義',model:'notebook',at:'clinic.wait1',y:.48,if:'quest:pd1=active flag:pd1.notesok !flag:pd1.nurse.cold',
     say:'候診區的藍色椅子上放著一本綠色封面的講義，空白的地方都是美玲的字，有些還畫了箭頭跟星號。其中一頁的標題是「T 細胞到底認得誰？」',
     opts:[
      {t:'讀那個病人的 T 細胞那一段',do:'clue:pd1/immune',mins:8},
      {t:'讀美玲打星號的那幾行',do:'clue:pd1/test',mins:8},
      {t:'先放回去',do:''}
     ]},
    // 王醫師's health-talk slides in the reading-room cabinet.
    {id:'pd1.slides',name:'健康講座的投影片',model:'album',at:'hall.shelf',y:.44,if:'quest:pd1=active tool:key.hall',
     say:'玻璃櫃最下層有一疊裝訂好的投影片，封面寫著「癌症免疫治療：新聞怎麼看？」，講者是王醫師。第一頁有人用鉛筆寫：「去年講座，沒什麼人來。」',
     opts:[
      {t:'翻到「53% 是怎麼來的」那一頁',if:'!clue:pd1/denominator|!clue:pd1/count',do:'clue:pd1/denominator',mins:8,go:'pd1.slides.count'},
      {t:'翻到「報紙寫兩次，算證明兩次嗎？」那一頁',do:'clue:pd1/interpret',mins:8},
      {t:'翻到「能多活多久？」那一頁',do:'clue:pd1/limits',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'pd1.slides.count',name:'健康講座的投影片',model:'album',noplace:true,
     say:'這一頁畫了一個大圓，旁邊寫著：分母是全部 86 個人，不是某一種癌，也不是只算縮小的人。',
     opts:[{t:'翻到下一頁，看 46 個人怎麼分',do:'clue:pd1/count',mins:5},{t:'先放回去',do:''}]},
    // 怡君's laptop and her school's journal access.
    {id:'pd1.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:pd1=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，游標在搜尋列上一閃一閃。',
     opts:[
      {t:'搜尋 2015 年那篇比較修復狀態的研究',do:'clue:pd1/counter',mins:15},
      {t:'搜尋 2017 年那篇跨癌別的研究',if:'!clue:pd1/population|!clue:pd1/immune|!clue:pd1/test',do:'clue:pd1/population',mins:15,go:'pd1.laptop.late'},
      {t:'把兩篇的作者和試驗編號放在一起看',if:'clue:pd1/counter clue:pd1/population',do:'clue:pd1/interpret',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'pd1.laptop.late',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'2017 年那篇的後半段，有一張圖畫著一個病人的 T 細胞，用藥以後某幾株一下子變多。',
     opts:[
      {t:'讀那張圖的說明',do:'clue:pd1/immune',mins:10},
      {t:'讀他們怎麼確認 T 細胞認得什麼',do:'clue:pd1/test',mins:10},
      {t:'先關掉',do:''}
     ]}
  ],
  // The professor: what the partner wants to hear about 阿坤, the studies to look into, and the
  // mechanism the player and the partner have to be able to state. The records give it in two halves: repair loss leaves
  // copying errors behind, and in one responder T cells that recognize mutant peptides expanded.
  lab:{
    open:{say:'麵店那個……阿坤？阿坤。坐最裡面那張桌子看報紙的。他怎麼了？……你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'report',ask:'坤伯的報告上，只有一句被畫起來：「突變很多」。',if:'clue:pd1.report',
       say:'突變很多。……多少算多？誰量的？怎麼量的？這四個字，比沒寫還麻煩，因為每個人讀到的都不一樣。我更想知道的是，報告上有沒有寫修復的檢查。先釘上去，打個問號。'},
      {id:'repair',ask:'坤伯在電話裡跟女兒講到醫生說的「修復」，女兒很緊張，說也要去驗。',if:'clue:pd1.daughter',
       say:'修復，應該是在講錯配修復。細胞複製 DNA 的時候，那種短短一直重複的地方，特別容易多抄或少抄幾個。負責改錯的壞了，錯就留下來，檢體裡那些片段的長度就會跑掉，這是看得見的痕跡之一。至於女兒……研究收人看的是腫瘤的修復表現；家人會不會遺傳，要先弄清楚那個缺陷是從哪裡來的。叫她先別急。',
       do:'clue:pd1/process clue:pd1/family'},
      {id:'clip',ask:'坤伯剪了兩篇報導，一篇 2015 年、一篇 2017 年，他說等於證明了兩遍。',if:'clue:pd1.clip',
       say:'兩遍？先看是誰做的、收了哪些人。兩篇報導，不一定是兩群人。是不是同一個試驗，我不憑記憶講，要查了才知道。……這個人剪報剪得很認真，我喜歡。'},
      {id:'tcell',ask:'坤伯讀到有個病人的 T 細胞變很多，他說兵多就打贏。',if:'clue:pd1.tcell',
       say:'兵多就打贏……要是這麼簡單，我們這行早就失業了。變多只是變多。要知道它認得什麼，得把突變出來的那一小段蛋白，跟正常的那一段分開，看同一批 T 細胞對哪一個有反應。只數人頭，看不出它在打誰。',do:'clue:pd1/test'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答兩件事。阿坤那張報告算不算數，還有那種藥為什麼會對某些人有用。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。阿坤要的那句話，我們還缺哪一塊？'],
    designs:[
      {id:'early',t:'找同樣是大腸癌的病人，修復有缺陷的跟修復正常的，用同一種藥，比比看誰有反應。',
       say:'這個有人做過，就是阿坤剪的那篇早的。我請以前的學生把原文寄來。',
       result:'寄來了，2015 年那篇。大腸直腸癌的病人：修復有缺陷的 10 個人裡，4 個達到免疫相關的客觀反應；修復完整的 18 個人，一個都沒有。差很多，可是你注意，人數很少，兩組也不是抽籤分的。這支持照修復狀態分開看，還不是定論。',
       do:'clue:pd1/counter'},
      {id:'wide',t:'不分哪一種癌，只要腫瘤驗出修復有缺陷，都用這個藥，看多少人縮小。',err:'pd1.err.prof',
       say:'這個也有人做過，阿坤那張「一半」就是它。我記得收了一百多個人吧，二十幾種癌……我記性不好，我去把原文調出來，數字以原文為準。',
       result:'原文調出來了，2017 年。我記錯了：不是一百多個，是 86 個晚期的病人；也不是二十幾種，是 12 種癌，腫瘤都驗出錯配修復缺陷，用的是 pembrolizumab。86 個人裡，46 個達到客觀反應：18 個腫瘤完全看不到，28 個縮了一部分，合起來 53%，範圍大約 42% 到 64%。分母是全部 86 個人，不是某一種癌，也不是只挑縮小的人來算。',
       do:'clue:pd1/population clue:pd1/count clue:pd1/denominator'},
      {id:'neo',t:'看有反應的病人，他身上變多的 T 細胞，認得的是不是腫瘤突變出來的那一小段蛋白。',if:'flag:pd1.res.wide|flag:pd1.res.tcount|clue:pd1/test',
       say:'對，這才是要問的。不是多少，是認得誰。我寫給做免疫的老朋友，她當年就在做這個。',
       result:'她回信了，寫得很長。要知道 T 細胞認得誰，要把突變的那一小段跟正常的那一段分開，看同一批 T 細胞對哪一個有反應。那篇研究在一個有反應的病人身上，看到認得腫瘤突變胜肽的那幾株 T 細胞變多了。這支持「T 細胞去認突變出來的新片段」這條路。可是她特別寫了一句：這是一個人的實驗，解釋不了每一個有反應的人。',
       do:'clue:pd1/immune clue:pd1/test'},
      {id:'tcount',t:'抽有反應的人的血，數用藥前後 T 細胞有沒有變多。變多，就證明藥在打癌細胞。',
       say:'數 T 細胞……我先不說好不好。我去問做免疫的老同學，看他怎麼說。',
       result:'他回信只寫了一句話先：「數完了，然後呢？」然後才講道理。T 細胞變多，只是變多，看不出它認得什麼。要把突變的胜肽跟對應的正常胜肽分開，看同一批 T 細胞對哪一個有反應。這個設計不能用，可是這個教訓值得。',
       do:'clue:pd1/test'},
      {id:'pick',t:'只收報告寫「突變很多」的人，或者跟坤伯同一種癌的人，看他們用藥的反應。',
       say:'用阿坤的報告來挑人……我懂你的意思。我去問當年參與收案的人，這樣挑行不行。',
       result:'問了。2017 年那篇收人，要有錯配修復缺陷的檢查證據。光看突變多，或者挑同一個器官的癌，重建不了它當初收人的條件。這樣挑出來的，不是那群人，那個 53% 也就不是在講他們。這個設計不能用。',
       do:'clue:pd1/eligibility'},
      {id:'paper',t:'去報社問寫那兩篇報導的記者，看他們還記得什麼。',
       say:'記者……好吧。我打打看，報社的總機我還記得。',
       result:'打了。寫那兩篇的記者早就換人了，總機的小姐說資料室不對外。我們缺的不是記者的記憶，是原始的研究。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，那種藥為什麼會對某些人有用。',
      if:'facts:pd1>=4',
      say:'好，你說。不是講阿坤會不會好，是講那些有反應的人身上，可能發生了什麼。……想清楚再說。說錯了，阿坤明天就去報名。',
      needs:'clue:pd1/process clue:pd1/immune clue:pd1/test flag:pd1.res.early|flag:pd1.res.wide|flag:pd1.res.neo',
      opts:[
        {t:'突變多就是原因。突變越多，藥越有效，所以報告寫突變很多的人，都有一半的機會。',
         no:'不對。那個研究收人，看的是錯配修復缺陷的檢查證據，不是突變多不多。53% 的分母，是那 86 個修復有缺陷的人，不是報告上寫突變很多的人。你這樣講，阿坤明天就去報名，醫院問他驗過修復沒有，他答不出來。'},
        {t:'修復壞了，細胞抄錯的地方就留下來，像那些短短重複的片段長度會跑掉。腫瘤突變出來的蛋白小片段，T 細胞可能認得：有一個有反應的病人，認得這種突變片段的 T 細胞變多了。這支持這條路，可是一個人解釋不了每個人。',right:true},
        {t:'藥是讓 T 細胞變多去打癌細胞。T 細胞變多就是在打；腫瘤沒縮的人，就是 T 細胞沒在打，病在變壞。',
         no:'不對，兩件事都錯。T 細胞變多只是變多，要把突變的那一段跟正常的那一段分開比，才知道它認得誰。還有，沒達到客觀反應的人，有的是病情穩住了，研究另外算了疾病控制。沒縮，不等於變壞。你這樣講，阿娥會以為沒縮就是沒救了。'}
      ],
      ok:'……對。修復壞掉留下的痕跡，跟 T 細胞認得突變出來的片段，要連在一起講；而且要講清楚，後面那一半，是在一個病人身上看到的。我們說得出方向，說不出阿坤一定會有反應。他那張報告，還是要先驗修復。你用他聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？修復壞了會留下什麼、T 細胞到底認得誰，我們手上總有一塊是空的，親手查過的東西也太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：錯配修復壞了，細胞複製時抄錯的地方會留下來，例如短重複片段的長度改變。有一個有反應的病人，認得腫瘤突變胜肽的 T 細胞株變多了，支持「T 細胞去認突變出來的新片段」這條路；但一個人的實驗，解釋不了所有人的反應。'
    },
    after:{
      clear:'阿坤家那根圖釘，我換成綠色的了。綠色在這裡的意思是：那種藥為什麼會對某些人有用，我們說得出一個有根據的方向。阿坤會不會有反應，我不知道，要等他的修復檢查。可是至少他知道要等什麼。',
      shaky:'阿坤家那根，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。阿坤要是問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'阿坤那件事，我想了好幾個晚上。我們讓一個數字、或者一群 T 細胞，替整件事說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'阿坤把報告摺好，塞進襯衫口袋：「所以先驗那兩欄，驗出來是，才輪到講那個 53%。」阿娥在旁邊哼了一聲：「早就叫你問清楚。」下一次進城，阿坤口袋裡除了茶葉蛋，還多了一張紙，上面寫著要問醫生的問題。',
    shaky:'阿坤點點頭，又搖搖頭：「你講的方向好像對，可是哪一句是醫生說的，哪一句是你猜的？」他把報告摺回口袋，說下次回診再問。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿坤隔天就打電話去醫院說要報名，說他有一半的機會。醫院的人問他，報告上有沒有修復缺陷的檢查結果，他答不出來。他回來以後坐在最裡面那張桌子，一整個下午沒翻報紙。',
      2:'阿娥把你的話記得很牢：「沒縮就是變壞。」幾個禮拜後，她在店裡跟客人說，那種藥要嘛縮、要嘛就是沒救。藥局的阿凱剛好在吃麵，放下筷子跟她講了半天，什麼叫「穩定」。'
    }
  }
});
