// 姊姊說的八點八: 阿芳's older sister wants a drug she heard about at a patient talk, and 阿芳 is
// ready to sell a fish pond to pay for it. Facts come from the BRCA1-to-OlympiA case (PMID 30209399);
// villagers only ever paraphrase them.
Village.addCase({
  id:'brca',source:'30209399',title:'姊姊說的八點八',giver:'fang',
  // Publication years villagers mention, checked against PubMed: 15829967 (2005), 30209399 (2018), 34081848 (2021).
  years:['2005','2018','2021'],
  teaser:'魚塭的阿芳想賣掉一口池子，替住在市區的姊姊買一種藥。姊姊在電話裡一直說：「三年差八點八。」',
  lead:'魚塭的阿芳，聽說要賣池子替她姊姊買藥。',
  rumors:[
    {from:['zhu','lan','ae'],say:'你說阿芳喔？她最近電話講不停，都是她市區那個姊姊打來的。上次在我店門口講到哭，我也不好意思問。好像是她姊姊前陣子開刀……胸部那邊的。我也是聽人家講的啦。'},
    {from:['zhong','xiong','wang'],say:'阿芳前兩天跑來問我，有沒有人要買她東邊那口魚塭，價錢好商量。那口池子她顧了快二十年耶。她說急著用錢，要給她姊姊買什麼藥，一盒很貴。我看她是真的急了。'},
    {from:['keeper','shui','kun'],err:'brca.err.years',say:'上禮拜阿芳來拜拜，拜完在廟口講電話，講很大聲，我不是故意要聽的喔。她一直說「八點八、八點八」，好像是說吃了那個藥，可以多活八點八年。八點八年耶，現在的藥那麼厲害？'}
  ],
  clues:{
    'brca.sister':'阿芳的姊姊秀琴住在市區，乳癌開完刀，化療也做完了。最近幾乎每天打電話給阿芳，一講就一個鐘頭。',
    'brca.talk':'秀琴在醫院的病友說明會上聽到一句「三年差 8.8」，回家就認定那個藥是在講她。',
    'brca.pond':'阿芳在打聽東邊那口魚塭有沒有人要買，想湊錢讓姊姊自費拿那個藥。',
    'brca.low':'秀琴的病友群組裡有人在網路上查到一張研究的表，說她身上那個 BRCA1 變異「功能偏低」。群組的人說，這樣就跟藥要找的人一樣。',
    'brca.vus':'秀琴的基因檢查報告上，BRCA1 那一欄寫的是「意義未明」，不是「致病」。',
    'brca.doctor':'秀琴說她的主治醫師「不肯開藥」，只叫她下次回診先去跟遺傳諮詢談。',
    'brca.note':'醫院信的背面有宋小姐手寫的字：主治醫師不是不讓她用藥，是要先把變異的分類和條件講清楚；下次回診請帶家人一起來，大家一起說明。',
    'brca.consent':'秀琴（或阿芳）同意你替她們去問醫院的人秀琴的事。',
    'brca.snooped':'你沒問過阿芳，就打開了她姊姊的醫院來信。那不是給你看的。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'brca.err.years':'brca/values','brca.err.lowmeans':'brca/match','brca.err.percent':'brca/scope','brca.err.cells':'brca/origin','brca.err.anyone':'brca/path','brca.err.refuse':'brca.note','brca.err.prof':'brca/assay'},
  nodes:[
    // How the case opens: the village chief points you there, or enough talk reaches you first.
    {id:'brca.chief.send',npc:'chief',ask:'村長，阿芳最近還好嗎？',if:'quest:brca=rumor rumors:brca>=1',
     say:'阿芳喔……她前幾天來問我，魚塭要過戶要辦什麼手續。我問她要做什麼，她說要給她姊姊治病。她姊姊秀琴以前也是我們村的，很會讀書，後來嫁到市區去。你有空去魚塭看看阿芳，下午她都在工寮。不要一開口就問錢的事喔。',do:'flag:brca.sent'},
    {id:'brca.fang.open',npc:'fang',ask:'阿芳姐，我聽說妳姊姊的事了。',if:'quest:brca=rumor rumors:brca>=2|flag:brca.sent',
     say:'……你也聽說了喔。村子小，什麼都傳得快。我姊秀琴住在市區，前陣子開刀，化療也做完了，頭髮才剛長回來。她在醫院的說明會聽到一個藥，說什麼「三年差 8.8」，回來就天天打給我，說她一定要吃。醫生不開，她要自己買，很貴。我想說……東邊那口池子賣一賣，應該湊得出來。',
     do:'clue:brca.sister clue:brca.talk clue:brca.pond',
     opts:[
      {t:'那口池子妳顧了那麼多年。先讓我幫妳把那個藥問清楚，再決定好不好？',do:'quest:brca=active trust:fang+1',go:'brca.fang.open2'},
      {t:'妳一定很累吧。先不講藥，我陪妳把魚餵完。',do:'quest:brca=active trust:fang+1',go:'brca.fang.open3'},
      {t:'網路群組講的不能全信啦，妳姊應該聽醫生的。',do:'quest:brca=active trust:fang-1',go:'brca.fang.hurt'}
     ]},
    {id:'brca.fang.open2',npc:'fang',say:'好啦，你們讀書人比較會問。她把報告拍給我，我看不懂，什麼「意義未明」……還有她群組的人說，她那個基因「功能偏低」。你幫我看看，到底是什麼意思。',do:'clue:brca.vus clue:brca.low'},
    {id:'brca.fang.open3',npc:'fang',say:'……好啊，你提那桶。我跟你說，我姊從小就比我會讀書，什麼事都自己來。這次是我第一次聽她在電話裡哭。她群組的人說她那個基因「功能偏低」，跟藥要找的人一樣，她就一直抓著這句話不放。',do:'clue:brca.low'},
    {id:'brca.fang.hurt',npc:'fang',say:'……你的意思是我姊亂想？她一個人在市區，開完刀、頭髮掉光，你叫她「聽醫生的」就好？',
     opts:[
      {t:'不是，我是怕她花了錢，結果不是她想的那樣。我去幫她問清楚。',do:'trust:fang+1',go:'brca.fang.open2'},
      {t:'我只是講實話而已。',do:'trust:fang-1 flag:brca.fang.cold',go:'brca.fang.cold'}
     ]},
    {id:'brca.fang.cold',npc:'fang',say:'那你去問醫生啊，來問我做什麼。我要去顧水車了。'},

    // 阿芳 relays what the patient group told her sister, half right at best.
    {id:'brca.fang.low',npc:'fang',ask:'群組說的「功能偏低」，妳覺得是什麼意思？',if:'quest:brca=active clue:brca.low',err:'brca.err.lowmeans',
     say:'就是她那個基因壞掉了嘛。群組的人說，基因壞掉的人，就是那個藥要找的人。她既然功能偏低，就一定可以吃啊，不然驗那個要做什麼？',
     opts:[
      {t:'「偏低」是怎麼量出來的，我想先弄清楚。',do:''},
      {t:'聽起來是這樣沒錯，妳姊應該有機會。',do:'flag:brca.agreed'}
     ]},
    {id:'brca.fang.percent',npc:'fang',ask:'群組還說了什麼？',if:'quest:brca=active clue:brca.low',err:'brca.err.percent',
     say:'他們傳了一張英文的表，我叫阿珠幫我印出來，跟醫院的信夾在一起。上面有一個 96.5%，群組的人說，就是九成六的人吃了有效。九成六耶！這樣還不吃？'},
    {id:'brca.fang.cells',npc:'fang',ask:'妳姊為什麼這麼確定那個藥對她有用？',if:'quest:brca=active',err:'brca.err.cells',
     say:'群組有人貼了一篇文章，說實驗室裡那種 BRCA 有問題的癌細胞，碰到這個藥就死光光。我姊的基因也有問題啊，那吃下去一定也一樣，對不對？',
     opts:[
      {t:'實驗室的細胞跟人，可能不能這樣直接比。我去問清楚。',do:''},
      {t:'對啊，聽起來很合理。',do:'flag:brca.agreed'}
     ]},
    {id:'brca.fang.doctor',npc:'fang',ask:'秀琴姐的醫生怎麼說？',if:'quest:brca=active',err:'brca.err.refuse',
     say:'我姊說醫生不肯開，只叫她下次回診先去找遺傳諮詢談。我看就是醫院不想讓她用貴的藥啦，要省錢。我們自己出錢也不行喔？',do:'clue:brca.doctor'},
    {id:'brca.fang.sell',npc:'fang',ask:'池子的事，妳決定了嗎？',if:'quest:brca=active clue:brca.pond',
     say:'阿忠說他表哥有興趣，價錢還可以。我姊昨天又打來哭。你說，我是不是應該先賣，錢準備好再說？',
     opts:[
      {t:'先等一等。等我問完，妳們再決定也不遲。',do:''},
      {t:'救人要緊，先賣吧。',do:'flag:brca.selling'},
      {t:'這是妳們家的事，我不好替妳決定。',do:'trust:fang-1'}
     ]},
    {id:'brca.fang.prof',npc:'fang',ask:'這件事，妳有找誰商量過嗎？',if:'quest:brca=active !met:prof',
     say:'商量？我老公只會說「妳決定就好」。……喔，後面竹林那間日本宿舍，住了一個朱教授，聽說以前在台北研究什麼基因的。我不敢去吵她，她看人的樣子好像在改考卷。你是讀書人，你去問比較好。',do:'flag:prof.known flag:hint.zhu'},
    {id:'brca.fang.letter',npc:'fang',ask:'秀琴姐寄來的那封醫院的信，我可以看嗎？',if:'quest:brca=active trust:fang>=0 !flag:brca.fang.cold !flag:brca.peeked !flag:brca.caught',
     say:'在工寮的椅子上，醫院信封那個。你看沒關係，群組那張表也夾在裡面。看得懂再講給我聽，我看到英文就頭痛。',do:'flag:brca.letterok'},
    {id:'brca.fang.letterno',npc:'fang',ask:'秀琴姐寄來的那封醫院的信，我可以看嗎？',if:'quest:brca=active trust:fang<0 !flag:brca.peeked !flag:brca.caught',
     say:'那是我姊的東西，不要啦。'},
    {id:'brca.fang.consent',npc:'fang',ask:'我想去問醫院的宋小姐秀琴姐的事，可以嗎？',if:'quest:brca=active trust:fang>=1 !flag:brca.fang.cold !clue:brca.consent',
     say:'宋小姐？醫院那個遺傳諮詢的……喔！我姊講的就是她！好，我等一下打給我姊，跟她講一聲。你問清楚再講給我們聽，講我們聽得懂的。',do:'clue:brca.consent'},
    // Opening her sister's letter without asking has a cost, whether or not she saw it.
    {id:'brca.fang.noticed',npc:'fang',force:true,if:'flag:brca.peeked !flag:brca.owned',
     say:'……我問你喔。我放在工寮的那封信，封口怎麼折成這樣？我姊的信我都收得很整齊。是你看的嗎？',
     opts:[
      {t:'是我。對不起，我不該沒問就打開。',do:'trust:fang-1 flag:brca.owned',go:'brca.fang.forgive'},
      {t:'不是我，可能是風吹開的吧。',do:'trust:fang-2 flag:brca.owned flag:brca.fang.cold flag:brca.lied',go:'brca.fang.wary'}
     ]},
    {id:'brca.fang.forgive',npc:'fang',say:'……好啦，你肯講就好。那是我姊的東西，下次先問我。你看都看了，那你看得懂嗎？看得懂就講給我聽。'},
    {id:'brca.fang.wary',npc:'fang',say:'風喔。……好，我知道了。我以後東西都收進來就是了。'},
    // Agreeing with the group too early comes back once the facts arrive.
    {id:'brca.fang.backtrack',npc:'fang',force:true,if:'flag:brca.agreed clue:brca/match',
     say:'欸，我想了好幾天。你上次跟我說，群組講的沒錯。那你現在問到的，還是一樣嗎？我姊每天都在等這句話。',
     opts:[
      {t:'我上次講太快了，對不起。現在問得比較清楚，我重新講給妳聽。',do:'trust:fang-1'},
      {t:'我也是聽人家說的，不能怪我啦。',do:'trust:fang-2'}
     ]},

    // 阿忠: the buyer is his cousin.
    {id:'brca.zhong.buyer',npc:'zhong',ask:'阿芳的池子，你表哥真的要買？',if:'flag:brca.selling',
     say:'對啊，他昨天去看過了，說要先下訂。阿芳說連你也叫她賣？……我是覺得那口池子很好啦，賣掉可惜。',
     opts:[
      {t:'可以請你表哥晚幾天再下訂嗎？她可能還要想一下。',do:'trust:zhong+1 unflag:brca.selling'},
      {t:'她自己決定就好。',do:''}
     ]},
    // 阿娥 repeats what customers say.
    {id:'brca.ae.anyone',npc:'ae',ask:'阿娥姐，那個藥的事你也聽說了？',if:'quest:brca=active',err:'brca.err.anyone',
     say:'有啊，麵店什麼都聽得到。我聽客人說，那個藥是乳癌開完刀的人都可以吃的。那阿芳她姊姊開完刀了啊，醫生幹嘛不開？我想不通。'},

    // The village chief knows the sister and can call her.
    {id:'brca.chief.call',npc:'chief',ask:'村長，可以幫我問秀琴姐，願不願意讓我去問醫院的人她的事嗎？',if:'quest:brca=active !clue:brca.consent',
     say:'秀琴喔，我有她的電話，以前村裡辦活動她都會回來幫忙。我打打看……（村長講了好一陣子）她說好。她說：「叫那個調查員去問，問清楚一點。我自己聽醫生講，都聽不進去。」',do:'clue:brca.consent trust:chief+1'},

    // 宋怡婷: the sister's genetic counselor. She speaks about the sister only with consent.
    {id:'brca.song.lowgen',npc:'song',ask:'常聽病友說報告上「功能偏低」，那是怎麼測出來的？',if:'quest:brca=active',
     say:'這個我常被問。要先問清楚：功能是怎麼量的。那類研究是把變異放進細胞裡，看這些細胞在培養的時候長得好不好、撐不撐得下去，講的是培養皿裡的細胞。病友想知道開完刀以後會不會復發，要去翻另一種研究，就是臨床試驗。',do:'clue:brca/letter'},
    {id:'brca.song.ask',npc:'song',ask:'宋小姐，我在幫阿芳家了解秀琴姐的事。',if:'quest:brca=active !clue:brca.consent',
     say:'你好。不好意思，不管是誰的事，病人的資料我都要本人或家屬同意才能講。你說的這位是不是我的個案，我也不能說。一般的問題我可以回答。',
     opts:[
      {t:'我懂，我先去問她們。',do:''},
      {t:'我是幫她們家的忙，你就私下講一下，不會怎樣啦。',do:'trust:song-2 flag:brca.songpushed',go:'brca.song.pushed'}
     ]},
    {id:'brca.song.pushed',npc:'song',say:'……不行。這種事沒有「私下講一下」。你這樣問，我反而要更小心。'},
    {id:'brca.song.open',npc:'song',ask:'宋小姐，秀琴姐同意我來問她的事了。',if:'quest:brca=active clue:brca.consent',
     say:'嗯，秀琴姐有打電話給我，說村子裡有人在幫她們問。你想知道什麼？我盡量講白話，聽不懂就打斷我。',do:'trust:song+1',
     opts:[
      {t:'謝謝你。我一題一題慢慢問。',do:'trust:song+1 flag:brca.songopen'},
      {t:'你把她的報告整份給我看，比較快。',do:'trust:song-1 flag:brca.songopen',go:'brca.song.no'}
     ]},
    {id:'brca.song.no',npc:'song',say:'……報告是她的，要給誰看是她決定，不是我。你問，我回答，這樣比較好。'},
    {id:'brca.song.report',npc:'song',ask:'秀琴姐的報告寫「意義未明」，那個藥的試驗收她這樣的人嗎？',if:'flag:brca.songopen',
     say:'這個我回診的時候跟她講過，可是她那天哭得很厲害，可能沒聽進去。那個試驗收的人，要驗出「胚系」的——就是天生帶著、全身細胞都有的那種——BRCA1 或 BRCA2 致病、或可能致病的變異，還要有復發風險比較高的臨床條件。只拿一個意義未明的變異當遺傳根據，不符合它的條件。我在信後面也寫了，請她下次回診帶家人一起來，跟主治醫師一起說明。',
     do:'clue:brca/report clue:brca.note'},
    {id:'brca.song.match',npc:'song',ask:'群組說她的變異「功能偏低」，這樣不能算數嗎？',if:'flag:brca.songopen clue:brca/report clue:brca/origin',
     say:'我懂她為什麼抓著這句話。可是那個試驗公開寫的收案定義，用的是「致病、可能致病」這種分類。一個細胞實驗做出來的功能分數，不在它列的條件裡面。我不是說那個研究沒用喔，它只是不是那個試驗挑人的方法。',do:'clue:brca/match'},
    {id:'brca.song.path',npc:'song',ask:'那個試驗收的，是什麼樣的病人？',if:'quest:brca=active',
     say:'早期乳癌，HER2 陰性——HER2 是腫瘤的一個檢驗項目，驗出來是陰性的那一型——而且是復發風險比較高的人。她們進試驗之前，局部的治療做完了，化療也做過了，有人在開刀前做，有人在開刀後做。試驗比的是之後的輔助治療。',do:'clue:brca/path'},
    {id:'brca.song.trial',npc:'song',ask:'說明會講的那個 OlympiA 試驗，是怎麼做的？',if:'quest:brca=active',
     say:'那場說明會的講義是我整理的。我們用的是 2021 年第一次發表的分析：1,836 個人隨機分成兩組，一組吃一年的 olaparib，一組吃安慰劑。主要看的叫「侵襲性無病存活」。講義我放了一份在活動中心的書櫃裡。',do:'clue:brca/trial'},
    {id:'brca.song.magnitude',npc:'song',ask:'說明會上講的兩組數字，各是多少？',if:'quest:brca=active clue:brca/trial clue:brca/values',
     say:'看同一個終點，三年的侵襲性無病存活率，olaparib 組是 85.9%，安慰劑組是 77.1%。兩個數字是同一個試驗、同一個定義算出來的，所以才放在同一張投影片上比。',do:'clue:brca/magnitude'},
    {id:'brca.song.scope',npc:'song',ask:'那張表上的 96.5%，到底是什麼的比例？',if:'quest:brca=active clue:brca/score clue:brca/match',
     say:'這個很多人誤會。那篇研究挑了 BRCA1 上面十三段，這些段落負責很重要的功能。96.5% 的分母，是這十三段裡可能出現的單一字母變化。不是整個 BRCA1 的所有變異，更不是吃了 olaparib 會受益的病人比例。',do:'clue:brca/scope'},
    {id:'brca.song.two',npc:'song',ask:'實驗室的細胞跟那個試驗，差在哪裡？',if:'quest:brca=active clue:brca/origin clue:brca/repair clue:brca/report',
     say:'細胞研究看的是：基因功能有缺陷，再加上 PARP 被抑制，兩件事碰在一起會怎樣。那個試驗看的是：符合臨床條件、又有胚系變異分類的病人，治療後的結果。一個研究細胞，一個研究人，量的東西也不一樣。不能拿一個去頂替另一個。',do:'clue:brca/two'},
    {id:'brca.song.elig',npc:'song',ask:'所以功能分數低的人，能不能直接用那個試驗的數字？',if:'flag:brca.songopen !flag:brca.songpushed clue:brca/scope clue:brca/path clue:brca/trial trust:song>=2|tool:card.song',
     say:'這個問題我想好好回答。功能的證據，可以拿來幫忙評估一個變異。可是那個試驗直接回答的，是符合特定胚系分類、又有高風險臨床條件的那群人，兩組比起來的結果。用功能分數來挑人，它沒有單獨驗證過。所以那個數字，不能就這樣搬到秀琴姐身上。',do:'clue:brca/elig'},

    // 怡君: the PhD student who works on DNA repair and explains in plain words.
    {id:'brca.yj.repair',npc:'yijun',ask:'你做的是 DNA 修補，那 BRCA 跟 PARP 是什麼關係？',if:'quest:brca=active',
     say:'終於有人問我專業的問題了！BRCA1 跟 BRCA2 參與一種叫「同源重組」的修補，名字很難記，你記「修補」就好。2005 年有一篇研究發現，BRCA 功能本來就有缺陷的細胞，再碰到 PARP 被抑制，會比功能完整的細胞更容易受損。你看，我講得很白話吧？',do:'clue:brca/repair'},
    {id:'brca.yj.origin',npc:'yijun',ask:'科學家怎麼會想到用這種藥？',if:'quest:brca=active',
     say:'一開始是細胞實驗給的線索啦。BRCA1 或 BRCA2 功能有缺陷的細胞，PARP 一被抑制，細胞就被毒得比較厲害。大家才想說，這說不定可以拿來治療。可是那是機制的線索喔，人吃了到底有沒有好處，要另外看試驗的資料。',do:'clue:brca/origin'},
    {id:'brca.yj.letter',npc:'yijun',ask:'群組說的「功能偏低」，是怎麼測出來的？',if:'quest:brca=active',
     say:'喔，那應該是 2018 年那篇，把 BRCA1 的變異一個一個放進細胞裡的研究。他們看的是：改了以後，培養的細胞還長不長得好、活不活得下去。所以「功能偏低」講的是培養皿裡的細胞。開完刀的人後來會不會復發，那要看臨床試驗，是另一份東西。',do:'clue:brca/letter'},
    {id:'brca.yj.assay',npc:'yijun',ask:'那篇研究，是把整個 BRCA1 都測過了嗎？',if:'quest:brca=active clue:brca/letter|clue:brca.low',
     say:'沒有喔，沒有整個。他們挑了……十幾段？十三段啦，13 個外顯子。外顯子你就想成基因裡的一小段一小段。在這十三段裡，測了三千多……3,893 個單一字母換掉的變化。這大概是那幾段裡所有可能變化的 96.5%。',do:'clue:brca/assay'},
    {id:'brca.yj.score',npc:'yijun',ask:'他們測出了什麼結果？',if:'clue:brca/assay',
     say:'結果分兩種。一種是換掉一個胺基酸、蛋白質就沒功能的，超過 400 個。另一種大概 300 個，會干擾基因的表現，東西就做不太出來。不過這些都是在講「變異」本身，一個一個變異的觀察，不是在講哪一個病人會怎樣。',do:'clue:brca/score'},
    {id:'brca.yj.match',npc:'yijun',ask:'功能分數低，可以當作參加那個試驗的資格嗎？',if:'clue:brca/report clue:brca/origin',
     say:'我記得那個試驗公開的收案定義，看的是「致病、可能致病」那種分類。我們實驗室做的那種功能分數，沒有列在它的條件裡。做研究的常被病友這樣問，每次都很難回答，因為大家都很希望答案是可以。',do:'clue:brca/match'},
    {id:'brca.yj.scope',npc:'yijun',ask:'那個 96.5%，到底是什麼東西的 96.5%？',if:'clue:brca/score clue:brca/match',
     say:'哈，這個超常被誤會。分母是他們挑的那十三段裡，可能出現的單一字母變化。那幾段是 BRCA1 很重要的功能區域沒錯，可是它不是整條 BRCA1 的所有變異，更不是吃 olaparib 會受益的病人比例。完全是兩回事。',do:'clue:brca/scope'},
    {id:'brca.yj.values',npc:'yijun',ask:'「三年差 8.8」到底是什麼意思？',if:'clue:brca/letter clue:brca/trial',
     say:'要講完整：兩組人，三年的「侵襲性無病存活率」，差了 8.8 個百分點。是百分點喔，不是 8.8 年。而且這是兩組比出來的，它沒辦法告訴你哪一個人是因為吃了藥才沒出事。大家最想知道「我會不會受益」，可是這個數字回答不了這一題。',do:'clue:brca/values'},
    {id:'brca.yj.two',npc:'yijun',ask:'細胞實驗的結果，可以拿來代替那個試驗嗎？',if:'clue:brca/origin clue:brca/repair clue:brca/report',
     say:'不行不行，這個我最有資格講。細胞研究檢驗的是：基因功能有缺陷，再加上 PARP 被抑制，兩個碰在一起會怎樣。OlympiA 檢驗的是：符合臨床跟胚系條件的病人，治療後的結果。研究的對象不一樣，看的終點也不一樣，不能互相頂替。',do:'clue:brca/two'},
    {id:'brca.yj.elig',npc:'yijun',ask:'功能分數低的人，可以直接套那個試驗的數字嗎？',if:'clue:brca/scope clue:brca/path clue:brca/trial',
     say:'我不是醫生喔，我只能從研究的角度講。功能的資料，可以拿來幫忙評估一個變異。可是那個試驗直接回答的，是符合特定胚系分類、又有高風險臨床條件的那群人，兩組比的結果。用功能分數單獨挑人，它沒有驗證過。所以不能直接套。',do:'clue:brca/elig'},

    // 王醫師, on his clinic mornings: general answers freely, the sister only with consent.
    {id:'brca.doc.trial',npc:'doctor',ask:'醫師，那個叫 OlympiA 的試驗，是怎麼做的？',if:'quest:brca=active',
     say:'你問的是 2021 年第一次發表的那個分析吧。1,836 個病人，隨機分成兩組，像抽籤一樣決定。一組吃一年的 olaparib，一組吃安慰劑，就是長得一樣、裡面沒有藥的藥丸。主要看的指標叫「侵襲性無病存活」。',do:'clue:brca/trial'},
    {id:'brca.doc.path',npc:'doctor',ask:'那個試驗收的是什麼樣的病人？',if:'quest:brca=active',
     say:'高風險、HER2 陰性的早期乳癌。她們進來之前，局部治療已經做完，化療也做過，有的在開刀前、有的在開刀後。試驗比的是後面這段的輔助治療。',do:'clue:brca/path'},
    {id:'brca.doc.origin',npc:'doctor',ask:'醫師，這一類藥是怎麼想出來的？',if:'quest:brca=active',
     say:'最早是細胞研究的線索。BRCA1 或 BRCA2 功能有缺陷的細胞，PARP 被抑制以後，毒性會變大。那是機制的線索，臨床上有沒有好處，要看試驗的資料。',do:'clue:brca/origin'},
    {id:'brca.doc.values',npc:'doctor',ask:'病友常說「三年差 8.8」，那是什麼意思？',if:'clue:brca/trial clue:brca/letter',
     say:'那是兩組的三年侵襲性無病存活率，相差 8.8 個百分點，單位是百分點。重點是：它是兩組之間的差，沒辦法拿來指認某一個病人是不是因為治療才沒發生事件。病人最想知道自己會不會受益，這個數字回答不了。',do:'clue:brca/values'},
    {id:'brca.doc.magnitude',npc:'doctor',ask:'兩組三年下來，各是多少？',if:'clue:brca/trial clue:brca/values',
     say:'同一個終點，三年的侵襲性無病存活率：olaparib 組 85.9%，安慰劑組 77.1%。是同一個試驗、同一個定義算出來的，才能放在一起比。',do:'clue:brca/magnitude'},
    {id:'brca.doc.closed',npc:'doctor',ask:'醫師，可以請教阿芳的姊姊秀琴的事嗎？',if:'quest:brca=active !clue:brca.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。她本人或家屬同意的話再來。一般的問題我可以回答。'},
    {id:'brca.doc.report',npc:'doctor',ask:'醫師，秀琴姐同意我來問了。她的報告寫「意義未明」，那個試驗收她這樣的人嗎？',if:'quest:brca=active clue:brca.consent',
     say:'她不是我的病人，我只講一般的條件。那個試驗要求有胚系的 BRCA1 或 BRCA2 致病、或可能致病變異，加上高風險的臨床病理條件。只拿一個意義未明的變異當唯一的遺傳根據，是不符合的。細節你去問宋小姐。',do:'clue:brca/report'},
    {id:'brca.doc.two',npc:'doctor',ask:'細胞實驗跟那個試驗，可以互相代替嗎？',if:'clue:brca/origin clue:brca/repair clue:brca/report',
     say:'不行。細胞研究看的是基因功能缺陷跟 PARP 抑制碰在一起的結果；試驗看的是符合臨床和胚系條件的病人，治療後的結果。對象不同，終點也不同。',do:'clue:brca/two'},
    {id:'brca.doc.elig',npc:'doctor',ask:'功能分數低的人，可以直接用試驗的數字嗎？',if:'clue:brca/scope clue:brca/path clue:brca/trial',
     say:'我會先核對收案條件。功能的證據可以拿來評估變異。可是試驗回答的，是符合特定胚系分類、又有高風險臨床條件的那群人，兩組的結果。它沒有單獨驗證過用功能分數來挑人。',do:'clue:brca/elig'},

    // 藥師阿凱: the drug in general, never who asked about it.
    {id:'brca.kai.drug',npc:'kai',ask:'阿凱，olaparib 這個藥你熟嗎？',if:'quest:brca=active',
     say:'聽過，我這裡沒有，那要醫院開。這一類藥是去抑制細胞裡一個叫 PARP 的東西。為什麼會想到它？是細胞研究的線索：BRCA1 或 BRCA2 功能有缺陷的細胞，PARP 被抑制了，細胞更容易被毒到。不過那只是機制的線索，人吃了有沒有好處，要看試驗的資料，不是看細胞。',do:'clue:brca/origin'},
    {id:'brca.kai.selfpay',npc:'kai',ask:'如果自己花錢買那個藥，可以嗎？',if:'quest:brca=active clue:brca.pond',
     say:'要有醫師開的處方，我不能就這樣賣。誰來問過我什麼，我也不會講出去。我只能說，要自己花大錢之前，先跟開藥的醫生把話問清楚，不要只聽網路上講的。'},

    // The conversation that closes the case: 阿芳 puts her sister on the speakerphone.
    {id:'brca.fang.final',npc:'fang',ask:'阿芳姐，秀琴姐的事，我大概問清楚了。',if:'quest:brca=active facts:brca>=3 !flag:brca.fang.cold|trust:fang>=0',
     say:'好，你等一下，我打給我姊，開擴音讓她自己聽。……（電話接通）秀琴的聲音有點沙啞：「我妹說你問了很多人。你直接講，那個『三年差 8.8』，到底能不能算在我身上？」',
     opts:[
      {t:'秀琴姐，實驗室裡 BRCA 有問題的細胞，碰到這種藥就比較容易受損。妳的基因功能偏低，道理是一樣的，藥對妳會有用。試驗收什麼人，其實不用管那麼多。',verdict:'wrong',dec:1},
      {t:'這要分開講。「功能偏低」是實驗室把變異放進培養的細胞裡量的；藥為什麼有道理，是另一個細胞研究給的線索；病人吃了好多少，要看那個試驗，三年 85.9% 對 77.1%，可是那是收「致病或可能致病」變異、又是高風險的那群人比出來的。三件事各有各的範圍，那個 8.8 不能直接搬到妳身上。下次回診，跟醫生和宋小姐把妳那個變異問清楚。',verdict:'right',dec:2},
      {t:'秀琴姐，群組查到妳的變異功能偏低，那就跟試驗裡的人一樣。吃一年，三年就多 8.8 的機會不會復發，這個錢花得值得。',verdict:'wrong',dec:0}
     ]},
    {id:'brca.chief.final.cold',npc:'chief',ask:'村長，秀琴姐的事，我大概問清楚了。',if:'quest:brca=active facts:brca>=3 flag:brca.fang.cold trust:fang<0',
     say:'阿芳跟我說，她不想再跟你談了。你們怎麼了我不問。可是秀琴那邊還在等答案。我打給她，開擴音，你直接跟她講。講白話一點。……（電話接通）「村長？那個調查員在旁邊喔？好，你講。」',
     opts:[
      {t:'秀琴姐，實驗室裡 BRCA 有問題的細胞，碰到這種藥就比較容易受損。妳的基因功能偏低，道理是一樣的，藥對妳會有用。試驗收什麼人，其實不用管那麼多。',verdict:'wrong',dec:1},
      {t:'這要分開講。「功能偏低」是實驗室把變異放進培養的細胞裡量的；藥為什麼有道理，是另一個細胞研究給的線索；病人吃了好多少，要看那個試驗，三年 85.9% 對 77.1%，可是那是收「致病或可能致病」變異、又是高風險的那群人比出來的。三件事各有各的範圍，那個 8.8 不能直接搬到妳身上。下次回診，跟醫生和宋小姐把妳那個變異問清楚。',verdict:'right',dec:2},
      {t:'秀琴姐，群組查到妳的變異功能偏低，那就跟試驗裡的人一樣。吃一年，三年就多 8.8 的機會不會復發，這個錢花得值得。',verdict:'wrong',dec:0}
     ]},

    // Afterwards the village remembers what you said.
    {id:'brca.after.clear',npc:'fang',ask:'阿芳姐，秀琴姐最近好嗎？',if:'flag:brca.clear',after:true,
     say:'我姊回診了，醫生跟宋小姐陪她講了快一個鐘頭。她說這次總算聽得進去。池子還在，今年的虱目魚長得不錯，你要不要帶一尾回去？'},
    {id:'brca.after.shaky',npc:'fang',ask:'阿芳姐，秀琴姐最近好嗎？',if:'flag:brca.shaky',after:true,
     say:'我姊還是半信半疑，又跑去問別家醫院。池子我先沒賣，阿忠的表哥還常常打來問。'},
    {id:'brca.after.wrong',npc:'fang',ask:'阿芳姐，秀琴姐最近好嗎？',if:'flag:brca.wrong',after:true,
     say:'池子……我還是讓人來看了。我姊回診的時候，醫生講的跟你講的不一樣。我不怪你啦，只是現在不知道要信誰。'}
  ],
  items:[
    // The sister's hospital letter, with the patient group's printout clipped behind it.
    {id:'brca.letter',name:'醫院寄來的信',model:'letter',at:'pond.bags',y:1.32,if:'quest:brca=active !flag:brca.caught !flag:brca.peeked',
     say:'工寮的飼料袋上放著一個醫院的信封，收件人是秀琴，封口已經拆開了。信封後面露出一張印出來的英文表格。',
     opts:[
      {t:'打開阿芳說可以看的信',if:'flag:brca.letterok',do:'clue:brca.vus clue:brca.note clue:brca/report',mins:8},
      {t:'看夾在信後面的那張表',if:'flag:brca.letterok',do:'clue:brca/assay',mins:8},
      {t:'讀表格下面那一段',if:'flag:brca.letterok clue:brca/assay',do:'clue:brca/score',mins:8},
      {t:'打開來看',if:'here:fang !flag:brca.letterok',do:'trust:fang-3 flag:brca.caught flag:brca.fang.cold hide:brca.letter',go:'brca.letter.caught'},
      {t:'打開來看',if:'!here:fang !flag:brca.letterok',do:'clue:brca.vus clue:brca.note clue:brca/report clue:brca/assay clue:brca.snooped flag:brca.peeked hide:brca.letter',mins:8,go:'brca.letter.read'},
      {t:'不要碰，先問阿芳',if:'!flag:brca.letterok',do:''},
      {t:'先放回去',if:'flag:brca.letterok',do:''}
     ]},
    {id:'brca.letter.caught',name:'醫院寄來的信',noplace:true,
     say:'「欸！你在幹嘛？」阿芳從池邊快步走過來，一把把信抽走。「那是我姊的東西。」她把信塞進外套口袋，轉身去看水車，沒有再看你。'},
    {id:'brca.letter.read',name:'醫院寄來的信',noplace:true,
     say:'信是醫院遺傳諮詢門診寄的。報告上 BRCA1 那一欄寫著「意義未明」。背面有幾行手寫的字，署名「宋」，在講那個藥的試驗收什麼樣的人。後面夾著的英文表格，有人用紅筆圈了一個數字。你把信塞回信封，封口的折痕好像跟原來不太一樣。'},
    // A patient-talk handout the counselor left in the reading-room cabinet.
    {id:'brca.binder',name:'病友說明會講義',model:'folder',at:'hall.shelf',y:.84,if:'quest:brca=active tool:key.hall',
     say:'玻璃櫃下層夾著一本活頁講義，封面印著醫院的名字，標題是「乳癌病友說明會」。封面貼著一張便利貼，是宋小姐的字：「給想看的家屬。」',
     opts:[
      {t:'翻到「為什麼會想到這種藥」那一頁',do:'clue:brca/repair',mins:10},
      {t:'翻到試驗設計那一頁',if:'!clue:brca/trial|!clue:brca/path',do:'clue:brca/trial',mins:10,go:'brca.binder.design'},
      {t:'讀「8.8 是什麼意思」那一頁',if:'clue:brca/trial',do:'clue:brca/values',mins:10},
      {t:'讀結果的那張圖',if:'clue:brca/trial clue:brca/values',do:'clue:brca/magnitude',mins:10},
      {t:'先放回去',do:''}
     ]},
    {id:'brca.binder.design',name:'病友說明會講義',model:'folder',noplace:true,
     say:'這一頁畫著兩個箭頭，一邊寫著藥，一邊寫著安慰劑。旁邊用小字寫著受試者的條件。',
     opts:[{t:'讀收案的條件',do:'clue:brca/path',mins:10},{t:'先放回去',do:''}]},
    // 怡君's laptop and her school's journal access.
    {id:'brca.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:brca=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙。你用她給的帳號登入學校的期刊資料庫，游標在搜尋列上一閃一閃。',
     opts:[
      {t:'搜尋 2005 年那篇 PARP 的細胞研究',do:'clue:brca/repair',mins:15},
      {t:'把 OlympiA 的收案條件和功能研究放在一起看',if:'clue:brca/report clue:brca/origin',do:'clue:brca/match',mins:15},
      {t:'讀功能研究討論裡講的範圍',if:'clue:brca/score clue:brca/match',do:'clue:brca/scope',mins:10},
      {t:'讀 OlympiA 的結果表格',if:'clue:brca/trial clue:brca/values',do:'clue:brca/magnitude',mins:10},
      {t:'搜尋 BRCA1 的功能研究',if:'!clue:brca/score',do:'clue:brca/letter',mins:15,go:'brca.laptop.sge'},
      {t:'搜尋 OlympiA 試驗',if:'!clue:brca/trial|!clue:brca/report',do:'clue:brca/trial',mins:15,go:'brca.laptop.oly'},
      {t:'先關掉',do:''}
     ]},
    {id:'brca.laptop.sge',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'第一篇是 2018 年的研究。作者把 BRCA1 的變異一個一個編輯進細胞裡，再看細胞在培養的時候長得怎麼樣。',
     opts:[
      {t:'讀他們測了哪些變異',do:'clue:brca/assay',mins:10},
      {t:'讀結果',if:'clue:brca/assay',do:'clue:brca/score',mins:10},
      {t:'先關掉',do:''}
     ]},
    {id:'brca.laptop.oly',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'OlympiA 是 2021 年發表的。摘要不長，你先往下找它收了哪些人。',
     opts:[{t:'讀收案條件',do:'clue:brca/path clue:brca/report',mins:10},{t:'先關掉',do:''}]}
  ],
  // The professor: what the professor wants to hear about the sisters, the studies she can look into, and how far
  // the evidence goes. The records state one mechanism, in cells only, so the last step keeps it
  // there: the cell clue, the function score and the trial's number each stay inside their own scope.
  lab:{
    open:{say:'阿芳？那個養魚的……阿方？阿芳。她姊姊在市區，乳癌，開完刀了。……你從頭講，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'talk',ask:'秀琴姐在說明會聽到「三年差 8.8」，就認定那個藥是在講她。',if:'clue:brca.talk !flag:brca.res.trial !flag:brca.res.who',
       say:'8.8 什麼？8.8 年？8.8 個百分點？誰跟誰比，比的是什麼？……你看，一個數字少了單位，就有人要賣池子了。單位跟比法，我不憑記憶講，講錯了比不講還糟。先釘上去，打個問號。'},
      {id:'low',ask:'秀琴姐的病友群組說，她那個 BRCA1 變異「功能偏低」。',if:'clue:brca.low',
       say:'功能偏低。誰量的？怎麼量的？群組查到的那種表，是把變異放進細胞裡，看細胞在培養的時候長得好不好、撐不撐得下去。量的是培養皿裡的細胞。開完刀的人會不會復發，要看臨床試驗，那是另一份東西。兩份東西，不要夾在同一個資料夾裡。',do:'clue:brca/letter'},
      {id:'vus',ask:'秀琴姐的報告上，BRCA1 那一欄寫的是「意義未明」，不是「致病」。',if:'clue:brca.vus',
       say:'意義未明。……這四個字，比群組那句「功能偏低」老實多了。那個藥的試驗，收的是天生帶著、全身細胞都有的 BRCA1 或 BRCA2 變異，要驗出「致病」或「可能致病」，還要有復發風險比較高的臨床條件。只拿一個意義未明的變異當根據，不符合它的條件。',do:'clue:brca/report'},
      {id:'doctor',ask:'秀琴姐說主治醫師不肯開藥，只叫她先去找遺傳諮詢。',if:'clue:brca.doctor',
       say:'不肯開，還是還沒開？這兩個差很多。醫生心裡怎麼想，我不知道，我不替他說話。可是叫她先去遺傳諮詢，聽起來是要先把她那個變異弄清楚，不是叫她不要治。'},
      {id:'pond',ask:'阿芳在打聽東邊那口魚塭，想賣了湊錢給姊姊買藥。',if:'clue:brca.pond !flag:brca.res.trial !flag:brca.res.who',
       say:'賣池子？……叫她先等一等。我不是說那個藥不好，是那個 8.8 能不能算在秀琴身上，我們還沒弄清楚。池子賣了就回不來，跟我的人情一樣。……茶要不要？我再泡一壺。'}
    ],
    runs:3,wait:180,
    design:['先講好：我們要回答的是「那個 8.8 能不能算在秀琴身上」，不是「這個藥好不好」。你想查什麼？我可以寫信問以前的同事，不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。秀琴要的那句話，我們還缺哪一塊？'],
    designs:[
      {id:'cells',t:'拿 BRCA 有缺陷的細胞跟正常的細胞，一起用那種藥處理，看哪一邊比較撐不住。',
       say:'這個有人做過，是整件事的起點。我寫信問以前隔壁實驗室的老朋友，他對這個很熟。',
       result:'他回信了，是 2005 年那篇。BRCA1 和 BRCA2 都參與一種修補 DNA 的方式，叫「同源重組」，名字不用記。BRCA 功能本來就有缺陷的細胞，再把 PARP 抑制掉，比功能完整的細胞更容易受損。這就是那種藥為什麼有道理：一條機制的線索。可是你記住，這是細胞。人吃了有沒有好處，要另外看試驗的資料。',
       do:'clue:brca/repair clue:brca/origin'},
      {id:'edit',t:'把 BRCA1 的變異一個一個做進細胞裡，看哪些會讓細胞長不好。',if:'clue:brca.low|clue:brca/letter',err:'brca.err.prof',
       say:'你講的，就是群組那張表的來源。那篇我讀過……我記得他們把整條 BRCA1 從頭到尾都做過一遍，測了好幾百個變異吧。我記性不好，我去把原文調出來，數字以原文為準。',
       result:'原文調出來了，2018 年。我記錯了兩件事。第一，不是整條 BRCA1，他們挑了 13 個外顯子，就是基因裡的一小段一小段。第二，測的不是幾百個，是 3,893 個單一字母的變化，大約是那幾段裡所有可能變化的 96.5%。幾百個是結果：超過 400 個換掉一個胺基酸、蛋白質就沒功能的，還有大約 300 個會干擾基因表現的。他們量的是編輯過的細胞，在培養的時候長得好不好。這些都是一個一個變異的觀察，不是在講哪一個病人；開完刀會不會復發，要另外看試驗。',
       do:'clue:brca/assay clue:brca/score clue:brca/letter'},
      {id:'trial',t:'找一大群開完刀的病人，抽籤分成兩組，一組吃藥、一組吃安慰劑，幾年後看哪一組比較少復發。',
       say:'你講的，就是說明會上那個試驗。我請在醫院的老同事，把發表的東西寄給我。',
       result:'寄來了，叫 OlympiA，我們看的是 2021 年第一次發表的分析。收的是高風險、HER2 陰性的早期乳癌，局部治療和化療都做完了，有的在開刀前做，有的在開刀後做；比的是後面的輔助治療。1,836 個人隨機分成兩組，一組吃一年的 olaparib，一組吃安慰劑。主要看的是「侵襲性無病存活」。三年下來，同一個終點：olaparib 組 85.9%，安慰劑組 77.1%。這兩個數字之間的 8.8，能講到誰身上，是另一個問題。',
       do:'clue:brca/trial clue:brca/path clue:brca/magnitude'},
      {id:'score',t:'查秀琴姐那個變異在功能研究裡的分數。分數低，她就跟試驗裡的人一樣，8.8 就算得到她身上。',if:'flag:brca.res.edit|clue:brca/assay',
       say:'……你要拿培養皿裡的分數，去敲試驗的門。我先不說好不好。我去問那篇論文的人，也問做試驗的人，這樣行不行。',
       result:'兩邊都回信了。先說我不知道的：秀琴那個變異在不在他們挑的那幾段裡，我不知道，我手上沒有她的報告。再說他們說的：那個試驗公開的收案定義，用的是胚系「致病、可能致病」的分類，一個細胞功能分數，不在它列的條件裡。還有群組那張表上的 96.5%，分母是他們挑的 13 個外顯子裡可能出現的單一字母變化，不是整條 BRCA1，更不是吃了藥會受益的病人比例。分數查到了也一樣，敲不開那扇門。這個設計不能用。',
       do:'clue:brca/match clue:brca/scope'},
      {id:'dish',t:'把秀琴姐那個變異做進細胞裡，再加那種藥。細胞撐不住，就表示她吃了會有用。',if:'flag:brca.res.cells|clue:brca/origin',
       say:'你想拿一盤細胞，替秀琴回答。……這個念頭很多人有過，包括我年輕的時候。我去問一個做過臨床試驗的朋友，看他怎麼說。',
       result:'他回信只先寫了一句：「你要拿細胞的反應，去代替病人的試驗？」然後才講道理。細胞研究檢驗的是：基因功能有缺陷，再加上 PARP 被抑制，兩件事碰在一起細胞會怎樣。OlympiA 檢驗的是：符合臨床和胚系條件的病人，治療後的結果。研究的對象不一樣，看的終點也不一樣，不能互相頂替。這個設計不能用，可是這個教訓值得。',
       do:'clue:brca/two'},
      {id:'who',t:'從試驗裡把吃了藥、三年都沒復發的人找出來，看她們是不是都因為吃了藥。',if:'flag:brca.res.trial|clue:brca/trial',
       say:'你想知道誰是被藥救回來的。大家都想知道，秀琴最想。我去問做統計的老同學，這要怎麼算。',
       result:'老同學在電話裡笑了很久，才講正經的。那個 8.8，是兩組人三年「侵襲性無病存活率」的差，單位是百分點，不是 8.8 年。它是兩組比出來的，沒辦法拿來指認哪一個人是因為吃了藥才沒出事。秀琴要問的是「我會不會受益」，這個數字回答不了。你那份名單就算拿得到，也挑不出誰是被藥救的。',
       do:'clue:brca/values'},
      {id:'online',t:'上網找找看，還有誰吃過這個藥，吃了以後怎麼樣。',
       say:'網路……好吧。我請我外甥幫我找，他比我會用。他欠我一頓飯，就算我的人情。',
       result:'我外甥找了一整個下午，印了一疊給我。都是心得：誰吃了、吃多久、跟誰比，一篇都沒寫清楚。我配著一壺茶讀完，什麼也沒多知道。這一次，算我們的學費。'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說，秀琴姐那件事，證據能講到哪裡。',
      if:'facts:brca>=4',
      say:'好，你說。秀琴只想聽一句：那個 8.8 能不能算在她身上。……想清楚再說。說錯了，阿芳的池子就賣掉了。',
      needs:'clue:brca/elig clue:brca/two clue:brca/repair|clue:brca/origin flag:brca.res.cells|flag:brca.res.edit|flag:brca.res.trial',
      opts:[
        {t:'她的變異功能偏低，就是基因壞了，跟試驗裡的人一樣。8.8 是那個試驗量出來的，可以直接算在她身上。',
         no:'不對。那個試驗收的是胚系「致病、可能致病」的變異，還要有高風險的臨床條件。功能分數不是它挑人的條件，用分數單獨挑人也沒有驗證過。何況 8.8 是兩組的差，本來就不能指認哪一個人會受益。你這樣講，阿芳明天就去賣池子。'},
        {t:'細胞實驗已經說明了：BRCA 修補有缺陷的細胞，PARP 一被抑制就撐不住。秀琴的基因功能偏低，道理一樣，藥對她會有用。',
         no:'不對。細胞研究看的是功能缺陷加上 PARP 被抑制，細胞會怎樣；試驗看的是符合條件的病人，治療後的結果。對象不一樣，終點也不一樣，一個不能拿來頂替另一個。你這樣講，秀琴回診的時候會拿一盤細胞的道理去跟醫生吵。'},
        {t:'三件事要分開講。藥為什麼有道理，是細胞給的線索；「功能偏低」，是她的變異在培養皿裡的表現；8.8，是試驗裡胚系致病或可能致病、又高風險那群人兩組的差。沒有一件能直接說她會受益。',right:true}
      ],
      ok:'……對。就是這樣。三件事、三個範圍，不要讓哪一件替另一件說話。細胞的線索是真的，試驗的數字也是真的，只是都還沒講到秀琴本人。她那個變異算不算數，讓醫生和那位宋……宋小姐，跟她當面講清楚。你用她聽得懂的話，再說一次給我聽。',
      thin:'方向是對的。可是你拿什麼說服我？試驗收誰、分數能不能拿來挑人、細胞跟病人差在哪裡，你總有一件說不出根據，我們親手查過的東西也還太少。有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：藥為什麼有道理，是細胞研究的線索；「功能偏低」是變異在培養皿裡的表現；8.8 是試驗裡符合胚系致病或可能致病分類、又是高風險那群人，兩組三年的差。三件事各有範圍，沒有一件能直接說秀琴會受益。'
    },
    after:{
      clear:'阿芳家那根圖釘，我換成綠色的了。綠色在這裡意思不太一樣：秀琴的病是怎麼來的，我們沒有查，我也不知道。我們弄清楚的是，那個 8.8 是誰的數字。池子保住了，這比什麼都好。',
      shaky:'阿芳家那根，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。秀琴要是再問一句「你怎麼知道」，我們兩個都答不出來。',
      wrong:'阿芳那件事，我想了好幾個晚上。我們喝掉好幾壺茶，最後還是讓一種證據替另一種說了話。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'電話那頭安靜了好久。秀琴才開口：「所以那個 8.8，是那一群人的數字，不是直接講我的。」她吸了吸鼻子：「好，下次回診，妳陪我去。」阿芳把魚塭的地契影本折好，收回抽屜裡。',
    shaky:'秀琴嘆了一口氣：「你講的好像有道理。可是你說的那些，是醫生說的，還是你自己想的？」阿芳說池子的事再想想。你講得出方向，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'秀琴在電話那頭哭了出來：「我就知道，那個藥是給我的。」隔天，阿忠的表哥就來魚塭看池子。一個禮拜後，阿芳在雜貨店門口遇到你，眼睛紅紅的：「我姊回診的時候拿你的話去跟醫生吵。醫生問她，那個 8.8 是哪一群人的數字，她答不出來。」',
      1:'「試驗收什麼人不用管」這句話，秀琴在群組裡轉貼了好幾次。阿芳開始找人看池子。後來阿芳跟你說：「我姊回診的時候，醫生聽完只問她一句：細胞實驗做得再漂亮，能代替病人身上的試驗嗎？」'
    }
  }
});
