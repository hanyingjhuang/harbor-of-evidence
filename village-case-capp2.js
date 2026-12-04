// 同一個試驗，兩個時間點: 阿珠 keeps two newspaper clippings about the same aspirin trial, one
// saying it failed and one saying it worked, while her mother and her uncle pull the family in
// opposite directions. Facts come from the CAPP2 case (PMID 19073976); villagers only ever
// paraphrase them.
Village.addCase({
  id:'capp2',source:'19073976',title:'同一個試驗，兩個時間點',giver:'zhu',
  // Publication years villagers mention, checked against PubMed: 19073976 (2008), 32534647 (2020).
  years:['2008','2020'],
  teaser:'雜貨店的阿珠收著兩張剪報，都寫著 CAPP2。一張說阿斯匹靈沒效，一張說會降低大腸癌風險。她媽媽和舅舅為了這兩張紙，快要吵起來了。',
  lead:'雜貨店的阿珠，聽說為了兩張剪報很煩惱。',
  rumors:[
    {from:['lan','ae','hui'],say:'雜貨店阿珠最近怪怪的，報紙都不太賣了，自己拿剪刀剪。剪了兩張一直比，比到客人叫她都沒聽到。我問她看什麼，她說沒有啦。'},
    {from:['kun','zhong','xiong'],err:'capp2.err.useless',say:'阿珠她舅舅上禮拜來，在廟口下棋的時候講的。他說報紙早就寫了，吃阿斯匹靈預防癌症沒效，吃了白吃。他說他姊姊被新聞騙了。……他們家為什麼對這個那麼在意，我就不知道了。'},
    {from:['keeper','shui','tu'],err:'capp2.err.dose',say:'阿珠她媽前幾天來廟裡，說要替全家求平安。她說報紙寫了，阿斯匹靈一天吃六百，就是最好的。我問六百什麼，她說毫克啦。我們這種老人，聽到藥就頭暈。'}
  ],
  clues:{
    'capp2.lynch':'前幾年醫院驗出來，說阿珠家有林奇症候群，一種家族裡傳的體質。',
    'capp2.clips':'阿珠收著兩張剪報，舊的說阿斯匹靈沒效，新的說會降低大腸癌風險，兩張都寫著 CAPP2。',
    'capp2.split':'阿珠的舅舅說吃了白吃；她媽媽要全家大人每天都吃，說報紙上的劑量就是最好的。',
    'capp2.secret':'阿珠拜託你：家裡有林奇症候群這件事，不要跟別人講。她媽媽最怕人家說她們家的血不好。',
    'capp2.consent':'阿珠同意你替她家去問宋小姐和醫護人員她們家的事。',
    'capp2.leaked':'你把阿珠家的事告訴了阿蘭。隔天，雜貨店的客人都在問。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'capp2.err.prof':'capp2/cp_crc','capp2.err.useless':'capp2/cp_time','capp2.err.dose':'capp2/cp_dose','capp2.err.percent':'capp2/cp_hr','capp2.err.safe':'capp2/cp_harm','capp2.err.everyone':'capp2/cp_risk'},
  nodes:[
    // How the case opens: the photographer next door points you there, or enough talk reaches you first.
    {id:'capp2.hui.send',npc:'hui',ask:'阿輝，隔壁的阿珠最近還好嗎？',if:'quest:capp2=rumor rumors:capp2>=1',
     say:'阿珠喔……她這禮拜跑來跟我借了三次放大鏡，說要看報紙上的小字。兩張剪報放在一起一直比。你去問問她，中午她都坐在店門口那張板凳上。她那個人很會操心，你不要讓她更操心。',do:'flag:capp2.sent'},
    {id:'capp2.zhu.open',npc:'zhu',ask:'阿珠姐，聽說妳在比兩張剪報？',if:'quest:capp2=rumor rumors:capp2>=2|flag:capp2.sent',
     say:'……你也聽說了喔。我跟你講，你不要跟別人說。前幾年醫院驗出來，說我們家是什麼林奇症候群，家族遺傳的那種。從那時候開始，我媽天天操心，我舅舅也操心。結果報紙更亂：舊的那張說阿斯匹靈沒效，新的那張說會降低大腸癌。兩張都寫 CAPP2，同一個試驗耶！我舅舅說吃了白吃，我媽說全家都要吃。你說，我要聽誰的？',
     do:'clue:capp2.lynch clue:capp2.clips clue:capp2.secret',
     opts:[
      {t:'兩張我都幫妳讀，看它們各自在說什麼。',do:'quest:capp2=active trust:zhu+1',go:'capp2.zhu.open2'},
      {t:'新的應該比較準啦，新的研究都會推翻舊的。',do:'quest:capp2=active flag:capp2.agreed',go:'capp2.zhu.open3'},
      {t:'這種事要問醫生，我們外行人不要亂猜。',do:'quest:capp2=active trust:zhu-1',go:'capp2.zhu.hurt'}
     ]},
    {id:'capp2.zhu.open2',npc:'zhu',say:'好啊，你讀書人眼睛比較好。剪報在收銀機那頭的抽屜裡，舊的那張是我舅舅的，新的是我媽剪的。你要看就看，不要弄皺，我媽會罵。',do:'flag:capp2.clipsok'},
    {id:'capp2.zhu.open3',npc:'zhu',say:'你也這樣想喔？我媽聽到一定很高興。……可是我舅舅會氣死。剪報在收銀機那頭的抽屜，你自己看，看完再跟我講一次。',do:'flag:capp2.clipsok'},
    {id:'capp2.zhu.hurt',npc:'zhu',say:'外行人？我就是外行人才問你啊。醫生講話很快，講完就叫下一號。我媽連「腺瘤」兩個字都聽不懂。',
     opts:[
      {t:'對不起。我先把兩張剪報讀懂，再陪妳去問。',do:'trust:zhu+1',go:'capp2.zhu.open2'},
      {t:'我只是說，這不是我們能決定的。',do:'trust:zhu-1 flag:capp2.zhu.cold',go:'capp2.zhu.cold'}
     ]},
    {id:'capp2.zhu.cold',npc:'zhu',say:'好啦，那你去問醫生。我要顧店了，電池在第二排，自己拿。'},

    // What the family is arguing about, as 阿珠 tells it.
    {id:'capp2.zhu.ask',npc:'zhu',ask:'妳最想弄清楚的是什麼？',if:'quest:capp2=active',
     say:'我媽最怕的，是以後會不會得大腸癌。舊的那篇……好像把腺瘤，就是腸子裡那種瘜肉，跟已經是癌症的算在一起。我不知道那個能不能拿來回答她。',do:'clue:capp2/cp_ask'},
    {id:'capp2.zhu.mother',npc:'zhu',ask:'妳媽媽怎麼說？',if:'quest:capp2=active',err:'capp2.err.safe',
     say:'我媽喔，她看新的那張，說兩組的副作用都差不多，所以阿斯匹靈很安全，誰吃都沒關係。她要全家大人每天都吃，說報紙上寫的劑量就是最好的。我說要先問醫生，她說醫生很忙，叫阿凱拿就好。',do:'clue:capp2.split'},
    {id:'capp2.zhu.uncle',npc:'zhu',ask:'妳舅舅怎麼說？',if:'quest:capp2=active',err:'capp2.err.useless',
     say:'他拿舊的那張給我看，說好幾年前就寫了，兩組都一樣，吃了白吃。他說新的那篇一定是哪裡算錯了，同一個試驗，怎麼可能前面沒效、後面又有效？……他這樣講，好像也有道理。',do:'clue:capp2.split'},
    {id:'capp2.zhu.store',npc:'zhu',ask:'這間店，以前是妳媽媽在顧？',if:'quest:capp2=active !flag:capp2.zhu.cold',
     say:'對啊，從我阿母那時候開到現在。以前賣醬油、賣米，現在賣手機儲值卡。她現在腳不好，還是每天下來坐一下，看誰來買東西。她操心了一輩子，現在又多一件。',
     opts:[
      {t:'那我更要把這件事問清楚，讓她少操心一點。',do:'trust:zhu+1'},
      {t:'老人家本來就愛操心啦。',do:''}
     ]},
    {id:'capp2.zhu.prof',npc:'zhu',ask:'這件事，妳有找誰商量過嗎？',if:'quest:capp2=active !met:prof',
     say:'商量？我媽只聽報紙的，我舅舅只聽他自己的。……啊，那個朱教授，每個禮拜來買電池跟茶葉的那個。她每次都問我們家誰生過什麼病，我都打哈哈帶過去。她以前好像是研究這個的。你去問她吧，我們家的事跟她講沒關係，她嘴巴應該很緊，她根本不跟人聊天。',do:'flag:prof.known flag:hint.zhu flag:capp2.profok'},
    {id:'capp2.zhu.consent',npc:'zhu',ask:'我想去問宋小姐妳們家的事，可以嗎？',if:'quest:capp2=active trust:zhu>=1 !flag:capp2.zhu.cold !clue:capp2.consent',
     say:'宋小姐喔，來我們家訪過兩次的那個。她下午常來店門口，買一瓶水站著喝。你問吧，跟她說是我說可以的。不要問到我媽哭就好。',do:'clue:capp2.consent'},
    // Telling the salon what she asked you to keep quiet comes back to her the next morning.
    {id:'capp2.zhu.leak',npc:'zhu',force:true,if:'flag:capp2.leaked !flag:capp2.leakfaced',
     say:'……你過來一下。今天早上有三個客人問我媽，我們家的血是不是有問題。我媽躲在樓上，一整個早上都沒下來。她們說是阿蘭講的，阿蘭說是聽你講的。我不是拜託過你嗎？',
     opts:[
      {t:'是我講的。我不該講，對不起。',do:'trust:zhu-2 flag:capp2.leakfaced unflag:capp2.clipsok',go:'capp2.zhu.leak.own'},
      {t:'不是我，一定是阿蘭自己猜的。',do:'trust:zhu-3 flag:capp2.leakfaced flag:capp2.zhu.cold flag:capp2.lied unflag:capp2.clipsok',go:'capp2.zhu.leak.deny'}
     ]},
    {id:'capp2.zhu.leak.own',npc:'zhu',say:'……你承認就好。可是我媽那邊，我不知道要怎麼跟她講。剪報我收起來了，你不用再看了。'},
    {id:'capp2.zhu.leak.deny',npc:'zhu',say:'阿蘭自己猜的。……好，我知道了。'},
    // Siding with the newer clipping too early comes back once the long-term numbers are in.
    {id:'capp2.zhu.backtrack',npc:'zhu',force:true,if:'flag:capp2.agreed clue:capp2/cp_time',
     say:'欸，我舅舅來過了。我跟他說，調查員說新的會推翻舊的。他問我：同一個試驗，怎麼推翻自己？我答不出來。你現在問清楚了，還是一樣嗎？',
     opts:[
      {t:'我上次講錯了。兩篇問的不是同一個問題，我重新講給妳聽。',do:'trust:zhu-1'},
      {t:'反正新的比較新嘛。',do:'trust:zhu-2'}
     ]},

    // 阿蘭 wants to know why you keep visiting the sundry store.
    {id:'capp2.lan.pry',npc:'lan',force:true,if:'quest:capp2=active clue:capp2.secret !flag:capp2.pried',
     say:'欸，你最近一直往阿珠那裡跑喔。她家最近常有醫院的人進進出出，阿珠又天天在剪報紙……是不是她們家有什麼，遺傳的？你跟我講，我嘴巴很緊的啦。',
     opts:[
      {t:'好像是吧，醫院說是什麼林奇的，會遺傳。妳不要說出去喔。',do:'flag:capp2.pried flag:capp2.leaked clue:capp2.leaked trust:lan+1',go:'capp2.lan.reward'},
      {t:'妳想知道，就去問她本人。',do:'flag:capp2.pried trust:lan-1',go:'capp2.lan.huff'},
      {t:'那是她們家的事，我不方便講。',do:'flag:capp2.pried'}
     ]},
    {id:'capp2.lan.reward',npc:'lan',err:'capp2.err.safe',
     say:'我就知道！你放心啦。……那我也跟你講一件事：阿珠她媽上禮拜來洗頭，說要叫全家每天吃阿斯匹靈。她說報紙寫了，吃藥那組跟沒吃藥那組的副作用都一樣，所以一點都不危險。',do:'clue:capp2.split'},
    {id:'capp2.lan.huff',npc:'lan',say:'唷，這麼神秘。好啦好啦，不問就不問。'},

    // Villagers who read the same news.
    {id:'capp2.ae.percent',npc:'ae',ask:'阿娥姐，最近客人有在講阿斯匹靈的新聞嗎？',if:'quest:capp2=active',err:'capp2.err.percent',
     say:'有啊，有個客人拿報紙來講，說新的研究那個什麼……0.65，就是一百個人裡少 35 個得癌症。少三成五耶！那麼好的東西，我在想我要不要也去買來吃。'},
    {id:'capp2.zhong.everyone',npc:'zhong',ask:'阿忠，你也看到阿斯匹靈的新聞了？',if:'quest:capp2=active',err:'capp2.err.everyone',
     say:'看到了！我跟你講，如果阿斯匹靈可以預防癌症，那我們這個「癌症村」，大家一起吃就好了啊。我要去跟村長建議，村裡統一買，量大比較便宜。記者下次來，就寫我們是「阿斯匹靈村」。'},

    // 宋怡婷 visits the family; she discusses them only with consent.
    {id:'capp2.song.closed',npc:'song',ask:'宋小姐，我在幫雜貨店阿珠家了解她們家的事。',if:'quest:capp2=active !clue:capp2.consent',once:false,
     say:'不好意思，不管是誰家的事，我都要本人或家屬同意才能講。哪一家是不是我的個案，我也不能說。一般的問題我可以回答。'},
    {id:'capp2.song.short',npc:'song',ask:'CAPP2 早期那篇報告，是怎麼算的？',if:'quest:capp2=active',
     say:'早期那篇平均追蹤 29 個月。它把腺瘤，就是腸子裡的一種瘜肉，跟癌症放在一起，當作「腸道腫瘤」來算。阿斯匹靈那組是 18.9%，安慰劑那組是 19.0%，幾乎一樣。',do:'clue:capp2/cp_short'},
    {id:'capp2.song.risk',npc:'song',ask:'那個試驗的結果，可以套在每個家人身上嗎？',if:'quest:capp2=active',
     say:'這是我最常被問的。參加那個試驗的人都有林奇症候群，他們本來的風險就跟一般人不一樣。就算是同一家人，每個人的情況也不同。只靠這個試驗，算不出家裡每一個人能得到多少好處。',do:'clue:capp2/cp_risk'},
    {id:'capp2.song.time',npc:'song',ask:'同一個試驗，為什麼早期說沒效、後來說有效？',if:'quest:capp2=active clue:capp2/cp_short clue:capp2/cp_crc',
     say:'因為兩次問的不是同一個問題。早期那次看的是：短短幾年內，瘜肉加上癌症的比例。後來那次看的是：多年以後，第一次得大腸直腸癌的時間。兩個結果放在一起，也推不出阿斯匹靈是從哪一天開始有作用的。',do:'clue:capp2/cp_time'},
    {id:'capp2.song.other',npc:'song',ask:'那大腸以外的癌症呢？',if:'quest:capp2=active clue:capp2/cp_crc',
     say:'大腸直腸以外、跟林奇症候群有關的癌症，兩組各有 36 個人得到。資料沒有看到一樣的保護效果，可是兩邊人數一樣，也不夠證明效果完全是零。',do:'clue:capp2/cp_other'},
    {id:'capp2.song.open',npc:'song',ask:'宋小姐，阿珠同意我來問她們家的事了。',if:'quest:capp2=active clue:capp2.consent',
     say:'嗯，阿珠姐有打給我。她們家我訪過兩次，阿嬤每次都拿剪報給我看。你想問什麼？我盡量講白話。',do:'trust:song+1',
     opts:[
      {t:'謝謝。我一題一題問。',do:'trust:song+1 flag:capp2.songopen'},
      {t:'妳把她們家的檢查報告給我看，比較快。',do:'trust:song-1 flag:capp2.songopen',go:'capp2.song.no'}
     ]},
    {id:'capp2.song.no',npc:'song',say:'……報告是她們的，要給誰看是她們決定，不是我。你問，我回答。'},
    {id:'capp2.song.mother',npc:'song',ask:'阿珠的媽媽想叫全家每天吃阿斯匹靈，說兩組副作用一樣，很安全。',if:'flag:capp2.songopen',
     say:'阿嬤的心情我懂。報紙上講的是，那批人在吃藥的那幾年，兩組的不良事件差不多。可是那受到人數、追蹤多久、收什麼人的限制。回到她們家每一個人，出血的風險要各自評估。要不要吃，我會請她們一起回門診，跟醫師一個一個談。',do:'clue:capp2/cp_harm'},

    // 阿凱: the drug and its dose in general, never who asked about it.
    {id:'capp2.kai.dose',npc:'kai',ask:'阿凱，阿斯匹靈每天 600 毫克，是最好的劑量嗎？',if:'quest:capp2=active',
     say:'600 毫克是那個試驗拿來跟安慰劑比的劑量。它沒有把幾種劑量放在一起直接比，所以不能說它最好。要選最適合的劑量，要看不同劑量直接比較的結果。',do:'clue:capp2/cp_dose'},
    {id:'capp2.kai.harm',npc:'kai',ask:'試驗說兩組副作用差不多，那吃了就安全嗎？',if:'quest:capp2=active clue:capp2/cp_dose',
     say:'能說的是，那一批人在吃藥的那段期間，兩組的不良事件差不多。可是那受到人數、追蹤多久、收什麼人限制。回到每一個人，出血的風險還是要另外評估。阿斯匹靈要醫師開，我不能就這樣拿給你。誰來問過我什麼，我也不會講。',do:'clue:capp2/cp_harm'},
    {id:'capp2.kai.pp',npc:'kai',ask:'只算吃滿兩年的人效果比較好，是不是表示要吃久一點？',if:'quest:capp2=active clue:capp2/cp_dose',
     say:'那段我看過。只留下吃滿兩年的人，剩 509 位，危險比是 0.56。可是誰吃得滿兩年，是分組以後，那些人自己的行為選出來的。所以不能光拿 0.56 去跟原本分組算的那個危險比比一比，就決定哪一種吃法最好。',do:'clue:capp2/cp_pp'},

    // 王醫師, on his clinic mornings: general answers about the published trial.
    {id:'capp2.doc.itt',npc:'doctor',ask:'醫師，試驗裡有人中途停藥，分析的時候算哪一組？',if:'quest:capp2=active',
     say:'照原本抽籤分到的那組算，這叫意向治療分析。這樣兩組一開始的條件還是可以比。它估計的，是「被分到這個策略」的效果，不是「乖乖吃完」的效果。',do:'clue:capp2/cp_itt'},
    {id:'capp2.doc.crc',npc:'doctor',ask:'CAPP2 長期追蹤下來，結果是多少？',if:'quest:capp2=active',
     say:'平均追了大約十年。阿斯匹靈組 427 個人裡，有 40 個得了大腸直腸癌；安慰劑組 434 個人裡有 58 個。照原本分組算的危險比是 0.65，95% 信賴區間是 0.43 到 0.97。',do:'clue:capp2/cp_crc'},
    {id:'capp2.doc.hr',npc:'doctor',ask:'危險比 0.65，是不是每一百個人少 35 個得癌症？',if:'quest:capp2=active clue:capp2/cp_crc',
     say:'不是，這兩個意思不一樣。危險比比的是追蹤期間，事件隨著時間發生的速率。要算每一百個人差幾個，要拿兩組得病的人數，各除以各組的總人數，另外算。',do:'clue:capp2/cp_hr'},
    {id:'capp2.doc.pp',npc:'doctor',ask:'只看吃滿兩年的人，數字為什麼不一樣？',if:'quest:capp2=active clue:capp2/cp_itt',
     say:'限縮到吃滿兩年的 509 個人，危險比是 0.56。可是這群人是分組以後，照他們自己的行為選出來的，不是抽籤決定的。所以不能只看這兩個危險比差多少，就推論哪一種療程最好。',do:'clue:capp2/cp_pp'},
    {id:'capp2.doc.time',npc:'doctor',ask:'早期說沒效，後來說有效，是哪一個錯了？',if:'quest:capp2=active clue:capp2/cp_short clue:capp2/cp_crc',
     say:'不一定有誰錯。早期看的是短時間內腺瘤加癌症的比例，後來看的是多年以後第一次得大腸直腸癌的時間，回答的是不同的問題。兩個結果也不能拿來推算，阿斯匹靈是哪一天開始有作用。',do:'clue:capp2/cp_time'},
    {id:'capp2.doc.harm',npc:'doctor',ask:'兩組副作用差不多，就可以放心吃嗎？',if:'quest:capp2=active',
     say:'試驗吃藥那段期間，兩組的不良事件相近。這個觀察受到樣本數、追蹤期間和收案族群的限制。每一個病人的出血風險，還是要另外評估。',do:'clue:capp2/cp_harm'},
    {id:'capp2.doc.risk',npc:'doctor',ask:'這個結果，可以用在村子裡每個人身上嗎？',if:'quest:capp2=active',
     say:'參加的都是林奇症候群的人，他們的基礎風險跟一般人不一樣。就算是同一個家族，只靠這個試驗，也算不出每個人的絕對好處。',do:'clue:capp2/cp_risk'},
    {id:'capp2.doc.closed',npc:'doctor',ask:'醫師，可以請教阿珠家的事嗎？',if:'quest:capp2=active !clue:capp2.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。家屬同意的話再來。一般的問題我可以回答。'},

    // 怡君 studies how cells fix copying errors, and refuses to oversell it.
    {id:'capp2.yj.mech',npc:'yijun',ask:'你做的是細胞改錯字，那阿斯匹靈是怎麼預防的？',if:'quest:capp2=active',
     say:'你以為我會講一大串對不對？我很想，可是老實說：分組、追蹤，能告訴你兩組最後差多少，這是效果的證據。藥是走哪一條路把風險降下來，要另外做能把不同機制分開的測量或實驗。試驗本身回答不了。',do:'clue:capp2/cp_mech'},
    {id:'capp2.yj.hr',npc:'yijun',ask:'危險比 0.65，到底是什麼意思？',if:'quest:capp2=active clue:capp2/cp_crc',
     say:'它不是「少了百分之三十五的人」喔。危險比比的是追蹤的時候，事件隨時間發生的速率。你要知道每一百個人差幾個，就拿兩組各自的罹癌人數除以各自的總人數，自己算。兩個數字不要混在一起。',do:'clue:capp2/cp_hr'},

    // The conversation that closes the case: 阿珠, with her mother down from upstairs.
    {id:'capp2.zhu.final',npc:'zhu',ask:'阿珠姐，剪報的事，我大概問清楚了。',if:'quest:capp2=active facts:capp2>=3 !flag:capp2.zhu.cold|trust:zhu>=0',
     say:'我媽也下來了，你坐。……兩張剪報都在這裡。你直接講，到底哪一張對？我們家，到底能不能吃？',
     opts:[
      {t:'只看吃滿兩年的人，危險比 0.56，比 0.65 還好。所以照那樣吃，每天 600 毫克就是最好的劑量，家裡大人都吃。',verdict:'wrong',dec:2},
      {t:'照原本抽籤分組，十年下來吃藥那組大腸癌比較少，40 對 58 人，還有不確定，也只講林奇症候群的人。劑量沒比過，先問出血。',verdict:'right',dec:1},
      {t:'舊報紙寫得很清楚，兩組 18.9% 對 19.0%，根本一樣。新的那篇八成是算錯了，舅舅說得對，阿斯匹靈不用吃。',verdict:'wrong',dec:0}
     ]},
    {id:'capp2.hui.final.cold',npc:'hui',ask:'阿輝，阿珠家的事，我大概問清楚了。',if:'quest:capp2=active facts:capp2>=3 flag:capp2.zhu.cold trust:zhu<0',
     say:'阿珠說她不想再跟你講了。可是她媽媽剛好在我這裡拍沙龍照，說想聽你講。老人家耳朵不好，你講大聲一點。……（阿珠的媽媽坐在布景前面，手上拿著那張新的剪報）「少年仔，你講，我們家能不能吃？」',
     opts:[
      {t:'只看吃滿兩年的人，危險比 0.56，比 0.65 還好。所以照那樣吃，每天 600 毫克就是最好的劑量，家裡大人都吃。',verdict:'wrong',dec:2},
      {t:'照原本抽籤分組，十年下來吃藥那組大腸癌比較少，40 對 58 人，還有不確定，也只講林奇症候群的人。劑量沒比過，先問出血。',verdict:'right',dec:1},
      {t:'舊報紙寫得很清楚，兩組 18.9% 對 19.0%，根本一樣。新的那篇八成是算錯了，舅舅說得對，阿斯匹靈不用吃。',verdict:'wrong',dec:0}
     ]},

    // Afterwards the village remembers what you said.
    {id:'capp2.after.clear',npc:'zhu',ask:'阿珠姐，妳媽媽最近好嗎？',if:'flag:capp2.clear',after:true,
     say:'我們上禮拜全家去門診，連我舅舅都去了。醫生一個一個問，問誰有沒有胃出血過。我媽回來說，原來吃藥也要排隊問。兩張剪報，她夾在同一個資料夾裡了。'},
    {id:'capp2.after.shaky',npc:'zhu',ask:'阿珠姐，妳媽媽最近好嗎？',if:'flag:capp2.shaky',after:true,
     say:'我媽還是想吃，我舅舅還是說白吃。你講的我覺得有道理，可是他們一問「根據在哪裡」，我就講不出來了。'},
    {id:'capp2.after.wrong',npc:'zhu',ask:'阿珠姐，妳媽媽最近好嗎？',if:'flag:capp2.wrong',after:true,
     say:'……宋小姐上禮拜又來了，跟我媽講了很久。她說，你之前講的，跟那篇論文講的不一樣。我媽現在連報紙都不太看了。'}
  ],
  items:[
    // The two clippings in the drawer at the till end of the counter, the old one the uncle's and the new one the mother's.
    {id:'capp2.clips',name:'兩張剪報',model:'clipping',at:'sundry.till',y:.92,if:'quest:capp2=active flag:capp2.clipsok trust:zhu>=0',
     say:'收銀機旁邊的抽屜裡有兩張剪報，用迴紋針夾在一起。舊的那張已經發黃，標題寫「阿斯匹靈預防遺傳性大腸癌？試驗：無效」。新的那張比較白：「長期追蹤：阿斯匹靈降低林奇症候群大腸癌風險」。',
     opts:[
      {t:'讀舊的那張',if:'!clue:capp2/cp_short',go:'capp2.clips.old',mins:6},
      {t:'讀新的那張',if:'!clue:capp2/cp_crc|!clue:capp2/cp_dose',go:'capp2.clips.new',mins:6},
      {t:'先放回去',do:''}
     ]},
    {id:'capp2.clips.old',name:'兩張剪報',model:'clipping',noplace:true,do:'clue:capp2/cp_short',
     say:'舊的那篇是 2008 年的報導。寫著：平均追蹤 29 個月，把腺瘤，就是腸子裡的一種瘜肉，和癌症算在一起，當作腸道腫瘤。阿斯匹靈組 18.9%，安慰劑組 19.0%。旁邊有人用紅筆寫了兩個大字：「白吃」。'},
    {id:'capp2.clips.new',name:'兩張剪報',model:'clipping',noplace:true,do:'clue:capp2/cp_rand clue:capp2/cp_crc',
     say:'新的那篇是 2020 年的報導。寫著：有 861 個人同意抽籤分組，427 個人分到阿斯匹靈，434 個人分到安慰劑，雙盲，誰吃的是哪一種，病人和醫生都不知道。平均追了大約十年，阿斯匹靈組 40 人、安慰劑組 58 人得了大腸直腸癌。危險比 0.65，95% 信賴區間 0.43 到 0.97。',
     opts:[
      {t:'讀旁邊的小方塊',if:'!clue:capp2/cp_dose',go:'capp2.clips.box',mins:3},
      {t:'先放回去',do:''}
     ]},
    {id:'capp2.clips.box',name:'兩張剪報',model:'clipping',noplace:true,do:'clue:capp2/cp_dose',
     say:'小方塊寫著：試驗的劑量是每天 600 毫克，拿來跟安慰劑比。它沒有拿幾種劑量互相比較，所以不知道哪一種劑量的好處和傷害最划算。阿珠的媽媽在「600」旁邊畫了一個大圈。'},
    // 怡君's laptop and her school's journal access.
    {id:'capp2.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:capp2=active tool:login.yijun',
     say:'你用怡君給的帳號登入學校的期刊資料庫，搜尋 CAPP2。最上面是長期追蹤的那篇，下面是早期的那篇。',
     opts:[
      {t:'打開長期追蹤那篇，先讀方法',if:'!clue:capp2/cp_itt',go:'capp2.laptop.method',mins:15},
      {t:'讀長期追蹤的結果',if:'!clue:capp2/cp_crc|!clue:capp2/cp_pp|!clue:capp2/cp_hr|!clue:capp2/cp_other',go:'capp2.laptop.result',mins:15},
      {t:'打開早期那篇',if:'!clue:capp2/cp_short',go:'capp2.laptop.old',mins:15},
      {t:'讀副作用和討論',if:'!clue:capp2/cp_harm|!clue:capp2/cp_risk|!clue:capp2/cp_time',go:'capp2.laptop.disc',mins:15},
      {t:'先關掉',do:''}
     ]},
    {id:'capp2.laptop.method',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_rand clue:capp2/cp_itt',
     say:'方法寫著：861 名受試者同意參加阿斯匹靈的隨機分派，427 人分到阿斯匹靈，434 人分到安慰劑，雙盲。分析用的是意向治療：中途停藥的人，也留在原本分到的那組，比的是「被分派到這個策略」的效果。'},
    {id:'capp2.laptop.result',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_crc',
     say:'主要結果：平均追蹤約十年，阿斯匹靈組 427 人裡 40 人得了大腸直腸癌，安慰劑組 434 人裡 58 人。意向治療的危險比 0.65，95% 信賴區間 0.43 到 0.97。下面還有好幾段。',
     opts:[
      {t:'讀只算吃滿兩年的那段',if:'!clue:capp2/cp_pp',go:'capp2.laptop.pp',mins:10},
      {t:'讀統計方法的註解',if:'!clue:capp2/cp_hr',go:'capp2.laptop.hr',mins:10},
      {t:'讀大腸以外的癌症',if:'!clue:capp2/cp_other',go:'capp2.laptop.other',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'capp2.laptop.pp',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_pp',
     say:'只算達到兩年介入的 509 人，危險比是 0.56。你注意到，這群人是在隨機分派之後，依照他們自己的行為選出來的。光看兩個危險比的差，推不出最好的療程。'},
    {id:'capp2.laptop.hr',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_hr',
     say:'註解寫：Cox 模型的危險比，比較的是事件隨時間發生的瞬時速率。兩組各有多少比例的人得病、相差多少，要用兩組的人數和事件數另外計算，不能從 0.65 直接換算。'},
    {id:'capp2.laptop.other',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_other',
     say:'大腸直腸以外、跟林奇症候群有關的癌症，兩組各有 36 位受試者得到。資料沒有顯示同樣的保護效果，可是相同的人數，也不足以證明效果完全是零。'},
    {id:'capp2.laptop.old',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_short',
     say:'2008 年的早期報告：平均追蹤 29 個月，把腺瘤或癌症都算成腸道腫瘤事件。阿斯匹靈的比較裡，兩組的事件比例是 18.9% 和 19.0%。'},
    {id:'capp2.laptop.disc',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_harm',
     say:'副作用那段寫：介入期間，兩組的不良事件相近。你在旁邊的討論裡讀到，這個觀察受到樣本數、追蹤期間和試驗族群的限制，個別病人的出血風險還是要另外評估。',
     opts:[
      {t:'讀討論裡講適用範圍的那段',if:'!clue:capp2/cp_risk',go:'capp2.laptop.risk',mins:10},
      {t:'把兩篇的時間軸放在一起看',if:'clue:capp2/cp_short clue:capp2/cp_crc !clue:capp2/cp_time',go:'capp2.laptop.time',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'capp2.laptop.risk',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_risk',
     say:'討論寫著：受試者都是林奇症候群，基礎風險跟一般人不同。只靠這個試驗，不能推算一個家族裡每個人的絕對好處。'},
    {id:'capp2.laptop.time',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:capp2/cp_time',
     say:'你把兩篇並排：早期那篇看的是短期內腺瘤加癌症的比例，長期那篇看的是多年後第一次得大腸直腸癌的時間。兩個問題不一樣，也不能拿來推算阿斯匹靈哪一天開始有作用。'}
  ],
  // The professor: what the professor wants to hear about the family, the parts of the trial she can look into, and
  // how far the evidence goes. The records say the trial cannot show how aspirin works, so the last
  // step bounds the claim: who it applies to, what each report counted, and what stays unanswered.
  lab:{
    open:{say:'阿珠？雜貨店那個……賣電池的。我每次買茶葉，她都問我要不要袋子。……你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'clips',ask:'阿珠收著兩張剪報，都寫著 CAPP2，一張說阿斯匹靈沒效，一張說會降低大腸癌風險。',if:'clue:capp2.clips',
       say:'同一個試驗，一張說沒效，一張說有效。……先別急著說誰錯。一個試驗可以報告好幾次，每一次算的東西不一定一樣。可是是不是這樣，我要看到原文才講。先釘上去，打個問號。'},
      {id:'split',ask:'阿珠的媽媽要全家大人每天都吃，舅舅說吃了白吃。',if:'clue:capp2.split',
       say:'一個說全家吃，一個說白吃，兩個人手上拿的都是報紙。……我猜兩個人都只讀了一半，可是猜不算數。茶要不要？我再泡一壺。'},
      {id:'lynch',ask:'醫院說阿珠家有林奇症候群，一種家族裡傳的體質。阿珠說可以跟您講。',if:'clue:capp2.lynch clue:capp2.consent|flag:capp2.profok',
       say:'林奇。……這個我熟。那個試驗收的，都是有林奇症候群的人，他們本來的風險就跟一般人不一樣。所以就算試驗有結果，也只能先講到這一群人。家裡每一個人能得到多少好處，單靠這個試驗算不出來，同一家人也一樣。',do:'clue:capp2/cp_risk'},
      {id:'leaked',ask:'我……把阿珠家的事講給美髮院的阿蘭聽了。',if:'clue:capp2.leaked',
       say:'美髮院的……阿南？阿蘭。你講給她聽？……那等於講給整條街聽。我們要的是她們家信得過我們，不是比誰先知道。這一根，我先不釘。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是「阿珠家到底能不能吃、證據講到哪裡」，不是「阿斯匹靈好不好」。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。阿珠的媽媽要的那句話，我們還缺哪一塊？'],
    designs:[
      {id:'long',t:'找一群有林奇症候群的人，抽籤分成吃阿斯匹靈跟吃安慰劑兩組，追很多年，看誰後來得了大腸直腸癌。',err:'capp2.err.prof',
       say:'這就是新的那張剪報講的。我記得他們追了五、六年吧，不算太久。我記性不好，原文來了再說，數字以原文為準。我寫信去要。',
       result:'原文寄來了，2020 年那篇。我記錯了：不是五、六年，平均追了大約十年。同意參加阿斯匹靈那個抽籤分組的有 861 個人，427 個分到阿斯匹靈，434 個分到安慰劑，雙盲，吃的是哪一種，病人跟醫生都不知道。十年下來，阿斯匹靈那組 427 個人裡有 40 個得了大腸直腸癌，安慰劑那組 434 個人裡有 58 個。照原本分組算的危險比是 0.65，95% 信賴區間 0.43 到 0.97。你注意，抽籤分組加上追蹤，給的是效果的證據：兩組最後差多少。阿斯匹靈是走哪一條路把風險降下來的，要另外做能把不同機制分開的測量或實驗，這個試驗回答不了。',
       do:'clue:capp2/cp_rand clue:capp2/cp_crc clue:capp2/cp_mech'},
      {id:'timeline',t:'把早期那次跟長期那次的結果攤在一起，看兩次各算的是什麼、追了多久。',if:'flag:capp2.res.long|flag:capp2.res.short|clue:capp2/cp_crc',
       say:'好。同一個試驗，兩個時間點，最怕的就是拿一個去打另一個。我請以前一起做統計的老同學幫我看。',
       result:'老同學把兩篇攤在一起看了一個晚上。早期那次，看的是短短幾年內，腺瘤加上癌症合起來的比例；長期那次，看的是多年以後第一次得大腸直腸癌的時間。兩次回答的是不同的問題。他還特別說：兩個結果放在一起，也推不出阿斯匹靈是從哪一天開始有作用的。',
       do:'clue:capp2/cp_time'},
      {id:'other',t:'看大腸直腸以外、跟林奇症候群有關的其他癌症，兩組有沒有差。',if:'flag:capp2.res.long|clue:capp2/cp_crc',
       say:'好問題。阿珠家怕的不只大腸。我請同事翻到後面那一段。',
       result:'同事回信了。大腸直腸以外、跟林奇症候群有關的癌症，兩組各有 36 個人得到。資料沒有看到一樣的保護效果；可是兩邊人數一樣，也不夠證明效果完全是零。其他的癌別，要各自的證據，不能拿大腸的結果去套。',
       do:'clue:capp2/cp_other'},
      {id:'short',t:'找有林奇症候群的人抽籤分組，追兩年左右就好，把腸子裡長瘜肉的跟得癌症的加在一起算，看兩組差多少。',if:'clue:capp2.clips|clue:capp2.lynch',
       say:'快、省、看得到東西。……我先不說好不好。我去問問看，有沒有人這樣做過。',
       result:'有人做過，就是舊的那張剪報，2008 年那篇早期報告。平均追蹤 29 個月，把腺瘤，就是腸子裡的瘜肉，跟癌症合在一起，算成腸道腫瘤。阿斯匹靈那組 18.9%，安慰劑那組 19.0%。可是你想想阿珠的媽媽怕的是什麼：多年以後會不會得大腸直腸癌。把瘜肉跟已經發生的癌症加在一起，只追兩年多，回答的是另一個問題。這個設計回答不了她，可是這個教訓值得。',
       do:'clue:capp2/cp_short clue:capp2/cp_ask'},
      {id:'perprot',t:'只看真的乖乖吃滿兩年的人，效果最好的那種吃法跟劑量，就照著吃。',if:'clue:capp2.split|clue:capp2/cp_dose|flag:capp2.res.long',
       say:'你想從最聽話的那群人身上，挑出最好的吃法。……很多人這樣想過，包括我年輕的時候。我去問做統計的老同學。',
       result:'回信很長。先說他們真的這樣算過：只留下吃滿兩年的 509 個人，危險比是 0.56。可是誰吃得滿兩年，是分組以後，照每個人自己的行為選出來的，不是抽籤決定的。所以拿 0.56 跟原本分組算的那個比一比，推不出最好的吃法。原本分組的那種算法叫意向治療，中途停藥的人也留在原來那組，比的是「被分到這個策略」的效果。至於劑量，試驗只拿每天 600 毫克跟安慰劑比，沒有把幾種劑量放在一起比。這個設計挑不出最好的劑量。',
       do:'clue:capp2/cp_pp clue:capp2/cp_itt clue:capp2/cp_dose'},
      {id:'chair',t:'打聽看看，那個試驗的主持人自己有沒有每天吃阿斯匹靈。',
       say:'……你想知道醫生自己吃不吃。好吧，我也好奇，我問問看。',
       result:'我同事說他不知道，也不好意思問人家。就算問到了，一個人吃不吃，也說不出那個試驗量到了什麼。一壺茶喝完，人情少了一個，什麼也沒多知道。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，阿珠家那兩張剪報，證據能講到哪裡。',
      if:'facts:capp2>=4',
      say:'好，你說。阿珠家只想知道一件事：到底能不能吃。……想清楚再說。說錯了，她媽媽明天就叫全家照著你的話做。',
      needs:'clue:capp2/cp_mech clue:capp2/cp_risk clue:capp2/cp_time clue:capp2/cp_hr clue:capp2/cp_pp clue:capp2/cp_harm flag:capp2.res.long|flag:capp2.res.timeline|flag:capp2.res.other',
      opts:[
        {t:'吃滿兩年的那群人危險比更低，所以照那樣吃最好。每天 600 毫克，就是全家最安全、最划算的吃法。',
         no:'不對。吃滿兩年的那 509 個人，是分組以後照自己的行為選出來的，不是抽籤決定的。試驗也只拿一種劑量跟安慰劑比，沒有比過幾種劑量。「最好」「最安全」，它都給不起。你這樣講，她媽媽明天就去藥局吵。'},
        {t:'照原本抽籤分組，十年下來吃藥那組大腸癌比較少。可是這只講林奇症候群那群人，劑量沒比過，出血也要一個一個看。',right:true},
        {t:'早期那次兩組幾乎一模一樣，那就是沒效。後來那次只是追得比較久剛好碰到，不能算數，舅舅說得對。',
         no:'不對。早期那次追了兩年多，把瘜肉跟癌症加在一起算；長期那次看的是多年以後第一次得大腸直腸癌。兩次問的不是同一個問題，拿前面的去排除後面的，說不通。你這樣講，舅舅就把新的那張丟進回收箱了。'}
      ],
      ok:'……對。就是這樣。兩張剪報都沒說錯，只是問的東西不一樣。阿斯匹靈是走哪一條路把風險降下來的，這個試驗回答不了，我也不知道。你用她媽媽聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？兩次各算了什麼、危險比是什麼意思、吃滿兩年的人怎麼來的，你總有一件說不出根據，我們親手查過的東西也還太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：照原本抽籤分組，十年下來阿斯匹靈那組得大腸直腸癌的人比較少，可是那是林奇症候群那群人比出來的；早期那次算的是瘜肉加癌症，問的是另一個問題。危險比不是每一百人少幾個，吃滿兩年的人是自己選出來的，劑量沒比過，出血風險要各自評估。'
    },
    after:{
      clear:'阿珠家那根圖釘，我換成綠色的了。綠色在這裡意思不太一樣：她們家的病是怎麼來的，我們沒有查。我們弄清楚的是，兩張剪報各自在講什麼，講到哪裡為止。',
      shaky:'阿珠家那根，我還是讓它紅著。你說的方向沒錯，可是她舅舅要是再問一句「根據在哪裡」，我們兩個都答不出來。',
      wrong:'阿珠家那件事，我想了好幾個晚上。兩張剪報，被我們拿來互相打架，或是拿最好看的那個數字去挑吃法。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'阿珠的媽媽把兩張剪報攤在櫃台上，看了很久：「所以舊的那張沒說錯，新的也沒說錯，是問的東西不一樣。」阿珠說，下禮拜全家一起回門診，先問每個人的出血風險，再決定誰吃、吃多少。舅舅在電話那頭哼了一聲，還是說會去。',
    shaky:'阿珠點點頭，又搖搖頭：「你講的好像有道理。可是我媽一定會問，這是醫生說的，還是你說的？」你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿珠的舅舅聽了很得意：「我就說嘛，白吃。」新的那張剪報被丟進回收的紙箱。過了幾天，宋小姐來訪，看到紙箱裡的剪報，把它撿起來撫平，沒說什麼。',
      2:'阿珠的媽媽當天就要阿凱拿 600 毫克的阿斯匹靈給全家，阿凱說沒有處方不行，兩個人在藥局門口吵了起來。王醫師後來聽說了，搖搖頭：「吃滿兩年的人，是自己選出來的。那個數字，不能拿來挑劑量。」'
    }
  }
});
