// Fixtures are dimensioned in meters. Only the load-bearing bodies enter navigation.
window.furnishHarbor = function furnishHarbor(api) {
  const TAU = 2*Math.PI;
  const M='#76837d', dark='#424e4e', cream='#d7d4c5', sage='#919d86', teak='#ad8962';
  const metal='metal', wood='wood', stone='stone', fabric='fabric', glass='glass';
  function options(material,solid=false,ry=0){return {material,collision:solid,ry};}
  function box(x,y,z,w,h,d,color,material=metal,solid=false,ry=0){
    api.box(x,y,z,w,h,d,color,options(material,solid,ry));
  }
  function cylinder(x,y,z,r0,r1,h,color,material=metal,solid=false){
    api.cone(x,y,z,r0,r1,h,color,{...options(material,solid),segments:Math.max(r0,r1)>.22?32:14});
  }
  function ell(x,y,z,rx,ry,rz,col,material=metal){
    api.ellipsoid(x,y,z,rx,ry,rz,col,{material,segments:12,rings:7});
  }
  const rods=new Map();
  function segment(a,b,r,c,material=metal,r2=r,sides=8){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz);
    if(length<.0001)return;
    const d=[dx/length,dy/length,dz/length],side=Math.abs(d[1])>.91?[0,d[2],-d[1]]:[d[2],0,-d[0]];
    const mag=Math.hypot(...side),u=side.map(v=>v/mag),v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
    const key=material+c;
    if(!rods.has(key))rods.set(key,{xyz:[],ids:[],c,material});
    const g=rods.get(key),n=g.xyz.length/3;
    for(const [p,rad] of [[a,r],[b,r2]])for(let j=0;j<sides;j++){
      const co=Math.cos(TAU*j/sides)*rad,si=Math.sin(TAU*j/sides)*rad;
      g.xyz.push(p[0]+co*u[0]+si*v[0],p[1]+co*u[1]+si*v[1],p[2]+co*u[2]+si*v[2]);
    }
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      g.ids.push(n+j,n+k,n+j+sides,n+j+sides,n+k,n+k+sides);
    }
  }
  function path(points,r,color,material=metal,sides=7){
    for(let j=1;j<points.length;j++)segment(points[j-1],points[j],r,color,material,r,sides);
  }
  function map2(x,z,a,lx,lz){return [x+Math.cos(a)*lx+Math.sin(a)*lz,z-Math.sin(a)*lx+Math.cos(a)*lz];}
  function wheel(x,y,z,r,sideAxis,tyre='#404746',spokes=0,thick=.022) {
    const [u,v]=sideAxis==='x'?[[0,1,0],[0,0,1]]:[[1,0,0],[0,1,0]];
    const p=(t,rr)=>[x,y,z].map((p,i)=>p+rr*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));
    const steps=28;
    for(let j=0;j<steps;j++) {
      segment(p(j*TAU/steps,r),p((j+1)*TAU/steps,r),thick,tyre,fabric,thick,6);
      if(spokes)segment(p(j*TAU/steps,r-thick*1.15),p((j+1)*TAU/steps,r-thick*1.15),.009,'#9aa8a1',metal,.009,5);
    }
    for(let i=0;i<spokes;i++)segment([x,y,z],p(i*TAU/spokes,r-thick*1.15),.0048,'#8a9790',metal,.0048,4);
  }
  function books(x,y,z,count){
    for(let n=0;n<count;n++){
      const a=(n%3-1)*.07,xx=x+n*.012,zz=z+(n%2)*.015;
      box(xx,y+n*.049+.021,zz,.29,.037,.225,'#d7d2bb',fabric,false,a);
      for(const k of [.003,.042])box(xx,y+n*.049+k,zz,.30,.010,.232,['#708478','#8d7864','#7d8c94'][n%3],fabric,false,a);
    }
  }
  function tote(x,y,z,col){
    ell(x,y+.17,z,.22,.21,.135,col,fabric);
    box(x,y+.315,z,.37,.064,.22,col,fabric);
    for(const dz of [-.087,.087]){
      const arc=[];
      for(let i=0;i<=12;i++){const a=i*Math.PI/12;arc.push([x+.139*Math.cos(a),y+.334+.143*Math.sin(a),z+dz]);}
      path(arc,.013,'#9c8b73',fabric);
    }
    box(x,y+.18,z+.12,.18,.16,.015,'#829280',fabric);
  }
  function bottle(x,y,z,body='#899c97'){
    cylinder(x,y+.113,z,.047,.048,.226,body,metal);
    cylinder(x,y+.244,z,.047,.028,.038,body,metal);
    cylinder(x,y+.276,z,.031,.031,.034,'#65716c',metal);
  }
  function display(x,y,z,scale=1){
    box(x,y+.018*scale,z,.35*scale,.035*scale,.21*scale,M);
    box(x,y+.15*scale,z,.049*scale,.28*scale,.052*scale,M);
    box(x,y+.405*scale,z,.59*scale,.345*scale,.04*scale,dark);
    box(x,y+.405*scale,z+.024*scale,.553*scale,.307*scale,.009*scale,'#697f80',glass);
  }
  function archiveBox(x,y,z,w=.40,d=.29,h=.235,col='#b59e79'){
    box(x,y+h*.47,z,w,h*.94,d,col,wood);
    box(x,y+h*.96,z,w+.015,h*.145,d+.018,'#bfa987',wood);
    box(x,y+h*.66,z+d/2+.004,w*.24,h*.075,.009,'#5e6259',fabric);
    box(x,y+h*.41,z+d/2+.005,w*.22,h*.13,.009,'#d4cfb6',fabric);
  }
  function taskChair(x,z){
    cylinder(x,.255,z,.037,.032,.39,'#6d7974',metal,true);
    for(let i=0;i<5;i++){
      const a=TAU*i/5,ex=x+.30*Math.cos(a),ez=z+.30*Math.sin(a);
      segment([x,.13,z],[ex,.084,ez],.027,M);
      ell(ex,.055,ez,.056,.054,.038,dark,fabric);
    }
    ell(x,.49,z,.266,.068,.247,'#708780',fabric);
    segment([x,.43,z-.15],[x,.80,z-.22],.029,M);
    ell(x,.77,z-.222,.24,.186,.052,'#738a83',fabric);
  }
  function fourLegs(x,y,z,w,d,topY,col,leg=.032){
    for(const xx of [x-w/2,x+w/2])for(const zz of [z-d/2,z+d/2])
      box(xx,(topY+y)/2,zz,leg,topY-y,leg,col);
  }
  // Clinic reception. The desk faces the vestibule and the west-wall furniture
  // leaves a clear aisle from the automatic doors to both consultation positions.
  box(-16.25,.37,-7.07,2.46,.74,.69,'#b7af94',wood,true);
  for(let i=0;i<20;i++)box(-17.40+i*.12,.38,-6.70,.065,.67,.045,teak,wood);
  box(-16.25,.77,-7.07,2.58,.065,.80,'#c7c7b3',stone);
  box(-17.13,.88,-6.77,.81,.21,.12,'#a4a48e',stone);
  box(-17.13,1.01,-6.75,.90,.055,.27,'#bfc3b0',stone);
  display(-16.48,.81,-7.17,.85);
  box(-16.47,.82,-6.92,.40,.024,.14,'#748078');
  books(-15.52,.81,-7.12,2);
  box(-16.99,.83,-7.13,.23,.05,.16,'#686e64');
  ell(-17.005,.879,-7.14,.127,.030,.034,'#5e665e',fabric);
  taskChair(-16.25,-7.92);
  // Waiting-room table and bags are placed on the actual seating surfaces.
  fourLegs(-17.59,.04,-11.81,.55,.43,.39,'#8a8773');
  box(-17.59,.41,-11.81,.70,.068,.57,'#ae9d7c',wood,true);
  books(-17.68,.449,-11.83,2);
  box(-17.41,.485,-11.76,.19,.088,.12,'#a4b1a4',fabric);
  box(-17.41,.539,-11.76,.11,.028,.07,'#e1decd',fabric);
  tote(-16.72,.501,-14.02,'#798978');
  // A compact hydration dispenser at the far end of reception.
  box(-18.14,.48,-6.06,.45,.95,.44,'#b5bcb0',stone,true);
  box(-18.14,.66,-5.831,.285,.254,.018,'#687971');
  for(const xx of [-18.22,-18.06])box(xx,.744,-5.804,.046,.047,.08,'#819494');
  box(-18.14,.505,-5.79,.30,.037,.10,'#8d9b91');
  cylinder(-18.14,1.19,-6.06,.168,.184,.43,'#a2b8b5',glass);
  cylinder(-18.14,1.42,-6.06,.174,.115,.045,'#abc0bc',glass);
  // Open umbrella stand beneath the clinic canopy.
  box(-12.17,.24,-4.30,.40,.48,.34,'#7e8b7d',metal,true);
  box(-12.17,.48,-4.30,.34,.032,.28,'#515e56');
  for(let i=0;i<3;i++){
    const xx=-12.29+i*.11,zz=-4.35+(i%2)*.11;
    segment([xx,.46,zz],[xx+.045,.97+i*.06,zz],.014,'#776d58',wood);
    cylinder(xx,.605,zz,.058,.020,.26,['#526b68','#85826c','#687585'][i],fabric);
    path([[xx+.045,.96+i*.06,zz],[xx+.045,1.02+i*.06,zz],[xx+.077,1.05+i*.06,zz],[xx+.102,1.02+i*.06,zz]],.012,'#76664e',wood);
  }
  // Lab island: enclosed microcentrifuge with lid and controls, a pipette rack,
  // a closed tip box and a removable tube rack. No open cultures are depicted.
  const lx=6.27,lz=-8.12;
  box(lx,.48,lz,2.28,.86,.87,'#adb8aa',stone,true);
  box(lx,.944,lz,2.42,.095,.98,'#677d73',stone);
  for(let i=0;i<3;i++){
    const xx=lx-.72+i*.71;
    box(xx,.47,lz+.45,.681,.67,.028,'#c7cbbd');
    box(xx,.72,lz+.479,.23,.025,.047,'#718079');
  }
  const y=.992;
  box(lx-.63,y+.125,lz,.54,.245,.50,'#d2d5c8',stone);
  ell(lx-.63,y+.25,lz-.035,.273,.083,.212,'#b0c4b5',metal);
  box(lx-.63,y+.152,lz+.255,.33,.10,.014,'#697e7b');
  box(lx-.69,y+.15,lz+.268,.13,.048,.009,'#9cb6ac',glass);
  ell(lx-.52,y+.151,lz+.27,.029,.03,.013,'#b8baa8');
  box(lx+.33,y+.025,lz-.11,.36,.05,.20,'#92a59a');
  box(lx+.32,y+.168,lz-.157,.30,.245,.03,'#879d92');
  box(lx+.32,y+.288,lz-.099,.30,.034,.13,'#b6c3b3');
  for(let i=0;i<3;i++){
    const xx=lx+.22+i*.096;
    segment([xx,y+.125,lz-.035],[xx,y+.392,lz-.11],.016,'#c7c9bc',metal,.027);
    segment([xx,y+.085,lz-.025],[xx,y+.134,lz-.038],.006,'#9ca99c');
    segment([xx,y+.387,lz-.11],[xx,y+.422,lz-.12],.023,['#71939c','#aaa16f','#b69274'][i]);
  }
  box(lx+.81,y+.051,lz+.13,.22,.10,.162,'#93afa0');
  box(lx+.81,y+.109,lz+.13,.225,.018,.165,'#b3c9b9',glass);
  const tx=lx+.03,tz=lz+.24;
  box(tx,y+.041,tz,.205,.06,.12,'#a3aa92');
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)cylinder(tx-.076+i*.049,y+.079,tz-.032+j*.065,.015,.017,.055,'#b5c9ba',glass);
  // Detail the original microscope stations on the long back bench, which are
  // visible at interview distance. Each carries binocular eyepieces, paired
  // focus wheels, stage clips and a small multi-objective turret.
  for(let i=0;i<3;i++){
    const xx=9.90+i*.85,zz=-13.96,by=.97;
    ell(xx,by+.202,zz-.093,.075,.074,.056,'#adb8ad');
    for(const side of [-1,1]){
      segment([xx+side*.054,by+.22,zz-.10],[xx+side*.087,by+.22,zz-.10],.040,'#596760');
      segment([xx+side*.082,by+.22,zz-.10],[xx+side*.105,by+.22,zz-.10],.022,'#465650');
      segment([xx,by+.45,zz+.016],[xx+side*.050,by+.523,zz-.022],.034,'#b4bdb3');
      segment([xx+side*.049,by+.525,zz-.021],[xx+side*.061,by+.605,zz-.06],.023,'#475553');
      segment([xx+side*.060,by+.599,zz-.057],[xx+side*.061,by+.623,zz-.069],.028,'#4a5752');
      segment([xx+side*.04,by+.228,zz+.056],[xx+side*.096,by+.229,zz+.074],.006,'#9eaaa0');
    }
    ell(xx,by+.358,zz+.044,.053,.034,.045,'#88958b');
    for(let n=-1;n<=1;n++)segment([xx+n*.024,by+.35,zz+.041],[xx+n*.035,by+.278,zz+.062],.011,
      ['#a59c77','#8e9e95','#b1a49a'][n+1],metal,.014);
    cylinder(xx,by+.108,zz+.055,.057,.049,.052,'#819086');
    cylinder(xx,by+.142,zz+.055,.041,.041,.012,'#d0d5bc',glass);
  }
  // A shallow wall cabinet, open supply shelf and a splashback give the wet
  // bench a specific physical setting without putting fictional results on display.
  for(const [xx,w] of [[6.73,2.22],[13.74,2.46]]){
    box(xx,2.20,-14.73,w,1.02,.33,'#adb6aa',metal);
    for(let i=0;i<3;i++){
      const dx=xx-w/2+(i+.5)*w/3;
      box(dx,2.20,-14.547,w/3-.034,.94,.033,'#bdc6b7');
      box(dx,2.25,-14.518,w/3-.14,.68,.024,'#9bb0a7',glass);
      box(dx+w/6-.10,1.83,-14.516,.13,.026,.055,'#78877d');
    }
  }
  box(10.23,1.34,-14.84,4.57,.71,.043,'#bcc7b9',stone);
  box(10.20,2.17,-14.67,4.48,.047,.36,'#96a89b');
  for(const xx of [8.22,10.19,12.18]){
    path([[xx,2.13,-14.52],[xx,1.95,-14.82],[xx,2.12,-14.82]],.012,'#8b9c8d');
  }
  for(const [xx,col] of [[8.40,'#bbc4b1'],[8.78,'#92a999'],[10.92,'#b9bba6']]){
    box(xx,2.30,-14.65,.32,.208,.23,col);box(xx,2.416,-14.65,.33,.027,.237,'#c6cbb9');
  }
  for(let i=0;i<4;i++){
    const xx=11.42+i*.145;
    cylinder(xx,2.30,-14.66,.045,.045,.224,'#b9c7bb',glass);
    cylinder(xx,2.424,-14.66,.045,.034,.03,'#95a89c');
  }
  // A stainless service cart with swivel casters, instrument box, trays and rails.
  function cart(x,z){
    for(const xx of [x-.34,x+.34])for(const zz of [z-.24,z+.24]){
      ell(xx,.089,zz,.063,.066,.049,'#525b57',fabric);
      cylinder(xx,.52,zz,.021,.021,.84,'#8e9c94');
    }
    box(x,.19,z,.75,.08,.54,'#a4b1a6',metal,true);
    box(x,.71,z,.75,.052,.54,'#adbaad');
    for(const xx of [x-.355,x+.355])box(xx,.753,z,.032,.071,.53,'#99a89c');
    for(const zz of [z-.25,z+.25])box(x,.753,zz,.75,.071,.026,'#99a89c');
    segment([x-.35,.84,z-.24],[x-.35,.96,z-.24],.022,M);
    segment([x-.35,.96,z-.24],[x-.35,.96,z+.24],.022,M);
    segment([x-.35,.96,z+.24],[x-.35,.84,z+.24],.022,M);
    archiveBox(x,.236,z-.021,.56,.37,.21,'#b1b6a1');
    box(x+.094,.835,z,.37,.18,.29,'#d2d3c5',stone);
    box(x+.094,.932,z,.32,.018,.24,'#a2b2a6');
    box(x-.215,.78,z+.003,.15,.074,.21,'#869e8d');
  }
  cart(16.91,-7.05);
  // Shelving against the laboratory's left wall, beyond the freestanding bench.
  const sx=4.71,sz=-13.93;
  for(const xx of [sx-.72,sx+.72])for(const zz of [sz-.22,sz+.22])
    box(xx,1.02,zz,.051,2.03,.051,'#829085');
  for(let row=0;row<4;row++){
    const sy=.26+row*.47;
    box(sx,sy,sz,1.50,.046,.53,'#9da89b',metal,row===0);
    if(row<3){
      archiveBox(sx-.32,sy+.029,sz,.48,.35,.29,'#b0ad95');
      archiveBox(sx+.25,sy+.029,sz-.03,.46,.32,.27,row===1?'#a7afa2':'#b8b79f');
    }
  }
  // Archive service desk: bound volumes, a document tray, transport trolley.
  // A curved translucent canopy protects the temporary archive station from
  // coastal rain. Posts flank the work surface outside the public approach.
  const shelterX=-13.35,shelterZ=-2.18,sw=4.72,sd=2.45;
  for(const xx of [shelterX-sw/2+.10,shelterX+sw/2-.10]){
    for(const zz of [shelterZ-sd/2+.12,shelterZ+sd/2-.12]){
      cylinder(xx,1.27,zz,.044,.039,2.50,'#74877c',metal,true);
      cylinder(xx,.095,zz,.088,.078,.12,'#8f9a8c');
    }
    const edge=[];
    for(let j=0;j<=10;j++){const v=j/10;edge.push([xx,2.49+.18*Math.sin(v*Math.PI),shelterZ-sd/2+sd*v]);}
    path(edge,.025,'#7b8c80');
  }
  const cover=[],ix=[];
  for(let j=0;j<=10;j++){
    const v=j/10,zz=shelterZ-sd/2+sd*v,yy=2.52+.18*Math.sin(v*Math.PI);
    cover.push(shelterX-sw/2,yy,zz,shelterX+sw/2,yy,zz);
    if(j<10){const a=j*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
    if(j%5===0)segment([shelterX-sw/2,yy-.022,zz],[shelterX+sw/2,yy-.022,zz],.028,'#859388');
  }
  api.mesh(cover,ix,'#a5bcb3',{material:glass});
  const ax=-14.39,az=-1.77;
  box(ax,.43,az,1.21,.84,.65,'#a6997c',wood,true);
  box(ax,.878,az,1.29,.063,.70,'#92795b',wood);
  for(let row=0;row<3;row++){
    box(ax,.18+row*.25,az+.337,1.10,.223,.028,'#acaa90',metal);
    box(ax,.21+row*.25,az+.364,.24,.025,.043,'#6e7869');
  }
  books(ax-.28,.92,az,3);archiveBox(ax+.27,.916,az-.03,.43,.32,.232);
  box(-12.94,.15,-2.79,.96,.075,.55,'#939d8e',metal,true);
  for(const xx of [-13.29,-12.59])for(const zz of [-2.99,-2.59])ell(xx,.079,zz,.065,.068,.04,dark,fabric);
  for(const zz of [-2.99,-2.59])segment([-13.35,.18,zz],[-13.41,.86,zz],.024,M);
  segment([-13.41,.86,-2.99],[-13.41,.86,-2.59],.025,M);
  archiveBox(-12.89,.205,-2.79,.68,.45,.35);
  archiveBox(-12.89,.56,-2.79,.54,.36,.26,'#b3ab8b');
  // Promenade bicycle parking. The wire spokes, tubular racks, crank, fork,
  // saddle, grips and transport basket distinguish actual bicycles at eye level.
  function bicycle(x,z,col,lowStep){
    const y=.398,r=.333,back=x-.54,front=x+.54,seat=[x-.18,.94,z],crank=[x-.09,.40,z],head=[x+.37,.94,z];
    wheel(back,y,z,r,'z','#424a47',12,.024);
    wheel(front,y,z,r,'z','#424a47',12,.024);
    for(const s of [-1,1]){
      segment([back,y,z+s*.047],crank,.019,col);segment([back,y,z+s*.047],seat,.019,col);
      segment([front,y,z+s*.04],head,.018,M);
    }
    segment(crank,head,.038,col);segment(crank,seat,.028,col);
    segment(lowStep?[x-.14,.60,z]:seat,head,lowStep?.028:.025,col);
    segment(seat,[x-.23,1.055,z],.021,'#73837b');
    ell(x-.257,1.075,z,.132,.044,.079,'#756853',fabric);
    segment(head,[x+.33,1.10,z],.02,M);
    path([[x+.33,1.10,z],[x+.419,1.12,z],[x+.42,1.13,z+.14],[x+.376,1.11,z+.20]],.015,M);
    path([[x+.419,1.12,z],[x+.42,1.13,z-.14],[x+.376,1.11,z-.20]],.015,M);
    for(const s of [-1,1])segment([x+.409,1.123,z+s*.135],[x+.370,1.10,z+s*.212],.021,'#67675b',fabric);
    wheel(crank[0],crank[1],z+.062,.08,'z','#849087',0,.012);
    for(const s of [-1,1]){
      segment([crank[0],crank[1],z+s*.067],[x-.09+s*.07,.40+s*.049,z+s*.085],.013,M);
      box(x-.09+s*.07,.40+s*.049,z+s*.116,.071,.018,.073,'#60685f');
    }
    path([[back,y+.052,z+.065],[x-.09,.483,z+.065],[x-.05,.36,z+.065],[back,y-.045,z+.065]],.009,'#657168');
    path([[x-.11,.395,z],[x-.22,.07,z+.19]],.010,M);
    if(lowStep){
      // Front wire basket, supported at both lower corners.
      for(const yy of [.83,1.01])for(const ss of [-1,1]){
        segment([front-.05,yy,z+ss*.15],[front+.20,yy,z+ss*.15],.007,M);
        segment([front+ss*.125+.075,yy,z-.15],[front+ss*.125+.075,yy,z+.15],.007,M);
      }
      for(let n=0;n<5;n++)for(const ss of [-1,1])segment([front-.048+n*.06,.83,z+ss*.15],[front-.048+n*.06,1.01,z+ss*.15],.005,M);
      for(const ss of [-1,1])segment([front,.43,z+ss*.05],[front+.105,.83,z+ss*.135],.010,M);
    }
  }
  const bx=-4.76,bz=-1.33;
  box(bx,.063,bz,2.18,.085,1.35,'#a6ab9b',stone,true);
  for(const xx of [bx-.53,bx+.53])box(xx,.184,bz,.089,.12,1.33,'#879388',metal,true);
  for(const zz of [bz-.47,bz+.04,bz+.53]){
    path([[bx-.36,.09,zz],[bx-.36,.70,zz],[bx-.28,.79,zz],[bx+.27,.79,zz],[bx+.36,.70,zz],[bx+.36,.09,zz]],.027,'#83968a');
  }
  bicycle(bx+.13,bz-.30,'#6f8989',true);
  bicycle(bx-.16,bz+.20,'#956f56',false);
  // Seating at the edge of the courtyard, with a newspaper and refillable bottle.
  function roundSeat(x,z,r=.25){
    cylinder(x,.235,z,.083,.06,.39,'#6d7c71',metal,true);
    cylinder(x,.058,z,.184,.162,.07,'#808d81');
    cylinder(x,.464,z,r,r-.019,.079,teak,wood,true);
  }
  const px=4.54,pz=6.31;
  cylinder(px,.42,pz,.12,.092,.77,'#7d877b',metal,true);
  cylinder(px,.085,pz,.28,.25,.106,'#899285');
  cylinder(px,.82,pz,.60,.60,.064,'#ab997d',wood,true);
  roundSeat(px-.84,pz+.13);roundSeat(px+.67,pz+.40);
  box(px-.14,.865,pz-.04,.38,.023,.24,'#d3d0bb',fabric,false,-.21);
  box(px-.13,.880,pz-.03,.35,.008,.20,'#dcd9c7',fabric,false,-.21);
  bottle(px+.25,.855,pz+.08);
  // Rail-side review table and seats, physically positioned next to station 5.
  fourLegs(9.85,.08,11.70,1.45,.68,.72,'#687970',.058);
  box(9.85,.238,11.70,1.47,.073,.065,'#738277',metal,true);
  box(9.85,.752,11.70,1.68,.075,.85,'#9b815e',wood,true);
  for(let i=0;i<5;i++)box(9.85,.798,11.40+i*.147,1.58,.018,.127,'#ad9270',wood);
  books(9.48,.810,11.71,2);
  box(10.05,.829,11.76,.256,.034,.365,'#a08b67',wood,false,-.07);
  box(10.05,.851,11.76,.225,.012,.323,'#dfdcca',fabric,false,-.07);
  segment([10.09,.864,11.86],[10.18,.864,11.70],.007,'#8d7860',wood);
  roundSeat(10.72,11.62,.246);
  // Separate bins with a shared slatted surround and open apertures.
  for(const [x,z] of [[-19.57,8.43],[17.30,8.67]]){
    for(const s of [-1,1]){
      const xx=x+s*.21;
      box(xx,.48,z,.39,.90,.41,'#67766b',metal,true);
      for(let i=0;i<4;i++)box(xx-.15+i*.10,.44,z+.214,.059,.73,.029,'#9a8668',wood);
      box(xx,.921,z,.385,.068,.404,'#859487');
      box(xx,.958,z,.20,.012,.145,'#47564d',metal);
    }
  }
  // Municipal lifesaving cabinet and ring, hose reel, tied lines and ventilated
  // fish boxes on a low pallet. These stay on the working edge of the quay.
  function rescueRing(x,z){
    box(x,.57,z,.093,1.11,.093,'#849185',metal,true);
    box(x,.106,z,.30,.12,.28,'#a4ac9f');
    box(x,1.30,z,.77,.81,.135,'#a7b2a4');
    const cz=z+.113,cy=1.30,rr=.279;
    for(let k=0;k<48;k++){
      const a=TAU*k/48,b=TAU*(k+1)/48;
      const p=v=>[x+rr*Math.cos(v),cy+rr*Math.sin(v),cz];
      segment(p(a),p(b),.065,(k%12<3)?'#e9e1c4':'#bd6946',fabric,.065,10);
    }
    for(let i=0;i<5;i++){
      const p=x-.30+i*.107;
      path([[p,1.01,cz],[p-.04,.85,cz+.03],[p+.03,.75,cz+.045],[p+.085,.84,cz+.02],[p+.09,1.01,cz]],.009,'#c6b89a',fabric);
    }
  }
  rescueRing(-8.7,17.16);
  const hx=17.46,hz=16.46;
  box(hx,.135,hz,1.06,.18,.65,'#929c8d',stone,true);
  for(const xx of [hx-.36,hx+.36]){
    path([[xx,.23,hz-.23],[xx,.74,hz],[xx,.23,hz+.23]],.044,'#788c7b');
    wheel(xx,.72,hz,.33,'x','#7a8c7e',0,.025);
  }
  segment([hx-.43,.72,hz],[hx+.42,.72,hz],.081,M);
  for(let i=0;i<13;i++)wheel(hx-.30+i*.05,.72,hz,.239,'x','#526d66',0,.035);
  path([[hx+.36,.74,hz],[hx+.52,.74,hz],[hx+.52,.62,hz+.11],[hx+.63,.62,hz+.11]],.018,M);
  function quayCrate(x,y,z,col){
    const w=.74,d=.47,h=.31;
    box(x,y+.023,z,w,.04,d,col,metal);
    for(const zz of [z-d/2,z+d/2])for(let i=0;i<3;i++)
      box(x,y+.099+i*.098,zz,w,.062,.029,col,metal);
    for(const xx of [x-w/2,x+w/2])for(const zz of [z-d/2,z+d/2])
      box(xx,y+h/2,zz,.054,h,.044,col);
    for(const xx of [x-w/2,x+w/2])box(xx,y+.14,z,.027,.24,d,col,metal);
  }
  const cx=20.06,cz=15.97;
  for(const zz of [cz-.33,cz+.33])box(cx,.111,zz,1.70,.14,.083,'#8e785d',wood,true);
  for(let i=0;i<6;i++)box(cx-.72+i*.289,.205,cz,.24,.058,.94,'#a89370',wood);
  quayCrate(cx-.40,.239,cz-.21,'#76918a');quayCrate(cx+.40,.239,cz-.21,'#8e9d90');
  quayCrate(cx+.40,.555,cz-.21,'#78918a');quayCrate(cx-.40,.239,cz+.30,'#9aa38c');
  for(const [xx,zz] of [[-17.78,17.22],[18.28,17.45]]){
    for(let l=0;l<4;l++){
      const pts=[];
      for(let i=0;i<=32;i++){const a=i*TAU/32,r=.20+.034*l;
        pts.push([xx+(r+.06)*Math.cos(a),.078+.016*l,zz+r*.65*Math.sin(a)]);}
      path(pts,.018,'#af9d79',fabric,6);
    }
    path([[xx+.24,.11,zz],[xx+.43,.064,zz+.09],[xx+.59,.063,zz-.025]],.019,'#ad9975',fabric);
  }
  window.installHarborExhibits?.(api);
  for(const g of rods.values())api.mesh(g.xyz,g.ids,g.c,{material:g.material});
};
