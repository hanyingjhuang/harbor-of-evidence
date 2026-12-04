// 影像之前的血漿訊號: 佳蓉老師 is back at school after lung surgery and wants to quit a blood
// follow-up study because her last draw came back negative. Facts come from the TRACERx ctDNA case
// (PMID 28445469); villagers only ever paraphrase them.
Village.addCase({
  id:'plasma',source:'28445469',title:'影像之前的血漿訊號',giver:'teacher',
  // Publication years villagers mention, checked against PubMed: 28445469 (2017), 37055640 (2023).
  years:['2017','2023'],
  teaser:'國小的佳蓉老師開完刀回來教書，最近一次抽血的通知寫著「這次沒驗到」。她想跟醫院說，以後不去了。',
  lead:'國小的佳蓉老師，聽說不想再進城抽血了。',
  rumors:[
    {from:['ae','zhu','lan'],say:'佳蓉老師最近又請假進城了。代課的那個年輕老師說，老師是去醫院抽血。她不是開完刀就好了嗎？還抽什麼血？我也是聽人家講的啦，你不要說是我說的。'},
    {from:['kun','hui','zhong'],err:'plasma.err.average',say:'你有沒有看到那則新聞？說現在抽血，可以比照片早 239 天找到癌症。那是一百個病人平均出來的喔，所以差不多每個人都可以早那麼多。聽說佳蓉老師也在做那種抽血。'},
    {from:['shui','de','tu'],say:'前天傍晚，我看到佳蓉老師一個人在廟裡擲筊，擲了好幾次。陳伯說，她在問媽祖「下一次還要不要去」。去哪裡？她又不講。'}
  ],
  clues:{
    'plasma.surgery':'佳蓉老師去年肺部開刀，請了一陣子假，回學校以後繼續教五年級。',
    'plasma.study':'她參加了市區醫院一個術後抽血追蹤的研究，每隔一段時間進城抽一管血，看血裡有沒有腫瘤留下的 DNA。',
    'plasma.negative':'最近一次的通知寫著「這次沒驗到」。她打算跟醫院說，以後不再去抽了。',
    'plasma.trips':'每次進城抽血，她就要請一天假，班上七個孩子要換代課老師。',
    'plasma.news':'老師的先生在群組看到一則舊新聞，標題說抽血比影像早 239 天。他認定以後一驗到，就要馬上治療。',
    'plasma.consent':'佳蓉老師同意你替她去問醫護人員她的事。',
    'plasma.promised':'你跟佳蓉老師說「沒驗到就是沒事了」。那不是你能保證的。',
    'plasma.cancelled':'佳蓉老師聽了你的話，打電話給醫院，把下一次的抽血取消了。',
    'plasma.rebooked':'佳蓉老師又打給醫院，把下一次的抽血約回來了。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'plasma.err.prof':'plasma/ct_time','plasma.err.clear':'plasma/ct_null','plasma.err.gain':'plasma/ct_patient','plasma.err.where':'plasma/ct_mean','plasma.err.all':'plasma/ct_comp','plasma.err.average':'plasma/ct_time'},
  nodes:[
    // How the case opens: the temple keeper points you there, or enough talk reaches you first.
    {id:'plasma.keeper.send',npc:'keeper',ask:'陳伯，佳蓉老師最近常來廟裡嗎？',if:'quest:plasma=rumor rumors:plasma>=1',
     say:'老師喔……這禮拜來了兩次，都一個人。筊擲很久，問什麼我沒問，那是她跟媽祖的事。村子裡的小孩，一半以上是她教的。你傍晚去榕樹下看看她，她都坐在那裡改作業。不要一開口就問病的事喔。',do:'flag:plasma.sent'},
    {id:'plasma.teacher.open',npc:'teacher',ask:'老師，聽說妳最近常進城？',if:'quest:plasma=rumor rumors:plasma>=2|flag:plasma.sent',err:'plasma.err.clear',
     say:'……你也聽說了喔。村子小，什麼都傳得快。我去年肺開刀，請了一陣子假才回來教書。回來以後，醫院找我參加一個研究，每隔一段時間進城抽一管血，說是看血裡有沒有腫瘤留下來的 DNA。上禮拜通知來了，寫說這次沒驗到。沒驗到……應該就是乾淨了吧？每次去都要請一天假，班上七個孩子就要換代課。我在想，乾脆跟醫院說，以後不去了。',
     do:'clue:plasma.surgery clue:plasma.study clue:plasma.negative clue:plasma.trips',
     opts:[
      {t:'沒驗到就是好消息啊。妳放心，我看是沒事了。',do:'quest:plasma=active trust:teacher+1 flag:plasma.promised clue:plasma.promised',go:'plasma.teacher.relief'},
      {t:'這我也不知道。我去問問看，一次沒驗到能說到哪裡，再跟妳講。',do:'quest:plasma=active',go:'plasma.teacher.open2'},
      {t:'醫院叫妳去，妳就去啊。這種事哪有在挑的。',do:'quest:plasma=active trust:teacher-1',go:'plasma.teacher.hurt'}
     ]},
    {id:'plasma.teacher.relief',npc:'teacher',say:'……真的喔？你這樣講，我心裡輕鬆多了。那我等一下就打給醫院，下一次先不去了，孩子們也不用再換老師。……謝謝你。好久沒有人跟我說「沒事」了。',do:'flag:plasma.cancelled clue:plasma.cancelled'},
    {id:'plasma.teacher.open2',npc:'teacher',say:'好啊，你們做調查的比較會問。……還有一件事。我先生在群組看到一則舊新聞，說抽血可以比照片早 239 天找到復發。他說以後只要驗到，就叫醫生馬上治療。他講得很篤定，我反而更亂了。',do:'clue:plasma.news'},
    {id:'plasma.teacher.hurt',npc:'teacher',say:'……挑？你知道進城一趟要坐多久的公車嗎？抽完血頭暈暈的，回來還要改作業、打電話給家長。你沒走過這一趟。',
     opts:[
      {t:'對不起，是我講太快了。我先去幫妳問清楚，妳再決定。',do:'trust:teacher+1',go:'plasma.teacher.open2'},
      {t:'我只是說實話。',do:'trust:teacher-1 flag:plasma.teacher.cold',go:'plasma.teacher.cold'}
     ]},
    {id:'plasma.teacher.cold',npc:'teacher',say:'那你去問醫院啊。我還有一疊作業要改。'},

    // The teacher relays her husband's reading of an old news story.
    {id:'plasma.teacher.gain',npc:'teacher',ask:'妳先生說的那則新聞，妳怎麼想？',if:'quest:plasma=active',err:'plasma.err.gain',
     say:'他說，早 239 天知道，就是多活 239 天。所以哪天要是驗到，一天都不要等，馬上治療。我先生是跑業務的，什麼都算得很快。……我是覺得，聽起來好像也對？',do:'clue:plasma.news',
     opts:[
      {t:'早知道跟多活，可能不是同一件事。我去問清楚。',do:''},
      {t:'對啊，早一天是一天。',do:'flag:plasma.agreed'}
     ]},
    {id:'plasma.teacher.card',npc:'teacher',ask:'孩子們做的那張大卡片，還在冰箱上嗎？',if:'quest:plasma=active !flag:plasma.teacher.cold',
     say:'在啊，你怎麼知道？……七個孩子，每個人寫一句。有一個寫「老師不要再生病了」，字歪歪的。我每天開冰箱都會看到。所以我才不想再請假，你懂嗎？',
     opts:[
      {t:'我懂。換作是我，也會想一直待在教室。',do:'trust:teacher+1'},
      {t:'可是身體比較重要吧。',do:''}
     ]},
    {id:'plasma.teacher.letter',npc:'teacher',ask:'那張抽血的通知，可以給我看嗎？',if:'quest:plasma=active trust:teacher>=0 !flag:plasma.teacher.cold',
     say:'在我包包裡，你等一下。……正面就一行：「本次血液檢體未檢出」。背面有一段問答，字很小，我上次看到一半就看不下去了。你要看就看。',
     opts:[
      {t:'讀背面的問答',go:'plasma.teacher.letter2'},
      {t:'先還給她',do:''}
     ]},
    {id:'plasma.teacher.letter2',npc:'teacher',
     say:'背面第一題寫著：「這次沒驗到，為什麼還要再抽？」底下說，腫瘤很小、或是放進血裡的 DNA 太少的時候，抽到的那一管就可能沒有足夠的腫瘤 DNA。所以這一管沒驗到，身體裡還是可能有殘留的病灶。老師在旁邊小聲唸：「……所以我還是要去喔。」',do:'clue:plasma/ct_null',
     opts:[
      {t:'再看最後一題',go:'plasma.teacher.letter3'},
      {t:'先還給她',do:''}
     ]},
    {id:'plasma.teacher.letter3',npc:'teacher',
     say:'最後一題：「驗到了，提早治療會不會比較好？」答案寫：要回答這一題，要找開刀後條件相同、抽血時間表也相同的人，隨機分成兩組，一組照血裡的訊號提早處理，一組用對照的方式，從同一個起點開始追，事先講好要看存活、生活品質和治療的傷害。老師把紙翻回正面：「意思是……現在還不知道？」',do:'clue:plasma/ct_trial'},
    {id:'plasma.teacher.prof',npc:'teacher',ask:'這件事，妳有跟誰商量過嗎？',if:'quest:plasma=active !met:prof',
     say:'商量……我先生只會叫我看新聞。喔，對了，後面那條路尾，住了一個羊教授，門口綁一隻羊的那間。他上個月在校門口等我下課，問我班上幾個孩子、家裡都做什麼的，問得很仔細，還寫在簿子上。聽說他以前在大學算人生病的事。我有點怕他，他講話跟我大學的教授一樣，一句廢話都沒有。',do:'flag:prof.known flag:hint.yang'},
    {id:'plasma.teacher.consent',npc:'teacher',ask:'我想去衛生所，問王醫師妳的事，可以嗎？',if:'quest:plasma=active trust:teacher>=1 !flag:plasma.teacher.cold !clue:plasma.consent',
     say:'王醫師喔？他不是我的醫生，不過學校的健康檢查都是他來做的，人很好。你問吧，跟他說是我說可以的。問完講給我聽，講我聽得懂的。',do:'clue:plasma.consent'},
    // A reassurance you could not back up comes back once the facts arrive.
    {id:'plasma.teacher.backtrack',npc:'teacher',force:true,if:'flag:plasma.promised clue:plasma/ct_null !flag:plasma.owned',
     say:'……我問你喔。昨天醫院的研究護理師打電話來，問我為什麼把抽血取消了。她說，一次沒驗到，不代表沒有。我跟她說，是村子裡的調查員說我沒事的。她在電話那頭安靜了很久。你那時候，是知道才這樣講的嗎？',
     opts:[
      {t:'不是。我那時候只是想讓妳安心，不該這樣保證。對不起。',do:'trust:teacher-1 flag:plasma.owned',go:'plasma.teacher.rebook'},
      {t:'大家都這樣講啊，不能全怪我吧。',do:'trust:teacher-2 flag:plasma.owned flag:plasma.teacher.cold',go:'plasma.teacher.wary'}
     ]},
    {id:'plasma.teacher.rebook',npc:'teacher',say:'……好啦，你肯講實話就好。我等一下再打給醫院，把那次約回來。只是下一次，你不知道的事，就說不知道。',do:'unflag:plasma.cancelled clue:plasma.rebooked'},
    {id:'plasma.teacher.wary',npc:'teacher',say:'大家都這樣講。……好，我知道了。抽血的事，我自己再想想。'},
    {id:'plasma.teacher.agreed',npc:'teacher',force:true,if:'flag:plasma.agreed clue:plasma/ct_patient',err:'plasma.err.gain',
     say:'欸，我先生又在講了。他說連調查員都同意，早 239 天就是多活 239 天。你現在問到的，還是一樣嗎？',
     opts:[
      {t:'我上次講太快了。現在問清楚了，早知道跟多活不是同一件事。',do:'trust:teacher-1'},
      {t:'我只是順著他講而已。',do:'trust:teacher-2'}
     ]},

    // 阿娥 and 阿坤 repeat what the noodle shop hears.
    {id:'plasma.ae.where',npc:'ae',ask:'阿娥姐，佳蓉老師抽血的事，妳也聽說了？',if:'quest:plasma=active',err:'plasma.err.where',
     say:'有啊，麵店什麼都聽得到。客人說現在抽血好厲害，血一驗，醫生就知道癌細胞跑到哪裡去了，連照片都不用照。那老師這次沒驗到，不就是哪裡都沒有嗎？我是替她高興啦。'},
    {id:'plasma.kun.all',npc:'kun',ask:'阿坤伯，你報紙上有看到抽血找癌症的新聞嗎？',if:'quest:plasma=active',err:'plasma.err.all',
     say:'有，我剪下來了，壓在後面那張空桌的醬油罐下面，你自己去看。上面說抽血比照片早 239 天。我跟阿娥說，以後大家都去抽，每個人都早 239 天，醫院就不用照片了嘛。她說我想太多。'},

    // 美玲 answers in general terms, and hears what the teacher was told.
    {id:'plasma.nurse.null',npc:'nurse',ask:'抽血沒驗到，是不是就表示沒事了？',if:'quest:plasma=active !flag:plasma.nurse.wary',
     say:'這個我常被問，我講一般的情況喔。腫瘤很小，或者它放到血裡的 DNA 很少，那一管就可能剛好沒抽到夠多。所以沒驗到，只能說這一管沒看到，身體裡還是可能有。醫院會約下一次，就是這個原因。',do:'clue:plasma/ct_null'},
    {id:'plasma.nurse.define',npc:'nurse',ask:'血裡怎麼會有腫瘤的 DNA？',if:'quest:plasma=active !flag:plasma.nurse.wary',
     say:'血裡本來就有一些散出來的 DNA，大部分是一般細胞的，腫瘤留下的只占其中一部分。醫院的人會先在那個病人開刀拿下來的腫瘤裡，找出他自己的變異，再回頭去血裡找一樣的位置。再細的我就不懂了。',do:'clue:plasma/ct_define'},
    {id:'plasma.nurse.talk',npc:'nurse',ask:'衛生所以前有辦過這種講座嗎？',if:'quest:plasma=active',
     say:'有，去年請醫院的人來講肺癌開刀以後的追蹤。來的人不多，阿伯們都在打瞌睡。講義村長收在活動中心的玻璃書櫃裡，要看跟他拿鑰匙。'},
    {id:'plasma.nurse.cancel',npc:'nurse',force:true,if:'flag:plasma.cancelled !flag:plasma.nurseheard',
     say:'……調查員，我問你一件事。老師昨天下課來量血壓，叫我轉告你：她把下一次的抽血取消了，因為你跟她說沒事。她要我問你，你是不是很確定。……我是覺得，那種話連醫生都不會講。',
     opts:[
      {t:'是我講錯了。我會去跟老師說清楚。',do:'trust:nurse-1 flag:plasma.nurseheard'},
      {t:'我只是想讓她安心一點，這也不行喔？',do:'trust:nurse-2 flag:plasma.nurseheard flag:plasma.nurse.wary',go:'plasma.nurse.wary'}
     ]},
    {id:'plasma.nurse.wary',npc:'nurse',say:'安心跟騙人，有時候只差一句話。……我還有血壓的資料要打，你先去忙吧。'},

    // 阿凱: what early detection does and does not buy, never who asked.
    {id:'plasma.kai.patient',npc:'kai',ask:'阿凱，早一點知道復發，是不是就能多活一點？',if:'quest:plasma=active',
     say:'這題我上課被考過。提早發現，等於把算存活時間的起點往前移。要知道提早處理有沒有讓結果變好，要拿條件差不多的病人，有照訊號提早處理的、跟沒有的，從同一個起點比最後的結果。……誰來問過我什麼，我是不會講出去的。',do:'clue:plasma/ct_patient'},

    // 王醫師, on his clinic mornings: general answers freely, the teacher only with consent.
    {id:'plasma.doc.null',npc:'doctor',ask:'醫師，術後抽血一次沒驗到，可以排除復發嗎？',if:'quest:plasma=active',
     say:'一般來說不行。腫瘤量小，或是它放到血裡的 DNA 少，抽到的那管血裡就可能沒有足夠的腫瘤分子。這一管沒驗到，跟身體裡還有殘留的病灶，是可以同時成立的。',do:'clue:plasma/ct_null'},
    {id:'plasma.doc.mean',npc:'doctor',ask:'血裡驗到了，看得出是哪裡又長出來嗎？',if:'quest:plasma=active',
     say:'看不出來。血裡的 DNA 是從身上好幾個地方混在一起來的。那篇研究拿出來講的那個病人，後來記錄是肺和髂骨復發，髂骨就是骨盆兩側那塊骨頭。可是光看之前那管陽性的血，指不出是這兩個地方。',do:'clue:plasma/ct_mean'},
    {id:'plasma.doc.patient',npc:'doctor',ask:'早 239 天發現，是不是就多活 239 天？',if:'quest:plasma=active clue:plasma.news|clue:plasma/ct_time',
     say:'這是很常見的誤會。提早發現，等於把量存活時間的起點往前移。要知道提早治療有沒有用，要拿條件相近的病人，一組照抽血的訊號提早處理，一組沒有，從同一個起點比臨床的結果。',do:'clue:plasma/ct_patient'},
    {id:'plasma.doc.trial',npc:'doctor',ask:'那要怎麼知道，驗到就提早治療值不值得？',if:'quest:plasma=active clue:plasma/ct_patient',
     say:'要做比較試驗。開刀後條件一樣、抽血的時間表也一樣，符合條件的人隨機分兩組：一組照血液的訊號提早介入，一組用對照的做法。從同一個起點開始追，而且事先講好要看什麼：存活、生活品質，還有治療本身帶來的傷害。',do:'clue:plasma/ct_trial'},
    {id:'plasma.doc.comp',npc:'doctor',ask:'是不是每個病人都能早 239 天？',if:'quest:plasma=active clue:plasma/ct_time',
     say:'不是。那篇報告的圖上同時畫了其他病人，像 CRUK0065 那位，只早了 19 天。一個一個比的時候，還要先核對他復發之前有沒有抽血，有抽，才有提早發現的機會。',do:'clue:plasma/ct_comp'},
    {id:'plasma.doc.branch',npc:'doctor',ask:'血裡只驗到主幹的變異，可以說分支都沒事嗎？',if:'quest:plasma=active clue:plasma/ct_tree',
     say:'不能。分支的 DNA 可能太少，也可能那一支根本不在當初取的腫瘤樣本裡。驗到主幹，可以支持血裡的訊號是從腫瘤來的，可是單靠它，指不出是哪一支造成復發。',do:'clue:plasma/ct_branch'},
    {id:'plasma.doc.closed',npc:'doctor',ask:'醫師，可以請教佳蓉老師的事嗎？',if:'quest:plasma=active !clue:plasma.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。她本人同意的話再來。一般的問題我可以回答。'},
    {id:'plasma.doc.her',npc:'doctor',ask:'醫師，佳蓉老師同意我來問了。她這次沒驗到，可以不再抽了嗎？',if:'quest:plasma=active clue:plasma.consent',
     say:'她不是我的病人，研究的安排要問那邊的團隊。我只講一般的原則：腫瘤量小、放到血裡的 DNA 少，那一管就可能驗不到，所以一管沒驗到，不能拿來排除還有殘留的病灶。要不要繼續，請她跟研究護理師好好談，不要只因為一次沒驗到就決定。',do:'clue:plasma/ct_null'},

    // 怡君: the PhD student who explains in plain words.
    {id:'plasma.yj.define',npc:'yijun',ask:'血裡的腫瘤 DNA，要怎麼找？',if:'quest:plasma=active',
     say:'血裡本來就有很多散出來的 DNA，大部分是一般細胞的，腫瘤的只占一部分。所以他們先在每個病人的腫瘤裡找出那個人自己的變異，再拿這張清單回去血裡找一樣的位置。像先記住小偷長什麼樣子，再去人群裡找。這比喻不太好啦。',do:'clue:plasma/ct_define'},
    {id:'plasma.yj.tree',npc:'yijun',ask:'腫瘤的「主幹」跟「分支」是什麼意思？',if:'quest:plasma=active',
     say:'喔這個好玩。研究會在同一顆腫瘤上切好幾個地方去驗。每一塊都有的變異，可以支持它在主幹上；只有幾塊有的，就像分支。不過這棵樹是用取到的那幾塊、驗得到的東西畫的，沒取到的就不在樹上。',do:'clue:plasma/ct_tree'},
    {id:'plasma.yj.test',npc:'yijun',ask:'找到一個位點就好了，為什麼要追那麼多個？',if:'quest:plasma=active clue:plasma/ct_define',
     say:'因為血裡的訊號很少啊。多追幾個腫瘤的位點，就多幾次機會看到它。如果還分得出主幹跟分支的位點，就可以分開看：血裡有沒有腫瘤的訊號，還有可能是哪幾支已經取樣到的細胞留下的。',do:'clue:plasma/ct_test'},
    {id:'plasma.yj.branch',npc:'yijun',ask:'血裡只驗到主幹，可以說分支都沒事嗎？',if:'quest:plasma=active clue:plasma/ct_tree',
     say:'不行不行。分支放到血裡的 DNA 可能太少，也可能那一支根本不在當初切下來的樣本裡，清單上就沒有它。主幹驗到了，可以說訊號是腫瘤來的，可是到底是哪一支造成復發，光靠主幹講不出來。',do:'clue:plasma/ct_branch'},
    {id:'plasma.yj.cohort',npc:'yijun',ask:'那篇研究收了多少人？',if:'quest:plasma=active',
     say:'2017 年那篇喔，從 TRACERx 最早的……一百個？對，100 個參與者開始分析。可是你要小心，不是每個數字都是 100 個人算的。開刀後能拿來前後比的，只有其中一部分。看到數字先問分母是誰，這是我老闆每天在念的。',do:'clue:plasma/ct_cohort'},
    {id:'plasma.yj.extended',npc:'yijun',ask:'後來那個研究有做大嗎？',if:'quest:plasma=active clue:plasma/ct_cohort',
     say:'有，2023 年那篇。197 個人，1,069 管血漿，每個人追的腫瘤變異，中位數是 200 個。很厲害，可是那是在看長期追蹤做不做得到。提早治療有沒有幫助，它的設計回答不了。',do:'clue:plasma/ct_extended'},
    {id:'plasma.yj.patient',npc:'yijun',ask:'早 239 天發現，是不是就是多活 239 天？',if:'quest:plasma=active clue:plasma.news|clue:plasma/ct_time',
     say:'哈，這是經典考題。提早發現，等於把算存活時間的起點往前挪。要知道提早處理有沒有讓結果變好，要拿條件相近的人，有照訊號處理的跟沒有的，從同一個起點比。',do:'clue:plasma/ct_patient'},
    {id:'plasma.yj.trial',npc:'yijun',ask:'如果要知道提早治療值不值得，研究要怎麼做？',if:'quest:plasma=active clue:plasma/ct_patient|clue:plasma/ct_extended',
     say:'我會這樣設計：開刀後條件一樣、抽血時間表也一樣的人，隨機分兩組，一組血裡一有訊號就提早處理，一組照對照的方式。從同一個起點開始追，而且一開始就寫好要看什麼：存活、生活品質，還有治療本身的傷害。不能做完才挑好看的。',do:'clue:plasma/ct_trial'},

    // The conversation that closes the case: the teacher, with her husband beside her.
    {id:'plasma.teacher.final',npc:'teacher',ask:'老師，抽血的事，我大概問清楚了。',if:'quest:plasma=active facts:plasma>=3 !flag:plasma.teacher.cold|trust:teacher>=0',
     say:'好，你坐。我先生也在，他下午請假回來，說要親耳聽。……你直接講。這次沒驗到，我下一次還要不要去？以後要是驗到了，是不是馬上治療，就能多活那 239 天？',
     opts:[
      {t:'早 239 天知道，就多 239 天可以治療，等於多活那麼久。以後一驗到，就請醫生馬上治療。',verdict:'wrong',dec:0},
      {t:'這次沒驗到，就表示身體裡沒有了。研究的抽血可以停了，老師不用再請假進城。',verdict:'wrong',dec:2},
      {t:'驗到了，是比照片早的警訊；這次沒驗到，不代表沒有，下次還是去。提早治療有沒有用，要比較試驗才知道。',verdict:'right',dec:1}
     ]},
    {id:'plasma.keeper.final.cold',npc:'keeper',ask:'陳伯，佳蓉老師的事，我大概問清楚了。',if:'quest:plasma=active facts:plasma>=3 flag:plasma.teacher.cold trust:teacher<0',
     say:'老師跟我說，她不想再跟你談了。你們怎麼了我不問。可是她先生今天載她來拜拜，老師在裡面擲筊，她先生在廟埕等。他說想聽你講。……（老師的先生走過來，手插在口袋裡）「你就是那個調查員？你直接講，我老婆下一次還要不要去？」',
     opts:[
      {t:'早 239 天知道，就多 239 天可以治療，等於多活那麼久。以後一驗到，就請醫生馬上治療。',verdict:'wrong',dec:0},
      {t:'這次沒驗到，就表示身體裡沒有了。研究的抽血可以停了，老師不用再請假進城。',verdict:'wrong',dec:2},
      {t:'驗到了，是比照片早的警訊；這次沒驗到，不代表沒有，下次還是去。提早治療有沒有用，要比較試驗才知道。',verdict:'right',dec:1}
     ]},

    // Afterwards the village remembers what you said.
    {id:'plasma.after.clear',npc:'teacher',ask:'老師，最近好嗎？',if:'flag:plasma.clear',after:true,
     say:'上禮拜又進城抽了一管。我跟孩子們說老師去「考試」，他們在黑板上寫老師加油。結果還沒出來，可是我現在比較知道，出來了要怎麼看。'},
    {id:'plasma.after.shaky',npc:'teacher',ask:'老師，最近好嗎？',if:'flag:plasma.shaky',after:true,
     say:'我還是有去抽啦。可是我先生每次看到新聞就要跟我吵一次，我也說不清楚你那時候講的根據是什麼。'},
    {id:'plasma.after.wrong',npc:'teacher',ask:'老師，最近好嗎？',if:'flag:plasma.wrong',after:true,
     say:'……美玲來家訪的時候，拿著我的通知單看了很久。她說，你之前講的，跟醫院講的不一樣。我現在不知道要聽誰的。'}
  ],
  items:[
    // 阿坤's clipping of an old news story, kept under the soy sauce bottle on the back table.
    {id:'plasma.clip',name:'健康版剪報',model:'clipping',at:'noodle.t6',y:.78,if:'quest:plasma=active',
     say:'阿坤剪下來的健康版，用醬油罐壓著，邊角沾了一點油。標題很大：「抽血比影像早 239 天」。是好幾年前的報導，最近又在群組裡被轉來轉去。',
     opts:[
      {t:'讀報導的內容',if:'!clue:plasma/ct_time',go:'plasma.clip.b',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'plasma.clip.b',name:'健康版剪報',model:'clipping',noplace:true,do:'clue:plasma/ct_id',
     say:'報導裡的病人代號是 CRUK0080，得的是肺癌的一種，叫鱗狀細胞癌。研究從開刀那天開始算時間，記下他後來抽了好幾次血、做過輔助的化療，最後臨床上確認復發。最後一段有一行小字。',
     opts:[
      {t:'讀那行小字',go:'plasma.clip.c',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'plasma.clip.c',name:'健康版剪報',model:'clipping',noplace:true,do:'clue:plasma/ct_time',
     say:'小字寫著：這位病人開刀後，血裡驗到腫瘤 DNA 的時間，比臨床確認復發早了 239 天。這段時間是 CRUK0080 這一個人的，長短也跟什麼時候抽血、什麼時候照影像有關。標題沒有寫這一句。'},
    // A handout from last year's clinic health talk, locked in the reading-room cabinet.
    {id:'plasma.binder',name:'肺癌講座講義',model:'chart',at:'hall.shelf',y:.42,if:'quest:plasma=active tool:key.hall',
     say:'玻璃櫃最下層有一個透明文件夾，封面印著「肺癌開刀以後：抽血追蹤在做什麼」，是去年衛生所健康講座的講義。裡面夾著幾張英文論文的圖，旁邊有人用中文寫了註解。',
     opts:[
      {t:'看時間軸那一頁',if:'!clue:plasma/ct_comp|!clue:plasma/ct_mean',go:'plasma.binder.time',mins:8},
      {t:'看那張像樹一樣的圖',if:'!clue:plasma/ct_branch',go:'plasma.binder.tree',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'plasma.binder.time',name:'肺癌講座講義',model:'chart',noplace:true,do:'clue:plasma/ct_id clue:plasma/ct_time',
     say:'這一頁是 CRUK0080 的時間軸，一位肺鱗狀細胞癌的病人，從開刀那天開始算，畫著一次一次的抽血、輔助化療，還有後來的復發。註解寫：血裡驗到比臨床確認復發早 239 天，這是他這一個人的間隔，也受抽血和照影像的時間影響。',
     opts:[
      {t:'看下面其他病人的時間軸',if:'!clue:plasma/ct_comp',go:'plasma.binder.comp',mins:8},
      {t:'讀旁邊手寫的註解',if:'!clue:plasma/ct_mean',go:'plasma.binder.mean',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'plasma.binder.comp',name:'肺癌講座講義',model:'chart',noplace:true,do:'clue:plasma/ct_comp',
     say:'下面還畫了好幾位病人。CRUK0065 那一列，只早了 19 天。講者在旁邊寫：一個一個比的時候，先看他復發之前有沒有抽到血，有抽，才有提早發現的機會。'},
    {id:'plasma.binder.mean',name:'肺癌講座講義',model:'chart',noplace:true,do:'clue:plasma/ct_mean',
     say:'手寫的註解：「血漿把很多地方來的 DNA 混在一起。這位後來記錄是肺和髂骨復發，可是之前那管陽性的血，自己指不出是這兩個位置。」有人在「指不出」底下畫了兩條線。'},
    {id:'plasma.binder.tree',name:'肺癌講座講義',model:'chart',noplace:true,do:'clue:plasma/ct_tree',
     say:'這張圖把一顆腫瘤切好幾塊來驗。每一塊都有的變異畫在主幹上，只有幾塊有的畫成分支。圖下面寫：這棵樹受取樣的範圍和驗得到的程度限制。',
     opts:[
      {t:'讀樹旁邊的問答',go:'plasma.binder.branch',mins:5},
      {t:'先放回去',do:''}
     ]},
    {id:'plasma.binder.branch',name:'肺癌講座講義',model:'chart',noplace:true,do:'clue:plasma/ct_branch',
     say:'問：「血裡只驗到主幹，能排除所有分支嗎？」答：不能。分支的 DNA 可能太少，也可能沒被原來的腫瘤樣本涵蓋。主幹的訊號可以支持是腫瘤來的，可是單靠它，指不出是哪一個分支造成復發。'},
    // 怡君's laptop and her school's journal access.
    {id:'plasma.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:plasma=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，搜尋 TRACERx 和血漿。跳出來兩篇。',
     opts:[
      {t:'打開比較早的那一篇',if:'!clue:plasma/ct_comp|!clue:plasma/ct_cohort',go:'plasma.laptop.a',mins:15},
      {t:'打開比較新的那一篇',if:'!clue:plasma/ct_extended',go:'plasma.laptop.b',mins:15},
      {t:'先關掉',do:''}
     ]},
    {id:'plasma.laptop.a',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:plasma/ct_cohort',
     say:'2017 年這篇，從 TRACERx 最早的 100 位參與者開始分析。你往下拉，表格的分母一直在變：能拿來做開刀後前後比較的，只是其中一部分。',
     opts:[
      {t:'找開刀後的時間軸圖',if:'!clue:plasma/ct_comp',go:'plasma.laptop.time',mins:10},
      {t:'讀為什麼有些人開刀前就驗得到',if:'!clue:plasma/ct_class',go:'plasma.laptop.class',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'plasma.laptop.time',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:plasma/ct_time clue:plasma/ct_comp',
     say:'圖上一列一列是不同的病人。CRUK0080 那一列，血裡驗到比臨床確認復發早了 239 天；CRUK0065 那一列只早了 19 天。圖說提醒，這段間隔也受抽血和照影像的時間影響，逐個比的時候，要先核對復發前有沒有抽到血。'},
    {id:'plasma.laptop.class',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:plasma/ct_class',
     say:'研究比了腫瘤的體積和組織型態這些因素。不同的腫瘤，放到血裡的 DNA 量不一樣，所以兩個人血裡的變異頻率一樣，不能直接說兩顆腫瘤一樣大。'},
    {id:'plasma.laptop.b',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:plasma/ct_extended',
     say:'2023 年的後續研究，收了 197 人、1,069 管血漿，每個人追蹤的腫瘤變異，中位數是 200 個。你注意到，這是同一個研究計畫做大，它的設計還是不能直接回答提早治療的效果。'}
  ],
  // The professor: what the professor wants to hear about the teacher, the studies she can look into, and how far the
  // evidence goes. The records name no mechanism, so the last step bounds what one blood draw, one
  // patient's lead time and a trunk-only signal can say, and leaves the value of early treatment open.
  lab:{
    open:{say:'佳蓉……國小那個，教五年級的……佳玲？佳蓉。肺開過刀，現在在做抽血追蹤。你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'study',ask:'老師參加了一個研究，每隔一段時間進城抽一管血，看血裡有沒有腫瘤留下的 DNA。',if:'clue:plasma.study',
       say:'這個做法我熟。血裡本來就漂著很多散出來的 DNA，大部分是一般細胞的，腫瘤留下的只占一小部分。所以他們先在她開刀拿下來的腫瘤裡，找出她自己的變異，再拿那張清單回去血裡找一樣的位置。不是隨便撈，是照著名單找人。',do:'clue:plasma/ct_define'},
      {id:'negative',ask:'老師最近一次的通知寫著「這次沒驗到」，她打算以後不去了。',if:'clue:plasma.negative',
       say:'沒驗到。……一管血沒驗到，跟一個人沒事，是兩句不一樣的話。中間差多少，我不憑印象講，講錯了比不講還糟。先釘上去，打個問號。'},
      {id:'news',ask:'老師的先生看到新聞，說抽血比影像早 239 天，他說以後一驗到就要馬上治療。',if:'clue:plasma.news',
       say:'239 天。誰的 239 天？一個人的，還是很多人平均的？早知道跟多活，又是不是同一件事？……你看，一個數字沒有主人，就有人要拿它替別人做決定了。茶要不要？我再泡一壺。'},
      {id:'trips',ask:'老師每次進城抽血都要請一天假，班上七個孩子要換代課。',if:'clue:plasma.trips',
       say:'七個孩子。……她不想請假，我懂。我以前也是這樣，系上的事永遠比自己的身體急。後來才知道，那不叫負責。可是這種話，輪不到我去跟她講。'},
      {id:'promised',ask:'我……跟老師說過，沒驗到就是沒事了。',if:'clue:plasma.promised',
       say:'你跟她說沒事？……你怎麼知道？我們兩個加起來都還不知道。不知道的事，就說不知道，這句話比什麼安慰都值錢。去跟她講實話。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是「老師那管血能說到哪裡」，不是「這種抽血好不好」。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。老師跟她先生要的那句話，我們還缺哪一塊？'],
    designs:[
      {id:'serial',t:'找開過刀的病人，每隔一段時間抽一管血，拿他自己腫瘤的變異回去血裡找，再跟後來照到復發的時間對起來。',err:'plasma.err.prof',
       say:'這就是她參加的那種研究，最早的報告我有印象。我記得裡面有一個病人，血裡驗到比照片早了……快一年吧，三百多天？我記性不好，我請以前一起開會的老朋友把原文寄來，數字以原文為準。',
       result:'原文寄來了，2017 年那篇。我記錯了，不是快一年，是 239 天。那位病人代號 CRUK0080，肺癌裡的鱗狀細胞癌。他們從開刀那天開始算，記下他後來抽了好幾次血、做過輔助化療，最後臨床上確認復發；血裡驗到腫瘤 DNA，比臨床確認復發早了 239 天。可是你記住，這 239 天是他一個人的，長短也跟什麼時候抽血、什麼時候照影像有關。還有一件事：報告上那個「變異的比例」，是同一個位置上帶著變異的分子占多少，一般細胞的 DNA、不同克隆放出來的多寡、還有份數，都會讓它變動。',
       do:'clue:plasma/ct_id clue:plasma/ct_time clue:plasma/ct_fraction'},
      {id:'others',t:'把同一張圖上其他病人也一個一個對，看是不是每個人都早那麼多。',if:'flag:plasma.res.serial|clue:plasma/ct_time',
       say:'好問題。一個人的數字，要放回一群人裡面看。我請同事把那張圖整張寄給我，不要只寄那一列。',
       result:'整張圖寄來了。上面不只 CRUK0080，還畫了好幾位病人。CRUK0065 那一列，只早了 19 天。我同事特別提醒：一個一個比的時候，要先核對這個人復發之前有沒有抽到血，有抽，才有提早發現的機會。所以 239 天不是「每個人都會早這麼多」，是那一個人、那一個抽血時間表的結果。',
       do:'clue:plasma/ct_comp'},
      {id:'regions',t:'同一顆腫瘤切好幾塊來驗，分出主幹跟分支，再看血裡追得到哪幾支。',if:'flag:plasma.res.serial|clue:plasma/ct_define|clue:plasma/ct_tree',
       say:'這是那個研究最漂亮的地方，我年輕的時候做夢都想做。我問問看，他們怎麼解讀血裡的樹。',
       result:'回信來了。同一顆腫瘤切好幾塊，每一塊都有的變異，可以支持它在主幹上；只有幾塊有的，就像分支。可是這棵樹是用取到的那幾塊、驗得到的東西畫的，沒取到的不在樹上。追很多個位置，是因為血裡的訊號太少，多追幾個，就多幾次機會看見它；分得出主幹跟分支，還能分開看有沒有腫瘤的訊號、可能是哪幾支取樣到的細胞留下的。最重要的一句：血裡只驗到主幹，不能說分支都沒事。分支的 DNA 可能太少，也可能那一支根本不在當初的樣本裡。主幹可以說訊號是腫瘤來的，單靠它，指不出是哪一支造成復發。',
       do:'clue:plasma/ct_tree clue:plasma/ct_test clue:plasma/ct_branch'},
      {id:'bigger',t:'看後來有沒有人把這種追蹤做得更大、追得更久。',if:'flag:plasma.res.serial|clue:plasma/ct_cohort|clue:plasma/ct_time',
       say:'有，我記得後來又做了一篇大的。我去要來看看，他們到底做大了什麼。',
       result:'寄來了。先說第一篇：2017 年那篇，是從 TRACERx 最早的 100 位參與者開始分析，可是能拿來做開刀後前後比較的，只是其中一部分，不是每個數字的分母都是 100。後來 2023 年那篇做大了：197 個人、1,069 管血漿，每個人追的腫瘤變異，中位數是 200 個。這說明長期追蹤做得到。可是提早治療有沒有幫助，它的設計回答不了。',
       do:'clue:plasma/ct_cohort clue:plasma/ct_extended'},
      {id:'lead',t:'把血裡早驗到的人跟晚驗到的人比，從驗到那天開始算，看誰活得比較久。',if:'clue:plasma.news|flag:plasma.res.serial|clue:plasma/ct_time',
       say:'……我先不說好不好。我去問一個做統計的老同學，這樣算行不行。',
       result:'老同學在電話裡嘆了一口氣，才講正經的。提早驗到，等於把量存活時間的那個起點往前移。你從驗到那天開始算，兩群人的起點本來就不一樣，比出來的長短，說明不了誰多活。要知道提早處理有沒有讓結果變好，要拿條件相近的病人，有照訊號提早處理的、跟沒有的，從同一個起點比臨床的結果。這個設計不能用，可是這個教訓值得。',
       do:'clue:plasma/ct_patient'},
      {id:'once',t:'看那些開刀後抽一次血沒驗到的人，能不能就當作沒事，不用再追。',if:'clue:plasma.negative|clue:plasma.study',
       say:'你想拿一管血，替老師回答「我沒事了嗎」。……我去問做這種檢驗的人，他們自己怎麼看一管陰性。',
       result:'他們回信了，口氣很客氣，意思很清楚。腫瘤很小、或是它放到血裡的 DNA 很少的時候，抽到的那一管就可能沒有足夠的腫瘤分子。這一管沒驗到，跟身體裡還有殘留的病灶，可以同時成立。所以拿「一管沒驗到」去當「沒事」的標準，這個設計從一開始就站不住。',
       do:'clue:plasma/ct_null'},
      {id:'paper',t:'寫信問報社，那則「早 239 天」的新聞是誰寫的、根據什麼。',if:'clue:plasma.news',
       say:'報社……好吧。我寫封信去問。記者總會留個聯絡方式。',
       result:'報社回信了，說那個記者早就離職，稿子也找不到了。我白白盯著信箱看了一個下午。這一次，算我們繳的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，老師那管血，證據能講到哪裡。',
      if:'facts:plasma>=4',
      say:'好，你說。老師只想知道兩件事：下一次還要不要去，驗到了是不是馬上治療就能多活。……想清楚再說。說錯了，她就照著你的話打電話給醫院。',
      needs:'clue:plasma/ct_null clue:plasma/ct_comp clue:plasma/ct_branch clue:plasma/ct_trial flag:plasma.res.serial|flag:plasma.res.others|flag:plasma.res.regions',
      opts:[
        {t:'血裡比影像早了 239 天，就表示提早驗到能多出那麼多時間。以後一驗到，就該馬上治療。',
         no:'不對。239 天是 CRUK0080 一個人兩個時間點的差，同一張圖上 CRUK0065 只早了 19 天。提早發現，是把量存活的起點往前移，不等於多活。提早治療有沒有用，要拿條件相近的人從同一個起點比。你這樣講，她先生明天就去跟醫生吵。'},
        {t:'驗到是比影像早的警訊，早多少因人而異；一管沒驗到不代表沒有，只追到主幹也指不出哪一支。提早治療有沒有用，要比較試驗才知道。',right:true},
        {t:'驗到了是真的警訊；反過來說，一管沒驗到就表示身體裡沒有了。老師的追蹤可以停，不用再請假進城。',
         no:'不對。腫瘤小、或是放到血裡的 DNA 少，那一管就可能沒有足夠的腫瘤分子。一管沒驗到，跟身體裡還有殘留的病灶，可以同時成立。你這樣講，她今天晚上就把下一次取消了。'}
      ],
      ok:'……對。就是這樣。驗到是真的，早也是真的，只是早多少是一個人一個人的；沒驗到，只能說那一管。提早治療值不值得，我們手上的東西回答不了，要比較的試驗才回答得了。你用老師聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？239 天是誰的、別人早多少、一管沒驗到能說到哪裡，我們親手查過的東西還太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：血裡驗到腫瘤 DNA，是比影像早的警訊，可是早多少是一個人一個人的，CRUK0080 早了 239 天，CRUK0065 只早了 19 天。一管沒驗到不代表沒有，只追到主幹也指不出是哪一支。提早治療能不能多活，要比較試驗才回答得了。'
    },
    after:{
      clear:'佳蓉老師那根圖釘，我換成綠色的了。綠色在這裡意思不太一樣：她的病是怎麼來的，我們沒有查，我也不知道。我們弄清楚的是，她那管血能說什麼、不能說什麼。',
      shaky:'老師那根，我還是讓它紅著。你講的方向沒錯，可是她先生要是再問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'老師那件事，我想了好幾個晚上。一個數字、一管血，被我們講得比它能講的還多。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'老師的先生聽完，沉默了一會兒：「所以那 239 天，是那一個人的。驗到了是先知道，能不能多活，要比過才知道。」老師把通知單摺好，夾回包包裡：「那下一次我還是去。代課的事，我再跟主任商量。」',
    shaky:'老師點點頭，又看了她先生一眼：「你講的好像有道理。可是這些，是醫院說的，還是你自己想的？」她先生說要再問問看。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'老師的先生拍了一下大腿：「我就說嘛，早知道就是多活。」他把那則新聞又轉到家族群組，說下次回診要醫生答應，一驗到就馬上治療。王醫師後來聽說了，只問了一句：「那個 239 天，是誰的 239 天？」',
      2:'老師鬆了一口氣，當天就打給醫院，把之後的抽血都取消了。孩子們很高興老師不用再請假。幾個禮拜後，美玲在衛生所門口遇到你，嘆了一口氣：「一管沒驗到，只能說那一管。」'
    }
  }
});
