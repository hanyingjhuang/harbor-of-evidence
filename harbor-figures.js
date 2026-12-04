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
  ['woman',31,'tied','調查員']
]) for (const name of names.split(' ')) harborFigureCast.set(name, {form,years,cut});
// Villagers register their own form, age, haircut, wardrobe role and colors here.
window.harborFigureCast = harborFigureCast;
window.buildHarborFigure = function buildHarborFigure(w,index,player,name,caseId='') {
  let key=2166136261;
  for(const char of String(player?'harbor surveyor':name||index))key=Math.imul(key^char.codePointAt(0),16777619)>>>0;
  const variant=(shift,count)=>(key>>>shift)%count, tau=Math.PI*2;
  const pick=(choices,shift=0)=>choices[variant(shift,choices.length)];
  const skin=pick(['#d3a185','#d8ac92','#c38f73','#c9987e','#dfb498'],9);
  const cast=harborFigureCast.get(player?'調查員':name)||{form:'neutral',years:40,cut:'parted'};
  const frame=cast.form==='woman'?-1:cast.form==='man'?1:0;
  const years=cast.years+(variant(18,7)-3);
  const age=Math.max(0,Math.min(1,(years-31)/30));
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
  const mesh=(b,v,i,c,mat='fabric',extra={})=>w.mesh(v,i,c,{...make(b,mat),...extra});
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
  const wide=.958+variant(1,8)*.010+frame*.025;
  const jaw=.965+variant(9,9)*.011+frame*.092+age*.027;
  const head=[
    [.051,.018,.036,.011],[.061,.044,.057,.011],[.077,.061*jaw,.073,.006],
    [.098,.073*jaw,.081,.002],[.124,.081,.086,.001],[.150,.088,.092,0],
    [.174,.091,.098,-.003],[.201,.093,.10,-.004],[.226,.091,.101,-.007],
    [.25,.079,.088,-.009],[.270,.059,.066,-.009],[.282,.034,.041,-.009],[.288,.002,.003,-.009]];
  function section(y){
    let j=1;while(j<head.length-1&&y>head[j][0])j++;
    const a=head[j-1],b=head[j],f=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));
    return [1,2,3].map(k=>{
      const left=head[Math.max(0,j-2)],right=head[Math.min(head.length-1,j+1)],dy=b[0]-a[0];
      const da=dy*(b[k]-left[k])/(b[0]-left[0]),db=dy*(right[k]-a[k])/(right[0]-a[0]);
      return ((2*f*f*f-3*f*f+1)*a[k]+(f*f*f-2*f*f+f)*da+(-2*f*f*f+3*f*f)*b[k]+(f*f*f-f*f)*db)*(k===1?wide:1);
    });
  }
  const bump=(x,y,cx,cy,wx,wy)=>Math.exp(-1*((x-cx)/wx)**2-((y-cy)/wy)**2);
  const noseBreadth=.88+variant(12,14)*.020+frame*.033;
  const cheekWidth=.050+variant(6,11)*.0010;
  const chinReach=.006+variant(11,8)*.00075+frame*.0014;
  const mouthWidth=.0225+variant(17,11)*.00058;
  function faceZ(x,y){
    const [rx,rz,cz]=section(y),s=Math.min(.999,Math.abs(x)/rx),z=Math.sqrt(1-s*s);
    const cheek=Math.abs(x),eyeY=.1735+variant(22,3)*.0008;
    // Raised malar plane, orbital hollow, nose bridge and alae, muzzle and chin.
    const d=(.011-frame*.0015)*bump(cheek,y,cheekWidth,.148,.026,.023)-.011*bump(cheek,y,.040,eyeY,.024,.012)
      +(.007+frame*.0025)*bump(cheek,y,.042,.189,.031,.012)
      +(.014+frame*.0023)*bump(x,y,0,.161,.012,.036)
      +(.025+variant(18,6)*.0012)*bump(x,y,0,.139,.0142*noseBreadth,.012)
      +.014*bump(cheek,y,.014*noseBreadth,.135,.008*noseBreadth,.008)
      +.010*bump(x,y,0,.109,.034,.016)+chinReach*bump(x,y,0,.079,.028,.012)
      -.0039*bump(x,y,0,.092,.021,.0039)
      -.003*bump(x,y,0,.122,.0044,.006)
      +.0028*bump(cheek,y,.0046,.121,.0028,.007)
      -.0036*bump(cheek,y,.029+(.126-y)*.53,.123,.0036,.013)
      +.0026*bump(cheek,y,.036,.162,.021,.0045)
      -.0022*age*bump(cheek,y,.042,.158,.022,.003);
    return cz+rz*z+d*Math.min(1,z*2.4);
  }
  const throat=1+frame*.092;
  rings(2,[[-.012,.050*throat,.051,0,-.008],[.012,.046*throat,.049,0,-.008],
    [.040,.042*throat,.046,0,-.009],[.065,.045*throat,.051,0,-.011],[.080,.050,.052,0,-.010]],
    skin,'skin',24,(p,a,i)=>[p[0],p[1],p[2]+(i===2&&frame>0?.0024*Math.max(0,Math.cos(a))**12:0)]);
  const fv=[],fi=[],fc=[],Ny=42,Na=64;
  for(let r=0;r<=Ny;r++){
    const y=.051+(.288-.051)*r/Ny,[rx,rz,cz]=section(y);
    for(let j=0;j<Na;j++){
      const a=j*tau/Na,x=rx*Math.sin(a),co=Math.cos(a),z=co>=0?faceZ(x,y):cz+rz*co;
      fv.push(x,y,z);
      const flush=Math.max(0,co)*bump(Math.abs(x),y,.057,.147,.032,.021);
      const f=Math.max(0,co),ax=Math.abs(x);
      const orbital=f*bump(ax,y,.041,.165,.021,.008);
      const beard=frame>0?f*(.15+.45*age)*Math.max(bump(x,y,0,.088,.069,.018),
        .7*bump(ax,y,.059,.114,.017,.026),.72*bump(x,y,0,.117,.028,.006)):0;
      const warm=f*bump(x,y,0,.138,.017,.012);
      const grain=(Math.sin(x*1640+y*927)*Math.cos(y*1189-x*467))*.004;
      const color=shade(skin,1+grain);
      fc.push(color[0]+.013*flush-.031*orbital-.049*beard+.010*warm,
        color[1]-.026*flush-.025*orbital-.019*beard-.012*warm,
        color[2]-.019*flush-.010*orbital-.007*beard-.012*warm);
      if(r){const A=(r-1)*Na+j,B=(r-1)*Na+(j+1)%Na;fi.push(A,B,A+Na,B,B+Na,A+Na)}
    }
  }
  const skinBones=[];
  for(let i=0;i<fv.length;i+=3){
    const [x,y,z]=fv.slice(i,i+3);
    skinBones.push(y<.088&&z>.043&&Math.abs(x)<.049?23:2);
  }
  mesh(2,fv,fi,skin,'skin',{colors:fc,bones:skinBones});
  const pigment=pick(['#9e7161','#ad796c','#a47565'],17),lip=pick(['#a86e66','#ad786c','#b47e74'],3);
  const eyeY=.1735+variant(22,3)*.0008, eyeSep=.039+variant(19,5)*.0006;
  function lifted(x,y,d=.001){return [x,y,faceZ(x,y)+d]}
  const aperture=t=>{
    const s=Math.max(0,Math.sin(Math.PI*t)),tilt=(t-.5)*.0017;
    return [eyeY+tilt+.00415*s*(1.13-.33*t),eyeY+tilt-.00328*s*(.87+.20*t)];
  };
  const lidCurve=pick([.0014,.0021,.0027,.0033],4);
  const mixHex=(a,b,t)=>'#'+shade(a,1).map((x,i)=>Math.round(255*(x*(1-t)+shade(b,1)[i]*t)).toString(16).padStart(2,'0')).join('');
  const crease=mixHex(skin,'#835a4e',.38);
  for(const sign of [-1,1]){
    // Tapered curved sclera, with skin continuing onto both eyelids.
    const up=[],down=[],upper=[],lower=[],brow1=[],brow2=[],lidFold=[];
    for(let j=0;j<=12;j++){
      const t=j/12,s=Math.sin(Math.PI*t),x=sign*(eyeSep+(t-.5)*.036);
      const yy=eyeY+(t-.5)*.0017,[top,bottom]=aperture(t);
      up.push(lifted(x,top,.0017));down.push(lifted(x,bottom,.0017));
      upper.push(lifted(x,top+.0058*s,.0032));lower.push(lifted(x,bottom-.0047*s,.0030));
      lidFold.push(lifted(x,top+(.002+.0024*s+lidCurve)*s,.0009));
      const by=yy+.012+.0031*s-.0016*t-frame*.0014;
      brow1.push(lifted(x,by,.0023));brow2.push(lifted(x,by+.0006+(.0039+frame*.0007)*Math.sin(Math.PI*t)**.75,.0025));
    }
    ribbon(2,down,up,'#c9c1b4','skin');
    const ex=sign*eyeSep;
    const disk=(radius,color,layer)=>{
      const pts=[...lifted(ex,eyeY,layer)],idx=[];
      for(let j=0;j<22;j++){
        const a=j*tau/22,dx=radius*Math.cos(a),x=ex+dx,t=.5+dx/(sign*.036);
        const [top,bottom]=aperture(t),yy=Math.max(bottom,Math.min(top,eyeY+radius*Math.sin(a)));
        pts.push(...lifted(x,yy,layer));idx.push(0,j+1,(j+1)%22+1);
      }
      mesh(21,pts,idx,color,'skin',{normals:Array.from({length:pts.length},(_,i)=>i%3===2?1:0)});
    };
    disk(.0064,'#463c35',.0032);disk(.0053,'#675041',.00345);disk(.00335,'#302925',.0038);
    const shine=lifted(ex-.002,eyeY+.0022,.0042);
    ell(21,...shine,.0010,.0008,.0004,'#d5d7c6','skin',6);
    // Only the free edge slides across the eye. The crease edge stays on the skull.
    ribbon(2,up,upper,skin,'skin',false,up.flatMap(()=>[15,2]));
    ribbon(2,lower,down,skin,'skin',false,down.flatMap(()=>[2,16]));
    const lashTop=up.map((p,i)=>[p[0],p[1]+.0004*Math.sin(i*Math.PI/12),p[2]+.0006]);
    const lashLow=up.map(p=>[p[0],p[1],p[2]+.0006]);
    ribbon(2,lashLow,lashTop,mixHex(crease,hair,.53),'skin',false,up.flatMap(()=>[15,22]));
    const brow=sign<0?17:18;
    ribbon(brow,brow1,brow2,mixHex(hair,skin,.15));
    pipe(2,lidFold.map((p,i)=>[...p,.08+.85*Math.sin(Math.PI*i/12)]),.00067,crease,'skin',4);

    const tear=lifted(sign*(eyeSep-.0171),eyeY-.0017,.0024);
    ell(2,...tear,.0014,.0008,.0009,'#b38378','skin',6);
    for(let n=0;n<10;n++){
      const j=1+n,t=j/12,a=brow1[j],z=brow2[j];
      pipe(brow,[[a[0]-.0005*sign,a[1]+.0004,a[2]+.0004,.22],
        [z[0]+(.001+.001*t)*sign,z[1]-.0002,z[2]+.0003,.63]],.00053,hair,'fabric',4);
    }
    const nasalFloor=[],nasalWing=[];
    for(let j=0;j<=9;j++){
      const q=j/9,x=sign*(.0068+.0104*q)*noseBreadth;
      const y=.132+.0014*Math.sin(q*Math.PI)+.0005*q;
      nasalFloor.push(lifted(x,y,.00075));
      nasalWing.push(lifted(x,y+.00135*Math.sin(q*Math.PI),.0009));
    }
    ribbon(2,nasalFloor,nasalWing,mixHex(skin,'#523a30',.62),'skin');
    // Ear with an inset concha, raised helical rim, lobe and tragus.
    ell(2,sign*.088*wide,.153,-.002,.014,.027,.016,skin,'skin',11);
    ell(2,sign*.099*wide,.154,.0007,.004,.014,.009,pigment,'skin',9);
    const helix=[];
    for(let i=0;i<=12;i++){const a=-1.19+i*4.58/12;helix.push([sign*(.100*wide+.0016*Math.cos(a)),.154+.020*Math.cos(a),-.001+.011*Math.sin(a)])}
    pipe(2,helix,.0025,skin,'skin',5);
    ell(2,sign*.098*wide,.151,.009,.003,.005,.004,skin,'skin',7);
  }
  const lipTop=[],mouth=[],lipBottom=[];
  for(let i=0;i<=14;i++){const q=i/7-1,x=mouthWidth*q,arc=1-q*q,mid=.1084+.0015*q*q;
    lipTop.push(lifted(x,mid+arc*(.0037+.0024*Math.exp(-1*((Math.abs(q)-.3)/.19)**2)),.0013));
    mouth.push(lifted(x,mid,.0024));lipBottom.push(lifted(x,mid-.0052*arc,.0017))}
  const lipJoint=(i,upper)=>{
    const q=(i-7)/7,a=Math.abs(q);
    if(a>.16)return q<0?(upper?26:24):(upper?27:25);
    return upper?20:19;
  };
  const insideTop=mouth.map(p=>[p[0],p[1]+.00015,p[2]+.0007]);
  const insideLow=mouth.map(p=>[p[0],p[1]-.00015,p[2]+.0007]);
  ribbon(2,insideTop,insideLow,'#744a48','skin',false,mouth.flatMap((p,i)=>[lipJoint(i,true),lipJoint(i,false)]));

  // The dental arch follows the upper lip. At rest it sits behind the lower lip.
  const teethUpper=[],teethLower=[],teethJoints=[];
  for(let i=3;i<=11;i++){
    const p=mouth[i],arc=Math.sin(Math.PI*(i-3)/8),joint=lipJoint(i,true);
    teethUpper.push([p[0],p[1]+.00035,p[2]+.00098]);
    teethLower.push([p[0],p[1]-.0018*arc,p[2]+.00095]);
    teethJoints.push(joint,joint);
  }
  ribbon(2,teethUpper,teethLower,'#bcb1a0','skin',false,teethJoints);
  // Small convex colored lip surfaces retain the contour through an oblique view.
  const volumeLip=(top,bottom,color,fullness,upper)=>{
    const v=[],idx=[],colors=[],bones=[];
    for(let j=0;j<=4;j++)for(let i=0;i<top.length;i++){
      const t=j/4,q=i/(top.length-1),a=top[i],b=bottom[i];
      const lift=fullness*Math.sin(Math.PI*t)*Math.sin(Math.PI*q);
      v.push(a[0],a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+lift+.0013);bones.push(lipJoint(i,upper));
      colors.push(...shade(color,.98+.07*Math.sin(Math.PI*t)));
      if(i&&j){const k=j*top.length+i,h=k-top.length;idx.push(h-1,k-1,h,h,k-1,k)}
    }mesh(2,v,idx,color,'skin',{colors,bones});
  };
  volumeLip(lipTop,mouth,lip,.0019,true);volumeLip(mouth,lipBottom,mixHex(lip,skin,.15),.0029,false);
  // A continuous scalp surface with changing length at temple and nape.
  const cap=(a,t,offset=0)=>{
    const ca=Math.cos(a),sa=Math.sin(a),front=Math.max(0,ca),back=Math.max(0,-ca);
    const temple=Math.exp(-1*((Math.abs(Math.atan2(sa,ca))-1.13)/.18)**2);
    // Each cut changes the entire hairline, not just the material above it.
    let base,crown,sweep=0,radial=0,asym=0;
    if(hairStyle==='crop'){
      base=.161+.074*front-.043*back+.017*temple;
      crown=.0039;radial=-.001;asym=.004*Math.sin(7*a+.6)*front;
    }else if(hairStyle==='parted'){
      const lock=Math.exp(-1*((sa+.49)/.43)**2)*front;
      base=.145+.088*front-.034*back+.011*temple-.018*lock;
      crown=.010;asym=.003*Math.sin(3*a)*front;
      sweep=.018*Math.max(0,front)*Math.max(0,.55-sa)*Math.sin(t*Math.PI);
    }else if(hairStyle==='swept'){
      const fringe=Math.exp(-1*((sa-.51)/.43)**2)*front;
      base=.137+.092*front-.041*back-.031*fringe-.010*temple;
      crown=.013;radial=.0005;asym=.005*Math.sin(a*3)*front;
      sweep=.015*front*Math.max(0,sa+.22)*Math.sin(t*Math.PI);
    }else if(hairStyle==='bob'){
      const dip=Math.exp(-1*((sa+.55)/.40)**2)*front;
      base=.148+.083*front-.042*back-.027*dip-.011*temple;
      crown=.009;radial=.003;asym=.004*Math.sin(3*a)*front;
    }else{
      // Slicked-up sides and exposed temples around a swept-back hairline.
      base=.171+.063*front-.068*back+.012*temple;
      crown=.0028;radial=-.001;asym=.004*Math.cos(5*a)*front;
    }
    base+=asym;
    const crest=(hairStyle==='parted'?.009:hairStyle==='swept'?.006:0)*front*Math.sin(Math.PI*t);
    const yy=base+(.291-base)*t;
    const [rx,rz,cz]=section(Math.min(.288,yy-.004));
    const lift=(.004+radial+crown*Math.sin(t*Math.PI)+sweep)*(1-.87*t)+offset;
    const texture=hairStyle==='crop'?.0014*Math.sin(14*a+3*t)*Math.sin(t*Math.PI):0;
    return [sa*(rx+lift+texture),yy+crest,cz+ca*(rz+lift+texture)+.0025*front*Math.sin(t*Math.PI)];
  };
  const hv=[],hi=[],hc=[],N=48,L=15;
  for(let j=0;j<=L;j++)for(let k=0;k<N;k++){
    const a=k/N*tau,t=j/L,p=cap(a,t);hv.push(...p);
    const striation=.94+.055*Math.sin(a*18+t*6)+.033*Math.sin(a*29-t*8);
    hc.push(...shade(hair,striation));if(j){const h=(j-1)*N+k,g=(j-1)*N+(k+1)%N;hi.push(h,g,h+N,g,g+N,h+N)}
  }
  mesh(2,hv,hi,hair,'fabric',{colors:hc});
  for(let k=0;k<34;k++){
    const a=k*tau/34,side=Math.sin(a),start=.92-(k%5)*.035,end=(k%3)*.019;
    const l=[],r=[];
    for(let j=0;j<=10;j++){
      const q=j/10,t=start+(end-start)*q;
      const wave=(hairStyle==='tied'?.05:hairStyle==='parted'?.61:hairStyle==='crop'?.14:.44)*Math.sin(Math.PI*t)*(side>.25?1:-.73)+.035*Math.sin(t*4+k)*Math.sin(q*Math.PI);
      const angle=a+wave,width=.003+.016*Math.sin(q*Math.PI);
      l.push(cap(angle-width,t,.0012));r.push(cap(angle+width,t,.0016));
    }
    ribbon(2,l,r,k%6===0?mixHex(hair,midHair,.51):hair,'fabric',true);
  }
  // Swept forelocks and a softer rear curtain break the smooth cap silhouette.
  // Each curved lock has a convex ridge and tapered ends, with sparse directional glints.
  const longer=hairStyle==='bob'||hairStyle==='tied';
  if(hairStyle==='bob'){
    // Continuous layers hang behind the cheeks and around the nape. The lower
    // portion follows gravity instead of inheriting the narrowing cranial hull.
    const points=[],idx=[],normal=[],color=[],A=52,T=16,start=.91,end=tau-start;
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
    }mesh(2,points,idx,hair,'fabric',{colors:color,normals:normal});
  }
  const locks=hairStyle==='crop'?44:37;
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
    mesh(2,v,idx,hair,'fabric',{colors,normals});
  }
  if(hairStyle==='tied'){
    ell(2,.038,.164,-.102,.039,.039,.042,hair,'fabric',16);
    pipe(2,[[.030,.165,-.124],[.037,.155,-.135],[.053,.13,-.140]],.019,'#57594d','fabric',12);
    rings(2,[[-.007,.008,.009,.092,-.111],[.009,.014,.012,.096,-.120],[.042,.021,.017,.093,-.137],
      [.076,.025,.022,.084,-.147],[.101,.024,.021,.072,-.149],[.125,.022,.022,.060,-.146],[.145,.012,.015,.046,-.139]],hair,'fabric',16);
    for(let i=0;i<8;i++){
      const a=i*tau/8,dx=.013*Math.sin(a),dz=.014*Math.cos(a);
      pipe(2,[[.051+dx*.65,.144,-.142+dz*.6,.25],[.072+dx,.103,-.149+dz,.83],
        [.089+dx,.065,-.145+dz,.65],[.097+dx*.6,.019,-.123+dz*.55,.15]],.00135,
        i%3===0?midHair:hair,'fabric',4);
    }
  }
  if(!player&&((index===1&&variant(23,3)!==1)||variant(20,6)===0)){
    for(const s of [-1,1]){
      const path=[];
      for(let j=0;j<=24;j++){const a=tau*j/24,x=s*eyeSep+.027*Math.cos(a),y=eyeY+.0148*Math.sin(a);path.push(lifted(x,y,.008))}
      pipe(2,path,.00115,'#605950','metal',5);
      pipe(2,[[s*.069,eyeY+.003,faceZ(s*.069,eyeY)+.007],[s*.088,.175,.031],[s*.098,.163,-.005]],.0019,'#645e55','metal',5);
    }
    pipe(2,[lifted(-.011,eyeY+.003,.008),lifted(0,eyeY+.005,.006),lifted(.011,eyeY+.003,.008)],.00165,'#645e55','metal');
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
    state.emotion=Math.floor(random()*4);state.intensity=.35+random()*.62;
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
  const squint=.10*focus+.13*smile+.032*ponder;
  const closure=blink+(1-blink)*squint,meet=eyeY-.0019;
  // Per-vertex upper and lower skin edges fold down/up over the cornea.
  // A very slight overlap at full closure seals the rim, including the glint.
  const upperY=1-.86*closure,lowerY=1-1.17*closure;
  joint(15,1,upperY,0,meet*(1-upperY)-.00019*closure,.0090*closure);
  joint(16,1,lowerY,0,meet*(1-lowerY)+.00055*closure,.0084*closure);
  joint(22,1,upperY,0,meet*(1-upperY)+.00058*closure,.0102*closure);
  const asym=(state.hash&1)?1:-1;
  for(const s of [-1,1]){
    const angle=s*(-.014*focus+.016*raise+.018*ponder*asym);
    const lift=.0029*raise-.0018*focus+.0009*accent+.0013*ponder*(1+s*asym);
    joint(s<0?17:18,1,1,0,lift-angle*s*.040,.00032*(raise+focus),angle);
  }
  joint(21,1,1,state.glanceX,state.glanceY,0);
  const width=1+.053*smile+.027*accent-.14*round;
  const jaw=-open*(.0067+((state.hash>>>5)%6)*.0007);
  const upper=.0025*open,forward=.0014*round;
  joint(19,width,1,0,jaw,forward+.0006*open);
  joint(20,width,1,0,upper,forward);
  joint(23,1,1,0,jaw*.37,.0003*open);
  const mouthWidth=.0225+((state.hash>>>17)%11)*.00058;
  for(const s of [-1,1]){
    const cornerLift=.0033*smile+.0011*s*asym*ponder-.0012*focus;
    // A continuous ramp carries each lip from its mobile center to the corner.
    // Shear is measured in head-local meters, independently for each side.
    for(const [id,center] of [[s<0?24:25,jaw],[s<0?26:27,upper]]){
      const slope=s*(cornerLift-center)/(.84*mouthWidth);
      joint(id,width,1,0,center-slope*s*.16*mouthWidth,forward*.85,slope);
    }
  }
  return out;
};
