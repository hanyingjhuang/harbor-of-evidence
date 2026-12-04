// Coastal research campus. Units are meters, Y is vertical and +Z faces the harbor.
window.buildCampus = function buildCampus(api) {
  if(api.caseId && window.buildQuestWorld)return window.buildQuestWorld(api);
  const {box, cone, ellipsoid, mesh} = api;
  const TAU = Math.PI * 2;
  let seed = 60614;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = pool => pool[Math.floor(random() * pool.length)];
  const mat = (material, extras) => ({material, ...extras});
  const stone = mat('stone'), metal = mat('metal'), wood = mat('wood'), leaf = mat('leaf');
  const glass = mat('glass'), water = mat('water'), ground = mat('ground');
  const solid = mat('stone', {collision:true});
  const theme = window.getHarborTheme?.(api.caseId);
  const ink = '#344a48', trim = theme?.metal || '#a1a79a', cream = theme?.light || '#ddd5c0', charcoal = '#424d4b';
  const pine = '#806854', basalt = '#686d67', teak = '#a78259';

  // Tapered sections have circular end rings in a plane normal to their axis.
  function rod(a,b,r1,r2,color,material='metal',sides=7,wind=false) {
    const d=b.map((p,i)=>p-a[i]), len=Math.hypot(...d);
    if (len < .001) return;
    const n=d.map(v=>v/len);
    const side=Math.abs(n[1])<.92 ? [n[2],0,-n[0]] : [0,n[2],-n[1]];
    const m=Math.hypot(...side), s=side.map(v=>v/m);
    const t=[n[1]*s[2]-n[2]*s[1],n[2]*s[0]-n[0]*s[2],n[0]*s[1]-n[1]*s[0]];
    const verts=[],faces=[];
    for(const [center,r] of [[a,r1],[b,r2]]) {
      for(let k=0;k<sides;k++) {
        const angle=k*TAU/sides;
        verts.push(...center.map((v,i)=>v+r*(s[i]*Math.cos(angle)+t[i]*Math.sin(angle))));
      }
    }
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      faces.push(i,j,i+sides,j,j+sides,i+sides);
    }
    mesh(verts,faces,color,mat(material,{wind}));
  }
  // Aggregate the irregular foliage surfaces and individual folded leaves by pigment.
  // The mesh API computes face normals, so these tiny facets catch the sun differently.
  const foliage=new Map();
  function group(map,color) {
    if(!map.has(color))map.set(color,{verts:[],indices:[]});
    return map.get(color);
  }
  function pushTri(group,a,b,c) {
    const i=group.verts.length/3;
    group.verts.push(...a,...b,...c);group.indices.push(i,i+1,i+2);
  }
  const woodySprigs=new Map();
  function twig(a,b,r,color='#726951') {
    const g=group(woodySprigs,color), vx=b[0]-a[0],vz=b[2]-a[2],length=Math.hypot(vx,vz)||1;
    const s=[vz/length*r,0,-vx/length*r],base=g.verts.length/3;
    for(const [p,k] of [[a,1],[b,.50]])for(const [dx,dy,dz] of [
      [s[0],0,s[2]],[-s[0]*.5,r*.82,-s[2]*.5],[-s[0]*.5,-r*.82,-s[2]*.5]
    ])g.verts.push(p[0]+dx*k,p[1]+dy*k,p[2]+dz*k);
    for(let i=0;i<3;i++){const j=(i+1)%3;g.indices.push(base+i,base+j,base+i+3,base+j,base+j+3,base+i+3);}
  }
  // Each leaf has an actual outline and a raised central fold. Open spaces
  // between sprigs remain open at every distance and from every viewing angle.
  const leafPalette=['#455e40','#526c48','#657e4d','#738950','#819354','#7d925c','#627c48'];
  function leaflet(g,x,y,z,angle,length,width,rise) {
    const dx=Math.cos(angle),dz=Math.sin(angle),k=g.verts.length/3;
    const xm=x+dx*length*.44,zm=z+dz*length*.44,midY=y+rise*.60;
    g.verts.push(x,y,z, xm-dz*width,midY,zm+dx*width,
      xm,midY+width*.37,zm, xm+dz*width,midY-width*.08,zm-dx*width,
      x+dx*length,y+rise,z+dz*length);
    g.indices.push(k,k+1,k+2,k+1,k+4,k+2,k,k+2,k+3,k+2,k+4,k+3);
  }
  function cluster(cx,cy,cz,radius,shade,detail) {
    const sprays=detail?5:3;
    for(let n=0;n<sprays;n++){
      const angle=n*TAU/sprays+random()*.76,cs=Math.cos(angle),sn=Math.sin(angle);
      const length=radius*(.55+random()*.62);
      const lift=radius*(random()*.82-.18);
      const end=[cx+cs*length,cy+lift,cz+sn*length];
      if(detail&&n%3===0)twig([cx,cy,cz],end,.011);
      const leaves=detail?6:4;
      for(let j=0;j<leaves;j++){
        const t=.08+j*.85/(leaves-1),bx=cx+cs*length*t,by=cy+lift*t+.032*Math.sin(t*Math.PI),bz=cz+sn*length*t;
        const la=angle+(j%2?1:-1)*(.57+random()*.66);
        const size=radius*(.43+random()*.34);
        leaflet(group(foliage,leafPalette[Math.min(6,Math.max(0,shade+Math.floor(random()*3)-1))]),
          bx,by,bz,la,size,size*(.19+random()*.05),size*(random()*.4-.18));
      }
    }
  }
  function roundedBush(x,y,z,rx,ry,rz,color) {
    // Low shrubs have smaller leaves and closely branching stems.
    const count=Math.max(6,Math.ceil((rx+rz)*5.2));
    for(let i=0;i<count;i++){
      const a=i*2.39996+random()*.30,r=Math.sqrt(random())*.91;
      const xx=x+rx*r*Math.cos(a),zz=z+rz*r*Math.sin(a),yy=y+ry*(.85-r*.67+random()*.3);
      cluster(xx,yy,zz,Math.max(.13,Math.min(.40,(rx+ry+rz)*.3)),3+Math.floor(random()*2),false);
    }
  }
  function roundedTree(x,z,height) {
    const s=height/5.7;
    const base=[x,0,z],low=[x-.12*s,height*.25,z+.08*s],fork=[x+.11*s,height*.44,z+.14*s];
    rod(base,low,.221*s,.151*s,'#70674f','wood',12,true);
    rod(low,fork,.154*s,.112*s,'#786c54','wood',11,true);
    const closeTree=z> -18,branches=closeTree?7:5;
    for(let i=0;i<branches;i++){
      const ang=i*TAU/branches+.27*(random()-.5),cs=Math.cos(ang),sn=Math.sin(ang);
      const lateral=(1.02+random()*.76)*s;
      const mid=[x+cs*lateral*.48,height*(.48+random()*.12),z+sn*lateral*.48];
      const mainTip=[x+cs*lateral,height*(.62+random()*.20),z+sn*lateral];
      rod(i%4?fork:low,mid,.099*s,.066*s,'#70654e','wood',9,true);
      rod(mid,mainTip,.068*s,.032*s,'#776e53','wood',8,true);
      const forks=closeTree?4:3;
      for(let j=0;j<forks;j++){
        const a=ang+(j-2)*.63+random()*.43,rad=(.31+random()*.63)*s;
        const end=[mainTip[0]+Math.cos(a)*rad,mainTip[1]+(.18+random()*.84)*s,mainTip[2]+Math.sin(a)*rad];
        if(closeTree&&j===0){
          const ac=ang+.7,lowTip=[mid[0]+Math.cos(ac)*.71*s,mid[1]+.45*s,mid[2]+Math.sin(ac)*.71*s];
          twig(mid,lowTip,.026*s);
          cluster(...lowTip,.46*s,2,true);
        }
        const start=j===2?mid:mainTip;
        twig(start,end,.031*s);
        for(let k=0;k<(closeTree?3:2);k++){
          const aa=a+(k-1)*1.10+random()*.42,rr=(.14+random()*.35)*s;
          const tip=[end[0]+Math.cos(aa)*rr,end[1]+(.05+random()*.28)*s,end[2]+Math.sin(aa)*rr];
          twig(end,tip,.016*s);
          cluster(...tip,(.38+random()*.26)*s,2+Math.floor(random()*3),closeTree);
        }
      }
    }
  }
  function planter(x,z,w,d) {
    box(x,.17,z,w,.34,d,'#a8aaa0',solid);
    box(x,.35,z,w-.16,.035,d-.16,'#696b54',ground);
    for(let i=0;i<Math.floor(w*d*1.25);i++) {
      const xx=x+(random()-.5)*(w-.5),zz=z+(random()-.5)*(d-.45);
      roundedBush(xx,.42+random()*.15,zz,.23+random()*.24,.13+random()*.16,.22+random()*.26,
        pick(['#67774e','#798852','#7c8656','#64794e','#858b58']));
    }
  }
  function bench(x,z,w,angle=0,indoor=false) {
    const solidSeat=mat(indoor?'fabric':'wood',{ry:angle,collision:true});
    const sh=indoor?'#78928b':teak;
    for(const dx of [-w*.35,w*.35]) {
      const bx=x+Math.cos(angle)*dx,bz=z-Math.sin(angle)*dx;
      box(bx,.21,bz,.11,.41,.49,indoor?'#626e68':basalt,mat('metal',{ry:angle}));
    }
    box(x,.43,z,w,.095,.54,sh,solidSeat);
    for(const offset of [-.16,0,.16]) {
      const v=z+Math.cos(angle)*offset,u=x+Math.sin(angle)*offset;
      box(u,.484,v,w-.03,.014,.14,sh,mat(indoor?'fabric':'wood',{ry:angle}));
    }
    const bx=x-Math.sin(angle)*.22,bz=z-Math.cos(angle)*.22;
    box(bx,.79,bz,w,.39,.09,sh,mat(indoor?'fabric':'wood',{ry:angle}));
  }
  function island(x,z,w,d,topColor='#b0b7ac') {
    box(x,.45,z,w-.1,.9,d-.1,'#c5c3b2',solid);
    box(x,.92,z,w,.08,d,topColor,stone);
    return .97;
  }
  function cabinetFace(x,z,w,front=1) {
    box(x,.46,z,w-.03,.72,.028,'#a8aca0',metal);
    const cols=Math.max(1,Math.round(w/.7));
    for(let k=0;k<cols;k++){
      const xx=x-w/2+(k+.5)*w/cols;
      box(xx,.47,z+front*.023,w/cols-.025,.67,.018,'#c7c9bd',stone);
      box(xx,.67,z+front*.047,.20,.018,.027,'#707c76',metal);
    }
  }
  function monitor(x,y,z,angle=0) {
    const m=mat('metal',{ry:angle});
    box(x,y+.024,z,.44,.045,.28,'#58615e',m);
    box(x,y+.17,z,.07,.31,.055,'#747c74',m);
    box(x,y+.49,z,.74,.44,.047,'#495254',m);
    box(x+.029*Math.sin(angle),y+.49,z+.029*Math.cos(angle),.69,.389,.016,'#7b9e9f',mat('glass',{ry:angle}));
  }
  function microscope(x,y,z) {
    box(x,y+.04,z,.30,.08,.39,'#bdc4bc',metal);
    rod([x,y+.07,z-.1],[x,y+.34,z-.14],.065,.065,'#d5d6c9');
    rod([x,y+.34,z-.14],[x,y+.46,z+.04],.068,.056,'#d4d5c8');
    box(x,y+.21,z+.01,.27,.027,.19,'#454e4d',metal);
    rod([x,y+.40,z+.10],[x,y+.31,z+.06],.043,.029,'#687677');
    rod([x,y+.46,z+.02],[x,y+.59,z-.04],.045,.029,'#515c5b');
  }
  function windowBay(x,y,z,w,h,front=true) {
    const c=front?1:-1;
    box(x,y,z,w,h,.053,'#90aaa7',glass);
    box(x,y-h/2,z,w+.12,.085,.16,trim,metal);
    box(x,y+h/2,z,w+.10,.085,.13,trim,metal);
    const count=Math.ceil(w/1.12);
    for(let k=0;k<=count;k++) {
      box(x-w/2+w*k/count,y,z+c*.048,.046,h,.084,'#636e67',metal);
    }
    box(x,y+h*.21,z+c*.048,w,.037,.072,'#828c7e',metal);
  }
  function interiorLight(x,y,z,roof) {
    box(x,y,z,2.16,.09,.17,'#a7ada3',mat('metal',{roof}));
    box(x,y-.052,z,2.04,.018,.115,'#f2edcf',mat('glass',{roof}));
  }
  // Monochrome physical facade lettering from Noto Sans CJK TC, rasterized
  // to narrow coplanar quads so labels remain attached to the building.
  const lettering = [
    [192,32,'000060000001c000000000000003800000000000060006000000e0000000c00000000000000180001ffc7ff807000e003ffcc0000000e0003ff9fffc0001c0001ffc7ff803000e003ffdfffc000060003ff9fffc3ffffffc180c701801801f0030c1fffc0ffffffc030070603ffffffc180c701801003b8030c380000ffffffc07007060381c381c180c70187ff871c030c700000c000000060070603818381c1ffc7ff87ff870e030c600000c007000060070603838381c1ffc7ff80001e07030c27ff00c007000060070603838381c180c70180003c0383ff87ff00c0070000e00706000703800180c70180007861e3ff860300c0070000c00706000f03800180c70181ff70e0c301860300c0070000c00706003e038001ffc7ff81ff41c04301860300c0070001ff070601f803ff81ffc7ff800003800301860300cfffffc1ff070600e061ff8180000180000700030187ff00cfffffc3c33fffe00060000180000181ff1e0c030187ff00c00f8003c33fffe00060000180000181ff1c1c0301800000c01fc007c3070600006000018000018000003803ff800000c01fc006c3060600ffffe0018000018000007003ff9fdfc0c03f6002c3060600ffffe001800001800000e0030c1fdfc1c0777000c306060000e0600180000181ff01c1030c10d8c1c0e73800c306060000e0600180000181ff0783830c10d8c1c0e71c00c306060000e0600180000181831f07030c10d8c181c70e00c30e060001c0608180000181830c0e030c10d8c187870700c30e060003c060618000018183001c030c10d8c18f070780ff0c0600078060e180000181830038030c10d8c39e0701e0ff1c06000f0060e1800001818300f003ffdfdfc39c0700c0c01c06003e0060e180000181ff03e003ffdfdfc300070000c0380601f8007fc180000381ff1f80000010d8c700070000c0700603f0007fc180007f81803e0000001018c200070000003006018000000180003f018038000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'],
    [160,32,'0000000000000000000000000000040000000000000000000000000003001c0000000700000380000043fc0000000000030038001ffc0e00000180000073fe0007ffffe003007e001ffc1f000001c00000600e0007fffff00300e70018c039803ffffffc00e00600000001e00301e3c018c079e03ffffffc00c0070000000780030381e018c0f0703800001c01c0038000000f003fe7007c1ff9c03c3800001c0380038000001e003fffff9e1ffffffe3800001c038001c000007c00071dff8c18c37fe43bfffffc070000e00001f0000700000018c0000003ffffe00e0000700001c0000700000018c00000001e00001c00003c00018000070000001ff80000003c0e003fffffde000180000f8fe7f81ff9f9f8007007003bffffcc000180000f8fe7f818c1f9f800e00380000e01c0000180000bcc661818c1990801cfffc0000e01c03ffffffc1b6c661818c1990803ffffe0000e01c03ffffffc1b6c66181ffd990803f00060000e01c0000180001b0c66181ffd990800018000000c01c000018000330fe7f80009f9f800018000001c01c000018000330fe7f80019f9f800018000001c01c0000180007301008021d8606007ffffe00018018000018000230381c03558606007ffffe00038018000018000230301c035786060000180000078018000018000030781802538e0e00001800000700180000180000307c3e02598f0e00001800001e0038000018000030ee3f02499f9f00001800003c0038000018000031c673864199db8000180000f8003800003800003382e1c601b8b9c3ffffffc1f00ff00007f800003701c0c00ff070c3ffffffc1c00fe00007f00000320080000f20200000000000000000000000000000000000000000000000000']
  ];
  function facadeSign(x,y,z,index,height) {
    const [w,h,bits]=lettering[index],unit=height/h,stride=Math.ceil(w/8),width=w*unit;
    box(x,y,z,width+.48,height+.21,.095,'#435f58',metal);
    const vs=[],ind=[],on=(row,col)=>parseInt(bits.slice((row*stride+(col>>3))*2,(row*stride+(col>>3))*2+2),16)&(128>>(col%8));
    for(let row=0;row<h;row++)for(let col=0;col<w;){
      if(!on(row,col)){col++;continue;}const first=col;while(col<w&&on(row,col))col++;
      const l=x-width/2+first*unit,r=x-width/2+col*unit,t=y+height/2-row*unit,b=t-unit,n=vs.length/3;
      vs.push(l,b,z+.053,r,b,z+.053,r,t,z+.053,l,t,z+.053);
      ind.push(n,n+1,n+2,n,n+2,n+3);
    }
    mesh(vs,ind,'#f3e9cb',metal);
  }
  function building(id,x,z,w,d,mode) {
    const front=z+d/2,back=z-d/2,l=x-w/2,r=x+w/2,h=3.95,doorX=x+.9,doorW=2.8;
    const roofOpt=mat('stone',{roof:id});
    api.room(id,l,r,back,front);
    box(x,.018,z,w,.04,d,'#c7c7b9',stone);
    // Terrazzo bands and matte grout, open through both lobby doorways.
    for(let xx=l+1;xx<r;xx+=1.25) box(xx,.041,z,.012,.008,d-.08,'#b6b9ad',stone);
    for(let zz=back+1;zz<front;zz+=1.25) box(x,.041,zz,w-.08,.008,.012,'#b6b9ad',stone);
    box(x,h/2,back,w,h,.22,cream,solid);
    for(const side of [l,r]) {
      box(side,h/2,z,.20,h,d,cream,solid);
      box(side+Math.sign(side-x)*.12,.31,z,.055,.62,d,'#9b9e91',stone);
    }
    for(const [a,b] of [[l,doorX-doorW/2],[doorX+doorW/2,r]]) {
      const xx=(a+b)/2,ww=b-a;
      box(xx,.41,front,ww,.82,.20,cream,solid);
      box(xx,3.40,front,ww,1.08,.20,cream,stone);
      windowBay(xx,1.84,front,ww-.34,1.98);
      // Low solid apron makes the glazed bay a physical barrier at player height.
      box(xx,.14,front+.13,ww,.27,.07,'#9b9e91',stone);
    }
    for(const xx of [l,r,doorX-doorW/2,doorX+doorW/2]) {
      box(xx,1.92,front,.22,3.84,.27,'#c3c2b1',solid);
    }
    box(doorX,3.52,front,doorW, .85,.20,cream,stone);
    box(doorX,2.72,front,doorW,.62,.055,'#9bb0a8',glass);
    api.door(doorX,front,0,doorW-.26,id);
    // Upper roof, parapet and awning are removable for elevated interior views.
    box(x,4.04,z,w+.51,.24,d+.64,'#8a9487',roofOpt);
    box(x,4.19,z,w+.14,.12,d+.25,'#b1b3a2',roofOpt);
    for(const xx of [l-.07,r+.07]) box(xx,4.28,z,.14,.18,d+.26,'#b8b9a8',roofOpt);
    box(x,4.28,back-.08,w+.28,.18,.14,'#b8b9a8',roofOpt);
    window.harborRoof?.(api,id,x,z,w,d,theme);
    const awning=mat('metal',{roof:id});
    box(x,3.27,front+.78,w+.75,.15,1.86,theme?.dark || '#47645c',awning);
    box(x,3.16,front+1.66,w+.71,.095,.07,theme?.accent || '#8c9c88',awning);
    for(let xx=l+.42;xx<r;xx+=2.2){
      rod([xx,3.13,front+1.55],[xx,2.75,front+.16],.031,.031,'#737e71');
    }
    for(const xx of [l+.4,r-.4]) {
      rod([xx,.08,front+1.48],[xx,3.22,front+1.48],.075,.067,'#788375');
      cone(xx,.065,front+1.48,.12,.12,.13,basalt,metal);
    }
    facadeSign(doorX,3.68,front+.15,mode==='clinic'?0:1,.29);
    // Timber soffit, small reading lamps and recessed entrance mat.
    for(let xx=l+.25;xx<r-.12;xx+=.31) {
      box(xx,3.166,front+.80,.073,.063,1.43,'#a58c67',mat('wood',{roof:id}));
    }
    for(const xx of [doorX-1.78,doorX+1.78]){
      box(xx,2.16,front+.13,.14,.30,.095,'#5e6b5e',metal);
      box(xx,2.14,front+.19,.092,.16,.033,'#e8d8a9',glass);
    }
    box(doorX,.051,front+.61,2.59,.034,.99,'#7e8070',ground);
    for(let xx=doorX-1.16;xx<doorX+1.24;xx+=.12)box(xx,.073,front+.60,.021,.009,.83,'#979989',metal);
    // Rainwater pipes, service ventilation and mechanical equipment.
    rod([r+.19,.10,back+.38],[r+.19,4.07,back+.38],.052,.052,'#949e91');
    const hvacX=r-2.1;
    box(hvacX,4.57,back+1.45,2.28,.75,1.03,'#9ea69b',mat('metal',{roof:id}));
    for(let k=0;k<12;k++) box(hvacX-.93+k*.17,4.58,back+1.98,.036,.5,.035,'#78867d',mat('metal',{roof:id}));
    for(const xx of [x-4,x+4]) for(const zz of [z-1.7,z+1.7]) interiorLight(xx,3.74,zz,id);
    if(mode==='clinic'){
      bench(l+2.1,back+1.0,2.65,0,true);
      bench(l+.85,z+.88,2.05,Math.PI/2,true);
      island(r-2.5,back+2.1,3.25,1.07,'#aaa792');
      cabinetFace(r-2.5,back+2.60,3.13);
      monitor(r-2.64,.967,back+2.17);
      box(r-1.46,1.02,back+2.18,.42,.07,.27,'#c5b995',wood);
      bench(r-2.65,back+.69,1.05,0,true);
      // A timber acoustic screen separates the consult area from the waiting room.
      box(x-.8,1.26,back+1.16,.14,2.52,2.22,pine,solid);
      for(let k=0;k<13;k++) box(x-.705,1.26,back+.13+k*.16,.07,2.52,.06,'#9a805d',wood);
      box(l+2.9,1.75,back+.14,2.7,1.08,.05,'#8a9285',metal);
      for(let k=0;k<4;k++) box(l+1.98+k*.61,1.73,back+.175,.4,.69,.02,pick(['#cfb79a','#c5d1c2','#d6d2b7']),stone);
    } else {
      const y=island(x+1.5,back+1,8.6,1.05,'#687d74');
      cabinetFace(x+1.5,back+1.5,8.4);
      for(let i=0;i<3;i++) microscope(x-.3+i*.85,y,back+1.04);
      monitor(x+4.25,y,back+1.16);
      island(l+1.2,z-.1,1.02,3.32,'#697a71');
      box(l+1.19,1.17,z-.38,.75,.34,.66,'#a6b6ad',metal);
      box(l+1.19,1.35,z-.38,.61,.018,.46,'#5b7676',glass);
      // Specimen storage and labeled pullout drawers along the end wall.
      box(r-.75,1.03,back+2.35,1.02,2.06,1.03,'#a3afa5',solid);
      for(let i=0;i<4;i++){
        box(r-.75,.31+i*.42,back+2.88,.89,.37,.026,'#bdc7bb',metal);
        box(r-.78,.36+i*.42,back+2.9,.26,.025,.033,'#66776e',metal);
      }
      for(let i=0;i<5;i++){
        box(x-2.12+i*.16,y+.07,back+1.25,.1,.14,.10,pick(['#a2b5a5','#b6b5a9','#94aaa4']),glass);
      }
    }
  }
  // Firm coastal promenade. Avoid thin, repeated individual paving meshes over the
  // whole world; the material shader supplies the fine stone variation.
  box(0,-.18,-.3,55,.36,39.3,'#b9b9a9',ground);
  box(0,-.008,-.15,49.5,.020,34.3,'#c8c8b5',ground);
  box(0,.008,13.65,54,.018,8.65,'#adafa0',stone);
  box(0,.015,.5,5.4,.024,16.5,'#b6baae',stone);
  // Running-bond plaza pavers. Set shallow quads in a visible gray mortar bed.
  const paving=new Map(),paverColors=['#bdbdb0','#c3c2b5','#c0c0b2','#b6b9ad','#c2c3b8','#b9bcae'];
  // Stone stays desaturated even where the case palette is strongly colored.
  function stoneTint(base, pigment, fraction) {
    if(!/^#[a-f0-9]{6}$/i.test(pigment||''))return base;
    const rgb=[1,3,5].map(i=>Math.round(parseInt(base.slice(i,i+2),16)*(1-fraction)+parseInt(pigment.slice(i,i+2),16)*fraction));
    return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  const plazaStone=paverColors.map(c=>stoneTint(c,theme?.light,.24));
  const centralStone=['#b3b9b1','#b9bdb4','#b8bdaf','#afb7ac'].map(c=>stoneTint(c,theme?.accent,.22));
  for(let row=0;row<33;row++){
    const z0=-4.94+row*.43,z1=z0+.416;
    for(let i=0;i<50;i++){
      const x0=-24.9+i*1.01+(row%2)*.505, x1=Math.min(24.84,x0+.993);
      if(x0>24.45)continue;
      const central=x0> -2.78&&x0<2.78;
      const groupColor=central?pick(centralStone):pick(plazaStone);
      const g=group(paving,groupColor),idx=g.verts.length/3,h=central?.059:.048;
      g.verts.push(x0,h,z0,x0,h,z1,x1,h,z1,x1,h,z0);
      g.indices.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
    }
  }
  for(const [color,g] of paving)mesh(g.verts,g.indices,color,stone);
  for(const xx of [-2.76,2.76]) box(xx,.031,.5,.095,.014,16.5,'#98a497',stone);
  for(const zz of [-3.07,8.55,10.48,16.42]) box(0,.026,zz,50,.018,.055,'#989f94',stone);
  for(let xx=-24;xx<=24;xx+=2.25) box(xx,.027,13.64,.023,.016,8.62,'#9da297',stone);
  for(let zz=11.3;zz<=17.7;zz+=1.13) box(0,.027,zz,50,.016,.022,'#9da297',stone);
  for (const zz of [-3.41,8.86]) {
    box(0,.039,zz,47,.017,.10,'#717d73',metal);
    // Drain covers are segmented by removable access modules.
    for(let xx=-22;xx<23;xx+=1.6) box(xx,.049,zz,.03,.009,.105,'#bfc2af',stone);
  }
  building('clinic',-11,-10,16.0,10,'clinic');
  building('lab',10.2,-10,15.5,10,'lab');
  // Central courtyard planters and shaded seating, leaving transverse paths.
  for(const [x,z,w,d,h] of [[-18.7,3.9,3.0,3.4,5.8],[-5.1,2.4,2.7,3.1,5.05],[6.7,2.1,2.8,3.05,5.4],[19.3,4.55,3.25,3.25,6.0],[-21,-10,2.6,4.1,5.6],[20.4,-9.4,2.6,4.25,6.1]]){
    planter(x,z,w,d);roundedTree(x,z,h);
  }
  bench(-5.1,4.52,2.24);
  bench(6.7,4.28,2.32);
  bench(-18.7,6.1,2.45);
  bench(19.3,6.76,2.45);
  for(const x of [-20,-11.8,2.7,14.2]) bench(x,15.0,2.22);
  for(const [x,z] of [[-18.8,8.5],[-7.9,8.4],[7.8,8.4],[20.5,9.8],[-.85,-4.5]]){
    cone(x,.14,z,.17,.16,.28,'#73817a',metal);
    cone(x,1.89,z,.069,.052,3.36,'#58655f',metal);
    rod([x,3.48,z],[x+.47,3.58,z],.046,.038,'#667269');
    box(x+.49,3.53,z,.49,.10,.18,'#566761',metal);
    box(x+.49,3.475,z,.36,.012,.12,'#eee8cc',glass);
  }
  // Low seawall with pedestrian rail, retaining wall and harbor pilings.
  box(0,-.31,18.7,55,.96,.61,'#8f9689',solid);
  box(0,.20,18.68,55,.12,.76,'#c3c3af',stone);
  for(let x=-26;x<=26;x+=2.0){
    cone(x,.69,18.67,.040,.037,.98,'#6b7974',metal);
    cone(x,.27,18.67,.089,.089,.07,'#68756d',metal);
  }
  rod([-26,1.12,18.67],[26,1.12,18.67],.044,.044,'#9ca9a0');
  rod([-26,.70,18.67],[26,.70,18.67],.018,.018,'#8e9e96');
  rod([-26,.49,18.67],[26,.49,18.67],.018,.018,'#8e9e96');
  box(0,-.88,18.98,59,1.96,.83,'#777f73',stone);
  box(0,-1.04,72,292,.18,163,'#5c9296',water);
  for(let k=0;k<30;k++){
    const xx=-63+random()*125,zz=21+random()*48;
    box(xx,-.939,zz,1.15+random()*4.55,.007,.021+random()*.035,'#96b5b0',water);
  }
  // Mooring bollards, old landing pilings and an outer breakwater furnish the
  // transition from pedestrian scale to the distant shoreline.
  for(const x of [-24,-12,0,12,24]){
    cone(x,-.66,19.57,.18,.18,2.1,'#706c58',wood);
    cone(x,.42,19.57,.205,.20,.09,'#8a8270',metal);
  }
  box(-33,-.46,30.8,21,.9,1.15,'#7c877d',stone);
  cone(-23.1,1.14,30.8,.32,.24,2.26,'#c4b7a1',stone);
  cone(-23.1,2.31,30.8,.32,.32,.17,'#8b5044',metal);
  // Lightly sloped landscaped boundary between campus and its hill-side district.
  for(let n=0;n<12;n++){
    const xx=-28+n*5.25,hh=3+random()*2.8;
    roundedTree(xx,-21.5-(n%3)*1.8,hh);
  }
  // One shared terrain height function joins the quay, town, bluffs, headlands
  // and mountain watershed. The floor and street sit a few centimeters over it.
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function smoothEdge(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);}
  function hashTerrain(x,z){
    let n=Math.imul(x^Math.imul(z,295181),374761393);
    n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;
  }
  function landNoise(x,z){
    const i=Math.floor(x),j=Math.floor(z),a=smoothEdge(0,1,x-i),b=smoothEdge(0,1,z-j);
    return (hashTerrain(i,j)*(1-a)+hashTerrain(i+1,j)*a)*(1-b)
        +(hashTerrain(i,j+1)*(1-a)+hashTerrain(i+1,j+1)*a)*b;
  }
  function terrainHeight(x,z){
    const radius=Math.hypot(x*.96,z),n=landNoise(x*.048,z*.048),
      m=landNoise((x+6)*.111,(z-9)*.111),large=landNoise(x*.019+1.7,z*.019-3);
    // A wide curved inlet keeps the water continuous until the opposing coast.
    const inlandEdge=18.8+12*smoothEdge(22,54,Math.abs(x))+
      23*smoothEdge(45,80,Math.abs(x))+8*Math.sin(x*.066)*smoothEdge(24,70,Math.abs(x));
    const bayWidth=54+8*Math.sin(z*.07)+.10*z;
    const sea=smoothEdge(inlandEdge-1,inlandEdge+3,z)*
        (1-smoothEdge(bayWidth-7,bayWidth+11,Math.abs(x)))*
        (1-smoothEdge(71+15*Math.sin(x*.04),97+15*Math.sin(x*.04),z));
    const mountains=smoothEdge(35,101,radius),foothills=smoothEdge(29,50,radius);
    const waves=3.3+12*large+6*n+2*m,spine=.5+.5*Math.cos(x*.066+z*.043+large*3.8);
    const rock=mountains*(waves+spine*spine*10)+foothills*(1.2+3*n);
    const coast=smoothEdge(64,101,z)*smoothEdge(39,84,Math.abs(x));
    const hill=rock*(1-.45*coast), shoreY=-.22+hill;
    const pavement=smoothEdge(25,39,Math.abs(x))+smoothEdge(20,40,-z);
    const blended=(-.16*(1-clamp(pavement,0,1))+shoreY*clamp(pavement,0,1));
    return blended*(1-sea)+(-2.3-1.7*n)*sea;
  }
  // Shared terrain vertices use a continuous color field and analytical slope
  // normals sampled independently of the grid. Triangle boundaries disappear.
  const stepCount=152,spacing=1.86,half=stepCount/2;
  const points=[],indices=[],normals=[],colors=[];
  function tint(a,b,t){return a.map((v,i)=>(v+(b[i]-v)*t)/255);}
  for(let j=0;j<=stepCount;j++)for(let i=0;i<=stepCount;i++){
    const x=(i-half)*spacing,z=(j-half)*spacing,h=terrainHeight(x,z),radius=Math.hypot(x,z);
    points.push(x,h,z);
    const dd=.46,dx=(terrainHeight(x+dd,z)-terrainHeight(x-dd,z))/(dd*2),dz=(terrainHeight(x,z+dd)-terrainHeight(x,z-dd))/(dd*2),len=Math.hypot(dx,1,dz);
    normals.push(-dx/len,1/len,-dz/len);
    const mixed=landNoise(x*.087+1.7,z*.087+.5)*.36+landNoise(x*.023,z*.023)*.64;
    const near=tint([98,119,92],[134,148,104],mixed),far=tint([118,143,133],[155,166,149],mixed);
    const aerial=smoothEdge(45,140,radius)*.81,shore=(z>18)?1-smoothEdge(-.6,1.95,h):0;
    for(let k=0;k<3;k++)colors.push((1-shore)*(near[k]*(1-aerial)+far[k]*aerial)+shore*[.56,.60,.53][k]);
    if(i<stepCount&&j<stepCount){
      const a=j*(stepCount+1)+i,b=a+1,c=a+stepCount+1,d=c+1;
      if((i+j)%2)indices.push(a,c,d,a,d,b);else indices.push(a,c,b,b,c,d);
    }
  }
  mesh(points,indices,'#869a82',mat('ground',{normals,colors}));
  // Perimeter garden, fence and curbs screen the walkable boundary naturally.
  // Beyond it a service road joins residential streets and terraced hillsides.
  for(const xx of [-25.05,25.05]){
    box(xx,.32,-.25,.35,.75,37.5,'#929a88',solid);
    for(let z=-18;z<18;z+=2.15){
      box(xx,.94,z,.10,1.2,.10,'#687765',metal);
      roundedBush(xx+Math.sign(xx)*.25,.65,z,.68,.55,1.18,pick(['#73835a','#7c8d60','#637b59']));
    }
    rod([xx,1.38,-18.3],[xx,1.38,18.3],.028,.028,'#7c887b');
    rod([xx,.92,-18.3],[xx,.92,18.3],.024,.024,'#7c887b');
  }
  box(0,.33,-18.25,50,.79,.32,'#969e90',solid);
  for(let x=-24;x<=24;x+=2.25){
    roundedBush(x,.78,-18.4,1.47,.59,.65,pick(['#6e805a','#708962','#819263']));
    box(x,1.0,-18.2,.095,1.20,.095,'#727e70',metal);
  }
  rod([-25,1.53,-18.2],[25,1.53,-18.2],.031,.031,'#788679');
  const roadZ=-23.6;
  box(0,-.025,roadZ,66,.08,6.0,'#8d938c',ground);
  for(const z of [roadZ-3.04,roadZ+3.04])box(0,.04,z,64,.14,.21,'#a7ae9e',stone);
  for(let x=-30;x<33;x+=4.0)box(x,.027,roadZ,1.65,.016,.08,'#c8c3a6',stone);
  for(const x of [-27.1,27.1]){
    box(x,-.018,-4.4,3.28,.07,38.5,'#93998d',ground);
    box(x+Math.sign(x)*1.84,.035,-4.4,.24,.12,38.5,'#b5b7a4',stone);
  }
  // Low-rise Taiwanese neighborhood. Building elevations follow terrain, and
  // roof tanks, balconies and shopfronts read as working buildings from the quay.
  for(let k=0;k<27;k++){
    const row=Math.floor(k/9), col=k%9, x=(col-4)*5.64+(row%2)*1.87+(random()-.5)*.5,
      z=-31-row*6.0+(random()-.5)*.6,w=3.8+random()*1.18,d=3.15+random()*1.2,
      floorCount=2+Math.floor(random()*3),h=floorCount*1.58,b=terrainHeight(x,z)-.40;
    const uc=pick(['#aeb1a3','#b5b5a4','#a4aba0','#a9aca2','#b6ad9c']);
    box(x,b+h/2,z,w,h,d,uc,stone);
    box(x,b+h+.12,z,w+.16,.24,d+.14,'#a2a99b',stone);
    for(let fl=0;fl<floorCount;fl++){
      const y=b+.96+fl*1.58;
      for(let wi=0;wi<2;wi++){
        const wx=x+w*(wi? .24:-.24);
        box(wx,y,z+d/2+.025,w*.30,.72,.04,'#80918a',metal);
        box(wx,y,z+d/2+.056,.038,.71,.03,'#afb0a1',stone);
      }
      if(fl%2===1){
        box(x,y-.43,z+d/2+.28,w*.76,.08,.53,uc,stone);
        box(x,y-.22,z+d/2+.54,w*.74,.36,.06,'#98a092',metal);
      }
    }
    if(k%3!==0){
      const xx=x-w*.22,zz=z-d*.14;
      box(xx,b+h+.39,zz,.73,.49,.7,'#929a8e',metal);
      cone(xx,b+h+.88,zz,.47,.45,.64,'#a8b2a6',metal);
      cone(xx,b+h+1.26,zz,.48,.20,.13,'#9aa79e',metal);
    }
    if(!row)box(x,b+1.32,z+d/2+.42,w*.84,.11,.91,pick(['#84968c','#9d9a81','#8e9283']),metal);
  }
  // Harbor-side shoreline boulders follow the inlet margin and sit in the water.
  for(let n=0;n<70;n++){
    const x=(n%2?1:-1)*(28+random()*48),z=20+random()*80,y=terrainHeight(x,z);
    if(y>1.2||y< -1.9)continue;
    ellipsoid(x,y+.12,z,.86+random()*1.2,.31+random()*.42,.65+random()*.95,
      pick(['#879487','#899887','#9aa194']),stone);
  }
  for(const [color,g] of foliage)mesh(g.verts,g.indices,color,{...leaf,wind:true});
  for(const [color,g] of woodySprigs)mesh(g.verts,g.indices,color,{...wood,wind:true});
  window.buildHarborBoat?.(api);
  window.furnishHarbor?.(api);
  api.spawn(2.6,8.1);
  api.station(0,-15.1,-10.2,-.35,[
    {x:-15.1,z:-10.2,wait:6,action:'read',focus:[-15.2,-12]},
    {x:-15.7,z:-13.15,wait:5,action:'scan',focus:[-16.1,-15]},
    {x:-12.9,z:-8.15,wait:6,action:'look',focus:[-10.1,-5]},
    {x:-14.35,z:-9.3,wait:5,action:'read',focus:[-16,-10.1]}
  ]);
  api.station(1,-7.05,-10.55,.35,[
    {x:-7.05,z:-10.55,wait:5,action:'annotate',focus:[-6.2,-12.8]},
    {x:-5.7,z:-11.87,wait:7,action:'type',focus:[-5.64,-12.83]},
    {x:-9.15,z:-8.35,wait:5,action:'scan',focus:[-15.7,-10.2]},
    {x:-6.55,z:-11.3,wait:4,action:'annotate',focus:[-5.64,-12.83]}
  ]);
  api.station(2,10.2,-11.65,0,[
    {x:10.2,z:-11.65,wait:5,action:'inspect',focus:[10.3,-14]},
    {x:10.75,z:-13.06,wait:7,action:'microscope',focus:[10.75,-14]},
    {x:14.35,z:-12.82,wait:6,action:'type',focus:[14.45,-13.84]},
    {x:12.15,z:-10.56,wait:5,action:'inspect',focus:[11.8,-12.5]}
  ]);
  // Physical trail objects sit just behind their free approach points.
  api.beginObject?.(3);
  const archiveY=island(-12.2,-1.72,1.92,.78,'#a58964');
  for(let i=0;i<3;i++){
    const xx=-12.63+i*.38,zz=-1.74+(i%2)*.09;
    box(xx,archiveY+.022,zz,.33,.037,.41,'#ae8b58',mat('wood',{ry:i*.055}));
    box(xx,archiveY+.048,zz,.30,.018,.375,'#e4e1ce',mat('fabric',{ry:i*.055}));
    box(xx,archiveY+.060,zz-.13,.21,.004,.016,'#7b8c88',metal);
  }
  api.endObject?.();
  api.beginObject?.(4);
  const consoleY=island(15.35,-9.88,1.86,.87,'#66827a');
  monitor(15.25,consoleY,-10.00);
  box(15.36,consoleY+.030,-9.62,.53,.04,.18,'#59605c',metal);
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)box(15.13+i*.046,consoleY+.055,-9.68+j*.05,.037,.01,.037,'#80908b',metal);
  api.endObject?.();
  // Both evidence tables have free space on their south approach.
  api.station(3,-12.2,-.98,.08);
  api.station(4,15.35,-9.05,-.3);
  api.station(5,7.75,12.95,Math.PI*.78,[
    {x:7.75,z:12.95,wait:5,action:'write',focus:[9.85,11.70]},
    {x:9.1,z:12.55,wait:6,action:'annotate',focus:[9.85,11.70]},
    {x:12.2,z:16.65,wait:5,action:'look',focus:[7,21.2]},
    {x:10.45,z:13.15,wait:5,action:'write',focus:[9.85,11.70]}
  ]);
};
