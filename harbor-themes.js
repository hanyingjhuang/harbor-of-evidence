// Architectural exhibits use qualitative teaching models. Quantitative findings and
// patient-level observations belong to the cited records in the investigation.
(() => {
  const settings={
    '11287972':['cyto','細胞遺傳館','#965758','#e4cbb4','#55484b','#988a77','#d7bbb1'],
    '30209399':['helix','變異功能工坊','#655a91','#dfb6a6','#454864','#9290a1','#c8c4dc'],
    '5279523':['eye','視覺遺傳診間','#ac813f','#d7c69a','#405c50','#95876a','#d9ccab'],
    '28445469':['lungs','胸腔追蹤影像室','#48858d','#b6d5d2','#475e69','#80969a','#b8d2d7'],
    '22397650':['renal','分區病理館','#ae6956','#e3c5a1','#694e45','#a58772','#dcc4ad'],
    '22722843':['plasma','液態檢體航站','#4677a3','#c0d7da','#344c6d','#849ba5','#bed3da'],
    '28596308':['repair','免疫病理閱片室','#987b97','#d6ceb6','#536c59','#8d9888','#d6c8d5'],
    '24265155':['skin','皮膚光學工坊','#9c684f','#d6ad88','#446c6a','#9a917c','#dcc1ac'],
    '27811275':['spectrum','暴露圖譜館','#a1775b','#d4bca1','#485157','#889395','#ccc4b8'],
    '29180633':['eco','演化生態觀察站','#718a59','#dbc186','#4f6452','#8c9077','#ced4ad'],
    '19073976':['clock','長期追蹤檔案館','#ae8a4e','#e5d8b9','#765456','#938571','#d9c9b3'],
    '21399628':['nuclei','單核分選館','#76659c','#b7cfd4','#54546b','#9393ab','#cbc5d9'],
    '40738104':['yeast','酵母遺傳溫室','#887189','#d8c192','#655267','#a6937b','#d7c9b0']
  };
  const fields=['key','name','accent','light','dark','metal','ambient'];
  window.getHarborTheme=id=>Object.fromEntries(fields.map((f,i)=>[f,(settings[String(id)]||settings['11287972'])[i]]));
  const TAU=Math.PI*2,ivory='#e6dfc9',ink='#405554',steel='#91a09a';
  // Local exhibition coordinates make a single model usable as a life-size
  // sculpture and a smaller consultation model without changing its geometry.
  function studio(api,origin,scale=1){
    const at=(x,y,z)=>[origin[0]+scale*x,origin[1]+scale*y,origin[2]+scale*z];
    function b(x,y,z,w,h,d,c,material='metal',angle=0,solid=false){
      api.box(...at(x,y,z),w*scale,h*scale,d*scale,c,{material,ry:angle,collision:solid});
    }
    function e(x,y,z,rx,ry,rz,c,material='stone'){
      api.ellipsoid(...at(x,y,z),rx*scale,ry*scale,rz*scale,c,{material,segments:18,rings:10});
    }
    function cyl(x,y,z,rb,rt,h,c,material='metal',solid=false){
      api.cone(...at(x,y,z),rb*scale,rt*scale,h*scale,c,{material,segments:24,collision:solid});
    }
    function shape(vertices,indices,c,material='metal',normals){
      const v=vertices.flatMap(p=>at(...p));
      api.mesh(v,indices,c,{material,...(normals?{normals:normals.flat()}: {})});
    }
    function rod(a,b,r,c,material='metal',r2=r){
      const d=b.map((p,i)=>p-a[i]),len=Math.hypot(...d);if(len<1e-6)return;
      const n=d.map(v=>v/len),v=Math.abs(n[1])<.90?[n[2],0,-n[0]]:[0,n[2],-n[1]];
      const u=v.map(z=>z/Math.hypot(...v)),t=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
      const verts=[],norm=[],ids=[],sides=r>.055?10:7;
      for(const [p,rr] of [[a,r],[b,r2]])for(let i=0;i<sides;i++){
        const a=TAU*i/sides,normV=u.map((x,k)=>x*Math.cos(a)+t[k]*Math.sin(a));
        norm.push(normV);verts.push(p.map((x,k)=>x+rr*normV[k]));
      }
      for(let i=0;i<sides;i++){const j=(i+1)%sides;ids.push(i,j,i+sides,j,j+sides,i+sides);}
      shape(verts,ids,c,material,norm);
    }
    function line(p,r,c,m='metal'){for(let i=1;i<p.length;i++)rod(p[i-1],p[i],r,c,m);}
    function ring(x,y,z,rx,ry,c,r=.025,orientation='front',a0=0,a1=TAU){
      const count=Math.max(4,Math.ceil((a1-a0)*4.5)),pts=[];
      for(let i=0;i<=count;i++){const a=a0+(a1-a0)*i/count;
        pts.push(orientation==='floor'?[x+rx*Math.cos(a),y,z+ry*Math.sin(a)]:[x+rx*Math.cos(a),y+ry*Math.sin(a),z]);}
      line(pts,r,c);
    }
    function surf(f,c,m='stone',cols=28,rows=16){
      const p=[],norm=[],tri=[];
      function normal(a,b){
        const h=.001,u=f(a+h,b),v=f(a-h,b),w=f(a,b+h),q=f(a,b-h);
        const x=u.map((v0,i)=>v0-v[i]),y=w.map((v0,i)=>v0-q[i]),z=[y[1]*x[2]-y[2]*x[1],y[2]*x[0]-y[0]*x[2],y[0]*x[1]-y[1]*x[0]],l=Math.hypot(...z)||1;
        return z.map(v=>v/l);
      }
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const a=i*TAU/cols,b=(j/rows-.5)*Math.PI*.998;p.push(f(a,b));norm.push(normal(a,b));
        if(i<cols&&j<rows){const k=j*(cols+1)+i,l=k+cols+1;tri.push(k,l,k+1,k+1,l,l+1);}
      }
      shape(p,tri,c,m,norm);
    }
    return {b,e,cyl,rod,line,ring,shape,surf};
  }
  function plinth(s,t){
    s.cyl(0,.08,0,.86,.82,.16,t.dark,'stone',true);
    s.cyl(0,.175,0,.80,.76,.05,t.metal);
    s.cyl(0,.215,0,.73,.72,.043,t.light,'stone');
  }
  const models={
    cyto(s,t){
      // Sister chromatids taper at a primary constriction; band patterns repeat
      // on sisters. Two teaching chromosomes are intentionally distinguishable.
      for(const side of [-1,1]){
        const x=side*.40,base=side<0?.28:.42,scale=side<0?1:.83;
        for(const dx of [-1,1]){
          const ys=[0,.26,.54,.78,1.01,1.22,1.49,1.77];
          const f=j=>[x+dx*[.23,.18,.095,.038,.054,.115,.18,.21][j],base+ys[j]*scale,side*.095+dx*.034];
          for(let j=1;j<ys.length;j++){
            const c=side<0?(j===2||j===6?t.dark:t.accent):(j===3||j===5?t.metal:t.light);
            s.rod(f(j-1),f(j),j===4?.055:.078,c,'stone',j===3?.054:.074);
          }
          s.e(...f(7),.075,.08,.071,side<0?t.accent:t.light);
        }
      }
    },
    helix(s,t){
      const point=(i,p)=>[.54*Math.cos(i*.159+p),.27+i*.046,.36*Math.sin(i*.159+p)];
      for(let j=0;j<2;j++)s.line(Array.from({length:43},(_,i)=>point(i,j*Math.PI)),.054,j?t.accent:t.dark);
      const colors=[t.light,'#af99aa','#acb6a1','#c48d77'];
      for(let i=1;i<42;i+=3){
        const a=point(i,0),b=point(i,Math.PI),mid=a.map((x,j)=>(x+b[j])/2);
        s.rod(a,mid,.030,colors[i%4]);s.rod(mid,b,.030,colors[(i+2)%4]);
      }
    },
    eye(s,t){
      const y=1.12; s.rod([0,.26,0],[0,.48,0],.077,t.metal);
      s.e(0,y,0,.72,.68,.61,'#dfddc8');
      // Anterior cornea, radial iris and pupil. A small posterior optic nerve is
      // visible when the model is inspected from behind.
      s.e(0,y,.529,.385,.362,.095,'#768d7b');
      for(let j=0;j<26;j++){
        const a=j*TAU/26;
        s.rod([.18*Math.cos(a),y+.17*Math.sin(a),.62],[.343*Math.cos(a),y+.320*Math.sin(a),.574],.010,
          j%2?t.accent:'#789381','fabric');
      }
      s.e(0,y,.616,.162,.158,.032,'#384a46');
      s.e(0,y,.641,.32,.299,.031,'#b8cdc3','glass');
      s.line([[-.10,y,-.5],[-.17,y-.05,-.71],[-.27,y-.14,-.79]],.08,'#c3ad78');
      for(let i=0;i<5;i++){
        const a=2.54+i*.32;
        s.line([[.53*Math.cos(a),y+.53*Math.sin(a),.34],[.60*Math.cos(a+.05),y+.57*Math.sin(a+.05),.31],[.68*Math.cos(a+.13),y+.62*Math.sin(a+.13),.18]],.009,'#b89386');
      }
    },
    lungs(s,t){
      for(const sign of [-1,1]){
        s.surf((a,b)=>{
          const co=Math.cos(b),si=Math.sin(b),spread=.42*(.93-.32*si)*co;
          return [sign*(.37+.08*(1-si))+Math.cos(a)*spread,1.03+si*.71,.34*Math.sin(a)*co];
        },sign<0?'#bd9488':'#cbab9a');
        const bron=[sign*.18,1.27,.28],far=[sign*.50,.91,.31];
        s.line([[0,1.47,.18],bron,far],.042,'#e2c8ab');
        for(let j=0;j<3;j++)s.line([far,[sign*(.54+j*.051),.82+j*.11,.32],[sign*(.63+j*.044),.65+j*.16,.27]],.015,'#d7bd9f');
      }
      s.rod([0,1.44,.16],[0,1.98,.16],.087,'#b89c85');
      for(let i=0;i<7;i++)s.cyl(0,1.49+i*.068,.16,.096,.096,.026,'#dfcab0');
      s.rod([0,.26,0],[0,.58,0],.06,t.metal);
    },
    renal(s,t){
      const shape=(a,b)=>{
        const co=Math.cos(b),si=Math.sin(b),cx=Math.cos(a),cz=Math.sin(a),waist=Math.exp(-7*si*si);
        const squeeze=cx>0?1-.56*waist*cx:1;
        return [cx*co*.67*squeeze+.055*si,1.13+si*.84,.47*cz*co];
      };
      s.surf(shape,'#ae705e');
      // Sectional face represents cortex, medullary regions and an indented hilum.
      s.e(-.09,1.13,.463,.456,.66,.034,'#c98d70');
      for(let j=0;j<7;j++){
        const a=1.10+j*.65,rx=.38*Math.cos(a)-.09,yy=1.13+.53*Math.sin(a);
        const tang=[-.092*Math.sin(a),.11*Math.cos(a)];
        s.shape([[rx+tang[0],yy+tang[1],.503],[rx-tang[0],yy-tang[1],.503],[.036+rx*.25,1.13+(yy-1.13)*.28,.513]], [0,1,2], '#aa7868','stone');
      }
      s.line([[.25,1.10,.18],[.46,1.14,.19],[.68,1.24,.15]],.044,'#aa6659');
      s.line([[.23,1.02,.19],[.47,1.03,.24],[.68,1.025,.20]],.051,'#708a9c');
      s.line([[.25,1.03,.13],[.37,.85,.18],[.42,.61,.12],[.44,.42,.09]],.034,'#cdb58f');
      s.rod([-.13,.25,0],[-.13,.44,0],.07,t.metal);
    },
    plasma(s,t){
      // Short fragments at different positions within an open ribbon stream.
      for(let k=0;k<3;k++){
        const pts=Array.from({length:34},(_,i)=>{const f=i/33;
          return [-.75+1.50*f,.43+.55*k+.20*Math.sin(f*TAU+k),.28*Math.cos(f*TAU+k)];});
        s.line(pts,.018,k===1?t.accent:t.metal);
        for(let i=2;i<32;i+=7){const a=pts[i],b=pts[i+3];
          s.rod([a[0],a[1]+.060,a[2]],[b[0],b[1]+.060,b[2]],.027,t.dark);
          s.rod([a[0],a[1]+.142,a[2]],[b[0],b[1]+.142,b[2]],.027,t.light);
          for(let j=0;j<3;j++){const f=j*.43+.07,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,z=a[2]+(b[2]-a[2])*f;
            s.rod([x,y+.065,z],[x,y+.137,z],.012,t.accent);}
        }
      }
      for(const x of [-.58,.58])s.rod([x,.24,0],[x,1.82,0],.026,t.metal);
    },
    repair(s,t){
      for(const k of [-1,1])s.line(Array.from({length:18},(_,i)=>[k*(.36+.047*Math.sin(i*.54)),.31+i*.093,.15*Math.sin(i*.33)]),.046,k<0?t.dark:t.accent);
      const tones=['#899e7e','#bb9b8f','#baaf80','#8c9db2'];
      for(let i=0;i<13;i++){
        const yy=.42+i*.115,zz=.13*Math.sin(i*.42);
        for(const side of [-1,1]){
          const offset=(i===6&&side===1)?.068:0;
          s.b(side*.185,yy+offset,zz,.28,.065,.09,tones[(i+(side<0?0:2))%4],'stone');
        }
      }
      s.ring(0,1.13,.19,.53,.34,t.metal,.045);
      s.rod([.43,.91,.17],[.68,.56,.12],.073,t.metal);
    },
    skin(s,t){
      // Schematic epidermal, dermal and subcutaneous tissue volumes.
      const layers=[{y:.33,h:.23,c:'#cfb478'},{y:.56,h:.65,c:'#cd9b86'},{y:1.21,h:.17,c:'#ae8070'},{y:1.38,h:.065,c:'#d0ab8b'}];
      for(const [j,l] of layers.entries()){
        const cols=22,verts=[],idx=[];
        for(let i=0;i<=cols;i++){
          const x=-.78+1.56*i/cols,w=.045*Math.sin(i*.52)+.024*Math.sin(i*1.05);
          verts.push([x,l.y+w,.37],[x,l.y+l.h+w,.37],[x,l.y+l.h+w,-.37],[x,l.y+w,-.37]);
          if(i<cols)for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const n=i*4;idx.push(n+a,n+4+a,n+b,n+b,n+4+a,n+4+b);}
        }
        idx.push(0,1,2,0,2,3,cols*4,cols*4+2,cols*4+1,cols*4,cols*4+3,cols*4+2);
        s.shape(verts,idx,l.c,'stone');
      }
      for(let i=0;i<6;i++){
        const x=-.59+i*.232,y=1.23+.04*Math.sin(i*1.1);
        s.e(x,y,.389,.04,.025,.022,'#72584c');
        s.line([[x-.09,y+.04,.39],[x-.036,y+.012,.393],[x,y,.393],[x+.052,y+.034,.391],[x+.087,y+.023,.392]],.007,'#806354');
      }
      for(const x of [-.48,.49]){s.rod([x,1.68,-.13],[x,1.89,-.12],.021,t.dark);
        s.ring(x,1.72,-.125,.215,.215,t.metal,.027);s.e(x,1.72,-.13,.194,.194,.026,'#adc3b9','glass');}
    },
    spectrum(s,t){
      const palette=['#779bb2','#696d75','#ba655a','#a59a91','#9ca474','#b8879b'];
      s.b(0,1.06,0,1.67,1.28,.08,t.dark,'metal');
      // Equal-size tiles index all 96 trinucleotide channels. No event count
      // or patient-specific spectrum is encoded by the tiles or their height.
      for(let set=0;set<6;set++)for(let n=0;n<16;n++){
        const col=set*2+n%2,row=Math.floor(n/2);
        s.b(-.71+col*.13,.60+row*.125,.073,.106,.099,.055,palette[set],'stone');
      }
      for(const x of [-.59,.59])s.rod([x,.25,0],[x,.44,0],.044,t.metal);
    },
    eco(s,t){
      // A tabletop population model. Distinct wood finishes identify two
      // modeled populations, without assigning patient outcomes to the pieces.
      const trays=[[-.28,.53,.13,.58],[.22,.91,-.02,.53],[-.11,1.31,-.12,.46]];
      for(const [j,[x,y,z,r]] of trays.entries()){
        s.rod([x,.25,z],[x,y-.035,z],.041,t.metal);
        s.cyl(x,y,z,r,r,.063,t.dark,'wood');
        for(let i=0;i<21;i++){
          const a=i*2.39996+.6*j,rr=r*.82*Math.sqrt((i+.5)/21);
          const xx=x+rr*Math.cos(a),zz=z+rr*Math.sin(a);
          const c=i%3?(j===1?t.light:t.accent):(j===1?t.accent:t.light);
          s.e(xx,y+.071,zz,.058,.054,.058,c,'wood');
        }
      }
      s.ring(0,1.08,-.24,.72,.81,t.metal,.023);
    },
    clock(s,t){
      s.rod([0,.23,0],[0,.65,0],.065,t.metal);
      for(const [j,[x,y,r]] of [[-.23,1.18,.51],[.29,1.47,.38]].entries()){
        s.e(x,y,-.005,r,r,.055,t.dark);
        s.e(x,y,.049,r*.93,r*.93,.039,t.light);
        s.ring(x,y,.06,r,r,t.metal,.029);
        for(let i=0;i<12;i++){const a=i*TAU/12;s.rod([x+Math.sin(a)*r*.78,y+Math.cos(a)*r*.78,.09],[x+Math.sin(a)*r*.90,y+Math.cos(a)*r*.90,.09],.009,t.dark);}
        s.rod([x,y,.091],[x+r*(j?.43:-.42),y+r*.49,.091],.014,t.dark);
        s.rod([x,y,.099],[x-r*.10,y+r*.64,.099],.010,t.accent);s.e(x,y,.11,.025,.025,.016,t.metal);
      }
    },
    nuclei(s,t){
      for(const [j,[x,y,z,r]] of [[-.42,.66,.06,.34],[.39,.89,-.08,.39],[-.08,1.53,.09,.40]].entries()){
        s.rod([x,.22,z],[x,y-r+.015,z],.027,t.metal);
        s.e(x,y,z,r,r*.94,r*.88,'#bac0cc','glass');
        for(let i=0;i<6;i++){
          const a=i*2.39+j,c=[t.accent,t.metal,'#a998b0','#98bcb0'][i%4];
          s.e(x+r*.50*Math.cos(a),y+r*.42*Math.sin(a),z+.105*Math.sin(i*1.5),r*.23,r*.17,r*.15,c);
        }
        s.ring(x,y,z+.012,r,r*.94,t.dark,.018);
      }
    },
    yeast(s,t){
      for(const [j,[x,y,z,r]] of [[-.34,.67,.09,.39],[.36,1.05,-.06,.36],[-.25,1.53,-.03,.32]].entries()){
        s.rod([x,.24,z],[x,y-r*.82,z],.030,t.metal);
        s.e(x,y,z,r,r*1.10,r*.84,j===1?'#c2a583':'#d4bb8a');
        const dir=j%2?1:-1;
        s.e(x+dir*r*.70,y+r*.68,z+.013,r*.54,r*.61,r*.46,'#d7c596');
        s.ring(x+dir*r*.43,y+r*.41,z+r*.10,r*.14,r*.11,t.accent,.012);
        // Surface scars serve as landmarks on some of the larger mother cells.
        for(let i=0;i<2;i++)s.ring(x+r*(.28-i*.52),y+r*(.13-i*.26),z+r*.81,r*.095,r*.071,'#aa9977',.010);
      }
    }
  };
  function display(s,x,y,z,w,h,t){
    s.b(x,y+.018,z,w*.47,.034,.18,t.metal);
    s.b(x,y+h*.31,z,.043,h*.55,.053,t.dark);
    s.b(x,y+h*.83,z,w,h,.052,t.dark);
    s.b(x,y+h*.83,z+.029,w-.035,h-.035,.012,'#8ca5a1','glass');
  }
  function trays(s,x,y,z,w,d,count,t) {
    for(let j=0;j<count;j++){
      s.b(x,y+.044+j*.096,z,w,.073,d,j%2?t.metal:t.light);
      s.b(x,y+.054+j*.096,z+d*.51,w*.28,.018,.024,t.dark);
    }
  }
  function tubes(s,x,y,z,n,t){
    s.b(x,y+.035,z,n*.062+.045,.067,.14,t.metal);
    for(let j=0;j<n;j++)for(let k=0;k<2;k++){
      const xx=x+(j-(n-1)/2)*.062,zz=z+(k-.5)*.060;
      s.cyl(xx,y+.132,zz,.020,.020,.17,'#b4c6c0','glass');
      s.cyl(xx,y+.14,zz,.014,.014,.08,j%2?'#bcad8c':'#aa8e79','stone');
      s.cyl(xx,y+.228,zz,.022,.022,.033,k?t.accent:t.light);
    }
  }
  function plate(s,x,y,z,cols,rows,t){
    s.b(x,y+.027,z,.43,.046,.30,t.metal);
    s.b(x,y+.052,z,.405,.012,.28,ivory);
    for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){
      const xx=x+(j-(cols-1)/2)*(.335/Math.max(1,cols-1)),zz=z+(k-(rows-1)/2)*(.218/Math.max(1,rows-1));
      s.cyl(xx,y+.061,zz,.016,.018,.009,t.accent);
    }
  }
  function sampleSlides(s,x,y,z,t){
    s.b(x,y+.018,z,.46,.034,.285,t.dark);
    for(let n=0;n<5;n++){
      const xx=x+(n-2)*.082;
      s.b(xx,y+.042,z,.062,.012,.237,'#b5c7bd','glass');
      s.b(xx,y+.051,z-.075,.058,.007,.056,t.light);
      s.e(xx,y+.054,z+.036,.022,.005,.033,n%2?t.accent:'#ab9a9b');
    }
  }
  function folders(s,x,y,z,n,t) {
    for(let i=0;i<n;i++){
      const xx=x+i*.008,yy=y+.012+i*.033,zz=z+(i%2)*.015,ang=.04*(i%3-1);
      s.b(xx,yy,zz,.282,.026,.36,i%2?t.accent:t.dark,'fabric',ang);
      s.b(xx,yy+.014,zz,.263,.008,.344,ivory,'fabric',ang);
      s.b(xx+.035,yy+.02,zz-.10,.115,.007,.03,t.light,'fabric',ang);
    }
  }
  function eyeCamera(s,t){
    s.b(-.02,.046,0,.61,.082,.46,t.metal);
    s.b(-.09,.185,-.04,.23,.26,.24,ivory);
    s.e(-.09,.38,-.03,.18,.17,.17,t.light);
    s.rod([-.09,.415,.064],[-.09,.404,.22],.077,t.dark);
    for(const x of [.20,.38])s.rod([x,.084,.11],[x,.48,.11],.015,steel);
    s.line([[.19,.45,.115],[.20,.50,.114],[.38,.50,.114],[.39,.45,.115]],.016,t.metal);
    s.e(.292,.31,.11,.092,.035,.062,t.dark);
  }
  function scanGantry(s,t){
    s.b(-.13,.038,0,.60,.07,.38,t.metal);
    s.ring(-.12,.31,0,.238,.23,t.light,.061);s.ring(-.12,.31,.047,.176,.170,t.metal,.016);
    s.b(-.12,.211,.175,.148,.041,.49,t.dark);s.b(-.12,.239,.175,.142,.018,.48,t.light);
  }
  function sorter(s,t){
    s.b(-.05,.204,-.038,.60,.406,.39,t.light);
    s.b(-.144,.23,.173,.30,.27,.023,t.dark);s.b(-.144,.25,.188,.254,.18,.009,'#91abac','glass');
    for(let i=0;i<3;i++)s.cyl(.110+i*.043,.45,-.06,.015,.015,.078,t.accent);
    s.b(.48,.084,-.012,.31,.14,.27,t.metal);
    for(let i=0;i<3;i++)s.cyl(.395+i*.080,.210,-.014,.034,.030,.12,'#b3c6ba','glass');
  }
  function flatReader(s,t){
    s.b(-.06,.10,0,.64,.20,.38,t.light);
    s.b(-.06,.212,-.01,.60,.03,.33,t.metal);
    s.b(-.06,.234,-.03,.42,.018,.23,t.dark);
    s.b(-.09,.10,.196,.18,.062,.012,'#7c9490','glass');
    s.e(.134,.105,.204,.022,.022,.011,t.accent);
  }
  function lamp(s,x,y,z,t){
    s.cyl(x,y+.023,z,.103,.101,.043,t.dark);
    s.line([[x,y+.041,z],[x,y+.229,z-.012],[x+.083,y+.326,z+.043]],.018,t.metal);
    s.e(x+.093,y+.315,z+.043,.081,.044,.063,t.light);
  }
  function illuminated(s,t){
    s.b(-.046,.035,0,.64,.058,.46,t.dark);
    s.b(-.046,.07,0,.60,.011,.42,'#dedfc7','glass');
  }
  function chromCards(s,x,y,z,t){
    for(let k=0;k<3;k++){
      const xx=x+(k-1)*.112;
      s.b(xx,y+.012,z,.103,.020,.18,'#d8d7c5','fabric');
      for(const side of [-1,1])s.line([[xx-.03+side*.011,y+.024,z-.056],[xx-.011,y+.024,z],[xx+.018+side*.011,y+.024,z+.052]],.004,side>0?t.accent:t.dark);
    }
  }
  function binders(s,x,y,z,n,t){
    for(let i=0;i<n;i++){
      const xx=x+(i-(n-1)/2)*.043;
      s.b(xx,y+.134,z,.039,.26,.21,i%3===0?t.dark:i%3===1?t.light:t.accent,'fabric');
      s.b(xx,y+.154,z+.109,.024,.067,.007,ivory,'fabric');
    }
  }
  function timer(s,x,y,z,t){
    s.b(x,y+.084,z,.24,.165,.12,t.metal);s.e(x,y+.087,z+.065,.074,.074,.016,ivory);
    s.rod([x,y+.087,z+.087],[x+.038,y+.126,z+.088],.006,t.dark);
  }
  function dish(s,x,y,z,r,t){
    s.cyl(x,y+.025,z,r,r,.048,'#bacdbd','glass');
    s.cyl(x,y+.052,z,r*1.04,r*1.04,.017,'#bacdbd','glass');
    for(let i=0;i<9;i++){const a=i*2.4,rr=r*.75*Math.sqrt((i+.5)/9);
      s.cyl(x+rr*Math.cos(a),y+.045,z+rr*Math.sin(a),r*.064,r*.065,.006,t.light,'stone');}
  }
  function schedule(s,x,y,z,t){
    s.b(x,y+.014,z,.41,.023,.31,'#e1dccc','fabric');
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)s.b(x+(i-2)*.070,y+.030,z+(j-1)*.069,.058,.008,.055,(i+j)%4===0?t.metal:t.light,'fabric');
  }
  const evidenceKits={
    cyto(s,t,zone){
      if(zone==='lab'){display(s,-.19,0,-.09,.49,.29,t);sampleSlides(s,.27,0,.08,t);tubes(s,-.20,0,.19,4,t);}
      else if(zone==='archive'){chromCards(s,-.17,0,.01,t);trays(s,.24,0,-.034,.30,.29,3,t);}
      else {tubes(s,-.16,0,-.04,5,t);chromCards(s,.21,0,.07,t);}
    },
    helix(s,t,zone){
      if(zone==='lab'){flatReader(s,t);plate(s,.38,0,.08,8,6,t);}
      else if(zone==='archive'){binders(s,-.16,0,-.034,7,t);plate(s,.22,0,.07,6,4,t);}
      else {folders(s,-.16,0,-.05,3,t);plate(s,.20,0,.05,5,4,t);}
    },
    eye(s,t,zone){
      if(zone==='lab'){eyeCamera(s,t);sampleSlides(s,-.32,0,.32,t);}
      else if(zone==='archive'){
        for(let i=0;i<4;i++){const x=-.25+i*.145;s.b(x,.012,0,.132,.02,.19,ivory,'fabric');s.e(x,.027,.012,.05,.006,.055,t.accent);}
        folders(s,.35,0,-.07,2,t);
      }else{
        s.b(0,.022,0,.61,.041,.28,t.dark,'wood');
        for(let i=0;i<4;i++){const x=-.215+i*.142;s.ring(x,.141,0,.053,.053,t.metal,.009);s.e(x,.143,0,.047,.047,.007,'#b9c8bb','glass');s.rod([x,.078,0],[x,.043,.04],.006,t.accent);}
      }
    },
    lungs(s,t,zone){
      if(zone==='lab'){scanGantry(s,t);tubes(s,.37,0,.03,4,t);}
      else if(zone==='archive'){binders(s,-.16,0,-.03,7,t);tubes(s,.17,0,.08,5,t);}
      else {scanGantry(s,t);schedule(s,.32,0,.10,t);}
    },
    renal(s,t,zone){
      if(zone==='lab'){
        s.b(-.044,.022,0,.75,.043,.37,'#839d8a');for(let i=0;i<6;i++){
          const x=-.276+(i%3)*.188,z=-.079+Math.floor(i/3)*.135;
          s.b(x,.065,z,.146,.058,.104,t.light);s.b(x,.102,z,.118,.010,.076,'#af927a');
        }lamp(s,.365,0,-.10,t);
      } else if(zone==='archive'){trays(s,-.14,0,-.03,.36,.30,3,t);folders(s,.25,0,0,3,t);}
      else {for(const [i,x] of [-.22,0,.22].entries()){s.cyl(x,.089,0,.082,.082,.163,'#bdc8b6','glass');s.cyl(x,.177,0,.083,.082,.025,t.accent);s.e(x,.076,0,.050,.042,.045,'#b58d78');}}
    },
    plasma(s,t,zone){
      if(zone==='lab'){sorter(s,t);plate(s,.12,0,.31,6,4,t);}
      else if(zone==='archive'){tubes(s,-.20,0,-.03,5,t);folders(s,.23,0,.04,3,t);}
      else {tubes(s,-.13,0,-.01,6,t);s.b(.25,.06,.04,.20,.12,.17,t.light);s.b(.25,.128,.04,.206,.019,.175,t.metal);}
    },
    repair(s,t,zone){
      if(zone==='lab'){
        for(let n=0;n<4;n++){
          const x=-.32+n*.145;s.b(x,.087,-.019,.125,.174,.217,n%2?t.light:t.metal);s.b(x,.188,-.019,.131,.026,.225,t.accent);
        }sampleSlides(s,.06,0,.215,t);
      }else if(zone==='archive'){trays(s,-.23,0,-.02,.27,.24,4,t);sampleSlides(s,.17,0,.05,t);}
      else {sampleSlides(s,0,0,0,t);folders(s,.32,0,-.10,2,t);}
    },
    skin(s,t,zone){
      if(zone==='lab'||zone==='clinic'){
        s.b(-.08,.021,-.015,.52,.040,.30,t.dark);
        s.line([[-.21,.058,-.04],[-.11,.077,.08],[.035,.086,.11]],.041,t.light);
        s.e(.10,.104,.11,.092,.036,.077,t.accent);
        s.ring(.10,.106,.150,.052,.040,t.metal,.012);
        s.e(.10,.104,.154,.045,.035,.013,'#9eb4ab','glass');
        for(let i=0;i<3;i++){const x=.25+i*.074;s.ring(x,.132,-.08,.039,.039,t.metal,.009);}
      }else {for(let i=0;i<4;i++){const x=-.24+i*.162;s.b(x,.013,0,.14,.022,.21,ivory,'fabric');s.e(x,.028,.014,.048,.005,.051,'#a6907d');}folders(s,.33,0,-.11,2,t);}
    },
    spectrum(s,t,zone){
      if(zone==='lab'||zone==='archive'){
        illuminated(s,t);
        const tones=['#769cae','#667074','#ac6e62','#a3998d','#93a47d','#a67f91'];
        for(let j=0;j<6;j++)for(let i=0;i<4;i++)s.b(-.27+j*.085,.081,-.135+i*.087,.073,.010,.075,tones[j],'stone');
        trays(s,.36,0,0,.19,.26,2,t);
      }else {for(let i=0;i<3;i++){const x=-.21+i*.20;s.cyl(x,.044,0,.074,.074,.078,t.dark);s.cyl(x,.086,0,.062,.062,.015,t.light);}folders(s,.30,0,.05,2,t);}
    },
    eco(s,t,zone){
      if(zone==='lab'){display(s,-.18,0,-.10,.47,.26,t);display(s,.25,0,-.10,.35,.22,t);}
      s.b(-.01,.021,.10,.58,.039,.30,t.dark,'wood');
      for(let i=0;i<18;i++){const x=-.215+(i%6)*.082,z=.017+Math.floor(i/6)*.084;s.cyl(x,.057,z,.025,.024,.038,i%3?t.accent:t.light,'wood');}
      if(zone==='archive')schedule(s,.30,.012,-.09,t);
    },
    clock(s,t,zone){
      if(zone==='lab'||zone==='clinic'){
        for(let i=0;i<2;i++){const x=-.16+i*.23;s.b(x,.079,-.02,.199,.158,.17,t.light);s.b(x,.167,-.02,.204,.019,.175,t.metal);}
        schedule(s,.24,0,.15,t);timer(s,-.29,0,.19,t);
      }else {binders(s,-.16,0,-.068,9,t);schedule(s,.20,0,.061,t);}
    },
    nuclei(s,t,zone){
      if(zone==='lab'){sorter(s,t);s.b(-.06,.423,-.05,.52,.018,.32,t.accent);plate(s,.28,0,.29,8,6,t);}
      else if(zone==='archive'){plate(s,-.17,0,-.04,8,6,t);trays(s,.24,0,.048,.23,.24,3,t);}
      else {sampleSlides(s,-.17,0,-.04,t);s.cyl(.226,.117,.014,.089,.089,.221,'#b2c3bc','glass');s.cyl(.226,.245,.014,.093,.091,.031,t.accent);}
    },
    yeast(s,t,zone){
      if(zone==='lab'){
        flatReader(s,t);s.b(-.06,.239,-.03,.335,.014,.206,t.accent);plate(s,.38,0,.07,6,4,t);
        dish(s,-.19,0,.31,.088,t);dish(s,.012,0,.31,.084,t);
      }else if(zone==='archive'){
        for(let i=0;i<3;i++)dish(s,-.21,.064*i,-.03,.109,t);plate(s,.17,0,.04,6,4,t);
      }else {
        for(let n=0;n<3;n++)dish(s,-.20+n*.17,0,n%2*.11-.05,.105,t);folders(s,.32,0,-.042,2,t);
      }
    }
  };
  function sideboard(s,t,w,d,h,solid=true){
    s.b(0,h*.50,0,w-.07,h-.06,d-.055,t.metal,'metal',0,solid);
    s.b(0,h,0,w,.059,d,t.dark,'stone');
    const n=Math.max(2,Math.round(w/.46));
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n-w/2;
      s.b(x,h*.51,d*.5-.004,w/n-.018,h*.77,.023,t.light,'metal');
      s.b(x,h*.76,d*.5+.015,.11,.013,.022,t.metal);
    }
  }
  const tags={
    cyto:['姊妹染色分體模型','細胞遺傳影像與玻片','染色體配對卡'],
    helix:['雙股 DNA 模型','變異分析讀取台','變異索引檔'],
    eye:['眼球與視神經模型','眼底攝影儀模型','眼底影像卡'],
    lungs:['肺葉與支氣管模型','斷層攝影模型與血漿管架','追蹤檢體冊'],
    renal:['腎臟皮質與髓質模型','分區檢體與包埋盒','分區取樣資料匣'],
    plasma:['血漿 DNA 片段模型','液態檢體分析台','分次血漿檔案'],
    repair:['重複序列與辨識窗口','組織染色與閱片台','病理玻片收藏'],
    skin:['皮膚切面與觀察鏡','皮膚光學取像組','病灶影像卡'],
    spectrum:['突變序列背景圖磚','序列背景索引台','突變分類收藏'],
    eco:['族群組成模型','族群模型工作台','追蹤時間表'],
    clock:['追蹤期間雙鐘模型','盲性分裝示意與訪視表','長期追蹤冊'],
    nuclei:['細胞核與染色體領域模型','分選儀與收集盤','單核索引盤'],
    yeast:['出芽酵母模型','菌落讀取台','封閉培養皿與記錄盤']
  };
  window.getHarborExhibitNames=id=>tags[window.getHarborTheme(id).key].slice();
  // Independent world layouts provide coordinates for each piece.
  window.placeQuestModel=(api,x,y,z,size=1,base=true)=>{
    const t=window.getHarborTheme(api.caseId),s=studio(api,[x,y,z],size);
    if(base)plinth(s,t);models[t.key](s,t);
  };
  window.placeQuestKit=(api,x,y,z,scale,zone)=>{
    const t=window.getHarborTheme(api.caseId);
    evidenceKits[t.key](studio(api,[x,y,z],scale),t,zone);
  };
  window.installHarborExhibits=api=>{
    const t=window.getHarborTheme(api.caseId),model=models[t.key],kit=evidenceKits[t.key];
    // Central exhibition island leaves the eastern half of the axis unobstructed.
    // Only its continuous low plinth collides with the player.
    const main=studio(api,[-1.52,.045,.72],1.04);
    plinth(main,t);model(main,t);
    // Three small metal standoffs light the model at the rim; no caption or data
    // cards in the courtyard disclose the scientific outcome of the case.
    for(const a of [.33,2.37,4.50]){
      const x=.79*Math.cos(a),z=.79*Math.sin(a);
      main.cyl(x,.19,z,.052,.046,.09,t.dark);
      main.rod([x,.238,z],[x*.91,.30,z*.91],.039,t.metal);
      main.e(x*.905,.302,z*.905,.036,.016,.035,ivory,'glass');
    }
    // Clinic: a scaled teaching aid for patient conversations, with the
    // relevant examination, visit or specimen objects on a separate shelf.
    const cabinet=studio(api,[-14.25,.044,-14.38]);
    sideboard(cabinet,t,1.45,.55,.77);
    model(studio(api,[-14.43,.83,-14.38],.43),t);
    const clinicKit=studio(api,[-13.91,.847,-14.34],.65);kit(clinicKit,t,'clinic');
    // Small matching instrument kits on the existing back bench are visible in
    // the expert interview. Placement avoids microscope 1 and its eyepieces.
    kit(studio(api,[8.48,.979,-14.02],.82),t,'clinic');
    // A return behind the archive table and beside the console carries the
    // evidence. Every surface in these two groups sits at its own station.
    api.beginObject?.(3);
    const archive=studio(api,[-12.2,.046,-2.28]);
    sideboard(archive,t,1.46,.385,.916);
    kit(studio(api,[-12.17,.997,-2.32],1.05),t,'archive');
    api.endObject?.();
    api.beginObject?.(4);
    const workstation=studio(api,[13.77,.045,-9.89]);
    sideboard(workstation,t,1.27,.79,.915);
    kit(studio(api,[13.77,.997,-9.90],1.05),t,'lab');
    api.endObject?.();
    // A materials trolley at the east end of the laboratory puts physical
    // storage and spare collection devices beside the workspace.
    const support=studio(api,[16.96,.045,-11.52]);
    sideboard(support,t,.82,.51,.82);
    const supportTop=studio(api,[16.96,.906,-11.52],.74);
    if(['cyto','renal','repair','skin','eye'].includes(t.key))sampleSlides(supportTop,-.15,0,-.03,t);
    else if(['helix','yeast','nuclei'].includes(t.key))plate(supportTop,-.13,0,0,6,4,t);
    else if(['plasma','lungs'].includes(t.key))tubes(supportTop,-.17,0,0,5,t);
    else schedule(supportTop,-.12,0,0,t);
    trays(supportTop,.29,0,-.015,.21,.27,2,t);
    // The review table is kept free for the actual review agent. Its physical
    // reading packet uses the same case materials that appeared in the archive.
    const review=studio(api,[10.35,.824,11.69],.46);
    kit(review,t,'archive');
  };
})();
