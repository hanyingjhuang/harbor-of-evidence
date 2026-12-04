// Original small harbor animals. Each skeleton is evaluated in meters.
window.createHarborWildlife=function createHarborWildlife(makeMesh,trs,mul,setup=null) {
  const tau=2*Math.PI;
  function palette(){return new Float32Array(15*16)}
  const wmesh=(w,bone,points,indices,color)=>w.mesh(points.flat(),indices,color,{bone,material:'fabric'});
  // Cross sections run from tail toward the nose; colors blend across breast,
  // shoulders and back without a separate intersecting dorsal shell.
  function loft(w,bone,sections,top,bottom,pattern=null,sides=20){
    const v=[],indices=[],colors=[];
    const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
    const dorsal=rgb(top),ventral=rgb(bottom);
    sections.forEach(([z,y,rx,ry,cx=0],i)=>{
      for(let k=0;k<sides;k++){
        const ang=k/sides*tau,sn=Math.sin(ang),cs=Math.cos(ang);
        v.push(cx+cs*rx,y+sn*ry,z);
        const blend=Math.max(0,Math.min(1,.62+sn*.74)),mark=pattern?pattern(z,sn,cs):1;
        for(let c=0;c<3;c++)colors.push((ventral[c]+(dorsal[c]-ventral[c])*blend)*mark);
        if(i){const a=(i-1)*sides+k,b=(i-1)*sides+(k+1)%sides;
          indices.push(a,b,b+sides,a,b+sides,a+sides)}
      }
    });
    w.mesh(v,indices,top,{material:'fabric',bone,colors});
  }
  function birdGeometry(w){
    const e=(bone,x,y,z,rx,ry,rz,color)=>w.ellipsoid(x,y,z,rx,ry,rz,color,{bone,material:'fabric',segments:12,rings:7});
    // Dorsoventrally flattened tail with layered rectrices.
    for(let i=-3;i<=3;i++){
      const x=i*.019,z=-.14-Math.abs(i)*.005;
      wmesh(w,5,[[x,0,0],[x+.022,.003,0],[x*1.35+.025,0,z],[x*1.35-.012,0,z]], [0,1,2,0,2,3],'#dcded8');
    }
    e(0,0,0,0,.092,.085,.222,'#e2e0d6');
    e(0,0,.034,-.036,.088,.061,.149,'#a3adb0');
    e(0,0,.058,.162,.063,.074,.078,'#e7e6db');
    for(const sign of [-1,1])e(0,sign*.055,.078,.186,.009,.009,.011,'#2e3737');
    wmesh(w,0,[[-.027,.059,.216],[.027,.059,.216],[0,.08,.214],[0,.051,.301],[0,.043,.218]],[0,2,3,2,1,3,1,4,3,4,0,3],'#c49a4c');
    for(let j=0;j<2;j++){
      const s=j?1:-1,inner=1+j*2,outer=inner+1;
      wmesh(w,inner,[[0,.01,.065],[s*.137,.036,.094],[s*.286,.018,.092],[s*.312,0,.026],[s*.284,-.008,-.065],[s*.16,-.014,-.102],[0,-.009,-.11],[s*.16,.027,-.020]], [0,1,7,1,2,7,2,3,7,3,4,7,4,5,7,5,6,7,6,0,7],'#b7bdba');
      wmesh(w,outer,[[0,.005,.067],[s*.16,.006,.060],[s*.33,-.003,-.038],[s*.26,-.008,-.082],[s*.12,-.014,-.093],[0,-.011,-.076],[s*.14,.010,-.012]], [0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6],'#a8b1b2');
      // Staggered tapered primaries move with the wrist rather than beating independently.
      for(let f=0;f<5;f++){
        const x=.13+f*.032,z=-.085+f*.029,tip=.22+f*.035;
        wmesh(w,outer,[[s*x,0,z],[s*(x+.042),.003,z+.024],[s*tip,-.010,z-.058],[s*(tip-.03),-.012,z-.048]],[0,1,2,0,2,3],f>2?'#424e53':'#718088');
      }
    }
  }
  function catGeometry(w,dog=false){
    const fur=dog?'#2a2927':'#ac8260',dark=dog?'#1c1b1a':'#745c49',pale=dog?'#4b4741':'#d1b89a',black='#383a35';
    const e=(b,x,y,z,rx,ry,rz,col,n=12)=>w.ellipsoid(x,y,z,rx,ry,rz,col,{bone:b,material:'fabric',segments:n,rings:Math.ceil(n*.60)});
    const torso=[];
    for(let i=0;i<=42;i++){
      const u=i/42,profile=Math.sin(Math.PI*u)**.49,shoulder=.91+.13*Math.cos(tau*u)+.1*Math.sin(2*tau*u);
      torso.push([-.25+u*.47,.010+.018*Math.cos(tau*u),Math.max(.002,.095*profile*shoulder),Math.max(.002,.108*profile)]);
    }
    loft(w,0,torso,dog?'#2c2b29':'#af8360',dog?'#3f3c37':'#d3b69a',(z,sn,cs)=>1-.21*Math.max(0,Math.sin(z*122+sn*4+cs*.45))**5*Math.max(0,Math.min(1,1.2+sn)));
    loft(w,1,[[-.055,.012,.01,.022],[-.041,.015,.057,.055],[-.010,.016,.076,.071],[.030,.018,.077,.066],[.058,.010,.064,.056],[.081,0,.047,.037],[.102,-.011,.028,.026],[.112,-.012,.012,.012]],fur,pale);
    e(1,-.027,-.021,.096,.034,.023,.035,pale);e(1,.027,-.021,.096,.034,.023,.035,pale);
    e(1,0,-.003,.121,.014,.008,.008,'#836357',8);
    // A dog gets a longer muzzle and ears that fold forward instead of standing up.
    if(dog){e(1,0,-.016,.128,.030,.026,.050,dark,10);e(1,0,-.004,.176,.012,.010,.009,'#111',8)}
    for(const s of [-1,1]){
      if(dog){wmesh(w,1,[[s*.034,.046,.030],[s*.072,.040,.020],[s*.084,-.010,.036],[s*.060,-.002,.050]],[0,1,2,0,2,3],dark);continue}
      wmesh(w,1,[[s*.031,.041,.035],[s*.075,.023,.031],[s*.064,.113,-.006],[s*.051,.037,-.032]], [0,1,2,1,3,2,3,0,2],dark);
      wmesh(w,1,[[s*.043,.050,.032],[s*.066,.043,.03],[s*.062,.093,.005]],[0,1,2],'#b48e79');
      e(1,s*.040,.019,.098,.014,.008,.006,'#b8ae80',8);e(1,s*.04,.019,.104,.003,.006,.002,black,7);
    }
    // Cheek whiskers spring from the pads and follow the head.
    for(const sign of [-1,1]){
      e(14,sign*.040,.023,.103,.015,.006,.004,fur,9);
      for(let k=0;k<4;k++)wire(w,1,[sign*.038,-.015-k*.004,.119],[sign*(.104+k*.006),-.004-k*.014,.120+k*.007],.00075,'#d5c7ac');
      for(let k=0;k<2;k++)wmesh(w,1,[[sign*.018,.072,.062+k*.012],[sign*.024,.069,.058+k*.012],[sign*.033,.055,.083+k*.005]],[0,1,2],dark);
    }
    e(1,0,-.035,.091,.030,.009,.023,pale,9);
    for(let i=0;i<4;i++){
      const b=2+i*2;
      e(b,0,-.067,0,i<2?.032:.042,.082,.044,fur);
      e(b+1,0,-.061,0,.024,.075,.024,fur);
      e(b+1,0,-.128,.018,.029,.021,.043,pale);
    }
    for(let i=0;i<4;i++){
      const rad=.027-i*.004;
      const end=i===3?.006:rad-.003;
      loft(w,10+i,[[-.116,0,end*.82,end*.82],[-.104,0,end,end],[-.079,0,rad*.95,rad*.95],[-.07,0,rad*.96,rad*.96],[-.058,0,rad*.98,rad*.98],[-.038,0,rad,rad],[.013,0,rad,rad]],i===3?dark:fur,i===3?dark:fur,z=>z<-.07&&z>-.104?.73:1,12);
    }
  }
  const biome=setup?.biome||'estuary';
  const habitats={
    city:['cat','sparrow'],library:['sparrow','butterfly'],hill:['rabbit','butterfly'],alpine:['rabbit','sparrow'],
    canyon:['rabbit','sparrow'],estuary:['gull','gull'],rainforest:['sparrow','butterfly'],dunes:['gull','gull'],
    railyard:['cat','sparrow'],terraces:['sparrow','butterfly'],cloister:['cat','butterfly'],cleanroom:['sparrow','sparrow'],orchard:['rabbit','butterfly']
  };
  const configured=Array.isArray(setup?.wildlife)&&setup.wildlife.length>0;
  const species=configured?(habitats[biome]||['sparrow','butterfly']):['cat','gull'];
  const ground=setup?.wildlife?.find(p=>p.kind==='ground')||{x:-.4,z:6.24};
  const flight=setup?.wildlife?.find(p=>p.kind==='flight')||{x:-1,z:5.4};
  const models=new Map();
  function model(name,build){if(!models.has(name))models.set(name,makeMesh(build));return models.get(name)}
  const gull=model('flying-gull',birdGeometry);
  const quad=kind=>model(kind,w=>catGeometry(w,kind==='dog'));
  const pulse=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*(t-a)/(b-a))**2;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const angleTo=(x,z,player,heading)=>player?Math.atan2(Math.sin(Math.atan2(player.x-x,player.z-z)-heading),Math.cos(Math.atan2(player.x-x,player.z-z)-heading)):0;
  function bodyPart(w,bone,x,y,z,rx,ry,rz,color,n=12){
    w.ellipsoid(x,y,z,rx,ry,rz,color,{bone,material:'fabric',segments:n,rings:Math.ceil(n*.62)});
  }
  function wire(w,bone,a,b,r,color){
    const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],l=Math.hypot(dx,dz)||1;
    const off=[-dz/l*r,0,dx/l*r],v=[];
    for(const p of [a,b])for(const [u,h] of [[1,0],[-.5,.87],[-.5,-.87]])v.push([p[0]+u*off[0],p[1]+h*r,p[2]+u*off[2]]);
    wmesh(w,bone,v,[0,3,1,3,4,1,1,4,2,4,5,2,2,5,0,5,3,0],color);
  }
  function rabbitGeometry(w){
    const tan='#ad987b',light='#dbcfb7',shade='#937b62';
    const e=(...a)=>bodyPart(w,...a);
    e(0,0,.011,-.016,.107,.125,.172,tan);e(0,0,-.014,-.094,.105,.110,.128,tan);
    e(0,0,.021,-.213,.040,.050,.048,light);
    e(1,0,.025,.025,.074,.086,.080,tan);
    e(1,-.026,.001,.083,.035,.029,.042,light);e(1,.026,.001,.083,.035,.029,.042,light);
    e(1,0,.021,.12,.012,.009,.008,'#90716a',8);
    for(let j=0;j<2;j++){
      const sign=j?1:-1;
      e(1,sign*.060,.05,.063,.013,.014,.015,'#342d27',10);
      e(1,sign*.068,.055,.072,.004,.003,.003,'#e7e1d6',7);
      for(let k=0;k<3;k++)wire(w,1,[sign*.028,.004-k*.003,.107],[sign*(.099+k*.009),.016-k*.014,.121+k*.006],.0012,'#beb29b');
      e(2+j,0,.087,0,.029,.100,.017,tan);
      e(2+j,0,.098,.013,.019,.068,.007,'#bd9a8c');
      e(4+j,0,-.044,-.018,.046,.069,.064,shade);
      e(4+j,0,-.099,.021,.033,.025,.080,light);
      e(6+j,0,-.046,0,.021,.058,.023,tan);e(6+j,0,-.095,.022,.025,.015,.039,light);
    }
  }
  function perchedBird(w,kind){
    if(kind===true)kind='gull';if(kind===false)kind='sparrow';
    const gullType=kind!=='sparrow',hen=kind==='chicken',egret=kind==='egret';
    const e=(...a)=>bodyPart(w,...a);
    const back={gull:'#b6babc',sparrow:'#82644e',chicken:'#a5683a',egret:'#f1f0ea'}[kind],breast={gull:'#ece9da',sparrow:'#d7c4a8',chicken:'#c98a52',egret:'#f6f5ef'}[kind];
    if(hen){e(1,0,.07,.046,.010,.026,.030,'#c4352b',9);e(1,0,-.022,.078,.010,.018,.010,'#c4352b',8)}
    if(egret){wire(w,1,[0,.004,.060],[0,.004,.165],.0045,'#d6b23e');wire(w,0,[0,.04,.06],[0,.15,.11],.022,'#f3f2ec')}
    loft(w,0,[[-.162,.023,.008,.010],[-.13,.025,.032,.032],[-.094,.024,.054,.047],[-.05,.014,.068,.062],[.005,.011,.071,.072],[.041,.018,.066,.073],[.071,.029,.055,.065],[.091,.046,.040,.052],[.100,.064,.019,.030]],back,breast);
    loft(w,1,[[-.052,.018,.009,.019],[-.040,.021,.030,.041],[-.021,.022,.044,.050],[.002,.020,.049,.052],[.024,.018,.046,.049],[.043,.010,.034,.035],[.058,.005,.022,.024],[.067,.007,.012,.012]],gullType?'#e5e4db':'#90694e',breast);
    for(let j=0;j<2;j++){
      const s=j?1:-1;
      if(!gullType){e(1,s*.042,.004,.024,.012,.020,.019,'#d9cab3');e(1,s*.051,.002,.026,.008,.010,.011,'#4f4439',9)}
      e(1,s*.044,.027,.030,.006,.007,.007,'#292c27',9);e(1,s*.048,.029,.033,.0018,.0018,.0018,'#e5e5db',7);
      const b=2+j;
      loft(w,b,[[-.137,-.002,.002,.004,s*.024],[-.097,-.002,.008,.012,s*.026],[-.060,0,.017,.024,s*.025],[-.018,.004,.023,.034,s*.022],[.020,.008,.021,.036,s*.016],[.055,.019,.013,.020,s*.006],[.069,.022,.002,.005]],back,gullType?'#8e9b9f':'#70614f');
      for(let f=0;f<4;f++)if(!egret)wmesh(w,b,[[s*.022,.027-f*.012,.045-f*.014],[s*.030,.018-f*.012,.035-f*.014],[s*.034,-.012-f*.003,-.154+f*.012]],[0,1,2],gullType?'#596265':f%2?'#544b40':'#b29b7f');
      const leg=egret?'#2d2d29':hen?'#c9a14a':gullType?'#af9479':'#a58b73';
      wire(w,5+j,[0,egret?.24:.072,-.012],[0,.010,0],egret?.0055:.0042,leg);
      for(let f=-1;f<=1;f++)wire(w,5+j,[0,.009,0],[f*.015,.002,.033-Math.abs(f)*.006],.0026,leg);
      wire(w,5+j,[0,.009,0],[0,.003,-.018],.0026,leg);
    }
    wmesh(w,1,[[-.018,.012,.054],[.018,.012,.054],[0,.023,.054],[0,.008,gullType?.105:.082]],[0,2,3,2,1,3,0,3,1],gullType?'#c9a759':'#514d44');
    wmesh(w,7,[[-.014,0,0],[.014,0,0],[0,-.009,-.006],[0,0,gullType?.049:.027]],[0,2,3,2,1,3,0,3,1],gullType?'#ae894d':'#8f8778');
    for(let i=-2;i<=2;i++)wmesh(w,4,[[i*.010,0,0],[i*.010+.015,.002,0],[i*.022+.004,-.003,-.108+Math.abs(i)*.010],[i*.022-.009,-.004,-.106+Math.abs(i)*.010]],[0,1,2,0,2,3],gullType?'#deded2':i%2?'#665448':'#8d7962');
  }
  function butterflyGeometry(w){
    const e=(...a)=>bodyPart(w,...a),ink='#473b35';
    e(0,0,0,-.012,.008,.008,.035,ink,10);e(0,0,.003,.020,.008,.01,.013,'#493b2e',10);
    for(let j=0;j<2;j++){
      const s=j?1:-1,b=1+j*2;
      wire(w,0,[s*.003,.004,.025],[s*.013,.018,.048],.0012,ink);e(0,s*.013,.018,.048,.002,.002,.003,ink,7);
      for(let k=0;k<3;k++)wire(w,0,[s*.004,-.003,.011-k*.010],[s*(.014+k*.002),-.013,.018-k*.012],.0012,ink);
      const point=(x,y,z)=>[x*s,y,z];
      const parts=[{bone:b,edge:[[0,0],[.035,.036],[.084,.059],[.095,.053],[.079,.02],[.056,-.003],[.032,-.020],[0,-.016]],center:[.038,.009],inside:'#d4994a'},
        {bone:b+1,edge:[[0,.008],[.051,.007],[.066,-.017],[.055,-.039],[.042,-.042],[.041,-.054],[.035,-.043],[.014,-.039],[0,-.016]],center:[.027,-.015],inside:'#c7873e'}];
      for(const layer of parts){
        const [cx,cz]=layer.center;
        for(let k=0;k<layer.edge.length;k++){
          const [ax,az]=layer.edge[k],[bx,bz]=layer.edge[(k+1)%layer.edge.length],f=.79;
          const innerA=point(cx+(ax-cx)*f,.002,cz+(az-cz)*f),innerB=point(cx+(bx-cx)*f,.002,cz+(bz-cz)*f);
          wmesh(w,layer.bone,[point(cx,.003,cz),innerA,innerB],[0,1,2],layer.inside);
          wmesh(w,layer.bone,[innerA,point(ax,.001,az),point(bx,.001,bz),innerB],[0,1,2,0,2,3],ink);
          wire(w,layer.bone,point(.003,.003,0),innerA,.00065,'#6d5334');
          if(k>0&&k<layer.edge.length-2){const xx=(ax+bx)*.5,zz=(az+bz)*.5;e(layer.bone,s*(xx*.88+cx*.12),.003,zz*.88+cz*.12,.0025,.0012,.0022,'#e6d8a9',7)}
        }
      }
    }
  }
  function glide(time,i,center=flight){
    const a=time*(i?.191:.218)+i*2.45-1.64,rx=i?17.6:13.9,rz=i?9.1:12.1,
      x=center.x+(i?-2:0)+rx*Math.cos(a),z=center.z+(i?11:0)+rz*Math.sin(a);
    const dx=-rx*Math.sin(a),dz=rz*Math.cos(a),heading=Math.atan2(dx,dz);
    const y=(i?6.8:6.25)+.52*Math.sin(a*2+i*.2),pitch=-Math.atan2(1.04*Math.cos(a*2+i*.2),Math.hypot(dx,dz));
    const bank=-.11-.24*Math.pow(Math.abs(Math.cos(a)),2);
    const phase=tau*time*(i?2.05:2.26)+i*.77,gate=Math.max(0,Math.min(1,(Math.sin(time*.65+i*1.3)+.38)*1.5));
    const pulse=gate*gate*(3-2*gate),beat=Math.sin(phase);
    const root=trs(x,y+beat*pulse*.023,z,pitch,heading,bank),bones=palette();bones.set(root,0);
    for(let j=0;j<2;j++){
      const s=j?1:-1,bone=1+j*2;
      const lift=.06+pulse*(beat*.52+.11);
      const wing=mul(root,trs(s*.068,.029,-.006,0,s*.075,s*lift));
      bones.set(wing,bone*16);
      const wrist=mul(wing,trs(s*.289,.002,.010,0,s*(.11+pulse*(.5+.5*Math.cos(phase))*.26),s*(-.15+pulse*(Math.sin(phase-.55)*.23-.07))));
      bones.set(wrist,(bone+1)*16);
    }
    bones.set(mul(root,trs(0,.005,-.165,.055*Math.sin(a*2),0,-bank*.22)),5*16);
    return {geometry:gull,bones};
  }
  const arc=[0],steps=256;
  for(let k=1;k<=steps;k++){const a=(k-.5)/steps*tau;arc[k]=arc[k-1]+Math.hypot(3.37*Math.cos(a),.72*Math.sin(a))*tau/steps}
  function tabby(time,st,act,player){
    const extent=st.extent??(configured ? .22 : 1),S=st.scale||1,home=st.anchor||ground;
    const t=st.clock*.148,a=t-.93*Math.sin(t)+2.0,rate=.148*(1-.93*Math.cos(t)),rx=3.37,rz=.72;
    const dx=rx*Math.cos(a),dz=-rz*Math.sin(a),speed=Math.hypot(dx,dz)*rate*extent*st.clockRate;
    const u=(a%tau)/tau*steps,i=Math.floor(u),distance=Math.floor(a/tau)*arc[steps]+arc[i]+(arc[i+1]-arc[i])*(u-i);
    const stride=.285,heading=Math.atan2(dx,dz),phase=tau*distance*extent/stride,amount=Math.min(1,speed/.35);
    const x=home.x+extent*rx*Math.sin(a),z=home.z+extent*rz*Math.cos(a),look=angleTo(x,z,player,heading);
    const greet=pulse(act,.05,3.6),paw=st.count%2?pulse(act,.60,1.45)+.6*pulse(act,1.50,2.27):.45*pulse(act,.3,2.1);
    const y=.295+amount*.009*Math.cos(phase*2),root=trs(x,y*S,z,0,heading,0,S);
    const bones=palette();bones.set(root,0);
    const sniff=(1-amount)*(.08+.15*(1+Math.sin(time*1.68)));
    bones.set(mul(root,trs(0,.089,.202,.05+sniff-.34*greet,st.notice*Math.max(-.77,Math.min(.77,look))+.105*Math.sin(time*.80)*(1-amount),.08*Math.sin(act*2)*greet)),16);
    const blink=pulse(act,1.92,2.41)+pulse(time%5.55,.06,.23);
    bones.set(mul(bones.slice(16,32),trs(0,.008-.012*Math.min(1,blink),-.001)),14*16);
    for(let j=0;j<4;j++){
      const s=j%2?1:-1,front=j<2,leg=2+j*2,theta=phase+(j%2?Math.PI:0)+(front?0:Math.PI*.74);
      const cycle=(theta/tau)%1,swing=cycle<.5,p=swing?cycle*2:(cycle-.5)*2;
      const lift=(swing?Math.sin(p*Math.PI)*.042*amount:0)+(j===0?paw*.072:0),drift=(swing?(p*p*(3-2*p)-.5):(.5-p))*stride*.5;
      const hi=.134,lo=.130,hipY=-.033,height=y+hipY-.032-lift,reach=Math.min(hi+lo-.001,Math.hypot(height,drift));
      // Opposite elbow/stifle bend; the distal paw drops to the same ground plane.
      const sign=front?-1:1;
      const proximal=-Math.atan2(drift,height)+sign*Math.acos(Math.max(-1,Math.min(1,(hi*hi+reach*reach-lo*lo)/(2*hi*reach))));
      const knee=-sign*Math.acos(Math.max(-1,Math.min(1,(reach*reach-hi*hi-lo*lo)/(2*hi*lo))));
      const upper=mul(root,trs(s*.059,hipY,front?.144:-.15,proximal));
      bones.set(upper,leg*16);bones.set(mul(upper,trs(0,-hi,0,knee)),(leg+1)*16);
    }
    let joint=root;
    for(let k=0;k<4;k++){
      joint=mul(joint,k?trs(0,0,-.107,.04+.12*Math.sin(time*1.25-k*.65),.14*Math.sin(time*.94-k*.57)):trs(0,.059,-.205,.75+.40*greet,-.09,0));
      bones.set(joint,(10+k)*16);
    }
    return {geometry:quad(st.species==='dog'?'dog':'tabby'),bones};
  }
  const speciesName={cat:'虎斑貓',rabbit:'野兔',sparrow:'麻雀',gull:'海鷗',butterfly:'蝴蝶',dog:'黑狗',chicken:'雞',egret:'白鷺鷥'};
  const listed=Array.isArray(setup?.animals)&&setup.animals.length?setup.animals:null;
  const animals=listed?listed.map((a,id)=>({id,species:a.species,anchor:{x:a.x,z:a.z},room:a.room||'',extent:a.extent,scale:a.scale,
    clock:id*3.7,notice:0,activeAt:-100,count:0,flying:Boolean(a.flying)})):[
    {id:0,species:species[0],anchor:ground,room:ground.room||'',clock:0,notice:0,activeAt:-100,count:0,flying:false},
    {id:1,species:species[1],anchor:flight,room:flight.room||'',clock:0,notice:0,activeAt:-100,count:0,flying:true}
  ];
  const playerRange=2.25;
  function rabbit(time,st,act,player){
    const geo=model('rabbit',rabbitGeometry),bones=palette(),cycle=st.clock%2.9,fraction=clamp((cycle-.12)/.44);
    const phase=(Math.floor(st.clock/2.9)+fraction*fraction*(3-2*fraction))*.94;
    const x=st.anchor.x+.29*Math.sin(phase),z=st.anchor.z+.16*Math.sin(phase*2),heading=Math.atan2(.29*Math.cos(phase),.32*Math.cos(phase*2));
    const idleHop=pulse((st.clock%2.9),.12,.56)*.065;
    const spring=pulse(act,.35,.82)*.20+pulse(act,1.10,1.53)*.11;
    const clean=st.count%2===0?pulse(act,1.58,2.95):0;
    const root=trs(x,.153+idleHop+spring,z,(-.16*spring/.20),heading,0);
    bones.set(root,0);
    bones.set(mul(root,trs(0,.064,.116,.15*Math.sin(time*1.9)*(1-st.notice)+.37*clean,st.notice*.63*Math.sin(angleTo(x,z,player,heading)),.09*pulse(act,.05,.4))),16);
    const head=bones.slice(16,32);
    for(let j=0;j<2;j++){
      const s=j?1:-1,twitch=pulse((time+j*.31)%3.45,.12,.41);
      bones.set(mul(head,trs(s*.032,.077,-.016,-.23-.17*twitch-.22*spring/.20,s*(.14+.30*st.notice),s*(-.13-.14*twitch))),(2+j)*16);
      bones.set(mul(root,trs(s*.066,-.027,-.085,-2.05*spring)),(4+j)*16);
      bones.set(mul(root,trs(s*.048,-.033,.088,-.23-.75*clean*(j===0?1:.72)+1.8*spring)),(6+j)*16);
    }
    return {geometry:geo,bones};
  }
  function percher(time,st,act,player){
    const kind=st.species,big=kind!=='sparrow',scale=st.scale||{gull:1.85,sparrow:.88,chicken:1.7,egret:2.3}[kind]||1;
    const tall=kind==='egret',roam=kind==='chicken'?5:tall?3:1;
    const geo=model('perch-'+kind,w=>perchedBird(w,kind)),bones=palette();
    const base=st.anchor,period=kind==='chicken'?2.6:tall?7:big?5.4:3.45,cycle=st.clock%period;
    const idle=pulse(cycle,.08,.40),hops=pulse(act,.35,.67)+pulse(act,.84,1.17);
    const hopProgress=clamp((cycle-.08)/.32),orbit=(Math.floor(st.clock/period)+hopProgress*hopProgress*(3-2*hopProgress))*.76+st.id*.48;
    const air=st.flying?pulse(st.clock%12,5.2,8.5):0;
    const x=base.x+.21*roam*Math.sin(orbit)+.48*air,z=base.z+.13*roam*Math.sin(orbit*1.9)+.12*air;
    const heading=.45+.68*Math.sin(orbit*.65),pitch=.39*pulse(cycle,1.12,1.66)*(1-st.notice);
    const root=trs(x,(tall?.25:.114)*scale+idle*.033+(big?.028:.072)*hops+.68*air,z,pitch-.12*air,heading,.035*Math.sin(orbit),scale);
    bones.set(root,0);
    const attention=st.notice*Math.max(-.95,Math.min(.95,angleTo(x,z,player,heading)));
    const chirp=pulse(act,.12,.35)+pulse(act,.46,.67);
    const head=mul(root,trs(0,.065,.076,pitch*.68-.15*chirp,attention+.13*Math.sin(time*2.4),.29*pulse(act,.94,1.89)-.15*pulse(act,1.89,2.42)));
    bones.set(head,16);bones.set(mul(head,trs(0,.010,.053,.40*chirp)),7*16);
    for(let j=0;j<2;j++){
      const s=j?1:-1,wave=Math.sin((act-.35)*23)*(pulse(act,.35,1.18));
      bones.set(mul(root,trs(s*.047,.012,0,-.06,s*(.10-1.27*air),s*(.12+.36*wave+.54*air*Math.sin(time*30)))),(2+j)*16);
      bones.set(mul(root,trs(s*.025,tall?-.25:-.113,.013,-.13-.60*hops*(j?.8:1))),(5+j)*16);
    }
    bones.set(mul(root,trs(0,.024,-.115,.12+.18*pulse(cycle,.58,.94)+.17*hops)),4*16);
    return {geometry:geo,bones};
  }
  function pollinator(time,st,act){
    const geo=model('swallowtail',butterflyGeometry),bones=palette();
    const p=st.anchor,phase=time*.82,wake=pulse(act,.08,3.15);
    const lift=.16+.18*(.5+.5*Math.sin(phase));
    const x=p.x+.42*Math.sin(phase)+wake*.21*Math.sin(act*2.8),z=p.z+.32*Math.sin(phase*1.8),y=.76+lift+.27*wake;
    const root=trs(x,y,z,.11*Math.sin(phase),Math.atan2(.42*Math.cos(phase),.57*Math.cos(phase*1.8)),.19*Math.sin(phase*1.8),1.05);
    bones.set(root,0);
    const beat=Math.sin(st.flap),rest=.70+.30*Math.sin(time*.71);
    for(let j=0;j<2;j++){
      const s=j?1:-1,open=.63+.61*beat*rest;
      bones.set(mul(root,trs(s*.003,0,.006,.01,s*.04,s*open)),(1+j*2)*16);
      bones.set(mul(root,trs(s*.003,0,-.003,.025,s*.07,s*(open*.92-.08))),(2+j*2)*16);
    }
    return {geometry:geo,bones};
  }
  let last=null;
  function update(time,player=null,room=''){
    const dt=last===null?0:Math.min(.22,Math.max(0,time-last));last=time;
    const result=[];
    for(const a of animals){
      if(a.flying&&a.species==='gull'){
        if(listed)result.push(glide(time,a.id%2,a.anchor));else result.push(glide(time,0),glide(time,1));continue;
      }
      const dist=player&&a.room===(room||'')?Math.hypot(player.x-(a.x??a.anchor.x),player.z-(a.z??a.anchor.z)):Infinity;
      const interest=clamp((2.9-dist)/1.30),age=time-a.activeAt;
      a.notice+=(Math.max(interest,pulse(age,0,2.75))-a.notice)*(1-Math.exp(-dt*4.0));
      a.clockRate=age<2.8?0:Math.max(.03,1-a.notice*.97);
      a.clock+=dt*a.clockRate; a.flap=((a.flap||0)+dt*(24-4*a.notice))%tau;
      const current=a.species==='cat'||a.species==='dog'?tabby(time,a,age,player):a.species==='rabbit'?rabbit(time,a,age,player):
        a.species==='butterfly'?pollinator(time,a,age):percher(time,a,age,player);
      a.x=current.bones[12];a.y=current.bones[13];a.z=current.bones[14];
      result.push(current);
    }
    return result;
  }
  function verb(a){return '觀察'+speciesName[a.species]}
  function available(a){return a&&Number.isFinite(a.x)&&!(a.flying&&a.species==='gull')}
  update.point=id=>{const a=animals[id];return available(a)?{x:a.x,y:a.y,z:a.z,room:a.room}:null};
  update.nearest=(player,room)=>{
    let best=null;
    for(const a of animals){
      if(!available(a)||a.room!==(room||''))continue;
      const distance=Math.hypot(player.x-a.x,player.z-a.z);
      if(distance<=playerRange&&(!best||distance<best.distance))best={id:a.id,distance,verb:verb(a)};
    }
    return best;
  };
  update.pick=(eye,ray,limit=Infinity)=>{
    let best=null;
    for(const a of animals){
      if(!available(a))continue;
      // A slightly tolerant ellipsoid still respects the world picker's wall and avatar occlusion tests.
      const [rx,ry,rz]=a.species==='dog'?[.45,.40,.50]:a.species==='egret'?[.30,.55,.36]:a.species==='chicken'?[.24,.30,.26]:a.species==='cat'?[.31,.25,.34]:a.species==='gull'?[.26,.23,.30]:a.species==='rabbit'?[.20,.25,.22]:a.species==='butterfly'?[.13,.11,.13]:[.13,.14,.15];
      const dx=(eye[0]-a.x)/rx,dy=(eye[1]-a.y)/ry,dz=(eye[2]-a.z)/rz,vx=ray[0]/rx,vy=ray[1]/ry,vz=ray[2]/rz;
      const A=vx*vx+vy*vy+vz*vz,B=dx*vx+dy*vy+dz*vz,C=dx*dx+dy*dy+dz*dz-1,D=B*B-A*C;
      if(D<0||A<=0)continue;
      const distance=(-B-Math.sqrt(D))/A;
      if(distance>0&&distance<limit&&(!best||distance<best.distance))best={id:a.id,distance,verb:verb(a)};
    }
    return best;
  };
  update.inspect=(id,player,time)=>{
    const a=animals[id];if(!available(a)||Math.hypot(player.x-a.x,player.z-a.z)>playerRange+.05)return false;
    if(time-a.activeAt<2.9)return true;
    a.activeAt=time;a.count++;
    if(['cat','sparrow','gull','chicken','egret'].includes(a.species))window.questAudio?.play(a.species==='chicken'||a.species==='egret'?'bird':a.species,{distance:Math.hypot(player.x-a.x,player.z-a.z),intensity:.48});
    return true;
  };
  return update;

};
