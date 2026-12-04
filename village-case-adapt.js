// 指數降了，藥卻停了: 林村長's drug was paused once his PSA fell, and next Friday the hospital wants
// him to speak for patients at the meeting that plans the next study. Facts come from the adaptive
// abiraterone case (PMID 29180633); villagers only ever paraphrase them.
Village.addCase({
  id:'adapt',source:'29180633',title:'指數降了，藥卻停了',giver:'chief',
  // Publication years villagers mention, checked against PubMed: 29180633 (2017), 35762577 (2022).
  years:['2017','2022'],
  teaser:'林村長的指數降下來了，醫院卻把他的藥停了。下禮拜五，醫院還要他去開會，替病人說話。',
  lead:'林村長最近常跑市區的醫院，好像有什麼事。',
  rumors:[
    {from:['ae','zhu','zhong'],say:'村長這陣子每個禮拜都搭早班公車進城，說是去縣政府開會。我問他哪個單位，他就說「你不懂啦」。回來那天都沒來吃麵，直接回家，燈很早就關了。我也是聽人家講的啦。'},
    {from:['shui','de','kun'],err:'adapt.err.money',say:'村長上個月跟我講，醫院把他吃的藥停了。我說停藥是好事啊，他臉色就很難看。後來我聽人家說，是醫院要省健保的錢，貴的藥就先停掉。現在的醫院喔……'},
    {from:['lan','hui','zhong'],say:'村長前天下午坐在廟口的長椅上，一直看一張紙，看到睡著。我經過的時候不是故意要看的喔，上面有醫院的名字，還有「病友代表」四個字。他醒來趕快折起來。你說，村長是不是生了什麼病？'}
  ],
  clues:{
    'adapt.illness':'林村長（林進雄）的攝護腺癌已經轉移，原本的治療壓不住以後，改吃 abiraterone，指數降了很多。村裡知道的人一隻手數得出來。',
    'adapt.paused':'上個月，市區醫院照研究的規定，把村長的藥先停了。村長心裡很不安。',
    'adapt.meeting':'醫院的莊主任請村長下禮拜五去開會，當「病友代表」，討論下一個研究要怎麼做。',
    'adapt.daughter':'村長的女兒佩珊住在台北，一聽到停藥，就打電話去罵醫生。',
    'adapt.consent':'村長同意你去衛生所問美玲和王醫師他的事，也可以找{prof}商量。',
    'adapt.told':'你把村長的病講給阿蘭聽。隔天早上，半個村子都知道了。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'adapt.err.money':'adapt/rule','adapt.err.twice':'adapt/follow','adapt.err.restart':'adapt/endpoint','adapt.err.weeds':'adapt/proxy','adapt.err.anyone':'adapt/elig','adapt.err.months':'adapt/outcome','adapt.err.prof':'adapt/pilot'},
  nodes:[
    // How the case opens: the temple keeper, the chief's oldest friend, points you there.
    {id:'adapt.keeper.send',npc:'keeper',ask:'陳伯，村長最近還好嗎？',if:'quest:adapt=rumor rumors:adapt>=1',
     say:'進雄喔……（陳伯看了看廟門口）他前天來擲筊，擲了好幾次才連三個聖筊。我問他求什麼，他說醫院要他上台講話，他怕講錯，丟村子的臉。他想找人幫忙看醫院的資料，又不好意思開口。他早上都在活動中心的辦公室。你去，不要在大家面前問。',do:'flag:adapt.sent'},
    {id:'adapt.chief.open',npc:'chief',ask:'村長，最近是不是有什麼事在煩？',if:'quest:adapt=rumor rumors:adapt>=2|flag:adapt.sent',
     say:'……（村長起身，把辦公室的門關上）你坐。這件事，村裡知道的人一隻手數得出來。我是攝護腺的問題，好幾年了，已經跑到別的地方去。原本的藥壓不住以後，醫生換了一個叫 abiraterone 的藥，指數降很多。上個月，醫生說降夠了，照研究的規定，先把藥停掉。我女兒佩珊在台北，氣到打電話去罵醫生。還有，醫院的莊主任請我下禮拜五去開會，當什麼「病友代表」，討論下一個研究要怎麼做。我一個當村長的，能講什麼？',
     do:'clue:adapt.illness clue:adapt.paused clue:adapt.meeting clue:adapt.daughter',
     opts:[
      {t:'村長，資料給我看，我陪你弄清楚。禮拜五你上去，才講得穩。',do:'quest:adapt=active trust:chief+1',go:'adapt.chief.open2'},
      {t:'藥停了，你自己心裡一定很不安吧？',do:'quest:adapt=active trust:chief+1',go:'adapt.chief.open3'},
      {t:'村長，這種事應該讓村裡知道，大家可以幫你。',do:'quest:adapt=active',go:'adapt.chief.hurt'}
     ]},
    {id:'adapt.chief.open2',npc:'chief',say:'好。我先跟你講我想問什麼，你幫我記。抽血的數字我會看，可是我更想知道：照片上那些東西，能穩多久？少吃一段時間的藥，日子會不會比較好過？一次抽血降下來，這些都還回答不了。',do:'clue:adapt/goal'},
    {id:'adapt.chief.open3',npc:'chief',err:'adapt.err.money',
     say:'……不安喔。我做村長做到第三屆，颱風、淹水都遇過，沒有這麼不安過。藥在吃，心裡就踏實；藥一停，好像手裡什麼都沒有。佩珊說，醫院是不是放棄我了，還是要省健保的錢，貴的藥就先停。我想想，好像也有道理。'},
    {id:'adapt.chief.hurt',npc:'chief',say:'……讓村裡知道？那個記者寫我們是癌症村，寫完就走了。我要是讓大家知道，連村長自己也得了，下一篇報導寫的就是我。',
     opts:[
      {t:'是我想得太簡單。這件事我不會講出去，我幫你準備開會。',do:'trust:chief+1',go:'adapt.chief.open2'},
      {t:'可是一直瞞著大家，也不是辦法啊。',do:'flag:adapt.chief.cold',go:'adapt.chief.cold'}
     ]},
    {id:'adapt.chief.cold',npc:'chief',say:'那是我的事。你去忙你的吧，我還有一疊公文要看。'},

    // The chief's own questions, the ones he wants to carry into the meeting.
    {id:'adapt.chief.goal',npc:'chief',ask:'村長，禮拜五你最想替病人問什麼？',if:'quest:adapt=active !flag:adapt.chief.cold !clue:adapt/goal',
     say:'我想了好幾個晚上。抽血的數字我看得懂一點，可是那不是我最想知道的。我想知道照片上那幾顆，能穩多久；藥少吃一陣子，人會不會比較舒服、日子好不好過。一次抽血降下來，這些都還說不準。',do:'clue:adapt/goal'},
    {id:'adapt.chief.safety',npc:'chief',ask:'除了照片和日子好不好過，你還有什麼放不下的？',if:'quest:adapt=active clue:adapt/goal !flag:adapt.chief.cold',
     say:'有。萬一指數看起來還好，可是我人不舒服，或是照片上那個變大了，那怎麼辦？還有，他們一直說國外做過，那些參加的人，跟我像不像？我要問清楚是在什麼人身上試的。',do:'clue:adapt/safety'},
    {id:'adapt.chief.restart',npc:'chief',ask:'等指數再上來，你怎麼打算？',if:'quest:adapt=active !flag:adapt.chief.cold',err:'adapt.err.restart',
     say:'醫生說，等指數回到吃藥以前那麼高，就要再開始吃。我是想，回到那麼高，不就是又壞回去了？到那時候，我女兒一定又要哭。',
     opts:[
      {t:'指數回去跟病變壞，可能不是同一件事。我去問清楚。',do:''},
      {t:'應該是吧，所以到時候要趕快再吃藥。',do:'flag:adapt.agreed'}
     ]},
    {id:'adapt.chief.twice',npc:'chief',ask:'醫院寄來的資料，你看了哪些？',if:'quest:adapt=active !flag:adapt.chief.cold',err:'adapt.err.twice',
     say:'病友會寄來的會訊，我只看了標題。上面說國外 2017 年做一次，2022 年又做一次，兩次都說有效。兩次耶，那應該很確定了吧？其他的字太小，我看一頁要喝一杯茶。會訊我收在閱覽室的玻璃櫃裡，不想擺在辦公桌上給人看到。'},
    {id:'adapt.chief.folder',npc:'chief',ask:'醫院給你的那包資料，我可以看嗎？',if:'quest:adapt=active !flag:adapt.chief.cold !flag:adapt.locked !flag:adapt.folderok',
     say:'在閱覽室的玻璃櫃最下層，牛皮紙袋那個。鑰匙你拿去，看完放回去，記得鎖。上面寫我的名字，你看就好，不要拿出這棟樓。',do:'tool:key.hall flag:adapt.folderok'},
    {id:'adapt.chief.consent',npc:'chief',ask:'我想去衛生所，問美玲和王醫師你的事，可以嗎？',if:'quest:adapt=active !flag:adapt.chief.cold !clue:adapt.consent',
     say:'衛生所喔……好。醫院的說明單，我有留一份影本在美玲那裡，王醫師也知道我在吃什麼。你去問，說是我說可以的。別人不行喔。……後面那條路住了兩位教授，竹林那邊的朱教授，路尾養羊的羊教授，你要找哪一位商量都可以。做研究的人愛問東問西，可是他們兩個都不是會亂講話的人。……他們兩個彼此不講話，這個你不要問我。',do:'clue:adapt.consent flag:prof.known flag:hint.zhu flag:hint.yang'},
    // Telling 阿蘭 comes back to the chief the next morning.
    {id:'adapt.chief.noticed',npc:'chief',force:true,if:'flag:adapt.leaked !flag:adapt.owned !flag:adapt.chief.cold',
     say:'（村長沒有抬頭）今天早上阿蘭站在店門口，很大聲問我：「村長，你那個攝護腺還好嗎？」好幾個人都轉過來看。……這件事，村裡知道的人一隻手數得出來。',
     opts:[
      {t:'是我。阿蘭問我，我就講了。對不起。',do:'trust:chief-1 flag:adapt.owned flag:adapt.locked',go:'adapt.chief.forgive'},
      {t:'不是我，可能是陳伯說的吧。',do:'trust:chief-2 flag:adapt.owned flag:adapt.chief.cold flag:adapt.blamed flag:adapt.lied',go:'adapt.chief.wary'}
     ]},
    {id:'adapt.chief.forgive',npc:'chief',say:'……你肯講，我就還信你一半。禮拜五的會我還是要去，你還是幫我準備。可是玻璃櫃裡那包資料，我拿回家了。你要知道什麼，用問的。'},
    {id:'adapt.chief.wary',npc:'chief',say:'陳伯跟我做了五十年朋友，他不會。……好，我知道了。你去忙吧。'},
    // Agreeing that a rising PSA means relapse comes back once the facts arrive.
    {id:'adapt.chief.backtrack',npc:'chief',force:true,if:'flag:adapt.agreed clue:adapt/endpoint !flag:adapt.chief.cold',
     say:'我跟佩珊講了，你也說指數回到那麼高，就是又壞了。她哭了一整個晚上。你現在問到的，還是這樣嗎？',
     opts:[
      {t:'我上次講太快了，對不起。不是這樣，我重新講給你聽，也跟佩珊講。',do:''},
      {t:'我也是聽人家講的嘛，不能全怪我。',do:'flag:adapt.chief.cold',go:'adapt.chief.cold'}
     ]},

    // 阿蘭 trades in secrets. What you tell her travels.
    {id:'adapt.lan.ask',npc:'lan',ask:'阿蘭姐，最近店裡都在聊什麼？',if:'quest:adapt=active !flag:adapt.leaked',
     say:'聊村長啊！大家都在猜。你最近常常進他辦公室，門還關起來，你一定知道。（阿蘭壓低聲音，剪刀沒停）跟我講沒關係啦，我嘴很緊，我比廟公還會守秘密。',
     opts:[
      {t:'村長的事，你要問村長本人。',do:'',go:'adapt.lan.shrug'},
      {t:'……是攝護腺的問題，在吃一種藥，最近醫生叫他停。你不要講出去喔。',do:'flag:adapt.leaked clue:adapt.told',go:'adapt.lan.gasp'},
      {t:'他是眼睛不好啦，公文看太多了。',do:'flag:adapt.fibbed flag:adapt.lied',go:'adapt.lan.fib'}
     ]},
    {id:'adapt.lan.shrug',npc:'lan',say:'唉唷，你們讀書人嘴巴都這麼緊。好啦好啦，不問了。你頭髮要不要順便修一下？'},
    {id:'adapt.lan.gasp',npc:'lan',say:'攝護腺喔……難怪。（她的剪刀停在半空中，眼睛亮了一下）你放心，我誰都不會講。'},
    {id:'adapt.lan.fib',npc:'lan',say:'眼睛不好？看醫院的單子看到睡著，是眼睛不好喔？（阿蘭笑了一下）好啦，你不想講就算了，我自己會打聽。'},

    // 阿旺 hears the chief out at the paddy every afternoon, and answers with what he knows.
    {id:'adapt.wang.weeds',npc:'wang',ask:'阿旺伯，村長下午常來田邊找你聊天？',if:'quest:adapt=active',err:'adapt.err.weeds',
     say:'對啊，他三點都來看水，順便跟我抬槓。他說他的藥是照抽血的數字，降下去就停，上來了再吃。他拿病友會的會訊給我看，上面別人的線就是這樣上上下下，像海浪。我跟他說，那跟拔稗草一樣嘛，拔了又長、長了又拔，拔個幾輪，壞的就拔光了。他聽了有笑。應該是這樣沒錯吧？',
     opts:[
      {t:'拔得光拔不光，光看數字可能看不出來。我再去問問。',do:''},
      {t:'聽起來就是這樣，很有道理。',do:'flag:adapt.agreed.weeds'}
     ]},
    {id:'adapt.wang.backtrack',npc:'wang',force:true,if:'flag:adapt.agreed.weeds clue:adapt/proxy',
     say:'欸，你上次說拔稗草那樣講沒錯，我就跟村長講了，他好像有比較放心。你現在問到的，還是一樣嗎？',
     opts:[
      {t:'我講太快了。光看指數上上下下，看不出壞的有沒有拔光。我會自己去跟村長講。',do:'trust:wang+1'},
      {t:'反正村長聽了比較放心就好啦。',do:'trust:wang-1'}
     ]},

    // 阿坤 met a man in the hospital waiting room.
    {id:'adapt.kun.waiting',npc:'kun',ask:'坤伯，你常去市區醫院，有聽過那種停停吃吃的藥嗎？',if:'quest:adapt=active',err:'adapt.err.anyone',
     say:'有喔。上次我在候診的時候，旁邊一個阿伯一直講，說有一種吃法，指數降了就停，省藥又有效。他說他吃那個藥，指數一直降不下來，他也要去跟醫生說，要這樣停停吃吃。效果那麼好，誰都可以吧？我在路上剝茶葉蛋，聽得很認真。'},
    // 阿娥 repeats what customers say.
    {id:'adapt.ae.months',npc:'ae',ask:'阿娥姐，那種跟著抽血數字停藥的吃法，你聽說過嗎？',if:'quest:adapt=active',err:'adapt.err.months',
     say:'有啊，麵店什麼都聽得到。有個客人的兒子在醫院上班，他說國外的研究，那種吃法的一組活了三十幾個月，照平常吃的一組才十幾個月。換個吃法，就多活一年半以上耶！真的假的？那大家都去換啊。'},

    // A made-up excuse sends 阿蘭 digging elsewhere.
    {id:'adapt.keeper.fib',npc:'keeper',force:true,if:'flag:adapt.fibbed',
     say:'阿蘭剛剛跑來廟裡，問我村長是不是眼睛壞了，說是你講的。我說他眼睛比我還好。（陳伯搖搖頭）你啊，不想講就說不想講。編一個理由給她，她挖得更起勁。'},
    // 陳伯 stands in if the chief stops talking to you.
    {id:'adapt.keeper.final.cold',npc:'keeper',ask:'陳伯，村長禮拜五要講的，我整理好了。',if:'quest:adapt=active facts:adapt>=3 flag:adapt.chief.cold !flag:adapt.blamed',
     say:'進雄跟我說，他不想再跟你談了。你們之間怎麼了，我不問。（陳伯把香插好，嘆了一口氣）可是禮拜五他還是要上台，我陪他去。莊主任那天會問他：「站在病人這邊，下一步你們覺得該怎麼做？」你講給我聽，我記性好，替他帶到。',
     opts:[
      {t:'就說病人的指數一直這樣上上下下，就表示抗藥的那群細胞已經被清掉了，這種吃法不用再另外驗。',verdict:'wrong',dec:0},
      {t:'就說值得再比一次：一樣有反應的人抽籤分兩組，照片照一樣勤；惡化看照片，細胞有沒有在搶另外量。',verdict:'right',dec:1},
      {t:'就說效果這麼好，那些一開始吃藥、指數就降不下來的人，也應該讓他們用這種停停吃吃的方法。',verdict:'wrong',dec:2}
     ]},
    {id:'adapt.keeper.final.blamed',npc:'keeper',ask:'陳伯，村長禮拜五要講的，我整理好了。',if:'quest:adapt=active facts:adapt>=3 flag:adapt.chief.cold flag:adapt.blamed',
     say:'進雄跟我說，你在他面前講，是我把他的病說出去的。（陳伯笑了一下，笑得不太好看）我這把年紀，不跟你計較。（陳伯把香插好，嘆了一口氣）可是禮拜五他還是要上台，我陪他去。莊主任那天會問他：「站在病人這邊，下一步你們覺得該怎麼做？」你講給我聽，我記性好，替他帶到。',
     opts:[
      {t:'就說病人的指數一直這樣上上下下，就表示抗藥的那群細胞已經被清掉了，這種吃法不用再另外驗。',verdict:'wrong',dec:0},
      {t:'就說值得再比一次：一樣有反應的人抽籤分兩組，照片照一樣勤；惡化看照片，細胞有沒有在搶另外量。',verdict:'right',dec:1},
      {t:'就說效果這麼好，那些一開始吃藥、指數就降不下來的人，也應該讓他們用這種停停吃吃的方法。',verdict:'wrong',dec:2}
     ]},

    // 美玲 answers in general; the chief's own file only with his consent.
    {id:'adapt.nurse.goal',npc:'nurse',ask:'美玲姐，你家訪的時候，長期吃藥的阿伯最常問什麼？',if:'quest:adapt=active',
     say:'抽血的數字，他們其實看不太懂啦。他們想知道的是：照片上那個東西多久會變大？藥少吃一陣子，日子會不會好過一點？我都跟他們說，一次抽血降下來，這些還回答不了，回診要問醫生。',do:'clue:adapt/goal'},
    {id:'adapt.nurse.safety',npc:'nurse',ask:'那他們還會擔心什麼？',if:'quest:adapt=active clue:adapt/goal',
     say:'很多喔。像是數字看起來還好，可是人不舒服，或是照片上變大了，那要怎麼辦？還有人問我：醫生講的那個研究，裡面的人跟我像不像？是在什麼樣的病人身上試的？這些我都叫他們寫下來，回診的時候問。',do:'clue:adapt/safety'},
    {id:'adapt.nurse.closed',npc:'nurse',ask:'美玲姐，村長的情況，你清楚嗎？',if:'quest:adapt=active !clue:adapt.consent',once:false,
     say:'這個我不能講喔，誰的都一樣，村長也一樣。他自己同意的話，你再來。'},
    {id:'adapt.nurse.records',npc:'nurse',ask:'村長同意了。他說他在這裡留了一份醫院的說明單？',if:'quest:adapt=active clue:adapt.consent',
     say:'村長有打電話來。在後面的病歷櫃，我拿給你，你就在這裡看，不能帶走喔，也不能拍照。',do:'flag:adapt.recordsok'},

    // 王醫師, on his clinic mornings: general answers freely, the chief only with consent.
    {id:'adapt.doc.closed',npc:'doctor',ask:'醫師，可以請教村長的事嗎？',if:'quest:adapt=active !clue:adapt.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。他本人同意的話再來。一般的問題我可以回答。'},
    {id:'adapt.doc.chief',npc:'doctor',ask:'醫師，村長同意我來問了。他的藥停了，是醫院放棄他嗎？',if:'quest:adapt=active clue:adapt.consent',
     say:'不是放棄。他的 PSA，就是抽血驗的那個指數，降到開始治療前的一半以下，照研究的規則就先停；等回到原來的基準，再開始吃。這是一開始就講好的。他照片上怎麼樣，要問他市區的主治醫師，我這裡看不到。',do:'clue:adapt/rule'},
    {id:'adapt.doc.elig',npc:'doctor',ask:'醫師，那種跟著指數停藥、再吃的研究，收的是什麼病人？',if:'quest:adapt=active',
     say:'國外那篇我讀過。收的是攝護腺癌已經轉移、原本的荷爾蒙治療壓不住的人，醫學上叫「轉移性去勢抗性」。而且開始吃 abiraterone 以後，指數要明顯降下來才算。所以一開始吃就沒反應的人，不能直接拿這個結果來套。',do:'clue:adapt/elig'},
    {id:'adapt.doc.drug',npc:'doctor',ask:'醫師，abiraterone 是怎麼作用的？',if:'quest:adapt=active',
     say:'它擋住一個叫 CYP17A1 的東西，身體做雄性素，就是男性荷爾蒙，要靠它，擋住了，雄性素就做得少。腫瘤裡的細胞，有的很靠雄性素，有的自己會做，藥一下去，對它們的影響不一樣，哪一群占上風就會跟著變。',do:'clue:adapt/drug'},
    {id:'adapt.doc.rule',npc:'doctor',ask:'那種研究，什麼時候停藥、什麼時候再吃？',if:'quest:adapt=active',
     say:'以開始治療前的 PSA，就是抽血驗的那個指數，當基準。降到基準的一半以下，就先停 abiraterone；等回到原來的基準，再開始吃。這是研究裡事先定好的用藥規則，不是醫生看心情。',do:'clue:adapt/rule'},
    {id:'adapt.doc.endpoint',npc:'doctor',ask:'PSA 回到原來的數字，就算病又惡化了嗎？',if:'clue:adapt/rule clue:adapt/safety',
     say:'不算。在那個研究裡，PSA 回到起始值，是重新給藥的門檻。病有沒有惡化，另外用影像追蹤，就是看照片。兩件事要分開記，不要混在一起。病人最常把這兩個搞混。',do:'clue:adapt/endpoint'},
    {id:'adapt.doc.outcome',npc:'doctor',ask:'後來追蹤的結果，兩組差多少？',if:'clue:adapt/follow clue:adapt/endpoint',
     say:'到疾病惡化的時間，取中位數，就是把大家排成一排看中間那個人：跟著指數調整的那組 33.5 個月，同時期照標準吃法的那組 14.3 個月。差很多，可是兩組不是抽籤分的。所以不能光看這個差距，就說是換吃法造成的。',do:'clue:adapt/outcome'},
    {id:'adapt.doc.control',npc:'doctor',ask:'如果要再做一次研究，你會怎麼設計？',if:'clue:adapt/outcome clue:adapt/counter clue:adapt/elig',
     say:'我會找一樣有反應的人，抽籤分兩組，照片照一樣的頻率。惡化、存活、用藥量，還有生活品質，事先講好都要記。至於細胞之間到底有沒有在搶，那要另外直接量，不能從這些結果反推回去。',do:'clue:adapt/control'},

    // 藥師阿凱: the drug in general, never who takes it.
    {id:'adapt.kai.drug',npc:'kai',ask:'阿凱，abiraterone 這個藥你熟嗎？',if:'quest:adapt=active',
     say:'我這裡沒有，那要醫院開。它是擋一個叫 CYP17A1 的酵素，身體做雄性素，就是男性荷爾蒙的時候，要用到它，擋住了，雄性素就少了。腫瘤裡面的細胞不是全都一樣，有的很靠雄性素，有的自己會做，所以藥吃下去，哪一群比較吃香就會變。誰在吃這個藥，我不會講的喔。',do:'clue:adapt/drug'},

    // 怡君 has read the modeling papers and explains them as a researcher, not a doctor.
    {id:'adapt.yj.model',npc:'yijun',ask:'你們做研究的，會把腫瘤細胞分成幾群來看嗎？',if:'quest:adapt=active clue:adapt/drug',
     say:'喔，你在講那篇用數學模型的吧。他們把細胞分三群：需要雄性素的、自己會做雄性素的、還有根本不靠雄性素的。不過這是模型裡照「功能」分的類別喔，不是抽一次血，就能一群一群數出來。',do:'clue:adapt/model'},
    {id:'adapt.yj.release',npc:'yijun',ask:'留下一些對藥敏感的細胞，為什麼反而有用？',if:'clue:adapt/model',
     say:'模型假設兩群細胞在搶同一份有限的資源。你把敏感的清得越乾淨，抗藥那群的對手就越少，這叫「競爭釋放」。所以停藥那段時間，如果敏感的細胞長回來、搶得過，就可能拖慢抗藥那群變多。記得喔，這是模型的假設。',do:'clue:adapt/release'},
    {id:'adapt.yj.proxy',npc:'yijun',ask:'光看 PSA 的曲線，看得出每一群細胞各占多少嗎？',if:'clue:adapt/rule clue:adapt/model',
     say:'看不出來啦。PSA 是整個人的一個數字。兩個病人停藥、吃藥的週期長短不一樣，模型可以拿細胞群去解釋，可是不同的組合，也可能畫出差不多的曲線。就像隔著牆聽樂團，你聽得到多大聲，分不出是哪幾把樂器在吹。',do:'clue:adapt/proxy'},
    {id:'adapt.yj.counter',npc:'yijun',ask:'什麼情況下，留下敏感細胞也壓不住抗藥的？',if:'clue:adapt/release clue:adapt/proxy',
     say:'我想到兩種。第一，敏感的跟抗藥的根本長在不同的病灶，各住各的，沒在搶同一份。第二，停藥以後，抗藥的照樣長很快。這兩種，模型裡的競爭就沒那麼有用。要知道是哪一種，得直接去量那幾群細胞，還有它們長在哪裡。',do:'clue:adapt/counter'},
    {id:'adapt.yj.control',npc:'yijun',ask:'如果是你，下一個研究會怎麼設計？',if:'clue:adapt/outcome clue:adapt/counter clue:adapt/elig',
     say:'我不是醫生喔，我只從研究的角度講。找一樣符合反應條件的人，隨機分組，就是抽籤啦，兩組照片照一樣勤。惡化、存活、用藥量、生活品質，事先講好要記。細胞到底有沒有在競爭，那是另一個問題，要另外直接量。',do:'clue:adapt/control'},

    // The conversation that closes the case: the chief rehearses his answer for the meeting.
    {id:'adapt.chief.final',npc:'chief',ask:'村長，禮拜五要講的，我大概整理好了。',if:'quest:adapt=active facts:adapt>=3 !flag:adapt.chief.cold',
     say:'（村長把門關上，拿出一本小筆記本，戴上老花眼鏡）莊主任說，那天會問我一句：「站在病人這邊，下一步你們覺得該怎麼做？」你說，我要怎麼回答？你講慢一點，我一個字一個字記。',
     opts:[
      {t:'就說效果這麼好，那些一開始吃藥、指數就降不下來的人，也應該讓他們用這種停停吃吃的方法。',verdict:'wrong',dec:2},
      {t:'就說病人的指數一直這樣上上下下，就表示抗藥的那群細胞已經被清掉了，這種吃法不用再另外驗。',verdict:'wrong',dec:0},
      {t:'就說值得再比一次：一樣有反應的人抽籤分兩組，照片照一樣勤；惡化看照片，細胞有沒有在搶另外量。',verdict:'right',dec:1}
     ]},

    // Afterwards the village remembers what you said.
    {id:'adapt.after.clear',npc:'chief',ask:'村長，最近身體還好嗎？',if:'flag:adapt.clear',after:true,
     say:'下禮拜要回去照片子。我現在都先看照片的報告，再看指數。佩珊說要請假陪我去，她說這次要自己問醫生，問那個研究收的是什麼人。'},
    {id:'adapt.after.shaky',npc:'chief',ask:'村長，最近身體還好嗎？',if:'flag:adapt.shaky',after:true,
     say:'會開完了，他們說還要再討論。我還是每個月抽血，數字一出來，就整晚睡不著。'},
    {id:'adapt.after.wrong',npc:'chief',ask:'村長，最近身體還好嗎？',if:'flag:adapt.wrong',after:true,
     say:'佩珊說，那天我在會上講的，醫院的人都很客氣地點頭。客氣到我回來想了三天。……沒關係啦，當村長的，被人家客氣慣了。'}
  ],
  items:[
    // The chief's hospital envelope, kept in the locked reading-room cabinet.
    {id:'adapt.folder',name:'醫院的牛皮紙袋',model:'letter',at:'hall.shelf',y:.42,if:'quest:adapt=active flag:adapt.folderok tool:key.hall !flag:adapt.locked',
     say:'玻璃櫃最下層塞著一個醫院的牛皮紙袋，上面用原子筆寫著「林進雄」。裡面有一張研究說明單、一張抽血紀錄的小卡，還有一張藥的仿單，字都很小。',
     opts:[
      {t:'讀說明單上「誰可以參加」那一段',do:'clue:adapt/elig',mins:8},
      {t:'看小卡背面印的停藥規則',do:'clue:adapt/rule',mins:5},
      {t:'讀藥的仿單',do:'clue:adapt/drug',mins:8},
      {t:'讀說明單上「什麼時候算惡化」那一段',if:'clue:adapt/rule clue:adapt/safety',do:'clue:adapt/endpoint',mins:8},
      {t:'先放回去',do:''}
     ]},
    // Patient-association newsletters the chief hid in the same cabinet.
    {id:'adapt.news',name:'病友會會訊',model:'clipping',at:'hall.shelf',y:1.66,if:'quest:adapt=active tool:key.hall',
     say:'玻璃櫃中間那層夾著一疊病友會的會訊，最上面那本用紅字印著：「跟著指數吃藥：國外研究的新消息」。封面空白處，有人用原子筆把「禮拜五」描了好幾次。',
     opts:[
      {t:'讀第一篇：國外研究截止時的紀錄',do:'clue:adapt/pilot',mins:10},
      {t:'讀第二篇：後來的追蹤報告',if:'clue:adapt/pilot',do:'clue:adapt/follow',mins:10},
      {t:'讀追蹤報告裡的那張比較圖',if:'clue:adapt/follow clue:adapt/endpoint',do:'clue:adapt/outcome',mins:10},
      {t:'讀專欄「模型把細胞分成三群」',if:'clue:adapt/drug',do:'clue:adapt/model',mins:10},
      {t:'讀專欄的下半篇：為什麼要留下敏感的細胞',if:'clue:adapt/model',do:'clue:adapt/release',mins:10},
      {t:'先放回去',do:''}
     ]},
    // A copy of the hospital's study sheet the chief left at the clinic.
    {id:'adapt.records',name:'村長的病歷夾',model:'folder',at:'clinic.records',y:1.0,if:'quest:adapt=active flag:adapt.recordsok',
     say:'美玲從病歷櫃抽出一個薄薄的資料夾，封面寫著「林進雄」。裡面只有一張醫院研究說明單的影本，村長在幾行字底下用紅筆畫了線。',
     opts:[
      {t:'讀畫線的那幾行：什麼時候停藥、什麼時候再吃',do:'clue:adapt/rule',mins:6},
      {t:'讀「什麼時候算惡化」那一段',if:'clue:adapt/rule clue:adapt/safety',do:'clue:adapt/endpoint',mins:6},
      {t:'還給美玲',do:''}
     ]},
    // 怡君's laptop and her school's journal access.
    {id:'adapt.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:adapt=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，在搜尋列打上 abiraterone。跳出來的前兩篇，作者是同一群人。',
     opts:[
      {t:'讀第一篇的收案條件',do:'clue:adapt/elig',mins:10},
      {t:'讀第一篇截止時的紀錄',do:'clue:adapt/pilot',mins:10},
      {t:'讀第一篇的數學模型',if:'clue:adapt/drug',do:'clue:adapt/model',mins:15},
      {t:'讀模型為什麼要留下敏感細胞',if:'clue:adapt/model',do:'clue:adapt/release',mins:10},
      {t:'讀模型怎麼解讀 PSA 曲線',if:'clue:adapt/rule clue:adapt/model',do:'clue:adapt/proxy',mins:10},
      {t:'讀討論裡「模型什麼時候會失效」',if:'clue:adapt/release clue:adapt/proxy',do:'clue:adapt/counter',mins:10},
      {t:'讀第二篇的方法',if:'clue:adapt/pilot',do:'clue:adapt/follow',mins:10},
      {t:'讀第二篇的結果',if:'clue:adapt/follow clue:adapt/endpoint',do:'clue:adapt/outcome',mins:10},
      {t:'讀第二篇最後的建議',if:'clue:adapt/outcome clue:adapt/counter clue:adapt/elig',do:'clue:adapt/control',mins:10},
      {t:'先關掉',do:''}
     ]}
  ],
  // The professor: what the professor wants to hear about the chief, the studies she can look into, and how far the
  // evidence goes. The records state one mechanism, and only as a model assumption (competition
  // between cell groups), so the last step bounds the claim: what was measured in patients, what
  // the model assumes, and what a PSA curve cannot show.
  lab:{
    open:{say:'村長？……林村長。上次在活動中心，還請我喝過他的春茶。他生病了？……好，你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。名字我不寫，只寫「村長」，他不會想看到自己的名字被釘起來。'},
    pieces:[
      {id:'paused',ask:'村長的指數降了很多，醫院卻照研究的規定，把他的藥先停了。',if:'clue:adapt.paused',
       say:'降了就停。……聽起來很怪，對不對？大部分的人以為藥要吃到不能吃為止。如果是照研究事先講好的規則停的，那就不是誰忽然決定放棄他。可是規則寫的是什麼，我手上沒有，我不憑記憶講。先釘上去，打個問號。'},
      {id:'restart',ask:'醫生說指數回到吃藥以前那麼高，就要再吃。村長覺得，那就是又壞回去了。',if:'clue:adapt/rule|spent:adapt.chief.restart',
       say:'這兩件事要分開。在那種研究裡，指數回到起點，是重新吃藥的門檻；病有沒有惡化，研究另外用影像去看，就是照片。一個是開關，一個是成績單，不要記在同一欄。……他女兒要是聽到「回到原來那麼高」就哭，那是哭錯了地方。',do:'clue:adapt/endpoint'},
      {id:'meeting',ask:'醫院的莊主任請村長下禮拜五去開會，當病友代表，討論下一個研究怎麼做。',if:'clue:adapt.meeting',
       say:'病友代表。……那他要講的，不是「這個藥好不好」，是「下一個研究要怎麼做，才回答得了病人想問的事」。這兩個差很多。他自己想問什麼？你問過他嗎？'},
      {id:'goal',ask:'村長說，比起抽血的數字，他更想知道照片上的東西能穩多久，少吃一段藥日子會不會比較好過。',if:'clue:adapt/goal',
       say:'這句話我要抄下來。他問得比很多做研究的人好。照片上的東西多久會變壞、吃藥的負擔有沒有變、日子好不好過，這些才是他要的。一次抽血降下來，回答不了。我們查的時候，要一直記著他問的是這個。',do:'clue:adapt/goal'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是村長禮拜五那一句「下一步該怎麼做」，不是「這個藥好不好」。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。村長禮拜五要講的話，我們還缺哪一塊？'],
    designs:[
      {id:'pilot',t:'找那些照指數停藥、再吃藥的病人，跟同時期照平常吃法的人比，看誰的照片先變壞。',err:'adapt.err.prof',
       say:'這個有人做過，就是村長參加的那種研究的頭一篇。我記得他們收了三、四十個病人吧，兩組差不多一樣多。……我記性不好，我請以前的學生把原文寄來，數字以原文為準。',
       result:'原文寄來了，2017 年那篇。我記錯了，人沒有那麼多，兩組也不一樣多。到報告的時候，照指數停藥、再吃藥的那組有 11 個人，只有 1 個人的影像看到惡化；同一時期的比較組 16 個人，有 14 個惡化。停停吃吃那組累積吃下去的藥，大約是標準吃法的 47%。比較組是同時期的病人，這一點你記著。',
       do:'clue:adapt/pilot'},
      {id:'follow',t:'問問看，那個研究後來有沒有追得更久，兩組到照片變壞的時間差多少。',if:'flag:adapt.res.pilot|clue:adapt/pilot',
       say:'追得更久……好，這要問那群人後來的報告。我寫信問。',
       result:'回信來了，是 2022 年的報告。它是把同一個研究拉長、再多收幾個人：停停吃吃那組 17 人，同時期照標準吃法的 16 人。兩篇的病人有重疊，所以不能當成兩次各自獨立的證明。到疾病惡化的時間取中位數，停停吃吃那組 33.5 個月，標準那組 14.3 個月。差很多，可是分組不是隨機的，光從這個差距，算不出換吃法本身的效果。',
       do:'clue:adapt/follow clue:adapt/outcome'},
      {id:'model',t:'問做數學模型的人：他們怎麼把腫瘤細胞分群？為什麼要故意留下一些對藥敏感的細胞？',
       say:'你問到那群人最得意的地方了。我有個老朋友跟他們熟，我問他。',
       result:'他回信講得很清楚。模型把細胞分三群：需要雄性素的、自己會做雄性素的、不靠雄性素的。這是照功能分的類別，不是抽血一群一群數出來的。為什麼要留敏感的？模型假定這幾群在搶同一份有限的資源，敏感的清得越乾淨，抗藥那群的對手就越少，叫「競爭釋放」。停藥的時候，敏感的要是長回來、搶得過，就可能拖慢抗藥那群變多。他最後加了一句：記得，競爭是模型的假定。',
       do:'clue:adapt/model clue:adapt/release'},
      {id:'counter',t:'再問同一批人：在什麼情況下，留下敏感細胞也壓不住抗藥的？',if:'flag:adapt.res.model|clue:adapt/release',
       say:'好問題。一個模型要說得出自己什麼時候會錯，才值得信。我再問他一次，他會很高興。',
       result:'他列了兩種。第一，敏感的跟抗藥的根本長在不同的病灶，各住各的，幾乎沒在搶。第二，停藥以後，抗藥的照樣很搶得贏。這兩種情況，留下敏感細胞未必壓得住。要知道是哪一種，得直接去量那幾群細胞，還有它們長在哪裡。',
       do:'clue:adapt/counter'},
      {id:'psa',t:'把參加研究的人的指數曲線都拿來看。只要曲線一直規律地上上下下，就表示抗藥的細胞被清掉了。',
       say:'……你想從一條線，看出裡面有幾群細胞。我先不說好不好。我去問做模型的人，他們每天都在看這種線。',
       result:'他們回信第一句就是：「PSA 是整個人的一個數字。」兩個病人停藥、吃藥的週期長短不一樣，模型可以拿細胞群去解釋，可是不同的細胞組合，也可能畫出差不多的曲線。所以曲線再規律，也說不出抗藥那群是不是清掉了。這個設計不能用，可是這個教訓值得。',
       do:'clue:adapt/proxy'},
      {id:'gap',t:'兩組差了十九個多月。拿這個差距，去算村長照這樣吃，可以多撐多久。',if:'clue:adapt/outcome|spent:adapt.ae.months',
       say:'你想替村長算一個數字。……我懂，他女兒一定也想要這個數字。我去問做統計的老同學。',
       result:'老同學先把數字找給我：後來的追蹤報告，到疾病惡化的時間取中位數，停停吃吃那組 33.5 個月，同時期標準那組 14.3 個月。然後他問我：「這兩組是抽籤分的嗎？」不是。分組不是隨機的，光從這個差距，連換吃法本身的效果都算不出來，更不用說算到村長一個人身上。這個設計不能用。',
       do:'clue:adapt/outcome'},
      {id:'again',t:'請醫院多驗幾次村長的 PSA，看得更清楚一點。',
       say:'……好吧，我問問看。',
       result:'我問了醫院的老同事。他說，同一個抽血多驗幾次，數字還是那個數字。我們缺的不是同一個數字多看幾遍，是問對問題。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，村長那件事，證據能講到哪裡。',
      if:'facts:adapt>=2',
      say:'好，你說。禮拜五村長只會被問一句：「站在病人這邊，下一步該怎麼做？」……想清楚再說。說錯了，他會照著你的話，在一屋子醫生面前講。',
      needs:'clue:adapt/outcome clue:adapt/proxy clue:adapt/release|clue:adapt/counter flag:adapt.res.pilot|flag:adapt.res.follow|flag:adapt.res.model|flag:adapt.res.counter',
      opts:[
        {t:'參加的人指數一直規律地上上下下，就表示抗藥的那群細胞被清掉了。這就是答案，不用再另外驗。',
         no:'不對。PSA 是整個人的一個數字。模型可以拿細胞群去解釋曲線，可是不同的細胞組合，也可能畫出差不多的曲線，曲線本身分不出裡面是哪幾群。你這樣講，會議室裡做模型的人會第一個搖頭。'},
        {t:'病人身上量到的，是兩組不是抽籤分的人、到照片惡化的時間差很多；細胞在搶資源，是模型的假定，指數也分不出各群細胞。所以好不好，要抽籤再比；有沒有在搶，要另外量。',right:true},
        {t:'模型的道理對每個人都一樣：留下敏感的細胞去搶，抗藥的就長不起來。所以一開始吃藥、指數就降不下來的人，也可以這樣停停吃吃。',
         no:'不對。研究收的人，都是一開始吃 abiraterone、指數就明顯降下來的。一開始就沒反應的人，不能直接拿這個結果去套。而且「留下敏感的去搶」是模型的假定，不是量出來的。你這樣講，那些病人會拿村長的話去找醫生。'}
      ],
      ok:'……對。就是這樣。量到的、模型假定的、指數看不出來的，三樣分開放，不要讓哪一樣替另一樣說話。村長禮拜五不用替誰辯護，他只要替病人問下一個研究要怎麼比。你用他聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？哪些是量到的、哪些是模型假定的，你總有一樣說不出根據，我們親手查過的東西也還太少。禮拜五有人問一句「你怎麼知道」，村長就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：在病人身上量到的，是兩組不是隨機分的病人、到影像惡化的時間和用藥量；細胞之間在搶資源，是模型的假定，PSA 曲線也分不出各群細胞。這種吃法好不好，要隨機分組再比；細胞有沒有在競爭，要另外直接量。'
    },
    after:{
      clear:'村長那根圖釘，我換成綠色的了。不是他的病好了，是我們分得清哪些是量到的、哪些還是模型在猜。他後來送了一包春茶過來，說是謝禮，叫我不要跟別人講。',
      shaky:'村長那根，我還是讓它紅著。方向沒錯，可是我們手上的東西不夠。他在會上被多問兩句就答不上來，我聽說了。',
      wrong:'村長那件事，我想了好幾個晚上。我們讓一個模型的假定，替病人身上量到的東西說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'禮拜五晚上，村長從市區打電話來，聲音比平常大：「我照你講的說了。莊主任說，下一個研究就往這個方向排。」掛電話前，他又補了一句：「等指數回到原來那麼高，就重新吃藥，那不等於又壞了。壞沒壞，另外看照片。我跟佩珊講了，她總算沒哭。」',
    shaky:'村長在會上講了，可是莊主任多問了兩句，他就答不上來。回來的公車上，他把筆記本翻來翻去：「你講的方向好像對。可是為什麼要抽籤、為什麼不能看指數就好，我自己都講不清楚。」你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'村長在會上說，指數上上下下，就表示抗藥的細胞被清掉了。會議室安靜了一下。一位做模型的研究員很客氣地說：「林先生，PSA 是整個人的一個數字，我們分不出裡面是哪幾群細胞。」村長回來以後，好幾天沒去麵店吃飯。',
      2:'村長在會上替那些一開始吃藥就沒反應的人說話，說也應該讓他們停停吃吃。他的主治蘇醫師搖搖頭：「研究收的人，都是一開始吃藥，指數就明顯降下來的。」阿坤後來跟你說，他在候診室遇到的那個阿伯，真的跑去跟醫生吵了。'
    }
  }
});
