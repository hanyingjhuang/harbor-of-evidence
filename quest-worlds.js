// Thirteen separate research settings. A room is [cx,cz,width,depth,quarterTurns,style,name].
// Letters on station definitions refer to local coordinates in a single interior.
// Every outdoor route, bridge, courtyard and building site is specified per map.
(() => {
  'use strict';
  const TAU=2*Math.PI,P=Math.PI;
  const worlds={
    '11287972':{
      name:'磚拱血液病研究院',biome:'city',scene:'arcade',ground:'#b6a294',edge:'#9a8d80',sky:'#a1aca9',
      rooms:[[-13,-7,13,9,1,'brick','血液門診'],[11,-8.7,15,8,0,'industrial','染色體檢驗所']],
      spawn:[-6,11],hero:[-1,2.1],nodes:['A0',[4.1,6.7,.8],'B1','A2','B2',[14,9,-1.7]],
      path:[[-7,16],[-6,7],[1,6],[2,-1],[8,-2],[12,-4]],step:[-20,9],bench:[[-9,4,0],[7,8,1]],secret:[18.7,11],green:[[-22,-1],[-20,14],[-2,-14],[21,12]],
      barriers:[[-11,1,8,1.1],[14,2,8,.8]],features:[[-2,-10],[17,2.4],[-20,6]]
    },
    '30209399':{
      name:'雙螺旋科學圖書館',biome:'library',scene:'stacks',ground:'#b2acb4',edge:'#9c949e',sky:'#b0aabb',
      rooms:[[-4,-10.5,21,9,0,'library','遺傳閱讀室'],[16,3,13,9,3,'gable','變異功能工坊']],
      spawn:[-15,11],hero:[-6,2.5],nodes:['A0','A1',[5.6,4.2,-.5],[-14.2,2.3,0],'B2','B1'],
      path:[[-19,13],[-11,7],[-6,5],[2,5],[6,-1],[4,-6]],step:[-20,-4],bench:[[-8.5,8,0],[7.4,11,3]],secret:[-19.5,5.5],green:[[-22,12],[-17,-13],[5.5,-15],[21,12]],
      barriers:[[-10,-1,3.9,.65],[-.7,-1,3.9,.65]],features:[[-1,10],[7,-10],[-17,-2]]
    },
    '5279523':{
      name:'山麓視覺觀測園',biome:'hill',scene:'observatory',ground:'#c5b995',edge:'#a5a58a',sky:'#9cafaa',
      rooms:[[-12,3.5,12,9,1,'dome','兒童眼科診間'],[8,-10,13,9,0,'timber','視覺遺傳研究室']],
      spawn:[9,11.5],hero:[1.4,2.2],nodes:['A0',[-3,-4,-1],'B1','A2',[15,2.3,.1],[-10,12,1.4]],
      path:[[12,15],[8,9],[3,6],[-2,3],[-5,-2],[2,-5],[7,-5]],step:[19,9],bench:[[-3.5,9,0],[15,-4,0]],secret:[-20,-2.7],green:[[-20,10],[-17,-9],[-1,-13],[19,14]],
      barriers:[[-6,-8,3.4,1.4],[6,4.5,1.0,4.5]],features:[[-15,-8],[16,10.5],[-1,12]]
    },
    '28445469':{
      name:'雲脊胸腔影像站',biome:'alpine',scene:'summit',ground:'#a8aaa6',edge:'#979e98',sky:'#a8b9c2',
      rooms:[[-14,-6.4,14,8,1,'alpine','山脊影像中心'],[11.8,7.7,14,8,3,'steel','追蹤檢驗站']],
      channels:[['x',-.4,3.2,[-10,6.5],'gorge']],spawn:[-11.8,9.9],hero:[-8,4.6],nodes:[[-16,6.3,.8],'A1','B0','A2','B2',[14,-9,-1]],
      path:[[-17,13],[-12,6.5],[-5,6.5],[4,6.5],[6,4],[6,-7],[1,-10],[-7,-10]],step:[19,-5],bench:[[-9,10,0],[16,-2,1]],secret:[-17.8,13.0],green:[[-22,-11],[-20,13],[20,13],[10,-15]],
      barriers:[],features:[[-12,-14],[8,-7],[21,-10]]
    },
    '22397650':{
      name:'紅岩分區病理峽谷',biome:'canyon',scene:'strata',ground:'#bd987b',edge:'#a27c60',sky:'#bbac91',
      rooms:[[-13,-9.9,14,8,0,'adobe','岩壁病理室'],[12,8.1,12,8,2,'stone','分區定序庫']],
      channels:[['z',-.5,3.3,[-15,6.8],'gorge']],spawn:[-3.2,12],hero:[-6,6],nodes:[[-14.6,8.7,0],'A0','B0','A2','B2',[14.7,-7.1,-.5]],
      path:[[-4,15],[-7,9],[-14,6],[-15,1],[-15,-5],[0,-5],[6.8,-2],[6.8,5]],step:[20,-9],bench:[[-1,6,0],[1,-8,0]],secret:[-20.4,8.5],green:[[-20,12],[-20,-15],[19,-13],[18,13]],
      barriers:[[-4,-11,2.1,4.0]],features:[[1,-13],[-19,7],[21,0]]
    },
    '22722843':{
      name:'三汊濕地檢體航站',biome:'estuary',scene:'delta',ground:'#9aa998',edge:'#819b86',sky:'#a1bdc2',
      rooms:[[-17,-6.2,10,8,0,'boathouse','河岸追蹤診間'],[15,-7.5,12,8,0,'wharf','液態檢體實驗室']],
      channels:[['x',-7.0,3.15,[-8,9.5],'water'],['x',5.1,3.5,[-10,4.5],'water']],spawn:[-17,10.6],hero:[-1.1,4.0],nodes:['A0',[-1.4,-4.5,0],'B0','A2','B2',[15,9,.8]],
      path:[[-17,14],[-14,9.5],[-2,9.5],[-1,4.5],[12,4.5],[14,-3]],step:[20.7,3.8],bench:[[-15,4,0],[.8,12,0]],secret:[19.6,13.0],green:[[-21,13],[-21,1],[1,-13],[20,12]],
      barriers:[],features:[[-17,2],[-1.5,-10],[17,13]]
    },
    '28596308':{
      name:'霧林免疫病理溫室',biome:'rainforest',scene:'fern',ground:'#a5ac91',edge:'#819777',sky:'#9eae9d',
      rooms:[[-12,-9,16,9,0,'greenhouse','森林病理門診'],[13,-1.5,14,8,3,'conservatory','免疫病理閱片室']],
      spawn:[-9.3,11.5],hero:[-.3,2],nodes:[[-11.5,2.3,.5],'A1','B0',[-15.6,8.6,.3],'B2',[7,11.5,0]],
      path:[[-13,15],[-9,8],[-6,6],[-1,6],[3,2],[7,-1]],step:[17,10],bench:[[-5,4.3,1],[7.7,6.8,0]],secret:[-19.3,12.6],green:[[-21,13],[-21,-4],[-3,-13],[18,12]],
      barriers:[[-4,9,3.5,1.3],[4,-6,2.1,3.4]],features:[[-15,5],[3.4,12],[-1,-8]]
    },
    '24265155':{
      name:'沙丘皮膚光學營地',biome:'dunes',scene:'solar',ground:'#d0b58b',edge:'#c1a584',sky:'#c9bba6',
      rooms:[[-15,1.2,12,8,1,'canvas','遮光皮膚診間'],[8,-10.8,15,8,0,'solar','偏光影像工坊']],
      spawn:[7.2,11.2],hero:[1.6,3],nodes:['A0',[-6.7,-7.1,0],[13,4.8,-.2],'A2','B2','B1'],
      path:[[12,15],[6,9],[1,7],[-5,4],[-8,1],[-6,-4],[7,-4]],step:[18,10],bench:[[-2,9,0],[16,-4,1]],secret:[-18,-8.7],green:[[-21,10],[-18,-14],[-1,-15],[21,13]],
      barriers:[[-8,10,5.4,.68]],features:[[-13,-9],[14,1.0],[2,12]]
    },
    '27811275':{
      name:'貨運支線暴露調查所',biome:'railyard',scene:'rail',ground:'#a79d8e',edge:'#948b80',sky:'#a9b0b1',
      rooms:[[-4,-10.8,22,7,0,'depot','貨運站調查室'],[16.7,6.6,9,9,3,'signal','號誌分析樓']],
      spawn:[-15.8,10.8],hero:[-6.4,3.3],nodes:[[-14.6,3,.44],'A1','B0','A2',[6.0,6.8,0],[-2,10.8,1]],
      path:[[-19,14],[-14,9],[-8,8],[4,8],[11,5],[10,-4],[-6,-5]],step:[-20,-3],bench:[[-9,10,0],[7,-3.5,0]],secret:[18,-5.0],green:[[-21,13],[-19,-14],[8,-15],[20,13]],
      barriers:[[-3.4,-.5,13.0,.67],[15,-2.7,5,.7]],features:[[-6.0,-1.9],[19,-8],[-18,2]]
    },
    '29180633':{
      name:'梯田演化生態野站',biome:'terraces',scene:'terrace',ground:'#adb791',edge:'#90a27a',sky:'#a8b7a0',
      rooms:[[-12.8,-9.5,13,8,0,'barn','野站研究門診'],[13.6,6.8,13,8,3,'timber','族群模型室']],
      channels:[['z',-.7,2.0,[-14,2.6,14],'water']],spawn:[-8,11.3],hero:[-4,5.2],nodes:[[-14,7.8,.3],'A1','B0','A2','B2',[14,-8.4,-.9]],
      path:[[-15,14],[-8,10],[-3,8],[2.6,4],[2.6,-5],[-4,-5],[-10,-4]],step:[20,-7],bench:[[-4,10,0],[7,-6,0]],secret:[-20,10.3],green:[[-21,14],[-20,-12],[4,-14],[20,12]],
      barriers:[[-8,4.5,3.3,.8]],features:[[-16,2],[5.4,-12],[18,-11.5]]
    },
    '19073976':{
      name:'長期追蹤鐘樓書院',biome:'cloister',scene:'cloister',ground:'#b5ab97',edge:'#9c998a',sky:'#b5b8ad',
      rooms:[[-14,-1.1,15,8,1,'cloister','家族追蹤門診'],[6,-10.5,17,8,0,'archive','年度典藏室']],
      spawn:[7.3,10.8],hero:[0,1],nodes:['A0','A1',[13.2,3.1,.4],[-2,7.8,0],'B2',[-11,11,.8]],
      path:[[10,15],[6,8],[-1,6],[-6,3],[-7,-3],[4,-4]],step:[18,9.4],bench:[[-4,10,0],[5,-2,1]],secret:[-19,7.0],green:[[-22,12],[-21,-11],[-2,-15],[20,12]],
      barriers:[[-3.5,-1.5,1.1,3],[3.3,3.6,1.1,3]],features:[[17,-8],[-12,11],[-4,-12]]
    },
    '21399628':{
      name:'單核分流潔淨研究中心',biome:'cleanroom',scene:'clean',ground:'#a7afb2',edge:'#91a0a2',sky:'#9eaabb',
      rooms:[[0,-10.4,20,8,0,'cleanroom','單核影像會診室'],[-16,4.5,14,8,1,'module','微流體分選室']],
      spawn:[11.6,11.4],hero:[5.3,3.1],nodes:[[12,4.2,-.18],'A0','B1','A2','B2',[-5.7,9,1.3]],
      path:[[16,14],[10,8],[4,8],[0,4],[-6,4],[-9,4],[-6,-4],[0,-5]],step:[20,-6.8],bench:[[2,10,0],[13,-4,0]],secret:[-18.7,-6.5],green:[[-20,13],[-20,-11],[11,-14],[20,12]],
      barriers:[[2,-2,5.5,.7],[-3,1.2,3.1,.7]],features:[[16,-10],[-5,13],[-17,-10]]
    },
    '40738104':{
      name:'果園酵母遺傳聚落',biome:'orchard',scene:'orchard',ground:'#b5aa88',edge:'#98a07b',sky:'#a5b29f',
      rooms:[[-12,1.8,13,9,1,'cottage','果園遺傳會客室'],[10,-9.1,15,9,0,'greenhouse','酵母表型工坊']],
      spawn:[5.1,11.3],hero:[.2,4.1],nodes:[[-8,10.2,.55],'A1','B0','A2','B2',[15.0,6.6,-.8]],
      path:[[8,15],[5,9],[0,7],[-5,4],[-5.3,0],[-2,-3],[9,-3]],step:[19,11],bench:[[-3,12,0],[16,.4,1]],secret:[-19.7,12.4],green:[[-21,11],[-20,-12],[-4,-11],[19,1]],
      barriers:[],features:[[-12,-10],[11,11],[21,-5]]
    }
  };
  const arrivalViews={
    city:[-2,-9.1],library:[1.2,3.0],hill:[-11.5,5.6],alpine:[-1.8,-7.8],
    canyon:[4.8,-3.0],estuary:[-3.3,4.4],rainforest:[-10.3,-4.4],dunes:[12.7,-.5],
    railyard:[-6,-1.9],terraces:[-14.1,2.6],cloister:[16.8,-7.6],
    cleanroom:[3.8,-8.3],orchard:[-8.4,-5.6]
  };
  const rPoint=(r,x,z)=>({x:r.x+x*Math.cos(r.yaw)+z*Math.sin(r.yaw),z:r.z-x*Math.sin(r.yaw)+z*Math.cos(r.yaw)});
  const coords=a=>({x:a[0],z:a[1]});
  function planFor(id){
    const cfg=worlds[id]||worlds['11287972'];
    const rooms=cfg.rooms.map(([x,z,w,d,q,style,name],i)=>{
      const yaw=q*P/2,room={id:i?'lab':'clinic',name,x,z,w,d,yaw,q,style};
      const sx=(q%2?d:w)/2,sz=(q%2?w:d)/2;
      return {...room,minX:x-sx,maxX:x+sx,minZ:z-sz,maxZ:z+sz,door:rPoint(room,0,d/2)};
    });
    const stations=cfg.nodes.map((node,i)=>{
      let x,z,room='',heading=0,route=[],targetSurface;
      const item=i===3||i===4;
      if(typeof node==='string'){
        const r=rooms[node[0]==='A'?0:1],slot=Number(node[1]);
        const lx=slot===0?-r.w*.24:slot===1?r.w*.24:0;
        const lz=slot===2?-r.d*.18:0;
        ({x,z}=rPoint(r,lx,lz));room=r.id;heading=r.yaw+Math.PI;
        if(item)targetSurface=rPoint(r,lx,lz-.94);
        else {
          const a=slot===0?1:-1;
          const points=[[lx,lz],[lx+a*.80,lz+1.05],[lx+a*1.25,lz-.79],[lx-a*.45,lz-.86]];
          const actions=i===0?['read','look','write','scan']:i===2?['inspect','type','scan','annotate']:['annotate','read','type','look'];
          route=points.map(([xx,zz],j)=>{const p=rPoint(r,xx,zz),f=rPoint(r,xx,zz-1.5);return {...p,wait:5+j,action:actions[j],focus:[f.x,f.z]};});
        }
      }else{
        [x,z,heading]=node;
        if(item)targetSurface={x:x-.94*Math.sin(heading),z:z-.94*Math.cos(heading)};
        else{const actions=i===0?['read','look','read','scan']:['scan','annotate','look','write'];
          route=[[0,0],[.75,.55],[1.30,-.40],[-.30,-.72]].map(([dx,dz],j)=>({x:x+dx,z:z+dz,wait:4+j,action:actions[j],focus:[x+dx+Math.sin(heading)*1.6,z+dz+Math.cos(heading)*1.6]}));
        }
      }
      return {i,x,z,heading,room,route,targetSurface,type:item?'item':'person'};
    });
    const nearWild={city:[-3,8],library:[-11,10],hill:[5.5,9.2],alpine:[-9.3,7.6],canyon:[-4.9,10.6],estuary:[-14,8.0],rainforest:[-7.5,9.2],dunes:[4.7,9.4],railyard:[-13.1,8.7],terraces:[-7.1,8.7],cloister:[4.8,9.3],cleanroom:[9.0,9.7],orchard:[3.4,9.1]};const [gx,gz]=nearWild[cfg.biome];
    return {id:String(id||'11287972'),theme:window.getHarborTheme?.(id),name:cfg.name,biome:cfg.biome,scene:cfg.scene,spawn:coords(cfg.spawn),viewTarget:coords(arrivalViews[cfg.biome]),hero:coords(cfg.hero),rooms,stations,
      secret:{...coords(cfg.secret),y:0},wildlife:[{x:gx,z:gz,kind:'ground'},{x:cfg.hero[0]+3.8,z:cfg.hero[1]+2.2,kind:'flight'}],cfg};
  }
  window.harborQuestSetup=planFor;
  // All forms are rendered as actual world-space geometry; local coordinates
  // are a convenience for oriented architecture and furnishings.
  function drawing(api,cx=0,cz=0,angle=0) {
    const co=Math.cos(angle),si=Math.sin(angle);
    const at=(x,y,z)=>[cx+x*co+z*si,y,cz-x*si+z*co];
    const box=(x,y,z,w,h,d,c,material='stone',opt={})=>api.box(...at(x,y,z),w,h,d,c,{material,...opt,ry:angle+(opt.ry||0)});
    const can=(x,y,z,rb,rt,h,c,material='metal',opt={})=>api.cone(...at(x,y,z),rb,rt,h,c,{material,segments:18,...opt});
    const ell=(x,y,z,rx,ry,rz,c,material='stone',opt={})=>api.ellipsoid(...at(x,y,z),rx,ry,rz,c,{material,segments:14,rings:8,...opt,ry:angle});
    const mesh=(v,idx,c,m='stone',opt={})=>api.mesh(v.flatMap(p=>at(...p)),idx,c,{material:m,...opt});
    function rod(a,b,r,c,m='metal',r2=r,opt={}){
      const d=b.map((x,k)=>x-a[k]),l=Math.hypot(...d);if(!l)return;
      const n=d.map(x=>x/l),tmp=Math.abs(n[1])>.9?[0,n[2],-n[1]]:[n[2],0,-n[0]],u=tmp.map(v=>v/Math.hypot(...tmp)),v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
      const pts=[],ind=[],count=r>.053?9:6;
      for(const [p,rr] of [[a,r],[b,r2]])for(let j=0;j<count;j++){
        const q=j*TAU/count;pts.push(p.map((x,k)=>x+rr*(Math.cos(q)*u[k]+Math.sin(q)*v[k])));
      }
      for(let i=0;i<count;i++){const j=(i+1)%count;ind.push(i,j,i+count,j,j+count,i+count);}
      mesh(pts,ind,c,m,opt);
    }
    function line(pts,r,c,m='metal',opt={}){for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,m,r,opt);}
    const quad=(a,b,c,d,t,m='stone',opt={})=>mesh([a,b,c,d],[0,1,2,0,2,3],t,m,opt);
    const bar=(x1,z1,x2,z2,y,h,w,col,material='stone',extra={})=>{
      const dx=x2-x1,dz=z2-z1;box((x1+x2)/2,y,(z1+z2)/2,w,h,Math.hypot(dx,dz),col,material,{...extra,ry:Math.atan2(dx,dz)});
    };
    return {at,box,can,ell,mesh,rod,line,quad,bar};
  }
  function seeded(n){let s=n>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
  const colorMix=(a,b,t)=>{const v=(x,i)=>parseInt(x.slice(1+i*2,3+i*2),16);return '#'+[0,1,2].map(i=>Math.round(v(a,i)*(1-t)+v(b,i)*t).toString(16).padStart(2,'0')).join('');};
  function carveFloor(g,p) {
    const cfg=p.cfg,ch=cfg.channels||[],xs=[-26,26],zs=[-19,19];
    for(const [axis,v,w] of ch){const cuts=axis==='x'?xs:zs;cuts.push(v-w/2,v+w/2);}
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    const inWater=(x,z)=>ch.some(([a,v,w])=>Math.abs((a==='x'?x:z)-v)<w/2-.002);
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x=(xs[i]+xs[i-1])/2,z=(zs[j]+zs[j-1])/2;
      if(!inWater(x,z))g.box(x,-.49,z,xs[i]-xs[i-1],.976,zs[j]-zs[j-1],cfg.ground,'ground');
    }
    const t=p.theme;
    for(const [axis,c,w,bridges,kind] of ch){
      const vert=axis==='x',lo=vert?-18.9:-25.9,hi=vert?18.9:25.9;
      const trans=(u,v)=>vert?[c+u,v]:[v,c+u];
      const make=(u,v,y,a,b,h,col,mat,coll=false)=>{const [x,z]=trans(u,v);g.box(x,y,z,vert?a:b,h,vert?b:a,col,mat,{collision:coll});};
      make(0,(lo+hi)/2,kind==='water'?-.43:-1.34,w,hi-lo,.10,kind==='water'?'#598d8b':'#87756b',kind==='water'?'water':'ground');
      for(const side of [-1,1]){
        const cuts=[lo,...bridges.flatMap(v=>[v-1.65,v+1.65]),hi].sort((a,b)=>a-b);
        for(let i=1;i<cuts.length;i++){
          const v=(cuts[i]+cuts[i-1])/2,len=cuts[i]-cuts[i-1];if(bridges.some(b=>Math.abs(b-v)<1.60))continue;
          make(side*(w/2+.06),v,.25,.19,len,.5,kind==='water'?'#798d80':'#aa927d','stone',true);
          make(side*(w/2+.056),v,.72,.065,len,.069,t.metal,'metal');
          for(let k=0;k<=Math.floor(len/2);k++)make(side*(w/2+.056),cuts[i-1]+.15+Math.min(len-.25,k*2),.50,.053,.061,.44,t.metal,'metal');
        }
      }
      for(const b of bridges){
        make(0,b,.032,w+.46,3.22,.063,'#9b886c','wood');
        for(let k=-w/2;k<=w/2;k+=.23)make(k,b,.067,.014,3.18,.005,'#736e60','wood');
        for(const s of [-1,1]){const at=b+s*1.59;
          make(0,at,.91,w+.48,.053,.062,t.metal,'metal');
          make(0,at,.44,w+.48,.07,.74,t.dark,'metal',true);
          for(let u=-w/2;u<w/2+.1;u+=1.0)make(u,at,.51,.055,.077,.93,t.metal,'metal');
        }
      }
    }
    // No path surface spans an unbridged void.
    const path=cfg.path;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[xx,zz]=path[i],len=Math.hypot(xx-x,zz-z),n=Math.ceil(len/.72);
      for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n,m=(a+b)/2;
        if(inWater(x+(xx-x)*m,z+(zz-z)*m))continue;
        const ang=Math.atan2(xx-x,zz-z);g.box(x+(xx-x)*m,.010,z+(zz-z)*m,2.75,.014,len/n+.015,colorMix(cfg.ground,t.light,.34),'stone',{ry:ang});
        if(j%2===0)g.box(x+(xx-x)*a,.020,z+(zz-z)*a,2.72,.012,.026,colorMix(cfg.ground,t.dark,.23),'stone',{ry:ang});
      }
    }
    // Natural/architectural map edges conceal the hard navigation perimeter.
    for(const side of [-1,1]){
      g.box(side*25.27,.28,0,.48,.62,37.8,cfg.edge,'stone',{collision:true});
      g.box(0,.28,side*18.35,50.70,.62,.48,cfg.edge,'stone',{collision:true});
    }
  }
  function geography(g,p,rng) {
    const scene=p.scene,cfg=p.cfg,t=p.theme;
    const urban=['arcade','stacks','rail','clean','cloister'].includes(scene);
    const dry=['solar','strata'].includes(scene),green=['fern','orchard','terrace','observatory'].includes(scene);
    const zRise=(x,z)=>{
      const d=Math.hypot(x*.98,z),spacing=scene==='summit'?17:24;
      const outside=Math.max(Math.abs(x)-25.6,Math.abs(z)-18.9);
      const fade=Math.min(1,Math.max(0,outside/15));
      const base=Math.max(0,Math.min(1,(d-25)/67));
      const a=Number(p.id)%17,peak=.5+.5*Math.cos(x/spacing+Math.sin(z/27+a)*1.7);
      const cost=scene==='delta'?.28+Math.min(1,Math.abs(x)*.012):1;
      const upper=scene==='summit'?34:scene==='strata'?23:scene==='solar'?12:green?18:urban?11:15;
      const h=(upper*base*(.36+.65*peak)+3.1*Math.sin(z/12+a)*base+2.0*Math.cos(x/11+z/16)*base)*cost;
      return -.47+fade*h;
    };
    const n=88,L=252,half=L/2,sp=L/n,points=[],normals=[],colors=[],idx=[];
    const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)/255);
    const ca=rgb(dry?'#ac8869':urban?'#86968c':scene==='summit'?'#80968e':'#648473'),cb=rgb(dry?'#ccb592':urban?'#a6ad9f':scene==='summit'?'#b6c1bf':'#a0ac8c');
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const x=-half+i*sp,z=-half+j*sp,y=zRise(x,z),dx=(zRise(x+.5,z)-zRise(x-.5,z)),dz=(zRise(x,z+.5)-zRise(x,z-.5)),ln=Math.hypot(dx,1,dz);
      points.push([x,y,z]);normals.push(-dx/ln,1/ln,-dz/ln);
      let a=.39+.21*Math.sin(x/17+z/29)+.17*Math.cos(z/14-x/30)+.16*Math.min(1,Math.hypot(x,z)/110);
      if(scene==='summit')a=Math.min(1,a+.23*Math.max(0,(y-14)/12));
      for(let k=0;k<3;k++)colors.push(ca[k]+(cb[k]-ca[k])*a);
      if(i<n&&j<n){const m=j*(n+1)+i;idx.push(m,m+n+1,m+1,m+1,m+n+1,m+n+2);}
    }
    g.mesh(points,idx,cfg.edge,'ground',{normals,colors});
    const shade=()=>colorMix(t.light,cfg.edge,.27+rng()*.27);
    if(urban){
      const count=scene==='clean'?35:scene==='arcade'?42:26;
      for(let i=0;i<count;i++){
        const a=(i+.4)*TAU/count,rad=34+rng()*17,x=rad*Math.cos(a),z=rad*Math.sin(a)*.86;
        if(Math.abs(x)<26&&Math.abs(z)<20)continue;
        const y=zRise(x,z),w=3+rng()*4,h=(scene==='clean'?6:2.5)+rng()*(scene==='arcade'?11:6),d=2+rng()*3.3;
        g.box(x,y+h*.47,z,w,h,d,shade());g.box(x,y+h-.09,z,w+.09,.18,d+.1,cfg.edge,'metal');
        for(let yy=1.4;yy<h-.3;yy+=1.32)for(let k=0;k<3;k++)
          g.box(x+(k-1)*w*.29,y+yy,z+(z<0?1:-1)*d*.505,w*.18,.44,.044,'#82938e','glass');
        if(i%3===0)g.can(x-.24*w,y+h+.42,z,.42,.39,.78,'#9aa499');
      }
    }else if(scene==='delta'){
      g.box(0,-.47,73,141,.08,99,'#668f91','water');
      for(let i=0;i<22;i++){const x=-54+rng()*104,z=27+rng()*18;
        g.ell(x,-.10,z,2+rng()*3,.64+rng()*1.3,1.6+rng()*3,'#82977d','leaf');}
    }else if(dry||scene==='summit'){
      for(let i=0;i<35;i++){
        const a=TAU*i/35,rad=27+rng()*15,x=rad*Math.cos(a),z=rad*Math.sin(a);
        if(Math.abs(x)<24.8&&Math.abs(z)<18.4)continue;
        const h=1.15+rng()*(scene==='strata'?4:2.9),w=1+rng()*2.6,y=zRise(x,z);
        g.ell(x,y+h*.18,z,w,h*.7,w*.69,colorMix(cfg.edge,cfg.sky,.19+rng()*.28),'stone',{segments:14,rings:8});
        if(scene==='strata')g.ell(x,y+h*.50,z,w*.90,.11,w*.68,'#c29b7d','stone');
      }
    }
  }
  function addTree(g,x,z,sz,style,rng) {
    const pine=style==='alpine',palm=style==='rainforest',dry=style==='dunes'||style==='canyon';
    const trunk=dry?'#928269':'#776c53',p=[x+.08*sz,sz*.48,z+.03];
    g.rod([x,0,z],p,sz*.043,trunk,'wood',sz*.024,{wind:true});
    if(pine){
      for(let i=0;i<5;i++){const a=i/5;g.can(x,sz*(.35+.13*i),z,sz*(.34-.048*i),0,sz*(.47-.04*i),colorMix('#456456','#829078',a),'leaf',{segments:17,wind:true});}
      return;
    }
    const meshBatches=new Map();
    const leaf=(a,b,c,d,col)=>{
      if(!meshBatches.has(col))meshBatches.set(col,{p:[],i:[]});
      const q=meshBatches.get(col),s=q.p.length;q.p.push(a,b,c,d);q.i.push(s,s+1,s+2,s,s+2,s+3);
    };
    const pal=dry?['#929062','#87916a','#a8a477']:palm?['#4d7457','#587f60','#68895b']:['#59764f','#6f865a','#899568','#668454'];
    const branchCount=palm?10:7;
    for(let k=0;k<branchCount;k++){
      const a=k*TAU/branchCount+rng()*.32,rr=sz*(.22+rng()*.15),end=[x+Math.cos(a)*rr,palm?sz*.83:sz*(.70+rng()*.17),z+Math.sin(a)*rr];
      g.rod(p,end,sz*.018,trunk,'wood',sz*.007,{wind:true});
      if(palm){
        const start=[x,sz*.77,z];for(let j=0;j<12;j++)for(const sign of [-1,1]){
          const v=j/12,rx=Math.cos(a)*rr*v,rz=Math.sin(a)*rr*v,yy=sz*(.82+.11*Math.sin(v*P)-.05*v),len=sz*.11*(1-v*.6);
          const dx=-Math.sin(a)*sign*len,dz=Math.cos(a)*sign*len;
          leaf([x+rx,yy,z+rz],[x+rx+dx*.56,yy-.02,z+rz+dz*.56],[x+rx+dx+.09*Math.cos(a),yy-.14*sz,z+rz+dz+.09*Math.sin(a)],[x+rx+dx*.40,yy-.05,z+rz+dz*.40],pal[(k+j)%3]);
        }
      }else {
        for(let j=0;j<6;j++){
          const aa=a+(j-2.5)*.42,ex=end[0]+sz*(.09+rng()*.12)*Math.cos(aa),ez=end[2]+sz*(.09+rng()*.12)*Math.sin(aa),ey=end[1]+sz*(.018+rng()*.11);
          g.rod(end,[ex,ey,ez],.016*sz,trunk,'wood',.003*sz,{wind:true});
          for(let l=0;l<(dry?13:28);l++){
            const la=l*2.40,ld=sz*Math.sqrt((l+.5)/(dry?13:28))*.15,x0=ex+Math.cos(la)*ld,z0=ez+Math.sin(la)*ld,y0=ey+sz*(.06*rng()-.025);
            const v=sz*(.045+rng()*.035),dx=Math.cos(la)*v,dz=Math.sin(la)*v,w=v*.32;
            leaf([x0,y0,z0],[x0+dx*.50-w*Math.sin(la),y0+w*.32,z0+dz*.50+w*Math.cos(la)],[x0+dx,y0+.016,z0+dz],[x0+dx*.45+w*Math.sin(la),y0-.007,z0+dz*.45-w*Math.cos(la)],pal[(l+k)%pal.length]);
          }
        }
      }
    }
    for(const [c,m] of meshBatches)g.mesh(m.p,m.i,c,'leaf',{wind:true});
    if(style==='orchard')for(let j=0;j<12;j++){const a=j*2.399,r=sz*(.20+.10*rng());g.ell(x+r*Math.cos(a),sz*(.63+rng()*.19),z+r*Math.sin(a),.072,.082,.068,'#bc995e','leaf');}
  }
  function building(api,p,r) {
    const g=drawing(api,r.x,r.z,r.yaw),t=p.theme,style=r.style;
    const glassHouse=['greenhouse','conservatory','steel','solar','module','cleanroom'].includes(style);
    const timber=['barn','cottage','timber','boathouse','wharf','alpine','gable','canvas'].includes(style);
    const brick=['brick','industrial','archive','depot','cloister','library','signal'].includes(style);
    const h=style==='signal'?4.34:style==='dome'?3.35:glassHouse?3.70:3.45;
    const w=r.w,d=r.d,L=-w/2,R=w/2,B=-d/2,F=d/2,doorWidth=2.75;
    const wall=brick?colorMix(t.light,style==='brick'?'#a97056':'#ac9875',.49):timber?colorMix(t.light,'#ad987d',.32):colorMix(t.light,'#b0b7aa',.30);
    const roof={roof:r.id},hard={collision:true},frame=timber?'#8b775e':t.metal;
    api.room(r.id,r.minX,r.maxX,r.minZ,r.maxZ);
    g.box(0,.022,0,w,.05,d,glassHouse?'#c4cec6':colorMix(t.light,'#c3c3b0',.45),'stone');
    for(let x=L+.9;x<R;x+=1.2)g.box(x,.052,0,.015,.009,d-.08,colorMix(wall,t.light,.43));
    for(let z=B+.9;z<F;z+=1.2)g.box(0,.052,z,w-.1,.009,.015,colorMix(wall,t.light,.43));
    g.box(0,h/2,B,w,h,.18,wall,'stone',hard);
    for(const x of [L,R]){
      g.box(x,.44,0,.20,.88,d,wall,'stone',hard);
      if(glassHouse){
        g.box(x,h*.57,0,.08,h-.88,d,'#a4bbb7','glass');
        for(let z=B+.4;z<F;z+=1.26)g.box(x,h*.54,z,.12,h*.92,.062,frame,'metal');
      }else{
        g.box(x,(h+.84)/2,0,.18,h-.84,d,wall,'stone',hard);
        for(let i=0;i<Math.floor(d/1.7);i++){
          const z=B+.85+i*1.65;g.box(x+Math.sign(x)*.101,1.78,z,.025,.91,1.08,'#92a6a2','glass');
          g.box(x+Math.sign(x)*.132,1.25,z,.103,.068,1.17,frame,'metal');
        }
      }
    }
    for(const [start,end] of [[L,-doorWidth/2],[doorWidth/2,R]]){
      const x=(start+end)/2,s=end-start;
      g.box(x,.43,F,s,.86,.22,wall,'stone',hard);
      g.box(x,h-.245,F,s,.49,.22,wall,'stone');
      if(glassHouse||style==='industrial'){
        g.box(x,h*.5+.22,F,s-.12,h-1.42,.062,'#a2b7b2','glass');
        const div=Math.max(2,Math.round(s/1.2));
        for(let k=0;k<=div;k++)g.box(start+k*s/div,1.8,F+.045,.047,h-1.28,.082,frame,'metal');
        g.box(x,2.43,F+.047,s,.052,.12,frame,'metal');
      }else{
        const thick=['adobe','stone','cloister','archive'].includes(style);
        const bays=Math.max(1,Math.round(s/(thick?2.95:2.18))),pitch=s/bays;
        const opening=pitch*(thick?.40:style==='canvas'?.64:.58);
        const sill=thick?1.18:.96,head=thick?2.58:style==='dome'?2.76:2.42;
        const material=timber?'wood':style==='canvas'?'fabric':'stone';
        for(let j=0;j<bays;j++){
          const center=start+(j+.5)*pitch,pier=(pitch-opening)/2;
          for(const side of [-1,1])g.box(center+side*(opening+pier)/2,(h+.37)/2,F,pier,h-1.35,.23,wall,material);
          g.box(center,(.86+sill)/2,F,opening,sill-.86,.23,wall,material);
          g.box(center,(head+h-.49)/2,F,opening,h-.49-head,.23,wall,material);
          g.box(center,(head+sill)/2,F-.04,opening,head-sill,.035,'#a5b7b2','glass');
          g.box(center,sill-.028,F+.039,opening+.16,.087,.33,thick?t.dark:frame,thick?'stone':'wood');
          g.box(center,head+.036,F+.08,opening+.21,.11,.22,frame,material);
          if(!thick){
            g.box(center,(sill+head)/2,F, .041,head-sill,.080,frame,'wood');
            g.box(center,sill+(head-sill)*.62,F,opening,.038,.085,frame,'wood');
          }
          if(['cottage','depot','alpine','barn','timber'].includes(style)){
            const sw=Math.min(pier*.78,.32);
            for(const side of [-1,1]){
              const px=center+side*(opening/2+sw*.58);
              g.box(px,(sill+head)/2,F+.159,sw,head-sill,.048,t.dark,'wood');
              for(let l=0;l<8;l++)g.box(px,sill+.095+l*(head-sill-.15)/8,F+.197,sw*.90,.037,.034,frame,'wood');
            }
          }
          if(thick)for(let k=0;k<5;k++){
            const xx=center+(k-2)*opening*.21;
            g.box(xx,head+.095+.035*Math.sin(k*Math.PI/4),F+.135,opening*.19,.13,.053,colorMix(wall,t.metal,.32+.07*(k%2)),'stone');
          }
        }
      }
      if(brick){
        for(let k=0;k<3;k++)g.box(x,.18+k*.22,F+.129,s,.014,.023,'#b8a28c');
        for(let k=0;k<Math.ceil(s/.66);k++)g.box(start+.22+k*.63,.40,F+.138,.014,.17,.019,'#bca68b');
      }else if(timber){
        for(let k=0;k<Math.floor(s/.25);k++)g.box(start+.12+k*.25,.44,F+.132,.045,.69,.043,'#a78b68','wood');
      }
    }
    for(const x of [L,R,-doorWidth/2,doorWidth/2])g.box(x,h/2,F,.18,h,.25,frame,'metal',hard);
    g.box(0,h-.37,F,doorWidth,.74,.19,wall);
    g.box(0,2.50,F,doorWidth,.30,.065,'#a2b6ad','glass');
    api.door(r.door.x,r.door.z,r.yaw,doorWidth-.19,r.id);
    // The footprint does not change when the roof cuts away for a visitor inside.
    const rise=style==='dome'?2.6:style==='signal'?1.0:style==='industrial'?1.66:style==='canvas'?1.70:1.32;
    function prismProfile(points,c){
      for(let n=1;n<points.length;n++){
        const a=points[n-1],b=points[n];g.quad([a[0],a[1],B-.28],[b[0],b[1],B-.28],[b[0],b[1],F+.34],[a[0],a[1],F+.34],c,glassHouse?'glass':'metal',roof);
        for(const z of [B-.23,F+.28])g.quad([a[0],h,z],[b[0],h,z],[b[0],b[1],z],[a[0],a[1],z],glassHouse?'#abc3bd':wall,glassHouse?'glass':'stone',roof);
        for(let z=B+.25;z<F;z+=glassHouse?.91:1.43)g.rod([a[0],a[1]+.03,z],[b[0],b[1]+.03,z],.023,frame,'metal',.023,roof);
      }
    }
    if(style==='dome'){
      g.box(0,h+.09,0,w+.34,.20,d+.38,t.metal,'metal',roof);
      const rad=Math.min(w*.40,d*.50),V=[],I=[],N=[],lon=36,lat=10;
      for(let j=0;j<=lat;j++)for(let i=0;i<=lon;i++){
        const a=i*TAU/lon,b=j*P/(2*lat);V.push([rad*Math.cos(a)*Math.cos(b),h+.16+rise*Math.sin(b),rad*Math.sin(a)*Math.cos(b)]);
        N.push(Math.cos(a)*Math.cos(b),Math.sin(b)*rad/rise,Math.sin(a)*Math.cos(b));
        if(i<lon&&j<lat){const k=j*(lon+1)+i;I.push(k,k+lon+1,k+1,k+1,k+lon+1,k+lon+2);}
      }g.mesh(V,I,t.dark,'metal',{...roof,normals:N});
      for(let i=0;i<12;i++){const a=i*TAU/12;g.line(Array.from({length:12},(_,j)=>{const b=j*P/22;return [(rad+.035)*Math.cos(a)*Math.cos(b),h+.19+rise*Math.sin(b),(rad+.035)*Math.sin(a)*Math.cos(b)];}),.028,t.metal,'metal',roof);}
    }else if(['steel','signal','cleanroom','module','adobe','stone','wharf'].includes(style)){
      g.box(0,h+.09,0,w+.50,.20,d+.57,t.metal,'metal',roof);
      g.box(0,h+.24,0,w-.08,.13,d-.1,t.light,'stone',roof);
      if(style==='signal'||style==='cleanroom'){
        g.box(-w*.20,h+.84,-.4,w*.44,1.17,d*.46,wall,'stone',roof);
        g.box(-w*.20,h+1.03,d*.23-.39,w*.39,.57,.03,'#789399','glass',roof);
        g.box(-w*.20,h+1.50,-.4,w*.46,.14,d*.49,t.dark,'metal',roof);
      }else if(style==='adobe'||style==='stone'){
        for(const x of [L,R])g.box(x,h+.41,0,.20,.50,d+.35,wall,'stone',roof);
        for(const z of [B,F])g.box(0,h+.38,z,w+.17,.45,.20,wall,'stone',roof);
      }else{g.box(w*.25,h+.70,-d*.21,2.08,.84,.92,'#99aaa3','metal',roof);
        for(let k=0;k<8;k++)g.box(w*.25-.81+k*.23,h+.70,-d*.21+.476,.038,.51,.035,t.dark,'metal',roof);}
    }else if(['industrial','depot','solar'].includes(style)){
      const bays=style==='depot'?3:4;
      for(let i=0;i<bays;i++){const x=L+i*w/bays;prismProfile([[x,h],[x+w/bays*.80,h+rise],[x+w/bays,h]],t.dark);}
    }else if(['library','conservatory','cloister'].includes(style)){
      const pts=Array.from({length:17},(_,i)=>[L-.30+(w+.60)*i/16,h+.08+rise*Math.sin(i*P/16)]);prismProfile(pts,glassHouse?'#a2babb':t.dark);
    }else if(style==='canvas'){
      prismProfile([[L-.67,h-.08],[L+w*.22,h+.75],[0,h+1.7],[R-w*.22,h+.75],[R+.65,h-.08]],'#c9b692');
      for(const x of [L-.52,R+.52])g.rod([x,h,F+.29],[x+Math.sign(x)*.29,.40,F+.75],.012,t.dark,'fabric');
    }else{
      prismProfile([[L-.38,h+.04],[0,h+rise],[R+.38,h+.04]],glassHouse?'#afc2b5':style==='cottage'?'#ac735c':t.dark);
    }
    const frontMat=timber?'wood':'metal';
    g.box(0,2.91,F+.62,w+.38,.10,1.46,t.dark,frontMat,roof);
    for(const x of [L+.37,R-.37]){g.can(x,1.45,F+1.16,.067,.063,2.89,frame,frontMat);g.can(x,.10,F+1.16,.105,.105,.16,t.metal);}
    for(let x=L+.30;x<R;x+=.72)g.box(x,2.837,F+.66,.037,.048,1.28,t.metal,frontMat,roof);
    for(const x of [-1.65,1.65]){g.box(x,2.17,F+.17,.14,.26,.095,t.dark,'metal');g.box(x,2.17,F+.228,.09,.17,.02,'#ece4c5','glass');}
    // Furnished study desks, stock shelving and local trim. They stay against
    // the walls so NPCs can circulate and evidence can be approached naturally.
    const deskZ=B+.64;
    g.box(0,.45,deskZ,w*.68,.83,.72,colorMix(wall,t.metal,.37),'stone',{collision:true});
    g.box(0,.90,deskZ,w*.70,.083,.86,t.dark,timber?'wood':'stone');
    const cnt=Math.floor(w*.64/.88);
    for(let i=0;i<cnt;i++){
      const x=(i-(cnt-1)/2)*.86;g.box(x,.47,deskZ+.376,.83,.66,.027,t.light,'metal');g.box(x,.69,deskZ+.397,.19,.018,.029,frame,'metal');
    }
    const monitorX=w*.25;
    g.box(monitorX,.965,deskZ,.40,.04,.21,frame,'metal');g.box(monitorX,1.12,deskZ,.055,.32,.043,frame,'metal');
    g.box(monitorX,1.41,deskZ,.68,.39,.046,t.dark,'metal');g.box(monitorX,1.41,deskZ+.027,.632,.34,.012,'#9ab7ae','glass');
    const shelvX=L+.59,shelvZ=-.18;
    for(const z of [shelvZ-1.14,shelvZ+1.14])for(const x of [shelvX-.22,shelvX+.22])g.box(x,1.03,z,.043,2.02,.043,frame,'metal');
    for(let j=0;j<4;j++){
      const y=.28+j*.46;g.box(shelvX,y,shelvZ,.57,.051,2.34,frame,'wood',{collision:j===0});
      for(let i=0;i<5;i++){const z=shelvZ-1.01+i*.41;g.box(shelvX,y+.16,z,.40,.25,.32,i%3===0?t.accent:i%3===1?t.light:t.metal,timber?'wood':'fabric');
        g.box(shelvX+.207,y+.17,z,.013,.075,.145,'#d7d5bf','fabric');}
    }
    // Poster-like graphic is deliberately an unlabeled physical study model.
    const pos=rPoint(r,-w*.17,deskZ);window.placeQuestKit?.(api,pos.x,.954,pos.z,1.04,r.id==='clinic'?'clinic':'lab');
    const pos2=rPoint(r,-w*.29,deskZ);window.placeQuestModel?.(api,pos2.x,.952,pos2.z,.39,false);
    g.box(-w*.06,2.31,B+.11,w*.30,.047,.32,t.metal,'metal');
    for(let i=0;i<5;i++){const x=-w*.16+i*.37;g.box(x,2.47,B+.16,.29,.25,.19,i%2?t.light:t.metal,'fabric');}
    for(let j=0;j<3;j++)g.box((j-1)*w*.26,3.11,.12,1.38,.085,.12,'#e9e4c7','glass',roof);
  }
  function seat(api,g,x,z,angle,t) {
    const q=drawing(api,x,z,angle),col='#a88a65';
    for(const dx of [-.67,.67]){q.box(dx,.23,0,.11,.42,.45,t.metal,'metal',{collision:true});}
    for(let j=0;j<4;j++)q.box(0,.47,-.17+j*.115,1.79,.078,.096,col,'wood');
    q.box(0,.72,-.205,1.78,.29,.074,col,'wood');
    api.seat?.(x,z,angle,.505);
  }
  function lookout(api,g,p,rng) {
    const {cfg,theme:t}=p,[x,z]=cfg.step,hh=['summit','rail','cloister'].includes(p.scene)?2.30:1.62;
    const q=drawing(api,x,z);
    q.box(0,hh-.105,0,2.46,.21,2.20,t.dark,'wood',{collision:true});
    for(const xx of [-1.07,1.07])for(const zz of [-.86,.86]){
      q.box(xx,hh/2,zz,.15,hh,.15,t.metal,'metal',{collision:true});
      q.box(xx,hh+.45,zz,.065,.92,.065,t.metal,'metal');
    }
    for(const xx of [-1.07,1.07])q.box(xx,hh+.89,0,.055,.07,1.74,t.metal,'metal');
    q.box(0,hh+.89,-.86,2.18,.07,.055,t.metal,'metal');
    // Front ladder lands inside the platform edge; the front rail has an opening.
    for(const xx of [-.31,.31])q.rod([xx,.05,1.66],[xx,hh+.44,.91],.034,t.metal);
    const n=Math.round(hh/.27);
    for(let j=1;j<=n;j++){const f=j/(n+1);q.rod([-.31,.05+f*hh,1.66-f*.67],[.31,.05+f*hh,1.66-f*.67],.028,t.metal);}
    api.climb?.(x,z+1.89,x,z+.62,hh,0);
    // One low inspection step is broad enough for a short hop.
    q.box(1.48,.19,-.04,.67,.38,.83,cfg.edge,'stone',{collision:true});
    q.box(1.97,.34,-.34,.54,.68,.62,t.metal,'stone',{collision:true});
  }
  function signature(api,p,rng) {
    const t=p.theme,cfg=p.cfg,fs=cfg.features,gs=fs.map(([x,z])=>drawing(api,x,z));const [g,b,c]=gs;
    const hard={collision:true},sand='#b49a79',rail='#79837a';
    function arches(q,count,span,height,col){
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*span,rr=span*.46;
        for(const xx of [x-rr,x+rr])q.box(xx,(height-rr)/2,0,.24,height-rr,.69,col,'stone',hard);
        for(let j=0;j<16;j++){
          const a=j*P/16,b=(j+1)*P/16,at=(z,v,r)=>[x+Math.cos(v)*r,height-rr+Math.sin(v)*r,z];
          q.quad(at(.34,a,rr),at(.34,b,rr),at(.34,b,rr+.21),at(.34,a,rr+.21),col);
          q.quad(at(-.34,a,rr),at(-.34,b,rr),at(.34,b,rr),at(.34,a,rr),col);
        }
      }
    }
    function shelving(q,w=2.4){
      for(const x of [-w/2,w/2])q.box(x,.91,0,.11,1.82,.49,t.dark,'wood',hard);
      for(let j=0;j<4;j++){
        const y=.17+j*.45;q.box(0,y,0,w,.053,.48,t.metal,'wood');
        for(let i=0;i<Math.floor(w/.17);i++){
          const xx=-w/2+.17+i*.16,hh=.27+rng()*.10;q.box(xx,y+hh/2+.031,0,.12,hh,.34,[t.accent,t.light,t.metal,'#8c7969'][i%4],'fabric');
          q.box(xx,y+hh*.69,.176,.073,.047,.008,'#d1cbb5','fabric');
        }
      }
    }
    function telescope(q){
      for(const a of [0,2.1,4.2])q.rod([0,.95,0],[Math.cos(a)*.64,.04,Math.sin(a)*.64],.04,rail);
      q.can(0,.94,0,.13,.12,.17,t.metal);q.rod([-.48,1.06,.02],[.55,1.63,-.14],.12,t.light,'metal',.18);
      q.rod([.51,1.6,-.14],[.65,1.69,-.16],.19,t.dark);q.rod([-.52,1.05,.025],[-.71,1.0,.08],.064,t.dark);
    }
    function windmast(q){
      q.can(0,2.75,0,.135,.075,5.5,rail,'metal',hard);q.rod([-1.1,4.5,0],[1.1,4.5,0],.038,rail);
      for(const x of [-.81,.81]){q.can(x,4.75,0,.06,.05,.51,rail);for(let k=0;k<3;k++){
        const a=k*TAU/3;q.rod([x,5,0],[x+.29*Math.cos(a),5,.29*Math.sin(a)],.013,rail);
        q.ell(x+.32*Math.cos(a),5,.32*Math.sin(a),.097,.065,.10,t.metal,'metal');}}
    }
    function caseCrates(q){
      for(let j=0;j<4;j++){
        const x=(j%2)*.71-.36,z=Math.floor(j/2)*.47,y=.20;
        q.box(x,y,z,.63,.38,.42,t.metal,'wood',hard);
        for(const off of [-.21,.21])q.box(x+off,y,z+.215,.059,.37,.023,t.dark,'metal');
      }
      q.box(.32,.57,.01,.58,.34,.39,t.light,'wood');
    }
    function solar(q,n){
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*1.50;q.can(x,.52,0,.13,.07,.90,t.metal,'metal',hard);
        q.quad([x-.66,.80,.47],[x+.66,.80,.47],[x+.66,1.46,-.47],[x-.66,1.46,-.47],'#6b8d99','metal');
        for(let k=0;k<5;k++){const xx=x-.66+k*.33;q.rod([xx,.812,.47],[xx,1.472,-.47],.013,rail);}
        for(let k=0;k<3;k++){const z=.47-.47*k;q.rod([x-.67,.814+.33*k,z],[x+.67,.814+.33*k,z],.015,rail);}
      }
    }
    function canopied(q,w,d){
      for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])q.box(x,1.34,z,.11,2.65,.11,t.metal,'metal',hard);
      for(let k=0;k<9;k++)q.box(-w/2+k*w/8,2.68,0,.084,.086,d+.3,t.dark,'wood');
      q.quad([-w/2-.2,2.73,-d/2-.2],[w/2+.2,2.83,-d/2-.2],[w/2+.2,2.64,d/2+.2],[-w/2-.2,2.65,d/2+.2],t.light,'fabric');
    }
    switch(p.scene){
    case 'arcade':
      arches(g,4,1.63,3.38,'#b48d75');g.box(0,3.63,0,6.76,.35,.93,'#9c7663');
      b.box(0,.47,0,4.3,.94,1.02,'#b6ab99','stone',hard);b.box(0,.93,0,3.93,.065,.79,'#72969a','water');
      for(const x of [-1.2,0,1.2]){b.can(x,1.02,0,.09,.07,.19,rail);b.rod([x,1.06,0],[x+.10,1.35,-.06],.022,'#bdd0cb','glass');}
      canopied(c,2.3,1.25);break;
    case 'stacks':
      canopied(g,5.2,2.6);shelving(g,2.70);
      b.box(0,2.9,0,1.4,.20,8.3,t.dark,'wood');for(const x of [-.68,.68])b.box(x,3.42,0,.06,1.0,8.25,t.metal,'metal');
      for(const z of [-3.7,3.7])b.box(0,1.45,z,.23,2.90,.38,t.metal,'metal',hard);
      shelving(c,2.1);break;
    case 'observatory':
      g.can(0,.99,0,2.10,2.04,1.98,t.light,'stone',hard);g.ell(0,2.0,0,2.0,1.54,2.0,t.dark,'metal');
      g.box(0,2.81,.42,.16,1.17,2.78,t.metal,'metal');telescope(b);
      c.can(0,.49,0,.38,.26,.98,t.light,'stone',hard);
      c.rod([0,1.04,0],[.09,1.42,-.05],.060,t.metal);c.rod([-.39,1.42,0],[.43,1.50,0],.066,t.dark);break;
    case 'summit':
      for(const q of [g,b]){for(const x of [-.77,.77])q.rod([x,.08,0],[x*.37,4.75,0],.083,t.metal);
        q.box(0,4.81,0,2.28,.17,.23,t.dark,'metal');for(const x of [-.90,.90])q.can(x,4.88,0,.18,.18,.16,rail);}
      const aa=fs[0],bb=fs[1],ww=drawing(api);for(const off of [-.86,.86]){
        const points=Array.from({length:23},(_,i)=>{let f=i/22;return [aa[0]+(bb[0]-aa[0])*f+off,4.91-Math.sin(f*P)*.43,aa[1]+(bb[1]-aa[1])*f]});ww.line(points,.018,t.dark);}
      const mx=(aa[0]+bb[0])/2,mz=(aa[1]+bb[1])/2;ww.box(mx+.86,3.09,mz,1.30,1.40,1.13,t.accent,'metal');
      ww.box(mx+.86,3.32,mz+.575,1.13,.58,.025,'#92aeb2','glass');ww.rod([mx+.86,3.8,mz],[mx+.86,4.5,mz],.041,rail);windmast(c);break;
    case 'strata':
      for(const [q,n] of [[g,5],[c,3]])for(let k=0;k<n;k++){
        const x=(k-(n-1)/2)*1.48,ht=1+rng()*2.2;
        q.ell(x,ht*.33,0,1.00,ht*.64,.78,'#b48367','stone');
        for(let j=0;j<4;j++)q.ell(x,ht*(.22+j*.12),0,.89*(1-.045*j),.061,.705*(1-.04*j),j%2?'#bd9277':'#a77d64','stone');
      }
      canopied(b,2.25,1.33);caseCrates(b);break;
    case 'delta':
      for(const q of [g,b]){
        q.box(0,.12,0,3.3,.22,1.51,'#a28d70','wood',hard);
        for(let x=-1.5;x<1.55;x+=.22)q.box(x,.241,0,.018,.012,1.48,'#7d7663','wood');
        for(const x of [-1.55,1.55])for(const z of [-.63,.63])q.can(x,.45,z,.09,.078,.86,'#8c8168','wood');
      }
      c.ell(0,.40,0,1.88,.34,.44,'#92775d','wood');c.ell(0,.62,0,1.51,.16,.32,'#b3a284','wood');
      for(let i=0;i<3;i++)c.box(-.82+i*.75,.66,0,.12,.045,.68,t.dark,'wood');caseCrates(c);break;
    case 'fern':
      canopied(g,3.3,1.9);for(let i=0;i<7;i++){const x=(i-3)*.39;g.can(x,.23,-.32,.15,.23,.39,'#ae8a70','stone');
        for(let k=0;k<5;k++){const a=k*TAU/5;g.quad([x,.42,-.32],[x+.09*Math.cos(a+.8),.77,-.32+.09*Math.sin(a+.8)],[x+.37*Math.cos(a),.84,-.32+.37*Math.sin(a)],[x+.12*Math.cos(a-.8),.66,-.32+.12*Math.sin(a-.8)],'#648865','leaf',{wind:true});}}
      b.can(0,.27,0,1.65,1.65,.52,cfg.edge,'stone',hard);b.can(0,.54,0,1.45,1.45,.02,'#799b97','water');
      for(let j=0;j<9;j++){const a=j*2.4;b.ell(Math.cos(a)*1.1,.57,Math.sin(a)*.88,.20,.015,.16,'#829c76','leaf');}windmast(c);break;
    case 'solar':
      solar(g,4);solar(b,3);canopied(c,3.7,2.2);break;
    case 'rail':
      for(const zz of [-.66,.66])g.box(0,.11,zz,12,.13,.095,'#807a70','metal');
      for(let x=-5.8;x<6;x+=.58)g.box(x,.035,0,.19,.09,1.78,'#826e5b','wood');
      g.box(0,.76,0,7.56,.363,1.68,'#686962','metal',hard);g.box(0,1.83,0,7.32,1.96,1.65,'#899382','metal',hard);
      g.box(0,2.87,0,7.68,.19,1.91,'#666f68','metal');
      for(let j=0;j<7;j++)for(const zz of [-.845,.845])g.box(-2.86+j*.93,2.11,zz,.71,.67,.034,'#a5b6ae','glass');
      for(const x of [-2.80,-1.95,1.95,2.80])for(const z of [-.70,.70])g.ell(x,.51,z,.30,.30,.095,'#555c56','metal');
      b.can(0,2.41,0,.15,.10,4.82,rail,'metal',hard);b.box(0,4.06,0,.67,1.29,.37,t.dark,'metal');for(let i=0;i<3;i++)b.ell(0,3.67+i*.36,.214,.115,.12,.05,['#9a6257','#baaa73','#789a85'][i],'glass');
      canopied(c,3.25,2.15);break;
    case 'terrace':
      for(const q of [g,b,c])for(let j=0;j<3;j++){
        const z=-.8+j*.80,h=.32+j*.30;q.box(0,h/2,z,3.87,h,.83,'#a39273','stone',hard);q.box(0,h+.021,z,3.77,.03,.74,'#8eaa88','ground');
        for(let k=0;k<15;k++){const x=-1.7+k*.245;q.rod([x,h+.02,z],[x+.04,h+.32,z-.05],.011,'#7c945d','leaf');q.rod([x,h+.12,z],[x-.09,h+.27,z+.03],.014,'#8c9b65','leaf');}
      }break;
    case 'cloister':
      g.box(0,2.9,0,2.88,5.8,2.84,colorMix(t.light,'#b49778',.3),'stone',hard);g.box(0,5.69,0,3.12,.23,3.08,t.metal,'stone');
      g.can(0,6.42,0,1.99,0,1.45,t.dark,'metal',{segments:4});
      g.ell(0,4.58,1.44,.79,.80,.054,t.light,'stone');
      for(let i=0;i<12;i++){const a=i*TAU/12;g.rod([.65*Math.sin(a),4.58+.65*Math.cos(a),1.51],[.74*Math.sin(a),4.58+.74*Math.cos(a),1.51],.023,t.dark);}
      g.rod([0,4.58,1.51],[.41,4.84,1.51],.031,t.dark);g.rod([0,4.58,1.52],[-.18,5.13,1.52],.022,t.dark);
      arches(c,3,1.9,3.16,'#bbad91');break;
    case 'clean':
      for(const x of [-2.3,2.3])g.box(x,1.78,0,.17,3.56,.20,t.metal,'metal',hard);
      for(let k=0;k<4;k++)g.rod([-2.55,3.33+k*.16,0],[2.58,3.33+k*.16,0],.08,t.metal);
      for(let k=0;k<3;k++){const x=(k-1)*1.70;b.box(x,.76,0,1.43,1.52,1.03,'#a3b0ac','metal',hard);
        for(let j=0;j<10;j++)b.box(x-.56+j*.12,.75,.54,.047,1.22,.032,'#7b8e8b','metal');}caseCrates(c);break;
    case 'orchard':
      g.can(0,1.9,0,1.22,1.24,3.8,'#9ba79b','metal',hard);g.can(0,4.14,0,1.31,.15,.69,'#8f998b','metal');
      for(let i=0;i<9;i++)g.can(0,.23+i*.41,0,1.265,1.265,.055,'#b3bbb0','metal');
      canopied(b,3.6,2.05);for(let i=0;i<4;i++){
        const x=(i-1.5)*.64;b.box(x,.25,0,.57,.47,.49,'#a68c65','wood',hard);
        for(let j=0;j<6;j++)b.ell(x+(j%3-1)*.15,.499,Math.floor(j/3)*.15-.08,.075,.074,.071,j%2?'#b48359':'#b7a369','leaf');}
      c.can(0,.61,0,.73,.72,1.23,'#a1a78e','metal',hard);break;
    }
  }
  function evidence(api,p,a) {
    const s=a.targetSurface,t=p.theme,q=drawing(api,s.x,s.z,a.heading);
    api.beginObject?.(a.i);
    q.box(0,.45,0,1.38,.82,.63,t.metal,'stone',{collision:true});
    q.box(0,.894,0,1.49,.075,.76,t.dark,'wood');
    for(const x of [-.33,.33]){q.box(x,.46,.328,.62,.66,.025,t.light,'metal');q.box(x,.68,.351,.15,.021,.026,t.metal,'metal');}
    window.placeQuestKit?.(api,s.x,.943,s.z,.98,a.i===3?'archive':'lab');
    api.endObject?.();
  }
  // Additional working stations anchor each room in the setting. Locations on
  // the back and side walls leave the central floor available for interviews.
  function roomCharacter(api,p,r){
    const t=p.theme,g=drawing(api,r.x,r.z,r.yaw),x=r.w/2-.57,z=-.38,lab=r.id==='lab';
    const wood='#a48b6d',m=t.metal,c=t.light,f='#d8d6c4';
    const solid={collision:true},cab=col=>{g.box(x,.45,z,.66,.85,2.31,col,'metal',solid);g.box(x,.92,z,.78,.075,2.42,t.dark,'stone');};
    const bottle=(xx,y,zz,col,rr=.056)=>{g.can(xx,y+.125,zz,rr,rr,.24,'#bdd1c7','glass');g.can(xx,y+.260,zz,rr*.89,rr*.80,.040,col,'metal');};
    const hanging=(x,z,v)=>{g.box(x,v,z,.32,.29,.048,m,'metal');g.box(x,v,z+.029,.25,.21,.018,c,'fabric');};
    switch(p.scene){
    case 'arcade':
      cab(wood);for(let j=0;j<5;j++){const zz=z-.88+j*.43;g.box(x,1.025,zz,.43,.14,.31,j%2?c:m,'metal');
        for(let k=0;k<4;k++)bottle(x-.13+k*.078,1.103,zz,t.accent,.026);}
      if(!lab){g.ell(x,1.11,z+.68,.25,.10,.17,t.dark,'fabric');hanging(-r.w*.29,-r.d/2+.122,1.78);}break;
    case 'stacks':case 'cloister':
      for(const zz of [z-1.49,z+1.49])g.box(x,1.11,zz,.73,2.22,.10,t.dark,'wood',solid);
      for(let j=0;j<5;j++){const yy=.18+j*.40;g.box(x,yy,z,.76,.068,3.05,wood,'wood',j===0?solid:{});
        for(let k=0;k<17;k++){const zz=z-1.32+k*.16;g.box(x,yy+.19,zz,.44,.29+(k%3)*.035,.13,[t.dark,t.accent,t.light,m][(j+k)%4],'fabric');g.box(x-.228,yy+.22,zz,.011,.053,.063,f,'fabric');}}
      break;
    case 'observatory':
      cab(m);g.box(x,1.09,z+.51,.50,.25,.49,c,'metal');g.ell(x,1.33,z+.45,.20,.20,.19,m,'metal');
      g.rod([x,1.37,z+.43],[x-.19,1.37,z+.39],.09,t.dark);
      for(const zz of [z+.24,z+.62])g.rod([x-.22,1.00,zz],[x-.22,1.49,zz],.016,m);
      g.rod([x-.22,1.47,z+.24],[x-.22,1.47,z+.62],.019,m);
      for(let j=0;j<6;j++)g.ell(x-.06,1.10,z-.78+j*.085,.095,.095,.016,'#a8bfbc','glass');break;
    case 'summit':
      if(lab){cab(m);for(let j=0;j<2;j++){const zz=z-.62+j*.96;g.box(x,1.12,zz,.46,.25,.58,c,'metal');g.ell(x,1.27,zz,.23,.11,.27,m,'metal');g.box(x-.239,1.12,zz,.02,.085,.18,'#799991','glass');}}
      else {const xx=x-.19;g.box(xx,.32,z,.86,.61,2.36,c,'stone',solid);g.box(xx,.69,z+.32,.63,.12,1.72,'#aac0b5','fabric');
        const pts=Array.from({length:34},(_,i)=>[xx+.57*Math.cos(i*TAU/33),1.08+.57*Math.sin(i*TAU/33),z-.68]);g.line(pts,.15,c);
        g.box(xx,.85,z+.84,.47,.11,.30,f,'fabric');}break;
    case 'strata':
      cab(c);g.box(x,1.01,z,.55,.045,1.88,'#879b87','stone');for(let j=0;j<8;j++){
        const zz=z-.72+(j%4)*.42,xx=x+(Math.floor(j/4)-.5)*.24;g.box(xx,1.07,zz,.20,.08,.30,t.light,'fabric');
        g.ell(xx,1.13,zz,.054+(j%3)*.011,.029,.075,'#b58a76');}break;
    case 'delta':
      g.box(x,1.05,z,.73,2.04,1.50,'#aab9ae','metal',solid);g.box(x-.382,1.28,z,.029,1.12,1.28,'#96aaa2','glass');
      for(const zz of [z-.69,z+.69])g.box(x-.42,1.12,zz,.060,.52,.034,t.dark,'metal');
      for(let j=0;j<5;j++)g.box(x-.39,.26+j*.07,z,.023,.022,1.23,t.dark,'metal');break;
    case 'fern':
      cab(m);for(let j=0;j<5;j++){const zz=z-.85+j*.42;g.box(x,1.18,zz,.44,.41,.33,j%2?t.light:m,'metal');g.box(x,1.404,zz,.46,.046,.35,t.accent,'metal');}
      for(let j=0;j<4;j++)g.box(x-.19,1.011,z-.65+j*.28,.14,.030,.18,'#bdcbb8','glass');break;
    case 'solar':
      g.box(x,.41,z,.66,.78,2.55,'#9d8c75','wood',solid);
      for(const zz of [z-.83,z+.83]){g.rod([x,.82,zz],[x,1.49,zz],.045,m);
        const circle=Array.from({length:26},(_,i)=>[x,1.58+.26*Math.sin(i*TAU/25),zz+.26*Math.cos(i*TAU/25)]);g.line(circle,.029,t.dark);
        g.ell(x,1.58,zz,.023,.22,.22,'#abc3b7','glass');}break;
    case 'rail':
      cab('#8f9080');for(let j=0;j<4;j++){const zz=z-.78+j*.50;g.can(x,1.11,zz,.13,.13,.28,t.dark,'metal');g.can(x,1.26,zz,.128,.128,.023,f,'fabric');
        g.box(x-.148,1.07,zz,.029,.16,.15,'#7d9290','glass');}break;
    case 'terrace':
      cab(wood);for(let j=0;j<2;j++){const zz=z-.53+j*1.03;g.box(x,1.009,zz,.50,.069,.88,t.dark,'wood');
        for(let k=0;k<12;k++){const xx=x-.14+.14*(k%3),zp=zz-.28+.18*Math.floor(k/3);g.can(xx,1.085,zp,.046,.044,.074,k%3?t.accent:'#c6ad7b','wood');}}break;
    case 'clean':
      g.box(x,.78,z,.77,1.51,2.45,'#bdc8bd','metal',solid);g.box(x-.395,1.02,z,.032,.68,1.92,'#829f9e','glass');
      for(let k=0;k<3;k++){const zz=z-.73+k*.73;g.rod([x,1.53,zz],[x,2.07,zz],.052,m);g.rod([x,2.07,zz],[x+.52,2.07,zz],.052,m);}
      for(let k=0;k<11;k++)g.box(x-.402,.325,z-.95+k*.18,.024,.24,.037,'#7e928c','metal');break;
    case 'orchard':
      cab(wood);for(let j=0;j<4;j++){const zz=z-.82+j*.52;
        for(let k=0;k<3;k++){g.can(x,1.002+k*.077,zz,.167,.167,.060,'#bdd0be','glass');
          g.can(x,1.040+k*.077,zz,.172,.172,.016,'#a2b6a3','glass');}
        for(let k=0;k<6;k++){const a=k*2.4;g.ell(x+.095*Math.cos(a),1.197,zz+.095*Math.sin(a),.017,.006,.018,'#d6cba2');}}break;
    }
    // Study lamps and a visitor's bag bring each interview area down to human scale.
    const xx=-r.w*.28,zz=-r.d/2+.66;
    g.can(xx,.955,zz,.13,.12,.044,t.metal,'metal');g.rod([xx,.985,zz],[xx,1.32,zz-.06],.015,t.metal);
    g.rod([xx,1.32,zz-.06],[xx+.11,1.41,zz+.04],.017,t.metal);g.ell(xx+.13,1.39,zz+.045,.104,.052,.074,t.light,'metal');
  }
  function clearArrival(p,x,z,margin){
    const dx=p.viewTarget.x-p.spawn.x,dz=p.viewTarget.z-p.spawn.z,len=Math.hypot(dx,dz),nx=dx/len,nz=dz/len;
    const ax=p.spawn.x-nx*6.9,az=p.spawn.z-nz*6.9;
    const u=Math.max(0,Math.min(9.0,(x-ax)*nx+(z-az)*nz));
    return Math.hypot(x-ax-u*nx,z-az-u*nz)>margin;
  }
  function nearbySafe(p,x,z,margin=.45){
    if(p.rooms.some(r=>x>r.minX-margin&&x<r.maxX+margin&&z>r.minZ-margin&&z<r.maxZ+margin))return false;
    if((p.cfg.channels||[]).some(([a,v,w])=>Math.abs((a==='x'?x:z)-v)<w/2+margin))return false;
    const points=[p.spawn,p.hero,p.secret,...p.stations,...p.stations.flatMap(n=>n.route),...p.cfg.features.map(coords),...p.cfg.bench.map(coords),coords(p.cfg.step)];
    return points.every(q=>Math.hypot(q.x-x,q.z-z)>margin+.95);
  }
  window.buildQuestWorld=api=>{
    const p=planFor(api.caseId),s=p.scene,t=p.theme,cfg=p.cfg,g=drawing(api),rng=seeded(Number(p.id));
    carveFloor(g,p);geography(g,p,rng);p.rooms.forEach(r=>{building(api,p,r);roomCharacter(api,p,r);});signature(api,p,rng);
    for(const [x,z,w,d] of cfg.barriers){g.box(x,.40,z,w,.80,d,cfg.edge,'stone',{collision:true});g.box(x,.832,z,w+.11,.069,d+.11,t.metal,'stone');}
    for(const [x,z,ang] of cfg.bench)seat(api,g,x,z,ang*P/2,t);
    lookout(api,g,p,rng);
    window.placeQuestModel?.(api,p.hero.x,.028,p.hero.z,1.10,true);
    for(const a of p.stations){if(a.type==='item')evidence(api,p,a);api.station(a.i,a.x,a.z,a.heading,a.route);}
    api.spawn(p.spawn.x,p.spawn.z);
    for(const [x,z] of cfg.green)if(nearbySafe(p,x,z,.24)&&clearArrival(p,x,z,3.2))addTree(g,x,z,3.75+rng()*1.12,p.biome,rng);
    // Setting-specific planting extends well beyond the activity area.
    const treeCount=s==='fern'?29:s==='orchard'?23:s==='terrace'?19:s==='strata'||s==='solar'?5:s==='clean'?7:13;
    for(let i=0;i<treeCount;i++){
      const a=i*TAU/treeCount+rng()*.13,rad=27.2+rng()*7.6,x=Math.cos(a)*rad,z=Math.sin(a)*rad*.87;
      if(Math.abs(x)<25.9&&Math.abs(z)<19.15)continue;
      addTree(g,x,z,2.80+rng()*2.90,p.biome,rng);
    }
    if(['orchard','fern','terrace'].includes(s)){
      for(let i=0;i<8;i++){
        const x=-20.9+(i%3)*2.35,z=-7.1+Math.floor(i/3)*2.4;
        if(nearbySafe(p,x,z,.9)){
          g.can(x,.16,z,.53,.53,.31,cfg.edge,'stone',{collision:true});
          addTree(g,x,z,2.43+rng()*.86,p.biome,rng);
        }
      }
    }
    // Lamps, collection lockers and worktable equipment vary with local finish.
    for(let i=0;i<cfg.path.length;i+=2){
      const pos=cfg.path[i],x=pos[0]+1.92,z=pos[1]+.32;
      if(!nearbySafe(p,x,z,.65)||!clearArrival(p,x,z,1.28))continue;
      const pole=s==='solar'||s==='terrace'?1.29:2.75;
      g.can(x,pole/2,z,.057,.042,pole,t.metal,'metal');
      g.box(x+.085,pole+.032,z,.34,.094,.17,t.dark,'metal');g.box(x+.09,pole-.027,z,.24,.017,.095,'#e7dec2','glass');
    }
    window.buildQuestSecret?.(api,p.id,p.secret);
  };
})();
