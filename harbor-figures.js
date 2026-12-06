// Articulated original figures for the harbor. Joint origins are in meters.
// Casting describes fictional teaching characters, independently of their occupations.
// Unlisted characters use the neutral adult form. Names are never parsed for sex.
const harborFigureCast = new Map();
for (const [form, years, cut, names] of [
  ['woman',36,'swept','羅映萱 葉婉晴 梁品妤 鄭以安 陳映彤 彭思涵'],
  ['man',44,'parted','洪承安 許柏衡 周奕辰 蔡致遠 李承恩 方立恆'],
  ['woman',51,'bob','吳映凡 徐佳穎 杜佩珊 謝文安 莊雅雯 沈宜芳'],
  ['woman',42,'tied','莊子涵 沈家昀 陳怡文 唐奕庭 蘇婉如 陶映竹'],
  ['man',56,'crop','方書維 葉志忠 林進雄 高文凱 周柏宇 宋明澤'],
  ['man',38,'swept','戴承翰 李柏翰 莊雅晴 賴冠廷 江嘉文 馮以安'],
  ['woman',57,'crop','黃美玲 江淑芬 許惠貞 蕭慧玲 洪雅文'],
  ['man',49,'parted','楊承恩 簡明哲 廖子涵 蔡育成 吳書豪 洪致遠 呂宗翰'],
  ['woman',33,'bob','劉昭穎 鄭佩珊 何安琪 傅書涵'],
  ['woman',16,'tied','調查員']
]) for (const name of names.split(' ')) harborFigureCast.set(name, {form,years,cut});
// Villagers register their own form, age, haircut, wardrobe role and colors here.
window.harborFigureCast = harborFigureCast;
window.buildHarborFigure = function buildHarborFigure(w,index,player,name,caseId='',detail=window.harborFigureDetail||'near',carry='') {
  // A near head is built for conversation distance; a far head keeps the light mesh. The choice may be
  // given per figure as a function of (index, player, name).
  const fine=(typeof detail==='function'?detail(index,player,name):detail)!=='far';
  let key=2166136261;
  for(const char of String(player?'harbor surveyor':name||index))key=Math.imul(key^char.codePointAt(0),16777619)>>>0;
  const variant=(shift,count)=>(key>>>shift)%count, tau=Math.PI*2;
  const pick=(choices,shift=0)=>choices[variant(shift,choices.length)];
  const skinTone=pick(['#d6a684','#dbb092','#c69270','#cc9c7c','#e0b696'],9);
  const cast=harborFigureCast.get(player?'調查員':name)||{form:'neutral',years:40,cut:'parted'};
  const frame=cast.form==='woman'?-1:cast.form==='man'?1:0;
  const years=cast.years+(variant(18,7)-3);
  const age=Math.max(0,Math.min(1,(years-31)/30));
  // Weathering: men and older villagers carry more sun, with some variation by person.
  const tan=variant(25,5)*.028+(frame>0?.045:0)+age*.035;
  const skin='#'+[1,3,5].map(i=>Math.round(parseInt(skinTone.slice(i,i+2),16)*(1-tan)+parseInt('#9a6646'.slice(i,i+2),16)*tan).toString(16).padStart(2,'0')).join('');
  const hair=cast.hair||(years>68?pick(['#9a958c','#8b8780','#a7a299'],14):years>52?pick(['#554c43','#4c4945','#4b4640'],14):
    pick(['#302926','#372d29','#3e332e','#34302d','#484038'],14));
  const midHair=cast.hairLight||(years>68?'#c2bdb3':years>52?'#746c61':pick(['#51453d','#52463e','#564a42','#5b5149'],14));
  const hairStyle=cast.cut,build=.95+variant(8,10)*.012;
  let assignment=0;for(const c of String(caseId))assignment=(Math.imul(assignment,37)+c.charCodeAt(0))>>>0;
  const outfit=(assignment+(key>>>9))%4;
  const role=player?'field':cast.role||['guest','clinic','science','guest','guest','chair'][index%6];
  const palette={
    field:[['#526d78','#a7b6ab','#d2ba87','#394851','#715844'],['#667661','#aab498','#d2c3a5','#454c4d','#6b5745'],
      ['#6d6272','#aaa1b0','#d2b9a5','#454650','#715b47'],['#637589','#99a9b9','#d2c7af','#404956','#655b50']][outfit],
    guest:pick([['#8a655a','#c19982','#e2cdb2','#585e59','#67564b'],['#718675','#a7ab8b','#e0d4b7','#515b59','#695646'],['#8b777f','#bc9fa4','#e0cbb4','#4d545e','#68584e']],3),
    clinic:[['#d9e0d9','#b9c5bd','#71969d','#4d5d69','#554e48'],['#dddcd2','#c7c3b5','#8e7484','#535460','#60534b'],
      ['#d7ded9','#b9c6bd','#738d80','#4d5551','#5d5246'],['#dcdedb','#bdc4c3','#71859b','#465768','#514c48']][outfit],
    science:[['#637e84','#9baea9','#c7b996','#464e57','#5a5246'],['#7b776c','#a6a18d','#bdc9b7','#4f524c','#655442'],
      ['#69778c','#97a3af','#d3c5a9','#444958','#5b5147'],['#807483','#a497a3','#c5beaa','#514c57','#62564c']][outfit],
    chair:[['#525c68','#889394','#c8c4b5','#424a53','#534a43'],['#645c59','#998a81','#d0c6b6','#4d4849','#51483e'],
      ['#52635f','#84958b','#c9c7b8','#444f50','#514b43'],['#5e6175','#9094a2','#d3c9bf','#494a58','#584f4b']][outfit]
  }[role];
  if(cast.palette)palette.splice(0,5,...cast.palette);
  const [jacket,seam,shirt,pants,leather]=palette;
  const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);return [16,8,0].map(s=>((n>>s)&255)*f/255)};
  const make=(b,material)=>({bone:b,material});
  // Hair shades smoothly whether or not the engine averages normals for its material.
  function smoothNormals(v,ind){
    const n=new Float32Array(v.length);
    for(let j=0;j<ind.length;j+=3){
      const a=ind[j]*3,b=ind[j+1]*3,c=ind[j+2]*3,ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],wx=v[c]-v[a],wy=v[c+1]-v[a+1],wz=v[c+2]-v[a+2];
      const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
      for(const t of [a,b,c]){n[t]+=nx;n[t+1]+=ny;n[t+2]+=nz}
    }
    return Array.from(n);
  }
  const mesh=(b,v,i,c,mat='fabric',extra={})=>w.mesh(v,i,c,{...make(b,mat),...(mat==='hair'&&!extra.normals?{normals:smoothNormals(v,i)}:{}),...extra});
  function drape(x,y,d=.0025){
    let j=1;while(j<bodyRings.length-1&&y>bodyRings[j][0])j++;
    const a=bodyRings[j-1],b=bodyRings[j],f=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
    const rx=(a[1]+(b[1]-a[1])*f)*build,rz=a[2]+(b[2]-a[2])*f;
    const angle=Math.asin(Math.max(-.997,Math.min(.997,x/rx)));
    const amp=j>2&&j<9?.003:0;
    return [x,y,rz*Math.cos(angle)+amp*Math.cos(7*angle+(j-1+f)*.19)+bust(x,y)*Math.max(0,Math.cos(angle))+d];
  }
  function surface(b,points,color,mat='fabric'){
    if(b===1){
      const vertices=[],indices=[],normals=[];
      // Clip concave lapels and collars before projecting to the curved coat.
      const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      const ids=points.map((_,i)=>i),surfaces=[];
      const winding=points.reduce((v,p,i)=>v+p[0]*points[(i+1)%points.length][1]-p[1]*points[(i+1)%points.length][0],0)>0?1:-1;
      while(ids.length>3){
        let ear=-1;
        for(let j=0;j<ids.length;j++){
          const ia=ids[(j+ids.length-1)%ids.length],ib=ids[j],ic=ids[(j+1)%ids.length];
          if(winding*cross(points[ia],points[ib],points[ic])<=.0000001)continue;
          if(ids.some(k=>![ia,ib,ic].includes(k)&&
            [cross(points[ia],points[ib],points[k]),cross(points[ib],points[ic],points[k]),cross(points[ic],points[ia],points[k])].every(v=>winding*v>=0)))continue;
          surfaces.push([ia,ib,ic]);ear=j;break;
        }
        if(ear<0)break;ids.splice(ear,1);
      }
      if(ids.length===3)surfaces.push(ids);
      for(const [ia,ib,ic] of surfaces){
        const a=points[ia],d=points[ib],e=points[ic],
          positive=(d[0]-a[0])*(e[1]-a[1])>(d[1]-a[1])*(e[0]-a[0]);
        const row=[],count=5;
        for(let v=0;v<=count;v++){row[v]=[];
          for(let u=0;u<=count-v;u++){
            const x=a[0]+(d[0]-a[0])*v/count+(e[0]-a[0])*u/count;
            const y=a[1]+(d[1]-a[1])*v/count+(e[1]-a[1])*u/count;
            row[v][u]=vertices.length/3;vertices.push(...drape(x,y,color===shirt?.004:.007));
            const dx=drape(x+.0005,y)[2]-drape(x-.0005,y)[2];
            const dy=drape(x,y+.0005)[2]-drape(x,y-.0005)[2];
            normals.push(-dx/.001,-dy/.001,1);
            if(v>0&&u>0){
              let h=row[v-1][u-1],i=row[v][u-1],k=row[v-1][u],l=row[v][u];
              if(positive)indices.push(h,i,k,k,i,l);else indices.push(h,k,i,k,l,i);
            }
          }
          if(v>0){const last=count-v,h=row[v-1][last],i=row[v][last],k=row[v-1][last+1];
            if(positive)indices.push(h,i,k);else indices.push(h,k,i)}
        }
      }
      mesh(b,vertices,indices,color,mat,{normals});return;
    }
    let ind=[];for(let j=1;j<points.length-1;j++)ind.push(0,j,j+1);
    const a=points[0],d=points[1],e=points[2];
    if((d[0]-a[0])*(e[1]-a[1])-(d[1]-a[1])*(e[0]-a[0])<0)
      ind=ind.map((v,i)=>i%3===1?ind[i+1]:i%3===2?ind[i-1]:v);
    mesh(b,points.flat(),ind,color,mat);
  }
  const ell=(b,x,y,z,rx,ry,rz,c,mat='fabric',n=10)=>w.ellipsoid(x,y,z,rx,ry,rz,c,{...make(b,mat),segments:n,rings:Math.max(4,Math.round(n*.53))});
  const box=(b,x,y,z,sx,sy,sz,c,mat='fabric')=>w.box(x,y,z,sx,sy,sz,c,make(b,mat));
  // Ring profiles define changing cross sections instead of intersecting capsules.
  function rings(b,rows,c,mat='fabric',n=14,form){
    const vertices=[],ind=[];
    rows.forEach(([y,rx,rz,x=0,z=0],i)=>{
      for(let j=0;j<n;j++){
        const a=tau*j/n, p=[x+rx*Math.sin(a),y,z+rz*Math.cos(a)];
        vertices.push(...(form?form(p,a,i):p));
        if(i){const A=(i-1)*n+j,B=(i-1)*n+(j+1)%n;
          ind.push(A,B,A+n,B,B+n,A+n)}
      }
    });
    const end=(rows.length-1)*n;
    for(let j=1;j<n-1;j++)ind.push(0,j+1,j,end,end+j,end+j+1);
    mesh(b,vertices,ind,c,mat);
  }
  // Tubular seams are also used for frames, ear rims and the satchel hardware.
  function pipe(b,path,width,c,mat='fabric',n=5){
    if(b===1&&path.every(p=>p[2]>.03))path=path.map(p=>drape(p[0],p[1],width+.008));
    const v=[],idx=[];
    path.forEach((p,i)=>{
      const a=path[Math.max(0,i-1)],z=path[Math.min(path.length-1,i+1)];
      const d=z.slice(0,3).map((x,j)=>x-a[j]),l=Math.hypot(...d)||1;
      const t=d.map(x=>x/l),s=Math.abs(t[2])<.88?[t[1],-t[0],0]:[0,t[2],-t[1]];
      const sl=Math.hypot(...s)||1,u=s.map(x=>x/sl),q=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
      const r=width*(p[3]??1);
      for(let j=0;j<n;j++){
        const a=j*tau/n;v.push(...p.slice(0,3).map((x,k)=>x+r*(Math.cos(a)*u[k]+Math.sin(a)*q[k])));
        if(i){const h=(i-1)*n+j,g=(i-1)*n+(j+1)%n;idx.push(h,g,h+n,g,g+n,h+n)}
      }
    });mesh(b,v,idx,c,mat);
  }
  function ribbon(b,left,right,c,mat='fabric',hairline=false,bones=null){
    const vertices=[],ind=[];
    for(let j=0;j<left.length;j++){
      vertices.push(...left[j],...right[j]);
      if(j){const h=(j-1)*2;ind.push(h,h+1,h+2,h+1,h+3,h+2)}
    }
    let normals;
    if(b===2||b>=15){
      normals=[];
      for(let j=0;j<vertices.length;j+=3){
        const [x,y,z]=vertices.slice(j,j+3);
        if(hairline)normals.push(x/.01,(y-.181)/.012,(z+.008)/.011);
        else if(c==='#c9c1b4'){normals.push(x*3,0,1)}
        else{
          const h=.0005,dx=(faceZ(x+h,y)-faceZ(x-h,y))/(2*h),dy=(faceZ(x,y+h)-faceZ(x,y-h))/(2*h);
          normals.push(-dx,-dy,1);
        }
      }
    }
    mesh(b,vertices,ind,c,mat,{...(normals?{normals}:{}),...(bones?{bones}:{})});
  }
  // Head proportions follow adult Taiwanese anthropometry: about 15.5 cm head breadth, 14 cm across
  // the cheekbones, 10 to 11 cm between the jaw angles and 6.3 cm between the pupils.
  // Wrinkles and sagging build gradually from the mid thirties to about eighty.
  const aging=Math.max(0,Math.min(1,(years-34)/44));
  const mixHex=(a,b,t)=>'#'+shade(a,1).map((x,i)=>Math.round(255*Math.max(0,Math.min(1,x*(1-t)+shade(b,1)[i]*t))).toString(16).padStart(2,'0')).join('');
  const wide=.975+variant(1,8)*.008+frame*.02;
  const jaw=.95+variant(9,9)*.012+frame*.065+age*.035;
  const head=[
    [.050,.010*(1+frame*.08),.016,.050],[.056,.022*(1+frame*.06),.036,.038],[.066,.034*jaw,.052,.026],[.080,.044*jaw,.066,.014],
    [.095,.052*jaw,.077,.006],[.115,.0600,.083,.002],[.135,.0655,.086,0],
    [.158,.0700,.089,-.002],[.180,.0712,.092,-.003],[.203,.0750,.094,-.004],[.226,.0750,.093,-.006],
    [.248,.0665,.084,-.008],[.266,.050,.066,-.009],[.279,.030,.042,-.009],[.2875,.002,.003,-.009]];
  function section(y){
    let j=1;while(j<head.length-1&&y>head[j][0])j++;
    const a=head[j-1],b=head[j],f=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));
    return [1,2,3].map(k=>{
      const left=head[Math.max(0,j-2)],right=head[Math.min(head.length-1,j+1)],dy=b[0]-a[0];
      const da=dy*(b[k]-left[k])/(b[0]-left[0]),db=dy*(right[k]-a[k])/(right[0]-a[0]);
      return ((2*f*f*f-3*f*f+1)*a[k]+(f*f*f-2*f*f+f)*da+(-2*f*f*f+3*f*f)*b[k]+(f*f*f-f*f)*db)*(k===1?wide:1);
    });
  }
  const bump=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2)-((y-cy)/wy)**2);
  // A soft crease along a segment, used for the nasolabial and marionette folds.
  const groove=(x,y,ax,ay,bx,by,w)=>{
    const dx=bx-ax,dy=by-ay,q=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
    return Math.exp(-((Math.hypot(x-ax-q*dx,y-ay-q*dy)/w)**2));
  };
  const eyeY=.1735+variant(22,3)*.0008,eyeSep=.0312+variant(19,5)*.0004,eyeW=.0288+variant(5,4)*.0006;
  const noseBreadth=.92+variant(12,14)*.009+frame*.025;
  const mouthWidth=.0225+variant(17,11)*.00058;
  const doubleLid=variant(27,5)<3;
  // A low, broad nasal bridge rising to a rounded tip, as is typical of Taiwanese adults.
  // The tip is blurred over a few millimeters so the bridge meets it without a crease.
  const noseRidge=(x,y)=>(noseProfile(x,y-.0028)+2*noseProfile(x,y)+noseProfile(x,y+.0028))/4;
  function noseProfile(x,y){
    if(y<.1235||y>.196)return 0;
    let h,width;
    if(y>=.141){const t=Math.min(1,(.186-y)/.045);h=(.0042+.0112*Math.pow(Math.max(0,t),1.3))*Math.min(1,(.196-y)/.012);width=(.0064+.0046*Math.max(0,t))*noseBreadth}
    // The underside rounds off into the upper lip instead of stepping down to it.
    else{const t=(.141-y)/.0175,u=Math.max(0,1-t*t);h=.0154*u*u*(1+.9*t*t);width=(.0110+.0008*t)*noseBreadth}
    return h*Math.exp(-((x/width)**2));
  }
  // The eyeball fills the orbit; the lids are the skin over it.
  const globe=(ax,y)=>{const dx=(ax-eyeSep)/.0182,dy=(y-eyeY+.0004)/.0132;return Math.pow(Math.max(0,1-dx*dx-dy*dy),1.7)};
  function relief(x,y){
    const ax=Math.abs(x);
    return (.0034+frame*.0016)*bump(ax,y,.025,.1895,.024,.0078)+.0014*bump(x,y,0,.187,.012,.008)
      -.0100*bump(ax,y,eyeSep,eyeY-.0006,.0180,.0124)+.0100*globe(ax,y)
      +.0016*bump(ax,y,eyeSep-.002,eyeY+.0092,.013,.0034)
      +.0011*aging*bump(ax,y,eyeSep+.0015,eyeY-.0118,.0125,.0034)
      +noseRidge(x,y)+.0026*bump(x,y,0,.1405,.0085*noseBreadth,.0064)
      +.0052*bump(ax,y,.0142*noseBreadth,.1352,.0052*noseBreadth,.0060)
      -.0007*groove(ax,y,.0198*noseBreadth,.1415,.0206*noseBreadth,.1312,.0034)
      +.0098*bump(x,y,0,.112,.027,.0165)
      -.0012*bump(x,y,0,.1215,.0034,.0048)+.0006*bump(ax,y,.0046,.1215,.0016,.005)
      -.0020*bump(x,y,0,.0928,.019,.0052)
      +(.0062+frame*.0018)*bump(x,y,0,.0765,.0185,.0105)
      +(.0056-.0010*frame)*bump(ax,y,.047,.1545,.019,.0135)
      +.0048*(1-.2*aging)*bump(ax,y,.035,.128-.004*aging,.0155,.0135)
      -(.0006+.0013*aging)*groove(ax,y,.0195*noseBreadth,.1365,.0305,.1035,.0046)
      +.0020*aging*bump(ax,y,.042,.084,.012,.009)-.0007*aging*groove(ax,y,.0285,.103,.0335,.083,.0040)
      -.0011*(.35+aging)*bump(ax,y,.066,.191,.011,.019)
      -.0009*aging*bump(ax,y,.051,.123,.012,.0095)
      +.0018*Math.max(0,frame)*bump(ax,y,.051,.091,.009,.011)
      -.0007*aging*bump(ax,y,eyeSep+.001,eyeY+.0088,.012,.0034)
      +(fine?carve(x,y,ax):0);
  }
  // Creases carved into the skin rather than drawn on it: forehead lines, frown lines, crow's feet,
  // the tear trough, and the cheek that rolls over the fold beside the nose. They deepen with age.
  const browLines=aging>.35?(frame<0?1:aging>.7?2:1):0,lineGap=[0,1,2].map(n=>.003+((key>>>(n*3))%5)*.0025);
  function carve(x,y,ax){
    if(aging<=0)return 0;
    let d=0;
    for(let n=0;n<browLines;n++){
      const yl=.2055+n*.0082+.0011*Math.cos(x*70+n),g=lineGap[n];
      const env=Math.min(1,Math.max(0,(ax-g)/.004))*Math.min(1,Math.max(0,(.034-ax)/.006));
      d-=.00022*(.3+aging)*env*Math.exp(-(((y-yl)/.0013)**2));
    }
    if(aging>.55)d-=.00018*aging*Math.exp(-(((ax-.0044)/.0010)**2))*Math.exp(-(((y-.1865)/.0045)**2));
    if(aging>.3){
      const ox=eyeSep+eyeW*.5+.0016,oy=eyeY+.0006,len=.0050+.0055*aging;
      for(const ang of [-.42,-.05,.34])d-=.00016*aging*groove(ax,y,ox,oy,ox+Math.cos(ang)*len,oy+Math.sin(ang)*len,.0011);
    }
    if(aging>.25)d-=.0004*aging*groove(ax,y,eyeSep-.0095,eyeY-.0098,eyeSep+.010,eyeY-.0132,.0019);
    d+=.0007*aging*groove(ax,y,.0240*noseBreadth,.1365,.0350,.1035,.0052);
    return d;
  }
  // The front of the skull is a flattened superellipse; relief fades out toward the ears.
  function faceZ(x,y){
    const [rx,rz,cz]=section(y),s=Math.min(1,Math.abs(x)/rx),z=Math.pow(1-Math.pow(s,2.5),.4);
    return cz+rz*z+relief(x,y)*Math.min(1,z*2.2);
  }
  // Each cut sets the hairline height around the head; temples recede with age on men.
  function hairline(a){
    const ca=Math.cos(a),sa=Math.sin(a),front=Math.max(0,ca),back=Math.max(0,-ca);
    const temple=Math.exp(-1*((Math.abs(Math.atan2(sa,ca))-1.13)/.18)**2);
    let base,crown,sweep=0,radial=0,asym=0,fringe=0;
    if(hairStyle==='crop'){
      base=.161+.072*front-.043*back+(.017+.014*age*Math.max(0,frame))*temple;
      crown=.003;radial=-.001;asym=.004*Math.sin(7*a+.6)*front;
    }else if(hairStyle==='parted'){
      const lock=Math.exp(-1*((sa+.49)/.43)**2)*front;
      base=.145+.086*front-.044*back+(.011+.010*age*Math.max(0,frame))*temple-.018*lock;
      crown=.005;asym=.003*Math.sin(3*a)*front;fringe=lock;
    }else if(hairStyle==='swept'){
      fringe=Math.exp(-1*((sa-.51)/.43)**2)*front;
      base=.137+.090*front-.050*back-.031*fringe-.010*temple;
      crown=.005;radial=.0005;asym=.005*Math.sin(a*3)*front;
    }else if(hairStyle==='bob'){
      const dip=Math.exp(-1*((sa+.55)/.40)**2)*front;
      base=.148+.081*front-.042*back-.027*dip-.011*temple;
      crown=.006;radial=.0015;asym=.004*Math.sin(3*a)*front;fringe=dip;
    }else{
      // Slicked-up sides and exposed temples around a swept-back hairline.
      base=.171+.061*front-.068*back+.012*temple;
      crown=.004;radial=-.001;asym=.004*Math.cos(5*a)*front;
    }
    return {base:base+asym,crown,radial,front,fringe,sa,ca};
  }
  const volume={crop:.0050-.0016*age*Math.max(0,frame),parted:.0082,swept:.0086,bob:.0096,tied:.0060}[hairStyle]??.008;
  const crownVolume={crop:.0024,parted:.0058,swept:.0058,bob:.0052,tied:.0030}[hairStyle]??.004;
  // Skin tone varies with sun exposure and age, and across the face.
  const throat=1+frame*.06;
  // The neck: each sternocleidomastoid runs from behind the ear to the top of the breastbone, the windpipe
  // and, in men, the larynx show in front, the nape flattens behind and the trapezius flares below.
  {
    const R=fine?46:9,T=fine?76:24,nv=[],ni=[],nc=[],man=Math.max(0,frame),neckTone=shade(mixHex(skin,'#6b4636',.06),1);
    const clamp01=q=>Math.max(0,Math.min(1,q)),ease=q=>{q=clamp01(q);return q*q*(3-2*q)};
    for(let r=0;r<=R;r++){
      const y=-.022+.130*r/R,top=ease((y-.02)/.08);
      const rx=(.0545-.0035*top)*throat*(frame<0?.93:1),rz=(.0485+.0045*top)*(frame<0?.95:1),cz=-.010-.0115*top;
      const muscle=Math.sin(Math.PI*clamp01((y+.02)/.125)),scm=.32+1.45*ease((y+.015)/.115);
      for(let k=0;k<T;k++){
        const a=tau*k/T-Math.PI,aa=Math.abs(a);
        let d=.0038*(frame<0?.45:.8+.35*man)*Math.exp(-(((aa-scm)/.27)**2))*muscle
          -.0032*Math.exp(-((a/.75)**2))
          +.0018*Math.exp(-((a/.22)**2))*clamp01((.06-y)/.03)
          +(man?.0070:.0016)*Math.exp(-((a/.20)**2))*Math.exp(-(((y-.040)/.011)**2))
          -.0042*Math.exp(-((a/.26)**2))*Math.exp(-(((y+.016)/.009)**2))
          -.0030*Math.exp(-(((aa-Math.PI)/.6)**2))
          +.0060*Math.exp(-(((aa-2.3)/.6)**2))*clamp01((.01-y)/.03)
          +.0013*aging*Math.exp(-(((aa-.36)/.07)**2))*clamp01(y/.03)*clamp01((.075-y)/.02)
          +.0045*aging*aging*Math.exp(-((a/.7)**2))*Math.exp(-(((y-.055)/.012)**2));
        if(fine)for(const yc of [.034,.054])d-=.00055*aging*Math.exp(-(((y-yc)/.0016)**2))*Math.exp(-((a/1.25)**2));
        nv.push(Math.sin(a)*(rx+d),y,cz+Math.cos(a)*(rz+d));
        const under=1-.14*clamp01((y-.035)/.04)*Math.max(0,Math.cos(a));
        nc.push(neckTone[0]*under,neckTone[1]*under,neckTone[2]*under);
        if(r){const A=(r-1)*T+k,B=(r-1)*T+(k+1)%T;ni.push(A,B,A+T,B,B+T,A+T)}
      }
    }
    mesh(2,nv,ni,mixHex(skin,'#6b4636',.06),'skin',{colors:nc});
  }
  const fv=[],fi=[],fc=[],rowsY=[];
  // Rows crowd below the hairline, where the face is seen; columns crowd across the front and thin out
  // behind the hair.
  if(fine){for(let y=head[0][0];y<.2875;y+=y<.068?.0022:y<.218?.0006:.0032)rowsY.push(y);rowsY.push(.2875)}
  else for(let r=0;r<=46;r++)rowsY.push(head[0][0]+(.2875-head[0][0])*r/46);
  const Ny=rowsY.length-1,Na=fine?376:60,crowd=fine?.64:.42,hLap=fine?.0016:.0026;
  const angleAt=k=>{const v=2*k/Na-1;return Math.PI*v-crowd*Math.sin(Math.PI*v)};
  const base=shade(skin,1),beardAmount=frame>0?(.35+.45*age)*(.45+variant(26,4)*.2):0;
  const spotSeed=key%997;
  // Relief is sampled once per vertex; on a near head its curvature comes from the neighboring vertices.
  const gridX=new Float64Array((Ny+1)*Na),gridR=new Float64Array((Ny+1)*Na),columnLine=[];
  for(let k=0;k<Na;k++)columnLine.push(hairline(angleAt(k)));
  for(let r=0;r<=Ny;r++){const y=rowsY[r],rx=section(y)[0];
    for(let k=0;k<Na;k++){const a=angleAt(k),x=rx*Math.sin(a);gridX[r*Na+k]=x;gridR[r*Na+k]=Math.cos(a)>=0?relief(x,y):0}}
  // Neighbors three steps away keep the curvature from tracing tiny kinks in the relief as hard lines.
  const S=3,curvature=(r,k)=>{
    if(r<S||r>Ny-S||k<S||k>=Na-S)return 0;
    const i=r*Na+k,f=gridR[i],dxm=Math.max(1e-5,gridX[i]-gridX[i-S]),dxp=Math.max(1e-5,gridX[i+S]-gridX[i]),dym=rowsY[r]-rowsY[r-S],dyp=rowsY[r+S]-rowsY[r];
    return 2*((gridR[i+S]-f)/dxp-(f-gridR[i-S])/dxm)/(dxp+dxm)+2*((gridR[i+S*Na]-f)/dyp-(f-gridR[i-S*Na])/dym)/(dyp+dym);
  };
  for(let r=0;r<=Ny;r++){
    const y=rowsY[r],[rx,rz,cz]=section(y);
    for(let k=0;k<Na;k++){
      const a=angleAt(k),sa=Math.sin(a),co=Math.cos(a),x=rx*sa;
      let z=cz+rz*co;
      if(co>=0){const q=Math.pow(1-Math.pow(Math.min(1,Math.abs(x)/rx),2.5),.4);z=cz+rz*q+gridR[r*Na+k]*Math.min(1,q*2.2)}
      fv.push(x,y,z);
      const f=Math.max(0,co),ax=Math.abs(x);
      // Creases and hollows collect shadow; ridges catch a little light.
      let cavity=0,crest=0;
      if(f>.05&&y<.215){
        const h=hLap,c0=gridR[r*Na+k],lap=fine?curvature(r,k):(relief(x+h,y)+relief(x-h,y)+relief(x,y+h)+relief(x,y-h)-4*c0)/(h*h);
        cavity=f*Math.max(0,Math.min(fine?.055:.12,lap*(fine?.00010:.00030)));crest=f*Math.max(0,Math.min(.08,-lap*(fine?.00007:.00014)));
      }
      const cheek=f*bump(ax,y,.045,.140,.019,.017),noseTip=f*bump(x,y,0,.141,.010,.009);
      const orbit=f*bump(ax,y,eyeSep+.002,eyeY-.004,.019,.010),lidShade=f*bump(ax,y,eyeSep,eyeY+.0065,.015,.0035);
      const underNose=f*bump(x,y,0,.1292,.012*noseBreadth,.0032),corner=f*bump(ax,y,mouthWidth+.0012,.1085,.0045,.004);
      const underJaw=Math.max(0,Math.min(1,(.088-y)/.03))*(.5+.5*f);
      const forehead=f*bump(x,y,0,.215,.045,.025);
      const beard=.55*beardAmount*f*Math.max(bump(x,y,0,.088,.042,.02),.85*bump(ax,y,.046,.098,.014,.024),.6*bump(x,y,0,.1175,.024,.0065)*(1-bump(x,y,0,.1215,.004,.004)));
      // Faint mottling and, past middle age, a few soft sun spots on the cheeks and temples.
      const grain=Math.sin(x*1640+y*927)*Math.cos(y*1189-x*467)*.006+Math.sin(x*310-y*270+spotSeed)*.008;
      let spots=0;
      if(aging>.5)for(let s=0;s<4;s++){
        const sx=(.030+((spotSeed*(s+3))%29)*.0014)*(s%2?1:-1),sy=.13+((spotSeed*(s+7))%23)*.0042;
        spots+=f*bump(x,y,sx,sy,.0042,.0042)*(aging-.5)*.7;
      }
      const hl=columnLine[k];
      const fuzz=Math.max(0,Math.min(1,(y-hl.base+.008)/.010))*(y<hl.base+.01?1:0)*.42;
      const light=(1-cavity-.11*underNose-.035*corner-.16*underJaw-.022*orbit-.03*lidShade)*(1+.02*crest+.025*forehead+grain);
      let R=base[0]*light+.040*cheek+.030*noseTip-.040*beard-.05*spots,G=base[1]*light-.014*cheek-.010*noseTip-.026*beard-.06*spots,
        B=base[2]*light-.012*cheek-.008*noseTip-.010*beard-.055*spots;
      const hc=shade(hair,.8);
      R+=(hc[0]-R)*fuzz;G+=(hc[1]-G)*fuzz;B+=(hc[2]-B)*fuzz;
      fc.push(R,G,B);
      if(r){const A=(r-1)*Na+k,B2=(r-1)*Na+(k+1)%Na;fi.push(A,B2,A+Na,B2,B2+Na,A+Na)}
    }
  }
  {const c=fv.length/3,cz=section(rowsY[0])[2];fv.push(0,rowsY[0]-.0012,cz);fc.push(fc[0],fc[1],fc[2]);for(let k=0;k<Na;k++)fi.push(c,(k+1)%Na,k)}
  const skinBones=[];
  for(let i=0;i<fv.length;i+=3){
    const [x,y,z]=fv.slice(i,i+3);
    skinBones.push(y<.09&&z>.045&&Math.abs(x)<.041?23:2);
  }
  mesh(2,fv,fi,skin,'skin',{colors:fc,bones:skinBones});
  const pigment=mixHex(skin,'#8f5a4c',.55);
  const lip=mixHex(skin,frame<0?'#a0464a':'#93524c',(frame<0?.58:.42)-.14*aging);
  function lifted(x,y,d=.001){return [x,y,faceZ(x,y)+d]}
  // t runs from the inner corner (0) to the outer corner (1). The outer corner sits a little higher.
  const aperture=t=>{
    const s=Math.max(0,Math.sin(Math.PI*t)),tilt=(t-.5)*.0026,hood=1-.24*aging*t*t;
    return [eyeY+tilt+.0054*Math.pow(s,.8)*(1.08-.24*t)*hood,eyeY+tilt-.0039*s*(.84+.24*t)];
  };
  const crease=mixHex(skin,'#7a5142',.36);
  const browColor=years>66||cast.hair?mixHex(hair,'#5a524a',.25):years>52?mixHex(hair,'#8a8278',.22):mixHex(hair,skin,.14);
  const lashColor=mixHex(hair,'#16110f',.55);
  const wrinkle=mixHex(skin,'#5c3b2f',(.12+.22*aging)*(frame<0?.8:1));
  // A fine crease drawn flush with the skin. In a hollow the skin mesh spans above the
  // true surface, so the crease rides on the average of its neighbors instead.
  const onSkin=(x,y)=>{const h=.0032,z=faceZ(x,y),m=(faceZ(x+h,y)+faceZ(x-h,y)+faceZ(x,y+h)+faceZ(x,y-h))/4;return [x,y,Math.max(z,m)+.00036]};
  function line(pts,width,color,bone=2){
    const L=[],R=[],n=pts.length;
    pts.forEach(([x,y],i)=>{
      const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
      const w=width*(.25+.75*Math.sin(Math.PI*i/(n-1)));
      L.push(onSkin(x-dy/l*w,y+dx/l*w));R.push(onSkin(x+dy/l*w,y-dx/l*w));
    });
    ribbon(bone,L,R,color,'skin');
  }
  for(const sign of [-1,1]){
    const ex=sign*eyeSep,X=t=>sign*(eyeSep+(t-.5)*eyeW);
    // Moist sclera inside the lid margins: off-white, shadowed under the upper lid,
    // graying toward the corners and pink at the inner corner.
    {
      const v=[],idx=[],col=[],C=fine?72:14,R=fine?20:5;
      for(let j=0;j<=R;j++)for(let i=0;i<=C;i++){
        const t=i/C,[top,bottom]=aperture(t),q=j/R,y=bottom+(top-bottom)*q,x=X(t);
        v.push(...lifted(x,y,.0005));
        const edge=Math.abs(t-.5)*2,shadow=.24*q*q+.16*edge*edge*edge,inner=Math.max(0,1-t/.13);
        const c=shade('#ebe5da',1-shadow);
        col.push(c[0]+(.79-c[0])*inner*.75,c[1]+(.55-c[1])*inner*.75,c[2]+(.52-c[2])*inner*.75);
        if(i&&j){const g=j*(C+1)+i,h=g-C-1;idx.push(h-1,g-1,h,h,g-1,g)}
      }
      mesh(2,v,idx,'#ebe5da','skin',{colors:col});
    }
    // Iris and pupil on the cornea, clipped to the opening; they turn with the gaze joint.
    {
      // Rings from the pupil out to a darker limbus, lighter at the collarette, with radial fibers.
      const pts=[...lifted(ex,eyeY-.0002,.0016)],idx=[],col=[...shade('#120d0b',1)],N=fine?120:24;
      const stops=[[.0021,'#191210'],[.0029,'#6a4a36'],[.0040,'#4e3628'],[.0052,'#3d2b21'],[.0060,'#241a15']];
      const rad=fine?Array.from({length:14},(_,k)=>.0021+.0039*k/13):[.0021,.0036,.0052,.0060];
      const toneAt=r=>{let k=1;while(k<stops.length-1&&r>stops[k][0])k++;const [r0,c0]=stops[k-1],[r1,c1]=stops[k];return mixHex(c0,c1,Math.max(0,Math.min(1,(r-r0)/(r1-r0))))};
      rad.forEach((radius,ring)=>{
        const tone=toneAt(radius);
        for(let j=0;j<N;j++){
          const a=j*tau/N,dx=radius*Math.cos(a),x=ex+dx,t=.5+dx/(sign*eyeW);
          const [top,bottom]=aperture(Math.max(0,Math.min(1,t))),yy=Math.max(bottom-.0003,Math.min(top+.0003,eyeY-.0002+radius*Math.sin(a)));
          pts.push(...lifted(x,yy,.0016-.0006*(radius/.006)**2));
          const fiber=fine?1+.10*Math.sin(j*2.7+ring*.6)*Math.sin(j*.9)+.05*Math.sin(j*7.1):ring===1?.9+.2*Math.sin(j*2.7):1;col.push(...shade(tone,fiber));
          const c=1+ring*N+j,n=1+ring*N+(j+1)%N;
          if(!ring)idx.push(0,c,n);else idx.push(c-N,c,n-N,n-N,c,n);
        }
      });
      mesh(21,pts,idx,'#3d2a20','skin',{colors:col,normals:Array.from({length:pts.length},(_,i)=>i%3===2?1:0)});
      ell(21,ex+.0017,eyeY+.0019,faceZ(ex+.0017,eyeY+.0019)+.0019,.00105,.0009,.0003,'#f6f4ee','skin',fine?16:6);
    }
    // Lid margins sit just proud of the eye. Only the free edge slides during a blink.
    const up=[],down=[],upper=[],lower=[],lidFold=[],LL=fine?60:12;
    for(let j=0;j<=LL;j++){
      const t=j/LL,s=Math.sin(Math.PI*t),x=X(t),[top,bottom]=aperture(t);
      // The epicanthic fold veils the inner corner.
      const veil=.0011*Math.max(0,1-t/.16)**2;
      up.push(lifted(x,top-veil,.0013));down.push(lifted(x,bottom,.0012));
      upper.push(lifted(x,top+.0046*s+.0012,.0006));lower.push(lifted(x,bottom-.0040*s-.0006,.0006));
      lidFold.push(lifted(x,top+(.0026+.0018*s)*s+.0006-.0014*aging*t,.0008));
    }
    ribbon(2,up,upper,mixHex(skin,'#7d4f40',.13),'skin',false,up.flatMap(()=>[15,2]));
    ribbon(2,lower,down,mixHex(skin,'#9a6355',.10),'skin',false,down.flatMap(()=>[2,16]));
    // A dark lash line on the upper margin, thickening and lifting at the outer corner.
    const lashTop=up.map((p,i)=>{const t=i/LL;return [p[0]+sign*.0006*t*t,p[1]+.00045+.0006*t*t,p[2]+.0006]});
    const lashLow=up.map(p=>[p[0],p[1]-.0002,p[2]+.0005]);
    ribbon(2,lashLow,lashTop,lashColor,'skin',false,up.flatMap(()=>[15,22]));
    ribbon(2,down.map(p=>[p[0],p[1]-.0003,p[2]+.0002]),down.map(p=>[p[0],p[1]+.0001,p[2]+.0002]),mixHex(skin,'#4a3028',.20),'skin',false,down.flatMap(()=>[16,16]));
    if(doubleLid||aging>.55)pipe(2,lidFold.map((p,i)=>[...p,.08+.85*Math.sin(Math.PI*i/LL)]),fine?.00038:.00055,crease,'skin',fine?6:4);
    if(fine){
      // Rounded lid margins give the lids their thickness; each rides its own blink joint.
      pipe(15,up.map((p,i)=>[p[0],p[1]+.0002,p[2]+.0002,.3+.7*Math.sin(Math.PI*i/LL)]),.00062,mixHex(skin,'#7d4f40',.18),'skin',6);
      pipe(16,down.map((p,i)=>[p[0],p[1]-.0002,p[2]+.0001,.3+.7*Math.sin(Math.PI*i/LL)]),.00048,mixHex(skin,'#9a6355',.14),'skin',6);
    }
    // Brows: a dense head above the inner corner, an arch two thirds out and a thin tail.
    const brow=sign<0?17:18,brow1=[],brow2=[],BL=fine?60:12;
    for(let j=0;j<=BL;j++){
      const t=j/BL,x=sign*(eyeSep-eyeW*.52+(eyeW*1.12+.004)*t);
      const by=eyeY+.0118+(.0034-frame*.0010)*Math.sin(Math.PI*Math.pow(t,.8))-.0018*t-frame*.0006;
      const th=(.0050-.0033*t)*(frame>0?1.12:.86)*(fine?.4+.6*Math.min(1,t/.16)**.6:1);
      brow1.push(lifted(x,by,.0022));brow2.push(lifted(x+sign*.0006*(1-t),by+th,.0024));
    }
    ribbon(brow,brow1,brow2,mixHex(browColor,skin,fine?.62:.30));
    const hairs=fine?170:14,fract=v=>v-Math.floor(v);
    for(let n=0;n<hairs;n++){
      const r1=fine?fract(Math.sin(n*12.9898+sign*78.233)*43758.5453):0,r2=fine?fract(Math.sin(n*39.346+sign*11.135)*24634.634):.5;
      const j=(1+(n+r1*.9)*10/hairs)*BL/12,i0=Math.min(BL-1,Math.floor(j)),f=j-i0,t=j/BL;
      const at=(u,k)=>brow1[k][u]+(brow1[Math.min(BL,k+1)][u]-brow1[k][u])*f,top=(u,k)=>brow2[k][u]+(brow2[Math.min(BL,k+1)][u]-brow2[k][u])*f;
      if(fine){
        // Each hair rises from low in the brow and lies outward, ending inside its upper edge.
        const lo=.08+.35*r2,hi=Math.min(.92,lo+.45+.25*r1),y0=at(1,i0)+(top(1,i0)-at(1,i0))*lo,y1=at(1,i0)+(top(1,i0)-at(1,i0))*hi,z=at(2,i0)+.0003;
        pipe(brow,[[at(0,i0)-.0002*sign,y0,z,.3],[at(0,i0)+(.0016+.0014*t)*sign,y1,z+.0001,.7]],.00017,browColor,'hair',3);
      }else{
        const b=brow2[i0];
        pipe(brow,[[at(0,i0)-.0004*sign,at(1,i0)+.0003,at(2,i0)+.0003,.25],
          [at(0,i0)+(.0022+.0016*t)*sign,b[1]-.0004+(n%2)*.0006,b[2]+.0003,.6]],.00048,browColor,'hair',4);
      }
    }
    const tear=lifted(sign*(eyeSep-eyeW*.5+.0008),eyeY-.0010,.0011);
    ell(2,...tear,.0011,.0007,.0006,'#b07a70','skin',6);
    // Nostrils open on the underside of the tip, beside the columella.
    const nasalFloor=[],nasalWing=[];
    const NL=fine?18:9;
    for(let j=0;j<=NL;j++){
      const q=j/NL,x=sign*(.0034+.0082*q)*noseBreadth;
      const y=.1318+.0016*Math.sin(q*Math.PI)+.0006*q;
      nasalFloor.push(lifted(x,y,.0006));
      nasalWing.push(lifted(x,y+.0017*Math.sin(q*Math.PI),.0007));
    }
    ribbon(2,nasalFloor,nasalWing,mixHex(skin,'#5a372e',.40),'skin');
    // Ear with an inset concha, raised helical rim, lobe and tragus, set against the skull.
    {
      const earX=section(.152)[0]*.965,earSkin=shade(mixHex(skin,'#b8705e',.12),1),ER=fine?22:7,ET=fine?44:14,ev=[],ei=[],ec=[];
      const tilt=.24,ct=Math.cos(tilt),st=Math.sin(tilt);
      // The surface runs from the middle of the front face out to the rim and back in behind the ear.
      for(let r=0;r<=2*ER;r++){
        const back=r>ER,rho=back?(2*ER-r)/ER:r/ER;
        for(let k=0;k<ET;k++){
          const th=tau*k/ET,s=Math.sin(th),c=Math.cos(th);
          const u=(.0150+.0028*Math.max(0,s))*(c>0?.9:1)*rho*c,vv=(s>0?.0300:.0255)*rho*s;
          const lobe=Math.max(0,-s-.45)/.55,flare=.0042+.0088*Math.max(0,-u/.0165)*rho;
          let h,tone=1;
          if(!back){
            const helix=.0034*Math.exp(-(((rho-.86)/.075)**2))*(1-.85*lobe);
            const scapha=-.0015*Math.exp(-(((rho-.72)/.06)**2))*(1-lobe)*(c<.35?1:.3);
            const anti=.0021*Math.exp(-(((rho-.55)/.085)**2))*(1-lobe)*(c<.5?1:.25);
            const bowl=Math.exp(-((Math.hypot(u-.002,vv+.004)/.0115)**2))*(1-lobe);
            const tragus=.0030*Math.exp(-((Math.hypot(u-.0102,vv+.0036)/.0036)**2));
            h=flare+helix+scapha+anti-.0062*bowl+tragus-.0022*Math.max(0,(rho-.93)/.07)**2+.0022*lobe*(1-rho);
            tone=1-.22*bowl+.06*Math.exp(-(((rho-.86)/.08)**2));
          }else h=(flare-.0022)*Math.pow(rho,1.6);
          ev.push(sign*(earX+h),.149+u*st+vv*ct,-.007+u*ct-vv*st);
          ec.push(earSkin[0]*tone,earSkin[1]*tone*.97,earSkin[2]*tone*.97);
          if(r){const A=(r-1)*ET+k,B=(r-1)*ET+(k+1)%ET,C2=A+ET,D=B+ET;
            if(sign>0)ei.push(A,B,C2,B,D,C2);else ei.push(A,C2,B,B,C2,D)}
        }
      }
      mesh(2,ev,ei,mixHex(skin,'#b8705e',.12),'skin',{colors:ec});
    }
    // Creases that deepen with age: crow's feet, the fold beside the nose, and under the eye.
    const outer=[sign*(eyeSep+eyeW*.5+.0016),eyeY+.0006];
    if(!fine){
    if(aging>.3)for(const ang of [-.42,-.05,.34]){
      const len=.0045+.005*aging;
      line([0,1,2,3].map(q=>[outer[0]+sign*Math.cos(ang)*len*q/3,outer[1]+Math.sin(ang)*len*q/3+.0004*Math.sin(q)]),.00042,wrinkle);
    }
    line([0,1,2,3,4,5,6].map(q=>{const u=q/6;return [sign*(.0188*noseBreadth+(.0118)*u+.0035*Math.sin(Math.PI*u)),.1385-.0350*u]}),.00044+.0004*aging,mixHex(skin,'#5c3b2f',.08+.22*aging));
    if(aging>.25)line([0,1,2,3,4,5].map(q=>{const u=q/5;return [sign*(eyeSep-.0095+.0215*u),eyeY-.0092-.0024*Math.sin(Math.PI*u)-.0012*u]}),.0004,wrinkle);
    if(aging>.55)line([0,1,2,3].map(q=>[sign*(mouthWidth+.0022+.003*q/3),.1048-.0145*q/3]),.00045,wrinkle);
    }
  }
  if(!fine&&aging>.22){
    const lines=frame<0?(aging>.7?2:1):aging>.6?3:2;
    for(let n=0;n<lines;n++){
      const y=.2055+n*.0082,gap=.003+((key>>>(n*3))%5)*.0025;
      for(const s of [-1,1])line([0,1,2,3,4,5].map(q=>{const x=s*(gap+(.031-gap)*q/5);return [x,y+.0011*Math.cos(x*70+n)]}),.00036,wrinkle);
    }
  }
  if(!fine&&aging>.45)for(const s of [-1,1])line([[s*.0045,.1825],[s*.0040,.1865],[s*.0044,.1905]],.0004,wrinkle);
  const lipTop=[],mouth=[],lipBottom=[],thin=1-.18*aging,LM=fine?35:7;
  for(let i=0;i<=2*LM;i++){const q=i/LM-1,x=mouthWidth*q,arc=1-q*q,mid=.1084+.0021*q*q;
    lipTop.push(lifted(x,mid+arc*thin*(.0040+.0021*Math.exp(-1*((Math.abs(q)-.3)/.19)**2)),.0013));
    mouth.push(lifted(x,mid,.0024));lipBottom.push(lifted(x,mid-.0066*thin*Math.pow(arc,.8),.0017))}
  const lipJoint=(i,upper)=>{
    const q=(i-LM)/LM,a=Math.abs(q);
    if(a>.16)return q<0?(upper?26:24):(upper?27:25);
    return upper?20:19;
  };
  const insideTop=mouth.map(p=>[p[0],p[1]+.00015,p[2]+.0007]);
  const insideLow=mouth.map(p=>[p[0],p[1]-.00015,p[2]+.0007]);
  ribbon(2,insideTop,insideLow,'#6b3936','skin',false,mouth.flatMap((p,i)=>[lipJoint(i,true),lipJoint(i,false)]));

  // The dental arch follows the upper lip. At rest it sits behind the lower lip.
  const teethUpper=[],teethLower=[],teethJoints=[];
  const t0=Math.round(LM*3/7),t1=2*LM-t0;
  for(let i=t0;i<=t1;i++){
    const p=mouth[i],arc=Math.sin(Math.PI*(i-t0)/(t1-t0)),joint=lipJoint(i,true);
    teethUpper.push([p[0],p[1]+.00035,p[2]+.00098]);
    teethLower.push([p[0],p[1]-.0018*arc,p[2]+.00095]);
    teethJoints.push(joint,joint);
  }
  ribbon(2,teethUpper,teethLower,'#dcd3c3','skin',false,teethJoints);
  // Small convex colored lip surfaces retain the contour through an oblique view;
  // the vermilion darkens toward the line where the lips meet.
  const volumeLip=(top,bottom,color,fullness,upper)=>{
    const v=[],idx=[],colors=[],bones=[];
    const JV=fine?20:4;
    for(let j=0;j<=JV;j++)for(let i=0;i<top.length;i++){
      const t=j/JV,q=i/(top.length-1),a=top[i],b=bottom[i];
      const lift=fullness*Math.sin(Math.PI*t)*Math.sin(Math.PI*q);
      v.push(a[0],a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+lift+.0013);bones.push(lipJoint(i,upper));
      const toward=upper?t:1-t;
      colors.push(...shade(color,(.93+.10*Math.sin(Math.PI*t))*(1-.16*toward*toward)*(1-.10*Math.abs(2*q-1)**3)));
      if(i&&j){const k=j*top.length+i,h=k-top.length;idx.push(h-1,k-1,h,h,k-1,k)}
    }mesh(2,v,idx,color,'skin',{colors,bones});
  };
  volumeLip(lipTop,mouth,lip,.0025,true);volumeLip(mouth,lipBottom,mixHex(lip,skin,.12),.0037,false);
  // Hair is a shell with real thickness: zero at the hairline, fullest over the crown.
  const skullAt=(a,y)=>{
    const [rx,rz,cz]=section(Math.min(.2872,y)),sa=Math.sin(a),ca=Math.cos(a);
    return [sa*rx,y,ca>=0?cz+rz*Math.pow(1-Math.pow(Math.abs(sa),2.5),.4):cz+rz*ca];
  };
  const outward=p=>{const n=[p[0]/.0060,(p[1]-.168)/.0150,(p[2]+.005)/.0088],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
  const cap=(a,t,offset=0)=>{
    const {base,crown,radial,front,fringe,sa}=hairline(a);
    const sweep=hairStyle==='parted'?.016*front*Math.max(0,.55-sa)*Math.sin(t*Math.PI):hairStyle==='swept'?.013*front*Math.max(0,sa+.22)*Math.sin(t*Math.PI):0;
    const yy=base+(.2878-base)*t,p=skullAt(a,yy),n=outward(p);
    const rise=Math.pow(Math.min(1,t/.15),.7)*(longer?.75:1)+(longer?.25:0);
    const texture=hairStyle==='crop'?.0012*Math.sin(14*a+3*t)*Math.sin(t*Math.PI):0;
    const up=Math.max(0,n[1]),fill=longer?(hairStyle==='bob'?.8+.2*up:.6+.4*up):.42+.58*up;
    const thick=volume*rise*fill+crownVolume*t*t+(crown*Math.sin(t*Math.PI)+sweep)*(1-.5*t)+radial+texture+offset+.0025*fringe*Math.sin(t*Math.PI);
    const crest=(hairStyle==='parted'?.006:hairStyle==='swept'?.004:0)*front*Math.sin(Math.PI*t);
    return [p[0]+n[0]*thick,p[1]+n[1]*thick+crest,p[2]+n[2]*thick];
  };
  const longer=hairStyle==='bob'||hairStyle==='tied';
  const hv=[],hi=[],hc=[],hn=[],N=fine?200:48,L=fine?60:16;
  for(let j=0;j<=L;j++)for(let k=0;k<N;k++){
    const a=k/N*tau,t=j/L,p=cap(a,t);hv.push(...p);hn.push(...outward(p));
    // Fine striations, a soft sheen band over the crown and darker roots at the parting.
    const striation=.93+.055*Math.sin(a*18+t*6)+.033*Math.sin(a*29-t*8);
    const sheen=.10*Math.exp(-(((t-.62)/.16)**2))*(.6+.4*Math.cos(a));
    hc.push(...shade(hair,(striation+sheen)*.8));if(j){const h=(j-1)*N+k,g=(j-1)*N+(k+1)%N;hi.push(h,g,h+N,g,g+N,h+N)}
  }
  mesh(2,hv,hi,hair,'hair',{colors:hc,normals:hn});
  for(let k=0;k<0;k++){
    const a=k*tau/34,side=Math.sin(a),start=.92-(k%5)*.035,end=(k%3)*.019;
    const l=[],r=[];
    for(let j=0;j<=10;j++){
      const q=j/10,t=start+(end-start)*q;
      const wave=(hairStyle==='tied'?.05:hairStyle==='parted'?.61:hairStyle==='crop'?.14:.44)*Math.sin(Math.PI*t)*(side>.25?1:-.73)+.035*Math.sin(t*4+k)*Math.sin(q*Math.PI);
      const angle=a+wave,width=.003+.016*Math.sin(q*Math.PI);
      l.push(cap(angle-width,t,.0012));r.push(cap(angle+width,t,.0016));
    }
    ribbon(2,l,r,k%6===0?mixHex(hair,midHair,.51):hair,'hair',true);
  }
  // Swept forelocks and a softer rear curtain break the smooth cap silhouette.
  // Each curved lock has a convex ridge and tapered ends, with sparse directional glints.
  if(hairStyle==='bob'){
    // Continuous layers hang behind the cheeks and around the nape. The lower
    // portion follows gravity instead of inheriting the narrowing cranial hull.
    const points=[],idx=[],normal=[],color=[],A=fine?130:52,T=fine?40:16,start=.91,end=tau-start;
    for(let j=0;j<=T;j++)for(let k=0;k<=A;k++){
      const u=k/A,v=j/T,a=start+(end-start)*u;
      const rim=cap(a,0),base=cap(a,.13);
      const edge=Math.min(1,Math.sin(Math.PI*u)*5);
      const bottom=.027+.075*(1-edge)+.005*Math.cos(a*6+.7)+.003*Math.cos(a*13);
      const endWidth=.002+.006*Math.sin(a*5.2+.4);
      let p;
      if(v<=.42){p=cap(a,.46*(1-v/.42),.002);}
      else{
        const f=(v-.42)/.58,round=Math.sin(f*Math.PI)*.008+endWidth*f;
        p=[rim[0]+Math.sin(a)*round+(base[0]-rim[0])*.42*f,
          rim[1]+f*(bottom-rim[1]),
          rim[2]+Math.cos(a)*round+(base[2]-rim[2])*.45*f-.004*f];
      }
      points.push(...p);normal.push(Math.sin(a),.08*Math.cos(v*Math.PI),Math.cos(a));
      color.push(...shade(hair,.88+.11*Math.sin(a*33+Math.sin(v*3))+Math.max(0,Math.sin(a*21-v*2))*.08));
      if(j&&k){const g=j*(A+1)+k,h=g-A-1;idx.push(h-1,g-1,h,h,g-1,g)}
    }mesh(2,points,idx,hair,'hair',{colors:color,normals:normal});
  }
  {
    // Layered locks: tapered strand cards follow the scalp from the crown toward the hairline in three
    // layers, each with a rounded section, a darker root and a soft sheen along its length.
    let seed=(key^0x9e3779b9)>>>0;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    // A far head carries fewer, coarser locks of the same layout, so switching between the two does not pop.
    const count=(hairStyle==='crop'?240:hairStyle==='tied'?200:280)*(fine?5:.25)|0,rowsL=fine?14:8;
    const spanBase=hairStyle==='crop'?.12:hairStyle==='tied'?.10:hairStyle==='parted'?.63:.47;
    for(let k=0;k<count;k++){
      const layer=k%3,alpha=tau*k/count+(rnd()-.5)*tau*2.4/count,front=Math.cos(alpha),side=Math.sin(alpha);
      const start=.50+.46*rnd(),stop=(hairStyle==='crop'?.015:-.03)*rnd()*(front>.3?1:.5);
      const span=spanBase*(side>.10?1:-.72)*(.75+.5*rnd()),W=(.020+.026*rnd())*(layer===2?1.15:1)*(fine?.5:1.6);
      const extended=longer&&front<.27,lift=layer===2?.0045*rnd()*rnd():0,crownLift=layer===2&&rnd()<.35?.0025*rnd():0;
      const length=extended?(hairStyle==='bob'?.012:.013):front>.45&&hairStyle==='swept'?.010:0;
      const tone=.86+.22*rnd(),gray=age>.5&&rnd()<.3,color=gray?mixHex(hair,midHair,.55):hair;
      const v=[],idx=[],colors=[],normals=[];
      for(let j=0;j<=rowsL;j++){
        const q=j/rowsL,t=start*(1-q)+stop*q;
        const center=alpha+span*Math.sin((q+.10)*Math.PI*.74)+.018*Math.sin(q*5+k);
        const width=W*(1-.82*q*q)*(.5+.5*Math.sin(Math.PI*Math.min(1,.25+q*1.2)));
        for(let n=-1;n<=1;n++){
          const a=center+width*n,p=cap(a,t,.0004+layer*.0011+(1-n*n)*(.0010+.0008*(1-q))+lift*q*q*q+crownLift*Math.sin(Math.PI*q));
          const extension=length*q*q*q,thickness=length?(hairStyle==='bob'?.013:.005)*q*q:0;
          p[1]-=extension;p[0]+=Math.sin(a)*thickness;p[2]+=Math.cos(a)*thickness;
          v.push(...p);
          const o=outward(p);normals.push(o[0]+Math.cos(a)*n*.55,o[1],o[2]-Math.sin(a)*n*.55);
          const root=.76+.24*Math.min(1,q*4),sheen=(1-n*n)*.11*Math.exp(-(((q-.45)/.2)**2));
          colors.push(...shade(color,tone*root+sheen-.07*n*n));
        }
        if(j){const m=j*3;idx.push(m-3,m-2,m,m-2,m+1,m,m-2,m-1,m+1,m-1,m+2,m+1)}
      }
      mesh(2,v,idx,hair,'hair',{colors,normals});
    }
  }
  const locks=0;
  for(let k=0;k<locks;k++){
    const alpha=tau*k/locks+.034*Math.sin(k*19),front=Math.cos(alpha),side=Math.sin(alpha),
      start=.49+.29*(.5+.5*Math.sin(k*2.77)),
      span=(hairStyle==='crop'?.12:hairStyle==='tied'?.16:hairStyle==='parted'?.63:.47)*(side>.10?1:-.72);
    const v=[],idx=[],colors=[],lines=11;
    const extended=longer&&front<.27;
    const length=extended?(hairStyle==='bob'?.012:.013):front>.45&&hairStyle==='swept'?.010:0;
    for(let j=0;j<=lines;j++){
      const q=j/lines,t=start*(1-q);
      const center=alpha+span*Math.sin((q+.10)*Math.PI*.74);
      const width=(.025+.024*Math.sin(Math.PI*q))*(1-.87*q*q);
      for(let n=-1;n<=1;n++){
        const a=center+width*n,p=cap(a,t,(1-n*n)*(hairStyle==='crop'?.0027:.0015)+.0005);
        const extension=length*q*q*q,thickness=length?(hairStyle==='bob'?.013:.005)*q*q:0;
        p[1]-=extension;p[0]+=Math.sin(a)*thickness;p[2]+=Math.cos(a)*thickness;
        if(length>.05){const curl=(q**6)*.005;p[0]-=Math.sin(a)*curl;p[2]-=Math.cos(a)*curl}
        v.push(...p);colors.push(...shade(k%9===0&&age>.5?mixHex(hair,midHair,.53):hair,1+.09*(1-n*n)+.07*Math.sin(k)));
      }
      if(j){const n=j*3;idx.push(n-3,n-2,n,n-2,n+1,n,n-2,n-1,n+1,n-1,n+2,n+1)}
    }
    const normals=[];for(let h=0;h<v.length;h+=3)normals.push(v[h]*8,(v[h+1]-.156)*7,(v[h+2]+.008)*8);
    mesh(2,v,idx,hair,'hair',{colors,normals});
  }
  if(hairStyle==='tied'){
    ell(2,.038,.164,-.102,.039,.039,.042,hair,'hair',fine?30:16);
    pipe(2,[[.030,.165,-.124],[.037,.155,-.135],[.053,.13,-.140]],.019,'#57594d','fabric',12);
    rings(2,[[-.007,.008,.009,.092,-.111],[.009,.014,.012,.096,-.120],[.042,.021,.017,.093,-.137],
      [.076,.025,.022,.084,-.147],[.101,.024,.021,.072,-.149],[.125,.022,.022,.060,-.146],[.145,.012,.015,.046,-.139]],hair,'hair',16);
    for(let i=0;i<8;i++){
      const a=i*tau/8,dx=.013*Math.sin(a),dz=.014*Math.cos(a);
      pipe(2,[[.051+dx*.65,.144,-.142+dz*.6,.25],[.072+dx,.103,-.149+dz,.83],
        [.089+dx,.065,-.145+dz,.65],[.097+dx*.6,.019,-.123+dz*.55,.15]],.00135,
        i%3===0?midHair:hair,'hair',4);
    }
  }
  if(!player&&((index===1&&variant(23,3)!==1)||variant(20,6)===0)){
    // Wire frames sit in a plane just in front of the brow; the arms run back above the ears.
    const plane=faceZ(eyeSep,eyeY+.008)+.0085,earX=section(.16)[0];
    for(const s of [-1,1]){
      const path=[];
      for(let j=0;j<=24;j++){const a=tau*j/24,x=s*eyeSep+.0225*Math.cos(a),y=eyeY+.0005+.0145*Math.sin(a);path.push([x,y,plane-.0035*(x-s*eyeSep)/.0225*s])}
      pipe(2,path,.00105,'#605950','metal',5);
      pipe(2,[[s*(eyeSep+.0228),eyeY+.004,plane-.0040],[s*(earX+.0035),.172,.030],[s*(earX+.0045),.166,-.004],[s*(earX+.002),.152,-.016]],.0013,'#645e55','metal',5);
    }
    pipe(2,[[-.0092,eyeY+.004,plane+.003],[0,eyeY+.0062,faceZ(0,eyeY+.006)+.003],[.0092,eyeY+.004,plane+.003]],.0012,'#645e55','metal');
  }
  const hem=role==='clinic'?-.15-outfit*.020:role==='chair'?-.079-outfit*.013:role==='science'&&outfit===2?-.105:-.055;
  const baseTorso=[
    [hem,.173,.114],[hem+.014,.174,.114],[.024,.166,.108],[.112,.145,.092],
    [.173,.143,.096],[.254,.157,.106],[.33,.176,.117],[.39,.191,.110],[.42,.181,.097],
    [.444,.142,.080],[.464,.072,.056],[.47,.057,.050]];
  const bodyRings=baseTorso.map(([y,rx,rz])=>{
    const hip=Math.max(0,1-Math.abs(y-.018)/.16);
    const shoulder=Math.max(0,1-Math.abs(y-.389)/.18);
    const waist=Math.max(0,1-Math.abs(y-.158)/.13);
    return [y,rx*(1+frame*(.055*shoulder+.031*waist-.047*hip)),
      rz*(1+frame*.024*shoulder)];
  });
  const bust=(x,y)=>frame<0?.0096*bump(Math.abs(x),y,.069,.294,.062,.071):0;
  const fold=(p,a,i)=>{
    const amp=i>1&&i<8?.003:0;
    return [p[0]*build+amp*Math.sin(5*a+i*.34),p[1],p[2]+amp*Math.cos(7*a+i*.19)+bust(p[0],p[1])*Math.max(0,Math.cos(a))];
  };
  rings(0,[[-.094,.065,.062,0,-.003],[-.071,.122,.081,0,-.003],[-.046,.149,.090],[.043,.151,.096],[.080,.135,.081]],pants,'fabric',18);
  rings(1,bodyRings,jacket,'fabric',24,fold);
  const broad=role==='chair'||role==='clinic';
  // Neck opening, lapels, placket and pocket welts follow the chest contour.
  surface(1,[[-.063,.467,.040],[-.084,.429,.072],[-.044,.384,.099],[0,.330,.119],[.055,.399,.096],[.073,.448,.058],[.055,.467,.040]],shirt);
  for(const s of [-1,1]){
    const lapel=broad?[
      [s*.058,.467,.046],[s*.115,.441,.065],[s*.104,.414,.085],
      [s*.122,.403,.083],[s*.044,.303,.119],[s*.017,.273,.117],[s*.073,.428,.084]
    ]:[
      [s*.056,.467,.047],[s*.103,.443,.067],[s*.081,.406,.090],[s*.036,.421,.098],[s*.060,.458,.061]
    ];
    surface(1,lapel,seam);
    const pocketY=role==='clinic'?.003:.136;
    const h=pocketY,color=role==='chair'?seam:jacket;
    surface(1,[[s*.052,h+.019,.102],[s*.123,h+.028,.069],[s*.119,h-.040,.071],[s*.077,h-.052,.09],[s*.053,h-.045,.100]],color);
    pipe(1,[[s*.052,h+.020,.104],[s*.082,h+.022,.092],[s*.123,h+.029,.071]],.0025,seam);
    pipe(1,[[s*.13,.423,.072],[s*.156,.402,.065],[s*.175,.38,.044]],.0025,seam);
  }
  pipe(1,[[0,.322,.121],[.003,.246,.108],[.005,.174,.102],[.007,.072,.102],[.008,hem+.014,.106]],.0024,seam);
  for(let j=0;j<(role==='clinic'?5:3);j++){
    const y=.259-j*(role==='clinic'?.079:.080),z=y>.19?.112:.105;
    ell(1,.014,y,z,.0064,.0064,.0026,role==='guest'?'#805e4d':'#727d75','fabric',6);
  }
  if(role==='clinic'){
    pipe(1,[[-.049,.454,.061],[-.082,.426,.079],[-.082,.365,.104],[-.055,.319,.118],[-.024,.338,.121],[-.045,.402,.105]],.005,'#4d6471','fabric',6);
    pipe(1,[[.047,.45,.063],[.084,.42,.079],[.088,.334,.104],[.075,.277,.098]],.004,'#4d6471','fabric',6);
    ell(1,.075,.268,.102,.015,.016,.005,'#8f9d99','metal',10);
  }
  if(role==='clinic'||role==='science'){
    box(1,-.103,.310,.099,.054,.072,.008,'#ccd4c7');
    box(1,-.103,.332,.104,.049,.011,.002,'#608583');
    box(1,-.113,.309,.105,.015,.018,.001,'#92a6a1');
    box(1,-.091,.307,.105,.014,.003,.001,'#9dada6');
  }
  if(role==='science'){
    for(const s of [-1,1]){
      surface(1,[[s*.070,.321,.115],[s*.129,.318,.085],[s*.128,.280,.084],[s*.101,.267,.099],[s*.068,.285,.110]],seam);
      pipe(1,[[s*.066,.321,.114],[s*.127,.32,.087]],.003,jacket);
    }
  }
  if(player){
    rings(1,[[.024,.098,.046,0,-.127],[.064,.131,.071,0,-.138],[.190,.138,.078,0,-.151],[.290,.134,.077,0,-.151],[.36,.116,.051,0,-.141],[.383,.083,.035,0,-.123]],'#826c52','fabric',18);
    box(1,0,.127,-.221,.169,.092,.029,'#957d5e');
    for(const s of [-1,1]){
      const left=[],right=[];
      for(const [x,y,z] of [[.090,.451,-.081],[.117,.462,-.027],[.136,.449,.045],[.129,.399,.082],[.113,.319,.105],[.103,.23,.097],[.106,.134,.078],[.134,.082,.044]]){
        left.push([s*(x-.013),y,z]);right.push([s*(x+.013),y,z]);}
      ribbon(1,left,right,'#978264');box(1,s*.107,.215,.103,.036,.030,.009,'#998f77','metal');
    }
  }
  // Short stitched rows pick out the roll line of a tailored collar and lined cuffs.
  if(broad||role==='science'){
    for(const side of [-1,1])for(let j=0;j<7;j++){
      const t=j/8,u=(j+.51)/8,x=q=>side*(.102-.061*q),yy=q=>.427-.120*q;
      pipe(1,[[x(t),yy(t),.10],[x(u),yy(u),.10]],.00086,mixHex(jacket,seam,.72),'fabric',4);
    }
  }
  if(role==='guest'&&outfit===1||role==='field'&&outfit===3){
    // Woven neckerchief, fastened behind the collar and lying over the shirt.
    surface(1,[[-.059,.465,.05],[-.056,.438,.066],[.020,.372,.105],[.049,.406,.09],[.055,.461,.05]],seam);
    surface(1,[[.013,.403,.105],[.042,.413,.095],[.066,.334,.1],[.040,.345,.112]],seam);
  }else if(role==='chair'&&outfit%2===0){
    surface(1,[[-.016,.432,.07],[.015,.432,.07],[.010,.414,.08],[.018,.332,.106],[.004,.310,.109],[-.012,.332,.106],[-.006,.416,.08]],mixHex(jacket,shirt,.23));
  }else if(role==='science'&&outfit===1){
    // A shaped utility yoke with a contrast placket identifies this work jacket.
    for(const side of [-1,1])pipe(1,[[side*.044,.37,.11],[side*.108,.365,.1],[side*.158,.351,.070]],.0028,seam);
  }
  const shoe=player?'#81664f':leather,sole=player?'#b0a793':'#766e60';
  for(let i=0;i<2;i++){
    const s=i?1:-1,a=3+i*3,l=9+i*3;
    rings(a,[[-.287,.042,.046],[-.261,.046,.050],[-.244,.048,.049],[-.232,.050,.052],[-.185,.055,.056],[-.092,.064,.065],[-.035,.068,.066],[.006,.064,.059,-s*.010],[.025,.052,.051,-s*.026],[.038,.031,.036,-s*.045],[.044,.014,.018,-s*.054]],jacket,'fabric',16);
    rings(a+1,[[-.236,.034,.033],[-.210,.039,.038],[-.191,.041,.041],[-.174,.043,.041],[-.116,.048,.047],[-.066,.054,.048],[-.009,.046,.046],[.015,.040,.043]],jacket,'fabric',14);
    rings(a+1,[[-.246,.034,.034],[-.239,.036,.037],[-.220,.037,.037],[-.216,.035,.036]],role==='guest'?seam:jacket,'fabric',14);
    pipe(a+1,[[s*.037,-.235,.003],[s*.044,-.157,.005],[s*.051,-.068,.004]],.0016,seam);
    ell(a+2,0,-.036,.005,.032,.048,.019,skin,'skin',10);
    for(let f=0;f<4;f++){
      const x=(f-1.5)*.014,y=-.083-([.006,.013,.009,0][f]);
      pipe(a+2,[[x*.93,-.058,.008,.92],[x,-.073,.011,1],[x+s*.001,y,.015,.78],[x+s*.002,y-.009,.019,.33]],.0073,skin,'skin',6);
    }
    pipe(a+2,[[-s*.018,-.026,.013,.98],[-s*.027,-.039,.018,1],[-s*.031,-.056,.027,.8],[-s*.029,-.064,.032,.4]],.009,skin,'skin',6);
    rings(l,[[-.43,.049,.054],[-.405,.053,.061],[-.38,.059,.060],[-.334,.066,.067],[-.22,.083,.078],[-.10,.089,.086],[.007,.091,.089],[.031,.072,.072]],pants,'fabric',16);
    rings(l+1,[[-.39,.044,.045],[-.38,.046,.048],[-.368,.049,.049],[-.343,.047,.047],[-.28,.052,.054],[-.165,.062,.068,0,-.005],[-.10,.064,.068,0,-.007],[-.047,.061,.062],[.008,.054,.055]],pants,'fabric',15);
    // Asymmetrical toe, instep and padded collar, separate welt and tread.
    rings(l+2,[[-.045,.050,.103,.001,.034],[-.039,.055,.112,0,.036],[-.029,.056,.113,0,.036]],sole,'fabric',16);
    rings(l+2,[[-.030,.054,.111,0,.035],[-.016,.054,.109,0,.033],[.002,.051,.099,0,.024],[.022,.045,.073,0,.011],[.047,.039,.046,0,-.006],[.054,.039,.039,0,-.006]],shoe,'fabric',16);
    for(let j=0;j<3;j++){
      const y=.03-j*.008,z=.046+j*.014;
      pipe(l+2,[[-.020,y,z],[0,y+.003,z+.002],[.020,y,z]],.0018,sole,'fabric',4);
    }
  }
  // What the hands hold while the figure works. Everything here is material 'prop', which the
  // renderer draws only once the figure has settled into its working pose, and it is modelled in
  // the holding hand's own frame: the wrist is the origin, the fingers run along -Y, the palm
  // faces +Z. L is the left hand (bone 8), R the right (bone 5); the left hand carries, the right
  // works. Sizes are the real thing: a paperback is 13 by 19 cm, a rice bowl 12 cm across.
  if(carry){
    const L=8,R=5,prop=(b,x,y,z,sx,sy,sz,c)=>box(b,x,y,z,sx,sy,sz,c,'prop');
    const pell=(b,x,y,z,rx,ry,rz,c,n=10)=>ell(b,x,y,z,rx,ry,rz,c,'prop',n);
    if(carry==='book'){
      // A paperback held open: two leaves tilted up from the spine, with a block of pages on each.
      prop(L,-.055,-.085,.055,.132,.008,.19,'#5d6b74');
      prop(L,-.055,-.079,.055,.122,.006,.176,'#efe9d9');
      prop(L,-.055,-.075,.055,.004,.005,.176,'#cdc6b2');
      for(const s of [-1,1])prop(L,-.055+s*.055,-.0735,.055+s*.012,.012,.003,.15,'#d9d2bf');
    }else if(carry==='clipboard'){
      // A clipboard with a sheet and its clip, and a pen in the writing hand.
      prop(L,-.05,-.082,.052,.16,.009,.225,'#8a6b45');
      prop(L,-.05,-.076,.047,.146,.004,.2,'#f4f1e6');
      prop(L,-.05,-.072,.14,.07,.008,.022,'#9aa0a2');
      for(let k=0;k<5;k++)prop(L,-.05,-.0735,.095-k*.03,.1,.002,.004,'#b3aa98');
      prop(R,.004,-.072,.03,.009,.072,.009,'#2f4a63');
      prop(R,.004,-.112,.03,.006,.014,.006,'#c8c4b6');
    }else if(carry==='bowl'){
      // A rice bowl in the left hand and chopsticks in the right, as they are held at a table.
      pell(L,-.02,-.085,.052,.063,.042,.063,'#e7e2d4',12);
      pell(L,-.02,-.072,.052,.055,.03,.055,'#d8b98a',12);
      prop(L,-.02,-.122,.052,.03,.012,.03,'#ddd7c7');
      for(const s of [-1,1])prop(R,.006+s*.006,-.1,.04+s*.004,.006,.17,.006,'#8a6a46');
    }else if(carry==='tool'){
      // A small instrument case, open, with a loupe in the free hand.
      prop(L,-.04,-.088,.05,.13,.035,.09,'#4a5157');
      prop(L,-.04,-.07,.05,.118,.004,.078,'#9aa0a4');
      prop(R,.0,-.08,.045,.028,.01,.028,'#2e3236');
      pell(R,.0,-.075,.045,.021,.004,.021,'#a9c0c6',10);
      prop(R,.0,-.096,.045,.008,.042,.008,'#2e3236');
    }else if(carry==='basket'){
      // A shallow carrying basket hanging from the left hand.
      pell(L,-.02,-.19,.03,.13,.07,.1,'#b08c52',12);
      pell(L,-.02,-.17,.03,.115,.05,.086,'#8d6f3e',12);
      for(const s of [-1,1])prop(L,-.02+s*.11,-.125,.03,.008,.075,.008,'#8d6f3e');
    }else if(carry==='phone'){
      // A phone held up in one hand, its screen toward the face.
      prop(R,.004,-.078,.044,.07,.142,.009,'#33383c');
      prop(R,.004,-.078,.05,.062,.13,.003,'#8fa6ae');
    }
  }
};

