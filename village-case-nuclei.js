// 一顆乳房腫瘤裡的三群細胞: 阿蘭 came home from a patient-group talk with a handout about one
// breast tumor cut into six regions, and now reads it as a picture of her own tumor and a clock
// that dates it to her first years of perming hair. Facts come from the single-nucleus sequencing
// case (PMID 21399628); villagers only ever paraphrase them.
Village.addCase({
  id:'nuclei',source:'21399628',title:'一顆乳房腫瘤裡的三群細胞',giver:'lan',
  // Publication year villagers mention, checked against PubMed: 21399628 (2011).
  years:['2011'],
  teaser:'美髮院的阿蘭從病友會帶回一份講義：一顆乳房腫瘤切成六區，裡面有三群細胞，還畫了一棵樹。她說樹枝的長短，算得出癌是哪一年開始的。',
  lead:'美髮院的阿蘭，聽說從病友會帶回一份講義，一直睡不好。',
  rumors:[
    {from:['zhu','ae','hui'],err:'nuclei.err.mine',say:'阿蘭從市區的病友會回來就怪怪的。她說醫院把她開刀拿掉的那顆切成六塊，驗出裡面有三種癌。三種耶！難怪她最近幫人剪頭髮都在發呆。我也是聽客人講的啦。'},
    {from:['kun','keeper','zhong'],err:'nuclei.err.all',say:'聽說阿蘭在跟客人講，每一顆乳癌裡面都有三種癌細胞，是醫院的講座說的。我們男人聽不太懂，可是街上的女人家聽了都很怕。'},
    {from:['ama','fang','ae'],say:'我上禮拜去給阿蘭燙頭髮，她一邊上捲子一邊說，燙髮藥水說不定會害人得癌。我燙了幾十年了耶，她現在才講！下個月我還要不要去燙？'}
  ],
  clues:{
    'nuclei.surgery':'阿蘭去年乳房開刀，開完那陣子手抬不太起來，還是硬撐著開店。',
    'nuclei.talk':'上個月市區醫院的病友會，有醫生介紹一篇研究：一顆乳房腫瘤切成六區，裡面有三群細胞。阿蘭把講義帶回來了。',
    'nuclei.fear':'阿蘭怕自己那顆腫瘤也一樣，裡面還有別的癌沒切到。她也懷疑，是二十年來天天碰的燙髮藥水害的。',
    'nuclei.saturday':'阿蘭打算禮拜六跟來燙頭髮的阿嬤們說，燙髮藥水可能會害人得癌，她是從講義上那棵樹算出來的。',
    'nuclei.daughter':'阿蘭的女兒在市區醫院的檢驗科上班。阿蘭把講義拍給她看過。',
    'nuclei.notmine':'講義介紹的是一篇 2011 年發表的研究，腫瘤代號 T10。病友會不會拿與會病友自己的檢體上台講。',
    'nuclei.consent':'阿蘭同意你替她去問醫護人員她的事。',
    'nuclei.pressed':'你用告訴村長來壓阿蘭，要她別跟客人講。她答應了，可是她不是被說服的。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'nuclei.err.prof':'nuclei/sn_hyper','nuclei.err.mine':'nuclei.notmine','nuclei.err.peaks':'nuclei/sn_hyper','nuclei.err.dates':'nuclei/sn_tree','nuclei.err.normal':'nuclei/sn_pseudo','nuclei.err.all':'nuclei/sn_other'},
  nodes:[
    // How the case opens: 阿娥, who feeds 阿蘭 lunch every day, points you there.
    {id:'nuclei.ae.send',npc:'ae',ask:'阿娥姐，阿蘭最近還好嗎？',if:'quest:nuclei=rumor rumors:nuclei>=1',
     say:'阿蘭喔……她中午都在我這裡吃麵，最近一碗都吃不完，以前她還會加一顆滷蛋。一直翻一份講義，翻到紙都捲起來了。你去跟她聊聊，下午四點她會坐在店門口休息。她嘴巴很厲害，可是心很軟。',do:'flag:nuclei.sent'},
    {id:'nuclei.lan.open',npc:'lan',ask:'阿蘭姐，聽說妳從病友會回來，心情不太好？',if:'quest:nuclei=rumor rumors:nuclei>=2|flag:nuclei.sent',
     say:'……你也聽說了喔。我這裡是全村消息最多的地方，結果現在換大家在講我。去年我開刀，就是手抬不起來那次，是乳房的。上個月市區醫院的病友會，有個醫生來講一篇研究：一顆乳房腫瘤切成六區，裡面有三群細胞，還畫了一棵樹。我拿了講義回來，看了一個禮拜都睡不好。我那顆是不是也這樣？裡面是不是還有別的癌，醫生沒切到？',
     do:'clue:nuclei.surgery clue:nuclei.talk clue:nuclei.fear',
     opts:[
      {t:'講義借我看，我幫妳把它讀懂。',do:'quest:nuclei=active trust:lan+1',go:'nuclei.lan.open2'},
      {t:'那應該是別人的腫瘤吧？妳不要自己嚇自己。',do:'quest:nuclei=active',go:'nuclei.lan.open3'},
      {t:'醫生一定有切乾淨，妳想太多了。',do:'quest:nuclei=active trust:lan-1',go:'nuclei.lan.hurt'}
     ]},
    {id:'nuclei.lan.open2',npc:'lan',say:'好啊，你們讀書人看圖比較快。講義在椅子旁邊那台推車上，帆布袋裡那份，上面有我寫的字，你不要笑我。我女兒在市區醫院的檢驗科上班，我拍給她看過，她講的我也聽不太懂。',do:'flag:nuclei.handoutok clue:nuclei.daughter'},
    {id:'nuclei.lan.open3',npc:'lan',err:'nuclei.err.all',say:'別人的？……講者好像有講是國外的研究啦，我後面太緊張沒聽清楚。可是道理一樣吧？一樣是乳房，一樣是癌。講義在椅子旁邊那台推車上的帆布袋裡，你自己看。',do:'flag:nuclei.handoutok'},
    {id:'nuclei.lan.hurt',npc:'lan',say:'你又沒看過我的報告，你怎麼知道？大家都叫我不要想太多。我剪頭髮剪了二十年，客人心裡在想什麼我都知道，我自己想什麼，我也知道。',
     opts:[
      {t:'對不起，是我講太快了。講義借我看，我幫妳問清楚。',do:'trust:lan+1',go:'nuclei.lan.open2'},
      {t:'我只是想讓妳安心。',do:'trust:lan-1 flag:nuclei.lan.cold',go:'nuclei.lan.cold'}
     ]},
    {id:'nuclei.lan.cold',npc:'lan',say:'安心？好，謝謝你喔。我還有客人要洗頭。'},

    // 阿蘭 reads the handout her own way.
    {id:'nuclei.lan.peaks',npc:'lan',ask:'講義上的那些峰，妳怎麼看？',if:'quest:nuclei=active',err:'nuclei.err.peaks',
     say:'你看這張，前面三區一個峰，後面三區又是別的峰，每一區還都有一個叫「二倍體」的峰。一個峰就是一種癌嘛，這樣數一數，不只三種耶。我那顆要是也這樣，醫生切得完嗎？'},
    {id:'nuclei.lan.daughter',npc:'lan',ask:'妳女兒看了講義，怎麼說？',if:'quest:nuclei=active',err:'nuclei.err.normal',
     say:'她說二倍體那一峰就是正常的細胞，不用管，看別的峰就好。她是做檢驗的，應該不會錯吧？不過她講完就說要去上班，每次都這樣。',do:'clue:nuclei.daughter'},
    {id:'nuclei.lan.arm',npc:'lan',ask:'妳的手，現在還會痛嗎？',if:'quest:nuclei=active !flag:nuclei.lan.cold',
     say:'好多了。剛開完那陣子，手抬不起來，剪頭髮要用另一隻手扶著。客人都說看不出來，那是她們客氣。',
     opts:[
      {t:'那時候還硬撐著開店，很不容易。',do:'trust:lan+1'},
      {t:'要多休息啦，店可以關幾天。',do:''}
     ]},
    {id:'nuclei.lan.handout',npc:'lan',ask:'那份講義，可以借我看嗎？',if:'quest:nuclei=active trust:lan>=0 !flag:nuclei.lan.cold !flag:nuclei.handoutok !flag:nuclei.pressed',
     say:'在椅子旁邊那台推車上，帆布袋裡，你自己拿。不要弄髒，上面有我的筆記。',do:'flag:nuclei.handoutok'},
    {id:'nuclei.lan.prof',npc:'lan',ask:'這份講義，妳有拿給誰看過嗎？',if:'quest:nuclei=active !met:prof',
     say:'我女兒啊。還有……那個羊教授，住後面路尾、養一隻羊的，他上個月來剪過一次頭髮。我很想拿給他看，又不好意思。他一坐下來就問我做這行幾年、用什麼藥水，一題一題寫在簿子上，問得我心裡毛毛的。你們讀書人跟讀書人比較好講話，你去問他。',do:'flag:prof.known flag:hint.yang'},
    {id:'nuclei.lan.consent',npc:'lan',ask:'我想去衛生所問王醫師妳的事，可以嗎？',if:'quest:nuclei=active trust:lan>=1 !flag:nuclei.lan.cold !clue:nuclei.consent',
     say:'王醫師喔，他頭髮也是我剪的，每次都叫我剪短一點。你問吧，跟他說是我說可以的。不過我的報告他那裡沒有，都在市區的醫院。',do:'clue:nuclei.consent'},
    // Her plan for Saturday, and the shortcut of silencing her instead of answering her.
    {id:'nuclei.lan.announce',npc:'lan',ask:'聽說妳禮拜六要跟客人講燙髮藥水的事？',if:'quest:nuclei=active !flag:nuclei.lan.cold',err:'nuclei.err.dates',
     say:'對，禮拜六來燙頭髮的阿嬤最多。你看那棵樹，枝條那麼長，一定是很久以前就開始了。我算過，差不多二十年，就是我開店、開始天天碰藥水那時候。我自己得了就算了，那些阿嬤每個月都來燙。我不講，誰講？',do:'clue:nuclei.saturday',
     opts:[
      {t:'我懂妳的擔心。換作是我，也會想提醒大家。',do:'trust:lan+1 flag:nuclei.agreed'},
      {t:'先等一等。等我把那張圖問清楚，妳再決定要不要講。',do:''},
      {t:'妳要是敢講，我就去跟村長說妳在亂講，害村子更像癌症村。',do:'flag:nuclei.pressed clue:nuclei.pressed',go:'nuclei.lan.pressed'}
     ]},
    {id:'nuclei.lan.pressed',npc:'lan',say:'……好啦，不講就不講。你們大學來的，最會講道理。'},
    {id:'nuclei.lan.pressback',npc:'lan',force:true,if:'flag:nuclei.pressed !flag:nuclei.pressfaced',
     say:'……你上次說要去跟村長告狀，那句話我一直放在心上。我自己跑去找村長講了。講義我收起來了，你不用再看了。我答應你不講，是因為怕，不是因為你說服我。你是不是覺得，我們這些沒讀什麼書的，一問問題就是在亂講？',
     opts:[
      {t:'不是。是我不對，我不該拿村長壓妳，我應該回答妳的問題。',do:'trust:lan-1 flag:nuclei.pressfaced',go:'nuclei.lan.pressown'},
      {t:'我只是怕妳把大家嚇壞，村子已經夠亂了。',do:'trust:lan-2 flag:nuclei.pressfaced flag:nuclei.lan.cold',go:'nuclei.lan.presscold'}
     ]},
    {id:'nuclei.lan.pressown',npc:'lan',say:'……好啦，你肯講就好。講義我還是先收著。你有什麼要問的，直接問我，不要再拿村長出來。'},
    {id:'nuclei.lan.presscold',npc:'lan',say:'嚇壞。……好，我知道了。我還有客人要洗頭。'},
    // Agreeing with her too early comes back once the tree is understood.
    {id:'nuclei.lan.backtrack',npc:'lan',force:true,if:'flag:nuclei.agreed clue:nuclei/sn_tree',
     say:'欸，我已經跟兩個阿嬤講了，說連調查員都覺得我應該提醒大家。她們嚇得說下個月不燙了。你現在問到的，還是一樣嗎？那棵樹，到底算不算得出年份？',
     opts:[
      {t:'我上次講太快了。那棵樹算不出年份，我重新講給妳聽。',do:'trust:lan-1'},
      {t:'我只說妳的擔心我懂，沒說樹算得出來。',do:'trust:lan-2 flag:nuclei.lan.cold'}
     ]},

    // The village chief hears how you handled 阿蘭.
    {id:'nuclei.chief.pressed',npc:'chief',force:true,if:'flag:nuclei.pressed !flag:nuclei.chiefheard',
     say:'調查員，阿蘭來找我，說你叫她不准跟客人講話，不然要來跟我告狀。現在街上在傳，說大學來的人在掩蓋什麼。我請你來，是要把事情查清楚，不是要叫人閉嘴。',
     opts:[
      {t:'是我做錯了。我應該回答她的問題，不是叫她不要講。',do:'trust:chief-1 flag:nuclei.chiefheard'},
      {t:'我是怕她把大家嚇壞，村子已經夠亂了。',do:'trust:chief-2 flag:nuclei.chiefheard'}
     ]},

    // 阿坤 remembers the story from the paper years ago.
    {id:'nuclei.kun.paper',npc:'kun',ask:'阿坤伯，以前報紙有登過腫瘤裡分好幾群細胞的研究嗎？',if:'quest:nuclei=active',
     say:'有喔，好幾年前的科學版，什麼一顆腫瘤一百個細胞的，我看不懂，標題倒是記得。村長把舊報紙都訂成一本一本，鎖在活動中心閱覽室的玻璃櫃裡。'},

    // 美玲 went to the same patient-group talk.
    {id:'nuclei.nurse.notmine',npc:'nurse',ask:'病友會上講的腫瘤，會是來聽的病友自己的嗎？',if:'quest:nuclei=active',
     say:'任何一個病人的事，我都不能跟你講喔，誰的都一樣。我只講一般的：上個月那場病友會是衛生所幫忙報名的，我也有去。講者一開始就說了，那是國外一篇已經發表的研究，腫瘤代號 T10。病友會不會拿來聽的病友自己的檢體上台講，這是規定。',do:'clue:nuclei.notmine'},
    {id:'nuclei.nurse.mix',npc:'nurse',ask:'開刀切下來的組織，裡面都是癌細胞嗎？',if:'quest:nuclei=active',
     say:'不是喔。講座上那顆 T10，講者特別說裡面白血球很多，還有支撐組織的間質細胞。一塊組織裡什麼細胞都有，整塊一起抽 DNA，這些細胞的訊號都會混在一起。',do:'clue:nuclei/sn_mix'},

    // 王醫師, on his clinic mornings: what a tissue block holds.
    {id:'nuclei.doc.mix',npc:'doctor',ask:'醫師，一塊腫瘤組織裡，會混進哪些細胞？',if:'quest:nuclei=active',
     say:'會混進很多。那篇研究的 T10，看得到明顯的白血球浸潤，就是白血球跑進腫瘤裡。同一塊組織裡有癌細胞、間質細胞和免疫細胞的核，沒有分開就抽 DNA，訊號會混在一起。',do:'clue:nuclei/sn_mix'},
    {id:'nuclei.doc.dip',npc:'doctor',ask:'講義上每一區都有一個「二倍體」的峰，那是什麼？',if:'quest:nuclei=active',
     say:'二倍體，就是 DNA 總量跟一般細胞差不多。那篇研究裡，所有受測的區域都有這個峰。可是它是照 DNA 總量分出來的，裡面是什麼成分，要一段一段看拷貝數才分得出來。',do:'clue:nuclei/sn_dip'},
    {id:'nuclei.doc.immune',npc:'doctor',ask:'二倍體那一群裡，怎麼看出有免疫細胞？',if:'quest:nuclei=active clue:nuclei/sn_mix|clue:nuclei/sn_dip',
     say:'看缺在哪裡。47 個二倍體分選出來的核裡，有 31 個在 T 細胞受體或免疫球蛋白那幾個位置，有很窄的一小段缺失。免疫細胞本來就會在那幾個位置重排受體基因，位置剛好對得上。',do:'clue:nuclei/sn_immune'},
    {id:'nuclei.doc.pseudo',npc:'doctor',ask:'二倍體那一峰，都是正常細胞嗎？',if:'quest:nuclei=active clue:nuclei/sn_dip',
     say:'不一定。同一個分選窗裡，還有四個核各自帶著不同的染色體增減，彼此的圖譜也不像。總量看起來差不多，不保證每一段染色體都正常。',do:'clue:nuclei/sn_pseudo'},
    {id:'nuclei.doc.closed',npc:'doctor',ask:'醫師，可以請教阿蘭的事嗎？',if:'quest:nuclei=active !clue:nuclei.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。她本人同意的話再來。一般的問題我可以回答。'},
    {id:'nuclei.doc.her',npc:'doctor',ask:'醫師，阿蘭同意我來問了。講義上那顆腫瘤，跟她有關係嗎？',if:'quest:nuclei=active clue:nuclei.consent',
     say:'她的報告我這裡沒有，她自己的情況要問開刀的醫師。講義上的 T10，那些細胞核都是從同一顆乳房腫瘤的好幾個區域取的，講的是那一顆腫瘤裡面的差異，不是很多個病人，更不是她。',do:'clue:nuclei/sn_id'},

    // 怡君: the PhD student who knows how the sequencing works.
    {id:'nuclei.yj.method',npc:'yijun',ask:'為什麼要把細胞核一個一個分開來定序？',if:'quest:nuclei=active',
     say:'因為想知道兩個異常，是不是長在同一個細胞裡啊。整塊磨碎就只剩平均值了。他們把單一個細胞核分出來，把它的 DNA 放大，再定序，看每一段基因體分到多少讀數，推算那一段有幾份。這樣就可以一個核一個核比。',do:'clue:nuclei/sn_method'},
    {id:'nuclei.yj.tree',npc:'yijun',ask:'那棵樹的枝條長短，代表時間嗎？',if:'quest:nuclei=active',
     say:'不是不是，這個超常被誤會。樹上每一個尖端是一個細胞核。他們拿一百個核的拷貝數圖譜，算彼此差多少，再用一種叫鄰接法的方法接成樹。枝條長短是圖譜差多少，不是過了幾年。它沒有直接告訴你哪一天分裂的。',do:'clue:nuclei/sn_tree'},
    {id:'nuclei.yj.ancestry',npc:'yijun',ask:'DNA 比較多的那一群，一定比較晚出現嗎？',if:'quest:nuclei=active clue:nuclei/sn_tree',
     say:'光看總量不夠喔，不同的群總量可能差不多。要看它們共用的斷點，就是拷貝數在染色體上同一個地方突然變多或變少。很多斷點大家都有，再加上各群自己才有的變化，這支持它們有共同的祖先，後來才分開。倍數高一點低一點，排不出完整的順序。',do:'clue:nuclei/sn_ancestry'},
    {id:'nuclei.yj.uncert',npc:'yijun',ask:'樹上沒看到中間型，是不是表示從來沒有？',if:'quest:nuclei=active clue:nuclei/sn_tree',
     say:'這題好。在測到的核裡，沒看到一步一步的過渡型，這符合一波一波擴張的說法。可是很稀少的、已經消失的、或是根本沒被取到的細胞，本來就可能不在資料裡。每一個拷貝數變化誰先誰後，這份資料也定不下來。',do:'clue:nuclei/sn_uncert'},

    // The conversation that closes the case: 阿蘭, trimming your hair while she listens.
    {id:'nuclei.lan.final',npc:'lan',ask:'阿蘭姐，講義的事，我大概問清楚了。',if:'quest:nuclei=active facts:nuclei>=3 !flag:nuclei.lan.cold|trust:lan>=0',
     say:'好，你坐這張椅子，我幫你修一下髮尾，邊修邊聽，你不要亂動。……你直接講。那張圖到底在說什麼？我那顆，是不是也這樣？樹枝那麼長，是不是二十年前就開始了？',
     opts:[
      {t:'三群共用很多斷點，又各有變化，像同一個祖先分出來的。可是峰裡混著免疫細胞，切哪區也有差。那是別人那一顆，算不出年份。',verdict:'right',dec:1},
      {t:'照樹枝的長短往回推，就算得出每一群是哪一年出現的。算起來差不多二十年，所有乳癌都是這樣長的，藥水的事妳可以講。',verdict:'wrong',dec:2},
      {t:'講義上每一個峰都是一群癌細胞，二倍體那一峰也是。數一數不只三種，妳那顆八成也一樣，要回去問醫生有沒有切乾淨。',verdict:'wrong',dec:0}
     ]},
    {id:'nuclei.ae.final.cold',npc:'ae',ask:'阿娥姐，阿蘭的事，我大概問清楚了。',if:'quest:nuclei=active facts:nuclei>=3 flag:nuclei.lan.cold trust:lan<0',
     say:'阿蘭說她不想再跟你講了。你們怎麼了我不問。可是她在我這裡吃麵，又在翻那份講義。……阿蘭，妳就聽他講完，聽完再罵也不遲。（阿蘭放下筷子，沒有看你）「好，你講。講完我還要回去開店。」',
     opts:[
      {t:'三群共用很多斷點，又各有變化，像同一個祖先分出來的。可是峰裡混著免疫細胞，切哪區也有差。那是別人那一顆，算不出年份。',verdict:'right',dec:1},
      {t:'照樹枝的長短往回推，就算得出每一群是哪一年出現的。算起來差不多二十年，所有乳癌都是這樣長的，藥水的事妳可以講。',verdict:'wrong',dec:2},
      {t:'講義上每一個峰都是一群癌細胞，二倍體那一峰也是。數一數不只三種，妳那顆八成也一樣，要回去問醫生有沒有切乾淨。',verdict:'wrong',dec:0}
     ]},

    // Afterwards the village remembers what you said.
    {id:'nuclei.after.clear',npc:'lan',ask:'阿蘭姐，最近好嗎？',if:'flag:nuclei.clear',after:true,
     say:'講義我收進抽屜了。上次回診，我問醫生藥水的事，他說那要另外看，跟那棵樹沒關係。禮拜六的阿嬤們還是來燙，我照樣幫她們上捲子，嘴巴也照樣停不下來。'},
    {id:'nuclei.after.shaky',npc:'lan',ask:'阿蘭姐，最近好嗎？',if:'flag:nuclei.shaky',after:true,
     say:'你講的我大概懂了，可是我女兒問我「根據在哪裡」，我就說不出來。講義我還是每天翻一次。'},
    {id:'nuclei.after.wrong',npc:'lan',ask:'阿蘭姐，最近好嗎？',if:'flag:nuclei.wrong',after:true,
     say:'……我女兒回來，把講義拿去看了一個晚上。她說，你講的，跟講義上寫的不一樣。我現在不知道要信誰。'}
  ],
  items:[
    // The patient-group handout in a canvas bag on the trolley beside 阿蘭's chair, covered in her notes.
    // Once she has been pressed into silence she puts it away.
    {id:'nuclei.handout',name:'病友會講義',model:'leaflet',at:'salon.cart',y:.5,if:'quest:nuclei=active flag:nuclei.handoutok trust:lan>=0 !flag:nuclei.pressed',
     say:'帆布袋裡有一份病友會的講義，封面印著「一顆乳房腫瘤裡的三群細胞」。空白的地方寫滿了阿蘭的字，有幾個被圈起來：「我的？」「幾年？」。',
     opts:[
      {t:'看那張切成六區的圖',if:'!clue:nuclei/sn_sect',go:'nuclei.handout.sect',mins:6},
      {t:'看三群細胞那一頁',if:'!clue:nuclei/sn_hyper|!clue:nuclei/sn_marker',go:'nuclei.handout.hyper',mins:6},
      {t:'看那棵樹',if:'!clue:nuclei/sn_tree',go:'nuclei.handout.tree',mins:6},
      {t:'讀封底的小字',if:'!clue:nuclei.notmine',go:'nuclei.handout.back',mins:3},
      {t:'先放回去',do:''}
     ]},
    {id:'nuclei.handout.sect',name:'病友會講義',model:'leaflet',noplace:true,do:'clue:nuclei/sn_sect',
     say:'圖上把一塊腫瘤從前到後切成 S1 到 S6。DNA 總量比一般細胞少一點的那一峰，集中在 S1 到 S3；接近四倍體的兩個峰，出現在 S4 到 S6。旁邊印著：只從前半或後半取樣，會看到不同的族群。阿蘭在旁邊寫：「我的是哪一半？」'},
    {id:'nuclei.handout.hyper',name:'病友會講義',model:'leaflet',noplace:true,do:'clue:nuclei/sn_hyper',
     say:'這一頁把細胞核的圖譜排在一起。三個主要的腫瘤群叫 H、AA、AB，每一群裡的核都很像。三群有很多共同的異常，又各有自己特有的拷貝數變化。下面一行小字：另外成群的二倍體和擬二倍體細胞，不能直接算成第四個主要的腫瘤克隆。',
     opts:[
      {t:'讀 AB 群旁邊的註解',if:'!clue:nuclei/sn_marker',go:'nuclei.handout.marker',mins:4},
      {t:'先放回去',do:''}
     ]},
    {id:'nuclei.handout.marker',name:'病友會講義',model:'leaflet',noplace:true,do:'clue:nuclei/sn_marker',
     say:'AB 群有一個叫 KRAS 的基因，擴增到大約 50 倍，可以拿來當分辨這一支的記號。講者手寫補了一句：光看拷貝數，還不能說這一群活下去非靠它不可。'},
    {id:'nuclei.handout.tree',name:'病友會講義',model:'leaflet',noplace:true,do:'clue:nuclei/sn_tree',
     say:'樹上每個尖端是一個細胞核。研究用這些核的整數拷貝數圖譜算彼此差多少，再用鄰接法接成樹。圖下面印著：距離是圖譜的差異，沒有直接給出分裂的日期。阿蘭在枝條旁邊寫了「二十年？」，後面打了兩個問號。'},
    {id:'nuclei.handout.back',name:'病友會講義',model:'leaflet',noplace:true,do:'clue:nuclei.notmine',
     say:'封底的小字寫著：本講義介紹 2011 年發表的研究，腫瘤代號 T10，資料取自已發表的論文；病友會不使用與會病友的檢體。阿蘭大概沒翻到這一面。'},
    // A bound volume of old newspapers the village chief keeps locked in the reading room.
    {id:'nuclei.paper',name:'舊報紙合訂本',model:'notebook',at:'hall.shelf',y:1.62,if:'quest:nuclei=active tool:key.hall',
     say:'玻璃櫃最上層有一排舊報紙的合訂本。你抽出 2011 年那一本，翻到科學版，有一篇〈一顆腫瘤，一百個細胞核〉，有人用鉛筆在幾段底下畫了線。',
     opts:[
      {t:'讀開頭',if:'!clue:nuclei/sn_id|!clue:nuclei/sn_other',go:'nuclei.paper.a',mins:8},
      {t:'讀講三群細胞的那段',if:'!clue:nuclei/sn_hyper|!clue:nuclei/sn_marker',go:'nuclei.paper.b',mins:8},
      {t:'讀畫線的那幾段',if:'!clue:nuclei/sn_ancestry|!clue:nuclei/sn_uncert',go:'nuclei.paper.c',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'nuclei.paper.a',name:'舊報紙合訂本',model:'notebook',noplace:true,do:'clue:nuclei/sn_id clue:nuclei/sn_other',
     say:'開頭寫：T10 的一百個細胞核，都取自同一顆乳房腫瘤的好幾個區域，描述的是一顆腫瘤裡面的差異，不是一百個病人。另一位病人 T16，原發的乳房腫瘤和肝臟的轉移加起來，也分析了一百個核，兩處的異倍體細胞圖譜很像，跟 T10 好幾個主要群的樣子不一樣。'},
    {id:'nuclei.paper.b',name:'舊報紙合訂本',model:'notebook',noplace:true,do:'clue:nuclei/sn_hyper clue:nuclei/sn_marker',
     say:'這段寫：T10 有三個主要的腫瘤群 H、AA、AB，各群裡的核很像，三群共享許多異常，又各有特有的變化。AB 群的 KRAS 擴增到大約 50 倍，可以當分辨這一支的記號，可是光看拷貝數，還不能判斷這一群活下去是不是非它不可。'},
    {id:'nuclei.paper.c',name:'舊報紙合訂本',model:'notebook',noplace:true,do:'clue:nuclei/sn_ancestry clue:nuclei/sn_uncert',
     say:'畫線的第一段：不同的群，總 DNA 量可能差不多；許多共用的斷點加上各群特有的變化，支持它們來自共同的祖先、後來才分開，DNA 多一點少一點，排不出完整的順序。第二段：測到的核裡沒有看到逐步的過渡型，符合一波一波擴張的解釋；可是稀少的、已經消失的、或沒被取到的細胞，仍可能不在資料裡，每一個拷貝數變化的先後也無法確定。'},
    // 怡君's laptop and her school's journal access.
    {id:'nuclei.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:nuclei=active tool:login.yijun',
     say:'你用怡君給的帳號登入期刊資料庫，搜尋單一細胞核定序和乳房腫瘤。第一篇就是 2011 年那篇。',
     opts:[
      {t:'讀方法',if:'!clue:nuclei/sn_method',go:'nuclei.laptop.method',mins:15},
      {t:'讀二倍體細胞那一段',if:'!clue:nuclei/sn_immune|!clue:nuclei/sn_pseudo',go:'nuclei.laptop.dip',mins:15},
      {t:'讀三群腫瘤細胞那一段',if:'!clue:nuclei/sn_hyper|!clue:nuclei/sn_marker',go:'nuclei.laptop.hyper',mins:15},
      {t:'讀樹和討論',if:'!clue:nuclei/sn_ancestry|!clue:nuclei/sn_uncert|!clue:nuclei/sn_other',go:'nuclei.laptop.tree',mins:15},
      {t:'先關掉',do:''}
     ]},
    {id:'nuclei.laptop.method',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_method clue:nuclei/sn_id',
     say:'方法寫著：分選出單一個細胞核，把它的 DNA 放大，再用每一段基因體的定序讀數推算拷貝數，所以不同的異常是不是出現在同一個核裡，可以直接比。T10 的一百個核取自同一顆腫瘤的好幾個區域，描述的是一顆腫瘤裡面的差異。'},
    {id:'nuclei.laptop.dip',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_dip clue:nuclei/sn_mix',
     say:'所有受測區域都有二倍體的分選峰，這個峰是照 DNA 總量分的。T10 的組織有明顯的白血球浸潤，同一塊組織裡混著癌細胞、間質和免疫細胞的核。',
     opts:[
      {t:'往下讀那 47 個核',if:'!clue:nuclei/sn_immune',go:'nuclei.laptop.immune',mins:10},
      {t:'讀同一格裡比較怪的那幾個核',if:'!clue:nuclei/sn_pseudo',go:'nuclei.laptop.pseudo',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'nuclei.laptop.immune',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_immune',
     say:'47 個二倍體分選核裡，有 31 個在 T 細胞受體或免疫球蛋白的區域有很窄的缺失，符合免疫細胞的受體基因重排。作者提醒，要一起看是什麼細胞、缺在什麼位置。'},
    {id:'nuclei.laptop.pseudo',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_pseudo',
     say:'同一個分選窗裡，另有四個核帶著好幾種染色體的增減，彼此的圖譜也不像。總 DNA 量差不多，不保證每一段染色體都正常。'},
    {id:'nuclei.laptop.hyper',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_hyper',
     say:'三個主要腫瘤群 H、AA、AB，各自包含圖譜很像的核。它們共享許多異常，另有群別特有的拷貝數變化。另外成群的二倍體和擬二倍體細胞，不能直接算成第四個主要腫瘤克隆。',
     opts:[
      {t:'讀區分 AA 和 AB 的那段',if:'!clue:nuclei/sn_marker',go:'nuclei.laptop.marker',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'nuclei.laptop.marker',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_marker',
     say:'AB 群有大約 50 倍的 KRAS 擴增，可以當區別分支的標記。單憑拷貝數，還不能判定它對這一群的存活是不是必要。'},
    {id:'nuclei.laptop.tree',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_tree',
     say:'每個樹梢是一個受測的核。研究依一百個核的整數拷貝數圖譜計算距離，再用鄰接法建樹；距離是圖譜的差異，沒有直接給出分裂日期。討論還有好幾段。',
     opts:[
      {t:'讀講祖先的那段',if:'!clue:nuclei/sn_ancestry',go:'nuclei.laptop.ancestry',mins:10},
      {t:'讀講過渡型的那段',if:'!clue:nuclei/sn_uncert',go:'nuclei.laptop.uncert',mins:10},
      {t:'讀另一位病人 T16 的那段',if:'!clue:nuclei/sn_other',go:'nuclei.laptop.other',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'nuclei.laptop.ancestry',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_ancestry',
     say:'不同的克隆，總 DNA 量可能差不多。許多共用的區段斷點，加上各群特有的變化，一起支持共同祖先和之後的分化。單看倍數高低，給不出完整的順序。'},
    {id:'nuclei.laptop.uncert',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_uncert',
     say:'受測的核裡沒有觀察到逐步的過渡型，符合克隆擴張的解釋。可是稀少的、已經消失的、或沒被取樣的細胞仍可能缺席，這份資料也無法確定每個拷貝數事件的先後。'},
    {id:'nuclei.laptop.other',name:'怡君的筆電',model:'laptop',noplace:true,do:'clue:nuclei/sn_other',
     say:'T16 的原發乳房腫瘤和肝臟轉移，合計也分析了一百個細胞核。兩處的異倍體族群拷貝數圖譜相近，跟 T10 的好幾個主要群形成對照。'}
  ],
  // The professor: what the professor wants to hear about 阿蘭, the parts of the study she can look into, and how far
  // the evidence goes. The study describes one tumor's nuclei and names no mechanism, so the last step
  // bounds the claim: related groups that branched from one ancestor, read with the normal cells mixed
  // in and the regions sampled in mind, with no dates and nothing said about 阿蘭's own tumor.
  lab:{
    open:{say:'阿蘭？美髮院那個……阿嵐？阿蘭。她上次幫我剪頭髮，剪到一半就跟我講了半條街的事。……你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'fear',ask:'阿蘭怕自己那顆也一樣，裡面還有別的癌沒切到。她也懷疑是二十年來的燙髮藥水害的。',if:'clue:nuclei.fear',
       say:'兩個怕，是兩個問題。一個是她那顆腫瘤切乾淨了沒，一個是她的病從哪裡來。一張講義，頂多回答得了一個，說不定一個都回答不了。先釘上去，打個問號。'},
      {id:'notmine',ask:'講義上那顆腫瘤代號 T10，是一篇已經發表的研究，不是阿蘭的。',if:'clue:nuclei.notmine',
       say:'T10。對，那是別人的一顆。那一百個細胞核，都是從同一顆乳房腫瘤的好幾個區域取出來的，講的是一顆腫瘤裡面的差異，不是一百個病人，更不是阿蘭。這一點，要先跟她講清楚。',do:'clue:nuclei/sn_id'},
      {id:'daughter',ask:'阿蘭的女兒在檢驗科上班，她說二倍體那一峰就是正常細胞，不用管。',if:'clue:nuclei.daughter',
       say:'做檢驗的女兒……她說的，也許對，也許不對。峰是照什麼分的、裡面裝了什麼，我不憑印象講，講錯了比不講還糟。先釘上去。……茶要不要？我再泡一壺。'},
      {id:'saturday',ask:'阿蘭打算禮拜六跟來燙頭髮的阿嬤們說，燙髮藥水會害人得癌，她說是從那棵樹算出來的。',if:'clue:nuclei.saturday',
       say:'從一棵樹，算出藥水？……樹枝的長短是什麼意思，我要先看清楚才講。叫她先等一等。話講出去，就收不回來了，跟我的人情一樣。'},
      {id:'pressed',ask:'我……跟阿蘭說，她要是敢講，我就去跟村長告狀。',if:'clue:nuclei.pressed',
       say:'你拿村長去壓她？……叫一個人閉嘴，跟回答她的問題，是兩回事。前一個比較快，後一個才有用。她問的是好問題，只是答案不在她以為的地方。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是「那張講義講到哪裡為止」，不是「阿蘭有沒有事」。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。阿蘭要的那句話，我們還缺哪一塊？'],
    designs:[
      {id:'single',t:'把腫瘤裡的細胞核一個一個分開來定序，看每一個核哪幾段多、哪幾段少，再把像的放在一起。',err:'nuclei.err.prof',
       say:'這就是講義那篇的做法，我當年讀的時候興奮得睡不著。我記得他們分出了四、五群吧。我年紀大了，數字記不牢。我寫信跟作者那邊認識的人要原文，以原文為準。',
       result:'原文寄來了，2011 年那篇。我記錯了：主要的腫瘤群是三個，叫 H、AA、AB，不是四、五個。另外成群的二倍體、擬二倍體細胞，不能直接算成第四個主要的腫瘤克隆。他們的做法是：把單一個細胞核分出來，把它的 DNA 放大，再看每一段基因體分到多少讀數，推算那一段有幾份，所以兩個異常是不是長在同一個核裡，可以直接比。T10 的一百個核，都取自同一顆乳房腫瘤的好幾個區域，講的是一顆腫瘤裡面的差異，不是一百個病人。每一群裡的核都很像，三群共享許多異常，又各有自己特有的拷貝數變化。',
       do:'clue:nuclei/sn_method clue:nuclei/sn_id clue:nuclei/sn_hyper'},
      {id:'diploid',t:'把二倍體那一峰裡的細胞核也一個一個看，看裡面到底是什麼細胞。',if:'flag:nuclei.res.single|flag:nuclei.res.peaks|clue:nuclei/sn_dip',
       say:'好問題。大家都盯著奇怪的峰，最普通的那一峰反而沒人看。我請同事翻到那一段。',
       result:'回信來了。二倍體那一格分出來的 47 個核裡，有 31 個在 T 細胞受體或免疫球蛋白那幾個位置，有一小段很窄的缺失。免疫細胞本來就會在那幾個位置重排受體基因，位置剛好對得上。所以那一峰裡，有不少核看起來像免疫細胞。看這種缺失，要一起看是什麼細胞、缺在哪裡。',
       do:'clue:nuclei/sn_immune'},
      {id:'breaks',t:'比較三群共用的斷點，跟各群自己才有的變化，看它們是不是同一個祖先分出來的。',if:'flag:nuclei.res.single|clue:nuclei/sn_hyper',
       say:'你開始像做這行的人了。我寫信去問，他們怎麼排這三群的關係。',
       result:'回信很長。不同的群，總 DNA 量可能差不多，所以不能看誰多誰少就排先後。他們看的是斷點，就是拷貝數在染色體上同一個地方突然變多或變少：很多斷點三群都有，再加上各群自己才有的變化，一起支持它們來自同一個祖先，後來才分開。近四倍體的那兩群裡，AB 群有一個叫 KRAS 的基因擴增到大約 50 倍，可以拿來分辨這一支；可是光看份數，不能說這一群活下去非靠它不可。最後一段我特別抄下來：測到的核裡沒看到一步一步的過渡型，符合一波一波擴張的說法；可是稀少的、已經消失的、沒被取到的細胞，本來就可能不在資料裡，每一個變化誰先誰後，這份資料也定不下來。',
       do:'clue:nuclei/sn_ancestry clue:nuclei/sn_marker clue:nuclei/sn_uncert'},
      {id:'deep',t:'只拿後半那一塊 S4，把整塊組織的 DNA 定得更深、更準，就知道裡面每個細胞是什麼樣子。',if:'clue:nuclei/sn_sect|clue:nuclei/sn_marker|flag:nuclei.res.breaks',
       say:'……定得更深。我先不說好不好。我去問做這個的人。',
       result:'他回信只先寫了一句：「整塊磨碎，再深也是平均。」然後才講道理。T10 的組織裡白血球很多，還有間質細胞，同一塊組織混著癌細胞、間質和免疫細胞的核，沒有分開就抽 DNA，訊號全部混在一起。而且切哪裡也有差：DNA 比一般細胞少一點的那一峰集中在 S1 到 S3，接近四倍體的兩個峰在 S4 到 S6，只取前半或後半，看到的族群就不一樣。定得再深，也分不出哪一個變化在哪幾個核裡。這個設計不能用，可是這個教訓值得。',
       do:'clue:nuclei/sn_mix clue:nuclei/sn_sect'},
      {id:'peaks',t:'把講義上每一個峰都當成一種癌，一峰一峰數，就知道裡面有幾種。',if:'clue:nuclei.talk|clue:nuclei/sn_dip',
       say:'數峰。……很多人第一眼都這樣看，阿蘭也是。我去問做細胞分選的老朋友。',
       result:'老朋友回信了。峰是照每個核的 DNA 總量分出來的。所有受測的區域都有一個二倍體的峰，可是總量像一般細胞，不代表每一段染色體都正常；同一個分選窗裡，就有四個核各自帶著不同的染色體增減，彼此也不像。要分辨一個峰裡裝了什麼，得一段一段看。所以一峰算一種癌，數不出答案。這個設計不能用。',
       do:'clue:nuclei/sn_dip clue:nuclei/sn_pseudo'},
      {id:'clock',t:'照那棵樹的枝條長短往回推，算出每一群是哪一年出現的。',if:'clue:nuclei.saturday|clue:nuclei/sn_tree|flag:nuclei.res.single',
       say:'阿蘭算出來的二十年，就是這樣來的吧。……我先不說好不好。我去問會建樹的人。',
       result:'建樹的人回信了，第一句就是：「我們的樹沒有時鐘。」樹上每一個尖端是一個細胞核，他們拿一百個核的整數拷貝數圖譜算彼此差多少，再用鄰接法接成樹。枝條的長短是圖譜差多少，沒有直接給出哪一天分裂。還有，那是 T10 一顆腫瘤裡面的推論；另一位病人 T16，原發的乳房腫瘤和肝臟的轉移加起來也看了一百個核，兩處的異倍體細胞圖譜很像，跟 T10 好幾個主要群的樣子不一樣。一顆的樹，套不到所有乳癌上，更算不出阿蘭的二十年。',
       do:'clue:nuclei/sn_tree clue:nuclei/sn_other'},
      {id:'dye',t:'查阿蘭用了二十年的那種燙髮藥水，成分是什麼。',if:'clue:nuclei.fear|clue:nuclei.saturday',
       say:'……好吧。我請以前做化學的同學幫我看看。',
       result:'成分表拿到了，一長串化學名字，我同學一個一個念給我聽。可是我們手上那份講義，講的是別人的一顆腫瘤裡有哪幾群細胞，從頭到尾沒有一個字提到藥水。這兩件事接不起來。藥水會不會害人，我們手上的東西回答不了，我不知道。……人情又少了一個。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，阿蘭那份講義，證據能講到哪裡。',
      if:'facts:nuclei>=4',
      say:'好，你說。阿蘭只想知道兩件事：她那顆是不是也這樣，那棵樹是不是算得出二十年。……想清楚再說。說錯了，禮拜六整條街的阿嬤都會聽到。',
      needs:'clue:nuclei/sn_ancestry clue:nuclei/sn_immune clue:nuclei/sn_marker clue:nuclei/sn_uncert flag:nuclei.res.single|flag:nuclei.res.diploid|flag:nuclei.res.breaks',
      opts:[
        {t:'照樹枝的長短往回推，就算得出每一群是哪一年出現的。這一顆是這樣，所有的乳癌也都是這樣長的。',
         no:'不對。枝條長短是拷貝數圖譜差多少，沒有拿時間校準過，算不出年份。而且這是 T10 一顆的推論，另一位病人 T16 的主要族群就長得不一樣。你這樣講，禮拜六阿蘭就拿這棵樹去嚇阿嬤了。'},
        {t:'講義上每一個峰就是一群癌細胞，二倍體那一峰也算。這樣數下來不只三群，切下來的全都是癌。',
         no:'不對。峰是照 DNA 總量分的，總量一樣，裡面每一段可能不一樣。二倍體那一格的 47 個核裡，有 31 個帶著免疫細胞重排受體那種窄缺失，還有幾個核各自帶著不同的增減。那一峰裡有白血球，也有一般組織的細胞。你這樣講，阿蘭明天就去要求再開一次刀。'},
        {t:'三群共用很多斷點，又各有變化，像同一個祖先分出來的；可是峰裡混著免疫細胞，取哪區也有差，年份算不出來。',right:true}
      ],
      ok:'……對。就是這樣。那是別人的一顆腫瘤，講的是那一顆裡面的事：三群相關的細胞，從同一個祖先分出來。峰不是群，樹也不是時鐘。阿蘭那一顆怎麼樣，我不知道，要問開她刀的醫師；藥水的事，這份講義一個字都沒提。你用她聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？三群為什麼是同一個祖先、二倍體那一峰裡裝了什麼、樹為什麼算不出年份，你總有一件說不出根據，我們親手查過的東西也還太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：講義上的 T10 是別人的一顆腫瘤。三個主要的群共用很多斷點，又各有自己的變化，支持同一個祖先後來分開；AB 群的 KRAS 擴增大約 50 倍，可以當分辨的記號。二倍體那一峰裡混著免疫細胞，不能當成一群癌。樹枝長短是圖譜的差異，算不出年份，沒取到的細胞也可能不在樹上。'
    },
    after:{
      clear:'阿蘭那根圖釘，我換成綠色的了。綠色在這裡意思不太一樣：她的病是怎麼來的，我們沒有查，藥水的事我也不知道。我們弄清楚的是，那份講義講的是誰、講到哪裡為止。',
      shaky:'阿蘭那根，我還是讓它紅著。你說的方向沒錯，可是她女兒要是再問一句「根據在哪裡」，我們兩個都答不出來。',
      wrong:'阿蘭那件事，我想了好幾個晚上。一個峰被我們當成一群癌，或是一棵樹被我們當成時鐘。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'阿蘭的剪刀停了很久，才又動起來：「所以那是別人那一顆，樹也不是時鐘。」她把講義摺好，收進抽屜：「禮拜六我不講樹的事了。藥水的事，我下次回診自己問醫生。」她幫你把髮尾修得很整齊，沒收錢。',
    shaky:'阿蘭點點頭，又搖搖頭：「你講的好像有道理。可是這些，是講義上寫的，還是你自己想的？」她說要等女兒回來再問一次。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿蘭隔天就打電話到市區的醫院，說她那顆裡面一定還有好幾種癌，要求再開一次刀。醫院請她回診，醫生花了一個鐘頭，指著講義上的二倍體峰問她：「這裡面，有多少是白血球？」她答不出來。',
      2:'禮拜六，阿蘭跟來燙頭髮的阿嬤們說，講義上的樹算得出來，她的癌是二十年前藥水害的。一個禮拜內，五個阿嬤取消了燙髮。村長聽說記者又打電話來問「癌症村」的事，在活動中心門口嘆了好大一口氣。'
    }
  }
});
