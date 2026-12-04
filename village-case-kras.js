// 一張說有，一張說沒有: 阿旺's wife 阿枝 has colon cancer. Her tissue before treatment showed no KRAS
// change, her blood later showed several, and her newest blood test shows none, so she wants the old
// drug again. Facts come from the KRAS resistance case (PMID 22722843); villagers only paraphrase them.
Village.addCase({
  id:'kras',source:'22722843',title:'一張說有，一張說沒有',giver:'wang',
  // Publication years villagers mention, checked against PubMed: 22722843 (2012), 35915157 (2022).
  years:['2012','2022'],
  teaser:'種田的阿旺每天傍晚都去土地公廟拜很久。他太太阿枝的報告，一張說有、一張說沒有，醫生又在問她要不要再打以前那種針。',
  lead:'種田的阿旺，聽說他太太的報告一張說有、一張說沒有。',
  rumors:[
    {from:['zhong','xiong','kun'],say:'最近都沒看到阿旺的太太阿枝。聽說她生病，腸子那邊的，在市區打一種很貴的針。打一打又不行了……現在又說要再打同一種。沒效的藥再打一次？這我就不懂了。'},
    {from:['keeper','tu','chief'],say:'阿旺最近每天下午四點多，就跑去田頭的土地公廟，一拜就拜好久。以前他是初一十五才拜的。我問他，他說他太太的報告，一張說有、一張說沒有，他不知道要信哪一張，只好去問土地公。'},
    {from:['lan','ae','zhu'],err:'kras.err.induce',say:'阿枝之前來我店裡坐，跟我講了很久。她說醫院抽她的血，驗出好幾種壞掉的基因，是那個針打出來的。打針打到基因都壞掉，你說可不可怕？我是聽她講的啦，我也不懂。'}
  ],
  clues:{
    'kras.wife':'阿旺的太太阿枝得了大腸癌，在市區的醫院治療。她打過一種針，有效了一陣子，後來又變壞了。',
    'kras.tissue':'阿枝開始打針以前切下來的那塊組織，報告寫沒有驗到 KRAS 的變化。',
    'kras.several':'打針打了一段時間以後，醫院抽阿枝的血，報告上出現好幾種 KRAS 的變化。',
    'kras.negative':'阿枝後來換過別的治療。最近醫生在考慮讓她再打以前那種針，先抽了一次血，這次報告寫「沒驗到」。阿枝覺得那個藥又能用了。',
    'kras.consent':'阿旺（或阿枝）同意你替他們去問衛生所的人阿枝的事。',
    'kras.clip':'你沒問王醫師，就用手機把他講的話錄了下來。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'kras.err.prof':'kras/cohort','kras.err.induce':'kras/timing','kras.err.negative':'kras/quality','kras.err.four':'kras/lineage',
    'kras.err.thirty':'kras/resp','kras.err.compare':'kras/comparison','kras.err.clip':'kras/counsel'},
  nodes:[
    // How the case opens: 阿土伯 points you there, or enough talk reaches you first.
    {id:'kras.tu.send',npc:'tu',ask:'阿土伯，阿旺伯最近還好嗎？',if:'quest:kras=rumor rumors:kras>=1',
     say:'阿旺喔，我們國小同班，坐隔壁。他這個人有事都悶著，田照樣顧，話越來越少。他太太阿枝的事，他只跟土地公講。你有空去田裡找他，下午四點多他都在土地公那邊。不要一開口就問病喔，先問他稻子。',do:'flag:kras.sent'},
    {id:'kras.wang.open',npc:'wang',ask:'阿旺伯，我聽說阿枝姐的事了。',if:'quest:kras=rumor rumors:kras>=2|flag:kras.sent',
     say:'……你也聽說了喔。村子小，什麼都傳得快。我太太阿枝，腸子那邊的癌，在市區醫院看。之前打一種針，有效一陣子，後來又不行了。醫生說，打針以前切的那塊肉，驗起來沒有那個什麼 KRAS；後來抽血，又驗到好幾種。現在換過別的藥了，醫生又問她要不要再打以前那種針，先抽一次血，這次又說沒驗到。一張說沒有，一張說有，一張又說沒有……到底要信哪一張？',
     do:'clue:kras.wife clue:kras.tissue clue:kras.several clue:kras.negative',
     opts:[
      {t:'那幾張是不同時間驗的，先不要急著說誰錯。我幫你一張一張問清楚。',do:'quest:kras=active trust:wang+1',go:'kras.wang.open2'},
      {t:'阿旺伯，你先坐。田裡的水我幫你看一下，我們慢慢講。',do:'quest:kras=active trust:wang+1',go:'kras.wang.open3'},
      {t:'沒效的藥再打一次，醫院是不是想多賺一點？',do:'quest:kras=active trust:wang-1',go:'kras.wang.hurt'}
     ]},
    {id:'kras.wang.open2',npc:'wang',say:'好啦，你們讀書人比較會問。阿枝自己講得比我清楚，她說：那塊肉是打針以前切的，這管血是後來抽的，中間這段時間，腫瘤到底變了什麼？一管血，又看得到多少？她要我問，我哪會問。',do:'clue:kras/history'},
    {id:'kras.wang.open3',npc:'wang',say:'……水是剛好啦，你不要亂放。你坐。阿枝這次聽到「沒驗到」，第一個念頭就是，那個藥又能用了。可是她又問我：這次到底驗了哪些東西？跟她差不多的人，打了以後，有幾個腫瘤真的縮小？我答不出來。',do:'clue:kras/meaning clue:kras.negative'},
    {id:'kras.wang.hurt',npc:'wang',say:'……醫院賺不賺錢我不知道。我只知道她每次進城看醫生，天還沒亮就要出門。你講這種話，是要我叫她不要打？',
     opts:[
      {t:'不是，我是怕她白受苦。我去幫你們問清楚。',do:'trust:wang+1',go:'kras.wang.open2'},
      {t:'我只是講出大家心裡想的。',do:'trust:wang-1 flag:kras.wang.cold',go:'kras.wang.cold'}
     ]},
    {id:'kras.wang.cold',npc:'wang',say:'大家心裡想什麼，我管不著。我要去看水了。'},

    // 阿旺 repeats what he and his wife believe, half right at best.
    {id:'kras.wang.induce',npc:'wang',ask:'阿旺伯，你覺得血裡那些 KRAS 是怎麼來的？',if:'quest:kras=active !flag:kras.wang.cold',err:'kras.err.induce',
     say:'還用問？打針以前沒有，打了幾個月就有。一定是那個針太毒，把她的基因打壞了。我那時候就跟她說不要打，她不聽。',
     opts:[
      {t:'這我還不確定，我去問懂的人。',do:''},
      {t:'聽起來是這樣，那個針真的太毒了。',do:'flag:kras.agreed'}
     ]},
    {id:'kras.wang.negative',npc:'wang',ask:'這次抽血沒驗到，你們怎麼想？',if:'quest:kras=active !flag:kras.wang.cold',err:'kras.err.negative',
     say:'她說沒驗到，就是好了一半，那個藥又能用了。我也覺得啦，沒驗到就是沒有嘛，不然驗那個要做什麼？醫生講話都留一手，我們自己要會想。',do:'clue:kras.negative'},
    {id:'kras.wang.prof',npc:'wang',ask:'這件事，你有找誰商量過嗎？',if:'quest:kras=active',
     say:'商量？我只會跟土地公商量。……喔，那個羊教授，路尾養一隻羊的，前幾天走到田頭來，問我種了幾年田、田裡噴什麼藥，一句一句寫在本子上。我還以為是農會派來的。讀書人跟讀書人比較講得來，你去找羊教授問問看。',do:'flag:prof.known flag:hint.yang'},
    {id:'kras.wang.consent',npc:'wang',ask:'我想去衛生所問阿枝姐的事，可以嗎？',if:'quest:kras=active trust:wang>=1 !flag:kras.wang.cold !clue:kras.consent',
     say:'衛生所的美玲喔？她每個月都來家裡幫阿枝量血壓。你去問，說我說可以。王醫師也可以，他人很好，就是講話很快。問完講給我聽，講我聽得懂的。',do:'clue:kras.consent'},
    {id:'kras.wang.record',npc:'wang',ask:'阿枝姐自己，有沒有想聽醫生怎麼講？',if:'quest:kras=active !flag:kras.wang.cold',
     say:'她想啊。可是坐公車進城一趟一個多鐘頭，她不想再多跑一趟。衛生所的王醫師一個禮拜來三個早上……你去問他的時候，用手機錄起來給她聽好不好？我轉述都轉錯，她就罵我。',do:'flag:kras.recordask'},
    {id:'kras.wang.play',npc:'wang',ask:'阿旺伯，王醫師講的，我錄下來了。',if:'quest:kras=active flag:kras.recorded|flag:kras.recordok !flag:kras.wang.cold',
     say:'真的喔！你傳給我，我晚上放給她聽。她那個人，聽到喜歡的那一句，就會一直倒回去聽那一句。',do:'flag:kras.played trust:wang+1'},
    // Agreeing too early comes back once the facts arrive.
    {id:'kras.wang.backtrack',npc:'wang',force:true,if:'flag:kras.agreed clue:kras/timing',
     say:'欸，我問你。你上次說，是那個針把她打壞的。我回去跟阿枝講，她哭了一整晚，說是她自己堅持要打，是她害了自己。你現在問到的，還是一樣嗎？',
     opts:[
      {t:'我上次講太快了，對不起。第一次驗到的時候，不一定是它出現的時候。',do:'trust:wang-1'},
      {t:'我也是聽人家說的，不能怪我啦。',do:'trust:wang-2'}
     ]},

    // Other villagers, each with a piece or a garbled version of one.
    {id:'kras.xiong.four',npc:'xiong',ask:'阿雄，你跟阿旺伯熟嗎？',if:'quest:kras=active',err:'kras.err.four',
     say:'熟啊，以前他田裡忙完，常來港邊幫我拉網。他太太的事喔……他說醫院驗出她血裡有好幾種壞掉的基因。好幾種，那不就是肚子裡長了好幾顆？一顆一種嘛。唉，我不懂啦，我只懂魚。'},
    {id:'kras.zhong.thirty',npc:'zhong',ask:'阿忠，阿旺伯有跟你講阿枝姐的事嗎？',if:'quest:kras=active',err:'kras.err.thirty',
     say:'有啦，他來拍賣場坐了一下，什麼都沒買。他說醫生講，像阿枝這樣再打，有三成的人會好。三成耶，十個裡面三個會好，比我們喊價喊中的機率還高。我叫他不要想太多。'},
    {id:'kras.kun.compare',npc:'kun',ask:'阿坤伯，你去市區醫院，有聽過「先抽血再打針」這種事嗎？',if:'quest:kras=active',err:'kras.err.compare',
     say:'有啊！我上個月去拿藥，候診的時候聽隔壁兩個人在講。說現在都先抽血挑過再打，比以前直接打好太多了，醫生都證明過了。我是聽來的啦，不過他們講得很肯定，還一邊剝茶葉蛋。'},

    // 藥師阿凱: the drug in general.
    {id:'kras.kai.drug',npc:'kai',ask:'阿凱，大腸癌打的那種擋 EGFR 的針，你知道嗎？',if:'quest:kras=active',
     say:'你說 panitumumab 那一類喔，那是醫院打的，我這裡沒有。它是去黏住一個叫 EGFR 的東西，像把大門擋住。可是 KRAS 在門後面，在下游。有些細胞的 KRAS 自己一直開著，門擋住了，叫細胞長大的訊號還是照樣往裡面傳。打針的時候，這種細胞就有機會留下來、變多。所以醫院才會去驗 KRAS。',do:'clue:kras/drug'},

    // 美玲 the nurse: home visits, the phone call for consent, and the home-visit file.
    {id:'kras.nurse.call',npc:'nurse',ask:'美玲姐，可以幫我問阿枝姐，願不願意讓我問她的事嗎？',if:'quest:kras=active !clue:kras.consent',
     say:'好啊，我本來就要打給她，問她這禮拜血壓量了沒。……（美玲講了一陣子）她說好。她說：「叫那個調查員問清楚一點，阿旺講的我都聽不懂。」',do:'clue:kras.consent trust:nurse+1'},
    {id:'kras.nurse.entry',npc:'nurse',ask:'醫院為什麼要在再打之前，先抽一次血？',if:'quest:kras=active clue:kras.consent',
     say:'阿枝的情況我知道一點，我每個月去她家量血壓。醫生跟她說過，有一個試驗就是這樣做的：收的是以前打這種針有效、後來惡化、中間也做過別的治療的人，要考慮再打之前，才用當下的血篩一次。醫生還特別講，這跟以前一路抽血追蹤的那批病人，是兩個不同的研究。',do:'clue:kras/entry'},
    {id:'kras.nurse.records',npc:'nurse',ask:'衛生所有阿枝姐的資料嗎？我可以看嗎？',if:'quest:kras=active clue:kras.consent !flag:kras.recordsok',
     say:'有，家訪的資料夾，醫院寄來的影本都夾在裡面。阿枝說可以，那你就看，在後面的資料櫃。看完放回去，不要拍照喔。',do:'flag:kras.recordsok'},
    {id:'kras.nurse.guess',npc:'nurse',ask:'美玲姐，你覺得阿枝姐再打一次，會有效嗎？',if:'quest:kras=active',
     say:'這個我不敢說喔。我們衛生所只量血壓、看藥有沒有按時吃。打了有沒有效，要問醫生，不要問護理師。'},

    // 王醫師, on his clinic mornings: general answers freely, 阿枝 only with consent.
    {id:'kras.doc.drug',npc:'doctor',ask:'醫師，打 EGFR 的針，為什麼要去驗 KRAS？',if:'quest:kras=active !flag:kras.docwary',
     say:'EGFR 在上游，像大門。panitumumab 是把大門擋住。可是有些細胞的 KRAS 已經活化了，它在門後面，訊號照樣往下送，叫細胞長。打針的時候，這種細胞就有機會留下來、變多。所以要驗 KRAS。',do:'clue:kras/drug'},
    {id:'kras.doc.lineage',npc:'doctor',ask:'醫師，一管血裡驗到好幾種 KRAS，知道各自是從哪裡來的嗎？',if:'quest:kras=active clue:kras.several|clue:kras/four !flag:kras.docwary',
     say:'不知道。血是把身體各個地方放出來的 DNA 混在一起。看得到好幾種，可以說抗藥的細胞不只一種；可是沒辦法從這管血指出，哪一種是哪個病灶、哪一群細胞來的。',do:'clue:kras/lineage'},
    {id:'kras.doc.trial',npc:'doctor',ask:'醫師，同一種針再打一次，有人研究過嗎？',if:'quest:kras=active !flag:kras.docwary',
     say:'有一個第二期的試驗，叫 CHRONOS，2022 年發表的。收的是以前打抗 EGFR 的藥有反應、後來惡化、又做過別的治療的人，要再打之前先抽血篩。最後照試驗打藥的 27 個人裡，8 個腫瘤部分縮小，6 個確認過、2 個沒確認；另外 9 個穩定超過 4 個月。照他們的定義，反應率 30%，疾病控制率 63%。「反應」是腫瘤縮小，不是病好了。',do:'clue:kras/entry clue:kras/resp'},
    {id:'kras.doc.compare',npc:'doctor',ask:'所以先抽血挑人，比不抽血、隔一段時間就再打來得好嗎？',if:'quest:kras=active clue:kras/resp|flag:kras.res.chronos !flag:kras.docwary',
     say:'這個還不知道。那個試驗只有一組，大家都是篩過才打的，沒有人被分到「只看時間就決定」那一組，兩種做法沒有直接比過。它能說的，是篩過以後，確實有一部分人有反應。要比哪一種挑人的方法活得比較久、過得比較好，要有對照組的研究。',do:'clue:kras/comparison'},
    {id:'kras.doc.closed',npc:'doctor',ask:'醫師，可以請教阿旺伯太太阿枝的事嗎？',if:'quest:kras=active !clue:kras.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。她本人或家屬同意的話再來。一般的問題我可以回答。'},
    // The recording shortcut starts here: 阿旺 asked for a recording, and the doctor was not asked.
    {id:'kras.doc.counsel',npc:'doctor',ask:'醫師，阿枝姐同意我來問了。她這次抽血沒驗到，該怎麼跟她講？',if:'quest:kras=active clue:kras.consent !flag:kras.docwary',
     say:'她不是我的病人，我只講一般怎麼說明。你等一下，我想一想怎麼講比較清楚。',
     opts:[
      {t:'好，我專心聽。',go:'kras.doc.counsel2'},
      {t:'（把口袋裡的手機悄悄按下錄音）',if:'flag:kras.recordask',do:'flag:kras.recorded clue:kras.clip',go:'kras.doc.counsel2'},
      {t:'醫師，她不方便來衛生所。我可以把您等一下講的錄下來給她聽嗎？',if:'flag:kras.recordask',go:'kras.doc.askrec'}
     ]},
    {id:'kras.doc.askrec',npc:'doctor',say:'……一般的說明可以錄。可是你要整段給她聽，不要剪，也跟她講，我不是她的主治醫師，我講的不是她的處方。',do:'flag:kras.recordok',
     opts:[{t:'好，我會整段給她聽。',do:'trust:doctor+1',go:'kras.doc.counsel2'}]},
    {id:'kras.doc.counsel2',npc:'doctor',
     say:'我會說：這次血裡，沒驗到我們找的那幾種變化；也要跟她講，這種檢體有它的限制。試驗裡有些人在這種情況下再打，腫瘤有縮小。可是光憑她這一份報告，還沒辦法預測她會不會是其中一個。我不會跟她說「會好」，也不會說「沒用」。',do:'clue:kras/counsel'},
    // A clipped recording travels faster than the whole one.
    {id:'kras.doc.clipped',npc:'doctor',force:true,if:'flag:kras.recorded flag:kras.played !flag:kras.owned',
     say:'……我問你一件事。有人傳了一段錄音給我，是我在衛生所講話的聲音，在村子裡的群組傳來傳去，前後都剪掉了，只剩一句「有些人再打，腫瘤有縮小」。阿蘭還跑來問我，是不是我說阿枝打了會好。那天診間只有你。是你錄的嗎？',
     opts:[
      {t:'是我錄的。對不起，我應該先問您。',do:'trust:doctor-2 flag:kras.owned',go:'kras.doc.forgive'},
      {t:'不是我，可能是外面候診的人錄的。',do:'trust:doctor-2 flag:kras.owned flag:kras.docwary flag:kras.lied',go:'kras.doc.wary'}
     ]},
    {id:'kras.doc.forgive',npc:'doctor',say:'……你肯講就好。我說的話剪一半，意思就整個反過來了。下次要錄，先問我。我講的是一般的情況，不是她的處方。'},
    {id:'kras.doc.wary',npc:'doctor',say:'好吧。那以後我在這裡講話，要小心一點了。不好意思，外面還有病人。'},
    {id:'kras.lan.clip',npc:'lan',ask:'阿蘭姐，最近有聽到阿枝姐的消息嗎？',if:'quest:kras=active flag:kras.recorded flag:kras.played',err:'kras.err.clip',
     say:'有啊！有人傳一段錄音到我們的群組，是王醫師的聲音喔，說「有些人再打，腫瘤有縮小」。阿枝的妹妹說，醫生都這樣講了，阿枝再打就會好。你看，醫生自己說的，還有錄音。'},

    // 怡君, briefly: what a blood test can and cannot see.
    {id:'kras.yj.timing',npc:'yijun',ask:'第一次在血裡驗到 KRAS，是不是那時候才突變的？',if:'quest:kras=active clue:kras.several|clue:kras/series',
     say:'不一定喔。你想像魚塭裡有幾隻很小的魚苗，你用網子撈，撈不到，不代表沒有，是太少了。等牠們長大變多，才撈得到。那個研究就是從血裡訊號變多的軌跡往回推，說打針以前就有一小群抗藥的細胞，跟資料是對得上的。不過那是模型推出來的，沒有人親眼看到喔。',do:'clue:kras/timing'},
    {id:'kras.yj.quality',npc:'yijun',ask:'血裡沒驗到，就是真的沒有嗎？',if:'quest:kras=active',
     say:'也不一定。腫瘤放到血裡的 DNA 可能太少，比例低到機器驗不出來；也可能抗藥的原因根本不在他們那張名單上。比較好的做法，是看同一管血驗不驗得到她腫瘤本來就有的其他變化。驗得到，才比較相信那個「沒驗到」。',do:'clue:kras/quality'},

    // The conversation that closes the case: 阿旺 puts 阿枝 on the speakerphone.
    {id:'kras.wang.final',npc:'wang',ask:'阿旺伯，阿枝姐的事，我大概問清楚了。',if:'quest:kras=active facts:kras>=3 !flag:kras.wang.cold|trust:wang>=0',
     say:'好，你等一下，我打給她，開擴音讓她自己聽。……（阿旺把手機放在工寮的板凳上）電話那頭的聲音很輕：「你直接講。醫生說可以再打那個針，這次又沒驗到。我到底該怎麼想？那幾張報告，是哪一張對？」',
     opts:[
      {t:'那些 KRAS 是那個針打出來的。打針前驗不到，打了幾個月才冒出來，時間對得上，就是針把妳的基因弄壞了。這次沒驗到，是停了針、沒再打壞。再打一次，等於再弄壞一次，我看不要打。',verdict:'wrong',dec:1},
      {t:'舊的組織講的是打針前的妳，血裡那幾種也說不出各從哪裡來。這次沒驗到，是他們找的那幾種沒找到。篩過的人有一部分再打有縮小，可是試驗只有一組、沒跟別的做法比過，也不能說妳一定是那一部分。',verdict:'right',dec:2},
      {t:'當初切下來的那塊沒有 KRAS，這次抽血也乾淨，表示妳的腫瘤跟一開始一樣。那個針一開始對妳有效，再打一次，一定也會有效。中間那張有驗到的，大概是驗錯了，可以放心打。',verdict:'wrong',dec:0}
     ]},
    {id:'kras.nurse.final.cold',npc:'nurse',ask:'美玲姐，阿枝姐的事，我大概問清楚了。',if:'quest:kras=active facts:kras>=3 flag:kras.wang.cold trust:wang<0',
     say:'阿旺跟我說，他不想再跟你談了。你們怎麼了我不問。可是阿枝還在等答案，她說想聽你自己講。我打給她，開擴音，你講。……（電話接通）「美玲？那個調查員在旁邊喔？好，你講，我在聽。」',
     opts:[
      {t:'那些 KRAS 是那個針打出來的。打針前驗不到，打了幾個月才冒出來，時間對得上，就是針把妳的基因弄壞了。這次沒驗到，是停了針、沒再打壞。再打一次，等於再弄壞一次，我看不要打。',verdict:'wrong',dec:1},
      {t:'舊的組織講的是打針前的妳，血裡那幾種也說不出各從哪裡來。這次沒驗到，是他們找的那幾種沒找到。篩過的人有一部分再打有縮小，可是試驗只有一組、沒跟別的做法比過，也不能說妳一定是那一部分。',verdict:'right',dec:2},
      {t:'當初切下來的那塊沒有 KRAS，這次抽血也乾淨，表示妳的腫瘤跟一開始一樣。那個針一開始對妳有效，再打一次，一定也會有效。中間那張有驗到的，大概是驗錯了，可以放心打。',verdict:'wrong',dec:0}
     ]},

    // Afterwards the village remembers what you said.
    {id:'kras.after.clear',npc:'wang',ask:'阿旺伯，阿枝姐最近好嗎？',if:'flag:kras.clear',after:true,
     say:'阿枝回診了，把你講的那幾句寫在紙上帶去問。醫生陪她講了很久，她說這次總算聽得懂。打不打，她說要自己想。我說好，妳想多久都可以，稻子我顧。'},
    {id:'kras.after.shaky',npc:'wang',ask:'阿旺伯，阿枝姐最近好嗎？',if:'flag:kras.shaky',after:true,
     say:'阿枝還是半信半疑，又跑去問別家醫院。我每天去拜土地公，土地公也沒回答我。'},
    {id:'kras.after.wrong',npc:'wang',ask:'阿旺伯，阿枝姐最近好嗎？',if:'flag:kras.wrong',after:true,
     say:'醫生講的，跟你講的不一樣。阿枝現在不知道要信誰，我也不知道。……你不要放在心上。田裡的事我比較懂，這種事，大家都不懂。'}
  ],
  items:[
    // A health poster on the clinic notice board.
    {id:'kras.poster',name:'衛教海報',model:'poster',at:'clinic.board',y:1.3,if:'quest:kras=active',
     say:'衛生所布告欄上，疫苗時間表旁邊貼著一張新的衛教海報，標題是〈抽血驗癌：「沒驗到」代表什麼？〉。',
     opts:[
      {t:'讀海報',if:'!clue:kras/quality',do:'clue:kras/quality',mins:5,go:'kras.poster.b'},
      {t:'先不看',do:''}
     ]},
    {id:'kras.poster.b',name:'衛教海報',model:'poster',noplace:true,
     say:'海報列了三點：腫瘤放到血裡的 DNA 可能太少；變化的比例可能低到驗不出來；抗藥的原因也可能不在檢查的名單上。最下面一行小字：「可以請醫師看看，同一管血裡，驗不驗得到腫瘤已知的其他變化。」'},
    // The home-visit file at the clinic, opened with the family's consent.
    {id:'kras.records',name:'家訪資料夾',model:'folder',at:'clinic.records',y:.7,if:'quest:kras=active flag:kras.recordsok',
     say:'衛生所家訪用的資料夾，美玲在阿枝那一份貼了一張黃色標籤。裡面有醫院寄來的報告影本，還有一張醫院給家訪護理師的交班單。',
     opts:[
      {t:'看報告影本',do:'clue:kras.tissue clue:kras.several clue:kras.negative',mins:8},
      {t:'讀交班單',if:'!clue:kras/counsel',do:'clue:kras/counsel',mins:5,go:'kras.records.b'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.records.b',name:'家訪資料夾',model:'folder',noplace:true,
     say:'交班單上寫著：「跟病人說明時：這次血裡沒驗到我們找的那幾種變化，也要交代檢體的限制。試驗裡經過篩選的一群人有反應，不能拿來保證她本人一定會受益。」'},
    // The reading room's book of health clippings, behind the chief's key.
    {id:'kras.clips',name:'健康版剪報簿',model:'clipping',at:'hall.shelf',y:.44,if:'quest:kras=active tool:key.hall',
     say:'玻璃櫃最下層有一本厚厚的剪報簿，封面是村長的字：「健康版，看完放回」。裡面貼著好多年的報紙，有幾頁的邊角被人摺過。',
     opts:[
      {t:'翻到 2012 年那篇〈血裡追蹤抗藥的蹤跡〉',if:'!clue:kras/series|!clue:kras/cohort|!clue:kras/timing',do:'clue:kras/series clue:kras/cohort',mins:10,go:'kras.clips.b'},
      {t:'翻到 2022 年那篇〈抽血決定要不要再打〉',if:'!clue:kras/entry|!clue:kras/panel|!clue:kras/resp|!clue:kras/comparison',do:'clue:kras/entry clue:kras/panel',mins:10,go:'kras.clips.c'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.clips.b',name:'健康版剪報簿',model:'clipping',noplace:true,
     say:'報導寫，研究團隊找了 28 個只打 panitumumab 的病人，一路抽血追蹤。原本腫瘤判定沒有 KRAS 變化的 24 個人裡，後來有 9 個在血清裡驗到，其中 3 個驗到好幾種。記者畫了一張圖，把血裡的訊號、CEA 這種血液指標、影像上的腫瘤大小對在一起：新的訊號多半在開始治療後第 5 到第 6 個月才冒出來。',
     opts:[
      {t:'讀報導最後一段',do:'clue:kras/timing',mins:5,go:'kras.clips.b2'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.clips.b2',name:'健康版剪報簿',model:'clipping',noplace:true,
     say:'最後一段寫，從血裡訊號變多的軌跡往回推，治療開始以前，就已經有一小群抗藥的細胞，跟資料是對得上的，只是太少，驗不到。記者特別加了一句：這是模型推出來的。'},
    {id:'kras.clips.c',name:'健康版剪報簿',model:'clipping',noplace:true,
     say:'這篇比較新。報導說，這是另一個試驗，叫 CHRONOS，收的是以前打抗 EGFR 的藥有反應、後來惡化、又做過別的治療的病人；要考慮再打之前，先抽血，在血漿裡找 RAS、BRAF，還有 EGFR 外面那一段的幾種指定抗藥變化。52 個來篩的人，16 個至少驗到一種，36 個符合條件。',
     opts:[
      {t:'讀下一段',do:'clue:kras/denom clue:kras/resp',mins:5,go:'kras.clips.c2'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.clips.c2',name:'健康版剪報簿',model:'clipping',noplace:true,
     say:'36 個符合條件的人裡，6 個不符合其他臨床條件，3 個去做了別的處置，最後 27 個照試驗打藥，算反應的時候就用這 27 個人。27 個裡 8 個腫瘤部分縮小，6 個確認過、2 個沒確認；另外 9 個穩定超過 4 個月。報上寫：反應率 30%，疾病控制率 63%。',
     opts:[
      {t:'讀報導最後一段',do:'clue:kras/comparison',mins:5,go:'kras.clips.c3'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.clips.c3',name:'健康版剪報簿',model:'clipping',noplace:true,
     say:'最後一段，記者問了一位醫師。醫師說，這個試驗只有一組，大家都是抽血篩過再打的，沒有人被分到「只看時間就再打」那一組。它說明篩過以後，確實有一部分人有反應；要比哪一種挑人的方法讓人活得比較久、過得比較好，還要有對照組的研究。'},
    // 怡君's laptop and her school's journal access.
    {id:'kras.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:kras=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，游標在搜尋列上一閃一閃。',
     opts:[
      {t:'搜尋 panitumumab 和 KRAS',do:'clue:kras/drug',mins:10},
      {t:'搜尋 2012 年那篇血清追蹤 KRAS 的研究',if:'!clue:kras/series|!clue:kras/cohort|!clue:kras/lineage',do:'clue:kras/series clue:kras/cohort',mins:15,go:'kras.laptop.diaz'},
      {t:'搜尋 CHRONOS 試驗',if:'!clue:kras/entry|!clue:kras/panel|!clue:kras/denom|!clue:kras/resp|!clue:kras/comparison',do:'clue:kras/entry clue:kras/panel',mins:15,go:'kras.laptop.chronos'},
      {t:'先關掉',do:''}
     ]},
    {id:'kras.laptop.diaz',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'2012 年的短篇論文。28 個只打 panitumumab 的病人，一路抽血追蹤，跟 CEA 和影像上的腫瘤大小對照；24 個原本判定沒有 KRAS 變化的人裡，9 個後來在血清驗到，3 個驗到好幾種。新的訊號多半在第 5 到第 6 個月出現。',
     opts:[
      {t:'讀第 1 號病人那張圖',do:'clue:kras/four clue:kras/lineage',mins:10,go:'kras.laptop.diaz2'},
      {t:'先關掉',do:''}
     ]},
    {id:'kras.laptop.diaz2',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'圖上同一個人的血清裡，先後出現四種 KRAS 第 12 密碼子的變化；第 12 號病人有兩種。圖說寫明：這是兩個不同的病人，圖上那幾條線不能當成好幾個人。討論裡說，血清的 DNA 是好幾個地方混在一起的，看得到好幾種，卻沒辦法一個一個指出是哪個病灶來的。'},
    {id:'kras.laptop.chronos',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'2022 年發表的第二期試驗，跟前面那篇是兩個不同的研究。收的是以前打抗 EGFR 有反應、後來惡化、又做過別的治療的病人；再打之前先抽血，在血漿裡找 RAS、BRAF 和 EGFR 外面那一段的指定抗藥變化。52 個人來篩，16 個至少驗到一種，36 個符合分子條件。',
     opts:[
      {t:'讀篩選的流程圖',do:'clue:kras/denom',mins:10,go:'kras.laptop.chronos2'},
      {t:'先關掉',do:''}
     ]},
    {id:'kras.laptop.chronos2',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'36 個符合分子條件的人裡，6 個不符合其他臨床條件，3 個去做別的處置，27 個照試驗打藥。算反應率的時候，分母是這 27 個人。',
     opts:[
      {t:'讀結果',do:'clue:kras/resp',mins:10,go:'kras.laptop.chronos3'},
      {t:'先關掉',do:''}
     ]},
    {id:'kras.laptop.chronos3',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'27 個裡 8 個部分反應，6 個確認、2 個未確認；另外 9 個疾病穩定超過 4 個月。照試驗的定義，反應率 30%，疾病控制率 63%。',
     opts:[
      {t:'讀討論',do:'clue:kras/comparison',mins:10},
      {t:'先關掉',do:''}
     ]},
    // An old journal on the professor's shelf, open to the player once the professor has heard the case.
    // The professor keeps the old journal on whichever shelf is theirs.
    {id:'kras.reprint',name:'舊期刊',model:'journal',at:'prof.shelf',y:1.2,if:'quest:kras=active flag:kras.lab flag:partner.pzhu',
     say:'教授的書架上一排舊期刊，書背都曬白了。有一本 2012 年的 Nature 夾著一張黃色便利貼，上面寫著：「KRAS，血。」',
     opts:[
      {t:'翻到便利貼那一頁，看那張畫滿線的圖',if:'!clue:kras/four|!clue:kras/lineage',do:'clue:kras/four clue:kras/lineage',mins:10,go:'kras.reprint.b'},
      {t:'讀那篇的最後一段',if:'!clue:kras/timing',do:'clue:kras/timing',mins:10,go:'kras.reprint.c'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.reprint.y',name:'舊期刊',model:'journal',at:'yang.shelf',y:1.2,if:'quest:kras=active flag:kras.lab flag:partner.pyang',
     say:'教授的書架上一排舊期刊，書背都曬白了。有一本 2012 年的 Nature 夾著一張黃色便利貼，上面寫著：「KRAS，血。」',
     opts:[
      {t:'翻到便利貼那一頁，看那張畫滿線的圖',if:'!clue:kras/four|!clue:kras/lineage',do:'clue:kras/four clue:kras/lineage',mins:10,go:'kras.reprint.b'},
      {t:'讀那篇的最後一段',if:'!clue:kras/timing',do:'clue:kras/timing',mins:10,go:'kras.reprint.c'},
      {t:'先放回去',do:''}
     ]},
    {id:'kras.reprint.b',name:'舊期刊',model:'journal',noplace:true,
     say:'第 1 號病人的血清裡，先後出現四種 KRAS 第 12 密碼子的變化；第 12 號病人有兩種。圖邊有人用鉛筆寫了一行字：「兩個人，不是好幾個人。」再往下一行：「血是混的，分不出各從哪一處來。」'},
    {id:'kras.reprint.c',name:'舊期刊',model:'journal',noplace:true,
     say:'最後一段講的是時間：從訊號變多的軌跡往回推，治療前就有少量抗藥的細胞，跟資料對得上。有人在「模型」兩個字底下畫了兩條線。'}
  ],
  // The professor: what the partner wants to hear about the two reports, the studies to look into, and
  // the mechanism the two of them have to be able to state. The records give the drug's target and a
  // timing model; the model's inference stays labeled as one.
  lab:{
    open:{say:'阿旺？種田的那個……阿王？阿旺。他太太，大腸。……你從頭講，講你聽到的，不要講你猜的。好幾張報告是吧？先把時間排出來：哪一張是什麼時候驗的，中間打了什麼。我先把它釘上去。'},
    pieces:[
      {id:'tissue',ask:'阿枝姐打針以前切下來的那塊組織，報告說沒有 KRAS 的變化。',if:'clue:kras.tissue',
       say:'打針以前。……這四個字你記住。那塊組織講的，是那個時候、那一小塊。後來的她，它講不了。我們要問的是兩件事：中間這段時間，腫瘤變了什麼；還有，一管血到底看得到多少。',do:'clue:kras/history'},
      {id:'several',ask:'後來抽血，驗出好幾種 KRAS。阿旺伯說是那個針打出來的。',if:'clue:kras.several',
       say:'打出來的，還是本來就在、只是太少看不到？這兩種講法，在血裡看起來可能一模一樣。我現在不知道是哪一種，不要讓阿旺先替我們回答。……茶要不要？我再泡一壺。'},
      {id:'negative',ask:'最近這次抽血，報告寫「沒驗到」。阿枝姐覺得那個藥又能用了。',if:'clue:kras.negative',
       say:'沒驗到，可能真的沒有；也可能腫瘤放到血裡的 DNA 太少，比例低到驗不出來；也可能抗藥的那一種，根本不在他們要找的名單上。我會先問：同一管血，驗不驗得到她腫瘤本來就有的其他變化？驗得到，這個「沒驗到」才比較站得住。',do:'clue:kras/quality'},
      {id:'ask',ask:'阿枝姐想知道，她再打一次會不會有效。',if:'clue:kras.negative clue:kras/resp clue:kras/quality',
       say:'我會這樣跟她講：這次血裡，沒驗到我們找的那幾種，這種檢體也有它的限制。試驗裡，有些人在這種情況下再打，腫瘤有縮小。可是光憑她這一份報告，還沒辦法說她會不會是其中一個。……你看，我講得很慢。這種話一講快，就變成保證了。',do:'clue:kras/counsel'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答兩件事。阿枝身上的細胞，打針以後怎麼了；還有「這次沒驗到」，能說到哪裡。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。阿枝那幾張報告，我們還缺哪一塊？'],
    designs:[
      {id:'serial',t:'找一群打這種針的病人，從頭到尾每隔一段時間抽一次血，看 KRAS 什麼時候在血裡冒出來。',err:'kras.err.prof',
       say:'這個有人做過，2012 年……我記得他們追了四十幾個病人，大概一半後來在血裡驗到。我記性不好，我去把原文調出來，數字以原文為準。',
       result:'原文來了。我記錯了：一共 28 個人，都只打 panitumumab 一種藥。其中 24 個人，原本的腫瘤判定沒有 KRAS 變化；後來有 9 個人的血清驗得到，這 9 個裡面又有 3 個驗到好幾種。不是一半。他們把每次抽血的結果，跟 CEA 那種血液指標、還有影像上腫瘤的大小對在一起看，新的訊號通常在開始治療以後第 5 到第 6 個月才驗得到。從訊號變多的軌跡往回推，治療前就有一小群抗藥的細胞，跟資料對得上。可是你記住，這是模型推出來的，不是有人親眼看到。',
       do:'clue:kras/cohort clue:kras/series clue:kras/timing'},
      {id:'alleles',t:'看同一個病人血裡那好幾種 KRAS，一種一種去對，各是從哪一顆腫瘤來的。',if:'flag:kras.res.serial|clue:kras/series|clue:kras.several',
       say:'你想替每一種變化找到它的家。……我去問當年做這個的人，看他們做不做得到。',
       result:'回信來了。他們有一位病人，第 1 號，血清裡先後驗到四種 KRAS 的變化，都在第 12 密碼子，你就想成同一個字的不同錯法；第 12 號病人驗到兩種。這是兩個不同的人，圖上那幾條線，也不能當成好幾個人。重點是：血把身體各處放出來的 DNA 混在一起，看得到好幾種，可以說抗藥的細胞不只一種，卻沒辦法從這管血指出，哪一種是哪個病灶、哪一群細胞來的。你要的那張地圖，這管血畫不出來。',
       do:'clue:kras/four clue:kras/lineage'},
      {id:'chronos',t:'找以前打這種針有效、後來又惡化、做過別的治療的人，再打之前先抽血篩一次，看再打有沒有用。',
       say:'你講的，就是阿枝現在的處境。有一個試驗就是這樣做的。我請在醫院的老同事，把發表的東西寄給我。',
       result:'寄來了，叫 CHRONOS，2022 年發表的。先說清楚：這跟前面一路抽血追蹤的那批病人，是兩個不同的研究。他們收的人，以前打抗 EGFR 的藥有反應，後來惡化，也做過其他治療；要考慮再打之前，才抽血篩。驗的是血漿裡腫瘤放出來的 DNA，找 RAS、BRAF，還有 EGFR 外面那一段的幾種指定抗藥變化。52 個來篩的人，16 個至少驗到一種，36 個符合條件。這 36 個裡，6 個不符合其他臨床條件，3 個去做了別的處置，最後 27 個照試驗打藥，算反應的分母就是這 27 個。27 個裡 8 個腫瘤部分縮小，6 個確認過、2 個沒確認；另外 9 個穩定超過 4 個月。照他們的定義，反應率 30%，疾病控制率 63%。',
       do:'clue:kras/entry clue:kras/panel clue:kras/denom clue:kras/resp'},
      {id:'compare',t:'比比看：先抽血篩過再打的人，跟不抽血、隔一段時間就直接再打的人，哪一種做法比較好。',if:'flag:kras.res.chronos|clue:kras/resp',
       say:'這個問題，醫生們自己也想知道。我去問做統計的老同學，那個試驗能不能回答。',
       result:'老同學回得很短：「那個試驗只有一組。」大家都是抽血篩過再打的，沒有人被分到「只看時間就再打」那一組，兩種做法根本沒放在一起比過。它能說的，是篩過以後，確實有一部分人再打有反應。要說哪一種挑人的方法讓人活得比較久、過得比較好，要另外有對照組的研究。',
       do:'clue:kras/comparison'},
      {id:'retissue',t:'把阿枝姐當初切下來的那塊組織拿出來，再驗一次 KRAS，看是不是當初漏掉了。',if:'clue:kras.tissue',
       say:'……重驗舊的那塊。我先不說好不好，我去問做病理的朋友。',
       result:'朋友回我一句：「你們要問的是現在，還是那時候？」那塊組織是打針以前切的。就算重驗一百次，講的也是那時候、那一小塊。打針這段時間裡，舊的組織跟現在的腫瘤，可能已經不是同一群細胞了。要知道後來變成怎樣，要看後來一次一次抽的血，還有那個再打的試驗怎麼挑人。這個設計，回答不了我們的問題。',
       do:'clue:kras/history'},
      {id:'firstday',t:'把阿枝姐第一次在血裡驗到 KRAS 的那一天，當成突變出現的日子，往前查那陣子打了什麼、吃了什麼。',if:'clue:kras.several|flag:kras.res.serial',
       say:'你想抓兇手的作案日期。……好，我問問做模型的朋友，這一天能不能當真。',
       result:'他說：第一次驗到的那一天，是細胞多到驗得出來的那一天，不一定是它出現的那一天。什麼時候驗得到，要看那群細胞有多大、檢查有多靈敏。一小群細胞可以早就在那裡，長到夠多了才留下訊號。從訊號變多的軌跡往回推，治療前就有少量抗藥細胞，跟資料對得上，不過那是模型的推論。拿那一天往前查，查錯了方向。',
       do:'clue:kras/timing'},
      {id:'village',t:'數一數村子裡還有誰得過大腸癌，看是不是我們這裡特別多。',
       say:'你想把阿枝也釘到我的牆上。……好吧，我把牆上的圖釘再數一遍，順便問問那個賣麵的……阿鵝？阿娥。',
       result:'我數完了，也問了幾個人。數字我寫在本子上，不念給你聽，念了也沒意思：我們要回答的，是阿枝身上的細胞打針以後怎麼了，還有再打一次能說到哪裡。數村子的人頭，回答不了這一題。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，那種針為什麼會失靈，血裡的 KRAS 又是怎麼冒出來的。',
      if:'facts:kras>=4',
      say:'好，你說。阿旺只想知道一件事：那些 KRAS 是從哪裡來的，那個針為什麼不靈了。……想清楚再說。說錯了，阿枝下次回診就照你的話去跟醫生講。',
      needs:'clue:kras/drug clue:kras/timing clue:kras/cohort|clue:kras/series flag:kras.res.serial|flag:kras.res.alleles|flag:kras.res.firstday',
      opts:[
        {t:'那些 KRAS 是那個針打出來的。打針前的組織驗不到，打了幾個月就冒出來，時間對得上，就是針把它弄壞的。',
         no:'不對。第一次驗到的時間，要看那群細胞有多大、檢查有多靈敏。一小群細胞可以早就在，長到夠多才驗得到。從軌跡往回推，治療前就有少量抗藥細胞，跟資料對得上。你拿「驗到的那一天」當「出現的那一天」，阿旺會一輩子覺得，是他讓太太打了那個針。'},
        {t:'那個針擋的是 EGFR 這個入口。帶著活化 KRAS 的細胞，訊號在下游照樣往下傳，所以打針時活下來、變多。研究照時間往回推，這種細胞打針前可能就有一小群，只是太少驗不到。這是模型推的，沒人親眼看到。',right:true},
        {t:'打針前那塊組織沒有 KRAS，就表示她的腫瘤本來沒有。這次抽血也沒驗到，腫瘤又回到一開始的樣子，那個針就會再有效。',
         no:'不對。舊的組織講的是打針以前、那一小塊；之後腫瘤裡的細胞，可能已經換了一群。那個研究裡，原本組織判定沒有 KRAS 的 24 個人，後來有 9 個在血裡驗到。這次沒驗到，也可能是血裡的 DNA 太少，或者驗的名單上沒有它。'}
      ],
      ok:'……對。就是這樣。針擋得住入口，擋不住已經在下游的訊號。第一次驗到的那一天，不能拿來說是針造出來的；照時間往回推，打針前就有一小群，跟資料對得上。可是那是模型推的，你跟阿旺講的時候，「可能」兩個字不要省。',
      thin:'方向是對的。可是你拿什麼說服我？針擋的是哪裡、那些細胞什麼時候就在，你總有一件說不出根據，我們親手查過的東西也還太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：那個針擋住的是 EGFR 這個入口；帶著活化 KRAS 的細胞，訊號能在下游照樣傳下去，所以打針時活了下來、變多。照時間往回推，這些細胞打針前可能就有一小群，只是太少驗不到；這是模型的推論，不是親眼看到。'
    },
    after:{
      clear:'阿旺家那根圖釘，我換成綠色的了。阿枝的病是怎麼開始的，我不知道，我們也沒查。我們弄清楚的，是那一類針會失靈的道理、研究推到哪裡為止，還有「這次沒驗到」能說到哪裡。阿旺昨天送了一袋米來，說是今年第一期的。',
      shaky:'阿旺家那根，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。阿枝要是再問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'阿旺那件事，我想了好幾個晚上。兩張報告、兩個時間，我們最後還是把它們混成一張了。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'電話那頭安靜了好久。阿枝才開口：「所以那張舊的，講的是以前的我；這次沒驗到，也不是保證。」她吸了一口氣：「好，下次回診，我把這些寫下來問醫生，再決定要不要打。」阿旺把手機收起來，說要去田頭跟土地公講一聲。',
    shaky:'阿枝嘆了一口氣：「你講的好像有道理。可是你說的那些，是醫生說的，還是你自己想的？」阿旺說，再打不打，等回診再說。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿枝在電話那頭笑了，那是阿旺好幾個月沒聽到的笑聲：「我就知道，那個藥還是我的。」她回診的時候跟醫生說一定要再打、一定會有效。醫生問她，舊的那塊組織是什麼時候切的，她答不出來。阿旺後來在田頭遇到你，只點了點頭，又低下頭去看水。',
      1:'「是針把我打壞的？」阿枝在電話那頭沉默了很久，「那我不要再打了。」回診的時候，她跟醫生說針會把基因打壞。醫生問她，第一次驗到的那一天，能不能當成它出現的那一天，她答不出來。阿旺每天傍晚還是去拜土地公，拜得比以前更久。'
    }
  }
});
