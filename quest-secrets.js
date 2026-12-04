// Small, optional mechanical toys. Case evidence, notes and decisions are independent.
(() => {
  'use strict';
  const tau=2*Math.PI, ink='#364444', gold='#bc9050', wood='#997254', cream='#ecdcb8';
  const registry={
    '11287972':['cyto','發條黃鶯','轉動發條','小鳥歪著頭，唱了三個音才收起翅膀。',[76,79,83]],
    '30209399':['helix','紙鶴','輕吹紙鶴','紙翅輕輕搧動，折痕裡露出一抹朱紅。',[]],
    '5279523':['eye','彩紙風車','撥一下風車','四張不同顏色的紙一起追起風來。',[]],
    '28445469':['lungs','提燈','拉動燈繩','琥珀色的燈芯亮了起來。',[72]],
    '22397650':['renal','銅殼指南針','轉動外圈','紅色指針來回晃了幾次，終於穩穩停住。',[]],
    '22722843':['plasma','胡桃殼帆船','推一下船身','白帆隨船身輕輕搖晃。',[]],
    '28596308':['repair','陶瓷招財貓','碰一下貓爪','牠慢慢招了兩下手，頸上的小鈴也響了。',[85,85]],
    '24265155':['skin','黃銅萬花筒','轉動萬花筒','幾片彩色玻璃在鏡片間排成了一朵花。',[]],
    '27811275':['spectrum','小公雞風向標','輕推風向標','小公雞轉了一圈，箭頭又迎向風。',[]],
    '29180633':['eco','木雕蛙鳴器','刮過木刻紋','木棒掠過背上的刻紋，響起兩聲蛙鳴。',[47,42]],
    '19073976':['clock','木屋咕咕鐘','輕拉鐘鏈','小鳥探出門，報了兩聲時。',[77,72,77,72]],
    '21399628':['nuclei','漆木陀螺','轉動陀螺','陀螺立直時，紅藍兩道漆紋也跟著轉開。',[]],
    '40738104':['yeast','陶土蘑菇風鈴','搖動風鈴','三朵小蘑菇一前一後，響出柔和的和弦。',[72,76,79]]
  };
  const keyOf=id=>registry[id]?String(id):Object.keys(registry).find(k=>registry[k][0]===id);
  const storageKey='harbor.questKeepsake.';
  const memory=new Set();
  function has(id){
    const key=keyOf(id);if(!key)return false;
    if(memory.has(key))return true;
    try{return localStorage.getItem(storageKey+key)==='1';}catch{return false;}
  }
  const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const minus=(a,b)=>a.map((x,i)=>x-b[i]);
  const spin=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)];
  // The object and the interactive close-up use identical geometry and dimensions.
  function model(kind,seconds=0){
    const faces=[], lift=seconds?Math.sin(Math.min(seconds,3)/3*Math.PI):0;
    const phase=seconds*Math.PI*2, shake=lift*Math.sin(phase*1.6);
    const yaw=phase*(kind==='nuclei'?1.3:.5);
    const tri=(a,b,c,color)=>faces.push({p:[a,b,c],color});
    function surface(rows,color) {
      for(let k=1;k<rows.length;k++)for(let j=0;j<rows[k].length;j++){
        const next=(j+1)%rows[k].length,a=rows[k-1][j],b=rows[k][j],c=rows[k][next],d=rows[k-1][next];
        tri(a,b,c,color);tri(a,c,d,color);
      }
    }
    function ring(x,y,z,rx,rz,a,n=16){return Array.from({length:n},(_,i)=>{const q=i*tau/n;const [u,v]=spin(Math.cos(q)*rx,Math.sin(q)*rz,a);return [x+u,y,z+v]})}
    function turned(x,y,z,profile,color,angle=0,n=16){
      surface(profile.map(([h,r,s])=>ring(x,y+h,z,r,s??r,angle,n)),color);
    }
    function ball(x,y,z,rx,ry,rz,color,a=0){
      const p=Array.from({length:8},(_,k)=>{const v=k*Math.PI/7-Math.PI/2;return [ry*Math.sin(v),rx*Math.cos(v),rz*Math.cos(v)]});turned(x,y,z,p,color,a,14);
    }
    function beam(a,b,r,color,r2=r,n=8){
      const axis=unit(minus(b,a)),u=unit(cross(Math.abs(axis[1])>.8?[1,0,0]:[0,1,0],axis)),v=cross(axis,u);
      const rims=[a,b].map((p,j)=>Array.from({length:n},(_,i)=>p.map((val,k)=>val+(j?r2:r)*(u[k]*Math.cos(i*tau/n)+v[k]*Math.sin(i*tau/n)))));
      surface(rims,color);
      for(let i=0;i<n;i++){const j=(i+1)%n;tri(a,rims[0][j],rims[0][i],color);tri(b,rims[1][i],rims[1][j],color)}
    }
    function block(x,y,z,w,h,d,color){
      const corners=(yy)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*w/2,yy,z+v*d/2]);
      const low=corners(y-h/2),high=corners(y+h/2);
      surface([low,high],color);tri(high[0],high[1],high[2],color);tri(high[0],high[2],high[3],color);
      tri(low[0],low[2],low[1],color);tri(low[0],low[3],low[2],color);
    }
    function eye(x,y,z){ball(x,y,z,.014,.014,.01,ink)}
    function bird(x,y,z,size,col,flap=0){
      const pos=(u,v,w)=>[x+u*size,y+v*size,z+w*size];
      ball(...pos(-.03,0,0),.20*size,.11*size,.105*size,col);
      ball(...pos(.105,.10,0),.10*size,.102*size,.092*size,col);
      beam(pos(.182,.105,0),pos(.28,.09,0),.032*size,gold,0);
      for(const side of [-1,1]){
        ball(...pos(.145,.133,side*.069),.014*size,.014*size,.014*size,ink);
        tri(pos(.05,.045,side*.075),pos(-.18,.035+flap*.105,side*(.12+flap*.13)),pos(-.10,-.035,side*.09),'#7d684e');
      }
      tri(pos(-.16,.05,-.055),pos(-.34,.12,0),pos(-.16,.04,.055),col);
    }
    switch(kind){
      case 'cyto':{
        turned(0,0,0,[[0,.27,.17],[.03,.29,.18],[.145,.27,.17],[.15,0,0]],wood);
        for(const x of [-.045,.055])beam([x,.15,0],[x,.24,0],.009,gold);
        bird(0,.31+shake*.012,0,1,'#dda946',Math.abs(shake));
        beam([.25,.07,0],[.335,.07,0],.015,gold);ball(.345,.07,0,.018,.055,.024,gold);
        break;
      }
      case 'helix':{
        const beak=[.29,.325,0], neck=[.16,.32,0], back=[-.06,.13,0],chest=[.10,.08,0];
        tri(back,neck,chest,'#e2cdb1');tri(neck,beak,[.23,.36,0],'#ae583e');
        for(const side of [-1,1]){const tip=[-.14,.33+shake*.07,side*.29];tri(back,tip,chest,side>0?'#f3e9d1':'#d99979');tri(back,[-.3,.22,side*.055],chest,'#bd7664')}
        break;
      }
      case 'eye':{
        beam([0,0,0],[0,.62,0],.016,wood);const colors=['#d87357','#5a8b85','#e5b856','#65849a'];
        for(let i=0;i<4;i++){
          const a=i*tau/4+yaw,fan=(r,v,z)=>[r*Math.cos(v+a),.52+r*Math.sin(v+a),z];
          tri(fan(.015,0,.038),fan(.25,.28,.03),fan(.19,.99,.085),colors[i]);
          tri(fan(.02,0,.04),fan(.19,.99,.085),fan(.12,.09,.06),cream);
        }
        ball(0,.52,.085,.027,.027,.025,gold);break;
      }
      case 'lungs':{
        turned(0,.015,0,[[0,0],[0,.14],[.04,.17],[.075,.15],[.083,0]],ink);
        turned(0,.09,0,[[0,.105],[.04,.13],[.24,.10],[.31,.085]],lift>.13?'#f9d575':'#b59048',0,8);
        for(let j=0;j<4;j++){const x=Math.cos(j*tau/4+.8)*.13,z=Math.sin(j*tau/4+.8)*.13;beam([x,.075,z],[x*.85,.40,z*.85],.009,ink)}
        turned(0,.4,0,[[0,.155],[.055,.095],[.08,.05],[.09,0]],ink);
        for(let j=1;j<=10;j++){const p=a=>[Math.cos(a)*.105,.46+Math.sin(a)*.155,0];beam(p((j-1)*Math.PI/10),p(j*Math.PI/10),.009,gold)}
        break;
      }
      case 'renal':{
        turned(0,0,0,[[0,.21],[.025,.255],[.066,.25],[.072,.23],[.073,0]],gold);
        turned(0,.074,0,[[0,.222],[.005,.222],[.005,0]],cream);
        for(let i=0;i<24;i++){const a=tau*i/24;beam([.214*Math.cos(a),.081,.214*Math.sin(a)],[.185*Math.cos(a),.081,.185*Math.sin(a)],.0035,ink)}
        const d=.42+Math.sin(phase*2)*lift*1.2, point=(x,y,z)=>{const [a,b]=spin(x,z,d);return[a,y,b]};
        tri(point(0,.094,-.19),point(-.026,.093,0),point(.026,.093,0),'#b4473d');tri(point(0,.093,.18),point(.026,.094,0),point(-.026,.094,0),ink);ball(0,.098,0,.019,.012,.019,gold);break;
      }
      case 'plasma':{
        const dx=shake*.024;
        turned(dx,0,0,[[0,0,0],[.035,.18,.07],[.10,.265,.11],[.117,.26,.115],[.12,.227,.09],[.083,.10,.043]],wood);
        beam([dx,.06,0],[dx+shake*.03,.48,0],.012,wood);
        tri([dx,.454,0],[dx,.164,.012],[dx+.195,.16,.044],cream);
        tri([dx-.008,.37,0],[dx-.018,.16,.012],[dx-.16,.156,.02],'#bf6151');break;
      }
      case 'repair':{
        ball(0,.15,0,.14,.155,.13,cream);ball(0,.325,.01,.14,.12,.112,cream);
        for(const k of [-1,1]){tri([k*.03,.39,.025],[k*.12,.475,.018],[k*.12,.355,.04],cream);eye(k*.055,.34,.113)}
        ball(0,.31,.115,.024,.014,.014,'#a7655b');turned(0,.235,0,[[0,.11],[.025,.115]],'#ac503f');ball(0,.23,.12,.027,.032,.018,gold);
        ball(.15,.25+shake*.03,.055,.045,.095,.045,cream);ball(-.10,.10,.085,.043,.085,.05,cream);break;
      }
      case 'skin':{
        const a=[-.20,.115,.01], b=[.20,.265,.01];beam(a,b,.085,gold,.093,12);
        for(const t of [.06,.23,.86,.98]){const p=[a[0]+t*.40,a[1]+t*.15,.01];beam(p,[p[0]+.012,p[1]+.004,.01],.096,'#876347',.096,12)}
        const col=['#c75d55','#4c8990','#d5ad54','#809e67','#bc82a6','#6683ac'];
        for(let i=0;i<6;i++){const j=i*tau/6+yaw;
          ball(.209+Math.cos(j)*.022,.27+Math.sin(j)*.049,.01+Math.cos(j)*.053,.022,.023,.02,col[i]);}
        break;
      }
      case 'spectrum':{
        beam([0,0,0],[0,.37,0],.025,gold);
        const a=yaw+.38,p=(x,y,z)=>{const [u,v]=spin(x,z,a);return [u,y,v]};
        beam(p(-.28,.33,0),p(.3,.33,0),.009,ink);tri(p(.33,.33,0),p(.23,.375,0),p(.23,.285,0),gold);
        ball(...p(0,.423,0),.108,.068,.043,'#a66745',a);
        ball(...p(.089,.49,0),.05,.052,.043,'#a2493a',a);
        tri(p(-.09,.42,0),p(-.21,.51,0),p(-.14,.37,0),'#557b73');break;
      }
      case 'eco':{
        ball(0,.13,0,.20,.115,.12,'#ad8655');for(const k of [-1,1]){ball(.135,.20,k*.075,.057,.055,.047,'#ae895a');eye(.16,.215,k*.11);ball(-.105,.062,k*.11,.095,.05,.065,wood)}
        for(let i=0;i<8;i++){const x=-.135+i*.034;beam([x,.209,-.054],[x,.212,.055],.008,'#695741')}
        const x=.14*shake;beam([x-.20,.269,.06],[x+.16,.303,.10],.014,wood,.024);break;
      }
      case 'clock':{
        block(0,.28,0,.29,.33,.15,wood);
        tri([-.19,.405,.09],[.19,.405,.09],[0,.545,.09],'#86624b');
        beam([-.197,.39,.09],[0,.55,.09],.022,ink);beam([0,.55,.09],[.197,.39,.09],.022,ink);
        ball(0,.24,.083,.095,.095,.012,cream);beam([0,.24,.10],[.044,.265,.10],.008,ink);beam([0,.24,.10],[0,.30,.10],.008,ink);
        block(0,.376,.087,.09,.077,.013,ink);bird(0,.37,.09+lift*.07,.30,'#d7ae61',lift);const swing=.05*Math.sin(phase)*lift;
        beam([0,.13,0],[swing,.027,0],.008,gold);ball(swing,.028,0,.035,.026,.012,gold);break;
      }
      case 'nuclei':{
        turned(0,.015,0,[[0,.009],[.05,.023],[.19,.164],[.235,.178],[.26,.145],[.28,.06],[.283,0]],wood);
        turned(0,.190,0,[[0,.154],[.019,.174]],'#b95347');turned(0,.233,0,[[0,.18],[.014,.169]],'#476f86');
        beam([0,.28,0],[0,.41,0],.023,gold);
        for(let j=0;j<4;j++){const a=j*tau/4+yaw;ball(.168*Math.cos(a),.227,.168*Math.sin(a),.012,.015,.012,cream)}
        break;
      }
      case 'yeast':{
        beam([-.23,.64,0],[.23,.64,0],.017,wood);for(let j=0;j<3;j++){
          const x=(j-1)*.15,y=.24+(j%2)*.08,dx=lift*Math.sin(phase+j)*.045;
          beam([x,.635,0],[x+dx,y+.075,0],.004,ink);
          turned(x+dx,y,0,[[0,.078],[.025,.074],[.065,.051],[.081,.012],[.083,0]],['#c77561','#b29062','#838f70'][j]);
          beam([x+dx,y+.013,0],[x+dx,y-.075,0],.013,cream);ball(x+dx,y-.072,0,.018,.018,.018,gold);
        }
        for(const x of [-.24,.24])beam([x,0,0],[x,.64,0],.018,wood);break;
      }
    }
    return faces;
  }
  function emitModel(api,entry,x,y,z){
    const materials=new Map();
    for(const face of model(entry[0])){
      let m=materials.get(face.color);
      if(!m){m={p:[],indices:[]};materials.set(face.color,m)}
      const base=m.p.length/3;
      for(const [a,b,c] of face.p)m.p.push(x+a*1.45,y+b*1.45,z+c*1.45);
      // Both render paths draw thin surfaces from either side.
      m.indices.push(base,base+1,base+2);
    }
    for(const [color,{p,indices}] of materials)api.mesh(p,indices,color,{material:color===gold?'metal':'stone'});
  }
  function build(api,id,spot){
    const key=keyOf(id),entry=registry[key];if(!entry||!spot)return;
    const {x,z,y=0}=spot, table=y+.60;
    const stand={material:'wood',collision:false};
    api.box(x,table-.033,z,.85,.066,.62,'#866c50',stand);
    for(const xx of [-.31,.31])for(const zz of [-.21,.21])api.box(x+xx,y+.28,z+zz,.052,.56,.052,'#6d5948',{material:'wood',collision:true});
    api.box(x,table-.095,z,.72,.075,.46,'#8d6e4e',stand);
    api.beginObject?.(6);emitModel(api,entry,x,table,z);api.endObject?.();
    api.secret?.(6,x,z,()=>discover(key));
  }
  const viewport={w:460,h:210};
  function draw(canvas,entry,t){
    // Painter's projection retains modeled surfaces and makes the mechanism legible.
    const zoom=entry[0]==='yeast'?219:255,canvasScale=canvas.width/viewport.w;
    const tilt=-.34,ca=Math.cos(tilt),sa=Math.sin(tilt);
    const project=([x,y,z])=>{const [xx,zz]=spin(x,z,-.46);
      return[viewport.w/2+xx*zoom,viewport.h*.79-(y*ca+zz*sa)*zoom,zz*ca-y*sa]};
    const context=canvas.getContext('2d');context.setTransform(canvasScale,0,0,canvasScale,0,0);
    context.clearRect(0,0,viewport.w,viewport.h);
    for(let i=0;i<7;i++){context.beginPath();context.ellipse(230,166,57-i*5,11-i,0,0,tau);context.fillStyle='rgba(64,57,35,.035)';context.fill()}
    const polygons=model(entry[0],t).map(({p,color})=>{
      const points=p.map(project),n=unit(cross(minus(p[1],p[0]),minus(p[2],p[0])));
      const shade=.80+.22*Math.max(0,n[1]*.74-n[0]*.37+n[2]*.42);
      const hex=parseInt(color.slice(1),16);
      return{points,depth:points.reduce((s,q)=>s+q[2]/3,0),
        color:'rgb('+[hex>>16,(hex>>8)&255,hex&255].map(v=>Math.round(v*shade)).join(',')+')'};
    }).sort((a,b)=>a.depth-b.depth);
    for(const polygon of polygons){
      context.beginPath();polygon.points.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));context.closePath();context.fillStyle=polygon.color;context.fill();
    }
  }
  function discover(id){
    const key=keyOf(id),entry=registry[key];
    if(!entry||document.querySelector('dialog[open]'))return;
    const first=!has(key);
    memory.add(key);try{localStorage.setItem(storageKey+key,'1');}catch{}
    const dialog=document.createElement('dialog');
    dialog.setAttribute('aria-label',entry[1]);
    dialog.style.cssText='width:min(364px,90vw);max-height:88dvh;padding:16px 20px 18px;background:#fbf6e9;border:1px solid #948067';
    const title=document.createElement('h2');title.textContent=entry[1];title.style.marginBottom='0';
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');canvas.width=690;canvas.height=315;
    canvas.style.cssText='position:static;display:block;width:100%;height:auto;margin:0';
    const text=document.createElement('p');text.setAttribute('role','status');text.textContent=entry[3];
    const controls=document.createElement('div');controls.style.cssText='display:flex;gap:10px;align-items:stretch;flex-wrap:wrap';
    const action=document.createElement('button');action.type='button';action.className='choice';action.style.cssText='width:auto;flex:auto;text-align:center';action.textContent=entry[2];
    const close=document.createElement('button');close.type='button';close.className='choice';close.style.cssText='width:auto;flex:auto;text-align:center';close.textContent='繼續探索';close.onclick=()=>dialog.close();
    controls.append(action,close);dialog.append(title,canvas,text,controls);document.body.append(dialog);
    let frame,lastPaint=-100,start=0;
    const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function animate(now){
      if(!dialog.open)return;
      const elapsed=Math.min(3,(now-start)/1000);
      if(now-lastPaint>48||elapsed>=3){draw(canvas,entry,elapsed);lastPaint=now}
      if(elapsed<3)frame=requestAnimationFrame(animate);
    }
    function play(){cancelAnimationFrame(frame);window.questAudio?.motif(entry[4]);start=performance.now();lastPaint=-100;
      if(reduce)draw(canvas,entry,.56);else frame=requestAnimationFrame(animate)}
    action.onclick=play;dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);dialog.remove()},{once:true});
    dialog.showModal();close.focus();play();
    window.dispatchEvent(new CustomEvent('harbor-secret',{detail:{id:key,name:entry[1],first}}));
  }
  window.buildQuestSecret=build;
  window.questSecrets={has,count:()=>Object.keys(registry).filter(has).length};
})();
