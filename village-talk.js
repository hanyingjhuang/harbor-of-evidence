// Conversation and quest rules for the village. No DOM here, so the same rules run in the
// browser and in the playthrough checker (tools/playthrough.js).
//
// A node is one exchange. Nodes with `ask` appear as topics when the player meets that
// speaker; nodes without `ask` are reached only through an option's `go`. Once a node with
// options has been answered it is spent: choices cannot be taken back.
//
// Conditions (`if`) are space-separated tokens that must all hold; `a|b` inside a token means
// either. Effects (`do`) are space-separated tokens applied in order.
//   clue:ID  tool:ID  flag:ID  trust:npc+1  trust:npc-1  quest:case=active  hide:item  show:item
//   wait:30 (minutes)  rumor:case#k  met:npc  untool:ID  unflag:ID  run:case.design
// Tests: clue:ID tool:ID flag:ID met:npc spent:ID taken:ID trust:npc>=n quest:case=state[,state]
//   rumors:case>=n facts:case>=n here:npc day>=n hour<n closed>=n active>=n
//   ran:case.design ready:case.design left:case>=n need:case, and a leading ! negates any token.
// A node with options waits in s.pending until one is chosen, so a reload resumes it. An option
// marked `keep` answers without spending the node, for "let me think about it".
//
// A case's `lab` block is its work with the partner professor: designs the player can ask them to look into (each
// one reports what that design found when it was actually done, quoting the case records), a
// limited number of requests, and a last step where the two of them name the mechanism, or, where
// the records name none, how far the evidence goes. That step is what a clear resolution needs.
(function(root){
'use strict';
const V=root.Village=root.Village||{};
V.cases=V.cases||[];V.nodes=V.nodes||[];V.items=V.items||[];V.tools=V.tools||{};V.people=V.people||[];V.facts=V.facts||{};

function hash(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h}
V.hash=hash;
V.pick=(list,salt,seed)=>Array.isArray(list)?list[hash(seed+'|'+salt)%list.length]:list;

// v3 is the internship save: time is counted in slots (`slot`, today's), `ic` is the open case and
// `done` the closed ones. The clock (`min`) is derived from the slots.
V.fresh=function(seed){
  return {v:3,seed:seed>>>0,day:1,min:8*60,slot:0,ic:null,done:[],flags:[],clues:[],tools:[],trust:{},spent:[],met:[],
    quests:{},log:[],taken:[],placed:{},notes:[],runs:{},ending:null};
};
// Sets are stored as arrays so the whole state survives JSON in localStorage.
const has=(list,x)=>list.includes(x);
const add=(list,x)=>{if(!list.includes(x))list.push(x)};
const drop=(list,x)=>{const i=list.indexOf(x);if(i>=0)list.splice(i,1)};

V.quest=(s,id)=>s.quests[id]||(s.quests[id]={state:'unknown',rumors:[],outcome:null,verdict:null,day:null});
V.trust=(s,npc)=>s.trust[npc]||0;
// Two retired professors live in the village; the player works with whichever one they joined.
// In nodes and conditions `prof` names that partner, and {prof} in text becomes their name.
V.profs={pzhu:'朱教授',pyang:'羊教授'};
V.partner=s=>has(s.flags,'partner.pyang')?'pyang':has(s.flags,'partner.pzhu')?'pzhu':null;
// `prof:pyang` names the partner if there is one, and 羊教授 otherwise: the professor a case suggests.
const role=(s,id)=>id==='prof'?(V.partner(s)||'prof'):String(id).startsWith('prof:')?(V.partner(s)||id.slice(5)):id;
V.role=role;
V.fill=(s,text)=>typeof text==='string'?text.replace(/\{prof\}/g,V.profs[V.partner(s)]||'教授'):text;
// A partner changes the pace of experiments: 朱教授 hears back sooner, 羊教授 can ask one more favor.
// Lab work takes a few village hours; the village clock runs fast, so that is a few real minutes.
V.labWait=(s,c)=>Math.round((c?.lab?.wait??180)*.4*({pzhu:2/3,pyang:5/3}[V.partner(s)]||1));
V.hour=s=>s.min/60;

function test(s,token){
  if(!token)return true;
  if(token.includes('|'))return token.split('|').some(t=>test(s,t));
  if(token[0]==='!')return !test(s,token.slice(1));
  const cmp=(a,op,b)=>op==='>='?a>=b:op==='<='?a<=b:op==='<'?a<b:op==='>'?a>b:a===b;
  const when=token.match(/^(day|hour|closed|active)(>=|<=|<|>|=)(\d+(?:\.\d+)?)$/);
  if(when){
    const count=state=>Object.values(s.quests).filter(q=>q.state===state).length;
    const value=when[1]==='day'?s.day:when[1]==='hour'?V.hour(s):count(when[1]==='closed'?'closed':'active');
    return cmp(value,when[2],+when[3]);
  }
  const [kind,rest='']=token.split(/:(.*)/s);
  const num=/^(.+?)(>=|<=|<|>|=)(-?\d+(?:\.\d+)?)$/;
  switch(kind){
    case 'clue':return has(s.clues,rest);
    case 'tool':return has(s.tools,rest);
    case 'flag':return has(s.flags,rest);
    case 'met':return has(s.met,role(s,rest));
    case 'spent':return has(s.spent,rest);
    case 'taken':return has(s.taken,rest);
    // Someone within earshot right now; the browser supplies this, the checker guesses.
    case 'here':return Boolean(V.presence?.(role(s,rest),s));
    case 'facts':{const m=rest.match(num);return m?cmp(s.clues.filter(c=>c.startsWith(m[1]+'/')).length,m[2],+m[3]):false}
    case 'trust':{const m=rest.match(num);return m?cmp(V.trust(s,role(s,m[1])),m[2],+m[3]):false}
    case 'rumors':{const m=rest.match(num);return m?cmp(V.quest(s,m[1]).rumors.length,m[2],+m[3]):false}
    case 'quest':{const [id,state]=rest.split('=');const q=V.quest(s,id).state;return state.split(',').includes(q)}
    case 'ran':return Boolean(s.runs[rest]);
    case 'ready':{const r=s.runs[rest];if(!r)return false;const c=V.cases.find(x=>x.id===rest.split('.')[0]);return V.clock(s)-V.clock(r)>=V.labWait(s,c)}
    case 'left':{const m=rest.match(num);return m?cmp(V.runsLeft(s,m[1]),m[2],+m[3]):false}
    case 'need':{const c=V.cases.find(x=>x.id===rest);return Boolean(c?.lab?.mechanism)&&V.ok(s,c.lab.mechanism.needs)}
  }
  throw Error('Unknown condition '+token);
}
V.test=test;
V.ok=(s,expr)=>!expr||String(expr).trim().split(/\s+/).every(t=>test(s,t));

V.apply=function(s,expr,events=[]){
  for(const token of String(expr||'').trim().split(/\s+/).filter(Boolean)){
    const [kind,rest='']=token.split(/:(.*)/s);
    if(kind==='clue'){if(!has(s.clues,rest)){add(s.clues,rest);events.push({type:'clue',id:rest})}}
    else if(kind==='tool'){if(!has(s.tools,rest)){add(s.tools,rest);events.push({type:'tool',id:rest})}}
    else if(kind==='untool'){drop(s.tools,rest)}
    else if(kind==='flag')add(s.flags,rest);
    else if(kind==='unflag')drop(s.flags,rest);
    else if(kind==='met')add(s.met,role(s,rest));
    else if(kind==='trust'){const m=rest.match(/^(.+?)([+-]\d+)$/),who=role(s,m[1]);s.trust[who]=V.trust(s,who)+ +m[2];events.push({type:'trust',npc:who,delta:+m[2]})}
    else if(kind==='quest'){const [id,state]=rest.split('=');const q=V.quest(s,id);if(q.state!=='closed'&&q.state!==state){q.state=state;if(state==='active')q.day=s.day;events.push({type:'quest',id,state})}}
    else if(kind==='rumor'){const [id,n]=rest.split('#');const q=V.quest(s,id);add(s.flags,'prof.heardany');if(!q.rumors.includes(n||'r')){q.rumors.push(n||'r');if(q.state==='unknown')q.state='rumor';events.push({type:'rumor',id})}}
    else if(kind==='hide'){add(s.taken,rest);events.push({type:'hide',id:rest})}
    else if(kind==='show'){drop(s.taken,rest);events.push({type:'show',id:rest})}
    else if(kind==='wait'){V.advance(s,+rest)}
    else if(kind==='run'){if(!s.runs[rest]){s.runs[rest]={day:s.day,min:s.min};events.push({type:'run',id:rest})}}
    else throw Error('Unknown effect '+token);
  }
  return events;
};
V.advance=function(s,minutes){s.min+=minutes};
V.clock=r=>r.day*1440+r.min;
V.runsLeft=(s,caseId)=>{
  const c=V.cases.find(x=>x.id===caseId);if(!c?.lab)return 0;
  const used=Object.keys(s.runs).filter(k=>k.startsWith(caseId+'.')).length;
  return (c.lab.runs||2)+(has(s.flags,caseId+'.more')?1:0)+(V.partner(s)==='pyang'?1:0)-used;
};

// Topics this speaker can raise right now, most recently unlocked first within a quest.
V.topics=function(s,speaker){
  return V.nodes.filter(n=>role(s,n.npc)===speaker&&(n.ask||n.smalltalk)&&!(n.once!==false&&has(s.spent,n.id))&&V.ok(s,n.if)&&caseOpen(s,n));
};
function caseOpen(s,n){
  const q=n.case&&V.quest(s,n.case);
  if(!q)return true;
  // Finished cases keep only their epilogue lines.
  return q.state!=='closed'||n.after;
}
V.node=id=>V.nodes.find(n=>n.id===id)||V.items.find(i=>i.id===id);
// A node marked `force` opens by itself as soon as the conversation starts.
V.forced=(s,speaker)=>V.nodes.find(n=>role(s,n.npc)===speaker&&n.force&&!has(s.spent,n.id)&&V.ok(s,n.if)&&caseOpen(s,n));
V.say=(s,n)=>{
  if(!n)return '';
  const text=Array.isArray(n.say)?V.pick(n.say,n.id,s.seed):n.say;
  return V.fill(s,typeof text==='function'?text(s):text||'');
};
// Items can be picked up again, so an option whose only reward is already in hand is dropped.
const stale=(s,o)=>{if(o.go)return false;const t=String(o.do||'').split(/\s+/).filter(Boolean);return t.length>0&&t.every(x=>x.startsWith('clue:')&&has(s.clues,x.slice(5)))};
V.options=(s,n)=>(n?.opts||[]).filter(o=>V.ok(s,o.if)&&!(n.model&&stale(s,o)));

// Opening a node applies its own effects; choosing an option applies the option's effects.
V.open=function(s,n,events=[]){
  if(!n)return events;
  if(n.once!==false&&!n.model&&!n.opts?.length&&(n.ask||n.force||n.smalltalk))add(s.spent,n.id);
  if(n.opts?.length&&!n.model)s.pending=n.id;
  if(n.npc&&!n.npc.startsWith('item:'))add(s.met,role(s,n.npc));
  V.apply(s,n.do,events);
  if(!n.opts?.length)V.advance(s,n.mins??2);
  return events;
};
V.choose=function(s,n,o,events=[]){
  if(!n.model&&!o.keep)add(s.spent,n.id);
  if(s.pending===n.id)s.pending=null;
  V.apply(s,o.do,events);V.advance(s,o.mins??2);
  if(o.verdict){V.quest(s,n.case).verdictDec=o.dec;V.finish(s,n.case,o.verdict,events)}
  s.log.push({day:s.day,min:s.min,node:n.id,said:o.t});
  return o.go?V.node(o.go):null;
};

// A verdict closes the case. `right` with every required fact is a clear resolution; `right`
// without them is shaky; anything else is a wrong call. The grade is final.
V.grade=function(s,caseId,verdict){
  const c=V.cases.find(x=>x.id===caseId);
  if(verdict!=='right')return 'wrong';
  const missing=(c.needs||[]).filter(id=>!has(s.clues,id));
  return missing.length?'shaky':'clear';
};
V.finish=function(s,caseId,verdict,events=[]){
  const q=V.quest(s,caseId);if(q.state==='closed')return;
  q.verdict=verdict;q.outcome=V.grade(s,caseId,verdict);q.state='closed';q.closedDay=s.day;
  events.push({type:'closed',id:caseId,outcome:q.outcome});
  V.apply(s,'flag:'+caseId+'.'+q.outcome,events);
};

// A case brings its nodes, items and story clues. `source` names the original case (by its first
// PubMed ID) whose cited records become this case's facts, keyed '<case>/<row id>'.
V.addCase=function(def){
  if(def.lab)def.nodes=def.nodes.concat(V.labNodes(def));
  def.nodes.forEach(n=>{n.case=def.id;V.nodes.push(n)});
  (def.items||[]).forEach(i=>{i.case=def.id;V.items.push(i)});
  V.cases.push(def);
};
V.linkFacts=function(original){
  for(const c of V.cases){
    const o=original.find(x=>x.sources?.[0]?.pmid===c.source);
    if(!o)throw Error('No original case for '+c.id);
    c.original=o;c.sources=o.sources;c.decisions=o.decisions;
    for(const r of o.rows)V.facts[c.id+'/'+r[0]]={text:r[5]||r[3],ask:r[2],case:c.id,row:r[0]};
    if(!c.needs){const right=o.decisions.find(d=>d[2]);c.needs=right[2].split(/\s+/).map(id=>c.id+'/'+id)}
    if(c.lab?.mechanism&&!c.needs.includes(c.id+'.mech'))c.needs.push(c.id+'.mech');
  }
  // The partner professor can point the player at any household the player has already heard about.
  if(V.person?.('pzhu')&&!V.node('gen.prof.assign')){
    const opts=V.cases.filter(c=>c.lead).map(c=>({t:c.lead,if:'quest:'+c.id+'=rumor !flag:'+c.id+'.sent',do:'flag:'+c.id+'.sent',go:'gen.prof.sent'}));
    V.nodes.push({id:'gen.prof.assign',npc:'prof',ask:'教授，您覺得我該先去幫哪一家？',if:'met:prof active<1 flag:prof.heardany',once:false,
      say:'你最近聽到誰家的事？講給我聽。',opts:opts.concat({t:'我再到處走走，多聽一點。',keep:true})});
  }
};
// The professor's side of a case, generated from its `lab` block so every case works the same way.
V.labNodes=function(def){
  const c=def.id,L=def.lab,M=L.mechanism,out=[],P='prof';
  const giver=V.person?.(def.giver)?.name||'那一家';
  out.push({id:c+'.lab.open',npc:P,ask:L.open.ask||'教授，'+giver+'家的事，想請您一起看看。',if:'quest:'+c+'=active met:prof '+(L.open.if||''),
    say:L.open.say,do:'flag:'+c+'.lab '+(L.open.do||'')});
  for(const p of L.pieces||[])out.push({id:c+'.lab.piece.'+p.id,npc:P,ask:p.ask,if:'flag:'+c+'.lab quest:'+c+'=active '+p.if,say:p.say,do:'flag:'+c+'.piece.'+p.id+' '+(p.do||''),err:p.err});
  out.push({id:c+'.lab.design',npc:P,ask:L.ask||['我們接下來要查什麼？','教授，下一步要看什麼資料？'],once:false,
    if:'flag:'+c+'.lab quest:'+c+'=active left:'+c+'>=1',say:L.design,
    opts:L.designs.map(d=>({t:d.t,if:[d.if||'','!ran:'+c+'.'+d.id].join(' ').trim(),do:'run:'+c+'.'+d.id+' '+(d.cost||''),go:c+'.lab.req.'+d.id})).concat({t:'讓我再想想。',keep:true})});
  for(const d of L.designs){
    out.push({id:c+'.lab.req.'+d.id,npc:P,say:d.say});
    out.push({id:c+'.lab.res.'+d.id,npc:P,force:true,if:'ready:'+c+'.'+d.id,say:d.result,do:(d.do||'')+' flag:'+c+'.res.'+d.id,err:d.err});
  }
  out.push({id:c+'.lab.more',npc:P,ask:'可以再麻煩您查一項嗎？',if:'flag:'+c+'.lab quest:'+c+'=active left:'+c+'<1 trust:prof>=3 !flag:'+c+'.more',
    say:L.more||'……好吧。我再厚著臉皮問一次。你這陣子跑得比我勤，我不好意思說不。',do:'flag:'+c+'.more'});
  out.push({id:c+'.lab.nomore',npc:P,ask:'可以再麻煩您查一項嗎？',if:'flag:'+c+'.lab quest:'+c+'=active left:'+c+'<1 !trust:prof>=3|flag:'+c+'.more',once:false,
    say:L.nomore||'我已經麻煩人家好幾次了。剩下的，用我們手上有的東西想。'});
  if(M){
    const opts=[];
    M.opts.forEach((o,k)=>{
      if(o.right){
        opts.push({t:o.t,if:'need:'+c,do:'clue:'+c+'.mech flag:'+c+'.mech.done trust:prof+1',go:c+'.lab.mech.ok'});
        opts.push({t:o.t,if:'!need:'+c,do:'flag:'+c+'.mech.thin flag:'+c+'.mech.done',go:c+'.lab.mech.thin'});
      }else opts.push({t:o.t,do:'flag:'+c+'.mech.wrong flag:'+c+'.mech.done trust:prof-1',go:c+'.lab.mech.no'+k});
    });
    opts.push({t:'我還沒想清楚，再去查查。',keep:true});
    out.push({id:c+'.lab.mech',npc:P,ask:M.ask,if:'flag:'+c+'.lab quest:'+c+'=active !flag:'+c+'.mech.done '+(M.if||''),once:false,say:M.say,opts});
    out.push({id:c+'.lab.mech.ok',npc:P,say:M.ok});
    out.push({id:c+'.lab.mech.thin',npc:P,say:M.thin});
    M.opts.forEach((o,k)=>{if(!o.right)out.push({id:c+'.lab.mech.no'+k,npc:P,say:o.no})});
  }
  for(const g of ['clear','shaky','wrong'])if(L.after?.[g])out.push({id:c+'.lab.after.'+g,npc:P,ask:L.afterAsk||'教授，'+giver+'家那件事，您後來怎麼想？',if:'flag:'+c+'.'+g,after:true,say:L.after[g]});
  if(M?.card)def.clues=Object.assign(def.clues||{},{[c+'.mech']:M.card});
  return out;
};
// Named endings: the grade, plus how the investigator got there.
V.ending=function(s,caseId){
  const q=V.quest(s,caseId),f=x=>has(s.flags,caseId+'.'+x);
  if(q.outcome==='clear')return f('lied')?'clear.lied':'clear';
  if(q.outcome==='shaky')return f('mech.wrong')?'shaky.misled':f('mech.thin')?'shaky.thin':'shaky.alone';
  return q.outcome==='wrong'?'wrong.'+q.verdictDec:null;
};
V.items_here=(s)=>V.items.filter(i=>!has(s.taken,i.id)&&V.ok(s,i.if));
V.spot=(s,item)=>Array.isArray(item.at)?(s.placed[item.id]||(s.placed[item.id]=V.pick(item.at,item.id,s.seed))):item.at;

// Rumors are spread across villagers per playthrough: each rumor goes to one of its candidates.
V.rumorNodes=function(seed){
  const out=[];
  for(const c of V.cases)(c.rumors||[]).forEach((r,k)=>{
    const npc=V.pick(r.from,c.id+'#'+k,seed);
    out.push({id:c.id+'.rumor'+k+'.'+npc,npc,case:c.id,ask:r.ask||null,say:r.say,smalltalk:!r.ask,do:'rumor:'+c.id+'#'+k,if:r.if,err:r.err,mins:3});
  });
  return out;
};

// Facts quote the original case records. Story clues carry their own text.
V.factText=function(id){
  const f=V.facts[id];if(f)return f;
  for(const c of V.cases){const k=c.clues?.[id];if(k)return {text:k,case:c.id}}
  return null;
};
})(typeof window!=='undefined'?window:globalThis);
