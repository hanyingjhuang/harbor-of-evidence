// Local synthesis keeps the harbor audible offline. All source nodes share one context.
(() => {
  'use strict';
  const profiles = {
    // Outdoor layer, foliage, indoor ventilation, fan frequency, instrument detail.
    '11287972': [.58,.33,.56,66,'stage'],
    '30209399': [.39,.44,.52,83,'pipette'],
    '5279523':  [.35,.67,.30,57,'lens'],
    '28445469': [.48,.25,.67,72,'scan'],
    '22397650': [.45,.40,.38,54,'slide'],
    '22722843': [.90,.19,.50,62,'tube'],
    '28596308': [.34,.54,.40,58,'glass'],
    '24265155': [.55,.55,.33,77,'shutter'],
    '27811275': [.69,.35,.51,89,'vent'],
    '29180633': [.46,.98,.23,49,'reeds'],
    '19073976': [.31,.52,.22,52,'clock'],
    '21399628': [.37,.31,.66,104,'sort'],
    '40738104': [.33,.89,.36,46,'water']
  };
  // Baseline air spectrum and intermittent outdoor sources follow the constructed map.
  const habitats={
    city:[154,.071,'street'],library:[320,.025,'pages'],hill:[500,.055,'grass'],
    alpine:[295,.091,'ridge'],canyon:[215,.083,'rock'],estuary:[345,.088,'wetland'],
    rainforest:[1050,.069,'canopy'],dunes:[925,.085,'sand'],railyard:[135,.088,'rail'],
    terraces:[520,.055,'fields'],cloister:[255,.035,'bell'],cleanroom:[400,.061,'hvac'],
    orchard:[870,.053,'leaves']
  };
  const clip=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const range=(lo,hi)=>lo+Math.random()*(hi-lo);
  const valid=(v,d)=>Number.isFinite(v)?v:d;
  const TAU=Math.PI*2;
  let profile=profiles['11287972'], muted=false, unlocked=false, context, master, roomSend;
  let noiseBuffer, layers, timer, suspendTimer, stride=0, side=1, elapsed=0, nextDetail=0, nextWave=0, nextBird=0;
  let currentCase='',plan,habitat=habitats.city,indoors=false,roomId='',lastSurface='stone';
  let ambientVoices,ambientPass=false;
  const listener={x:0,z:0,yaw:0};
  try{muted=localStorage.getItem('harbor.audio.muted.v1')==='1'}catch{}
  function gainNode(value,destination){
    const gain=context.createGain();gain.gain.value=value;gain.connect(destination);return gain;
  }
  function panNode(position,destination){
    if(!context.createStereoPanner)return destination;
    const pan=context.createStereoPanner();pan.pan.value=clip(position,-1,1);pan.connect(destination);return pan;
  }
  function filter(type,freq,q){
    const node=context.createBiquadFilter();node.type=type;node.frequency.value=freq;node.Q.value=q;return node;
  }
  function ensureContext(){
    if(context)return true;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{context=new Audio()}catch{return false}
    const limiter=context.createDynamicsCompressor();
    limiter.threshold.value=-17;limiter.knee.value=14;limiter.ratio.value=3.5;
    limiter.attack.value=.006;limiter.release.value=.18;limiter.connect(context.destination);
    master=gainNode(0,limiter);
    const size=Math.ceil(context.sampleRate*4.1);
    noiseBuffer=context.createBuffer(1,size,context.sampleRate);
    const samples=noiseBuffer.getChannelData(0);
    for(let i=0;i<size;i++)samples[i]=Math.random()*2-1;
    const reverb=context.createConvolver(),tail=Math.ceil(context.sampleRate*.43);
    const impulse=context.createBuffer(2,tail,context.sampleRate);
    for(let ch=0;ch<2;ch++){
      const data=impulse.getChannelData(ch);
      for(let i=0;i<tail;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/tail,4.3);
    }
    reverb.buffer=impulse;reverb.connect(master);roomSend=gainNode(0,reverb);
    function bed(hz,q,pan){
      const source=context.createBufferSource(),f=filter('bandpass',hz,q);
      source.buffer=noiseBuffer;source.loop=true;source.connect(f);
      const panner=panNode(pan,master),volume=gainNode(.0001,panner);f.connect(volume);
      source.start(0,range(.1,3.9));return {f,volume,panner};
    }
    const hum=context.createOscillator(),humAmp=gainNode(.0001,master);
    hum.type='sine';hum.frequency.value=profile[3];hum.connect(humAmp);hum.start();
    ambientVoices=gainNode(1,master);
    layers={terrain:bed(310,.55,-.18),leaf:bed(1600,.50,.35),air:bed(430,.61,-.05),hum,humAmp};
    return true;
  }
  const active=()=>context&&unlocked&&!muted&&!document.hidden&&context.state==='running';
  function applyAudibility(){
    clearTimeout(suspendTimer);clearInterval(timer);
    if(!context)return;
    const on=unlocked&&!muted&&!document.hidden;
    master.gain.setTargetAtTime(on?.77:0,context.currentTime,.075);
    if(!on){
      suspendTimer=setTimeout(()=>{if(muted||document.hidden)context.suspend().catch(()=>{})},450);
      return;
    }
    context.resume().catch(()=>{});
    updateBeds();timer=setInterval(tick,240);
  }
  function unlock(){
    if(muted||document.hidden)return;
    if(!ensureContext())return;
    if(!unlocked||context.state!=='running'){unlocked=true;applyAudibility()}
  }
  function syncButtons(){
    for(const el of document.querySelectorAll('[data-quest-audio]')){
      const label=muted?'開啟環境音效':'關閉環境音效';
      el.setAttribute('aria-label',label);el.setAttribute('aria-pressed',String(!muted));el.title=label;
      if(!el.querySelector('svg,img'))el.textContent=muted?'音效關':'音效開';
      el.dataset.muted=String(muted);
    }
  }
  function toggle(){
    muted=!muted;try{localStorage.setItem('harbor.audio.muted.v1',muted?'1':'0')}catch{}
    if(!muted){unlock()}applyAudibility();syncButtons();return muted;
  }
  document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
  document.addEventListener('keydown',unlock,{capture:true,passive:true});
  document.addEventListener('click',event=>{if(event.target?.closest?.('[data-quest-audio]'))toggle()});
  document.addEventListener('visibilitychange',applyAudibility);
  window.addEventListener('pagehide',()=>{clearInterval(timer);if(context)context.suspend().catch(()=>{})});
  window.addEventListener('pageshow',applyAudibility);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncButtons,{once:true});else syncButtons();

  function scene(id){
    if(String(id)===currentCase)return;
    currentCase=String(id);profile=profiles[currentCase]||profiles['11287972'];
    plan=window.harborQuestSetup?.(id);habitat=habitats[plan?.biome]||habitats.city;
    if(ambientVoices){
      const old=ambientVoices;old.gain.setTargetAtTime(0,context.currentTime,.04);
      setTimeout(()=>old.disconnect(),320);ambientVoices=gainNode(1,master);
    }
    if(plan?.spawn)Object.assign(listener,plan.spawn);
    indoors=false;roomId='';stride=0;lastSurface='stone';
    elapsed=0;nextDetail=range(2,5);nextWave=range(2,5);nextBird=range(8,17);
    zones=Array.isArray(plan?.zones)?plan.zones:[];nextZone=range(2,6);updateBeds();
  }
  function updateBeds(){
    if(!context||!layers)return;
    const t=context.currentTime,gust=.68+.21*Math.sin(.16*t+.7)+.09*Math.sin(.81*t);
    const garden=nearest((plan?.cfg?.green||[]).map(([x,z])=>({x,z})),10);
    const stream=waterSource(), feature=outdoorSource();
    const hvac=nearest(plan?.rooms||[],8),damp=indoors?.092:1;
    const ease=(p,v,lag=.44)=>p.setTargetAtTime(v,t,lag);
    const pan=(layer,value)=>{if(layer.panner.pan)ease(layer.panner.pan,value,.32)};
    const [center,gain]=habitat,site=plan?.biome==='estuary'&&stream?stream:feature;
    ease(layers.terrain.volume.gain,gain*(.73+.52*gust)*(.35+.65*site.level)*damp);
    ease(layers.terrain.f.frequency,center*(.80+.28*gust)*(indoors?.63:1));pan(layers.terrain,site.pan*.68);
    ease(layers.leaf.volume.gain,profile[1]*garden.level*damp*(.030+.071*gust));
    ease(layers.leaf.f.frequency,(indoors?460:920)+800*gust);pan(layers.leaf,garden.pan);
    ease(layers.air.volume.gain,profile[2]*(indoors?.085:.018*hvac.level));
    ease(layers.air.f.frequency,profile[3]*(indoors?5.4:3.1));pan(layers.air,hvac.pan*.64);
    ease(layers.hum.frequency,profile[3],.35);ease(layers.humAmp.gain,profile[2]*(indoors?.014:.002*hvac.level));
    ease(roomSend.gain,indoors?.21:.028,.28);
  }
  function nearest(points,radius){
    let best={level:0,pan:0,distance:Infinity};
    for(const p of points){const here=position(p.x,p.z,radius);if(here.distance<best.distance)best=here}
    return best;
  }
  function waterSource(){
    // Axis x means a channel with a fixed x coordinate, extending along z.
    const points=(plan?.cfg?.channels||[]).filter(c=>c[4]==='water').map(([axis,center])=>
      axis==='x'?{x:center,z:clip(listener.z,-17,17)}:{x:clip(listener.x,-23,23),z:center});
    return points.length?nearest(points,6.6):null;
  }
  function outdoorSource(){
    const coords=(plan?.cfg?.features||[]).map(([x,z])=>({x,z}));
    if(coords.length&&(habitat===habitats.cloister||habitat===habitats.railyard))return position(coords[0].x,coords[0].z,14);
    if(habitat===habitats.orchard||habitat===habitats.rainforest||habitat===habitats.hill){
      return nearest((plan?.cfg?.green||[]).map(([x,z])=>({x,z})),13);
    }
    return nearest(coords,14);
  }
  function voice(pan){
    const target=ambientPass?ambientVoices:master,panner=panNode(pan,target),bus=gainNode(1,panner);
    bus.connect(roomSend);
    return {bus,panner,target};
  }
  function envelope(src,filterNodes,amp,start,duration,attack,pan){
    if(amp<.0001)return;
    const {bus,panner,target}=voice(pan),g=context.createGain();const floor=.00001;
    g.gain.setValueAtTime(floor,start);
    g.gain.exponentialRampToValueAtTime(Math.max(.00002,amp),start+Math.min(duration*.45,attack));
    g.gain.exponentialRampToValueAtTime(floor,start+duration);
    let previous=src;for(const f of filterNodes){previous.connect(f);previous=f}previous.connect(g);g.connect(bus);
    src.onended=()=>{src.disconnect();for(const f of filterNodes)f.disconnect();g.disconnect();bus.disconnect();if(panner!==target)panner.disconnect()};
    if(src.buffer)src.start(start,range(0,2.6));else src.start(start);
    src.stop(start+duration+.012);
  }
  function rustle(hz,to,duration,vol,pan=0,delay=0,q=.8,attack=.012){
    if(vol<=0)return;
    const t=context.currentTime+delay,src=context.createBufferSource();src.buffer=noiseBuffer;src.loop=true;
    const f=filter('bandpass',hz,q);f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(to,t+duration);
    envelope(src,[f],vol,t,duration,attack,pan);
  }
  function note(from,to,duration,vol,pan=0,delay=0,type='sine',attack=.009,formant=0){
    if(vol<=0)return;
    const t=context.currentTime+delay,src=context.createOscillator();src.type=type;
    src.frequency.setValueAtTime(from,t);src.frequency.exponentialRampToValueAtTime(to,t+duration);
    envelope(src,formant?[filter('bandpass',formant,1.4)]:[],vol,t,duration,attack,pan);
  }
  function chirp(kind,vol,pan){
    const k=range(.87,1.12);
    if(kind==='cat'){
      note(445*k,690*k,.19,.080*vol,pan,0,'sawtooth',.055,1060);
      note(685*k,310*k,.46,.073*vol,pan,.155,'sawtooth',.045,890);
    }else if(kind==='gull'){
      note(760*k,1310*k,.15,.064*vol,pan,0,'triangle',.04);
      note(1260*k,770*k,.38,.072*vol,pan,.10,'sawtooth',.055,1570);
      rustle(1750,920,.29,.045*vol,pan,.17,2,.045);
    }else{
      const calls=Math.random()<.55?2:3;
      for(let j=0;j<calls;j++)note(range(2100,2680)*k,range(2900,3650)*k,.065+Math.random()*.055,.036*vol,pan,j*.135,'sine',.021);
    }
  }
  const steps={
    stone:[700,3900,115,.16],tile:[1000,4300,130,.17],wood:[520,2150,170,.23],
    grass:[420,3100,70,.11],gravel:[980,5600,95,.19],metal:[1120,3700,195,.29],
    sand:[310,1800,66,.13],water:[630,2300,78,.21]
  };
  function step(surface,weight,pan,kind='step',offset=0){
    const [lo,hi,res,ring]=steps[surface]||steps.stone,k=range(.87,1.13);
    const force=clip(weight,.05,2.2),firm=surface!=='grass'&&surface!=='sand';
    note(res*k*.93,res*k*.48,.082+.026*force,.078*force,pan,offset,'sine',.006);
    rustle(lo*k,lo*.48,.085+force*.028,.13*force,pan,offset,.65,.007);
    rustle(hi*k,hi*.47,.064+force*.026,.063*force,pan,offset+.037,.8,.016);
    if(firm&&(surface==='metal'||surface==='wood'))note(res*(surface==='metal'?4.4:2.4),res*(surface==='metal'?4.3:2.29),ring,.023*force,pan,offset+.007,'sine');
    if(surface==='gravel'||surface==='grass'||surface==='sand'){
      for(let j=0;j<3;j++)rustle(hi*range(.65,1.25),hi*.45,range(.033,.085),.052*force,pan,offset+.016+j*.019,1.25);
    }
    if(kind==='land')rustle(190,75,.19,.11*force,pan,offset+.025,.70,.015);
  }
  // The village clock, when the page keeps one, so night sounds do not play at noon.
  function hourNow(){const m=window.villageDebug?.state?.().min;return Number.isFinite(m)?m/60%24:12}
  function position(x,z,radius=15){
    const dx=x-listener.x,dz=z-listener.z,d=Math.hypot(dx,dz);
    return {distance:d,pan:clip((dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/Math.max(d,2),-1,1)*.85,level:1/(1+(d/radius)**2)};
  }
  function play(type,options={}){
    if(!active())return;
    const pan=clip(valid(options.pan,0),-1,1),vol=clip(valid(options.intensity,1),0,2)/(1+(Math.max(0,valid(options.distance,0))/7)**2);
    if(vol<.015)return;
    const floor=options.surface||lastSurface,k=range(.90,1.10);
    switch(type){
      case 'walk':case 'run':case 'step':step(floor,vol*(type==='run'?1.2:.80),pan);break;
      case 'jump':rustle(760*k,1650*k,.14,.095*vol,pan);rustle(2100,980,.12,.045*vol,pan,.04);break;
      case 'land':step(floor,vol*1.38,pan,'land');step(floor,vol*.53,-pan,'step',.054);break;
      case 'climb':rustle(1600,550,.21,.15*vol,pan);note(200*k,107*k,.11,.064*vol,pan,.065,'triangle');break;
      case 'sit': case 'stand':rustle(1750,520,.33,.10*vol,pan,0,.75,.075);note(216*k,126*k,.16,.032*vol,pan,.10,'triangle');break;
      case 'cat':case 'gull':case 'bird':case 'sparrow':chirp(type,vol,pan);break;
      case 'door':rustle(620,1030,.48,.12*vol,pan,0,1.5,.09);rustle(950,290,.12,.095*vol,pan,.37);note(130,75,.10,.075*vol,pan,.39);break;
      case 'paper':case 'collect':case 'item':rustle(3100,1300,.17,.12*vol,pan,0,.75,.037);rustle(1700,3500,.13,.09*vol,pan,.085,1);break;
      case 'bench':case 'inspect':rustle(2600,800,.056,.094*vol,pan);note(400*k,180*k,.069,.035*vol,pan,.032,'triangle');break;
      case 'talk':rustle(1450,640,.21,.043*vol,pan,0,.7,.06);break;
      case 'blocks':note(520*k,470*k,.05,.09*vol,pan,0,'triangle');note(470*k,430*k,.05,.07*vol,pan,.17,'triangle');note(500*k,460*k,.04,.05*vol,pan,.29,'triangle');break;
      case 'can':rustle(420,180,.14,.13*vol,pan,0,1.2,.01);note(1750,1690,.09,.03*vol,pan,.16,'triangle');break;
      case 'splash':rustle(900,2400,.36,.12*vol,pan,0,1.2,.06);rustle(2600,760,.26,.08*vol,pan,.14,1,.03);break;
      case 'success':note(430,430,.20,.047*vol,pan);note(645,645,.30,.040*vol,pan,.11);break;
      case 'wrong':note(290,284,.14,.047*vol,pan);break;
    }
  }
  function terrainSurface(){
    if(indoors)return 'tile';
    const cfg=plan?.cfg;if(!cfg)return 'stone';
    const {x,z}=listener;
    for(const [axis,center,width,bridges] of cfg.channels||[]){
      const cross=axis==='x'?x:z,along=axis==='x'?z:x;
      if(Math.abs(cross-center)<=width*.5+.23 && bridges.some(b=>Math.abs(along-b)<1.61))return 'wood';
    }
    for(let i=1;i<cfg.path.length;i++){
      const [sx,sz]=cfg.path[i-1],[ex,ez]=cfg.path[i],dx=ex-sx,dz=ez-sz;
      const t=clip(((x-sx)*dx+(z-sz)*dz)/(dx*dx+dz*dz||1),0,1);
      if(Math.hypot(x-sx-t*dx,z-sz-t*dz)<1.38)return 'stone';
    }
    const surface={hill:'grass',alpine:'gravel',canyon:'gravel',estuary:'grass',rainforest:'grass',dunes:'sand',railyard:'gravel',terraces:'grass',orchard:'grass'};
    return surface[plan.biome]||'stone';
  }
  function frame(data={}){
    listener.x=valid(data.x,listener.x);listener.z=valid(data.z,listener.z);listener.yaw=valid(data.yaw,listener.yaw);
    indoors=Boolean(data.room||data.room===0)&&data.room!==-1;
    roomId=data.room;
    if(data.surface)lastSurface=data.surface;
    const speed=Math.max(0,valid(data.speed,0)),dt=clip(valid(data.dt,0),0,.15);
    if(!active()||!data.grounded||speed<.25){stride=0;return}
    const stepLength=clip(.39+.15*speed,.44,1.06);
    stride+=speed*dt;
    if(stride>=stepLength){
      stride%=stepLength;side*=-1;
      lastSurface=data.surface||terrainSurface();
      step(lastSurface,clip(.39+.17*speed,.45,1.48),side*.115);
    }
  }
  function interiorDetail(kind,vol,pan){
    const k=range(.86,1.15),n=(from,to,dur,amp,d=0,t='sine')=>note(from*k,to*k,dur,amp*vol,pan,d,t);
    const r=(from,to,dur,amp,d=0,q=1)=>rustle(from*k,to*k,dur,amp*vol,pan,d,q);
    if(kind==='stage'){r(850,530,.19,.085);n(250,160,.07,.03,.18,'triangle')}
    if(kind==='lens'){n(340,320,.18,.037,0,'triangle');r(2100,1200,.046,.087,.22)}
    if(kind==='pipette'){r(1300,850,.11,.065);r(2400,800,.055,.065,.22);n(540,240,.09,.018,.225)}
    if(kind==='scan'){r(320,560,.82,.13,0,3);r(560,310,.62,.095,.7,3)}
    if(kind==='slide'||kind==='glass'){r(850,1500,.26,.062);n(kind==='glass'?1740:1170,kind==='glass'?1700:1130,.21,.030,.22)}
    if(kind==='tube'){r(500,320,.68,.11,0,2);n(210,74,.13,.08,.58);r(750,350,.14,.08,.60)}
    if(kind==='shutter'){r(1850,740,.065,.12);r(1200,860,.044,.078,.12)}
    if(kind==='vent'){r(620,400,.91,.11,0,2);n(103,99,.79,.024,0,'triangle')}
    if(kind==='reeds'){r(1750,980,.74,.11);r(1300,1850,.6,.073,.45)}
    if(kind==='clock'){for(let i=0;i<4;i++){r(i%2?1650:2650,750,.04,.10,i*.72);n(i%2?740:920,520,.063,.018,i*.72)}}
    if(kind==='sort'){for(let i=0;i<4;i++){r(2900,2000,.034,.055,i*.10);n(880,460,.046,.019,i*.10)}}
    if(kind==='water'){for(let i=0;i<3;i++)n(range(1150,1570),range(420,660),.11,.043,i*.27)}
  }
  function environmentDetail(kind,point){
    const v=point.level*(indoors?.095:1),p=point.pan,k=range(.90,1.12);
    const noise=(a,b,d,amp,q=1,delay=0)=>rustle(a*k,b*k,d,amp*v,p,delay,q,Math.min(d*.24,.16));
    const tone=(a,b,d,amp,delay=0,type='sine')=>note(a*k,b*k,d,amp*v,p,delay,type,Math.min(d*.16,.07));
    switch(kind){
      case 'street':noise(198,106,1.8,.115,.68);tone(103,82,1.55,.031,.11,'triangle');break;
      case 'pages':noise(1650,3200,.22,.068);noise(2800,900,.18,.048,.76,.14);break;
      case 'grass':noise(1260,1690,.84,.11,.65);noise(1660,940,1.13,.075,.70,.4);break;
      case 'ridge':noise(340,795,2.50,.16,2.3);tone(306,354,1.33,.021,.7);break;
      case 'rock':noise(470,212,1.9,.11,1.8);tone(305,261,.075,.051);tone(487,420,.085,.026,.18);break;
      case 'wetland':noise(810,305,1.4,.16,.64);noise(670,480,.69,.078,.7,.82);break;
      case 'canopy':noise(2200,1200,.72,.10,.70);for(let i=0;i<3;i++)tone(1300,650,.085,.052,range(.08,.9));break;
      case 'sand':noise(2500,1550,1.6,.14,.9);noise(1710,2440,.79,.084,.8,.71);break;
      case 'rail':noise(330,225,1.45,.15,1.5);for(let i=0;i<3;i++)tone(610,560,.23,.043,i*.24,'triangle');break;
      case 'fields':noise(2170,2680,.77,.10,.72);noise(2200,1520,1.1,.10,.67,.3);break;
      case 'bell':tone(460,458,1.36,.065);tone(1119,1118,.74,.025);break;
      case 'hvac':noise(355,470,1.5,.11,2);tone(112,115,1.20,.022,.05,'triangle');break;
      case 'leaves':noise(1750,2200,1.18,.12,.58);noise(2600,1550,.73,.081,.7,.36);break;
    }
  }
  // Places that make their own noise. Each is a point, a reach in meters and what is heard there;
  // the nearest few sound at a level set by distance, so the street, the water, the fields and the
  // school all come up as you walk into them and fade as you leave. Set by the scene, not hard-coded.
  let zones=[],nextZone=0;
  function zoneSound(kind,level,pan){
    const k=range(.88,1.14);
    if(level<=.012)return;
    if(kind==='traffic'){
      // A scooter going past: the two-stroke rises, passes and falls away.
      note(118*k,186*k,.9,.055*level,pan-.3,0,'sawtooth',.14,320);
      note(186*k,96*k,1.25,.048*level,pan+.35,.85,'sawtooth',.05,260);
    }else if(kind==='market'){
      // Voices and a shutter: no words, just the shape of a crowd.
      for(let i=0;i<3;i++)rustle(range(380,760),range(300,620),range(.35,.7),.030*level,pan+range(-.3,.3),i*range(.3,.9),1.5,.08);
    }else if(kind==='surf'){
      rustle(range(230,330),range(130,190),range(2.2,3.4),.085*level,pan,0,.55,.7);
    }else if(kind==='water'){
      rustle(range(900,1300),range(650,980),range(1.1,1.9),.040*level,pan,0,1.1,.3);
    }else if(kind==='cicada'){
      // Cicadas in the heat: a dense band that swells and drops.
      rustle(range(3400,4400),range(3000,4000),range(1.8,3.2),.042*level,pan,0,2.6,.55);
    }else if(kind==='frogs'){
      for(let i=0;i<4;i++)note(range(230,330)*k,range(180,260)*k,range(.1,.18),.030*level,pan+range(-.4,.4),i*range(.18,.5),'square',.02,640);
    }else if(kind==='school'){
      for(let i=0;i<4;i++)note(range(620,1150)*k,range(520,900)*k,range(.14,.3),.024*level,pan+range(-.5,.5),i*range(.15,.6),'triangle',.03,0);
    }else if(kind==='harbor'){
      note(96*k,88*k,1.5,.05*level,pan,0,'sawtooth',.4,180);
      rustle(range(700,1100),range(500,800),range(.5,.9),.03*level,pan,range(.4,1.2),1.3,.2);
    }else if(kind==='rail'){
      rustle(range(200,280),range(150,210),range(2.6,3.8),.055*level,pan,0,.7,1.1);
    }else if(kind==='dog'){
      for(let i=0;i<2;i++)note(range(300,420)*k,range(170,240)*k,range(.13,.2),.05*level,pan,i*range(.26,.5),'sawtooth',.012,700);
    }else if(kind==='temple'){
      note(282*k,278*k,2.6,.042*level,pan,0,'sine',.02,0);
      note(563*k,556*k,1.9,.018*level,pan,.02,'sine',.02,0);
    }
  }
  function tick(){
    if(!active())return;
    elapsed+=.24;updateBeds();ambientPass=true;
    try{
      if(elapsed>=nextWave){
        nextWave=elapsed+range(6,12);
        const stream=waterSource();
        const src=habitat===habitats.estuary&&stream?stream:outdoorSource();
        environmentDetail(habitat[2],src);
        if(habitat===habitats.terraces&&stream&&stream.distance<10){
          rustle(1300,770,.88,.095*stream.level*(indoors?.09:1),stream.pan,0,.74,.19);
        }
      }
      if(elapsed>=nextDetail){
        nextDetail=elapsed+(profile[4]==='clock'?range(4.5,7):range(6.5,14));
        const bench=plan?.stations?.[4],point=bench?position(bench.x,bench.z,7):{level:0,pan:0};
        const sameRoom=indoors&&bench?.room===roomId;
        interiorDetail(profile[4],point.level*(sameRoom?.91:.18),point.pan);
      }
      // The places that make their own noise, one at a time, chosen among those within earshot.
      if(zones.length&&elapsed>=nextZone){
        nextZone=elapsed+range(3.4,8.2);
        const heard=[];
        for(const z of zones){
          const q=position(z.x,z.z,z.r);
          if(q.level>.05&&(!z.hours||hourNow()>=z.hours[0]&&hourNow()<z.hours[1]))heard.push({z,q});
        }
        if(heard.length){
          const pickOne=heard[Math.floor(Math.random()*heard.length)];
          zoneSound(pickOne.z.kind,pickOne.q.level*(indoors?.22:1),pickOne.q.pan);
        }
      }
      if(elapsed>=nextBird){
        nextBird=elapsed+range(13,30);
        const source=plan?.wildlife?.find(a=>a.kind==='flight');
        if(source&&['estuary','dunes','alpine','canyon','city','railyard','cleanroom'].includes(plan.biome)){
          const point=position(source.x,source.z,12);
          chirp(['estuary','dunes'].includes(plan.biome)?'gull':'sparrow',point.level*(indoors?.04:.48),point.pan);
        }
      }
    }finally{ambientPass=false}
  }
  function motif(pitches){
    if(!active())return;
    pitches.forEach((pitch,i)=>{const frequency=440*Math.pow(2,(pitch-69)/12);note(frequency,frequency,.35,.055,0,.04+i*.20)});
  }
  window.questAudio={scene,frame,play,motif,toggle,get muted(){return muted},syncButtons};
})();
