// The research internship at 汐尾研究所: twenty cases read from the course script
// (village-intern-data.js) and built into conversations on the dialogue engine. The script's rules:
// - time is counted in 10-minute slots, 24 to a day; only fetching data costs slots, each item once,
//   and walking, revisits and wrong guesses about one's own reading cost nothing more;
// - a case's data version (甲 or 乙) is fixed when the case is accepted, and replays draw the
//   version not yet played;
// - the player seals a prediction before any result is shown;
// - one case is open at a time, and it closes in one meeting at the institute.
// Nothing shown before that meeting names the case, its number or its paper.
(function(root){
'use strict';
const V=root.Village,D=V.internshipData;
const has=(l,x)=>l.includes(x),add=(l,x)=>{if(!l.includes(x))l.push(x)};
V.SLOTS=24;V.DAY0=8*60;
V.iintro=D.intro;
// Cases playable in this build.
V.icases=D.cases;
V.icase=id=>D.cases.find(c=>c.id===id);
// Clients under eighteen come with a carer, who gives consent at 02.
V.minor={M10:'何芳琪',T01:'鄭家銘',T10:'邱彥霖'};

// ---------- People ----------
// Staff of the institute, the hospital and the library, and the townspeople the script names.
const STAFF={沈知微:'shen',江宥庭:'jiang',何小滿:'xiaoman',葉承恩:'ye',許晴雯:'xu',鍾育豪:'yuhao',趙佩珊:'zhao',
  林若書:'ruoshu',郭其安:'qian',潘文心:'pan',高志遠:'driver',蘇敏月:'minyue',范子涵:'fan'};
const PROFS={羊教授:'prof:pyang',朱教授:'prof:pzhu'};
const extra={};
V.idOf=name=>PROFS[name]||STAFF[name]||V.people.find(p=>p.name===name)?.id||extra[name];
const person=(id,name,title,look,day,greet)=>{V.people.push({id,name,title,...look,day,greet,small:[]});extra[name]=id};
const opening=Object.fromEntries(D.intro.opening.map(l=>[l.who,l.say]));
person('shen','沈知微','研究所主持人',{form:'woman',years:52,cut:'bob',role:'science',palette:['#3f4a5a','#6b788a','#eceae4','#2f3640','#3a332c'],pace:1},
  [[0,'inst.board','idle']],['嗯，進來吧。','白板上的兩個位置還空著。']);
person('xiaoman','何小滿','實驗室技術員',{form:'woman',years:29,cut:'tied',role:'science',palette:['#5d7a6e','#86a196','#f0eee8','#3a4148','#4a3c30'],pace:1.1},
  [[0,'inst.bench','inspect']],['等我一下，這排盲碼還沒對完。','嗨。']);
person('yuhao','鍾育豪','醫檢師',{form:'man',years:38,cut:'parted',role:'clinic',pace:1.1},
  [[0,'hosp.lab','inspect']],['標籤先給我看。','你好。']);
person('ruoshu','林若書','醫學館員',{form:'woman',years:41,cut:'bob',palette:['#6a5a7a','#8f80a0','#ece8e0','#3b3f4a','#4a3e36'],pace:.95},
  [[0,'hall.shelf','read']],['要找什麼？先說你想比較什麼。','你好。']);
person('minyue','蘇敏月','市場自治會幹事',{form:'woman',years:47,cut:'bob',palette:['#9a5a3e','#c08060','#efe6d6','#3d4552','#4a3e35'],pace:1.15},
  [[0,'school.gate','idle']],['哈囉！上次活動你有來嗎？','你好啊。']);
person('driver','高志遠','公車司機兼站務員',{form:'man',years:50,cut:'crop',palette:['#2f5f8a','#5a85aa','#e6e2d6','#2f3640','#3a332c'],pace:1},
  [[0,'busstop.post','idle']],['下一班準時開。','要搭車嗎？']);
person('jiang','江宥庭','細胞免疫研究員',{form:'man',years:44,cut:'parted',role:'science',pace:1},
  [[0,'inst.desk','write']],['先說你想比較什麼。','嗯，坐。']);
person('ye','葉承恩','腫瘤科醫師',{form:'man',years:48,cut:'parted',role:'clinic',pace:1.1},
  [[0,'hosp.desk','write']],['長話短說，下一位病人在等。','你好。']);
person('xu','許晴雯','病理醫師',{form:'woman',years:45,cut:'bob',role:'clinic',pace:1},
  [[0,'hosp.path','inspect']],['描圖紙先拿去，位置要對齊。','你好。']);
person('zhao','趙佩珊','個案管理師',{form:'woman',years:39,cut:'tied',role:'clinic',pace:1},
  [[0,'hosp.counter','write']],['單據我排成時間線了，你看。','你好，要辦什麼？']);
person('qian','郭其安','實證醫學館員',{form:'man',years:50,cut:'crop',pace:.95},
  [[0,'hall.qian','read']],['這些人從哪一天算起？','你好。']);
// Each case's own people: the client where the case starts and the informant at the field visit.
// [name, title, form, years, post, what they do there]
const POSTS={
  M01:[['陳柏松','早餐店老闆','man',46,'noodle.t2','read'],['戴欣怡','印刷廠排版員','woman',33,'market.boxes','inspect']],
  M02:[['黃若萍','照相館修片師','woman',34,'photo.a','inspect'],['黃子謙','游泳教練','man',29,'jetty.a','idle']],
  M03:[['徐景佑','錄音師','man',41,'inn.a','read'],['游品蓁','飲料店調飲師','woman',27,'sundry.a','idle']],
  M04:[['吳建和','修傘師傅','man',68,'busstop.a','idle'],['吳琬婷','書店裝幀師','woman',38,'hall.a','read']],
  M05:[['施慧君','鎖店技師','woman',46,'plaza.a','idle'],['施映如','花攤攤主','woman',42,'market.a','inspect']],
  M06:[['林添福','溫室管理員','man',57,'farm.a','inspect'],['曾美惠','機電行老闆','woman',51,'pond.a','idle']],
  M07:[['鄧明德','鐘錶師','man',63,'pharmacy.a','idle'],['連秀美','郵務員','woman',58,'busstop.b','idle']],
  M08:[['方予安','陶藝老師','woman',44,'school.a','idle'],['馬奕辰','窯場學徒','man',22,'cai.a','idle']],
  M09:[['蘇嘉宏','霓虹招牌師傅','man',52,'station.a','idle'],['夏玉玲','五金行老闆娘','woman',54,'photo.b','idle']],
  M10:[['何語柔','高中生，校刊攝影','woman',16,'hall.b','read'],['何芳琪','文具店店主','woman',45,'school.b','idle']],
  T01:[['鄭宇翔','國中生，棒球隊記錄員','man',14,'field.a','idle'],['鄭家銘','球具店店員','man',44,'plaza.b','idle']],
  T02:[['江麗芬','客運售票員','woman',49,'busstop.c','idle'],['戴明仁','退休調度員','man',70,'station.b','idle']],
  T03:[['梁秀琴','雜糧行老闆','woman',60,'market.b','inspect'],['沈柏維','市場送貨員','man',24,'sundry.b','idle']],
  T04:[['柯志宏','路跑活動攝影師','man',40,'jetty.b','idle'],['孟欣儀','運動用品店店長','woman',35,'field.b','idle']],
  T05:[['蔡秋霞','漁港理貨員','woman',50,'quay.a','inspect'],['洪瑞麟','製冰廠技師','man',53,'netshed.a','inspect']],
  T06:[['羅美芳','戲院售票主管','woman',52,'hall.c','idle'],['陸以文','戲院放映師','man',39,'photo.c','idle']],
  T07:[['張文岳','地政測量員','man',46,'bridge.a','inspect'],['簡郁青','登山嚮導','woman',43,'busstop.d','idle']],
  T08:[['林婉真','裁縫店打版師','woman',37,'salon.a','idle'],['葉怡伶','布行採購','woman',34,'sundry.c','inspect']],
  T09:[['魏佳蓉','麵包坊師傅','woman',32,'noodle.a','idle'],['姚珮瑜','烘焙採購','woman',36,'hall.d','read']],
  T10:[['邱小禾','國小學生，模型社社員','woman',9,'plaza.c','idle'],['邱彥霖','遊樂設施維修員','man',41,'school.c','inspect']]};
for(const c of V.icases)(POSTS[c.id]||[]).forEach(([name,title,form,years,at,act],k)=>{
  if(!V.idOf(name))person(c.id.toLowerCase()+(k?'i':'c'),name,title,{form,years,pace:1},[[0,at,act]],[k?'你好。':'你來啦。']);
});
// ---------- Rules: slots, version, cards, prediction, closing ----------
V.played=V.played||{};
const baseApply=V.apply;
V.apply=function(s,expr,events=[]){
  const rest=[];
  for(const token of String(expr||'').trim().split(/\s+/).filter(Boolean)){
    const [kind,arg='']=token.split(/:(.*)/s),[key,val]=arg.split('=');
    const ic=s.ic;
    if(kind==='slot'){
      // Each item of a case is charged once.
      if(!ic||has(ic.paid,key))continue;
      ic.paid.push(key);const n=+val;ic.slots+=n;s.slot+=n;s.min=V.DAY0+10*Math.min(s.slot,V.SLOTS);
      events.push({type:'slot',n});
      if(s.slot>V.SLOTS)s.overflow=true;
    }
    else if(kind==='accept'){
      const c=V.icase(key),done=V.played[key]||[],ver=done.includes('A')&&!done.includes('B')?'B':done.includes('B')&&!done.includes('A')?'A':V.hash(s.seed+key+done.length)%2?'B':'A';
      s.ic={id:key,ver,day:s.day,slots:0,paid:[],cards:[],pred:null,firstPred:null,fixes:[],miss:0};
      add(s.flags,key+'.on');add(s.flags,'case.on');add(s.flags,key+'.v'+ver);
      V.quest(s,key).state='active';V.quest(s,key).day=s.day;
      events.push({type:'accept',id:key,client:c.client,ask:c.s01?.ask||''});
    }
    else if(kind==='cred'){
      add(s.flags,key+'.'+val);
      if(['c04','c06','c08'].every(k=>has(s.flags,key+'.'+k)))add(s.flags,key+'.ready');
    }
    else if(kind==='card'){
      if(ic&&!ic.cards.includes(val)){ic.cards.push(val);events.push({type:'card',id:key,card:val})}
    }
    else if(kind==='pred'){
      if(!ic)continue;const c=V.icase(key);ic.pred=c.s10.opts[+val];if(!ic.firstPred)ic.firstPred=ic.pred;
    }
    else if(kind==='fix'){
      // A reading the player said and then had to take back; the closing meeting lists them.
      if(ic&&!ic.fixes.includes(val))ic.fixes.push(val);
    }
    else if(kind==='miss'){if(ic)ic.miss++}
    else if(kind==='hit'){if(ic)ic.miss=0}
    else if(kind==='partner'){if(!V.partner(s)){add(s.flags,'partner.'+arg);add(s.flags,'partnered')}}
    else if(kind==='close'){
      const c=V.icase(key),ic2=s.ic;
      const kindOf=has(s.flags,key+'.hold')?'limited':ic2.fixes.length?'corrected':'plain';
      const rec={id:key,ver:ic2.ver,day:s.day,slots:ic2.slots,kind:kindOf,side:has(s.flags,key+'.side'),firstPred:ic2.firstPred,pred:ic2.pred,fixes:ic2.fixes.slice()};
      (s.done=s.done||[]).push(rec);
      (V.played[key]=V.played[key]||[]).includes(ic2.ver)||V.played[key].push(ic2.ver);
      add(s.flags,key+'.done');
      for(const f of s.flags.slice())if(f===key+'.on'||f==='case.on')s.flags.splice(s.flags.indexOf(f),1);
      V.quest(s,key).state='closed';V.quest(s,key).outcome=kindOf;
      s.ic=null;
      events.push({type:'iclose',id:key,rec});
    }
    else rest.push(token);
  }
  if(rest.length)baseApply(s,rest.join(' '),events);
  return events;
};
// Time passes only in slots.
V.advance=function(){};
V.ver=(s,id)=>s.ic?.id===id?s.ic.ver:has(s.flags,id+'.vB')?'B':'A';
V.kindName={plain:'一般結案',corrected:'修正後結案',limited:'有限結案'};

// Cards the player holds for the open case, as the notebook shows them.
V.cardText=(s,c,k)=>{
  const v=V.ver(s,c.id);
  return {field:['翻面物證',c.s04.card],hosp:['醫院原件',c.s06.original[v]],lib:['館藏摘記',c.s08.lend],side:['支線回件',c.s09.result],
    c14:['結果圖與讀值',c.s14[v]],c15:[v==='A'?'甲版複核':'乙版複核',c.s15[v]]}[k];
};
// The chart for 14: categories and values from the version's row.
V.chartOf=(s,c)=>{
  const v=V.ver(s,c.id),label=c.s14[v+'label'],values=c.s14[v+'values'];
  const m=label.match(/^(.+?)的\s*(.+)$/),cats=(m?m[1]:label).split('、');
  return {title:m?m[2]:label,cats,values};
};

// ---------- One case's conversations ----------
function gen(c){
  const X=c.id,F=t=>'flag:'+X+'.'+t,NF=t=>'!flag:'+X+'.'+t,nodes=[];
  const id=name=>{const r=V.idOf(name);if(!r)throw Error(X+': nobody named '+name);return r};
  const who={client:id(c.client),informant:id(c.informant),mentor:id(c.mentor),hosp:id(c.hospital),lib:id(c.librarian),
    side:id(c.s09.local.who),turn:id(c.s09b.who),prof:id(c.s16.who),ask:id(c.s09.ask)};
  const add=o=>nodes.push({case:X,...o});
  const said=(name,text)=>name+'：「'+text+'」';
  const stage=t=>'（'+t+'）';
  const shuffle=list=>list.map((o,k)=>[V.hash(X+o.t+k),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const partnerOf=w=>w.startsWith('prof:')?' partner:'+w.slice(5):'';
  const o1=c.s01.opts,by=c.s01.bystander;
  // 01: the first conversation, at the client's place. Leaving it for later keeps it waiting at the question.
  const scene=stage(c.s01.scene)+'\n'+(by?said(by.who,by.say)+'\n':'')+c.s01.ask;
  add({id:X+'.01',npc:who.client,force:true,if:NF('on')+' '+NF('done')+' !flag:case.on',say:s=>V.ok(s,F('wait'))?c.s01.ask:scene,
    opts:[{t:o1[0].say,go:X+'.01a'},{t:o1[1].say,go:X+'.01b'},{t:o1[2].say,go:X+'.01c',keep:true}]});
  add({id:X+'.01w',npc:who.client,force:true,if:NF('on')+' '+NF('done')+' flag:case.on',say:c.s01.ask,once:false,
    opts:[{t:o1[2].say,go:X+'.01c',keep:true}]});
  add({id:X+'.01a',npc:who.client,say:o1[0].reply,opts:[{t:c.s02.say,go:X+'.02'}]});
  add({id:X+'.01b',npc:who.client,prop:X,say:o1[1].reply+'\n'+stage('你記下了'+c.prop+'。')+'\n'+o1[0].reply,do:'flag:'+X+'.prop',opts:[{t:c.s02.say,go:X+'.02'}]});
  add({id:X+'.01c',npc:who.client,say:o1[2].reply,do:'flag:'+X+'.wait'});
  add({id:X+'.01n',npc:'nurse',ask:'可以先看'+c.client+'的資料嗎？',if:F('wait')+' '+NF('on')+' '+NF('done'),say:'我能解釋流程，不能給你看個人資料。'});
  // 02: the request and its limits.
  add({id:X+'.02',npc:who.client,say:s=>c.s02.reply+(V.ok(s,F('prop'))&&by?'\n'+said(by.who,c.s02.remind):'')+(V.minor[X]?'\n'+said(V.minor[X],c.s02.guardian):''),do:'accept:'+X+' slot:'+X+'.02=1'});
  // 03: the institute; three ways to set out.
  const mentorOpen=opening[c.mentor];
  add({id:X+'.03',npc:who.mentor,force:true,if:F('on')+' '+NF('r'),
    say:s=>(mentorOpen&&!V.ok(s,'flag:heard.'+who.mentor)?mentorOpen+'\n':'')+c.s03.say,do:'slot:'+X+'.03=1 flag:heard.'+who.mentor,
    opts:c.s03.routes.map((r,k)=>({t:r.say,do:'flag:'+X+'.r flag:'+X+'.r'+(k+1),go:X+'.03r'+(k+1)}))});
  c.s03.routes.forEach((r,k)=>add({id:X+'.03r'+(k+1),npc:who.mentor,say:r.reply}));
  add({id:X+'.03m',npc:'xiaoman',ask:'我回來了。',once:false,if:F('r')+' '+NF('ready')+' flag:'+X+'.c04|flag:'+X+'.c06|flag:'+X+'.c08',say:c.s03.missing});
  // 04 and 05: the field visit, and the misleading reading it invites.
  const reading=[{t:c.s04.card,go:X+'.04ok'},{t:c.s05.wrong,go:X+'.05',keep:true}];
  add({id:X+'.04',npc:who.informant,force:true,if:F('r')+' '+NF('s04'),do:'slot:'+X+'.04=2 flag:'+X+'.s04',
    say:(c.s04.local?said(c.s04.local.who,c.s04.local.say)+'\n':'')+c.s04.say,opts:[{t:c.s04.ask,go:X+'.04p'}]});
  add({id:X+'.04q',npc:who.informant,ask:c.s04.ask,once:false,field:X,if:F('s04')+' '+NF('c04'),say:stage('證詞與圖攤在桌上。請指出圖中對應的資料。'),opts:shuffle(reading)});
  add({id:X+'.04p',npc:who.informant,field:X,say:stage('證詞與圖攤在桌上。請指出圖中對應的資料。'),opts:shuffle(reading)});
  add({id:X+'.04ok',npc:who.informant,say:c.s04.after+'\n'+stage('收下翻面物證：'+c.s04.card),do:'cred:'+X+'=c04 card:'+X+'=field'});
  add({id:X+'.05',npc:who.informant,say:c.s05.reply,do:'slot:'+X+'.05=1 flag:'+X+'.w05 fix:'+X+'=w05',
    opts:[{t:c.s05.opts[0],go:X+'.04p'},{t:c.s05.opts[1],do:'flag:'+X+'.to09'}]});
  // 06 and 07: the clinic, then the original records at the city hospital.
  add({id:X+'.06',npc:'nurse',force:true,if:F('r')+' '+NF('h06'),say:c.s06.clinic,do:'slot:'+X+'.06=3 flag:'+X+'.h06',
    opts:[{t:c.s06.summary.say,do:'flag:'+X+'.sum',go:X+'.06s'},{t:c.s06.full.say,do:'flag:'+X+'.full',go:X+'.06f'}]});
  add({id:X+'.06s',npc:'nurse',say:c.s06.summary.reply});
  add({id:X+'.06f',npc:'nurse',say:stage('美玲在轉介單上寫下：市區醫院，'+c.hospital+'。站牌的公車會到。')});
  add({id:X+'.07',npc:who.hosp,ask:c.s07.say,if:F('h06')+' '+NF('c06')+' '+NF('s07')+' flag:'+X+'.sum|flag:'+X+'.m06',say:c.s07.reply,do:'slot:'+X+'.07=1 flag:'+X+'.s07'});
  const reads=v=>[{t:c.s06.read[v],if:'flag:'+X+'.v'+v,go:X+'.06ok'},...c.s06.misreads.map((m,k)=>({t:m[v],if:'flag:'+X+'.v'+v,go:X+'.06m'+k,keep:true}))];
  add({id:X+'.06r',npc:who.hosp,ask:c.s06.full.say,once:false,if:F('h06')+' '+NF('c06')+' flag:'+X+'.full|flag:'+X+'.s07',
    say:s=>c.s06.full.reply+'\n'+stage('原件：'+c.s06.original[V.ver(s,X)])+(s.ic?.miss>=2?'\n'+c.s07.hint:''),opts:shuffle([...reads('A'),...reads('B')])});
  add({id:X+'.06ok',npc:who.hosp,say:c.s06.good,do:'cred:'+X+'=c06 card:'+X+'=hosp hit:'+X});
  c.s06.misreads.forEach((m,k)=>add({id:X+'.06m'+k,npc:who.hosp,say:m.reply,do:'flag:'+X+'.m06 miss:'+X+' fix:'+X+'=m06'}));
  // 08: the library. Asking while the hospital looks up the records costs one slot less.
  const lend=c.s08.opts;
  const libOpts=[{t:lend[0].say,go:X+'.08a'},{t:lend[1].say,go:X+'.08b',keep:true},{t:lend[2].say,go:X+'.08c',keep:true}];
  add({id:X+'.08',npc:who.lib,force:true,if:F('r')+' '+NF('c08')+' '+NF('r2'),say:c.s08.say+'\n'+stage('交給你一張借閱單。'),do:'slot:'+X+'.08=2 flag:'+X+'.s08',opts:libOpts});
  add({id:X+'.08y',npc:who.lib,force:true,if:F('r')+' '+NF('c08')+' '+F('r2'),say:c.s08.say+'\n'+stage('交給你一張借閱單。'),do:'slot:'+X+'.08=1 flag:'+X+'.s08',opts:libOpts});
  add({id:X+'.08a',npc:who.lib,say:lend[0].reply+'\n'+stage('館藏摘記：'+c.s08.lend)+'\n'+c.s08.lendSay,do:'cred:'+X+'=c08 card:'+X+'=lib'});
  add({id:X+'.08b',npc:who.lib,say:lend[1].reply,do:'flag:'+X+'.to04'});
  add({id:X+'.08c',npc:who.lib,say:lend[2].reply,do:'slot:'+X+'.08c=1'});
  // 09: the optional side trip.
  const p9=c.s09.picks;
  add({id:X+'.09',npc:who.side,ask:c.s09.say,once:false,if:F('r')+' '+NF('side')+' '+NF('t9b'),
    say:stage(c.s09.scene)+'\n'+c.s09.local.say,do:'slot:'+X+'.09='+c.s09.cost+' flag:'+X+'.s09',
    opts:[{t:p9[0].t,go:X+'.09a'},{t:p9[1].t,go:X+'.09b'},{t:p9[2].t,go:X+'.09c'}]});
  add({id:X+'.09a',npc:who.side,say:p9[0].reply+'\n'+stage('支線回件：'+c.s09.result),do:'flag:'+X+'.side card:'+X+'=side'});
  add({id:X+'.09b',npc:who.side,say:p9[1].reply,do:'flag:'+X+'.q09'});
  add({id:X+'.09c',npc:who.side,say:p9[2].reply});
  add({id:X+'.09q',npc:who.ask,ask:'我帶來一個新問題，想請你核對。',if:F('q09')+' '+NF('side')+' '+F('h06'),
    say:stage(c.s09.ask+'核對後，交回支線回件：'+c.s09.result),do:'flag:'+X+'.side card:'+X+'=side'});
  // 09b: the turn before the institute, once the three stops are done.
  const turnOpts=[{t:c.s04.card,go:X+'.9br'},{t:c.s05.wrong,go:X+'.9bw',keep:true},{t:c.s09.check,if:F('side'),go:X+'.9bs'}];
  add({id:X+'.9b',npc:who.turn,force:true,if:F('ready')+' '+NF('t9b')+' !flag:'+X+'.w9b|flag:'+X+'.f9b',say:c.s09b.say,do:partnerOf(who.turn).trim(),opts:shuffle(turnOpts.slice(0,2)).concat(turnOpts[2])});
  add({id:X+'.9br',npc:who.turn,say:c.s09b.right,do:'flag:'+X+'.t9b'});
  add({id:X+'.9bw',npc:who.turn,say:c.s09b.wrong,do:'slot:'+X+'.9b=1 flag:'+X+'.w9b unflag:'+X+'.f9b fix:'+X+'=9b'});
  add({id:X+'.9bs',npc:who.turn,say:c.s09b.side,do:'flag:'+X+'.t9b'});
  const back={field:[who.informant,c.s04.after],side:[who.side,c.s09.local.say],entry:[by?id(by.who):who.client,by?by.say:c.s01.ask]}[c.s09b.back];
  add({id:X+'.9bf',npc:back[0],ask:'我想再核對一次。',if:F('w9b')+' '+NF('f9b')+' '+NF('t9b'),say:back[1],do:'flag:'+X+'.f9b'});
  // 10: the sealed prediction.
  add({id:X+'.10',npc:'xiaoman',force:true,if:F('t9b')+' '+NF('pred'),say:c.s10.say,
    opts:c.s10.opts.map((t,k)=>({t,do:'pred:'+X+'='+k+' flag:'+X+'.pred',go:X+'.10r'+k}))});
  c.s10.replies.forEach((t,k)=>add({id:X+'.10r'+k,npc:'xiaoman',say:t}));
  // 11 to 14: the experiments; 12 shows this version's result.
  const [e11,e12,e13]=c.s11;
  add({id:X+'.11',npc:'xiaoman',ask:e11.say,if:F('pred')+' '+NF('e11')+' '+NF('e12'),say:e11.reply,do:'slot:'+X+'.11=1 flag:'+X+'.e11'});
  add({id:X+'.13',npc:'xiaoman',ask:e13.say,if:F('pred')+' '+NF('e13')+' '+NF('e12')+' '+NF('side'),say:e13.reply,do:'slot:'+X+'.13=1 flag:'+X+'.e13'});
  add({id:X+'.13s',npc:'xiaoman',ask:e13.say+c.s09.check,if:F('pred')+' '+NF('e13')+' '+NF('e12')+' '+F('side'),say:e13.reply,do:'flag:'+X+'.e13'});
  add({id:X+'.12',npc:'xiaoman',ask:e12.say,if:F('pred')+' '+NF('e12'),chart:X,
    say:s=>e12.reply+(V.ok(s,'flag:'+X+'.e11|flag:'+X+'.e13')?'\n'+e12.extra[0]:'')+'\n'+c.s14.say,
    do:'slot:'+X+'.12=3 flag:'+X+'.e12 card:'+X+'=c14',opts:[{t:c.s14.next[0],do:'flag:'+X+'.to15'},{t:c.s14.next[1],do:'flag:'+X+'.to16'}]});
  // 15: the independent record, free with 甲 and charged with 乙.
  add({id:X+'.15a',npc:who.hosp,ask:c.s15.say,if:F('e12')+' '+NF('r15')+' flag:'+X+'.vA',say:c.s15.A,do:'flag:'+X+'.r15 card:'+X+'=c15'});
  add({id:X+'.15b',npc:who.hosp,ask:c.s15.say,if:F('e12')+' '+NF('r15')+' flag:'+X+'.vB',say:c.s15.B,do:'slot:'+X+'.15='+c.s15.Bcost+' flag:'+X+'.r15 card:'+X+'=c15'});
  add({id:X+'.15x',npc:who.hosp,ask:c.s15.say,once:false,if:F('r15')+' '+NF('claim'),say:c.s15.repeat});
  // 16 and 17: the professor's questions, then the mentor's question about the next step.
  const claims=[
    {t:c.s16.A,if:'flag:'+X+'.vA',go:X+'.16A',keep:true},{t:c.s16.A,if:'flag:'+X+'.vB',go:X+'.16o',keep:true},
    {t:c.s16.B,if:'flag:'+X+'.vB',go:X+'.16B',keep:true},{t:c.s16.B,if:'flag:'+X+'.vA',go:X+'.16o',keep:true},
    {t:c.s16.overreach,go:X+'.16o',keep:true}];
  add({id:X+'.16',npc:who.prof,force:true,if:F('e12')+' '+NF('claim'),say:c.s16.say+'\n'+stage('發判斷單。'),do:partnerOf(who.prof).trim(),
    opts:shuffle(claims).concat([{t:c.s18.limited.say,if:F('r15'),go:X+'.16h'}])});
  add({id:X+'.16A',npc:who.prof,say:c.s16.Aask,opts:[{t:c.s15.A,do:'flag:'+X+'.r15 card:'+X+'=c15',go:X+'.16ok'}]});
  add({id:X+'.16B',npc:who.prof,say:s=>c.s16.Bask+(V.ok(s,F('r15'))?'':'\n'+stage('先到醫院調回獨立紀錄，再回來說。')),opts:[{t:c.s15.B,if:F('r15'),go:X+'.16ok'}]});
  add({id:X+'.16ok',npc:who.prof,say:stage('{prof}在判斷單上簽了名。下一步，回研究所找'+c.mentor+'。'),do:'flag:'+X+'.claim'});
  add({id:X+'.16o',npc:who.prof,say:c.s16.overReply,do:'slot:'+X+'.16='+c.s16.overCost+' flag:'+X+'.over fix:'+X+'=16'});
  add({id:X+'.16h',npc:who.prof,say:c.s16.hold,do:'flag:'+X+'.hold flag:'+X+'.claim'});
  add({id:X+'.17',npc:who.mentor,force:true,if:F('claim')+' '+NF('next')+' !flag:'+X+'.nw|flag:'+X+'.rev',say:stage(c.mentor+'看完判斷單，等你說下一步。'),
    opts:shuffle([{t:c.s16.nextWrong,go:X+'.17w',keep:true},{t:c.s16.nextRight,go:X+'.17r'}])});
  add({id:X+'.17w',npc:who.mentor,say:c.s16.nextWrongReply,do:'flag:'+X+'.nw unflag:'+X+'.rev fix:'+X+'=17'});
  add({id:X+'.17r',npc:who.mentor,say:c.s16.nextRightReply,do:'flag:'+X+'.next'});
  for(const w of [who.lib,who.hosp])add({id:X+'.17v'+w,npc:w,ask:'我想再看一次那份資料。',if:F('nw')+' '+NF('rev')+' '+NF('next'),say:V.iintro.revisit,
    opts:[{t:'看原件',do:'flag:'+X+'.rev'},{t:'看我做過的更正',do:'flag:'+X+'.rev'}]});
  // 18: back with the client; one scene, by version, or the limited closing.
  const ready18=F('next')+' '+NF('d18')+' !flag:'+X+'.w05|flag:'+X+'.retract';
  add({id:X+'.18x',npc:who.client,ask:c.s05.retract,if:F('next')+' '+F('w05')+' '+NF('retract'),say:c.s05.thanks,do:'flag:'+X+'.retract'});
  for(const v of ['A','B']){
    add({id:X+'.18'+v,npc:who.client,ask:c.s18[v].say,if:ready18+' flag:'+X+'.v'+v+' '+NF('hold')+' '+NF('side'),say:c.s18[v].reply+'\n'+stage(c.s18.action),do:'flag:'+X+'.d18'});
    add({id:X+'.18'+v+'s',npc:who.client,ask:c.s18[v].say,if:ready18+' flag:'+X+'.v'+v+' '+NF('hold')+' '+F('side'),say:c.s18[v].reply+'\n'+c.s18.side,opts:[{t:c.s09.check,go:X+'.18e'}]});
  }
  add({id:X+'.18l',npc:who.client,ask:c.s18.limited.say,if:ready18+' '+F('hold'),say:c.s18.limited.reply,opts:[{t:c.homework,go:X+'.18e'}]});
  add({id:X+'.18e',npc:who.client,say:stage(c.s18.action),do:'flag:'+X+'.d18'});
  // 19: the one closing meeting.
  add({id:X+'.19',npc:who.mentor,force:true,if:F('d18')+' '+NF('done'),say:c.s19.say,opts:[{t:c.s19.reply,do:'slot:'+X+'.19=2 close:'+X}]});
  return nodes;
}
V.internNodes=gen;
// A case's own lines come before the village's general ones, so a pending step is what a person says first.
V.nodes.unshift(...V.icases.flatMap(gen));

// ---------- The first morning ----------
const op=D.intro.opening;
V.nodes.push(
  {id:'intern.open',npc:'chief',force:true,if:'!flag:intern.opened',say:op[0].say,opts:[{t:op[1].say,go:'intern.open2'}]},
  {id:'intern.open2',npc:'chief',say:op[2].say,do:'flag:intern.opened'},
  {id:'intern.shen',npc:'shen',force:true,if:'!flag:heard.shen !flag:case.on',say:opening['沈知微'],do:'flag:heard.shen'}
);
})(typeof window!=='undefined'?window:globalThis);