// Timed syllabic gestures for the displayed line. Punctuation creates a pause
// and returning to a question menu leaves the character listening quietly.
window.harborSpeechPhrase = function harborSpeechPhrase(line,time) {
  const beats=[];
  let end=.11,lastWord=false;
  for(const ch of Array.from(line.replace(/\[[\d,\s]+\]/g,'' )).slice(0,200)){
    if(/[\s，、。！？：；,.!?:;]/u.test(ch)){
      if(!/\s/.test(ch))end+=/[。！？.!?]/u.test(ch)?.26:.13;
      lastWord=false;continue;
    }
    const latin=/[a-z0-9]/i.test(ch);
    if(latin&&lastWord){end+=.026;continue}
    const seed=ch.codePointAt(0);
    const duration=.138+(seed%9)*.007;
    beats.push([end,duration,.42+(seed%13)*.043,(seed%5)/4]);
    end+=duration*.93;lastWord=latin;
  }
  return {start:time,end:time+end,beats};
};

window.harborFacePalette = function harborFacePalette(body,actor,t,addressed,name) {
  let state=actor.facialMotion;
  if(!state){
    let hash=2166136261;
    for(const c of String(name==='調查員'?'harbor surveyor':name||actor.index))
      hash=Math.imul(hash^c.codePointAt(0),16777619)>>>0;
    const cast=harborFigureCast.get(name)||{form:'neutral',years:40};
    let noise=hash;
    const random=()=>{noise=(Math.imul(noise,1664525)+1013904223)>>>0;return noise/4294967296};
    state=actor.facialMotion={hash,random,cast,palette:new Float32Array(28*16),
      eyeY:.1735+((hash>>>22)%3)*.0008,blinkStart:-20,nextBlink:t+.38+random()*3.8,
      glanceTime:t,nextExpression:t+.4+random()*1.8,glanceX:0,glanceY:0,
      aimX:0,aimY:0,emotion:0,intensity:0,expressionStart:t,expressionLength:1,previous:t};
  }
  const dt=Math.max(0,Math.min(.20,t-state.previous));state.previous=t;
  const wave=q=>q<=0||q>=1?0:Math.sin(q*Math.PI)**2;
  const ease=q=>{q=Math.min(1,Math.max(0,q));return q*q*(3-2*q)};
  const {random,eyeY,cast}=state;
  if(t>=state.nextBlink){
    state.blinkStart=t;
    const repeated=!state.double&&random()<.12;
    state.nextBlink=t+(repeated?.31+random()*.12:2.25+random()*3.65+(addressed?.43:0));state.double=repeated;
  }
  const elapsed=t-state.blinkStart,slow=.92+Math.max(0,cast.years-35)*.008;
  const close=.080*slow,hold=.040*slow,release=.134*slow;
  const blink=elapsed<close?ease(elapsed/close):elapsed<close+hold?1:1-ease((elapsed-close-hold)/release);
  if(t>=state.glanceTime){
    const busy=['read','write','inspect','microscope','annotate'].includes(actor.action)&&!addressed;
    state.aimX=(random()-.5)*(addressed?.0015:.0036);
    state.aimY=(busy?-.0012:0)+(random()-.5)*.0010;
    state.glanceTime=t+.64+random()*(addressed?1.5:2.1);
  }
  const gazeStep=1-Math.exp(-dt*26);
  state.glanceX+=(state.aimX-state.glanceX)*gazeStep;
  state.glanceY+=(state.aimY-state.glanceY)*gazeStep;
  if(t>=state.nextExpression){
    {const r=random();state.emotion=r<.12?0:r<.37?1:r<.82?2:3}state.intensity=.35+random()*.62;
    state.expressionStart=t;state.expressionLength=1.15+random()*2.15;
    state.nextExpression=t+state.expressionLength+1.8+random()*4.9;
  }
  const amount=wave((t-state.expressionStart)/state.expressionLength)*state.intensity;
  const focus=state.emotion===0?amount:0,raise=state.emotion===1?amount:0;
  const smile=state.emotion===2?amount:0,ponder=state.emotion===3?amount:0;
  let open=0,round=0,accent=0;
  const phrase=actor.utterance;
  if(addressed&&phrase&&t>=phrase.start&&t<phrase.end){
    const pos=t-phrase.start;
    for(const [start,duration,weight,shape] of phrase.beats){
      if(start>pos)break;
      const k=wave((pos-start)/duration);
      if(k>0){open+=weight*k;round+=shape*k;accent=Math.max(accent,k*weight)}
    }
  }
  const out=state.palette;
  out.set(body,0);
  // Compose an affine face joint directly with its animated parent head.
  // Both GPU and software renderers already consume the same bone palette.
  const joint=(id,sx,sy,tx,ty,tz,shear=0)=>{
    const base=32,o=id*16;
    for(let r=0;r<4;r++){
      const x=body[base+r],y=body[base+4+r],z=body[base+8+r];
      out[o+r]=x*sx+y*shear;
      out[o+4+r]=y*sy;
      out[o+8+r]=z;
      out[o+12+r]=x*tx+y*ty+z*tz+body[base+12+r];
    }
  };
  const squint=.05*focus+.12*smile+.02*ponder;
  const closure=blink+(1-blink)*squint,meet=eyeY-.0019;
  // Per-vertex upper and lower skin edges fold down/up over the cornea.
  // A very slight overlap at full closure seals the rim, including the glint.
  const upperY=1-.86*closure,lowerY=1-1.17*closure;
  joint(15,1,upperY,0,meet*(1-upperY)-.00019*closure,.0042*closure);
  joint(16,1,lowerY,0,meet*(1-lowerY)+.00055*closure,.0032*closure);
  joint(22,1,upperY,0,meet*(1-upperY)+.00058*closure,.0050*closure);
  const asym=(state.hash&1)?1:-1;
  for(const s of [-1,1]){
    const angle=s*(-.008*focus+.016*raise+.007*ponder*asym);
    const lift=.0029*raise-.0009*focus+.0009*accent+.0009*ponder*(1+.5*s*asym);
    joint(s<0?17:18,1,1,0,lift-angle*s*.040,.00032*(raise+focus),angle);
  }
  joint(21,1,1,state.glanceX,state.glanceY,0);
  const width=1+.053*smile+.027*accent-.14*round;
  const jaw=-open*(.0052+((state.hash>>>5)%6)*.0005);
  const upper=.0025*open,forward=.0014*round;
  joint(19,width,1,0,jaw,forward+.0006*open);
  joint(20,width,1,0,upper,forward);
  joint(23,1,1,0,jaw*.37,.0003*open);
  const mouthWidth=.0225+((state.hash>>>17)%11)*.00058;
  for(const s of [-1,1]){
    const cornerLift=.0033*smile+(.0008+.0004*s*asym)*ponder;
    // A continuous ramp carries each lip from its mobile center to the corner.
    // Shear is measured in head-local meters, independently for each side.
    for(const [id,center] of [[s<0?24:25,jaw],[s<0?26:27,upper]]){
      const slope=s*(cornerLift-center)/(.84*mouthWidth);
      joint(id,width,1,0,center-slope*s*.16*mouthWidth,forward*.85,slope);
    }
  }
  return out;
};
