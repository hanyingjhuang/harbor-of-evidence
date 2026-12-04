// Near-ground detail is built in batches by pigment. Nothing here obstructs routes.
window.dressQuestLandscape=function(api,p) {
  const {cfg,biome}=p,batches=new Map();
  let seed=Number(p.id);
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function face(a,b,c,color,kind='stone'){
    const key=kind+color;
    if(!batches.has(key))batches.set(key,{v:[],i:[],color,kind});
    const batch=batches.get(key),i=batch.v.length/3;
    batch.v.push(...a,...b,...c);batch.i.push(i,i+1,i+2);
  }
  const lush=['hill','rainforest','orchard','terraces','estuary'].includes(biome);
  const dry=['dunes','canyon','alpine'].includes(biome);
  const grass=biome==='estuary'?['#677b47','#929c64','#899461']:biome==='rainforest'?['#486c47','#628056','#799258']:['#707c4e','#91a56b','#a3a16c'];
  const shale=biome==='canyon'?['#995e45','#b97d56','#bd8e65','#d6a87c']:['#88857c','#a69d8d','#bab1a1','#98988d'];
  function shard(x,y,z,r){
    const a=rand()*6.28,tip=[x+r*.15,y+r*(.32+rand()*.46),z-r*.07],ring=[];
    for(let i=0;i<6;i++){const t=a+i*1.047;
      ring.push([x+Math.cos(t)*r*(.67+.48*rand()),y+r*.08,z+Math.sin(t)*r*(.48+.27*rand())]);}
    const col=shale[Math.floor(rand()*4)];
    for(let i=0;i<6;i++)face(ring[(i+1)%6],tip,ring[i],col);
  }
  function grassClump(x,z,h,reed=false){
    for(let j=0;j<(reed?9:13);j++){
      const a=rand()*6.28,c=Math.cos(a),s=Math.sin(a),r=.15*rand(),bx=x+c*r,bz=z+s*r,
        height=h*(.45+.55*rand()),lean=h*(reed?.17:.56)*rand(),w=height*(reed?.035:.07),col=grass[j%3];
      const l=[bx-s*w,.012,bz+c*w],rr=[bx+s*w,.012,bz-c*w],mid=[bx+c*lean*.27,height*.64,bz+s*lean*.27];
      const ml=[mid[0]-s*w*.68,mid[1],mid[2]+c*w*.68],mr=[mid[0]+s*w*.68,mid[1],mid[2]-c*w*.68];
      face(l,rr,mr,col,'leaf');face(l,mr,ml,col,'leaf');face(ml,mr,[bx+c*lean,height,bz+s*lean],col,'leaf');
    }
  }
  function segmentDistance(x,z,a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
    return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  }
  function exposed(x,z){
    if(p.rooms.some(r=>x>r.minX-.28&&x<r.maxX+.28&&z>r.minZ-.28&&z<r.maxZ+.28))return false;
    return !(cfg.channels||[]).some(([axis,v,w])=>Math.abs((axis==='x'?x:z)-v)<w*.5+.18);
  }
  for(let i=0;i<420;i++){
    const x=rand()*49-24.5,z=rand()*35.8-17.9;if(!exposed(x,z))continue;
    const path=cfg.path.some((a,j)=>j&&segmentDistance(x,z,cfg.path[j-1],a)<1.49);
    const verge=cfg.green.some(([gx,gz])=>Math.hypot(gx-x,gz-z)<3.6);
    if((lush||verge)&&!path&&rand()<(lush?.83:.40))grassClump(x,z,.13+rand()*(biome==='rainforest'?.65:.38));
    if(dry||lush&&!path&&rand()<.24)for(let j=0;j<3;j++)shard(x+rand()*.32,.016,z+rand()*.32,(path?.030:.073)*(.4+rand()));
    if(!lush&&!dry&&verge&&rand()<.48){
      const r=.04+rand()*.06,a=rand()*6.28;face([x-r,.014,z],[x,.031,z+r*.40],[x+r*Math.cos(a),.014,z+r*Math.sin(a)],'#a28e68','leaf');
    }
  }
  if(biome==='estuary')for(const [axis,v,w,bridges] of cfg.channels||[]){
    for(let i=0;i<100;i++){const along=rand()*33-16.5;if(bridges.some(b=>Math.abs(b-along)<2.1))continue;
      const side=i%2?1:-1,across=v+side*(w*.5+.23+.40*rand());grassClump(axis==='x'?across:along,axis==='x'?along:across,.46+rand()*.57,true);}
  }
  // Naturally fractured layered formations with asymmetrical ledges and bluff faces.
  function bluff(x,z,w,h,d){
    const count=13,jitter=Array.from({length:count},()=>.80+rand()*.35),phase=rand()*3,tiers=[[0,1.12],[.22,.96],[.30,.91],[.43,.86],[.49,.92],[.63,.80],[.81,.73],[.89,.77],[1,.65]];
    let prev;
    for(const [band,[f,r]] of tiers.entries()){
      const ring=[];
      for(let j=0;j<count;j++){
        const a=phase+j*Math.PI*2/count,rr=jitter[j]*r;
        ring.push([x+Math.cos(a)*w*rr+f*w*.10,h*f+rand()*.14-.7,z+Math.sin(a)*d*rr]);
      }
      if(prev)for(let j=0;j<count;j++){const k=(j+1)%count,col=shale[(band+(j%5===0?1:0))%4];face(prev[j],ring[j],prev[k],col);face(prev[k],ring[j],ring[k],col);}
      if(band===tiers.length-1)for(let j=1;j<count-1;j++)face(ring[0],ring[j+1],ring[j],shale[2]);
      prev=ring;
    }
  }
  if(biome==='canyon')for(let i=0;i<20;i++){const a=i*.314+rand()*.09,r=40+rand()*29;bluff(Math.cos(a)*r,Math.sin(a)*r,4+rand()*6,8+rand()*9,3.4+rand()*5);}
  if(biome==='alpine')for(let i=0;i<36;i++){
    const a=i*.175,r=58+rand()*20,x=r*Math.cos(a),z=r*Math.sin(a),h=14+rand()*26,peak=[x+rand()*4,h,z],w=8+rand()*13;
    const base=[],snow=[];for(let j=0;j<9;j++){const b=j*.698;const v=[x+w*Math.cos(b),2+rand()*2,z+w*Math.sin(b)];base.push(v);const f=.51+rand()*.28;snow.push(v.map((q,k)=>q+(peak[k]-q)*f));}
    for(let j=0;j<9;j++){const k=(j+1)%9;face(base[j],snow[j],base[k],'#7c8687');face(base[k],snow[j],snow[k],'#859496');face(snow[j],peak,snow[k],j%3?'#d7dcda':'#b9c6c8');}
  }
  for(const b of batches.values())api.mesh(b.v,b.i,b.color,{material:b.kind,wind:b.kind==='leaf'});
};
