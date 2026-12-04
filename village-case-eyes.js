// 照片裡的白點: the Cai family's grandson has tumors in both eyes. Facts come from the
// retinoblastoma case (PMID 5279523); villagers only ever paraphrase them.
Village.addCase({
  id:'eyes',source:'5279523',title:'照片裡的白點',giver:'ama',
  // Publication years villagers mention, checked against PubMed (PMIDs 6877367 and 6633649, both 1983).
  years:['1983'],
  teaser:'蔡家的小孫子眼睛出了事，醫院要再抽血，阿嬤不太願意。',
  lead:'蔡家的小孫子，聽說眼睛出了事。',
  rumors:[
    {from:['ae','zhong','lan'],say:'你知道蔡家嗎？古厝那邊。他們家的小孫子好像眼睛有問題，送去市區的大醫院了。阿嬤這幾天都沒什麼精神，有人說是一隻眼睛壞了，另一隻也跟著壞……我也是聽人家講的啦。',err:'eyes.err.spread'},
    {from:['hui'],say:'上個月廟會我幫蔡家拍全家福，洗出來，小宇的一隻眼睛白白的，跟一般的紅眼不一樣。我拿給阿嬤看，還被她唸說是我機器壞了。後來才知道……唉。'},
    {from:['keeper','shui','tu'],say:'蔡家阿嬤這幾天每天一早就來廟裡，拜很久。我問她，她說是替孫子求的。其他的她也不講。'}
  ],
  clues:{
    'eyes.photo':'廟會的全家福照片裡，小宇有一隻眼睛的反光是白的，不是一般的紅眼。阿輝最先發現。',
    'eyes.both':'醫院說小宇兩隻眼睛裡都長了腫瘤。',
    'eyes.blood':'醫院要再抽小宇的血，也詢問家族病史。阿嬤覺得孩子已經被抽太多次了。',
    'eyes.hits':'志明聽醫生提過「兩次打擊」，但不確定是什麼意思。',
    'eyes.nohistory':'阿嬤說，家裡的長輩沒有人得過眼睛的腫瘤。',
    'eyes.knudson':'「兩次打擊」的想法來自一篇 1971 年的統計研究。宋小姐在活動中心閱覽室的玻璃書櫃裡放了一份影本，櫃子的鑰匙在村長那裡。',
    'eyes.esd':'醫院的說明單上提到早期研究看的是「酯酶 D」的型別。志明以為驗錯了基因。',
    'eyes.consent':'志明（或阿嬤）同意你替他們去問醫院的人小宇的事。',
    'eyes.huidad':'阿輝隱約記得志明小時候的照片「好像也有白白的」，但他自己也說可能記錯。',
    'eyes.album':'相簿裡志明小時候的閃光燈照片，兩隻眼睛的反光都是紅的。一張舊照片說明不了什麼，只能說阿輝記錯了。',
    'eyes.tree':'你在宋小姐的資料夾裡看到蔡家的家系圖。那不是給你看的。'
  },
  // Each deliberate villager mistake names the record that corrects it.
  errors:{'eyes.err.prof':'eyes/rb_esd','eyes.err.spread':'eyes/rb_foci','eyes.err.bump':'eyes/rb_foci','eyes.err.family':'eyes/rb_scope','eyes.err.esd':'eyes/rb_marker','eyes.err.count':'eyes/rb_esd','eyes.err.album':'eyes.album'},
  nodes:[
    // How the case opens: the nurse points you there, or enough talk reaches you first.
    {id:'eyes.nurse.send',npc:'nurse',ask:'蔡家最近還好嗎？',if:'rumors:eyes>=1 quest:eyes=rumor',
     say:'你也聽說了喔。阿嬤最近心情很差，醫院的人去，她都不太想理。你有空可以去陪她坐坐，她喜歡有人聽她說話。不要一去就問東問西喔。',do:'flag:eyes.sent'},
    {id:'eyes.ama.open',npc:'ama',ask:'阿嬤，我聽說小宇的事了。他還好嗎？',if:'quest:eyes=rumor rumors:eyes>=2|flag:eyes.sent',err:'eyes.err.family',
     say:'……你也聽說了喔。村子小，什麼都傳得快。小宇在市區的醫院，他媽媽陪著。醫生說是眼睛裡面長了東西，兩隻都有。我們家從來沒有人得過這種病，我活到七十一歲，聽都沒聽過。現在醫院又說要抽小宇的血，還要問我們家以前的人……那麼小的孩子，已經被抽了多少次了。',
     do:'clue:eyes.both clue:eyes.blood',
     opts:[
      {t:'阿嬤，醫院要抽血，一定有他們的理由。我幫您去問清楚，好嗎？',do:'quest:eyes=active trust:ama+1',go:'eyes.ama.open2'},
      {t:'家裡沒人得過，不一定就不是遺傳的喔。',do:'quest:eyes=active trust:ama-1 flag:eyes.blunt',go:'eyes.ama.hurt'},
      {t:'我不太懂這個，不過我可以陪您坐一下。',do:'quest:eyes=active trust:ama+1',go:'eyes.ama.open3'}
     ]},
    {id:'eyes.ama.open2',npc:'ama',say:'好啦，你們讀書人比較會問。志明在家，醫生講什麼他比較知道。他每次講給我聽我都聽不懂，什麼打兩次……我說誰敢打我孫子。',do:'clue:eyes.hits'},
    {id:'eyes.ama.open3',npc:'ama',say:'坐啊。……你知道嗎，是阿輝先發現的。他洗照片的時候說小宇的眼睛怪怪的，我還罵他機器壞了。要是我早一點聽他的就好了。',do:'clue:eyes.photo'},
    {id:'eyes.ama.hurt',npc:'ama',say:'……你講這什麼話。你是說我們家的血不好？',
     opts:[
      {t:'不是不是，我是說要先查清楚，才知道是不是。我去幫您問。',do:'trust:ama+1',go:'eyes.ama.open2'},
      {t:'我只是照醫院的說法講而已。',do:'trust:ama-1 flag:eyes.ama.cold',go:'eyes.ama.cold'}
     ]},
    {id:'eyes.ama.cold',npc:'ama',say:'那你去問醫院啊，來問我做什麼。我要去餵雞了。'},
    {id:'eyes.ama.family',npc:'ama',ask:'阿嬤，家裡以前真的都沒有人眼睛有問題嗎？',if:'quest:eyes=active',
     say:'沒有啦。我公公、我婆婆、我先生，眼睛都好好的，老了才看不清楚，那是老花。我娘家那邊也沒有。……你問這個，是說小宇的病是我們家傳的？',
     opts:[
      {t:'我還不知道。醫院問家族史，是想多一條線索而已。',do:'clue:eyes.nohistory'},
      {t:'有可能喔，所以醫院才要問。',do:'clue:eyes.nohistory trust:ama-1',go:'eyes.ama.sigh'}
     ]},
    {id:'eyes.ama.sigh',npc:'ama',say:'……我嫁過來五十年，從來沒想過這種事。'},
    {id:'eyes.ama.album',npc:'ama',ask:'阿嬤，可以看看志明小時候的相簿嗎？',if:'quest:eyes=active flag:eyes.albumhint|clue:eyes.huidad trust:ama>=0',
     say:'相簿喔……在廳裡桌上，紅色那本。你要看就看，小心不要弄破，那些都是老照片了。',do:'flag:eyes.albumok'},
    {id:'eyes.ama.albumno',npc:'ama',ask:'阿嬤，可以看看志明小時候的相簿嗎？',if:'quest:eyes=active flag:eyes.albumhint|clue:eyes.huidad trust:ama<0',
     say:'看我們家相簿做什麼？不用了啦。'},
    {id:'eyes.ama.consent',npc:'ama',ask:'阿嬤，我想去問醫院的宋小姐小宇的事，可以嗎？',if:'quest:eyes=active trust:ama>=1 !clue:eyes.consent',
     say:'宋小姐喔，那個綁頭髮的，人很客氣，就是講話很快。你去問，跟她說是我說可以的。問清楚回來講給我聽，講我聽得懂的。',do:'clue:eyes.consent'},

    // 志明: the father, who heard the doctors and misremembers them.
    {id:'eyes.zm.hits',npc:'zhiming',ask:'醫生說的「兩次打擊」，是什麼意思？',if:'quest:eyes=active',err:'eyes.err.bump',
     say:'我也聽得霧煞煞。醫生講很快，說什麼第一次、第二次……我一開始還以為是說小宇撞到頭，撞了兩次。後來想想應該不是吧，他又沒撞到。他那麼小，哪裡會撞兩次。',do:'clue:eyes.hits',
     opts:[
      {t:'應該是在講細胞裡發生的變化，不是撞到。我去問清楚。',do:'trust:zhiming+1'},
      {t:'說不定真的跟撞到有關？',do:'trust:zhiming-1',go:'eyes.zm.worry'}
     ]},
    {id:'eyes.zm.worry',npc:'zhiming',say:'……你也這樣覺得？那是不是我們沒把他顧好？他去年從溜滑梯上跌下來過一次……',
     opts:[{t:'我不確定，我不該亂猜。我去問懂的人。',do:'trust:zhiming+1'},{t:'我也不知道。',do:''}]},
    {id:'eyes.zm.consent',npc:'zhiming',ask:'我可以去問宋小姐小宇的情況嗎？',if:'quest:eyes=active !clue:eyes.consent',
     say:'可以啊，我是他爸爸，我說可以就可以。不過她講的我可能聽不懂，你問完再講一次給我聽。',do:'clue:eyes.consent trust:zhiming+1'},
    {id:'eyes.zm.esd',npc:'zhiming',ask:'醫院給的說明單上寫了什麼？',if:'quest:eyes=active',err:'eyes.err.esd',
     say:'有一張說明，我拍下來了，你看。上面說以前的研究是看什麼「酯酶 D」的型別……酯酶 D 跟眼睛有什麼關係？我查了一下，那好像是別的基因。是不是驗錯了？我不敢問醫生，怕他覺得我在質疑他。',do:'clue:eyes.esd clue:eyes.blood',
     opts:[{t:'我去找懂的人問問看，再跟你說。',do:'trust:zhiming+1'},{t:'醫院應該不會驗錯吧。',do:''}]},
    {id:'eyes.zm.album',npc:'zhiming',ask:'阿輝說你小時候的照片，眼睛好像也白白的？',if:'quest:eyes=active clue:eyes.huidad',
     say:'他這樣講？我不記得了。我小時候拍的照片都在我媽那裡，那本紅色的相簿。你要看就看，跟我媽說一聲就好。……應該不會吧？',do:'flag:eyes.albumok'},
    {id:'eyes.zm.bus',npc:'zhiming',ask:'你今天要進城嗎？',if:'quest:eyes=active hour<15',
     say:'下午三點的公車。我去換我老婆回來睡一下，她已經三天沒好好睡了。小宇很勇敢，比我勇敢。'},

    // 阿輝: the photographer who noticed first.
    {id:'eyes.hui.photo',npc:'hui',ask:'小宇那張照片，你還記得是怎麼發現的嗎？',if:'quest:eyes=rumor,active',err:'eyes.err.album',
     say:'記得啊。閃光燈打下去，一般人的眼睛會紅紅的，那個叫紅眼。小宇的一隻眼睛是白的，像貓的眼睛那樣反光。我拍了三十年照片，沒看過幾次。……說到這個，他爸小時候我也幫他拍過，那時候好像也有一張白白的。還是我記錯了？太久了。',
     do:'clue:eyes.photo clue:eyes.huidad',
     opts:[
      {t:'那張照片還在嗎？',go:'eyes.hui.where'},
      {t:'白白的就是生病了嗎？',go:'eyes.hui.notdoctor'}
     ]},
    {id:'eyes.hui.where',npc:'hui',say:'底片早就沒了。阿嬤那邊應該有洗出來的，她什麼都留著，在她那本紅色相簿裡吧。',do:'flag:eyes.albumhint'},
    {id:'eyes.hui.notdoctor',npc:'hui',say:'我又不是醫生。我只知道它跟紅眼不一樣，看了心裡毛毛的，就跟阿嬤說要帶去給醫生看。其他的我不敢亂講。',do:'flag:eyes.albumhint'},

    // 宋怡婷: the genetic counselor. She speaks only with the family's permission.
    {id:'eyes.song.closed',npc:'song',ask:'宋小姐，我在幫蔡家了解小宇的事。',if:'quest:eyes=active !clue:eyes.consent',once:false,
     say:'你好。不好意思，病人的事我不能跟家屬以外的人講，就算是村長來問也一樣。如果家屬同意，我很樂意說明。'},
    {id:'eyes.song.open',npc:'song',ask:'宋小姐，蔡家同意我來問小宇的事。',if:'quest:eyes=active clue:eyes.consent',
     say:'志明先生有打電話跟我說。你想知道什麼？我盡量講白話一點，我講太快你就打斷我。我同事都說我講話像在趕公車。',do:'trust:song+1',
     opts:[
      {t:'謝謝你願意花時間。我慢慢問。',do:'trust:song+1 flag:eyes.songopen'},
      {t:'你可以直接把資料給我看嗎？這樣比較快。',do:'trust:song-1 flag:eyes.songopen',go:'eyes.song.no'}
     ]},
    {id:'eyes.song.no',npc:'song',say:'……資料裡有家屬的東西，不能給你看。你問，我回答，這樣比較好。'},
    {id:'eyes.song.family',npc:'song',ask:'家人可能傳給孩子的，到底是什麼？',if:'flag:eyes.songopen !flag:eyes.songwary',
     say:'我們跟家屬說的是，孩子可能遺傳到的是「比較容易發病的體質」，不是病本身。就算帶著第一個變化，每一顆腫瘤還是有它自己長出來的過程。',do:'clue:eyes/rb_family'},
    {id:'eyes.song.scope',npc:'song',ask:'阿嬤說家裡從來沒人得過，這樣能排除遺傳嗎？',if:'flag:eyes.songopen clue:eyes/rb_family !flag:eyes.songwary',
     say:'不行喔。家族史只記得到「已經知道的病人」。要知道小宇自己身上原本帶的是什麼，要看他自己不是腫瘤的檢體，比如說血。這是我們要抽血的原因之一。阿嬤聽到「遺傳」就覺得是在怪她，其實不是。',do:'clue:eyes/rb_scope'},
    {id:'eyes.song.old',npc:'song',ask:'醫生講的「兩次打擊」，是從哪裡來的？',if:'flag:eyes.songopen !flag:eyes.songwary',
     say:'喔，那是 1971 年一位學者用統計推出來的想法。我放了一份影本在活動中心閱覽室的書櫃裡，給想看的家屬看。櫃子村長鎖著，要跟他拿鑰匙。不過是英文的，到現在好像也沒人看過。',do:'clue:eyes.knudson'},
    {id:'eyes.song.folder',npc:'song',ask:'你上次說的那篇配對抽血的研究，可以講給我聽嗎？',if:'flag:eyes.songopen trust:song>=2|tool:card.song !flag:eyes.songwary',err:'eyes.err.count',
     say:'你特地約時間來，我就好好講。那是 1983 年的研究，我拿來跟家屬解釋為什麼要配對。他們挑了六個……六個還是七個病人？我記得是六個。這些人一般的細胞都分得出兩種型別，其中四個——好像是四個——腫瘤只剩下一種。',do:'clue:eyes/rb_pair clue:eyes/rb_esd',
     opts:[
      {t:'那另外兩個保留兩種的呢？',go:'eyes.song.retain'},
      {t:'所以只要驗到兩種，就表示沒事了？',do:'trust:song-1',go:'eyes.song.retain2'}
     ]},
    {id:'eyes.song.retain',npc:'song',say:'好問題。保留兩種，不代表沒有第二次打擊。旁邊的路標還在，不代表那個基因本身沒事。所以後來才要直接去看那個基因。',do:'clue:eyes/rb_retain trust:song+1'},
    {id:'eyes.song.retain2',npc:'song',say:'不是喔，剛好相反。路標還在，不代表那個基因本身沒事。很多家屬也這樣想，所以我才帶著這份資料。',do:'clue:eyes/rb_retain'},
    {id:'eyes.song.next',npc:'song',ask:'抽了小宇的血以後，你們會怎麼比？',if:'flag:eyes.songopen clue:eyes/rb_pair !flag:eyes.songwary',
     say:'先在他的血裡找出原本分得清兩種型別的位置，再拿腫瘤一段一段去對。型別、份數，還有那個基因本身的序列，都要一起看，才知道改變延伸到哪裡。只看其中一樣都不夠。',do:'clue:eyes/rb_next'},
    {id:'eyes.song.level',npc:'song',ask:'家族裡傳一份，細胞裡又要兩次，這要怎麼跟阿嬤講？',if:'flag:eyes.songopen clue:eyes/rb_family clue:eyes/rb_retain|clue:eyes/rb_mech !flag:eyes.songwary',
     say:'我會分兩層講。對家人來說，傳下一份有問題的，風險就可能變高，這是第一層。第二層是眼睛裡那一顆細胞：另一份後來怎麼了。這是兩個不同的問題，不要混在一起講，阿嬤會更亂。',do:'clue:eyes/rb_level'},
    // Reading her folder without asking has a cost, whether or not she was in the room.
    {id:'eyes.song.noticed',npc:'song',force:true,if:'flag:eyes.peeked !flag:eyes.owned',
     say:'……我問你一件事。我放在活動中心的資料夾，頁數的順序亂了。是你翻的嗎？',
     opts:[
      {t:'是我。對不起，我不該沒問就看。',do:'trust:song-1 flag:eyes.owned',go:'eyes.song.forgive'},
      {t:'不是我，可能是別人碰到的。',do:'flag:eyes.owned flag:eyes.songwary flag:eyes.lied',go:'eyes.song.wary'}
     ]},
    {id:'eyes.song.forgive',npc:'song',say:'……謝謝你跟我說實話。裡面有家屬的東西，下次真的不可以。你想問什麼，直接問我。'},
    {id:'eyes.song.wary',npc:'song',say:'好吧。那我以後資料會收好。不好意思，我還有事要忙。'},

    // 怡君: the PhD student who explains in plain words.
    {id:'eyes.yj.hits',npc:'yijun',ask:'你知道「兩次打擊」是什麼嗎？',if:'quest:eyes=active',
     say:'知道啊，課本必考。最早是有人在 1971 年，只用病人幾歲發病、一隻還是兩隻眼睛這些資料，用統計推出來的。他沒有去讀每一顆腫瘤的基因喔，那時候根本還做不到。他用了幾個病人……四十幾個？八十幾個？我記不得了，你去看原文比較準。',
     do:'clue:eyes.knudson clue:eyes/rb_ind'},
    {id:'eyes.yj.foci',npc:'yijun',ask:'兩隻眼睛都有，是不是一隻傳給另一隻？',if:'quest:eyes=active',
     say:'不是傳過去的啦。你想像他很多視網膜細胞一開始就都帶著第一個打擊，那只要不同的細胞各自又出一次事，就會在不同地方長出來，兩隻眼睛都有可能。像很多根火柴都已經擦過一次，再擦一次就著了。這比喻不太好，你懂我意思就好。',do:'clue:eyes/rb_foci'},
    {id:'eyes.yj.alt',npc:'yijun',ask:'那怎麼知道它們是各自長出來的？',if:'clue:eyes/rb_foci',
     say:'光看位置只是線索。要知道是各自長的，還是同一個祖先細胞跑出去的，得比對每一個病灶後來各自多出來的變化。幾歲發病、哪一隻眼睛，這些都沒辦法告訴你誰是誰的祖先。',do:'clue:eyes/rb_alt'},
    {id:'eyes.yj.esd',npc:'yijun',ask:'醫院的資料寫「酯酶 D」，是不是驗錯基因了？',if:'clue:eyes.esd',
     say:'沒有驗錯啦，那是以前的做法。酯酶 D 是另一個基因做出來的東西，它剛好住在那個基因的隔壁，所以以前拿它當路標。路標變了，不代表已經讀到那個基因本身。志明哥是不是很緊張？你跟他說不用怕。',do:'clue:eyes/rb_marker'},
    {id:'eyes.yj.pair',npc:'yijun',ask:'為什麼一定要拿小宇一般的細胞來比？',if:'clue:eyes/rb_marker',
     say:'因為要先知道他本來有幾種分得出來的型別啊。如果他一般的細胞本來就只有一種，那腫瘤只剩一種，等於什麼都沒說。像你要說誰家的狗不見了，總要先知道他家本來有沒有養狗吧。',do:'clue:eyes/rb_pair'},
    {id:'eyes.yj.retain',npc:'yijun',ask:'如果腫瘤兩種型別都還在，就表示沒事嗎？',if:'clue:eyes/rb_marker clue:eyes/rb_pair',
     say:'不一定喔。路標只是在旁邊，如果壞掉的地方剛好只在那個基因本身，路標還是好好的。這時候就要直接去讀那個基因，光看路標下不了結論。',do:'clue:eyes/rb_retain'},
    {id:'eyes.yj.mech',npc:'yijun',ask:'如果腫瘤只驗得到一種型別，是不是少了一段？',if:'clue:eyes/rb_marker',
     say:'有可能，但不一定。染色體分裂的時候可能分錯，也可能兩條交換了一段。交換的那種，DNA 的份數看起來可能一樣多，可是兩份變得一模一樣。所以只數份數，可能會漏掉。',do:'clue:eyes/rb_mech'},
    {id:'eyes.yj.next',npc:'yijun',ask:'如果是你，你會怎麼比對小宇的檢體？',if:'clue:eyes/rb_mech clue:eyes/rb_pair',
     say:'我會先找出他一般組織裡分得出兩種型別的位置，再拿腫瘤一段一段對，型別、份數、序列一起看。只看一樣都不夠。',do:'clue:eyes/rb_next'},
    {id:'eyes.yj.level',npc:'yijun',ask:'阿嬤說家裡沒人得過。家族的遺傳跟眼睛裡的腫瘤，是同一件事嗎？',if:'clue:eyes.nohistory|clue:eyes/rb_family|clue:eyes/rb_scope clue:eyes/rb_mech',
     say:'不是同一層喔。家裡傳下一份有問題的，風險就可能變高，這是家族那一層。眼睛裡那一顆細胞，是另一份後來也壞了，這是細胞那一層。兩件事要分開講。',do:'clue:eyes/rb_level'},

    // 王醫師, on his clinic mornings.
    {id:'eyes.doc.closed',npc:'doctor',ask:'醫師，可以請教蔡家小宇的事嗎？',if:'quest:eyes=active !clue:eyes.consent',once:false,
     say:'病人的事我不能跟你講，這是規定。家屬同意的話再來。'},
    {id:'eyes.doc.both',npc:'doctor',ask:'醫師，小宇兩隻眼睛都有腫瘤，這代表什麼？',if:'quest:eyes=active clue:eyes.consent',
     say:'他不是我的病人，我只能講一般的情況。如果很多視網膜細胞本來就帶著第一個變化，不同的細胞各自再出事，就可能兩隻眼睛都長。細節你去問宋小姐，她比我清楚。',do:'clue:eyes/rb_foci'},
    {id:'eyes.doc.level',npc:'doctor',ask:'家族的遺傳，跟眼睛裡的腫瘤，是同一件事嗎？',if:'clue:eyes.consent clue:eyes/rb_family|clue:eyes.nohistory clue:eyes/rb_mech|clue:eyes/rb_retain',
     say:'不是。家族傳下一份，是風險變高；腫瘤裡另一份也壞掉，是細胞的事。你跟家屬講的時候，這兩層要分開。',do:'clue:eyes/rb_level'},

    // The nurse will not guess.
    {id:'eyes.nurse.family',npc:'nurse',ask:'阿嬤說家裡沒人得過，所以不是遺傳的，對嗎？',if:'clue:eyes.nohistory',
     say:'這個我不敢說喔，你要問宋小姐。我只知道醫院會問家族史，也會要抽孩子的血，兩個都要。'},

    // The conversation that closes the case.
    {id:'eyes.final',npc:'ama',ask:'阿嬤，醫院的事，我大概問清楚了。',if:'quest:eyes=active facts:eyes>=3 !flag:eyes.ama.cold|trust:ama>=0',
     say:'志明也在，你一起說給我們聽。到底是怎麼一回事？醫院那個血，到底要不要讓他們抽？你講白話就好，不要講那些英文。',
     opts:[
      {t:'小宇這麼小就發病，兩隻眼睛都有，醫生光看這些，就知道是哪兩個地方壞掉了。血可以不用再抽。',verdict:'wrong',dec:0},
      {t:'發病早、兩隻眼睛都有，是很重要的線索，但只是線索。家裡可能傳下來的是比較容易發病的體質；眼睛裡那一顆，是細胞裡另一份後來也壞了。要知道是哪一種、壞在哪裡，得拿小宇的血跟腫瘤直接比對那個基因。抽血就是為了這個。',verdict:'right',dec:1},
      {t:'醫院只要數那個基因還有沒有兩份。驗出來兩份都在，就代表沒有第二次打擊，可以放心了。',verdict:'wrong',dec:2}
     ]},
    {id:'eyes.final.cold',npc:'zhiming',ask:'志明，醫院的事我大概問清楚了。',if:'quest:eyes=active facts:eyes>=3 flag:eyes.ama.cold trust:ama<0',
     say:'我媽說她不想聽，叫我聽就好。你說吧，那個血到底要不要讓他們抽？',
     opts:[
      {t:'小宇這麼小就發病，兩隻眼睛都有，醫生光看這些，就知道是哪兩個地方壞掉了。血可以不用再抽。',verdict:'wrong',dec:0},
      {t:'發病早、兩隻眼睛都有，是很重要的線索，但只是線索。家裡可能傳下來的是比較容易發病的體質；眼睛裡那一顆，是細胞裡另一份後來也壞了。要知道是哪一種、壞在哪裡，得拿小宇的血跟腫瘤直接比對那個基因。抽血就是為了這個。',verdict:'right',dec:1},
      {t:'醫院只要數那個基因還有沒有兩份。驗出來兩份都在，就代表沒有第二次打擊，可以放心了。',verdict:'wrong',dec:2}
     ]},

    // Afterwards the village remembers what you said.
    {id:'eyes.after.clear',npc:'ama',ask:'阿嬤，小宇最近好嗎？',if:'flag:eyes.clear',after:true,
     say:'醫院抽完血了，小宇一直哭，我也跟著哭。志明說結果要等幾個禮拜。等就等，至少我們知道在等什麼。'},
    {id:'eyes.after.shaky',npc:'ama',ask:'阿嬤，小宇最近好嗎？',if:'flag:eyes.shaky',after:true,
     say:'志明還是讓醫院抽了。他說你講的他半信半疑，後來又去問了宋小姐一次，才比較放心。'},
    {id:'eyes.after.wrong',npc:'ama',ask:'阿嬤，小宇最近好嗎？',if:'flag:eyes.wrong',after:true,
     say:'……宋小姐又來了一次，跟志明講了很久。志明出來的時候臉很臭。他說，你之前講的跟醫院講的不一樣。'}
  ],
  items:[
    {id:'eyes.album',name:'紅色相簿',model:'album',at:'cai.table',y:.82,if:'quest:eyes=active flag:eyes.albumok',
     say:'一本很重的紅色相簿，塑膠護膜已經發黃。廳裡的燈壞了一支，只有門口透進來的光。你翻到一張志明三、四歲時的照片，站在廟口，閃光燈打得很亮。可是護膜反光，看不清楚他的眼睛。',
     opts:[
      {t:'用手電筒斜斜照著看',if:'tool:flashlight',do:'clue:eyes.album',mins:5,go:'eyes.album.lit'},
      {t:'湊近窗邊再看一次',if:'!tool:flashlight',mins:3,go:'eyes.album.dim'},
      {t:'先放回去',do:''}
     ]},
    {id:'eyes.album.lit',name:'紅色相簿',model:'album',noplace:true,
     say:'光斜斜打過去，反光就退開了。志明的兩隻眼睛都是紅紅的反光，跟一般閃光燈照片一樣。你又往後翻了幾張，也沒看到白色的。'},
    {id:'eyes.album.dim',name:'紅色相簿',model:'album',noplace:true,
     say:'窗邊的光是好一點，可是護膜還是一片白亮，你分不出那是照片本身的反光，還是眼睛的。要是有支手電筒就好了。'},
    {id:'eyes.paper71',name:'泛黃的論文影本',model:'journal',at:'hall.shelf',y:1.24,if:'quest:eyes=active clue:eyes.knudson tool:key.hall',
     say:'一份影印的英文論文，紙已經泛黃，有人用螢光筆畫了幾行。標題是〈突變與癌症：視網膜母細胞瘤的統計研究〉，1971 年。',
     opts:[
      {t:'讀它用了哪些病例',do:'clue:eyes/rb_series',mins:10,go:'eyes.paper71.b'},
      {t:'先放回去',do:''}
     ]},
    {id:'eyes.paper71.b',name:'泛黃的論文影本',model:'journal',noplace:true,
     say:'你一行一行往下讀。作者把幾十個病例攤開來看：誰幾歲發病、一隻眼睛還是兩隻。',
     opts:[
      {t:'讀發病年齡和病灶數那一段',do:'clue:eyes/rb_wait',mins:10,go:'eyes.paper71.c'},
      {t:'先放回去',do:''}
     ]},
    {id:'eyes.paper71.c',name:'泛黃的論文影本',model:'journal',noplace:true,
     say:'最後一段被螢光筆畫得最滿。',
     opts:[{t:'讀作者怎麼解讀這些病例',do:'clue:eyes/rb_ind',mins:10},{t:'先放回去',do:''}]},
    {id:'eyes.laptop',name:'怡君的筆電',model:'laptop',at:'yijun.laptop',y:.78,if:'quest:eyes=active tool:login.yijun',
     say:'怡君的筆電貼滿了貼紙，鍵盤上有一點餅乾屑。你用她給的帳號登入學校的期刊資料庫。',
     opts:[
      {t:'搜尋「酯酶 D」和視網膜母細胞瘤',do:'clue:eyes/rb_marker clue:eyes/rb_pair',mins:15,go:'eyes.laptop.esd'},
      {t:'搜尋「隱性等位基因」和染色體機制',if:'clue:eyes/rb_marker',do:'clue:eyes/rb_mech',mins:15},
      {t:'先關掉',do:''}
     ]},
    {id:'eyes.laptop.esd',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'第一篇是 1983 年的短篇報告。作者先找出一般細胞裡分得出兩種酵素型別的病人，再去看他們的腫瘤。',
     opts:[
      {t:'讀結果那一段',do:'clue:eyes/rb_esd',mins:10,go:'eyes.laptop.esd2'},
      {t:'先關掉',do:''}
     ]},
    {id:'eyes.laptop.esd2',name:'怡君的筆電',model:'laptop',noplace:true,
     say:'結果的表格很短。你看了兩遍，想起有人說過「兩種都在就沒事」。',
     opts:[{t:'讀作者的討論',do:'clue:eyes/rb_retain',mins:10},{t:'先關掉',do:''}]},
    {id:'eyes.folder',name:'藍色資料夾',model:'folder',at:'hall.table',y:.74,if:'quest:eyes=active !flag:eyes.peeked !flag:eyes.caught',
     say:'一個藍色資料夾，封面貼著醫院的標籤，寫著「家族訪視」。宋小姐把它留在桌上。',
     opts:[
      {t:'翻開來看',if:'here:song',do:'trust:song-3 flag:eyes.caught flag:eyes.songwary hide:eyes.folder',go:'eyes.folder.caught'},
      {t:'翻開來看',if:'!here:song',do:'clue:eyes/rb_pair clue:eyes/rb_esd clue:eyes/rb_retain clue:eyes.tree flag:eyes.peeked hide:eyes.folder',mins:8,go:'eyes.folder.read'},
      {t:'不要碰，等宋小姐自己說',do:''}
     ]},
    {id:'eyes.folder.caught',name:'藍色資料夾',noplace:true,
     say:'「欸——」宋小姐快步走過來，把資料夾闔上。「那是我的訪視資料，裡面有家屬的東西，你不能看。」她把資料夾收進包包裡，沒有再看你。'},
    {id:'eyes.folder.read',name:'藍色資料夾',noplace:true,
     say:'前幾頁是蔡家的家系圖，你很快翻過去。後面夾著一篇 1983 年研究的摘要，有一張表：六位病人，一般細胞與腫瘤的酵素型別對照。你把資料夾放回原位，頁數好像沒有完全對齊。'}
  ],
  // The professor: what the professor wants to hear from the family, the designs she can look into, and the
  // mechanism the two of them have to be able to state.
  lab:{
    open:{say:'蔡家？那個三合院……小孫子？幾歲？……這麼小。你從頭講給我聽，講你聽到的，不要講你猜的。誰說了什麼，一句一句來。我先把它釘上去。'},
    pieces:[
      {id:'both',ask:'小宇兩隻眼睛都長了腫瘤。',if:'clue:eyes.both',
       say:'兩隻眼睛，而且這麼小就發病。這是一條很重要的線索，但只是線索。你記著：線索會指方向，不會告訴你答案。家裡的人怎麼說？醫院為什麼要抽血？'},
      {id:'blood',ask:'醫院要再抽小宇的血，阿嬤不太願意。',if:'clue:eyes.blood',
       say:'抽血不是要驗他有沒有病，他已經有病了。是要看他「本來」帶著什麼。這一點阿嬤現在聽不進去，先不要硬講。'},
      {id:'nohist',ask:'阿嬤說，家裡從來沒有人得過這種病。',if:'clue:eyes.nohistory',
       say:'家族史只記得到已經知道的病人。要知道這個孩子原本帶的是什麼，要看他自己不是腫瘤的檢體。所以抽血才重要。',do:'clue:eyes/rb_scope'},
      {id:'esd',ask:'醫院的說明單寫著「酯酶 D」，志明以為驗錯了基因。',if:'clue:eyes.esd',
       say:'酯酶 D！好多年沒聽到這個名字了。那是以前找基因的人用的路標。沒有驗錯，是另一個時代的做法。我們先把它弄清楚，再去跟志明講。'}
    ],
    runs:3,wait:180,
    design:['你覺得要看什麼？說說看。我可以寫信問以前的同事，也可以去翻舊的論文。不過人情有限，我只好意思麻煩人家幾次，你挑。','好，下一步。哪一個問題，最值得我們去找答案？'],
    designs:[
      {id:'age',t:'收集很多病童的發病年齡、一隻還是兩隻眼睛，用統計去推。',
       say:'這個有人做過，而且很有名。我把那篇找出來，下午給你。',
       result:'找到了，1971 年那篇。作者把 48 個病例，加上以前文獻裡的，攤開來看：誰幾歲發病、幾個病灶。帶著易感體質的那一群發病比較早，也比較會長好幾個。他用這個推出「兩個事件」。可是你注意：資料的單位是病例，不是讀過序列的突變。兩次打擊是模型對發病型態的解釋，沒有告訴我們每一個事件是什麼。',
       do:'clue:eyes/rb_series clue:eyes/rb_wait clue:eyes/rb_ind'},
      {id:'pair',t:'找一般細胞分得出兩種標記型別的病童，拿腫瘤去對，看少了哪一種。',if:'clue:eyes.esd|clue:eyes/rb_marker',err:'eyes.err.prof',
       say:'這就是酯酶 D 的用法！有人做過。我記得他們看了十幾個病人吧，大部分都只剩一種。……我記性不好，我去把原文找來，數字以原文為準。',
       result:'原文找到了，1983 年。我記錯了：他們選的是六位病人，這六位一般的細胞都分得出兩種 ESD 型別。其中四位的腫瘤只測到一種。他們讀的是酵素的型別，沒有讀到 RB1 的序列。另外，一定要先知道這個人本來分得出幾種，不然腫瘤只剩一種，什麼都說明不了。',
       do:'clue:eyes/rb_pair clue:eyes/rb_esd'},
      {id:'retain',t:'看那幾位腫瘤還保留兩種型別的病童，直接去讀那個基因本身。',if:'flag:eyes.res.pair|clue:eyes/rb_esd',
       say:'好問題。那兩位才是有意思的。我問問看當年的人怎麼解讀。',
       result:'回信來了。保留兩種型別，不能拿來排除第二次打擊。如果改變只發生在 RB1 本身，旁邊的路標還是好好的。這時候要直接查 RB1；路標的結果，本身不能告訴你病因是什麼。',
       do:'clue:eyes/rb_retain'},
      {id:'count',t:'只要數腫瘤裡那個基因還剩幾份就好，少一份就是第二次打擊。',
       say:'……我先不說好不好。我去問問看，做過的人怎麼說。',
       result:'我問了以前的同事，他笑我：「你學生又在數份數了？」腫瘤只剩一種型別，有可能是少了一份，也可能是染色體分錯，或者細胞分裂的時候兩條交換了一段。交換的那一種，局部的份數可能根本沒變。只數份數，會漏掉。這個設計不能用，可是這個教訓很值得。',
       do:'clue:eyes/rb_mech'},
      {id:'again',t:'請醫院把小宇上次做的檢查，再做一次確認。',
       say:'……好吧，我問問看。',
       result:'我問了。醫院說，同一個檢查再做一次，答案也會一樣。我們缺的不是同一個數字再看一遍，是我們還沒問對問題。這一次，算我們學費。'},
      {id:'plan',t:'替小宇設計一套比對：他的一般組織跟腫瘤，型別、份數、序列一起看。',if:'clue:eyes/rb_mech clue:eyes/rb_pair|flag:eyes.res.pair',
       say:'你這個想法我喜歡。我寫給醫院那邊的老同事，請他看看可不可行。',
       result:'他回信了，說方向是對的：先在一般組織裡找出分得清兩種型別的位置，再跟腫瘤一段一段比，型別、份數、RB1 的序列一起看，才知道改變延伸到哪裡。只看其中一樣都不夠。他還說，醫院要抽小宇的血，本來就是為了這個。',
       do:'clue:eyes/rb_next'}
    ],
    mechanism:{
      ask:'教授，我想我可以說說小宇眼睛裡發生了什麼。',
      if:'facts:eyes>=4',
      say:'好，你說。眼睛裡那一顆細胞，到底發生了什麼事？……想清楚再說。說錯了，阿嬤會照著你說的去做。',
      needs:'clue:eyes/rb_mech clue:eyes/rb_retain clue:eyes/rb_foci|clue:eyes/rb_family flag:eyes.res.pair|flag:eyes.res.retain|flag:eyes.res.plan',
      opts:[
        {t:'他的年紀這麼小、兩隻眼睛都有，這已經說明了是哪兩個變化，不用再看分子了。',
         no:'不對。年紀和眼睛數，是模型的證據，不是分子的證據。那只是說「像是少等了一次」，沒有說是哪一份、壞在哪裡。你這樣講出去，醫院就不用抽血了，那才糟糕。'},
        {t:'腫瘤細胞裡兩份 RB1 都失去了作用。第一份可能是家裡帶來的，每個細胞都有；第二份是那顆細胞後來自己壞的，方式不只一種，有的不會改變份數。所以要拿他的血和腫瘤直接比 RB1。',right:true},
        {t:'只要腫瘤裡 RB1 還有兩份，就表示第二份沒有壞，可以放心。',
         no:'不對。兩份還在，不代表兩份都好好的。細胞分裂的時候兩條交換一段，份數一樣多，可是兩份變得一模一樣。你要是這樣跟志明講，他會以為沒事了。'}
      ],
      ok:'……對。就是這樣。你把這段話，用阿嬤聽得懂的方式再講一次。我們不是在找誰的錯，是在找那一顆細胞裡發生了什麼。',
      thin:'方向是對的。可是你拿什麼說服我？我們連配對的資料都還沒看過，也還沒弄清楚份數為什麼會騙人。這樣講出去，有人問一句「你怎麼知道」，你就答不出來了。……算了，話已經說出口了。',
      card:'你和{prof}一起拼出來的：小宇眼睛裡的腫瘤細胞，兩份 RB1 都失去了作用。第一份可能是家裡帶來的；第二份是那顆細胞後來自己壞的，方式不只一種，有的不會改變 DNA 的份數。要確定，得拿他的血和腫瘤直接比對。'
    },
    after:{
      clear:'蔡家那根圖釘，我換成綠色的了。綠色的意思是：我們知道它是怎麼來的。這個村子，第一根綠色的。',
      shaky:'蔡家那根圖釘，我還是讓它紅著。你說的方向沒錯，可是我們手上的東西不夠。這種事，差一點就是差很多。',
      wrong:'蔡家那件事，我想了好幾個晚上。不是你一個人的錯，我也應該多問一句。'
    }
  },
  epilogue:{
    clear:'志明安靜了很久，才開口：「所以抽血不是在找誰的錯，是在找答案。」阿嬤擦了擦眼睛：「好啦，那就讓他們抽。小宇那麼勇敢，我們大人也要勇敢。」',
    shaky:'志明點點頭，又搖搖頭：「你講的好像有道理。可是你說的那些，是醫院說的，還是你猜的？」阿嬤嘆了口氣：「我再想想。」你講得出結論，卻拿不出幾個關鍵的根據。',
    wrong:{
      0:'阿嬤鬆了一口氣：「那就好，不要再讓孩子受苦了。」志明當天就打電話跟醫院說先不要抽血。幾天後，宋小姐在廟口遇到你，表情很複雜。',
      2:'志明像是放下心裡的石頭：「所以驗到兩份就沒事？」他把這句話轉述給醫院。宋小姐後來聽說了，搖搖頭：「份數沒變，不代表那個基因沒事。」'
    }
  }
});
