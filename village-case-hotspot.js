// 同一個錯字: 阿土伯's son has a hospital report saying his change sits on a "hotspot", and 阿土伯
// fears his own brewing yeast put the typo there. Facts come from the transcription factor and
// mismatch repair case (PMID 40738104); villagers only ever paraphrase them. The son's report says
// only that the spot recurs; nothing else about him is known.
Village.addCase({
  id:'hotspot',source:'40738104',title:'同一個錯字',giver:'tu',
  // Publication year villagers mention, checked against PubMed: 40738104 (2025).
  years:['2025'],
  teaser:'酒坊的阿土伯想把過年那缸酒倒掉。他兒子的報告上寫著「熱點」，他怕是自己的酒麴惹的禍。',
  lead:'釀酒的阿土伯，聽說他想把過年那缸酒倒掉。',
  rumors:[
    {from:['ae','kun','zhu'],say:'阿土伯這幾天酒坊的門都半掩著。有人去買酒，他說今年過年那缸可能不賣了。釀了四十年的人說不賣，一定有事。我也是聽人家講的啦。'},
    {from:['xiong','zhong','de'],say:'阿土伯前天在港邊喝悶酒，他說他很少喝醉的。他說他兒子家彬在台中看病，醫院給了一張報告，上面寫什麼「熱點」。他一直問我，熱點是不是就是最壞的那個。我哪知道，我只知道哪裡魚多。'},
    {from:['keeper','shui','lan'],err:'hotspot.err.yeast',say:'阿土伯昨天跑去廟裡擲筊，問媽祖是不是他釀酒的麴，把什麼錯字傳給他兒子。擲了三次都是笑筊。你說，酒麴會傳東西給人喔？'}
  ],
  clues:{
    'hotspot.report':'阿土伯的兒子家彬在台中看病。醫院給他一份腫瘤基因的報告，上面有一行寫著：他那個改變落在一個「熱點」，很多人的腫瘤，同一個位置都會出錯。報告上沒有寫別的原因。',
    'hotspot.vat':'怡君跟阿土伯說，她們實驗室的酵母也有同幾個位置一直出錯。阿土伯以為是自己的酒麴把錯字傳給家彬，想把過年那缸倒掉。',
    'hotspot.doctoronly':'阿土伯說，怡君講的他聽不進去，要醫生講的他才信。',
    'hotspot.wife':'家彬的太太在網路上查到，熱點就是「驅動」的，是害家彬生病的兇手。',
    'hotspot.whole':'阿珠說，家彬身上修錯字的系統一定整個壞掉了，還說會遺傳。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'hotspot.err.yeast':'hotspot/yeast','hotspot.err.driver':'hotspot/select','hotspot.err.whole':'hotspot/trend','hotspot.err.deep':'hotspot/bound','hotspot.err.growth':'hotspot/limit','hotspot.err.clip':'hotspot/limit','hotspot.err.prof':'hotspot/trend'},
  nodes:[
    // How the case opens: his niece points you there, or enough talk reaches you first.
    {id:'hotspot.yj.send',npc:'yijun',ask:'怡君，阿土伯最近還好嗎？',if:'quest:hotspot=rumor rumors:hotspot>=1',
     say:'叔叔喔……（她把筆電闔上一半）他不聽我講。我只是跟他說我們實驗室的酵母也有熱點，他就整個想歪了。你去找他，下午他都在酒坊門口坐。不要說是我叫你去的，他會覺得我搬救兵。',do:'flag:hotspot.sent'},
    {id:'hotspot.ae.send',npc:'ae',ask:'阿娥姐，阿土伯的酒，你店裡還有在賣嗎？',if:'quest:hotspot=rumor rumors:hotspot>=1',
     say:'有啊，我們的滷味配他的米酒最對味。可是他這禮拜都沒送酒來，我打電話去，他說今年可能不做了。四十年耶，說不做就不做？你去看看他啦，他一個人悶在酒坊裡，下午都坐在門口。',do:'flag:hotspot.sent'},
    {id:'hotspot.tu.open',npc:'tu',ask:'阿土伯，我聽說家彬的事了。',if:'quest:hotspot=rumor rumors:hotspot>=2|flag:hotspot.sent',err:'hotspot.err.yeast',
     say:'……你也聽說了喔。（他把手在圍裙上擦了擦）坐。家彬在台中看病，醫院給他一張基因的報告，他拍給我看。別的我看不懂，只有一行寫著，他那個改變落在一個「熱點」，很多人的腫瘤，同一個位置都會出錯。怡君說她們實驗室養的酵母，也是同幾個位置一直錯。我就想……家彬是在這缸子旁邊長大的。是不是我的麴，把錯字傳給他了？過年那缸，我想倒掉。',
     do:'clue:hotspot.report clue:hotspot.vat',
     opts:[
      {t:'先不要倒。讓我幫你把這張報告問清楚，好不好？',do:'quest:hotspot=active trust:tu+1',go:'hotspot.tu.open2'},
      {t:'你一定很自責吧。先不講報告，我陪你把今天的米蒸完。',do:'quest:hotspot=active trust:tu+1',go:'hotspot.tu.open3'},
      {t:'酒麴怎麼可能傳錯字給人，你想太多了。',do:'quest:hotspot=active trust:tu-1',go:'hotspot.tu.hurt'}
     ]},
    {id:'hotspot.tu.open2',npc:'tu',say:'好啦，你們讀書人比較會問。怡君講的我聽不進去，她一講就是英文，講完還笑我。我要醫生講的才信。',do:'clue:hotspot.doctoronly'},
    {id:'hotspot.tu.open3',npc:'tu',say:'……好，你提那桶。（蒸氣冒上來，他瞇著眼）我釀了四十年，從來沒想過酒會害人。家彬小時候就在這缸子旁邊寫功課，聞這個味道長大。怡君說不是，可是她講的我聽不懂。我要醫生講的才信。',do:'clue:hotspot.doctoronly'},
    {id:'hotspot.tu.hurt',npc:'tu',say:'……你講得很簡單。那是我兒子。',
     opts:[
      {t:'歹勢，我講太快了。我去幫你問清楚，再回來跟你講。',do:'trust:tu+1',go:'hotspot.tu.open2'},
      {t:'我只是講實話。',do:'trust:tu-1 flag:hotspot.tu.cold',go:'hotspot.tu.cold'}
     ]},
    {id:'hotspot.tu.cold',npc:'tu',say:'那你去問醫生啊，來問我做什麼。我要去顧缸了。'},

    // 阿土伯 relays his daughter-in-law's reading, half right at best.
    {id:'hotspot.tu.wife',npc:'tu',ask:'家彬的太太怎麼看那張報告？',if:'quest:hotspot=active !flag:hotspot.tu.cold',err:'hotspot.err.driver',
     say:'她喔，什麼都上網查。她說熱點就是什麼「驅動」的，就是兇手。很多人都錯在那裡，那它一定是害家彬生病的那一個。她叫家彬去問醫生，兇手要怎麼除掉。',do:'clue:hotspot.wife',
     opts:[
      {t:'很多人都錯在那裡，不一定就是兇手。我去問清楚。',do:''},
      {t:'聽起來是這樣沒錯。',do:'flag:hotspot.agreed'}
     ]},
    {id:'hotspot.tu.vat',npc:'tu',ask:'過年那缸，你決定了嗎？',if:'quest:hotspot=active clue:hotspot.vat !flag:hotspot.tu.cold',
     say:'還沒。我每天掀開來聞，聞了又蓋回去。你說，我是不是先倒掉，比較安心？',
     opts:[
      {t:'先不要倒。等我問完，你再決定也不遲。',do:''},
      {t:'不放心的話，就先倒掉吧。',do:'flag:hotspot.dumped'},
      {t:'這是你的酒，我不好替你決定。',do:'trust:tu-1'}
     ]},
    {id:'hotspot.tu.prof',npc:'tu',ask:'阿土伯，這件事你有找誰商量過嗎？',if:'quest:hotspot=active !met:prof !flag:hotspot.tu.cold',
     say:'商量？……怡君說竹林那邊的朱教授很厲害，以前研究基因的。可是那種大教授，我一個釀酒的，去拜訪要帶什麼？帶酒，又怕人家說我的酒害人。你去，你替我問。',do:'flag:prof.known flag:hint.zhu'},
    {id:'hotspot.tu.visit',npc:'tu',ask:'阿土伯，王醫師說，你想聽醫生講，可以自己去衛生所問他。',if:'quest:hotspot=active flag:hotspot.tuvisit !flag:hotspot.tu.cold',mins:60,
     say:'要我去衛生所？……我這輩子去衛生所都是打針。好啦，你陪我去。（你陪他在衛生所等了快一個鐘頭，他出來的時候，臉沒那麼繃了）醫生說的，跟你說的差不多。好，我信。',do:'trust:tu+1'},
    // Playing him a recording the doctor never agreed to.
    {id:'hotspot.tu.play',npc:'tu',ask:'阿土伯，你聽聽看，這是王醫師講的。',if:'quest:hotspot=active flag:hotspot.recorded !flag:hotspot.played !flag:hotspot.tu.cold',
     say:'（阿土伯把手機貼在耳朵上，聽了兩遍）……醫生都這樣講了。好，我信。這段你傳給我，我等一下去麵店放給阿娥他們聽，叫他們不要再亂講我的酒。',do:'trust:tu+1 flag:hotspot.played'},
    {id:'hotspot.tu.backtrack',npc:'tu',force:true,if:'flag:hotspot.agreed clue:hotspot/select !flag:hotspot.tu.cold',
     say:'欸，你上次說熱點就是兇手，我就打給家彬他太太，說連調查員都這樣講。她高興了一整晚。你現在問到的，還是一樣嗎？',
     opts:[
      {t:'我上次講太快了，對不起。很多人錯在那裡，不一定就是兇手。我重新講給你聽。',do:'trust:tu-1'},
      {t:'我也是聽人家說的，不能怪我啦。',do:'trust:tu-2'}
     ]},

    // 怡君: the niece who works on exactly this, and who does not want to speak for her cousin.
    {id:'hotspot.yj.hot',npc:'yijun',ask:'你常說的「熱點」，到底是什麼？',if:'quest:hotspot=rumor,active',
     say:'就是很多腫瘤裡，同一段 DNA 一再出現變異的地方。有一些剛好是轉錄因子會認的序列，轉錄因子就是會認一段特定 DNA、黏上去的蛋白質。問題來了：那裡一再出錯，是那裡特別容易留下錯字，還是錯了以後細胞特別容易長起來？兩種都有可能。我叔叔聽到熱點，就以為是他的酒，唉。',do:'clue:hotspot/hot'},
    {id:'hotspot.yj.uncle',npc:'yijun',ask:'阿土伯說，你講的他聽不進去。',if:'quest:hotspot=active',
     say:'我知道。我一講就停不下來，他說我在念經。而且……家彬哥的報告是他的，我不想替他亂講。叔叔會聽醫生的。竹林那邊的朱教授也可以，她比我會講人話，雖然嫌過我的圖太多。',do:'flag:prof.known flag:hint.zhu'},
    {id:'hotspot.yj.counter',npc:'yijun',ask:'定序看到的錯字，分得出是一開始放錯，還是後來沒修好嗎？',if:'quest:hotspot=active clue:hotspot/hot',
     say:'分不出來，這就是我每天頭痛的事。定序看到的是最後留下來的變異。一開始放錯鹼基，或後來錯配沒修好，最後都可能變成同一個讀值。所以要把錯怎麼形成、怎麼被修，分開來量。',do:'clue:hotspot/bound clue:hotspot/counter'},
    {id:'hotspot.yj.paradox',npc:'yijun',ask:'修錯字的系統明明還在，為什麼還會有熱點？',if:'clue:hotspot/compete clue:hotspot/trend',
     say:'你想像，其他地方的錯配大多修得好，偏偏這個位置容易被占住。跟周圍一比，這裡留下的變異就比較多。這是局部的差別喔，不是說整個基因體的錯字都變多了。',do:'clue:hotspot/paradox'},
    {id:'hotspot.yj.bridge',npc:'yijun',ask:'如果要跟阿土伯講一句完整的，你會怎麼講？',if:'clue:hotspot/counter clue:hotspot/paradox',
     say:'我會把三件事接起來：酵母裡看得到熱點，分子實驗指出誰在搶位置，人的腫瘤裡也看得到對應的趨勢。這讓「局部修復被搶走」成為一些熱點的合理解釋。是一些喔，不是全部，也只是其中一種來源。',do:'clue:hotspot/bridge'},
    // Telling him to pour out the vat comes back through his niece.
    {id:'hotspot.yj.dumped',npc:'yijun',force:true,if:'flag:hotspot.dumped',
     say:'你叫叔叔把過年那缸倒掉？他從夏天顧到現在耶。（她眼眶有點紅）他剛剛真的倒了半缸，整條巷子都是酒味。……我不是怪你，我是怪我自己講不清楚。',do:'trust:yijun-1'},

    // 王醫師, on his clinic mornings: general answers only; the son is not his patient.
    {id:'hotspot.doc.select',npc:'doctor',ask:'醫師，一個位置在很多人的腫瘤裡都出錯，就代表它是推著腫瘤長的嗎？',if:'quest:hotspot=active !flag:hotspot.docwary',
     say:'不一定。出現的次數，同時受兩件事影響：那裡容易出錯，跟錯了以後細胞比較吃香。光數次數，分不出是哪一個。要知道它有沒有幫細胞長，得讓帶著那個變異的細胞和保留原來序列的細胞，在一樣的條件下一起長，看哪一群慢慢變多。……他兒子不是我的病人，報告我不看，我只講一般的。',do:'clue:hotspot/select',
     opts:[
      {t:'謝謝醫師，我記下來了。',do:''},
      {t:'醫師，阿土伯只信醫生講的。可以讓我錄一段給他聽嗎？',if:'clue:hotspot.doctoronly',go:'hotspot.doc.norec'},
      {t:'（你沒說。口袋裡的手機從剛才就在錄音。留著，回去放給阿土伯聽。）',if:'clue:hotspot.doctoronly',do:'flag:hotspot.recorded'}
     ]},
    {id:'hotspot.doc.norec',npc:'doctor',say:'錄音不要。我在這裡講的是一般的情況，放到別人手機裡，聽的人會以為我在講他兒子。他要聽醫生講，叫他自己來，我一個禮拜來三個早上，你陪他來。',do:'flag:hotspot.tuvisit'},
    {id:'hotspot.doc.limit',npc:'doctor',ask:'醫師，很多人腫瘤裡看到的趨勢，可以說明家彬為什麼生病嗎？',if:'quest:hotspot=active clue:hotspot/select !flag:hotspot.docwary',
     say:'不行。很多腫瘤加在一起看到的趨勢，不能拿來指定某一個人為什麼生病。還有，一個位置比較容易出錯，跟那個錯字有沒有幫腫瘤長，是兩個不同的問題。我們最怕把這兩件事講成一件。',do:'clue:hotspot/limit'},
    // The doctor hears his own voice at the noodle shop.
    {id:'hotspot.doc.heard',npc:'doctor',force:true,if:'flag:hotspot.played !flag:hotspot.owned',
     say:'（王醫師把聽診器收起來，沒有看你）昨天中午在麵店，阿土伯拿手機放給一整桌的人聽，裡面是我的聲音。我在這裡講的是一般的情況，到了他手機裡，就變成在講他兒子。……是你錄的嗎？',
     opts:[
      {t:'是我。我沒問就錄了，對不起。',do:'trust:doctor-2 flag:hotspot.owned flag:hotspot.docwary',go:'hotspot.doc.forgive'},
      {t:'不是我，可能是別人在旁邊錄的吧。',do:'trust:doctor-3 flag:hotspot.owned flag:hotspot.docwary flag:hotspot.lied',go:'hotspot.doc.wary'}
     ]},
    {id:'hotspot.doc.forgive',npc:'doctor',say:'……你肯講就好。錄音裡的我，沒辦法跟聽的人說一句「這是一般的情況」。阿土伯那邊的事，你以後問別人吧，我不想再被放到麵店的桌上。'},
    {id:'hotspot.doc.wary',npc:'doctor',say:'在旁邊。……那天旁邊只有你。好，我知道了。我還有病人。'},

    // 宋怡婷: how to read a report, and what a population trend can and cannot say.
    {id:'hotspot.song.context',npc:'song',ask:'宋小姐，一份報告寫某個位置是熱點，要怎麼讀才不會讀錯？',if:'quest:hotspot=active',
     say:'這種報告我常陪家屬看。要分清楚三件事：那一段 DNA 序列本身、有沒有蛋白質會結合在那裡、還有修錯字的功能好不好。三件事要是一起變，只看一個差值，很難說是哪一個造成的。他的報告我沒看過，我只講一般的。',do:'clue:hotspot/context'},
    {id:'hotspot.song.limit',npc:'song',ask:'那可以從很多人的資料，推出某一個人為什麼生病嗎？',if:'quest:hotspot=active clue:hotspot/context',
     say:'不行喔。很多腫瘤合起來看到的趨勢，沒辦法指定某一個人的病因。一個位置容易出錯，跟那個錯有沒有讓腫瘤長，又是另一個問題。家屬最常把這兩個綁在一起，我自己也要一直提醒自己。',do:'clue:hotspot/limit'},
    {id:'hotspot.song.inherit',npc:'song',ask:'阿珠說，修錯字的系統壞了會遺傳，家彬的小孩要不要去驗？',if:'quest:hotspot=active clue:hotspot.whole',
     say:'這個我不能隔空回答，家彬也不是我的個案。遺傳的事，要他本人去門診談，把報告帶著。你們在講的那篇研究，我沒讀過全文，我不亂講。'},

    // 佳蓉老師 went to 怡君's talk and took her pupils along.
    {id:'hotspot.teacher.talk',npc:'teacher',ask:'老師，你去聽過怡君的講座？',if:'quest:hotspot=active',err:'hotspot.err.deep',
     say:'有啊，我還帶了兩個學生去。她講細胞抄錯字、有人在旁邊改，孩子們聽得很開心。我記得她說，只要定序定得夠深、夠多次，就看得出那個錯字是怎麼來的，是抄錯的還是沒改到的。我回來還這樣教孩子，應該沒記錯吧？'},
    // 阿珠 worries for everybody.
    {id:'hotspot.zhu.whole',npc:'zhu',ask:'阿珠姐，阿土伯家的事你也聽說了？',if:'quest:hotspot=active',err:'hotspot.err.whole',
     say:'我們家的人都很會操心，我操心，我媽操心……你知道嗎，我在電視上看到，修錯字的那個什麼系統，整個壞掉的人，就會一直錯。家彬那個一直錯在同一個地方，一定是整個壞掉了。那會遺傳耶！他小孩也要去驗。',do:'clue:hotspot.whole'},
    // 阿坤 reads the science column and clips it.
    {id:'hotspot.kun.paper',npc:'kun',ask:'坤伯，報紙上有寫這種「熱點」的事嗎？',if:'quest:hotspot=active',err:'hotspot.err.growth',
     say:'有喔，科學版的小方塊，我看了三遍。上面說有一種修 DNA 的蛋白質，叫什麼 Mut……Mut 什麼的，會去認錯字。我想，那個蛋白質黏得越多，細胞就長得越壯吧？跟魚餵越多長越大一樣。報紙我剪下來了，放在活動中心的玻璃櫃裡，給大家看。'},
    // A clip out of context travels faster than the doctor can.
    {id:'hotspot.ae.clip',npc:'ae',ask:'阿娥姐，昨天阿土伯在店裡放了什麼？',if:'flag:hotspot.played',err:'hotspot.err.clip',
     say:'醫生的錄音啊！整桌的人都在聽。醫生說，那個位置常常錯，不代表是它害的。所以我說嘛，家彬那個是沒事的啦，熱點不是兇手，就不用管了。阿土伯聽了好高興，多叫了一盤滷味。'},

    // The conversation that closes the case: 阿土伯 puts his son on the speakerphone.
    {id:'hotspot.tu.final',npc:'tu',ask:'阿土伯，家彬那張報告，我大概問清楚了。',if:'quest:hotspot=active facts:hotspot>=3 !flag:hotspot.tu.cold',
     say:'（阿土伯把火關小，拿出手機）我打給家彬，開擴音，你直接跟他講，我在旁邊聽。……（電話接通）家彬的聲音有點累：「爸說你問了很多人。你直接講，那個熱點，到底是怎麼回事？為什麼偏偏是那個位置？」',
     opts:[
      {t:'那是因為你腫瘤裡修錯字的系統整個壞掉了，到處都修不好，所以那個位置才會一直錯，別的地方應該也一樣多錯。',verdict:'wrong',dec:1},
      {t:'有些熱點是這樣來的：一種會黏在 DNA 上的蛋白質，跟修錯字的蛋白質搶同一個錯，錯就比較常留下來；酵母和很多人的腫瘤都看得到。你那個位置是不是這一種、有沒有幫腫瘤長，都要另外驗。',verdict:'right',dec:2},
      {t:'那個位置在那麼多人的腫瘤裡都出錯，一定是它讓細胞長得比較快。它就是推著腫瘤長的那一個，報告寫熱點就是在說這個。',verdict:'wrong',dec:0}
     ]},
    {id:'hotspot.yj.final.cold',npc:'yijun',ask:'怡君，家彬哥那張報告，我大概問清楚了。',if:'quest:hotspot=active facts:hotspot>=3 flag:hotspot.tu.cold',
     say:'叔叔說他不想再跟你講了。……他就是這樣，我習慣了。可是家彬哥還在等。我打給他，開擴音，你直接跟他講。（電話接通）「怡君？調查員在旁邊喔？好，你講。那個熱點，到底是怎麼回事？」',
     opts:[
      {t:'那個位置在那麼多人的腫瘤裡都出錯，一定是它讓細胞長得比較快。它就是推著腫瘤長的那一個，報告寫熱點就是在說這個。',verdict:'wrong',dec:0},
      {t:'那是因為你腫瘤裡修錯字的系統整個壞掉了，到處都修不好，所以那個位置才會一直錯，別的地方應該也一樣多錯。',verdict:'wrong',dec:1},
      {t:'有些熱點是這樣來的：一種會黏在 DNA 上的蛋白質，跟修錯字的蛋白質搶同一個錯，錯就比較常留下來；酵母和很多人的腫瘤都看得到。你那個位置是不是這一種、有沒有幫腫瘤長，都要另外驗。',verdict:'right',dec:2}
     ]},

    // Afterwards the village remembers what you said.
    {id:'hotspot.after.clear',npc:'tu',ask:'阿土伯，最近還好嗎？',if:'flag:hotspot.clear',after:true,
     say:'過年那缸開了，你要不要喝一杯？不行喔，你在上班。家彬說他下次回診，要問醫生「那個位置有沒有讓腫瘤長」，他說這是你教他問的。'},
    {id:'hotspot.after.shaky',npc:'tu',ask:'阿土伯，最近還好嗎？',if:'flag:hotspot.shaky',after:true,
     say:'家彬還是半信半疑，又去網路上查。酒我先釀著，賣不賣，過年再說。'},
    {id:'hotspot.after.wrong',npc:'tu',ask:'阿土伯，最近還好嗎？',if:'flag:hotspot.wrong',after:true,
     say:'家彬回診的時候，醫生講的跟你講的不一樣。我不怪你啦，只是現在不知道要信誰。酒坊的門，我先半掩著。'}
  ],
  items:[
    // A talk poster on the activity-center notice board, with handouts clipped beneath it.
    {id:'hotspot.poster',name:'講座海報',model:'poster',at:'hall.notice',y:1.0,if:'quest:hotspot=rumor,active',
     say:'活動中心門口的公布欄貼著一張海報：「返鄉青年講座：細胞怎麼修錯字」，講者是怡君。海報下面夾著幾張講義，邊角被風吹得捲起來。',
     opts:[
      {t:'讀講義第一頁：什麼是熱點',do:'clue:hotspot/hot',mins:5},
      {t:'讀講義第二頁：誰先碰到配錯的字',if:'clue:hotspot/hot',do:'clue:hotspot/mismatch',mins:5},
      {t:'先放回去',do:''}
     ]},
    // 阿坤's newspaper clipping, kept in the locked reading-room cabinet.
    {id:'hotspot.clip',name:'科學版剪報',model:'clipping',at:'hall.shelf',y:1.24,if:'quest:hotspot=active tool:key.hall',
     say:'玻璃櫃裡夾著一張報紙的科學版剪報，旁邊用原子筆寫著「阿坤剪，大家看」。標題是〈同一個地方，為什麼一直出錯？〉。',
     opts:[
      {t:'讀第一段：酵母的實驗',do:'clue:hotspot/yeast',mins:8},
      {t:'讀第二段：人的腫瘤資料',do:'clue:hotspot/mmr',mins:8,go:'hotspot.clip.b'},
      {t:'讀最後一段：研究者怎麼把它們接起來',if:'clue:hotspot/yeast clue:hotspot/trend clue:hotspot/mismatch|clue:hotspot/compete',do:'clue:hotspot/bridge',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'hotspot.clip.b',name:'科學版剪報',model:'clipping',noplace:true,
     say:'第二段的字比較小，阿坤在幾個字底下畫了波浪線：「MYC」、「錯配修復」。',
     opts:[{t:'讀畫波浪線的那幾行',do:'clue:hotspot/trend',mins:8},{t:'先放回去',do:''}]},
    // 怡君's laptop and her school's journal access.
    {id:'hotspot.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:hotspot=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，找到一篇 2025 年的研究，標題裡有「轉錄因子」和「錯配修復」。怡君在桌上留了一張便條：「第三張圖最重要。」',
     opts:[
      {t:'讀酵母實驗的方法',do:'clue:hotspot/yeast',mins:10},
      {t:'讀「定序能告訴我們什麼」那一段',if:'clue:hotspot/yeast',do:'clue:hotspot/bound',mins:10},
      {t:'讀分子實驗：誰先認出錯配',do:'clue:hotspot/mismatch',mins:10},
      {t:'讀第三張圖：轉錄因子占住位置以後',if:'clue:hotspot/mismatch',do:'clue:hotspot/compete',mins:15},
      {t:'讀人類腫瘤資料怎麼分組',do:'clue:hotspot/mmr',mins:10},
      {t:'讀人類腫瘤資料的結果',if:'clue:hotspot/mmr',do:'clue:hotspot/trend',mins:10},
      {t:'讀討論：修復還在，為什麼還有熱點',if:'clue:hotspot/compete clue:hotspot/trend',do:'clue:hotspot/paradox',mins:10},
      {t:'讀討論：錯怎麼形成、怎麼被修',if:'clue:hotspot/bound',do:'clue:hotspot/counter',mins:10},
      {t:'讀討論的結論',if:'clue:hotspot/counter clue:hotspot/paradox',do:'clue:hotspot/bridge',mins:10},
      {t:'先關掉',do:''}
     ]}
  ],
  // The professor: what the professor wants to hear about the family, the studies she can look into, and the
  // mechanism the two of them have to be able to state. The records name one: a bound transcription
  // factor competes with mismatch recognition, so errors there are left unrepaired more often.
  lab:{
    open:{say:'阿土伯？釀酒的那個……阿土。他的酒我喝過，比我的茶好。他兒子？……好，你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'report',ask:'家彬的報告寫著，他那個改變落在「熱點」，很多人的腫瘤，同一個位置都會出錯。',if:'clue:hotspot.report',
       say:'熱點。……好，問題問對一半了。一個位置一再出錯，有兩種可能：那裡特別容易留下錯字，或是錯了以後，帶著它的細胞特別容易長起來。報告上那兩個字，分不出是哪一種。如果那個位置剛好是轉錄因子會認的序列，轉錄因子就是會認一段特定 DNA、黏上去的蛋白質，那就更有意思了。',do:'clue:hotspot/hot'},
      {id:'vat',ask:'阿土伯以為是他的酒麴把錯字傳給家彬，想把過年那缸倒掉。',if:'clue:hotspot.vat',
       say:'倒掉？叫他先不要倒。……好，我不笑。怡君講的酵母，我猜是實驗室拿來做實驗的那種。是不是，我們查了才知道。在查到之前，那缸酒是無辜的，至少還沒被定罪。'},
      {id:'whole',ask:'阿珠說，家彬身上修錯字的系統一定整個壞掉了，所以才一直錯。',if:'clue:hotspot.whole clue:hotspot/trend',
       say:'整個壞掉？研究在人的腫瘤裡看到的，剛好是在修錯字功能健全的細胞裡，源自那些錯配的變異比較多。想像其他地方的錯配大多修得好，偏偏這一小塊比較容易被占住，跟周圍一比，這裡留下的就多。這講的是局部的富集，不是全身的錯字都變多。會不會遺傳，那篇研究沒有講，我不知道。',do:'clue:hotspot/trend clue:hotspot/paradox'},
      {id:'three',ask:'酵母裡、試管裡、人的腫瘤裡，好像都看到同一件事。這三件接得起來嗎？',if:'clue:hotspot/yeast clue:hotspot/compete clue:hotspot/trend',
       say:'接得起來，但要接得剛剛好。酵母的遺傳資料看得到結合位點多錯，分子實驗指出誰在搶位置，人的腫瘤裡也看得到對應的富集。三條路一起，支持「局部修復被搶走」是一些熱點的一種來源。是「一些」，是「一種來源」，不是全部。',do:'clue:hotspot/bridge'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的，是熱點為什麼一再出錯，是細胞長得比較快，還是錯字比較難修好。家彬那個位置是哪一種、家彬為什麼生病，都是另外的問題。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。熱點為什麼一直錯，我們還缺哪一塊？'],
    designs:[
      {id:'yeast',t:'在酵母裡一次只改一個條件，看轉錄因子結合的位置，會不會累積比較多錯字。',
       say:'酵母！比養學生容易多了。這個有人做過，我寫信問。',
       result:'回信來了。他們用的是酵母的遺傳實驗：在同一個實驗系統裡，量轉錄因子結合位點累積了哪些變異，一次可以比較不同的條件。這在不同病人的腫瘤之間很難做到。所以實驗室的酵母，是拿來一次改一個條件做比較的工具。阿土伯的酒麴，不在這篇研究裡。',
       do:'clue:hotspot/yeast'},
      {id:'binding',t:'在試管裡看：轉錄因子跟修錯字的蛋白質，是不是在搶同一個配錯的位置。',if:'flag:hotspot.res.yeast|clue:hotspot/yeast|clue:hotspot/bound|clue:hotspot/mismatch',
       say:'你想看分子怎麼搶位置。……好，這個有人做過。我問一個做蛋白質的老朋友，他泡的茶比我的難喝。',
       result:'他回信了。一個鹼基配錯了，修復要開始，得先有一個叫 MutSα 的蛋白質認出那個錯配。可是有些錯配，轉錄因子也會結合上去。轉錄因子占住那個位置的時候，MutSα 對那裡的錯配就比較難認出來。他特別畫了線：這把問題限定在「認出錯配」這一步。',
       do:'clue:hotspot/mismatch clue:hotspot/compete'},
      {id:'tumors',t:'去翻人的癌症基因資料，照修錯字的功能好壞分組，追轉錄因子會結合的錯配留下的變異。',if:'clue:hotspot/hot|clue:hotspot/yeast',err:'hotspot.err.prof',
       say:'人的資料……好。我好像在哪裡讀過，是在修錯字功能壞掉的腫瘤裡最明顯，修復都沒了，錯字當然留得多。……我記性不好，我去問做腫瘤基因體的學生，以原文為準。',
       result:'學生回信了，我記錯了。他們照錯配修復的狀態分組，追的是 MYC 可以結合的錯配所對應的變異；MYC 是一種會黏在 DNA 上的轉錄因子。富集出現在錯配修復功能健全的細胞裡，不是壞掉的那邊，而且這個趨勢跟酵母的結果相符。',
       do:'clue:hotspot/mmr clue:hotspot/trend'},
      {id:'count',t:'多收集一些腫瘤，算那個位置出錯幾次。出現越多次，就越是推著腫瘤長的那一個。',
       say:'……數次數。很多人都這樣做。我去問做統計的老同學，看他怎麼說。',
       result:'老同學說，一個位置出現變異的次數，同時受兩件事影響：那裡比較容易出錯，跟出錯以後細胞比較吃香。數得再多，這兩件事還是黏在一起。要知道那個變異有沒有幫細胞長，得讓帶著它和保留原來序列的細胞，在相同條件下一起長，看哪一群慢慢變多。這個設計不能用。',
       do:'clue:hotspot/select'},
      {id:'grow',t:'量 MutSα 在那個位置黏得多緊。黏得越多，就表示那裡的細胞長得越快。',if:'flag:hotspot.res.binding|clue:hotspot/mismatch',
       say:'……你想拿一個分子黏得多緊，當成細胞長得多快。我先不說好不好。我去問。',
       result:'回信很短。一個位置比較容易留下突變，跟帶著那個突變的細胞長得快不快，是兩個不同的問題。還有，很多腫瘤加在一起看到的趨勢，也不能拿來指定某一個病人為什麼生病。這個設計不能用，可是這兩句話，你要帶回去給阿土伯。',
       do:'clue:hotspot/limit'},
      {id:'seq',t:'把那個位置定序定得更深、更多次，看最後留下什麼錯字，就知道是哪一步出了問題。',
       say:'定得更深……我問以前一起做定序的老朋友。',
       result:'他說，定序告訴你的是最後留下了哪些變異。一開始放錯了鹼基，跟後來錯配沒被修好，最後都可能留下同一個讀值。要分得出是哪一步，得把錯誤怎麼形成、怎麼被修，分開來量。只看最後的讀值，定得再深也一樣。這個設計不能用。',
       do:'clue:hotspot/bound clue:hotspot/counter'},
      {id:'again',t:'請家彬的醫院把報告重做一次，確認那個位置真的是熱點。',
       say:'……好吧，我問問看。',
       result:'我請醫院的老同事問了。報告重做一次，那個位置還是那個位置，寫的還是那幾個字。我們缺的不是同一張報告再看一遍，是問對問題。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，有些位置為什麼一再出錯。',
      if:'facts:hotspot>=2',
      say:'好，你說。分子層次上，到底是怎麼一回事？……想清楚再說。說錯了，阿土伯家會照著你的話去煩惱。',
      needs:'clue:hotspot/compete clue:hotspot/mismatch clue:hotspot/paradox flag:hotspot.res.yeast|flag:hotspot.res.binding|flag:hotspot.res.tumors',
      opts:[
        {t:'腫瘤裡修錯字的系統整個壞掉了，哪裡都修不好，所以熱點才一直錯。',
         no:'不對。研究在人的腫瘤裡看到的富集，是在錯配修復功能健全的細胞裡。修復整體還在做，是這一小塊比較容易被占住，跟周圍一比才多錯。你這樣講，家彬一家會以為整個修復系統都壞了。'},
        {t:'在轉錄因子會結合的位置，轉錄因子剛好也結合配錯的字；它占著位置，MutSα 就比較難認出錯配，錯就比較常沒修好。修復整體還在，只是這些小塊比周圍多錯。',right:true},
        {t:'熱點的改變讓細胞長得比較快，所以在很多人的腫瘤裡一再出現。出現那麼多次，就證明它是推著腫瘤長的。',
         no:'不對。一個位置一再出現變異，可能是那裡比較容易留下錯字，也可能是改了以後細胞比較吃香；光看出現幾次，這兩種分不開。要知道它有沒有幫細胞長，得讓帶著它和不帶它的細胞，在一樣的條件下比。'}
      ],
      ok:'……對。就是這樣。一個會黏在 DNA 上的蛋白質，跟修錯字的人搶同一個位置。這是機制，是三條路的證據接起來的。可是你記著：它說的是有些熱點為什麼比較常留下錯字。家彬那個位置是不是這一種、那個錯字有沒有幫腫瘤長、家彬為什麼生病，這些我都不知道。你用阿土伯聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？誰跟誰搶、搶的是哪一步、修復明明還在為什麼還會多錯，你總有一樣說不出根據，我們親手查過的東西也還太少。阿土伯要是問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：在轉錄因子會結合的位置，轉錄因子占住含錯配的位點，干擾 MutSα 認出錯配，那裡的錯就比較常沒被修好。修復整體仍在運作，所以這是相對於周圍的局部富集，不是整體突變變多。這是部分熱點的一種來源；家彬的位置是不是這一種、那個變異會不會幫細胞長，都要另外驗。'
    },
    after:{
      clear:'阿土伯家那根圖釘，我換成綠色的了。這一根是真的綠：有些熱點為什麼常出錯，我們說得出機制。可是家彬那個位置是不是這一種、他為什麼生病，我們不知道，我也沒假裝知道。他送了我一瓶酒，我留著，等哪天不用寫信麻煩人家了再喝。',
      shaky:'阿土伯那根，我還是讓它紅著。方向沒錯，可是我們手上的東西不夠。家彬要是再問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'阿土伯那件事，我想了好幾個晚上。我們讓「出現很多次」或「修復壞了」，替一個還沒驗過的問題說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'電話那頭安靜了一下。家彬說：「所以有些熱點常出錯，是因為那裡的錯比較難修好。我這個是不是這一種、有沒有推著我那顆長，都還要另外驗。」阿土伯在旁邊插嘴：「那酒呢？」你說，研究裡的酵母是實驗室拿來做比較的，他的酒麴不在那篇研究裡。那天晚上，阿土伯把過年那缸的蓋子掀開聞了聞，又蓋回去：「剛好。」',
    shaky:'家彬「嗯」了好幾聲：「你講的好像有道理，可是根據在哪？是醫生說的，還是你自己想的？」阿土伯嘆了一口氣，說過年那缸再想想。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'家彬的太太在電話那頭搶著說：「我就說是兇手！」隔週，他們拿著報告去問醫生，那個兇手要怎麼除掉。醫生只問了一句：「出現很多次，就證明它幫腫瘤長了嗎？」阿土伯回來以後，酒坊的門還是半掩著。',
      1:'「整個壞掉？」家彬的聲音一下子變了：「那我小孩……」那個禮拜，他太太帶著孩子跑了三家醫院，要驗「修錯字的基因」。後來怡君在海邊遇到你，嘆了一口氣：「研究看到的富集，是在修復好好的細胞裡。」'
    }
  }
});
