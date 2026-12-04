const $ = id => document.getElementById(id);
const panel = $('panel'), body = $('body');
let state = {}, engine, c, current;
try { state = JSON.parse(localStorage.getItem('harborGeneticsV2')) || {}; } catch {}
state.cases ||= {};
function persist() { try { localStorage.setItem('harborGeneticsV2',JSON.stringify(state)); } catch {} }
function record() { return state.cases[c.title] ||= {notes:[],logs:[],done:false}; }
function known(id) { return record().notes.includes(id); }
function requirements(text) { return (text || '').split(/\s+/).filter(Boolean); }
function ready(text) { return requirements(text).every(known); }
function escapeText(value) { const el=document.createElement('span');el.textContent=value;return el.innerHTML; }
function cited(value) {
  return escapeText(value).replace(/\[(\d+)\]/g,(raw,n)=>{
    const src=c.sources[Number(n)-1];
    return src ? '<a class="ref" target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/'+src.pmid+'/">'+raw+'</a>' : raw;
  });
}
function show(markup) {
  panel.classList.remove('catalog','conversation');
  body.innerHTML='<button class="close" aria-label="返回探索">×</button>'+markup;
  body.firstChild.onclick=()=>panel.close();
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
}
function button(label,action) {
  const el=document.createElement('button');el.className='choice';el.textContent=label;el.onclick=action;body.append(el);return el;
}
function setCase(index) {
  engine?.stop();window.resetMovementControls?.();current=index;c=cases[index];state.active=c.title;persist();
  const caseId=String(c.sources[0].pmid);
  window.questAudio?.scene(caseId);
  const theme=window.getHarborTheme?.(caseId);
  const place=window.harborQuestSetup?.(caseId)?.name||theme?.name||'調查現場';
  $('chapter').textContent=place;
  $('world').setAttribute('aria-label',place);
  if(theme)document.body.style.setProperty('--quest-accent',theme.accent);
  const points=[[-10,-5],[0,-6],[10,-5],[-11,5],[0,5],[11,5]];
  engine=window.startWorld($('world'),c.people.map((name,i)=>({name,place:c.role[i],x:points[i][0],z:points[i][1],type:i===3||i===4?'item':'person'})),visit,false,caseId);
}
$('jump').onclick=()=>engine?.jump?.();
function menu() {
  show('<small>癌症遺傳學案例實作</small><h1>病例館</h1><p>選擇一項調查。病例依據已發表的原始研究，角色與對話是教學重建。</p><div class="casegrid"></div>');
  panel.classList.add('catalog');
  const grid=body.querySelector('.casegrid');
  cases.forEach((entry,i)=>{
    const el=document.createElement('button');el.innerHTML='<small>'+escapeText(entry.topic)+'</small><strong>'+escapeText(entry.title)+'</strong>';
    const theme=window.getHarborTheme?.(String(entry.sources[0].pmid));
    if(theme){el.style.setProperty('--case-accent',theme.accent);const place=document.createElement('span');place.className='case-place';place.textContent=window.harborQuestSetup?.(entry.sources[0].pmid)?.name||theme.name;el.append(place)}
    const preview=document.createElement('img');
    preview.src='locations/'+entry.sources[0].pmid+'.webp';preview.alt='';preview.width=480;preview.height=240;preview.loading='lazy';preview.decoding='async';
    el.prepend(preview);
    if(state.cases[entry.title]?.done)el.append('已完成');
    el.onclick=()=>{setCase(i);arrival()};grid.append(el);
  });
}
// The note is a message left in the harbor, voiced by the first contact.
const encounters={
  '22397650':['兩張單子寫的是同一個人，檢體編號卻不同。你到病理館了嗎？能陪我去問問嗎？','你看，這裡和這裡。我本來以為是影印了兩張。','我把檢體圖留下來了。你拿的是哪一張？','先別把那兩張疊起來。我想分開看。'],
  '22722843':['一份報告寫著沒找到，另一份卻圈了好幾行。這兩份真的能擺在一起看嗎？','我把比較早的那份也帶來了。','你看的那份是什麼時候採的？','你可以把時間先後指給我看嗎？'],
  '11287972':['九個人的資料我都收到了。有三份我不知道該放在哪一疊，你有空過來嗎？','九份我都數過了，一份也沒少。','你是來看最早那批人的紀錄嗎？','這幾份我想分開看。你想先看哪裡？'],
  '30209399':['說明會的海報寫了「差 8.8 個百分點」。有人問我這句話是不是也適用在她身上。你能來一下嗎？','我一直卡在這個數字。你讀起來是什麼意思？','先看看這張收案單。我們慢慢對。','你拿來的是變異報告，還是試驗紀錄？'],
  '5279523':['一張記著左眼，一張記著右眼。有人說發病的時間也值得看。我把那幾頁都帶來了。','大家一直問家裡還有沒有人得過。我想知道他們在找什麼。','我在整理發病年齡，你想從哪一頁看？','這兩份檢體要放在一起看，才知道少了什麼。'],
  '28445469':['日期我核對了兩遍。抽血和後來那張影像真的隔了這麼久。你到了再一起看。','我把兩個日期寫在手心了，怕等一下又記反。','你指的是採血那天，還是後來發現復發那天？','給我看一下那個樣本編號，我們對同一個人。'],
  '28596308':['我手上那張報告寫著「突變很多」。可是報名表上問的，好像是另一件事。','我把報告帶來了。上面寫得好像很肯定，我卻看不太懂。','你要看的，是誰能收案，還是收案後發生了什麼？','你手上只有摘要嗎？我想先看看它測了什麼。'],
  '24265155':['我收到三張貼著同一個編號的報告。夾在一起看，總覺得哪裡怪怪的。','這三份我沒有放錯，封面都是同一個編號。','先把三份報告攤開吧。你注意到什麼？','你想從哪一張開始？我跟你一起看。'],
  '27811275':['一位病友拿著幾排字母來問我：「這張紙是在說我抽過菸嗎？」我不知道該怎麼回答。','我想問的是這張報告看得出多少。','把那張報告轉過來，我看看你圈的是哪一行。','等一下，我們先講好是在算哪一種變化。'],
  '29180633':['數字剛降下來，下一張時間表卻留白了。有人以為是漏印，我去查過，真的就是這樣排的。','我以為下一格還會寫藥名，結果是空的。','那個空格是刻意留下的。你想先看哪段紀錄？','我把走勢圖攤好了。你覺得哪裡奇怪？'],
  '19073976':['今天收到兩則講同一個試驗的新聞，標題卻像在互相反駁。我把剪報留著了。','這兩張都寫著 CAPP2。我看了反而更糊塗。','你先念一下兩則新聞的日期，好嗎？','我們先一起看，他們各在數什麼。'],
  '21399628':['同一顆腫瘤分了六袋。送回來的圖看起來可不像同一份東西。袋子先別收走。','我照原來的位置排好了，先別換順序。','這一批我還留著取樣位置。你想看哪裡？','給我看一下你圈的峰，我怕我們在講不同群。'],
  '40738104':['有幾個位置老是出錯。我想知道是錯得勤，還是每次都剛好沒修到。','我圈的是位置。這一排特別密。','你也覺得只看最後那張圖，少了中間的過程？','先想像這段 DNA 上已經站了一個蛋白質。接下來呢？']
};
function encounter(){return encounters[String(c.sources[0].pmid)]}
function arrival(){
  panel.close();
  $('world').focus({preventScroll:true});
  $('sender').textContent=c.people[0]+' 的留言';
  $('hook').textContent=encounter()?.[0]||c.hook;
  $('arrival').hidden=false;
}
$('dismiss').onclick=()=>$('arrival').hidden=true;
function hasAnalysis(){return Boolean(c.benchData||window.hasBench?.(c))}
function analyze(){
  const finish=conclusion=>{record().bench=conclusion;persist();visit(4,conclusion)};
  if(!c.benchData){window.openBench(c,show,button,finish);return}
  const task=c.benchData;
  const options=task.answers.map((label,i)=>({label,i}));
  const offset=1+(current%2),ordered=options.slice(offset).concat(options.slice(0,offset));
  function display(feedback=''){
    show('<small>資料分析台</small><h2>'+escapeText(task.title)+'</h2><table>'+task.rows.map(([label,val])=>'<tr><th>'+escapeText(label)+'</th><td>'+escapeText(val)+'</td></tr>').join('')+'</table><h3>'+escapeText(task.question)+'</h3>'+(feedback?'<p class="answer">'+escapeText(feedback)+'</p>':''));
    ordered.forEach(({label,i})=>button(label,()=>i===0?finish(task.feedback):display('請回到表中的觀察對象、分母與測量方式，再判斷這項推論是否成立。')));
  }
  display();
}
// Withhold unreleased facts. Trace prerequisites to a source the team can investigate.
function nextSource(j){
  const unanswered=c.rows.filter(r=>r[1]===j&&!known(r[0]));
  const needed=new Set(unanswered.flatMap(r=>requirements(r[4])));
  const seen=new Set();
  function reachable(id){
    if(known(id)||seen.has(id))return;
    seen.add(id);const row=c.rows.find(r=>r[0]===id);
    if(!row)return;
    if(ready(row[4]))return row;
    for(const dep of requirements(row[4])){const result=reachable(dep);if(result)return result}
  }
  for(const id of needed){const row=reachable(id);if(row&&row[1]!==j)return row}
}
function visit(j,reply=''){
  if(!reply && (j===3 || j===4))window.questAudio?.play(j===3?'paper':'bench');
  $('arrival').hidden=true;
  const rec=record();rec.visited ||= [];
  if(!rec.visited.includes(j)){rec.visited.push(j);persist()}
  if(j===5){decision();return}
  const spoken=j<3;
  const greetings=['你也收到留言了？你想先問哪一件事？','我有一點時間。你剛才看到了什麼？','等我把手邊這份收好。好，你想從哪裡看起？'];
  show('<small>'+escapeText(c.role[j])+'</small><h2>'+escapeText(c.people[j])+'</h2>'+(reply||spoken?'<p class="answer">'+cited(reply||encounter()?.[j+1]||greetings[j])+'</p>':''));
  if(spoken){panel.classList.add('conversation');engine?.speak?.(j,body.querySelector('.answer')?.textContent||'')}
  const rows=c.rows.filter(r=>r[1]===j&&ready(r[4]));
  if(!rows.length)body.insertAdjacentHTML('beforeend','<p>先查訪其他地點，再帶著具體線索回來追問。</p>');
  rows.forEach(([id,,question,answer])=>{
    button((known(id)?'✓　':'')+question,()=>{
      if(!known(id)) record().notes.push(id);
      persist();visit(j,answer);
    });
  });
  const lead=nextSource(j);
  if(lead&&rows.some(r=>known(r[0])))button('還需要向誰查證？',()=>visit(j,'這件事我沒辦法替你確認。你可以先去找'+c.people[lead[1]]+'，回來我們再聊。'));
  const seenHere=c.rows.some(r=>r[1]===4&&known(r[0]));
  if(j===4&&hasAnalysis()&&seenHere)button('進入資料分析台',analyze);
  button(spoken?'先聊到這裡':'收起紀錄',()=>panel.close());
}
const spokenConclusions={
  '22397650':['我想是同一個祖先留下的。畢竟兩張都寫 PTEN。','我想分開看。兩條分支可能各自改到 PTEN，至於藥有沒有效，還要再驗。','如果第一針沒驗到，我會先把整顆腫瘤的 PTEN 排除。'],
  '22722843':['原本那份沒驗到 KRAS，我覺得再用一次藥一定會有效。','用藥後才看到，所以是藥讓它突變的。','我會先看最近的血樣和之前用藥的經過。這次有人有反應，但沒有另一組可以比較。'],
  '5279523':['只要知道幾歲發病，應該就能說出兩個變異。','先把左右眼和年齡的線索放一起，再去對同一個人的檢體，查清楚 RB1 發生了什麼事。','只要 RB1 還有兩份，我就不會懷疑第二次打擊。'],
  '28445469':['早知道 239 天，我會把它解釋成多活了 239 天。','我會說血裡先出現了警訊。至於提早處理能不能幫上忙，還得另外比較。','如果這次血裡沒驗到，我覺得可以不用繼續追蹤了。'],
  '19073976':['早期的結果都差不多，我覺得後來也不會有差。','我會把兩則新聞的日期和終點攤開來，再說長期追蹤裡兩組差了多少。','我會照按時服用的那一組，替所有人選同一個劑量。'],
  '21399628':['我會把每個峰各算成一個癌細胞家族。','我想先把每個細胞核的圖對起來，再查取樣位置，也看看有沒有混到正常細胞。','我覺得量一量樹枝長度，就能排出每一群是哪天出現的。'],
  '28596308':['變異多就夠了，我會跟她說機會是 53%。','我想先知道修復功能到底怎麼了，再談試驗裡跟她條件相近的人。','只要沒達到客觀反應，我就會算成惡化。'],
  '24265155':['我會用第一個病灶的變異來解釋另外兩個。','三條路可能繞回同一個訊號。但雙藥試驗裡的病人，跟這位已經進展的病人得分開看。','我會用雙藥試驗的風險比來算這位病人的治癒機會。'],
  '27811275':['這裡有一個 C 變 A，我覺得這就能證明他抽過菸。','我會把前後序列、組織和比較組一起看。個人的吸菸史，我還是會另外問。','我會直接用肺部的數字，從總突變數倒推他的吸菸量。'],
  '29180633':['PSA 上上下下，我覺得抗藥細胞已經清掉了。','我會分組比較用藥策略。病人控制得怎樣、細胞有沒有在競爭，要分開量。','第一次用藥沒反應的人，我也會直接套這個結果。'],
  '11287972':['我想把力氣放在激酶突變，一個原因就能解釋全部。','九個人裡有六個，我會用這個比例告訴剛確診的人。','還有另一疊不能漏掉。突變和擴增都要查，病人反應跟分子證據也得分開說。'],
  '30209399':['只要功能偏低，我就會跟她說差了 8.8 個百分點。','細胞對藥有反應，我覺得已經能回答臨床效果了。','我會先談這個變異在細胞裡做了什麼，再看她跟試驗裡的人條件像不像。'],
  '40738104':['同一個位置一直變，我會把它列成驅動突變。','我想是整顆腫瘤的錯配修復都壞掉了。','我想先查局部修復有沒有受阻，再另外比較帶著變異的細胞是不是長得更好。']
};
function decision(message=''){
  if(record().notes.length<3){
    show('<small>'+escapeText(c.role[5])+'</small><h2>'+escapeText(c.people[5])+'</h2><p class="answer">你剛到嗎？我還在等消息。你先去附近看看，等有了眉目，我們再一起對一下。</p>');
    panel.classList.add('conversation');engine?.speak?.(5,body.querySelector('.answer')?.textContent||'');button('我去看看',()=>panel.close());return;
  }
  show('<small>'+escapeText(c.role[5])+'</small><h2>'+escapeText(c.people[5])+'</h2><p class="answer">'+(message?cited(message):'你跑了一圈，現在覺得是怎麼回事？')+'</p>');panel.classList.add('conversation');
  engine?.speak?.(5,body.querySelector('.answer')?.textContent||'');
  c.decisions.forEach(([label,feedback,req],i)=>button(spokenConclusions[String(c.sources[0].pmid)]?.[i]||label,()=>{
    if(req&&ready(req)&&hasAnalysis()&&!record().bench){decision('審查需要一份資料判讀。前往「'+c.people[4]+'」，調閱紀錄並完成資料分析台。');return}
    if(req&&ready(req)){proof(label,feedback,req);return}
    const missing=requirements(req).filter(id=>!known(id));
    const note=missing.length?'請先向以下來源取得佐證：'+[...new Set(missing.map(id=>c.people[c.rows.find(r=>r[0]===id)[1]]))].join('、')+'。':feedback;
    record().logs.push(label+'｜'+note);persist();decision(note);
  }));
  button('回去調查',()=>panel.close());
}
function proof(claim,feedback,req){
  const ids=requirements(req),found=c.rows.filter(r=>known(r[0]));
  show('<small>證據審查</small><h2>為你的判斷提出佐證</h2><p>'+cited(claim)+'</p><p>從已取得的紀錄選出本案要求的 '+ids.length+' 項關鍵佐證。</p>');
  const selected=new Set();
  found.forEach(([id,j,q,a,,note])=>{
    const label=document.createElement('label');label.className='proof';
    label.innerHTML='<input type="checkbox"><span><small>'+c.people[j]+'</small><br>'+escapeText(q)+'<br><span class="lead">'+cited(note||a)+'</span></span>';
    label.querySelector('input').onchange=e=>{if(e.target.checked)selected.add(id);else selected.delete(id)};
    body.append(label);
  });
  const status=document.createElement('p');status.className='notice';status.setAttribute('role','status');body.append(status);
  button('提交判讀',()=>{
    if(selected.size!==ids.length||!ids.every(id=>selected.has(id))){status.textContent='請再比對所選證據是否共同支持這項判斷，以及研究設計能否排除替代解釋。';return}
    record().logs.push(claim+'｜'+feedback);record().done=true;persist();debrief();
  });
  button('檢視調查手記',journal);
}
function debrief(){
  show('<small>審查通過</small><h2>'+c.title+'</h2><p>'+cited(c.decisions.find(d=>d[2])[1])+'</p><p>小組討論：若只能新增一項對照或追蹤一次，哪個結果最可能改變你的判斷？</p>');
  sources();button('查看調查歷程',journal);button('返回病例館',menu);
}
function sources(){
  const list=document.createElement('details');list.innerHTML='<summary>原始研究與 PubMed 紀錄</summary>';
  c.sources.forEach((s,i)=>{const a=document.createElement('a');a.className='cite';a.target='_blank';a.rel='noopener';a.href='https://pubmed.ncbi.nlm.nih.gov/'+s.pmid+'/';a.textContent='['+(i+1)+'] '+s.title+' · PMID '+s.pmid;list.append(a)});
  body.append(list);
}
window.addEventListener('harbor-secret',event=>{
  if(String(event.detail?.id)!==String(c.sources[0].pmid))return;
  record().keepsake=event.detail.name;persist();
});
function journal(){
  const rec=record();
  show('<small>'+c.topic+'</small><h2>調查手記</h2><p>'+c.title+' · '+rec.notes.length+' 筆線索 · '+(rec.done?'已通過審查':'調查中')+(rec.bench?' · 已完成資料分析':'')+'</p>');
  rec.notes.forEach(id=>{const r=c.rows.find(row=>row[0]===id);if(r)body.insertAdjacentHTML('beforeend','<details><summary>'+escapeText(c.people[r[1]]+' · '+r[2])+'</summary><p>'+cited(r[5]||r[3])+'</p></details>')});
  if(rec.bench)body.insertAdjacentHTML('beforeend','<details><summary>資料分析結果</summary><p>'+cited(rec.bench)+'</p></details>');
  if(rec.logs.length)body.insertAdjacentHTML('beforeend','<h3>決策歷程</h3>'+rec.logs.map(s=>'<p>'+cited(s)+'</p>').join(''));
  if(rec.notes.length)sources();
  if(rec.keepsake){const entry=document.createElement('p');entry.className='lead';entry.textContent='旅途拾記 · '+rec.keepsake;body.append(entry)}
  body.insertAdjacentHTML('beforeend','<p class="lead">人物與對白為教學重建。紀錄中的數據與文獻可逐筆核對。</p>');
  if(rec.visited?.length)button('回到走訪過的地方',()=>{
    show('<h2>最近走訪</h2>');
    rec.visited.forEach(j=>button(c.people[j]+'　·　'+c.role[j],()=>{panel.close();engine.go(j)}));
  });
  if(!rec.notes.length)button('重讀留言',arrival);
  if(rec.done)button('查看課後討論',debrief);
}
$('menu').onclick=menu;$('journal').onclick=journal;
const active=cases.findIndex(entry=>entry.title===state.active);
setCase(active<0?cases.findIndex(entry=>entry.sources.some(s=>s.pmid==='22397650')):active);
if(!record().notes.length)arrival();
