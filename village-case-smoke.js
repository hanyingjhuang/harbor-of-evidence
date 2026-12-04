// 報告上的紅圈: 阿水伯's lung tumor report circles rows of C-to-A changes, and his son wants to turn the
// count into pack-years. Facts come from the tobacco signature case (PMID 27811275); villagers only
// ever paraphrase them.
Village.addCase({
  id:'smoke',source:'27811275',title:'報告上的紅圈',giver:'shui',
  // Publication years villagers mention, checked against PubMed: 27811275 (2016), 32025018 (2020).
  years:['2016','2020'],
  teaser:'榕樹下下棋的阿水伯拿到一張肺部腫瘤的定序報告，上面用紅筆圈了好幾排「C→A」。他兒子說，算一算就知道他爸抽了幾包菸。',
  lead:'榕樹下的阿水伯，聽說他兒子拿他的報告在算他抽了多少菸。',
  rumors:[
    {from:['kun','tu','keeper'],say:'阿水這幾天棋下到一半就不下了，坐在那裡發呆。前天他兒子阿成打電話來，兩個人在電話裡吵，阿水把手機往棋盤上一丟，說「我抽多少要你算？」我是不知道他們在吵什麼啦。'},
    {from:['de','xiong','zhong'],err:'smoke.err.each',say:'聽說醫院驗阿水伯的肺，驗出一堆 C 變成 A，說那就是菸留下的記號，一個記號就是一根菸。那他一輩子抽了多少根，數一數就知道了嘛。以前船上誰不抽？'},
    {from:['zhu','ae','lan'],say:'阿水伯的兒子阿成，上禮拜打電話給我，問我記不記得他爸以前一天抽幾包。我說我哪知道，我又不是幫他數的。他說醫院的報告寫了什麼「疑似菸草暴露」，他要自己算。'}
  ],
  clues:{
    'smoke.report':'阿水伯的肺部腫瘤做了定序，報告上用紅筆圈了好幾排「C→A」，備註寫著「疑似菸草暴露」。',
    'smoke.son':'阿水伯的兒子阿成住在市區，看了報告，把上面的突變總數除以一百五十，說這就是他爸抽了幾包年。',
    'smoke.boat':'阿水伯十四歲就上船，船艙裡大家都抽菸。他自己抽多少，他說「那是另一回事，你問我，不要問那張紙」。',
    'smoke.uncle':'阿成拿他叔叔膀胱癌報告上的突變數，跟阿水伯的比，說數字比較多，所以他爸抽得比較兇。',
    'smoke.tin':'榕樹下的石椅旁有一個鐵罐，塞滿了菸蒂，有幾根還是新的。阿水伯天天在旁邊下棋，旁邊的人照樣抽。',
    'smoke.form':'衛生所的個案紀錄上，阿水伯吸菸史那一格還空著。阿成打電話叫美玲照他算的數字填。',
    'smoke.consent':'阿水伯同意你替他去問衛生所的人他的事。',
    'smoke.filled':'你讓美玲照阿成的話，替阿水伯填了吸菸史。阿水伯本人沒有被問過。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'smoke.err.prof':'smoke/study','smoke.err.each':'smoke/single','smoke.err.divide':'smoke/burden','smoke.err.organ':'smoke/covariate',
    'smoke.err.chart':'smoke/patient','smoke.err.only':'smoke/mix'},
  nodes:[
    // How the case opens: 阿坤, his chess partner, points you there, or enough talk reaches you first.
    {id:'smoke.kun.send',npc:'kun',ask:'阿坤伯，阿水伯最近還好嗎？',if:'quest:smoke=rumor rumors:smoke>=1',
     say:'阿水喔……最近棋下得很兇，好像在跟誰生氣。他兒子阿成三天兩頭打電話來，兩個人一講就吵。你有空去陪他坐，他早上在棋盤那邊，下午在榕樹下。不要一開口就問病，先讓他贏一盤。',do:'flag:smoke.sent'},
    {id:'smoke.shui.open',npc:'shui',ask:'阿水伯，我聽說你報告的事了。',if:'quest:smoke=rumor rumors:smoke>=2|flag:smoke.sent',
     say:'……嗯。坐。（他挪了挪位子）醫院拿我肺裡那顆東西去驗，驗出來一張紙，上面一排一排的字母，用紅筆圈起來，寫什麼 C 變 A，旁邊寫「疑似菸草暴露」。我兒子阿成在市區看了，打電話來說，那就是菸，還拿計算機算我抽了幾包。那張紙，真的看得出我抽了多少？',
     do:'clue:smoke.report clue:smoke.son',
     opts:[
      {t:'那張紙看得出什麼、看不出什麼，我幫你問清楚。',do:'quest:smoke=active trust:shui+1',go:'smoke.shui.open2'},
      {t:'先下一盤吧。我讓你。',do:'quest:smoke=active trust:shui+1',go:'smoke.shui.open3'},
      {t:'報告都寫了，阿水伯，你就承認以前抽很多吧。',do:'quest:smoke=active trust:shui-1',go:'smoke.shui.hurt'}
     ]},
    {id:'smoke.shui.open2',npc:'shui',say:'好。我想先聽懂，他們在我的 DNA 裡，到底看到了什麼。想知道我有沒有碰過菸，直接問我就好，問那張紙做什麼。',do:'clue:smoke/question'},
    {id:'smoke.shui.open3',npc:'shui',say:'讓我？你會下嗎？……（才走三步，你的馬就被吃了）哼。我跟你講，我十四歲就上船。船艙那麼小，一群人擠在裡面，每個人嘴上都叼一根，煙濃到看不到對面。那是船上。我自己的事，是另一回事。',do:'clue:smoke.boat'},
    {id:'smoke.shui.hurt',npc:'shui',say:'……你也跟我兒子一樣？我抽多少，你問過我嗎？',
     opts:[
      {t:'沒有，是我講太快了。我先去弄清楚那張紙在講什麼。',do:'trust:shui+1',go:'smoke.shui.open2'},
      {t:'報告不會騙人啦。',do:'trust:shui-1 flag:smoke.shui.cold',go:'smoke.shui.cold'}
     ]},
    {id:'smoke.shui.cold',npc:'shui',say:'那你去跟報告下棋。'},

    // 阿水伯, in his own words, and his son's arithmetic as he repeats it.
    {id:'smoke.shui.ask',npc:'shui',ask:'阿水伯，你自己以前抽菸嗎？',if:'quest:smoke=active !flag:smoke.shui.cold',
     say:'（他看了你很久）我自己有沒有抽，跟以前船上有沒有人在旁邊抽，是兩件事。你要問，就兩件分開問，不要看了那張紙，就替我把病歷填好。……年輕的時候大家一根傳來傳去，誰沒吸過兩口。後來就沒了。這樣夠不夠？',do:'clue:smoke/patient clue:smoke.boat'},
    {id:'smoke.shui.son',npc:'shui',ask:'阿成是怎麼算的？',if:'quest:smoke=active !flag:smoke.shui.cold',err:'smoke.err.divide',
     say:'他說報告上有一個總數，突變幾個，研究說抽一包年就多一百五十個，所以拿總數除以一百五十，就是我抽了幾包年。算出來的數字，比我這輩子買過的菸還多。可是他是讀書的，我是討海的，他算的大概比較準吧。',do:'clue:smoke.son',
     opts:[
      {t:'先不要急著用那個數字，我去問清楚。',do:''},
      {t:'他讀書的，算的應該沒錯。',do:'flag:smoke.agreed'}
     ]},
    {id:'smoke.shui.prof',npc:'shui',ask:'這件事，你有跟誰商量過嗎？',if:'quest:smoke=active',
     say:'商量？跟棋盤商量。……那個羊教授，有一陣子常來榕樹下看我們下棋，一直問我們幾歲上船、船上的人抽不抽菸，一個一個寫下來。我問寫這個做什麼，他說要弄清楚村子裡的病。你們讀書人都愛寫。你去跟羊教授講，我懶得講。',do:'flag:prof.known flag:hint.yang'},
    {id:'smoke.shui.consent',npc:'shui',ask:'我想去衛生所問你的事，可以嗎？',if:'quest:smoke=active trust:shui>=1 !flag:smoke.shui.cold !clue:smoke.consent',
     say:'美玲喔？那個每個月來量血壓的。你去問，說我說可以。王醫師也可以。可是病歷那一格，叫她不要亂填。',do:'clue:smoke.consent'},
    // Agreeing with the son too early comes back once the facts arrive.
    {id:'smoke.shui.backtrack',npc:'shui',force:true,if:'flag:smoke.agreed clue:smoke/burden',
     say:'欸。你上次說，阿成算的沒錯。他拿你這句話去跟他叔叔講，現在全家都說我一天抽三包。你問到的，還是一樣嗎？',
     opts:[
      {t:'我上次講太快了，對不起。那個數字不能這樣除。',do:'trust:shui-1'},
      {t:'我也是聽阿成說的，不能怪我啦。',do:'trust:shui-2'}
     ]},
    // Writing his history for him, behind his back, has a cost.
    {id:'smoke.shui.filled',npc:'shui',force:true,if:'flag:smoke.filled !flag:smoke.owned',
     say:'（阿水伯把棋子一放）美玲今天來量血壓，說我的病歷上寫「一天一包、抽五十年」。我問她誰說的，她說我兒子，還有你。……你什麼時候問過我？',
     opts:[
      {t:'是我讓她照阿成的話寫的。我不該沒問你，對不起。',do:'trust:shui-2 flag:smoke.owned',go:'smoke.shui.forgive'},
      {t:'不關我的事，是阿成自己叫她寫的。',do:'trust:shui-3 flag:smoke.owned flag:smoke.shui.cold flag:smoke.lied',go:'smoke.shui.wary'}
     ]},
    {id:'smoke.shui.forgive',npc:'shui',say:'……哼。你肯認就好。我抽多少，我自己會講。叫美玲改掉。'},
    {id:'smoke.shui.wary',npc:'shui',say:'我兒子的帳，我會跟他算。你的，我也記住了。我要下棋了。'},

    // The village's own versions of what the letters mean.
    {id:'smoke.de.organ',npc:'de',ask:'阿德船長，你跟阿水伯以前在同一條船上嗎？',if:'quest:smoke=active',err:'smoke.err.organ',
     say:'同一條船，十幾年。船艙小，大家都抽，煙濃到看不到對面。阿水自己抽多少……我不講別人的事。倒是他那個兒子阿成打給我，說他叔叔以前膀胱癌，報告上的突變沒那麼多，阿水的比較多，所以阿水一定抽得比他弟兇。數字比一比就知道。我是覺得聽起來有道理啦。',do:'clue:smoke.uncle'},
    {id:'smoke.xiong.only',npc:'xiong',ask:'阿雄，你聽說阿水伯的報告了嗎？',if:'quest:smoke=active',err:'smoke.err.only',
     say:'聽說了。C 變 A 那麼多排，那就是菸啊，還要看什麼別的？我們討海人的肺，不是菸燻的，就是柴油燻的。醫生要是說還有別的原因，我看是在替菸商講話。'},
    {id:'smoke.zhu.chart',npc:'zhu',ask:'阿珠姐，阿水伯以前常來買菸嗎？',if:'quest:smoke=active',err:'smoke.err.chart',
     say:'以前喔……他是有來買，一次一條，可是他是幫整條船買的，誰抽我哪知道。後來船不出海了，他就沒來買了。反正報告上都寫「疑似菸草暴露」了，那就是有抽嘛，還要問什麼？醫院寫的總不會錯。'},

    // 美玲 the nurse: the empty line on the chart, and the son who wants it filled.
    {id:'smoke.nurse.closed',npc:'nurse',ask:'美玲姐，可以請教阿水伯的事嗎？',if:'quest:smoke=active !clue:smoke.consent',once:false,
     say:'阿水伯的事喔……病人的事我不能跟你講，這個你懂。他本人說可以，你再來。'},
    {id:'smoke.nurse.form',npc:'nurse',ask:'美玲姐，阿水伯同意我來問了。衛生所這邊，他的紀錄怎麼樣？',if:'quest:smoke=active clue:smoke.consent',
     say:'他是我們的個案，我每個月去量血壓。他的紀錄上，吸菸史那一格一直空著。我問阿水伯，他只說「嗯」。昨天他兒子阿成打來，叫我直接寫：一天一包、五十年，說報告都算出來了。你跟阿水伯比較好，你覺得呢？',do:'clue:smoke.form',
     opts:[
      {t:'先不要填。我去問阿水伯本人，他願意講多少，就寫多少。',do:'trust:nurse+1'},
      {t:'他兒子都算好了，報告也圈得很清楚，就照他講的填吧。',do:'flag:smoke.filled clue:smoke.filled',go:'smoke.nurse.filled'},
      {t:'這種事，我不好替他決定。',do:''}
     ]},
    {id:'smoke.nurse.filled',npc:'nurse',say:'好，那我就先這樣登。你們都這樣講，應該不會錯。阿成也不用每天打來了。'},
    {id:'smoke.nurse.records',npc:'nurse',ask:'衛生所有阿水伯那份報告嗎？',if:'quest:smoke=active clue:smoke.consent !flag:smoke.recordsok',
     say:'有，醫院寄了一份影本來，在後面的資料櫃。他說可以，那你就看，看完放回去，不要拍照喔。',do:'flag:smoke.recordsok'},
    {id:'smoke.nurse.guess',npc:'nurse',ask:'報告寫「疑似菸草暴露」，那阿水伯是不是有抽？',if:'quest:smoke=active',
     say:'這個我不敢說喔。報告是報告，病人自己講的是病人自己講的。病歷上吸菸史那一格，本來就應該填病人自己講的。'},

    // 王醫師, on his clinic mornings: what a population number can and cannot do.
    {id:'smoke.doc.burden',npc:'doctor',ask:'醫師，「抽一包年，多 150 個突變」是什麼意思？',if:'quest:smoke=active',
     say:'那是 2016 年一個研究推估的：從抽菸的量跟突變多少之間的關聯去算，每天一包、抽一年，跟肺細胞平均多出大約 150 個突變有關。重點是，這是一群人的估計，不是每個人量出來的數字，也不是 150 個會讓細胞變成癌的突變。',do:'clue:smoke/burden'},
    {id:'smoke.doc.covariate',npc:'doctor',ask:'醫師，肺癌跟膀胱癌的突變總數，可以直接比嗎？',if:'quest:smoke=active',
     say:'我不會直接比。我會先在同一種組織裡，比抽菸跟不抽菸的人，確認定序的範圍差不多，再看年齡跟檢體的品質。不同的器官，突變的多少本來就不一樣，驗的範圍也可能不一樣，直接比，數字差在哪裡很難講。',do:'clue:smoke/covariate'},
    {id:'smoke.doc.limit',npc:'doctor',ask:'醫師，如果一份樣本只有少數幾個突變，報告要怎麼寫？',if:'quest:smoke=active clue:smoke.report',
     say:'我會請做分析的人拿掉其中幾個，再算一次。如果這樣就換成另一種特徵，表示判讀不穩，也要拿其他可能的特徵組合來比。證據不夠的時候，我寧願報告上寫清楚：目前還分不出來。',do:'clue:smoke/limit'},
    {id:'smoke.doc.closed',npc:'doctor',ask:'醫師，可以請教阿水伯的病情嗎？',if:'quest:smoke=active !clue:smoke.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。他本人同意的話再來。一般的問題我可以回答。'},

    // 怡君: her thesis is about where copying errors pile up, so this is her ground.
    {id:'smoke.yj.context',npc:'yijun',ask:'為什麼連 C 變 A 旁邊的字母都要記？',if:'quest:smoke=active',
     say:'終於有人問到我的本行了！同樣是 C 變成 A，前後的字母不一樣，意思可能就不一樣。六種換法，每一種前面四種、後面四種字母，一共 96 格。我們要比的是整排怎麼分布，不是單看一格。……你的眼睛還沒放空，很好。',do:'clue:smoke/context'},
    {id:'smoke.yj.strand',npc:'yijun',ask:'那些錯字，會偏在 DNA 的哪一邊嗎？',if:'quest:smoke=active clue:smoke/context|clue:smoke/trace',
     say:'會！這個我最喜歡。菸那一型叫特徵 4，它的錯字會偏在其中一股，跟細胞在轉錄的時候——就是讀基因、抄成 RNA 的時候——順便修補受損 DNA 的方式對得上。不過讀那張圖以前，要先確認替換的方向跟兩股的標記，很多人在這裡翻車，包括我。',do:'clue:smoke/strand'},
    {id:'smoke.yj.limit',npc:'yijun',ask:'如果一份樣本裡，只有少數幾個突變呢？',if:'quest:smoke=active clue:smoke/context|clue:smoke/single|clue:smoke/mix',
     say:'那我會拿掉其中幾個點，再算一次。如果這樣就換成另一種特徵，代表判讀不穩，也要拿別的特徵組合來比比看。我寧願在報告上寫清楚，目前還分不出來。硬要給一個答案，比沒有答案還糟。',do:'clue:smoke/limit'},
    {id:'smoke.yj.notes',npc:'yijun',ask:'你書架上，有講這些的東西嗎？',if:'quest:smoke=active !flag:smoke.notesok',
     say:'有，我大學的筆記，藍色那本，你自己去翻。上面有我畫的那張大表，畫得很醜，不准笑。',do:'flag:smoke.notesok'},

    // The conversation that closes the case: 阿水伯 puts his son on the speakerphone.
    {id:'smoke.shui.final',npc:'shui',ask:'阿水伯，你報告的事，我大概問清楚了。',if:'quest:smoke=active facts:smoke>=3 !flag:smoke.shui.cold|trust:shui>=0',
     say:'（阿水伯把手機放在棋盤上，開擴音）阿成，那個調查員要講了，你自己聽。……電話那頭：「你直接講。報告上那些 C 變 A，能不能說我爸抽了多少？」阿水伯瞪著手機，又看看你：「你講。講完我還要下棋。」',
     opts:[
      {t:'研究說抽一包年，肺裡大概多 150 個突變。把報告上的突變總數除以 150，就是阿水伯抽了幾包年。病歷照這個數字填，不用再問他了，他自己也記不清楚。',verdict:'wrong',dec:2},
      {t:'報告上圈的那些 C 變成 A，就是菸留下的記號，一個一個都是。旁邊是什麼字不用管。數一數就知道阿水伯有抽，還抽得不少，病歷照這個寫就對了。',verdict:'wrong',dec:0},
      {t:'要看整份的排法：旁邊是什麼字、偏在哪一股，還要跟同一種組織的人比。像菸，也只能說像，突變少就分不出來。150 是一群人的平均。阿水伯自己抽多少、船上誰抽，要另外問他，分開寫。',verdict:'right',dec:1}
     ]},
    {id:'smoke.nurse.final.cold',npc:'nurse',ask:'美玲姐，阿水伯報告的事，我大概問清楚了。',if:'quest:smoke=active facts:smoke>=3 flag:smoke.shui.cold trust:shui<0',
     say:'阿水伯說他不想再跟你講話。可是那一格還空著，阿成每天打來問。我現在打給阿成，開擴音，你跟他講。阿水伯等一下來量血壓，坐在旁邊，他會聽。……（電話接通）「美玲？那個調查員在喔？好，你講。」',
     opts:[
      {t:'研究說抽一包年，肺裡大概多 150 個突變。把報告上的突變總數除以 150，就是阿水伯抽了幾包年。病歷照這個數字填，不用再問他了，他自己也記不清楚。',verdict:'wrong',dec:2},
      {t:'報告上圈的那些 C 變成 A，就是菸留下的記號，一個一個都是。旁邊是什麼字不用管。數一數就知道阿水伯有抽，還抽得不少，病歷照這個寫就對了。',verdict:'wrong',dec:0},
      {t:'要看整份的排法：旁邊是什麼字、偏在哪一股，還要跟同一種組織的人比。像菸，也只能說像，突變少就分不出來。150 是一群人的平均。阿水伯自己抽多少、船上誰抽，要另外問他，分開寫。',verdict:'right',dec:1}
     ]},

    // Afterwards the village remembers what you said.
    {id:'smoke.after.clear',npc:'shui',ask:'阿水伯，最近身體還好嗎？',if:'flag:smoke.clear',after:true,
     say:'那一格，美玲讓我自己講了。我講了年輕的時候，也講了船上。她一個字一個字寫。……你要下一盤嗎？這次我讓你。'},
    {id:'smoke.after.shaky',npc:'shui',ask:'阿水伯，最近身體還好嗎？',if:'flag:smoke.shaky',after:true,
     say:'阿成還在算。我叫他不要算了，他說他再去問別人。'},
    {id:'smoke.after.wrong',npc:'shui',ask:'阿水伯，最近身體還好嗎？',if:'flag:smoke.wrong',after:true,
     say:'病歷上寫的，跟我講的不一樣。算了，人老了，誰聽你講。'}
  ],
  items:[
    // A rusty biscuit tin by the banyan, used as the chess circle's ashtray.
    {id:'smoke.tin',name:'生鏽的鐵罐',model:'jar',at:'plaza.tree.e',y:.45,if:'quest:smoke=rumor,active',
     say:'榕樹東邊的石椅旁，放著一個生鏽的鐵罐，原本是裝餅乾的。裡面塞滿了菸蒂，有幾根還是新的。阿水伯的棋盤就在旁邊。',
     opts:[
      {t:'記下來',do:'clue:smoke.tin',mins:2},
      {t:'不要碰',do:''}
     ]},
    // 阿水伯's report, at the clinic, opened with his consent.
    {id:'smoke.report',name:'定序報告影本',model:'folder',at:'clinic.records',y:.7,if:'quest:smoke=active flag:smoke.recordsok',
     say:'衛生所的資料夾裡，夾著阿水伯那份定序報告的影本。好幾排「C→A」被紅筆圈起來，備註欄寫著「疑似菸草暴露」。',do:'clue:smoke.report',
     opts:[
      {t:'讀報告最後一頁印好的說明',if:'!clue:smoke/limit',do:'clue:smoke/limit',mins:5,go:'smoke.report.b'},
      {t:'先放回去',do:''}
     ]},
    {id:'smoke.report.b',name:'定序報告影本',model:'folder',noplace:true,
     say:'最後一頁有一段印好的小字：「若樣本突變數不多，可移除少數突變後重新估計；若結果因此改變，表示判讀不穩定，並應比較其他可解釋資料的特徵組合。證據不足時，報告保留不確定性。」'},
    // 怡君's undergraduate notebook on her shelf.
    {id:'smoke.notes',name:'藍色筆記本',model:'notebook',at:'yijun.shelf',y:1.2,if:'quest:smoke=active flag:smoke.notesok',
     say:'怡君書架上一本藍色的筆記本，封面寫著「突變特徵（大三）」，字有點歪，裡面夾了好幾張便利貼。',
     opts:[
      {t:'翻到畫著那張大表的那頁',if:'!clue:smoke/single|!clue:smoke/context',do:'clue:smoke/single clue:smoke/context',mins:8,go:'smoke.notes.b'},
      {t:'翻到寫著「特徵 4」的那頁',if:'!clue:smoke/trace|!clue:smoke/strand',do:'clue:smoke/trace',mins:8,go:'smoke.notes.c'},
      {t:'先放回去',do:''}
     ]},
    {id:'smoke.notes.b',name:'藍色筆記本',model:'notebook',noplace:true,
     say:'第一行寫著：「一個 C→A 認不出兇手！很多過程都會造成它。要累積很多突變，看旁邊的字跟出現的頻率，再跟候選的特徵比。」下面畫了一大張表：六種換法，每一種再分前面、後面各四種字母，一共 96 格。旁邊寫：「比的是整排的分布。」'},
    {id:'smoke.notes.c',name:'藍色筆記本',model:'notebook',noplace:true,
     say:'這一頁寫著：「特徵 4：C→A 特別突出，整體排法跟菸煙致癌物傷害 DNA 後留下的樣子相符。要看完整頻譜＋其他候選特徵！」',
     opts:[
      {t:'讀下面那段畫了星號的',do:'clue:smoke/strand',mins:5,go:'smoke.notes.d'},
      {t:'先放回去',do:''}
     ]},
    {id:'smoke.notes.d',name:'藍色筆記本',model:'notebook',noplace:true,
     say:'「特徵 4 有轉錄股別偏差 → 跟轉錄時順便修補受損 DNA 的方式相符。讀圖前先確認替換方向跟股別標記！！」旁邊畫了一個翻車的小人。'},
    // An old popular-science magazine in the reading-room cabinet.
    {id:'smoke.mag',name:'舊科普雜誌',model:'journal',at:'hall.shelf',y:1.62,if:'quest:smoke=active tool:key.hall',
     say:'玻璃櫃中層有一疊舊的科普雜誌。其中一本的封面是一根點著的菸，標題寫著：〈菸在 DNA 上留下的指紋〉。',
     opts:[
      {t:'讀研究是怎麼做的',if:'!clue:smoke/study|!clue:smoke/tissue|!clue:smoke/burden',do:'clue:smoke/study clue:smoke/tissue',mins:10,go:'smoke.mag.b'},
      {t:'讀講「特徵 4」的那一頁',if:'!clue:smoke/trace|!clue:smoke/mix',do:'clue:smoke/trace',mins:10,go:'smoke.mag.c'},
      {t:'先放回去',do:''}
     ]},
    {id:'smoke.mag.b',name:'舊科普雜誌',model:'journal',noplace:true,
     say:'文章說，2016 年的研究分析了 5,243 件癌症檢體，好幾種跟吸菸有關的癌症都有，比較吸菸跟沒吸菸的人，突變的多少跟種類。跟吸菸有關的突變過程，每個器官不一樣；特徵 4 主要出現在直接碰到菸煙的組織長出來的癌症，全部混在一起分析，可能就看不出這個差別。',
     opts:[
      {t:'讀旁邊的小方框',do:'clue:smoke/burden',mins:5,go:'smoke.mag.b2'},
      {t:'先放回去',do:''}
     ]},
    {id:'smoke.mag.b2',name:'舊科普雜誌',model:'journal',noplace:true,
     say:'小方框的標題是「一包年，150 個？」內文說，研究從暴露的量跟突變多少的關聯推估：每天一包、抽一年，跟肺細胞平均多出大約 150 個突變有關。最後一行加粗：這是群體的估計，不是每個人實際量出來的，也不是 150 個會讓細胞變成癌的突變。'},
    {id:'smoke.mag.c',name:'舊科普雜誌',model:'journal',noplace:true,
     say:'這一頁畫著一排長條圖，C→A 那幾根特別高。圖說寫：特徵 4 整體的排法，跟菸煙裡的致癌物把 DNA 弄傷以後留下的樣子相符；要同時看完整的頻譜，還有其他可能的特徵。',
     opts:[
      {t:'讀下一段',do:'clue:smoke/mix',mins:5,go:'smoke.mag.c2'},
      {t:'先放回去',do:''}
     ]},
    {id:'smoke.mag.c2',name:'舊科普雜誌',model:'journal',noplace:true,
     say:'下一段寫，吸菸的人裡面，有些癌症還另外多了 APOBEC 相關的突變特徵，或是一種叫「類時鐘」的突變特徵。作者說，這可能是間接的過程；只靠相關，不能指定每一個突變是從哪裡來的。'},
    // 怡君's laptop and her school's journal access.
    {id:'smoke.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:smoke=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫。桌面上還有一個檔案，叫「比之前先檢查」。',
     opts:[
      {t:'搜尋 2016 年吸菸和突變特徵的研究',if:'!clue:smoke/study|!clue:smoke/trace|!clue:smoke/strand|!clue:smoke/burden',do:'clue:smoke/study',mins:15,go:'smoke.laptop.a'},
      {t:'搜尋 2020 年那份突變特徵的大型圖譜',if:'!clue:smoke/archive',do:'clue:smoke/archive',mins:15,go:'smoke.laptop.b'},
      {t:'打開「比之前先檢查」那個檔案',if:'!clue:smoke/denominator|!clue:smoke/covariate',do:'clue:smoke/denominator clue:smoke/covariate',mins:10,go:'smoke.laptop.c'},
      {t:'先關掉',do:''}
     ]},
    {id:'smoke.laptop.a',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'2016 年的研究，分析了 5,243 件癌症檢體，涵蓋好幾種跟吸菸有關的癌症，比較吸菸和沒吸菸的人，突變的多少和特徵。',
     opts:[
      {t:'讀特徵 4 那一段',if:'!clue:smoke/trace|!clue:smoke/strand',do:'clue:smoke/trace',mins:10,go:'smoke.laptop.a2'},
      {t:'讀每包年那一段',if:'!clue:smoke/burden',do:'clue:smoke/burden',mins:10,go:'smoke.laptop.a3'},
      {t:'先關掉',do:''}
     ]},
    {id:'smoke.laptop.a2',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'特徵 4 裡，C→A 那一類特別突出，整體的排法跟菸煙致癌物傷害 DNA 以後留下的模式相符。作者也寫，要同時檢查完整的頻譜和其他候選特徵。',
     opts:[
      {t:'讀股別那張圖',do:'clue:smoke/strand',mins:10,go:'smoke.laptop.a4'},
      {t:'先關掉',do:''}
     ]},
    {id:'smoke.laptop.a4',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'圖上兩股的長條高低不一樣：特徵 4 有轉錄股別的偏差，跟細胞在轉錄時修補受損 DNA 的方式相符。圖說提醒，讀之前要先確認替換的方向和股別的標記。'},
    {id:'smoke.laptop.a3',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'這一段從暴露量和突變多少的關聯推估：每天一包、持續一年，跟肺細胞平均多出大約 150 個突變有關。這是群體層次的估計，不是每個人實際量到的，也不是 150 個驅動癌症的突變。'},
    {id:'smoke.laptop.b',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'2020 年的跨癌別研究，收了 4,645 份全基因體和 19,184 份外顯子的定序資料。這是另一份參考圖譜，不能跟 2016 年的吸菸研究直接合在一起數。'},
    {id:'smoke.laptop.c',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'怡君自己打的清單：「一、外顯子只驗到編碼區附近，全基因體驗全部，原始突變數的分母不一樣；要先限定兩邊都驗得到的區域，或校正能偵測的長度跟三個字母一組的組成。二、同一種組織、同樣的定序範圍裡，先比抽菸跟不抽菸的人，再看年齡跟檢體品質。不同器官的突變數不要直接比！」'}
  ],
  // The professor: what the partner wants to hear about the report, the studies to look into, and
  // the mechanism the two of them have to be able to state. The records infer the mechanism from the
  // pattern of the changes, so the claim stays an inference, and it never counts one man's cigarettes.
  lab:{
    open:{say:'阿水……那個在榕樹下下棋的？阿水伯。……肺？你從頭講，講你聽到的，不要講你猜的。報告上圈了什麼，誰算了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'report',ask:'阿水伯的報告上，用紅筆圈了好幾排 C 變成 A，備註寫「疑似菸草暴露」。',if:'clue:smoke.report',
       say:'C 變成 A。……「疑似」兩個字，是誰寫的？寫的人知道他在榕樹下坐了幾十年、旁邊的人抽什麼嗎？我不知道。先別急著讀紅圈，先弄清楚那張紙到底能說什麼、不能說什麼。'},
      {id:'son',ask:'阿成把報告上的突變總數除以一百五十，說這就是他爸抽了幾包年。',if:'clue:smoke.son',
       say:'除以一百五十。……這個數字我聽過，可是它是怎麼來的、能不能這樣用，我不憑記憶講。我只知道一件事：從一群人身上算出來的數字，拿來除一個人，要非常小心。先釘上去，打個問號。'},
      {id:'boat',ask:'阿水伯說，他自己有沒有抽，跟船上別人在旁邊抽，是兩件事。',if:'clue:smoke.boat',
       say:'他說得對。這兩件事要分開問、分開寫；報告上的字母，不能拿來替他填病歷。……他這麼說？我還以為他只會說「嗯」。',do:'clue:smoke/patient'},
      {id:'uncle',ask:'阿成拿他叔叔膀胱癌的突變數來比，說阿水伯抽得比較兇。',if:'clue:smoke.uncle',
       say:'肺跟膀胱？……不能這樣比。要先在同一種組織裡，比抽菸跟不抽菸的人，確認定序的範圍差不多，再看年齡跟檢體的品質。不同的器官，突變的多少本來就不一樣，驗的範圍也可能不一樣。這樣直接比，數字差在哪裡，誰也講不清楚。',do:'clue:smoke/covariate'},
      {id:'tin',ask:'榕樹下有個鐵罐，塞滿了菸蒂。阿水伯天天在旁邊下棋。',if:'clue:smoke.tin',
       say:'嗯。這就是他說的兩件事：他自己抽的，跟旁邊的人抽的。那個鐵罐是線索，可是是哪一種線索，要想清楚。……茶要不要？我再泡一壺。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是「那張紙能說出阿水伯什麼」，不是「抽菸好不好」。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。阿水伯那張紙，我們還缺哪一塊？'],
    designs:[
      {id:'smokers',t:'找很多吸菸跟不吸菸的人的腫瘤，同一種器官放在一起比，看吸菸的人多了哪一種錯字。',err:'smoke.err.prof',
       say:'這個有人做過，2016 年。我記得……他們看了五百多件檢體吧。我記性不好，原文調出來再說，數字以原文為準。',
       result:'原文來了。我記錯了，不是五百多件，是 5,243 件，好幾種跟吸菸有關的癌症都有。他們把吸菸跟沒吸菸的人分開，比腫瘤裡突變有多少、常見的是哪幾種。還有一件重要的：跟吸菸有關的突變過程，每個器官不一樣。特徵 4 主要出現在直接碰到菸煙的組織長出來的癌症；全部混在一起比，這個差別可能就看不出來了。',
       do:'clue:smoke/study clue:smoke/tissue'},
      {id:'count',t:'把阿水伯報告上的 C 變成 A 一個一個數出來，數越多，就表示抽越多。',
       say:'數字母。……我先不說好不好，我去問做這個的老同事。',
       result:'他回信的第一句是：「一個 C 變成 A，你認得出是誰寫錯的嗎？」認不出來。好幾種不同的過程，都會把 C 變成 A。要很多個突變累積起來，看它們旁邊是什麼字、各自出現得多不多，才能拿來跟幾種可能的特徵比。一個一個數，數得再多，也只是在數同一種錯字，說不出是誰造成的。這個設計不能用。',
       do:'clue:smoke/single'},
      {id:'context',t:'把每個 C 變成 A 前後的字母也記下來，排成一整張表，看整排的分布像哪一種。',if:'flag:smoke.res.count|flag:smoke.res.smokers|clue:smoke/single|clue:smoke.report',
       say:'這才像話。我請以前做定序的學生幫我看。',
       result:'學生回信了。六種換法，每一種再分前面四種、後面四種字母，一共 96 格，要比的是整排的分布。菸的那一型叫特徵 4：裡面 C 變成 A 特別突出，整體的排法，跟菸煙裡致癌的東西把 DNA 弄傷以後留下的樣子對得上。他也提醒：要把整張頻譜看完，還要看看其他可能的特徵，不能看到 C 變 A 就停。',
       do:'clue:smoke/context clue:smoke/trace'},
      {id:'strand',t:'看那些錯字偏在 DNA 的哪一股：是細胞正在讀的那一股，還是另一股。',if:'flag:smoke.res.context|clue:smoke/trace|clue:smoke/context',
       say:'你這個問題，問到修補了。我寫信問一個做 DNA 修補的老朋友。',
       result:'老朋友回信了。特徵 4 有一個股別的偏差：突變不是兩股一樣多，偏在其中一邊。這跟細胞在轉錄的時候——就是讀基因、抄成 RNA 的時候——順便修補受損 DNA 的方式對得上。他還交代：讀那張圖以前，先確認替換的方向跟兩股的標記，標反了，結論就跟著反了。',
       do:'clue:smoke/strand'},
      {id:'divide',t:'把報告上的突變總數除以 150，算出阿水伯抽了幾包年。',if:'clue:smoke.son',
       say:'阿成的算法。……我先不說好不好，我去問那個 150 是怎麼算出來的。',
       result:'問到了。150 是 2016 年那個研究，從抽菸的量跟突變多少的關聯推估出來的：每天一包、抽一年，跟肺細胞平均多出大約 150 個突變有關。這是一群人的估計，不是每個人量出來的數字，也不是 150 個會讓細胞變成癌的突變。拿它去除一個人的總數，等於拿全班的平均去猜一個學生考幾分。這個設計，回答不了阿成的問題。',
       do:'clue:smoke/burden'},
      {id:'merge',t:'把另一個更大的基因體資料庫也併進來，數量越多，算得越準。',
       say:'越多越準……這句話我聽過很多次。我去問管資料庫的人。',
       result:'管資料庫的人回我：2020 年那個跨癌別的研究，收了 4,645 份全基因體、19,184 份外顯子的定序資料。那是另一份參考圖譜，不能跟 2016 年的吸菸研究直接加在一起數。外顯子只驗到編碼區附近，全基因體驗的是全部，原始突變數的分母不一樣；要比，得先限定兩邊都驗得到的區域，或者把能偵測的長度、三個字母一組的組成校正過。比之前，還要先在同一種組織、同樣的定序範圍裡，比抽菸跟不抽菸的人，再看年齡和檢體的品質。直接併，只會把差別混在一起。',
       do:'clue:smoke/archive clue:smoke/denominator clue:smoke/covariate'},
      {id:'diesel',t:'查查看漁船的柴油煙，是不是也會讓肺裡出現 C 變成 A。',
       say:'柴油……港邊的人都這樣講。好吧，我問問看。',
       result:'我問了兩個人，兩個都說，用我們手上的東西回答不了這一題。我不知道，也不想替他們猜。再說，我們要回答的是：那張紙說不說得出阿水伯什麼。柴油有沒有關係，都回答不了這一題。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'我想我可以說說，研究是怎麼把那種 C 變 A 的樣子，跟菸連在一起的。',
      if:'facts:smoke>=4',
      say:'好，你說。阿成只想要一個數字，阿水伯只想要有人問他一句。那種樣子，研究是怎麼跟菸連起來的？能說到哪裡？……想清楚再說。說錯了，病歷上那一格就照你的話填了。',
      needs:'clue:smoke/trace clue:smoke/strand flag:smoke.res.context|flag:smoke.res.strand|flag:smoke.res.smokers',
      opts:[
        {t:'菸的傷害每個器官都一樣，研究說一包年多 150 個，把阿水伯的總數除下去，就是他抽了幾包年。',
         no:'不對。跟吸菸有關的突變過程，每個器官不一樣。那個 150 是一群人的估計，從抽菸的量跟突變多少的關聯推出來的，不是每個人量出來的，也只講肺。拿它除一個人的總數，病歷上就多了一個沒人量過的數字。'},
        {t:'研究裡菸的那一型，是致癌的東西把 DNA 弄傷留下的一整排樣子，C 變成 A 特別多，還偏在其中一股，跟細胞邊讀基因邊修補對得上。這是從樣子推回去的；阿水伯的報告像不像，要另外看整張。',right:true},
        {t:'報告上每一個 C 變成 A，都是一根菸留下的。菸直接把 C 換成 A，數得越多，就是抽得越多。',
         no:'不對。好幾種過程都會把 C 變成 A，一個認不出是誰寫錯的。要很多個累積起來，看旁邊的字和出現的頻率，才能跟可能的特徵比。你這樣講，阿成明天就去數紅圈了。'}
      ],
      ok:'……對。就是這樣。特徵 4 那一整排樣子，跟菸裡的東西把 DNA 弄傷、細胞邊讀邊修的過程對得上；可是那是從錯字的樣子推回去的，沒人親眼看到它發生。阿水伯那張紙像不像，要看整張、跟同一種組織比；他自己抽了多少，字母不會告訴你，要問他本人。',
      thin:'方向是對的。可是你拿什麼說服我？那一排的樣子、偏在哪一股，你總有一件說不出根據，我們親手查過的東西也還太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：研究裡的特徵 4，是菸煙裡致癌的東西把 DNA 弄傷後留下的一整排樣子，C 變成 A 特別突出；這些錯字偏在其中一股，跟細胞轉錄時順便修補受損 DNA 的方式對得上。這是從錯字的樣子推回去的，不是親眼看到它發生；阿水伯的報告是不是這個樣子，要另外看完整的排法。'
    },
    after:{
      clear:'阿水伯那根圖釘，我換成綠色的了。他的病是不是菸造成的，我不知道，我們也沒有證明。我們弄清楚的，是那張紙能說什麼、不能說什麼。他現在看到我，會點一下頭。這在榕樹下，算很大的禮了。',
      shaky:'阿水伯那根，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。阿成要是再問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'阿水伯那件事，我想了好幾個晚上。我們讓一張紙替一個人回答了，這是最不該犯的錯。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'電話那頭安靜了一下。阿成才開口：「所以那張紙說得出『像』，說不出『幾包』。」阿水伯哼了一聲，把手機拿起來：「我自己跟你講。年輕的時候……」他講了很久，你第一次聽他一口氣講那麼多話。美玲後來說，那一格，她等阿水伯自己來講。',
    shaky:'阿成在電話那頭說：「你講的好像有道理，可是你說的那些，是醫生說的，還是你自己想的？」阿水伯沒說話，把棋子一顆一顆擺回去。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿成在電話那頭鬆了一口氣：「我就說吧，一個一個都是菸。」隔天，美玲在阿水伯的紀錄上寫了「重度吸菸」。阿水伯從此不在榕樹下跟你點頭了。後來王醫師看到那份紀錄，問美玲：只看一個 C 變成 A，認得出是誰造成的嗎？她答不出來。',
      2:'阿成拿計算機按了一陣子，報了一個數字，比阿水伯這輩子買過的菸還多。那個數字就這樣寫進了衛生所的紀錄。過了幾天，怡君聽說了，皺起眉頭：「那個 150 是一群人的平均，而且是肺的，拿來除一個人的總數……」阿水伯沒有再提這件事，只是棋下得更兇了。'
    }
  }
});
