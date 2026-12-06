// The clinical archive and experiment cards below contain fictional teaching data.
window.startInternship = ({V,L,show,button,body,leave,engine,toast}) => {
  const entry=document.querySelector('#intern');
  if(!new URLSearchParams(location.search).has('intern')){
    entry.onclick=()=>location.assign('?intern');
    return null;
  }
  const studies=window.harborStudies, key='xiwei.intern.v1', idx={};
  let db={runs:{},history:[],selected:0,focus:true,events:{}};
  try {Object.assign(db,JSON.parse(localStorage.getItem(key))||{});}catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(db));}catch{toast('瀏覽器無法存檔，請下載紀錄');}};
  const active=()=>studies[db.selected], run=()=>db.runs[active().id];
  const order=items=>{const a=items.slice();for(let j=a.length-1;j>0;j--){const i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const page=(tag,title,copy='')=>show('<small>'+safe(tag)+'</small><h2>'+safe(title)+'</h2>'+copy,false,'internship');
  const para=s=>'<p>'+safe(s)+'</p>';
  const soft=(label,fn)=>button(label,fn,'choice soft');
  const names=['照相館','雜貨店','國小','漁港','市場','海角民宿','廟埕','站牌','海堤','麵店'];
  const loc=[[-54,7],[-38,7],[-22,-22],[-19,28],[-25,13],[42,7],[1,-9],[8,-41],[33,28],[0,7]];
  const add=(code,name,title,x,z,place,female,years=38)=>{
    const id='intern_'+code;
    L.spots[id]={id,x,z,heading:0};L.doors[id]=[x,z];
    V.placeNames[id]=place;
    const form=female?'woman':'man';
    idx[code]=V.people.length;
    V.people.push({id,name,title,intern:code,form,years,cut:female?'bob':'crop',pace:1.1,scale:years<14?.79:1,
      small:['我在等研究所的實習生。'],first:['你好。'],day:[[0,id,'idle']]});
  };
  const staff=[
    ['m','沈知微','分子生物學家',-24,-29,'汐尾研究所',1],
    ['t','江宥庭','細胞免疫研究員',-19,-29,'汐尾研究所',1],
    ['lab','何小滿','實驗室技術員',-21.5,-26,'汐尾研究所',1],
    ['dr','葉承恩','腫瘤科醫師',23,8,'汐尾醫院',0],
    ['path','許晴雯','病理醫師',28,8,'汐尾醫院',1],
    ['test','鍾育豪','醫檢師',20,8,'汐尾醫院',0],
    ['care','趙佩珊','個案管理師',31,8,'汐尾醫院',1],
    ['books','林若書','醫學館員',28,4,'汐尾圖書館',1],
    ['trial','郭其安','實證醫學館員',23,4,'汐尾圖書館',0],
    ['teacher','潘文心','自然科教師',-16,-23,'國小',1],
    ['driver','高志遠','公車司機',3,-40,'站牌',0],
    ['market','蘇敏月','市場自治會幹事',-30,13,'市場',1],
    ['print','范子涵','影印店店主',-49,7,'照相館',1]
  ];
  staff.forEach(x=>add(...x));
  const slots=Array(10).fill(0);
  studies.forEach((d,i)=>{
    d.mentor=i<10?'m':'t';d.libraryKey=[7,10,11,12,13,15,16,19].includes(i)?'trial':'books';
    d.hospital=['test','path','test','path','dr','path','test','dr','path','test','test','care','test','care','path','test','dr','path','test','care'][i];
    d.side=['teacher','print','lab','print','market','teacher','test','teacher','print','teacher','teacher','driver','market','teacher','path','print','driver','print','lab','teacher'][i];
    for(const role of ['a','b']){
      const n=role==='a'?[9,0,8,1,4,6,1,5,9,2,2,7,4,6,3,5,8,0,9,3][i]:[0,2,1,0,4,1,7,5,6,9,3,7,4,2,3,5,8,6,8,7][i];
      const [x,z]=loc[n],j=slots[n]++;
      const female=(role==='a'?[1,4,7,9,11,12,14,15,17,18,19]:[0,2,3,4,5,6,8,9,13,16,17,18]).includes(i);
      add(d.id+role,...d[role],x+(j-1.5)*1.65,z+(j%2)*.9,names[n],female,role==='a'?({9:17,10:13,19:9}[i]||45):39);
    }
  });
  const person=k=>V.people[idx[k]], place=k=>V.placeNames[person(k).id];
  const label=k=>place(k)+' · '+person(k).name;
  const go=k=>{db.focus=true;save();leave();toast('前往'+label(k));engine().go(idx[k]);};
  const log=(r,text,cost=0)=>{r.time+=cost;r.notes.push([r.time,text]);save();};
  const done=r=>r?.closed,all=r=>r?.w&&r.h&&r.l;
  function steps(d,r){
    if(!r)return [[d.id+'a','拜訪']];
    if(done(r))return [];
    if(!r.signed)return [[d.mentor,'實習報到']];
    if(!all(r))return [[d.id+'b','實地調查',r.w],[d.hospital,'調閱病歷',r.h],[d.libraryKey,'查文獻',r.l]].filter(a=>!a[2]);
    if(r.fix)return [[r.fix,'補查']];
    if(!r.result)return [['lab','虛擬實驗']];
    if(!r.verdict)return [[d.mentor,'檢視結論']];
    if(!r.returned)return [[d.id+'a','回訪']];
    return [[d.mentor,'結案會議']];
  }
  function leads(){
    if(!db.focus)return [];
    const d=active(),s=steps(d,run());
    return s.length?[{id:'intern',title:d.id+' · '+d.title,state:'active',steps:s.map(([k,t])=>({person:idx[k],text:t+'　'+label(k)}))}]:[];
  }
  function desk(group=0){
    const total=studies.filter(d=>done(db.runs[d.id])).length;
    page('汐尾研究所　／　實習生手記　'+total+' / 20','居民委託',
      '<p class="sub">先到街上聽當事人說明。選擇委託後可步行，也可讓角色自動帶路。每格 10 分鐘，研究進度另存。</p><div id="tracks"></div><div id="roster"></div>');
    const tab=document.querySelector('#tracks'), list=document.querySelector('#roster');
    ['分子機制','細胞與免疫治療','歷次紀錄'].forEach((t,i)=>{const b=button(t,()=>desk(i));b.className=i===group?'on':'';tab.append(b);});
    if(group===2){
      if(!db.history.length)list.innerHTML=para('完成結案後，可在這裡查閱論文並下載課後紀錄。');
      db.history.slice().reverse().forEach(r=>list.append(button(r.id+'　'+studies.find(d=>d.id===r.id).title+' · '+r.time+' 格',()=>report(r))));
      crossovers(list);
    }else studies.slice(group*10,group*10+10).forEach(d=>{
      const r=db.runs[d.id],b=button('',()=>{db.selected=studies.indexOf(d);db.focus=true;save();plan();});
      b.innerHTML='<b>'+d.id+'</b><span>'+d.title+'<small>'+d.a[0]+' · '+d.a[1]+'</small></span><em>'+(done(r)?'已結案':r?r.time+' 格':'拜訪 ›')+'</em>';list.append(b);
    });
    soft('返回原版汐尾村',()=>location.assign(location.pathname));
  }
  function plan(){
    const d=active(),r=run();
    if(done(r))return report(r);
    page(d.id+'　／　'+(r?r.time+' 格 · '+r.time*10+' 分鐘':'尚未接案'),d.title,
      para(d.bio)+(r?para('「'+d.card[0]+'」'):'')+(r?.signed?'<div class="stamps">'+['實地調查','醫院','圖書館','研究所','回訪'].map((x,i)=>'<span class="'+([r.w,r.h,r.l,r.result,r.returned][i]?'ok':'')+'">'+x+'</span>').join('')+'</div>':''));
    for(const [k,t] of steps(d,r))button(t+'　›　'+label(k),()=>go(k));
    if(r?.signed&&!r.side)soft('選修訪談　'+label(d.side)+'　＋'+d.extra[2]+' 格',()=>go(d.side));
    if(r)soft('查閱已取得的證據',()=>record(r));
    soft('所有委託',()=>desk(db.selected>=10?1:0));
  }
  function record(r){
    page(r.id+'　／　'+r.time+' 格','調查紀錄',notes(r));button('下一步',plan);
  }
  const notes=r=>r.notes.map(([n,t])=>'<section class="entry"><small>'+n+' 格</small>'+para(t)+'</section>').join('');
  const next=()=>{button('下一步 · 查看路線',plan);soft('自行探索',leave);};
  const response=(name,title,text)=>{page(name,title,para(text));next();};
  function talk(k){
    const p=person(k),d=active(),r=run(),c=d.card;
    const local=studies.find(x=>x.id+'a'===k);
    if(local&&(!r||local!==d||!r.verdict)){
      page(p.title+'　／　'+place(k),p.name,para('「'+local.card[0]+'」'));
      button(db.runs[local.id]?'查看這件委託':'聽完委託，徵得同意後接案',()=>{
        db.selected=studies.indexOf(local);db.focus=true;
        if(!run()){
          const last=db.history.filter(x=>x.id===local.id).at(-1);
          const fresh=db.runs[local.id]={id:local.id,alt:last?!last.alt:Math.random()<.5,time:0,notes:[],tried:[]};
          log(fresh,local.a[0]+'同意調查。'+local.card[0],1);
        } save();plan();
      });soft('先聽聽別人的故事',leave);return;
    }
    const greet=(text)=>page(place(k)+'　／　'+p.title,p.name,para(text));
    if(!r||done(r)){greet('我是'+p.name+'。先找一位需要幫忙的居民，帶著他想問的問題來找我吧。');button('翻開實習手記',()=>desk());return;}
    if(k===d.mentor&&!r.signed){
      greet('歡迎來到汐尾研究所。先把直覺記下來，回來再看哪些證據讓你改變想法。');
      order([0,1,2]).forEach(j=>button('我想先'+d.choices[2*j],()=>{r.signed=true;log(r,'最初構想 · '+d.choices[2*j],1);plan();}));return;
    }
    if(r.fix===k){
      greet('我們再核對一次。'+d.g[4]+'。');
      button('核對原始紀錄　＋'+r.due+' 格',()=>{
        const evidence=r.result?c[r.alt?10:9]:c[2];
        r.fix=null;r.checked=true;log(r,'補查 · '+evidence,r.due);
        response(p.name,'複核紀錄',evidence);
      });return;
    }
    if(r.signed&&k===d.id+'b'){
      greet(d.bio2+'。'+d.field);
      button(r.w?'重讀線索':'記下時間與來源　＋2 格',()=>{if(!r.w){r.w=true;log(r,p.name+' · '+d.field,2);}plan();});return;
    }
    if(r.signed&&k===d.hospital&&!r.h)return hospital(d,r);
    if(r.signed&&k===d.libraryKey&&!r.l)return library(d,r);
    if(k==='lab'&&all(r)&&!r.fix&&!r.result)return experiment(d,r);
    if(k===d.mentor&&r.result&&!r.fix&&!r.verdict)return judge(d,r);
    if(k===d.id+'a'&&r.verdict){
      greet('「'+c[0]+'」');
      button('我的判斷是，'+r.verdict,()=>{r.returned=true;log(r,'回訪 · '+r.verdict);response(p.name,'謝謝你回來說明','請把還不能確定的地方，也帶到研究所的會議上。');});return;
    }
    if(k===d.mentor&&r.returned&&!r.design){
      greet('會議前，再決定一次。'+(d.mentor==='m'?'你會怎麼向居民說明研究限制？':'要怎麼設計後續研究並追蹤風險？'));
      order([0,1]).forEach(j=>button(d.final[j],()=>{
        if(j){log(r,'退回修訂 · '+d.final[j],1);page(p.name,'這樣會漏掉重要資料',para(d.g[4]+'。')+notes(r));button('修訂',()=>talk(k));return;}
        r.design=d.final[0];log(r,'後續方案 · '+r.design);talk(k);
      }));return;
    }
    if(k===d.mentor&&r.returned){
      greet('你能把結論用在哪裡？'+d.question);
      button('提交有條件的判斷，列出仍待查證的問題',()=>{r.closed=true;log(r,'結案 · '+r.verdict,2);db.history.push(r);save();report(r);});
      soft('回顧證據',()=>record(r));return;
    }
    if(r.signed&&k===d.side&&!r.side){
      greet('我可以陪你做一項額外的比較。'+d.extra[0]);
      button('進行訪談　＋'+d.extra[2]+' 格',()=>{r.side=true;log(r,p.name+' · '+d.extra[1],Number(d.extra[2]));response(p.name,'延伸線索',d.extra[1]);});return;
    }
    greet('這件事可以再問問'+label(steps(d,r)[0][0])+'。');next();
  }
  function hospital(d,r){
    const c=d.card,alternate=r.alt&&d.id==='M07',raw=alternate?'初診與復發皆為 ACT（Thr）。':c[2];
    page(person(d.hospital).name+'　／　模擬病歷',c[1],para(raw)+para('這一筆資料本身支持哪項紀錄？'));
    order([0,1,2]).forEach(j=>button(c[3+j],()=>{
      if(j!==(alternate?2:0)){
        log(r,'重新核對 · '+c[j+3],1);
        page('重新判讀　＋1 格','先看資料能支持到哪裡',para(raw)+para(d.g[4]+'。'));
        button('回到病歷',()=>hospital(d,r));return;
      }
      r.h=true;log(r,'病歷 · '+raw+'　'+c[j+3],3);
      if(!r.l){
        page('醫院　／　調件中','要同步請館員檢索嗎？',para('先送出比較問題可以縮短一格等待時間，仍需到圖書館核對原文。'));
        button('請館員先查「'+d.g[2]+'」',()=>{r.parallel=true;save();plan();});soft('稍後親自查閱',plan);
      }else plan();
    }));
  }
  function library(d,r){
    const who=person(d.libraryKey).name;
    page(who+'　／　文獻檢索','你想比較什麼？',para('選擇要調出的研究資料。先看方法與限制，結案後再閱讀全文。'));
    order([d.g[2],studies[(db.selected+3)%20].g[2],studies[(db.selected+7)%20].g[2]]).forEach(x=>button(x,()=>{
      if(x!==d.g[2]){
        log(r,'改查索引 · '+x,1);page(who+'　＋1 格','這篇研究能回答當事人的問題嗎？',para(d.card[0])+para('試著把研究問題縮小到「'+d.g[2]+'」。'));button('重新查詢',()=>library(d,r));return;
      }
      r.l=true;log(r,'文獻 · '+d.library,r.parallel?1:2);response(who,'找到對照資料',d.library);
    }));
  }
  function experiment(d,r){
    const c=d.card;
    page('何小滿　／　虛擬實驗室','先選擇一項比較',para(c[0])+'<details><summary>攤開證據</summary>'+notes(r)+'</details>');
    order([0,1,2]).forEach(j=>button(d.choices[j*2],()=>{
      const pick=d.choices[j*2],feedback=d.choices[j*2+1];
      page('先記錄預測，再翻開結果',pick,para('要檢驗的主張 · '+d.g[5]));
      ['預期支持','預期不支持','尚無法預測'].forEach(pred=>button(pred,()=>{
        const best=1;
        const used=r.tried.includes(j);r.tried.push(j);
        log(r,pick+' · '+pred+'。'+feedback,j===best||used?0:1);
        if(j!==best){
          page('何小滿　／　'+(used?'重讀':'＋1 格'),pick,para(feedback));
          button('換一種比較',()=>experiment(d,r));
          soft('將這項結果與其他證據合併',()=>reveal(d,r));return;
        }
        reveal(d,r);
      }));
    }));
  }
  function plot(d,r){
    const a=d.card[r.alt?8:7].split(','),max=Math.max(1,...a.map(v=>Number(v)||0));
    return '<figure><figcaption>'+safe(d.card[6])+'</figcaption>'+a.map((v,i)=>'<div class="reading"><b>'+(i+1)+'</b><span><i style="width:'+100*(Number(v)||0)/max+'%"></i></span><strong>'+safe(v)+'</strong></div>').join('')+'<small>依標題順序排列 · 模擬資料，非論文原始數據</small></figure>';
  }
  function reveal(d,r){
    r.result=true;
    log(r,'實驗 · '+d.card[6]+'　'+d.card[r.alt?8:7],3);
    if(r.alt){r.fix=d.hospital;r.due=Number(d.extra[4]);}
    else log(r,d.card[9]);
    page('汐尾研究所　／　＋3 格','比較結果',plot(d,r)+para(r.alt?'這一批資料和原先預期不一致。請到醫院調閱複核紀錄。':d.card[9]));next();
  }
  function judge(d,r){
    page(person(d.mentor).name+'　／　研究討論','目前最有依據的判斷',plot(d,r)+para(d.card[r.alt?10:9])+'<details><summary>查看完整紀錄</summary>'+notes(r)+'</details>');
    order([d.g[6],d.g[7],d.card[11]]).forEach(x=>button(x,()=>{
      if(x!==d.g[r.alt?7:6]){
        r.fix=d.hospital;r.due=Number(d.extra[3]);log(r,'待修正的解釋 · '+x);
        response(person(d.mentor).name,'先補查再決定',d.g[4]+'。請回醫院核對。');return;
      }
      r.verdict=x;log(r,'證據支持 · '+x);response(person(d.mentor).name,'帶著結論回訪','請向'+d.a[0]+'說明「'+x+'」的依據，再回來討論下一步。');
    }));
  }
  function report(r){
    const d=studies.find(x=>x.id===r.id);
    page(r.id+'　／　結案　'+r.time+' 格 · '+r.time*10+' 分鐘',d.title,para(r.verdict)+para(r.design||d.final[0])+plot(d,r)+
      '<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/'+d.pm+'/">閱讀原始研究 · PMID '+d.pm+' ↗</a><h3>課後報告</h3>'+
      para('重建路線，說明一次改判、學到的事及不能外推的結論。可用 AI，請說明採納或修正建議的證據。另找一篇原始研究，附 PMID 及原圖位置。')+para(d.question)+'<details><summary>查看調查歷程</summary>'+notes(r)+'</details>');
    button('下載課後紀錄 .md',()=>{
      const a=document.createElement('a');a.download=d.id+'-'+r.time+'.md';
      a.href=URL.createObjectURL(new Blob(['# '+d.title+'\n\n模擬案例 · '+r.time+' 格\n\n'+r.notes.map(([n,t])=>'- '+n+' 格　'+t).join('\n')+'\n\nhttps://pubmed.ncbi.nlm.nih.gov/'+d.pm+'/\n\n## 課後報告\n\n我採取的路線與原因\n\n改判與學習\n\nAI 建議與個人判斷\n\n延伸文獻與限制\n\n'+d.question],{type:'text/markdown;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    });
    button('挑選下一件委託',()=>desk(d.id.startsWith('T')?1:0));
    if(done(db.runs[d.id]))soft('重玩另一組資料 · 保留本次紀錄',()=>{delete db.runs[d.id];db.selected=studies.indexOf(d);save();plan();});
  }
  function crossovers(list){
    [['M01','M02','校刊的兩個標題','相同變異，組織背景和病理分類仍須分開判讀。'],['M03','M08','圖書館的三層書架','物質來源、生化反應、病人獲益，各需要哪種證據？'],['M10','T01','球隊的舊底片','取樣太少與標記消失，兩者都會讓目標看不見。'],['T05','T06','戲院的雙重字幕','目標和分型相符後，還須檢查辨識的特異性。'],['T03','T10','市場的小小科學展','未採樣、有效陰性與追蹤未完成應如何區分？']].forEach(([a,b,t,m])=>{
      if([a,b].every(id=>db.history.some(r=>r.id===id)))list.append(button('雙案回顧 · '+t,()=>{page(a+' × '+b,t,para(m)+[a,b].map(id=>para(id+' · '+db.history.filter(r=>r.id===id).at(-1).verdict)).join(''));button('返回歷次紀錄',()=>desk(2));}));
    });
  }
  entry.textContent='實習手記';entry.onclick=()=>run()&&!done(run())?plan():desk(db.selected>=10?1:0);
  return {talk,leads,open:entry.onclick};
};
