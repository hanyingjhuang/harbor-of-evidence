// 腫瘤的族譜: 陳伯, the temple keeper, has two hospital pages that both say PTEN, and a son in
// Taipei who is sure they mean one thing. Facts come from the multiregion kidney tumor case
// (PMID 22397650); villagers only ever paraphrase them. 陳伯's own papers carry story clues only;
// the published case is the example everyone reasons from.
Village.addCase({
  id:'kidney',source:'22397650',title:'腫瘤的族譜',giver:'keeper',
  // Publication year villagers mention, checked against PubMed: 22397650 (2012).
  years:['2012'],
  teaser:'廟公陳伯手上有兩張醫院的表，都寫著 PTEN。他兒子說那是同一件事，已經在想辦法找藥了。',
  lead:'廟公陳伯，聽說他拿著兩張醫院的表，看不懂。',
  rumors:[
    {from:['ae','zhu','lan'],say:'你有沒有注意到廟公陳伯？最近掃廟口掃到一半就要坐下來歇。聽說他前陣子去市區的醫院開過刀，腰子那邊的。他那個人什麼都不講，我們也不好問。我也是聽人家講的啦。'},
    {from:['hui'],say:'上禮拜廟公拿一張醫院的圖來，叫我幫他放大，說字太小他看不到。那張圖很怪，像族譜一樣，一枝分兩枝，兩枝再分出去。他說那是他腰子裡那顆東西的族譜。腫瘤也有族譜喔？我放大了三十年的照片，第一次放大這種東西。'},
    {from:['tu','xiong','chief'],err:'kidney.err.needle',say:'陳伯說，他開刀前醫生先用針戳了一小塊去驗，那一針驗出來，沒有那個什麼 P 開頭的。他說那就是沒有啦，一針就代表整顆。他兒子不信，兩個人在電話裡吵，廟裡的貓都被嚇跑了。'}
  ],
  clues:{
    'kidney.reports':'陳伯參加了市區醫院的一個研究。研究團隊寄來一包資料：一張採樣位置的圖、兩張寫著 PTEN 的表、一份研究說明書。他看不懂，壓在廟裡桌上的籤筒下面。',
    'kidney.needle':'開刀前，醫生先用針取了一小塊去驗，那份報告沒有寫到 PTEN。陳伯一直覺得，那一針就代表整顆。',
    'kidney.son':'陳伯的兒子建志在台北上班，每天晚上打電話來。他上網查過，想替爸爸找一種擋 AKT 的藥，還要爸爸叫醫院再多驗一塊，驗清楚。',
    'kidney.tree':'陳伯管廟裡的老族譜管了三十年。他說醫院那張分枝的圖「跟族譜一樣」，可是他看不出哪一枝是哪一枝。',
    'kidney.diff':'陳伯那兩張寫 PTEN 的表，是從腫瘤上不同的位置取的，後面寫的改變對不起來。',
    'kidney.consent':'陳伯（或建志）同意你替他去問醫生和衛生所他報告的事。',
    'kidney.took':'陳伯說資料看完要壓回籤筒下面。你沒問他，就把整疊帶回民宿了。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'kidney.err.needle':'kidney/single','kidney.err.order':'kidney/map','kidney.err.patients':'kidney/scale','kidney.err.samegene':'kidney/gene','kidney.err.akt':'kidney/limits','kidney.err.inherit':'kidney/normal','kidney.err.prof':'kidney/scale'},
  nodes:[
    // How the case opens: his old friend points you there, or enough talk reaches you first.
    {id:'kidney.tu.send',npc:'tu',ask:'阿土伯，陳伯最近還好嗎？',if:'quest:kidney=rumor rumors:kidney>=1',
     say:'陳伯喔……他不讓我講。上個月是我開車載他去市區醫院的，回來一路都沒講話。你下午去廟裡找他，他都坐在裡面看書。不要一開口就問病喔，先跟他聊廟的事，他自己就會講。',do:'flag:kidney.sent'},
    {id:'kidney.keeper.open',npc:'keeper',ask:'陳伯，我聽說你去市區醫院看報告的事了。',if:'quest:kidney=rumor rumors:kidney>=2|flag:kidney.sent',
     say:'……你也聽說了喔。村子小，什麼都傳得快。坐啦，廟裡比外面涼。我這個腰子，前陣子在市區開刀拿掉了。後來醫院說要做研究，寄來一大包，裡面兩張都寫什麼 PTEN。我兒子建志每天打來，說他上網查過了，還叫我去跟醫院講，再多驗一塊，驗清楚。我一直想問的是：開刀前第一針那一小塊，沒驗到那個 PTEN，那旁邊的地方也都沒有嗎？我連那針是從哪裡戳的都不知道。',
     do:'clue:kidney.reports clue:kidney.needle clue:kidney.son clue:kidney/scope',
     opts:[
      {t:'陳伯，這些我一樣一樣幫你問，問到你聽得懂為止。',do:'quest:kidney=active trust:keeper+1',go:'kidney.keeper.open2'},
      {t:'醫院那張分枝的圖，你看起來像什麼？',do:'quest:kidney=active trust:keeper+1',go:'kidney.keeper.open3'},
      {t:'醫院叫你怎樣就怎樣嘛，想太多，身體會更差。',do:'quest:kidney=active trust:keeper-1',go:'kidney.keeper.hurt'}
     ]},
    {id:'kidney.keeper.open2',npc:'keeper',say:'好啦，你們讀冊人比較會看。那包資料我壓在桌上，籤筒下面那疊，你就在廟裡看，看完壓回去，風很大會吹走。建志每天晚上打來問我醫生怎麼說。我哪知道醫生怎麼說，醫生講的我一半聽不懂，一半忘記。',do:'flag:kidney.papersok'},
    {id:'kidney.keeper.open3',npc:'keeper',say:'像族譜啊。我管這間廟的老族譜管了三十年，誰是誰的阿公、哪一房分出去，我閉著眼睛都講得出來。可是醫院那張，我看不出哪一枝是哪一枝。你們讀冊人看得懂嗎？',do:'clue:kidney.tree'},
    {id:'kidney.keeper.hurt',npc:'keeper',say:'……你講得很簡單。開刀的又不是你。',
     opts:[
      {t:'歹勢，我講太快了。我去幫你問清楚，再回來跟你講。',do:'trust:keeper+1',go:'kidney.keeper.open2'},
      {t:'我只是講實話。',do:'trust:keeper-1 flag:kidney.keeper.cold',go:'kidney.keeper.cold'}
     ]},
    {id:'kidney.keeper.cold',npc:'keeper',say:'那你去問醫院啊，問我做什麼。我要去顧香爐了。'},

    // 陳伯 relays his son's reading, and his own, half right at best.
    {id:'kidney.keeper.son',npc:'keeper',ask:'建志哥怎麼看那兩張表？',if:'quest:kidney=active !flag:kidney.keeper.cold',err:'kidney.err.samegene',
     say:'他喔，在台北做電腦的，什麼都上網查。他說兩張都寫 PTEN，那就是同一個東西壞掉，從一開始就壞了，就像族譜上同一個祖先傳下來的。他講得很篤定。我是想說，名字一樣的人那麼多，我們村裡叫阿忠的就有三個……',
     opts:[
      {t:'名字一樣，不一定是同一個人。我去問清楚。',do:''},
      {t:'他查得那麼仔細，應該不會錯。',do:'flag:kidney.agreed'}
     ]},
    {id:'kidney.keeper.akt',npc:'keeper',ask:'建志哥想找的那個藥，是什麼？',if:'quest:kidney=active !flag:kidney.keeper.cold',err:'kidney.err.akt',
     say:'他說網路上寫的，PTEN 壞掉的人，有一種擋什麼 AKT 的藥，吃了就會好。醫院不開，他說他要託朋友從國外帶。我是不太想吃來路不明的東西啦……可是他是我兒子，他那麼拚，我也不好潑他冷水。'},
    {id:'kidney.keeper.order',npc:'keeper',ask:'陳伯，採樣圖上那些 R 開頭的號碼，你怎麼看？',if:'quest:kidney=active !flag:kidney.keeper.cold',err:'kidney.err.order',
     say:'我想是照長出來的先後排的吧，跟族譜一樣，排越前面越老。R1 最早長，R9 最後長，最後那塊應該是最壞的。你說對不對？',
     opts:[
      {t:'那些號碼不一定是先後，我去問清楚。',do:''},
      {t:'應該是這樣沒錯。',do:'flag:kidney.agreed'}
     ]},
    {id:'kidney.keeper.risk',npc:'keeper',ask:'建志哥叫你請醫院再多驗一塊，你自己怎麼想？',if:'quest:kidney=active !flag:kidney.keeper.cold',
     say:'我是想說……再驗一塊，要等，要花錢，醫院的人也要再忙一次。要驗就要有個道理。我會先問醫生：多驗這一塊，會改變什麼？驗出來，你們的做法會不一樣嗎？還有，上次拿出去的那些，醫院應該還留著吧？不能先拿那些來看嗎？',do:'clue:kidney/risk'},
    {id:'kidney.keeper.prof',npc:'keeper',ask:'陳伯，這件事，村裡有誰可以一起商量嗎？',if:'quest:kidney=active !met:prof !flag:kidney.keeper.cold',
     say:'商量喔……路尾那位羊教授，門口綁一隻羊的，你知道吧？聽說以前就是研究這個的。人家是教授，我一個廟公，不好意思去吵。你去問，跟羊教授說是廟公的事就好。',do:'flag:prof.known flag:hint.yang'},
    {id:'kidney.keeper.papers',npc:'keeper',ask:'陳伯，醫院寄來那包資料，我可以看嗎？',if:'quest:kidney=active trust:keeper>=0 !flag:kidney.papersok !flag:kidney.locked !flag:kidney.keeper.cold',
     say:'在桌上，籤筒下面那疊。你就在這裡看，看完壓回去。看得懂再講給我聽。',do:'flag:kidney.papersok'},
    {id:'kidney.keeper.papersno',npc:'keeper',ask:'陳伯，醫院寄來那包資料，我可以看嗎？',if:'quest:kidney=active trust:keeper<0 !flag:kidney.papersok !flag:kidney.locked',
     say:'那是我的東西，不用了。'},
    {id:'kidney.keeper.consent',npc:'keeper',ask:'陳伯，我想拿你的報告去問王醫師和衛生所，可以嗎？',if:'quest:kidney=active trust:keeper>=1 !flag:kidney.keeper.cold !clue:kidney.consent',
     say:'王醫師喔，好啊，他人很實在。美玲也常來廟裡看我有沒有吃藥。你跟他們說是我說可以的。問清楚，回來講給我聽，講白話。',do:'clue:kidney.consent'},
    // Carrying the packet off comes back the next day, when his son asks him to read a line.
    {id:'kidney.keeper.missing',npc:'keeper',force:true,if:'flag:kidney.took !flag:kidney.owned',
     say:'……我問你一件事。昨天晚上建志打來，叫我念那張表上的字給他聽。我去廟裡找，籤筒下面空空的。我找到半夜，香爐底下都翻過了，還把廟裡的貓罵了一頓。那疊資料，是你拿走的嗎？',
     opts:[
      {t:'是我帶回民宿看了。對不起，我應該先問你。我現在就還你。',do:'trust:keeper-1 flag:kidney.owned flag:kidney.locked',go:'kidney.keeper.forgive'},
      {t:'不是我。廟門開著，可能被風吹走了吧。',do:'trust:keeper-2 flag:kidney.owned flag:kidney.locked flag:kidney.keeper.cold flag:kidney.lied',go:'kidney.keeper.wary'}
     ]},
    {id:'kidney.keeper.forgive',npc:'keeper',say:'……好啦，你肯認就好。（他把那疊接過去，一張一張數）以後我收在家裡。你要看，來問我，在我面前看。貓我等一下去跟牠說歹勢。'},
    {id:'kidney.keeper.wary',npc:'keeper',say:'風喔。……昨天廟門我是關著的。（陳伯轉身去添香，沒有再看你）好，我知道了。'},
    // Agreeing too early comes back once the facts arrive.
    {id:'kidney.keeper.backtrack',npc:'keeper',force:true,if:'flag:kidney.agreed clue:kidney/gene|clue:kidney/map !flag:kidney.keeper.cold',
     say:'欸，我想了好幾天。你上次跟我說，那樣講沒錯，我還打電話跟建志說，連調查員都這樣講。你現在問得比較多了，還是一樣嗎？',
     opts:[
      {t:'我上次講太快了，對不起。現在問得比較清楚，我重新講給你聽。',do:'trust:keeper-1'},
      {t:'我也是聽人家說的，不能怪我啦。',do:'trust:keeper-2'}
     ]},

    // 阿土伯 drove him to the hospital and remembers the table his own way.
    {id:'kidney.tu.codes',npc:'tu',ask:'阿土伯，你陪陳伯看報告，醫生給你們看了什麼？',if:'quest:kidney=active',err:'kidney.err.patients',
     say:'醫生拿一張表出來，上面一排 R 什麼的，後面還有一個 M。那麼多個，我想說是好幾個病人吧，醫院把別人的跟他的放在一起比。我還偷偷叫他看清楚，哪一個才是他的，不要被弄錯了。……醫生講什麼我是沒聽懂啦，我只負責開車。'},
    {id:'kidney.tu.phone',npc:'tu',ask:'阿土伯，你有建志哥的電話嗎？',if:'quest:kidney=active !clue:kidney.consent',
     say:'有啊，去醫院那天，護理師叫我留家屬的電話，我就跟建志要了。你要做什麼？……去問醫生陳伯的事喔。好，我幫你打。（阿土伯撥了電話，講了好一陣子）建志說好。他說：「叫他去問，問清楚一點。我爸不會問，問了也不講。」',do:'clue:kidney.consent'},

    // 阿蘭 repeats what she hears in the chair.
    {id:'kidney.lan.inherit',npc:'lan',ask:'阿蘭姐，陳伯的事妳也聽說了？',if:'quest:kidney=active',err:'kidney.err.inherit',
     say:'當然啊，我這裡什麼都聽得到。我跟你講，腫瘤裡驗出來的東西都是會遺傳的啦。他兒子建志也要小心，我叫他下次回來剪頭髮，順便去醫院驗一驗。你不要那個表情，我阿姨就是這樣。'},

    // 王醫師, on his clinic mornings: the published case freely, 陳伯's papers only with consent.
    {id:'kidney.doc.closed',npc:'doctor',ask:'醫師，可以請教廟公陳伯的報告嗎？',if:'quest:kidney=active !clue:kidney.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。他本人或家屬同意了再來。一般的問題我可以回答。'},
    {id:'kidney.doc.single',npc:'doctor',ask:'醫師，只取一塊腫瘤去驗，看得出整顆的情況嗎？',if:'quest:kidney=active',
     say:'看得出一部分。一塊裡面，可能同時驗到整顆都有的變異，也驗到只有某些地方才有的。問題是，光靠那一塊，你分不出哪個是整顆都有、哪個只在那一角。要取好幾個地方一起比，才看得出哪些訊號只出現在部分位置。',do:'clue:kidney/single'},
    {id:'kidney.doc.normal',npc:'doctor',ask:'驗腫瘤，為什麼還要留一份正常的組織？',if:'quest:kidney=active',
     say:'因為每個人身上本來就帶著一些自己的變異。拿同一個人正常組織的 DNA 來比，才分得出哪些可能是腫瘤後來才有的，哪些是他本來就有的。當然，準不準還要看定序的品質，還有每一塊驗不驗得到。',do:'clue:kidney/normal'},
    {id:'kidney.doc.coverage',npc:'doctor',ask:'報告上某一格沒驗到，就代表那裡沒有嗎？',if:'quest:kidney=active clue:kidney/single|clue:kidney/normal',
     say:'不一定。我會回頭看那個位置讀了幾次、那一塊裡腫瘤細胞占多少、有幾次讀到不一樣的字母。真的要說沒有，最好換另一種方法再驗一次。寫著陰性的那一塊，還是可能藏著少數帶變異的細胞。',do:'clue:kidney/coverage'},
    {id:'kidney.doc.case',npc:'doctor',ask:'醫師，聽說有一篇研究，也是把一顆腎臟腫瘤取好幾塊來驗？',if:'quest:kidney=active',
     say:'你說的是 2012 年那篇吧，很有名。我拿他們的第 2 號病人講給你聽：同一顆腎臟腫瘤上取了六個地方，R1、R3、R4、R6、R7、R9，另外還有一份 M，是從轉移出去的地方取的。R 後面的數字只是取樣的代號，不是哪一塊先長、哪一塊後長。',do:'clue:kidney/scale clue:kidney/map'},
    {id:'kidney.doc.tree',npc:'doctor',ask:'那個病人的演化樹，樹幹是什麼？',if:'quest:kidney=active clue:kidney/map',
     say:'VHL 跟 PBRM1。採到的每一塊都有一模一樣的變異，最簡單的解釋是：最早那個祖先細胞就帶著了，後來分出去的每一支都傳了下去。這就是樹幹。',do:'clue:kidney/ancestor'},
    {id:'kidney.doc.ptens',npc:'doctor',ask:'那個病人的 PTEN，也有兩個嗎？',if:'quest:kidney=active clue:kidney/map',
     say:'有，而且不一樣。一個在剪接位點，你可以想成基因要剪開、再接起來的接縫；另一個是錯義，換掉一個字母，做出來的蛋白質就換了一個零件。名字都叫 PTEN，DNA 改的地方不一樣。所以不能只看基因名字就把它們算成一件，要先分清楚是哪一個變異，再看還有哪些別的變異一起出現。',do:'clue:kidney/alleles clue:kidney/gene'},
    {id:'kidney.doc.infer',npc:'doctor',ask:'所以那兩個 PTEN，是同一次發生的嗎？',if:'quest:kidney=active clue:kidney/alleles clue:kidney/ancestor',
     say:'看起來不像。如果是很早同一次發生的，後代應該都帶著同一個變異。那兩個不一樣，放回樹上又落在不同的分支，比較支持是不同的細胞各自把 PTEN 改掉了。',do:'clue:kidney/infer'},
    {id:'kidney.doc.limits',npc:'doctor',ask:'醫師，這樣可以說擋 AKT 的藥會有效嗎？',if:'quest:kidney=active clue:kidney/infer',
     say:'我不會這樣講。那個研究描述的是同一顆腫瘤不同地方的基因跟功能有差別，那樣的分支，讓人有理由去研究 AKT 那條路。可是研究裡沒有量過病人吃 AKT 抑制劑的反應，療效那一欄，現在填不了。',do:'clue:kidney/limits'},
    {id:'kidney.doc.chen',npc:'doctor',ask:'醫師，陳伯同意了。他那兩張寫 PTEN 的表，是一樣的嗎？',if:'quest:kidney=active clue:kidney.consent',
     say:'我看一下……他不是我的病人，我只照資料講。兩張是從腫瘤不同的地方取的，PTEN 後面寫的改變對不起來，不是同一個。至於在樹上各落在哪裡，要問寄資料的研究團隊。',do:'clue:kidney.diff'},

    // 美玲: general answers, and 陳伯's file only with consent.
    {id:'kidney.nurse.single',npc:'nurse',ask:'美玲姐，用針取一小塊去驗，看得出整顆腫瘤嗎？',if:'quest:kidney=active',
     say:'這個我常被問。針取的那一小塊，裡面可能同時驗到整顆都有的變化，也驗到只有那一角才有的。可是光看那一塊，你分不出哪個是整顆都有、哪個只在那附近。要好幾個地方一起比，才知道哪些只在某些位置。這是醫生跟我們上課講的，再細的你問王醫師。',do:'clue:kidney/single'},
    {id:'kidney.nurse.risk',npc:'nurse',ask:'如果醫院建議再取一塊去驗，病人可以先問什麼？',if:'quest:kidney=active',
     say:'我都教阿伯阿嬤先問一句：多取這一塊，驗出來會改變什麼決定？如果答案是不會，那就要再想想。還有，上次取出去的組織，如果醫院還留著，可以問能不能先拿那些來比。很多人不知道可以問這個。',do:'clue:kidney/risk'},
    {id:'kidney.nurse.closed',npc:'nurse',ask:'美玲姐，衛生所這邊有陳伯的資料嗎？',if:'quest:kidney=active !clue:kidney.consent',once:false,
     say:'有沒有我都不能跟你講喔。陳伯或他家人說可以，你再來。'},

    // 怡君: she presented the published study at a lab meeting once.
    {id:'kidney.yj.gene',npc:'yijun',ask:'兩張報告都寫 PTEN，就是同一個變異嗎？',if:'quest:kidney=active',
     say:'不一定喔，這個超多人搞混。報告寫 PTEN，只是說那個基因有改變，可是同一個基因可以在很多不同的地方出錯。你要先看是哪一個字母、哪一種改法，再看這兩塊還一起帶著哪些別的變異，才知道它們是不是同一支。只看名字就分成一堆，會把不一樣的事併成一件。',do:'clue:kidney/gene'},
    {id:'kidney.yj.trunk',npc:'yijun',ask:'一顆腫瘤取好幾塊來驗，你們做研究的聽過嗎？',if:'quest:kidney=active',
     say:'有啊！2012 年那篇，超有名，我在實驗室的讀書會報告過。他們有一個病人……第幾號我忘了，第 2 號吧？每一塊都有 VHL 跟 PBRM1 的變異。大家都有的，就是從共同的祖先一路傳下來的，所以那兩個是樹幹。',do:'clue:kidney/ancestor'},
    {id:'kidney.yj.infer',npc:'yijun',ask:'那個病人的 PTEN，你還記得嗎？',if:'quest:kidney=active clue:kidney/gene clue:kidney/ancestor',
     say:'記得，那是我最喜歡的一段！他的 PTEN 有兩個，一個在剪接位點，一個是錯義，DNA 改的地方完全不一樣。如果是很早同一次發生的，後面分出去的每一支都會帶著同一個，對吧？可是這兩個不一樣，放回樹上又落在不同的枝……那比較像兩支細胞各自去把 PTEN 弄壞了。走不同的路，弄壞同一個基因。',do:'clue:kidney/alleles clue:kidney/infer'},
    {id:'kidney.yj.bulk',npc:'yijun',ask:'兩個變異出現在同一塊，就是同一個細胞都有嗎？',if:'quest:kidney=active clue:kidney/ancestor|clue:kidney/map',
     say:'這個要小心。報告上的每一塊，其實是一小團組織混在一起驗的，裡面有很多很多細胞。兩個變異在同一塊驗到，不能證明是同一個細胞兩個都有。要知道的話，得用能一個細胞、一個細胞分開看的資料。',do:'clue:kidney/bulk'},
    {id:'kidney.yj.next',npc:'yijun',ask:'要怎麼知道兩種 PTEN 壞法，後果一不一樣？',if:'quest:kidney=active clue:kidney/infer',
     say:'如果是我來做喔……我會從兩支各拿細胞出來，看 PTEN 的蛋白還在不在、下游 AKT 的訊號有沒有變、長得快不快。還要留一組沒帶這兩種變異的細胞當對照。然後各自把正常的 PTEN 補回去，看會不會變回來。這是之後才要做的實驗，現在還沒有答案喔。',do:'clue:kidney/next'},

    // 阿凱: the drug in general, never who asked about it.
    {id:'kidney.kai.drug',npc:'kai',ask:'阿凱，有一種擋 AKT 的藥，你這裡有嗎？',if:'quest:kidney=active',
     say:'沒有，那種藥我這裡不會有，要醫院開。誰來問過我什麼，我也不會講出去，你也不用跟我說是誰。我只講一句：從國外自己帶藥回來吃，吃出問題，醫生連你吃了什麼都不知道。要吃之前，先拿給開藥的醫生看。'},
    {id:'kidney.kai.limits',npc:'kai',ask:'研究看到兩支各自弄壞 PTEN，就能說擋 AKT 的藥有效嗎？',if:'quest:kidney=active clue:kidney/infer',
     say:'你這樣問，我會先反問：那個研究有沒有讓病人吃過 AKT 的藥，量過效果？照你講的，它看的是同一顆腫瘤不同地方的基因跟功能不一樣，兩支各自弄壞 PTEN。這讓人有理由去研究 AKT 這條路。可是吃了有沒有效，它沒量，那個數字就給不出來。',do:'clue:kidney/limits'},

    // 宋怡婷: general genetics only; 陳伯 is not her client.
    {id:'kidney.song.normal',npc:'song',ask:'宋小姐，腫瘤裡驗到的變異，都是會遺傳的嗎？',if:'quest:kidney=active',
     say:'不是喔，這個很常被誤會。腫瘤裡驗到的，有些是那個人本來就帶著的，有些是腫瘤後來才多出來的。要分清楚，就要拿同一個人正常組織的 DNA 來比。比完還要看定序準不準、每一塊驗不驗得到。你在問誰我不知道，我只講一般的喔。',do:'clue:kidney/normal'},

    // The conversation that closes the case: 陳伯 puts his son on the speakerphone.
    {id:'kidney.keeper.final',npc:'keeper',ask:'陳伯，報告的事，我大概問清楚了。',if:'quest:kidney=active facts:kidney>=3 !flag:kidney.keeper.cold',
     say:'好，你等一下，我打給建志，開擴音。……（電話接通）建志的聲音很急：「爸，你叫他講，我在聽。」陳伯把手機放在香案旁邊，兩手放在膝蓋上：「你就直接講。那兩張 PTEN，到底是怎樣？」',
     opts:[
      {t:'兩張都寫 PTEN，講的就是同一件事。應該是很早、一開始就壞掉的，就像族譜上的老祖先，後面長出來的每一塊都帶著它。建志哥說的沒錯。',verdict:'wrong',dec:0},
      {t:'開刀前那一針就沒驗到 PTEN 有問題。那一針也是從腫瘤上取的，它沒有，整顆應該也沒有。後來那兩張，可能是驗得太細了，不用太擔心。',verdict:'wrong',dec:2},
      {t:'兩張都寫 PTEN，可是改的地方對不起來，不能因為名字一樣就當成一件。研究裡看過這種事，兩個落在不同的枝，比較像各自壞的。所以要分開查，藥有沒有用也還沒驗。',verdict:'right',dec:1}
     ]},
    {id:'kidney.tu.final.cold',npc:'tu',ask:'阿土伯，陳伯的報告，我大概問清楚了。',if:'quest:kidney=active facts:kidney>=3 flag:kidney.keeper.cold',
     say:'陳伯說，他不想再跟你講了。你們怎麼了我不問。可是建志那邊每天打來，我有他的電話，我撥給他，你直接跟他講。……（電話接通）「阿土伯？那個調查員在旁邊喔？好，你講。我爸那兩張表到底怎樣？」',
     opts:[
      {t:'兩張都寫 PTEN，講的就是同一件事。應該是很早、一開始就壞掉的，就像族譜上的老祖先，後面長出來的每一塊都帶著它。建志哥說的沒錯。',verdict:'wrong',dec:0},
      {t:'開刀前那一針就沒驗到 PTEN 有問題。那一針也是從腫瘤上取的，它沒有，整顆應該也沒有。後來那兩張，可能是驗得太細了，不用太擔心。',verdict:'wrong',dec:2},
      {t:'兩張都寫 PTEN，可是改的地方對不起來，不能因為名字一樣就當成一件。研究裡看過這種事，兩個落在不同的枝，比較像各自壞的。所以要分開查，藥有沒有用也還沒驗。',verdict:'right',dec:1}
     ]},

    // Afterwards the village remembers what you said.
    {id:'kidney.after.clear',npc:'keeper',ask:'陳伯，最近身體還好嗎？',if:'flag:kidney.clear',after:true,
     say:'建志上禮拜回來，陪我去醫院問了一個多鐘頭。藥的事，他說先不買了，要跟醫生一起看。我把醫院那張圖描在一張紅紙上，夾在族譜最後一頁。旁邊寫了一句：兩枝，各走各的。'},
    {id:'kidney.after.shaky',npc:'keeper',ask:'陳伯，最近身體還好嗎？',if:'flag:kidney.shaky',after:true,
     say:'建志還是半信半疑，又去問了別家醫院。我是覺得你講的有道理啦，可是你講不出幾個根據，我也不好跟他爭。'},
    {id:'kidney.after.wrong',npc:'keeper',ask:'陳伯，最近身體還好嗎？',if:'flag:kidney.wrong',after:true,
     say:'醫生看了資料，問我是誰跟我說那樣的。我說是那個調查員。……我不怪你啦，只是現在不知道要信誰。'}
  ],
  items:[
    // 陳伯's packet from the research team, under the bamboo fortune cup on the temple desk.
    {id:'kidney.papers',name:'醫院寄來的研究資料',model:'letter',at:'temple.table',y:.8,if:'quest:kidney=active flag:kidney.papersok !flag:kidney.locked',
     say:'籤筒下面壓著一疊醫院的信封，邊角被香灰染得有點黃。裡面有一張畫著腎臟的採樣圖、兩張寫著 PTEN 的表，還有一份用訂書機釘起來、厚厚的研究說明書。廟裡的光從門口斜斜照進來，香客一個接一個。',
     opts:[
      {t:'看那兩張寫著 PTEN 的表',do:'clue:kidney.diff',mins:8,go:'kidney.papers.pten'},
      {t:'翻研究說明書',go:'kidney.papers.sheet'},
      {t:'整疊帶回民宿，晚上慢慢看',if:'!here:keeper',do:'clue:kidney.diff clue:kidney/ancestor clue:kidney/alleles clue:kidney/infer clue:kidney/next clue:kidney/limits clue:kidney.took flag:kidney.took hide:kidney.papers',mins:30,go:'kidney.papers.home'},
      {t:'整疊帶回民宿，晚上慢慢看',if:'here:keeper',do:'trust:keeper-1 flag:kidney.locked hide:kidney.papers',go:'kidney.papers.caught'},
      {t:'先放回去',do:''}
     ]},
    {id:'kidney.papers.pten',name:'醫院寄來的研究資料',noplace:true,
     say:'兩張表的格式一樣，取樣的位置不同。兩張都在 PTEN 那一欄打了記號，可是後面寫的那一串字母跟數字，怎麼對都對不起來。你想起陳伯說的：名字一樣的人那麼多。'},
    {id:'kidney.papers.sheet',name:'研究說明書',model:'letter',noplace:true,
     say:'說明書第一頁寫著：「本研究的做法，參考一篇 2012 年發表的研究。」後面附著那篇研究裡第 2 號個案的圖，再後面是一段「接下來」，字印得很小。最後一頁的標題是「本研究不能告訴您的事」。',
     opts:[
      {t:'看第 2 號個案的那張圖',do:'clue:kidney/ancestor clue:kidney/alleles',mins:10},
      {t:'讀圖下面的說明',if:'clue:kidney/ancestor clue:kidney/alleles',do:'clue:kidney/infer',mins:10},
      {t:'用手電筒照著，讀「接下來」那一段',if:'clue:kidney/infer tool:flashlight',do:'clue:kidney/next',mins:10},
      {t:'湊到門口，讀「接下來」那一段',if:'clue:kidney/infer !tool:flashlight',mins:3,go:'kidney.papers.dim'},
      {t:'讀最後一頁',do:'clue:kidney/limits',mins:8},
      {t:'先放回去',do:''}
     ]},
    {id:'kidney.papers.dim',name:'研究說明書',noplace:true,
     say:'門口的光被進進出出的香客擋來擋去，小字糊成一片。你看得出那一段在講「兩支各拿細胞出來」，後面就看不清了。要是有支手電筒就好了。'},
    {id:'kidney.papers.home',name:'醫院寄來的研究資料',noplace:true,
     say:'你把那疊塞進背包，走出廟門的時候，陳伯在後面掃地，沒有抬頭。那天晚上，你在民宿的檯燈下一頁一頁讀完：第 2 號個案的樹、兩個 PTEN、「接下來」那一段，還有最後一頁。讀完已經快半夜了。'},
    {id:'kidney.papers.caught',name:'醫院寄來的研究資料',noplace:true,
     say:'「欸——」陳伯從香案後面探出頭來。「那疊不要帶走，我不是說在這裡看嗎？」他走過來，把資料收進自己的布袋裡，「我帶回家放。」他沒有生氣的樣子，可是也沒有再看你。'},
    // The clinic's copy of the same packet, for home visits.
    {id:'kidney.records',name:'衛生所的病歷櫃',model:'folder',at:'clinic.records',y:1.0,if:'quest:kidney=active clue:kidney.consent',
     say:'陳伯的資料夾裡，夾著醫院寄來的副本，上面貼著美玲的便條：「家屬同意者可在此閱讀，請勿帶走。」',
     opts:[
      {t:'看那兩張寫 PTEN 的表',do:'clue:kidney.diff',mins:8},
      {t:'看說明書「接下來」那一頁',if:'clue:kidney/infer',do:'clue:kidney/next',mins:10},
      {t:'看說明書的最後一頁',do:'clue:kidney/limits',mins:8},
      {t:'先放回去',do:''}
     ]},
    // 怡君's laptop and her school's journal access.
    {id:'kidney.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:kidney=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，找到那篇 2012 年的研究：同一顆腎臟腫瘤，取好幾個地方分別定序。',
     opts:[
      {t:'讀第 2 號個案的採樣圖',do:'clue:kidney/scale clue:kidney/map',mins:10},
      {t:'讀樹幹的那一段',if:'clue:kidney/map',do:'clue:kidney/ancestor',mins:10},
      {t:'讀兩個 PTEN 的那一段',if:'clue:kidney/map',do:'clue:kidney/alleles',mins:10},
      {t:'讀作者怎麼解讀這兩個 PTEN',if:'clue:kidney/alleles clue:kidney/ancestor',do:'clue:kidney/infer',mins:10},
      {t:'讀講單一切片的那一段',do:'clue:kidney/single',mins:10},
      {t:'讀討論的最後一段',if:'clue:kidney/infer',do:'clue:kidney/limits',mins:10},
      {t:'先關掉',do:''}
     ]}
  ],
  // The professor: what the professor wants to hear about 陳伯, the studies she can look into, and how far the
  // evidence goes. The records give an evolutionary history, not a mechanism, and leave the AKT
  // pathway as a hypothesis, so the last step bounds the claim.
  lab:{
    open:{say:'廟公？那個陳……陳伯。每天掃廟口掃得比誰都早的那個。他怎麼了？……好，你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'diff',ask:'陳伯那兩張表都寫 PTEN，可是後面寫的改變對不起來。',if:'clue:kidney.diff',
       say:'兩張都寫 PTEN，改法卻對不起來。……好，這個有意思。報告上寫一個基因的名字，只是說那個基因有改變；同一個基因可以在不同的地方出錯。要先對到是哪一個變異，再看哪幾塊還一起帶著別的變異，才知道它們是不是同一支。只看名字分堆，會把不同的事併成一件。',do:'clue:kidney/gene'},
      {id:'needle',ask:'開刀前那一針沒驗到 PTEN，陳伯覺得一針就代表整顆。',if:'clue:kidney.needle',
       say:'一針代表整顆。……他不是第一個這樣想的人，很多人都這樣想過。他那顆長什麼樣子，我不知道，我手上沒有他的片子。可是這種事有人做過：拿同一顆腫瘤的好幾個地方去比。要不要查，你決定。'},
      {id:'tree',ask:'陳伯說，醫院那張分枝的圖，跟廟裡的族譜一樣。',if:'clue:kidney.tree',
       say:'族譜！他比我很多學生聰明。只是族譜有人一代一代記下來，腫瘤沒有人記，要從每一塊帶著什麼，倒推回去。倒推的東西，就要說得出是倒推的。你記著這句話，後面用得到。'},
      {id:'son',ask:'建志想替陳伯從國外弄一種擋 AKT 的藥。',if:'clue:kidney.son',
       say:'擋 AKT 的藥。……那對陳伯有沒有用，我不知道。我說真的，不知道。有沒有人量過，要查。在查到之前，誰跟他說「有用」，都是在猜。叫建志先不要匯錢。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的，是陳伯那兩張 PTEN 是一件事還是兩件事，還有證據能講到哪裡，不是替他找藥。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。陳伯和建志要的那句話，我們還缺哪一塊？'],
    designs:[
      {id:'regions',t:'找有人做過的研究：同一顆腫瘤取好幾個地方分別驗，看一塊跟好幾塊差在哪裡。',err:'kidney.err.prof',
       say:'這個有人做過，2012 年，很有名。我記得他們有一個病人，一顆腫瘤取了九塊吧，一號到九號。……我記性不好，我請以前的學生把原文寄來，以原文為準。',
       result:'原文寄來了。我記錯了，不是九塊。他們的第 2 號病人，同一顆腎臟腫瘤上取了六個地方，R1、R3、R4、R6、R7、R9，另外還有一份 M，是從轉移的地方取的。R 後面的數字只是取樣的代號，不是先後。他們看到，單單一塊，就可以同時驗到整顆都有的變異和只在某些地方才有的變異；光靠那一塊，分不出哪個遍及整顆。要好幾塊一起比，才看得出哪些訊號只在部分位置。',
       do:'clue:kidney/scale clue:kidney/map clue:kidney/single'},
      {id:'trunk',t:'找出每一塊都共有的變異，先把樹幹畫出來。',if:'flag:kidney.res.regions|clue:kidney/map',
       say:'樹幹。……好，排族譜要先找到老祖先。我問以前一起做定序的老朋友，他對這篇很熟。',
       result:'他回信了。第 2 號病人，採到的每一塊腫瘤都帶著相同的 VHL 和 PBRM1 變異。最簡單的解釋是：共同的祖先細胞就帶著了，後來分出去的每一支都傳了下去。這就是樹幹。他還提醒我：要分得出哪些是腫瘤後來才有的，得拿同一個人正常組織的 DNA 來比，而且還要看定序的品質、每一塊驗不驗得到。',
       do:'clue:kidney/ancestor clue:kidney/normal'},
      {id:'ptens',t:'把那個病人的兩個 PTEN 一個一個對：改的是哪裡、落在樹上哪一枝。',if:'flag:kidney.res.trunk|clue:kidney/ancestor',
       say:'對，名字一樣不算數，要對到字。我再麻煩他一次，他會唸我。',
       result:'他把那兩個 PTEN 對給我看。一個在剪接位點，你可以想成基因剪開、再接起來的接縫；另一個是錯義，換掉一個字母，做出來的蛋白質就換了一個零件。名字都叫 PTEN，DNA 改的地方不一樣。如果是同一次祖先的事件，後代應該都帶著同一個；可是這兩個放回樹上，落在不同的分支。這比較支持兩支細胞各自把 PTEN 改掉了。',
       do:'clue:kidney/alleles clue:kidney/infer'},
      {id:'akt',t:'查查看，有沒有人讓這種病人吃過擋 AKT 的藥，量過有沒有效。',if:'flag:kidney.res.ptens|clue:kidney/infer',
       say:'建志要的就是這個答案。我去問做這篇研究的人，也問一個做臨床的朋友。',
       result:'兩邊都回信了。那篇研究描述的，是同一顆腫瘤不同地方的基因和功能有差別；第 2 號病人那樣的分支，讓人有理由去研究 AKT 那條路，可是研究裡沒有量過病人吃 AKT 抑制劑的反應，療效那一欄填不了。做研究的朋友說，下一步該做的是：從兩支各拿細胞，看 PTEN 蛋白、下游 AKT 的訊號和長得好不好，留一組沒帶這兩種變異的細胞當對照，再各自把正常的 PTEN 補回去，看能不能恢復。這是之後要做的驗證，還沒有答案。',
       do:'clue:kidney/limits clue:kidney/next'},
      {id:'again',t:'請醫院再多驗一塊陳伯的腫瘤，驗清楚就知道了。',
       say:'再驗一塊。……這是建志的想法吧。我先不說好不好。我去問做病理的老同學，看他怎麼說。',
       result:'老同學回我三件事。第一，單單一塊，可以同時驗到整顆都有的和只在某些地方才有的變異；再多一塊，還是一塊，光靠它分不出哪個遍及整顆，要好幾塊一起比。第二，報告上某一格沒驗到，先回頭看那個位置讀了幾次、那一塊裡腫瘤細胞占多少，最好另外用一種方法再驗；寫著陰性的那一塊，還是可能藏著少數帶變異的細胞。第三，多取一塊之前，先問清楚它會改變哪個決定，上次取的組織還在的話，先拿來比。這個設計不能用。',
       do:'clue:kidney/single clue:kidney/coverage clue:kidney/risk'},
      {id:'samecell',t:'兩個變異如果在同一塊驗到，就當作同一個細胞兩個都有，這樣排族譜比較快。',if:'flag:kidney.res.regions|clue:kidney/map',
       say:'……比較快，是比較快。我去問問做定序的人，他們怎麼看。',
       result:'他們說，變異表上的每一列，是一塊組織混在一起驗的，裡面有很多很多細胞。兩個變異出現在同一列，不足以證明它們在同一個細胞裡；要知道，得用能一個細胞、一個細胞分開看的資料。所以「同一塊就是同一個細胞」這一步不能跳。這個設計不能用，可是這個教訓值得。',
       do:'clue:kidney/bulk'},
      {id:'online',t:'上網找找，還有誰的報告也寫兩個 PTEN，後來怎麼樣。',
       say:'網路……好吧。我請以前的學生幫我找，她比我會用。',
       result:'她找了兩個晚上，印了一疊給我。都是病友的心得：誰的 PTEN 怎樣、吃了什麼，一篇都沒寫清楚是哪一個變異、從腫瘤哪裡取的。我配著一壺茶讀完，什麼也沒多知道。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，陳伯那兩張 PTEN，證據能講到哪裡。',
      if:'facts:kidney>=4',
      say:'好，你說。建志在電話那頭等著，錢可能都準備好了。……想清楚再說。說錯了，陳伯會照著你的話去做。',
      needs:'clue:kidney/infer clue:kidney/single clue:kidney/limits flag:kidney.res.regions|flag:kidney.res.trunk|flag:kidney.res.ptens|flag:kidney.res.akt',
      opts:[
        {t:'兩張都寫 PTEN，就是同一次、很早就壞掉的。像族譜上的老祖先，後面長出來的每一塊都帶著它。',
         no:'不對。如果是同一次祖先的事件，後代應該都帶著同一個變異。研究裡那個病人的兩個 PTEN，一個在剪接位點、一個是錯義，放回樹上落在不同的分支。名字一樣，事情不一樣。你這樣講，建志明天就把藥訂了。'},
        {t:'開刀前那一針沒驗到 PTEN 有問題，那一針也是從腫瘤上取的，就代表整顆都沒有。後來那兩張，可能是驗得太細了。',
         no:'不對。單單一塊，可以同時驗到整顆都有的和只在某些地方才有的變異，光靠它分不出哪個遍及整顆。寫著陰性的那一塊，還可能藏著少數帶變異的細胞。你這樣講，是把一根針的範圍，拉到整顆沒取到的地方。'},
        {t:'兩個 PTEN 改法不同、落在不同的枝，比較像兩支各自壞掉的；這是從好幾塊混合檢體倒推的族譜。一塊驗不出整顆的樣子；擋 AKT 的藥有沒有用，研究沒量過，要另外驗。',right:true}
      ],
      ok:'……對。就是這樣。族譜畫得出來的，是兩枝各自走到 PTEN；畫不出來的，是哪一個細胞帶著什麼，還有藥有沒有用。不要讓族譜替藥說話。你用陳伯聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？兩個 PTEN 落在哪裡、一塊能說到哪裡、藥有沒有人量過，你總有一樣說不出根據，我們親手查過的東西也還太少。建志要是問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：研究裡的第 2 號病人，兩個不同的 PTEN 變異落在不同的分支，比較像兩支細胞各自改掉了 PTEN；這是從多塊混合檢體倒推的演化史。陳伯那兩張改法也對不起來，不能只看名字當成一件。單一一塊驗不出整顆的樣子；擋 AKT 的藥有沒有效，研究沒有量過。'
    },
    after:{
      clear:'陳伯那根圖釘，我換成綠色的了。綠色在這裡意思不太一樣：他那顆東西是怎麼來的，我們沒有查，我也不知道。我們弄清楚的是，兩張 PTEN 不是一件事，那個藥也還沒有人量過。他後來送了我一個廟裡的平安符，說是保佑我少喝一點茶。',
      shaky:'陳伯那根，我還是讓它紅著。方向沒錯，可是我們手上的東西不夠。建志要是再問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'陳伯那件事，我想了好幾個晚上。我們讓報告上的一個字，替整顆腫瘤說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'電話那頭安靜了好一會兒。建志才開口：「所以是兩件事，不是一件。」陳伯拿起手機：「那藥呢？」「先不買了，爸。下次回診，我跟你一起去問。」陳伯把那疊資料收好，起身去添了一炷香。',
    shaky:'建志「嗯」了好幾聲：「你講的好像有道理，可是根據在哪？是醫生說的，還是你自己想的？」陳伯嘆了一口氣，起身去顧香爐。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'建志鬆了一口氣：「我就說是同一個。」隔天他就託朋友把藥訂了。一個禮拜後，陳伯在廟口叫住你：「醫生看了資料，說那兩個 PTEN 改的地方根本不一樣，問我是誰說是同一個的。」',
      2:'陳伯笑了，這是你第一次看到他笑：「我就說嘛，第一針都沒有。」建志也說那就不用再問了。後來王醫師在衛生所門口遇到你，只問了一句：「一根針取的那一小塊，能代表整顆腫瘤嗎？」'
    }
  }
});
