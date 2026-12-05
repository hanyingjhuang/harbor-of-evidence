// Harbor wildlife: a black village dog, temple cats, hens, little egrets, black-tailed gulls,
// tree sparrows, a hare, plain tiger butterflies and a tethered goat. Each animal is modeled at
// real size in meters on its real body plan, skinned to a small skeleton (one bone per vertex),
// and driven every frame by its own state machine that reacts to the player.
window.createHarborWildlife=function createHarborWildlife(makeMesh,trs,mul,setup=null) {
  const TAU=2*Math.PI;
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const ease=(v,to,rate,dt)=>v+(to-v)*(1-Math.exp(-rate*dt));
  const pulse=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*(t-a)/(b-a))**2;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]};
  const mid=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const rgb=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):c;
  const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
  const tone=(c,k)=>{c=rgb(c);return [c[0]*k,c[1]*k,c[2]*k]};
  const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
  // Smooth value noise for coat patches and mottling.
  const field=(p,f,seed=0)=>Math.sin(p[0]*f+seed)*Math.sin(p[2]*f*.83+seed*1.7)+.6*Math.sin(p[1]*f*1.21+p[2]*f*.4+seed*2.3);
  const apply=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
  const at=(p,rx=0,ry=0,rz=0)=>trs(p[0],p[1],p[2],rx,ry,rz);
  // Shrinks a bone to a point; used to swap folded and spread wings and to hide open eyelids.
  const hide=m=>{const r=new Float32Array(m);for(let i=0;i<11;i++)if(i%4!==3)r[i]*=.001;return r};
  const stretchX=(m,k)=>{const r=new Float32Array(m);r[0]*=k;r[1]*=k;r[2]*=k;return r};

  // ---------- Geometry toolkit ----------
  // A model is authored in model space (meters, +z forward, ground at y=0) in its rest pose with
  // every bone unrotated, so a vertex becomes bone-local by subtracting its bone's joint.
  function Model(joints){
    const parts={};
    const part=m=>parts[m]||(parts[m]={v:[],c:[],b:[],i:[],fix:[]});
    return {
      size:m=>part(m).b.length,
      vert(m,p,c,bone){const q=part(m);c=rgb(c);q.v.push(p[0],p[1],p[2]);q.c.push(c[0],c[1],c[2]);q.b.push(bone);return q.b.length-1},
      tri(m,a,b,c){part(m).i.push(a,b,c)},
      fix(m,k,n){part(m).fix.push(k,n)},
      emit(w){
        for(const m in parts){
          const q=parts[m];if(!q.i.length)continue;
          const P=q.v,n=new Float64Array(P.length);
          for(let j=0;j<q.i.length;j+=3){
            const a=q.i[j]*3,b=q.i[j+1]*3,c=q.i[j+2]*3;
            const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
            const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
            for(const t of [a,b,c]){n[t]+=nx;n[t+1]+=ny;n[t+2]+=nz}
          }
          for(let j=0;j<q.fix.length;j+=2){const t=q.fix[j]*3,f=q.fix[j+1];n[t]=f[0];n[t+1]=f[1];n[t+2]=f[2]}
          const v=new Array(P.length),normals=new Array(P.length);
          for(let k=0;k<q.b.length;k++){
            const J=joints[q.b[k]]||[0,0,0],t=k*3,l=Math.hypot(n[t],n[t+1],n[t+2]);
            v[t]=P[t]-J[0];v[t+1]=P[t+1]-J[1];v[t+2]=P[t+2]-J[2];
            if(l>1e-14){normals[t]=n[t]/l;normals[t+1]=n[t+1]/l;normals[t+2]=n[t+2]/l}else{normals[t]=0;normals[t+1]=1;normals[t+2]=0}
          }
          w.mesh(v,q.i,'#808080',{material:m,colors:q.c,bones:q.b,normals});
        }
      }
    };
  }
  // Lofts rings along a path. A ring is {p,rx,ry,bone,color}; color may be f(ring,angle,point).
  // A ring's x axis follows `side` (model x by default) and its y axis is tangent x side.
  function tube(M,m,rings,o={}){
    const n=o.sides||12,e=2/(o.power||2),N=rings.length,loop=Boolean(o.loop),start=M.size(m);
    const nb=i=>loop?rings[(i+N)%N]:rings[clamp(i,0,N-1)];
    const frames=[];
    for(let i=0;i<N;i++){
      const r=rings[i],t=unit(sub(nb(i+1).p,nb(i-1).p)),side=r.side||o.side||[1,0,0];
      const s=unit(sub(side,scl(t,dot(side,t)))),u=cross(t,s);frames.push(t);
      for(let k=0;k<n;k++){
        const ang=k/n*TAU,c=Math.cos(ang),sn=Math.sin(ang);
        const p=add(r.p,add(scl(s,r.rx*Math.sign(c)*Math.abs(c)**e),scl(u,r.ry*Math.sign(sn)*Math.abs(sn)**e)));
        const id=M.vert(m,p,typeof r.color==='function'?r.color(i,ang,p):r.color,r.bone);
        if(r.rx<1e-7&&r.ry<1e-7)M.fix(m,id,i?t:scl(t,-1));
      }
    }
    const strip=(i,j)=>{for(let k=0;k<n;k++){const a0=start+i*n+k,a1=start+i*n+(k+1)%n,b0=start+j*n+k,b1=start+j*n+(k+1)%n;M.tri(m,a0,a1,b1);M.tri(m,a0,b1,b0)}};
    for(let i=1;i<N;i++)strip(i-1,i);
    if(loop)strip(N-1,0);
    if(o.cap&&!loop)for(const [i,sign] of [[0,-1],[N-1,1]]){
      const r=rings[i];if(r.rx<1e-7&&r.ry<1e-7)continue;
      const c=M.vert(m,r.p,typeof r.color==='function'?r.color(i,0,r.p):r.color,r.bone);M.fix(m,c,scl(frames[i],sign));
      for(let k=0;k<n;k++){const p=start+i*n+k,q=start+i*n+(k+1)%n;sign>0?M.tri(m,c,p,q):M.tri(m,c,q,p)}
    }
  }
  // An ellipsoid with radii rx (side), ry (tangent x side) and rz along `axis`.
  function blob(M,m,bone,c,rx,ry,rz,color,o={}){
    const ax=unit(o.axis||[0,0,1]),k=o.rings||7,rings=[];
    for(let j=0;j<=k;j++){const th=Math.PI*j/k;rings.push({p:add(c,scl(ax,-rz*Math.cos(th))),rx:rx*Math.sin(th),ry:ry*Math.sin(th),bone,color,side:o.side||(Math.abs(ax[0])>.9?[0,0,1]:[1,0,0])})}
    tube(M,m,rings,{sides:o.sides||10});
  }
  // Catmull-Rom samples through control points, each carrying radii and a bone.
  function spline(ctrl,steps){
    const out=[],P=ctrl.map(c=>c.p);
    for(let i=0;i<ctrl.length-1;i++)for(let s=0;s<steps;s++){
      const t=s/steps,t2=t*t,t3=t2*t,p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
      const p=[0,1,2].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3));
      const a=ctrl[i],b=ctrl[i+1];
      out.push({p,rx:lerp(a.rx,b.rx,t),ry:lerp(a.ry,b.ry,t),bone:t<.5?a.bone:b.bone,u:(i+t)/(ctrl.length-1)});
    }
    const e=ctrl[ctrl.length-1];out.push({p:e.p.slice(),rx:e.rx,ry:e.ry,bone:e.bone,u:1});
    return out;
  }
  function pipe(M,m,ctrl,color,o={}){tube(M,m,spline(ctrl,o.steps||3).map(r=>({...r,color:typeof color==='function'?(i,ang,p)=>color(r.u,ang,p):color})),o)}
  // A thin two-sided plate over a parametric surface f(u,v), u and v in [0,1]. Each face has its
  // own material and color; `front` faces along df/du x df/dv.
  function plate(M,mats,bone,f,nu,nv,front,back,th=.0012){
    const [mf,mb]=Array.isArray(mats)?mats:[mats,mats],P=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,cu=clamp(u,.03,.97),cv=clamp(v,.03,.97),e=.02;
      const du=sub(f(cu+e,cv),f(cu-e,cv)),dv=sub(f(cu,cv+e),f(cu,cv-e));
      P.push([f(u,v),unit(cross(du,dv)),u,v]);
    }
    for(const side of [1,-1]){
      const m=side>0?mf:mb,color=side>0?front:back,base=M.size(m);
      for(const [p,n,u,v] of P){const q=add(p,scl(n,side*th/2));M.fix(m,M.vert(m,q,typeof color==='function'?color(u,v,q):color,bone),scl(n,side))}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
        const a=base+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;
        if(side>0){M.tri(m,a,b,d);M.tri(m,a,d,c)}else{M.tri(m,a,d,b);M.tri(m,a,c,d)}
      }
    }
  }
  // An eyeball looking along `dir`: pupil (round, vertical slit or horizontal bar), iris with a
  // darker limbal ring, a lid rim, and a fixed catch light. The engine has no gloss above 0.59,
  // so the wet shine is geometry.
  function eye(M,bone,c,dir,r,o){
    const d=unit(dir),rt=unit(cross([0,1,0],d)),up=cross(d,rt),sq=o.squash||1;
    const iris=rgb(o.iris),pr=o.pupil??.34,ir=o.irisR??.8,sclera=o.sclera||'#2a1d16',shape=o.shape||'round';
    const thetas=o.small?[Math.PI,1.9,1.2,.75,.42,.18,0]:[Math.PI,2.2,1.6,1.2,.95,.78,.62,.48,.36,.25,.15,.07,0];
    tube(M,'skin',thetas.map(th=>({p:add(c,scl(d,r*Math.cos(th))),rx:r*Math.sin(th),ry:r*Math.sin(th)*sq,bone,side:rt,color:(j,ang)=>{
      const s=Math.sin(th),x=Math.cos(ang)*s,y=Math.sin(ang)*s,rr=th>1.5?2:Math.hypot(x,y);
      if(rr>ir)return sclera;
      const q=shape==='slit'?Math.hypot(x/(pr*.2),y/(pr*1.9)):shape==='bar'?Math.hypot(x/(pr*1.7),y/(pr*.42)):rr/pr;
      if(q<1)return '#070605';
      return tone(iris,.62+.5*clamp((ir-rr)/(ir*.35))*(1-.2*clamp(1.6-q)));
    }})),{sides:o.small?8:16});
    if(o.rim){
      const open=o.open||1.0,pts=[];
      for(let k=0;k<14;k++){const ph=k/14*TAU,th=open*(.74+.26*Math.cos(ph)**2)*(o.rimSquash?1:1);pts.push({p:add(c,scl(add(scl(d,Math.cos(th)),scl(add(scl(rt,Math.cos(ph)),scl(up,Math.sin(ph)*sq)),Math.sin(th))),r*1.04)),rx:r*(o.rimWidth||.16),ry:r*(o.rimWidth||.16),bone,color:o.rim})}
      tube(M,o.rimMat||'skin',pts,{sides:5,loop:true});
    }
    const glint=unit(add(d,[0,.62,.28]));
    blob(M,'skin',bone,add(c,scl(glint,r*1.02)),r*.16,r*.16,r*.05,'#f6f5ee',{axis:glint,sides:6,rings:3});
    if(o.lidBone!=null){
      const caps=[];for(const th of [o.lidOpen||1.25,.9,.55,.25,0])caps.push({p:add(c,scl(d,r*1.08*Math.cos(th))),rx:r*1.08*Math.sin(th),ry:r*1.08*Math.sin(th)*sq,bone:o.lidBone,side:rt,color:o.lid});
      tube(M,o.lidMat||'fur',caps,{sides:12});
    }
  }
  // A cupped, pointed or rounded ear. `shape(u)` gives the width along the ear; the inner face
  // looks along the cup.
  function ear(M,bone,base,along,across,len,wid,cup,shape,inner,outer,mats=['fur','skin']){
    const n=unit(cross(across,along));
    plate(M,mats,bone,(u,v)=>{const w=shape(u)*wid,x=v*2-1;return add(base,add(scl(along,len*u),add(scl(across,w*x*.5),scl(n,cup*w*x*x))))},6,4,outer,inner,.0025);
  }
  // Two-bone planar inverse kinematics in the root's y-z plane. bend=+1 places the middle joint
  // behind the line (elbow, bird ankle); -1 places it in front (stifle).
  function ik2(h,t,a,b,bend){
    const dy=t[1]-h[1],dz=t[2]-h[2],d=clamp(Math.hypot(dy,dz),Math.abs(a-b)+1e-4,a+b-1e-4);
    const phi=Math.atan2(-dz,-dy),alpha=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),t1=phi+bend*alpha;
    const k=[h[0],h[1]-a*Math.cos(t1),h[2]-a*Math.sin(t1)];
    return [t1,Math.atan2(-(t[2]-k[2]),-(t[1]-k[1])),k];
  }

  // ---------- Four-legged animals ----------
  // Bones: body, neck chain, head, jaw, ears, eyelids, tail chain, three per leg (upper, lower,
  // foot), optional flat paws, and for the goat eight world-space rope bones.
  const POSES=['sit','lie','crouch','rear','strain'];
  function refine(rows,k=2){
    const out=[],n=rows.length;
    for(let i=0;i<n-1;i++)for(let s=0;s<k;s++){
      const t=s/k,r0=rows[Math.max(0,i-1)],r1=rows[i],r2=rows[i+1],r3=rows[Math.min(n-1,i+2)];
      out.push(r1.map((_,c)=>.5*(2*r1[c]+(-r0[c]+r2[c])*t+(2*r0[c]-5*r1[c]+4*r2[c]-r3[c])*t*t+(-r0[c]+3*r1[c]-3*r2[c]+r3[c])*t*t*t)));
    }
    out.push(rows[n-1].slice());
    return out.map(([z,t,b,w])=>[z,Math.max(t,b),Math.min(t,b),Math.max(0,w)]);
  }
  // Rows are [z, top, bottom, half width] in model space.
  function loft(M,m,bone,rows,color,sides=20,power=2.2,k=2){
    tube(M,m,refine(rows,k).map(([z,t,b,w])=>({p:[0,(t+b)/2,z],rx:w,ry:(t-b)/2,bone,color})),{sides,power});
  }
  // The same along a tilted axis (the goat's face): rows are [distance, above, below, half width].
  function axisLoft(M,m,bone,origin,axis,rows,color,sides=18,power=2.3){
    const up=cross(axis,[1,0,0]);
    tube(M,m,refine(rows,2).map(([d,t,b,w])=>({p:add(origin,add(scl(axis,d),scl(up,(t+b)/2))),rx:w,ry:(t-b)/2,bone,color})),{sides,power});
  }
  function quadJoints(Q){
    const B=Q.map,J=[];
    J[B.body]=Q.body;B.neck.forEach((b,k)=>J[b]=Q.neck[k]);J[B.head]=Q.head;J[B.jaw]=Q.jaw;
    B.ears.forEach((b,k)=>J[b]=Q.ears[k]);if(B.lids!=null)J[B.lids]=Q.lids;
    B.tail.forEach((b,k)=>J[b]=Q.tail[k]);
    Q.legs.forEach((L,i)=>{
      const [b0,b1,b2]=B.legs[i],p=L.p;
      J[b0]=p;J[b1]=[p[0],p[1]-L.L[0],p[2]];J[b2]=[p[0],p[1]-L.L[0]-L.L[1],p[2]];
      if(B.paws)J[B.paws[i]]=[p[0],p[1]-L.L[0]-L.L[1]-L.L[2],p[2]];
    });
    if(B.rope)B.rope.forEach(b=>J[b]=[0,0,0]);
    for(let i=0;i<B.count;i++)J[i]=J[i]||[0,0,0];
    return J;
  }
  // Leg tubes with joint balls. prof[front?0:1][segment] lists rings [u, half width, half depth, z shift].
  function quadLegs(M,Q,prof,color,foot){
    Q.legs.forEach((L,i)=>{
      const bones=Q.map.legs[i],front=i<2,pr=prof[front?0:1],x=L.p[0];
      const ys=[0,L.L[0],L.L[0]+L.L[1],L.L[0]+L.L[1]+L.L[2]],p=ys.map(y=>[x,L.p[1]-y,L.p[2]]);
      for(let s=0;s<3;s++){
        tube(M,'fur',pr[s].map(([u,rx,rz,dz=0])=>({p:add(mid(p[s],p[s+1],u),[0,0,dz]),rx,ry:rz,bone:bones[s],color:(k,ang,q)=>color(q,i,s)})),{sides:10});
        if(s){const r=pr[s][0];blob(M,'fur',bones[s],add(p[s],[0,0,r[3]||0]),r[1]*1.02,r[2]*1.02,r[2]*1.02,(k,ang,q)=>color(q,i,s),{sides:8,rings:5})}
      }
      foot(M,i,p[3],bones,Q.map.paws?Q.map.paws[i]:bones[2]);
    });
  }
  // A digitigrade paw: pad, four toes and nails, lying forward from the bottom of the foot bone.
  function paw(M,bone,c,len,wid,h,fur,pad,nail){
    blob(M,'fur',bone,add(c,[0,-h*.5,len*.22]),wid,h*.56,len*.5,(k,ang,p)=>p[1]<c[1]-h*.82?pad:fur,{sides:10,rings:6});
    for(const x of [-.68,-.23,.23,.68]){
      const t=add(c,[x*wid*.92,-h*.62,len*.62-Math.abs(x)*len*.16]);
      blob(M,'fur',bone,t,wid*.3,h*.4,len*.2,(k,ang,p)=>p[1]<t[1]-h*.25?pad:fur,{sides:7,rings:4});
      if(nail)blob(M,'skin',bone,add(t,[0,-h*.12,len*.16]),wid*.09,h*.12,len*.07,nail,{sides:5,rings:3});
    }
  }
  function neckFrom(M,ctrl,color,sides=16){pipe(M,'fur',ctrl,color,{sides,steps:3})}

  // --- 阿娥's dog: a black Formosan mountain dog, lean, wedge-headed, prick-eared, sickle-tailed.
  const DOG={
    map:{count:27,body:0,neck:[1],head:2,jaw:3,ears:[4,5],lids:6,tail:[7,8,9,10],legs:[[11,12,13],[14,15,16],[17,18,19],[20,21,22]],paws:[23,24,25,26]},
    body:[0,.40,0],hip:[0,.40,-.225],neck:[[0,.45,.20]],head:[0,.575,.30],jaw:[0,.548,.36],ears:[[.036,.632,.335],[-.036,.632,.335]],lids:[0,.604,.40],
    tail:[[0,.445,-.315],[0,.50,-.36],[0,.565,-.38],[0,.625,-.37]],
    legs:[{p:[.058,.37,.175],L:[.13,.165,.075],beta:.18,dz:.012},{p:[-.058,.37,.175],L:[.13,.165,.075],beta:.18,dz:.012},
      {p:[.055,.40,-.225],L:[.165,.17,.105],beta:.45,dz:.02},{p:[-.055,.40,-.225],L:[.165,.17,.105],beta:.45,dz:.02}],
    pawH:.022,half:.3,r:.2,nose:.32,headY:.6,jawMax:.42,
    neckPitch:[.9],headPitch:.4,earFold:.75,
    gaits:{walk:{off:[.25,.75,0,.5],duty:.62,stride:.72,lift:.045,bob:.006},trot:{off:[0,.5,.5,0],duty:.45,stride:1.1,lift:.07,bob:.012},run:{off:[.55,.65,0,.1],duty:.32,stride:1.9,lift:.09,bob:.02}},
    trotAt:1.4,runAt:3.0,runPitch:.07,
    sit:{y:.13,dz:.02,pitch:-.74,fz:.02,fb:.06,hz:.13,hb:1.42},lie:{y:.165,dz:0,pitch:.02,fz:.25,fb:1.5,hz:.16,hb:1.5},
    crouch:{y:.33,pitch:.06},rear:{y:.40,pitch:-.45,fz:.05,fy:.16,fb:.8},strain:{y:.40,dz:.05,pitch:.06,fz:-.03,hdz:-.1}
  };
  DOG.build=M=>{
    const top='#282422',belly='#36302b';
    const coat=(k,ang,p)=>tone(mix(belly,top,clamp(.5+Math.sin(ang)*.7)),.95+.08*hash(p[0]*61,p[1]*67,p[2]*71));
    const plain=p=>tone(top,.95+.08*hash(p[0]*61,p[1]*67,p[2]*71));
    loft(M,'fur',0,[[-.335,.455,.415,.012],[-.32,.47,.385,.055],[-.29,.48,.36,.074],[-.24,.48,.345,.08],[-.17,.475,.345,.072],[-.10,.475,.325,.075],
      [-.03,.48,.295,.085],[.04,.49,.265,.092],[.11,.505,.255,.092],[.17,.50,.262,.085],[.215,.485,.285,.07],[.25,.46,.32,.05],[.27,.43,.36,.025],[.275,.41,.38,.004]],coat,24,2.2);
    neckFrom(M,[{p:[0,.40,.13],rx:.075,ry:.095,bone:0},{p:[0,.45,.20],rx:.066,ry:.085,bone:1},{p:[0,.51,.255],rx:.056,ry:.07,bone:1},{p:[0,.565,.30],rx:.048,ry:.056,bone:2},{p:[0,.59,.33],rx:.044,ry:.05,bone:2}],coat);
    const face=(k,ang,p)=>p[2]>.43&&Math.sin(ang)<-.2?'#151312':plain(p);
    loft(M,'fur',2,[[.29,.600,.548,.020],[.30,.622,.535,.042],[.322,.638,.528,.054],[.348,.642,.53,.058],[.375,.636,.535,.055],[.40,.622,.540,.047],
      [.42,.604,.545,.037],[.445,.592,.548,.031],[.47,.586,.550,.027],[.495,.581,.553,.024],[.515,.577,.556,.020],[.527,.573,.560,.012],[.532,.568,.563,.002]],face,20,2.4);
    loft(M,'fur',3,[[.36,.556,.528,.03],[.40,.556,.531,.028],[.44,.556,.537,.024],[.47,.556,.541,.021],[.49,.556,.545,.018],[.505,.555,.548,.013],[.512,.553,.55,.004]],
      (k,ang,p)=>Math.sin(ang)>.45?'#3b2224':tone(top,.95),14,2);
    blob(M,'skin',3,[0,.549,.462],.016,.005,.04,'#c06a6e',{sides:8,rings:5});
    blob(M,'skin',2,[0,.567,.529],.017,.013,.011,'#141212',{sides:10,rings:6});
    for(const s of [1,-1]){
      blob(M,'skin',2,[s*.0065,.565,.539],.003,.0022,.002,'#040404',{sides:6,rings:3});
      eye(M,2,[s*.032,.604,.405],[s*.42,.06,1],.0105,{iris:'#7a4a1e',irisR:.86,pupil:.36,squash:.8,sclera:'#1d1410',rim:'#0e0d0c',rimWidth:.2,open:.95,lidBone:6,lid:top});
      blob(M,'fur',2,[s*.031,.619,.401],.013,.0055,.012,top,{sides:8,rings:4});
      const along=unit([s*.18,1,-.06]),n=unit([s*.4,.05,1]);
      ear(M,s>0?4:5,[s*.036,.624,.337],along,unit(cross(along,n)),.078,.052,.34,u=>(1-u)**.85*(.6+.4*Math.sin(Math.PI*clamp(u+.25))),(u,v)=>mix('#4b3936',top,clamp(v*1.3-.2+u*.3)),top);
    }
    quadLegs(M,DOG,[[
      [[-.2,.042,.055],[.3,.036,.05,-.005],[.8,.028,.036],[1,.024,.03]],[[-.05,.022,.028],[.3,.02,.024],[.8,.016,.019],[1,.016,.018]],[[-.1,.016,.017],[.6,.014,.015],[1,.015,.014]]
    ],[
      [[-.25,.05,.075],[.25,.045,.07,.012],[.7,.032,.045,.008],[1,.026,.032]],[[-.05,.026,.034,-.004],[.3,.023,.034,-.008],[.75,.015,.022,-.004],[1,.014,.018]],[[-.1,.014,.02,-.004],[.5,.012,.016],[1,.013,.014]]
    ]],p=>plain(p),(M,i,c,b,pb)=>paw(M,pb,c,.058,.025,.022,top,'#161413','#2b2927'));
    pipe(M,'fur',[{p:[0,.43,-.29],rx:.032,ry:.032,bone:0},{p:DOG.tail[0],rx:.024,ry:.026,bone:7},{p:DOG.tail[1],rx:.022,ry:.024,bone:8},
      {p:DOG.tail[2],rx:.018,ry:.02,bone:9},{p:DOG.tail[3],rx:.014,ry:.015,bone:10},{p:[0,.67,-.33],rx:.004,ry:.004,bone:10}],(u,ang,p)=>plain(p),{sides:10,steps:3});
  };

  // --- Temple cats: domestic shorthairs in three coats.
  const CAT_COATS=[
    {name:'橘貓',base:'#d38b45',dark:'#a2561c',pale:'#f2e0c4',nose:'#d58f88',iris:'#c9a332',kind:'tabby'},
    {name:'虎斑貓',base:'#8a7a63',dark:'#2f2a24',pale:'#d2c4aa',nose:'#a2625a',iris:'#a3ad3c',kind:'tabby'},
    {name:'三花貓',base:'#eee8dc',dark:'#26221f',pale:'#f5f1e8',nose:'#e1a19b',iris:'#c8ab3c',kind:'calico',orange:'#cf8240'}
  ];
  const CAT={
    map:DOG.map,
    body:[0,.195,0],hip:[0,.195,-.15],neck:[[0,.215,.15]],head:[0,.272,.205],jaw:[0,.262,.24],ears:[[.025,.318,.224],[-.025,.318,.224]],lids:[0,.300,.257],
    tail:[[0,.21,-.205],[0,.20,-.27],[0,.19,-.335],[0,.185,-.40]],
    legs:[{p:[.036,.17,.13],L:[.07,.085,.035],beta:.1,dz:.008},{p:[-.036,.17,.13],L:[.07,.085,.035],beta:.1,dz:.008},
      {p:[.038,.19,-.15],L:[.09,.095,.065],beta:.42,dz:.02},{p:[-.038,.19,-.15],L:[.09,.095,.065],beta:.42,dz:.02}],
    pawH:.012,half:.2,r:.12,nose:.2,headY:.3,jawMax:.5,
    neckPitch:[.9],headPitch:.4,earFold:.9,
    gaits:{walk:{off:[.25,.75,0,.5],duty:.62,stride:.46,lift:.03,bob:.004},trot:{off:[0,.5,.5,0],duty:.45,stride:.7,lift:.045,bob:.007},run:{off:[.55,.65,0,.1],duty:.3,stride:1.3,lift:.06,bob:.012}},
    trotAt:1.0,runAt:2.0,runPitch:.09,
    sit:{y:.07,dz:.015,pitch:-.86,fz:.015,fb:.05,hz:.07,hb:1.45},lie:{y:.09,dz:0,pitch:.03,fz:.07,fb:1.45,hz:.08,hb:1.5},
    crouch:{y:.135,pitch:.1,fb:.4,hb:.9},rear:{y:.2,pitch:-.4,fz:.03,fy:.09,fb:.8},strain:{y:.195,dz:.02,pitch:.05}
  };
  function catBuild(M,coat){
    const C=coat,tabby=C.kind==='tabby';
    // Tabby stripes run around the body; the calico has broad orange and black patches on a white coat.
    const pattern=(p,up,part)=>{
      if(tabby){
        const belly=clamp(.35-up*1.4),dorsal=Math.abs(p[0])<.011&&up>.75&&part==='body';
        let stripe=part==='tail'?Math.sin(p[2]*150+p[1]*40)>.35:part==='leg'?Math.sin(p[1]*170)>.45&&up>-.2:Math.sin(p[2]*105+5*Math.sin(p[1]*55+p[0]*20))>.38&&up>-.35;
        const c=dorsal||stripe?mix(C.dark,C.base,.15):C.base;
        return mix(c,C.pale,belly);
      }
      const n=field(p,34,1.3),patch=up>-.25||part==='head'?(n>.5?C.orange:n<-.75?C.dark:C.base):C.base;
      return patch;
    };
    const fur=(part)=>(k,ang,p)=>tone(pattern(p,Math.sin(ang),part),.95+.07*hash(p[0]*90,p[1]*93,p[2]*97));
    loft(M,'fur',0,[[-.215,.215,.190,.010],[-.205,.232,.162,.032],[-.18,.240,.143,.046],[-.13,.240,.135,.050],[-.07,.236,.130,.052],[-.01,.240,.132,.054],
      [.05,.246,.137,.053],[.10,.250,.142,.049],[.14,.247,.150,.043],[.17,.238,.160,.034],[.19,.225,.176,.020],[.197,.212,.19,.004]],fur('body'),24,2.1);
    neckFrom(M,[{p:[0,.19,.11],rx:.045,ry:.05,bone:0},{p:[0,.215,.15],rx:.04,ry:.046,bone:1},{p:[0,.245,.18],rx:.035,ry:.04,bone:1},{p:[0,.27,.205],rx:.032,ry:.034,bone:2},{p:[0,.282,.222],rx:.03,ry:.03,bone:2}],fur('body'));
    // Head: rounded skull, short muzzle, whisker pads, an M on the forehead of the tabbies.
    const head=(k,ang,p)=>{
      const x=Math.abs(p[0]),up=Math.sin(ang);
      let c=C.kind==='calico'?(p[0]>.004&&p[1]>.29?C.orange:p[0]<-.004&&p[1]>.3?C.dark:C.base):C.base;
      if(tabby&&p[1]>.305&&p[2]<.262&&p[2]>.215&&Math.sin(p[0]*260)>.25)c=C.dark;
      if(tabby&&x>.03&&p[1]>.288&&p[1]<.305&&Math.sin(p[1]*420-p[2]*90)>.5)c=C.dark;
      if(p[1]<.275&&p[2]>.25||up<-.5&&p[2]>.23)c=mix(c,C.pale,.85);
      return tone(c,.95+.07*hash(p[0]*90,p[1]*93,p[2]*97));
    };
    loft(M,'fur',2,[[.200,.295,.262,.018],[.208,.312,.252,.036],[.220,.322,.247,.045],[.233,.325,.247,.047],[.246,.322,.250,.045],[.256,.316,.255,.040],
      [.265,.307,.259,.033],[.273,.297,.262,.026],[.280,.291,.263,.020],[.286,.288,.265,.015],[.290,.285,.268,.009],[.292,.281,.272,.002]],head,20,2.1);
    loft(M,'fur',3,[[.244,.267,.252,.017],[.26,.267,.255,.015],[.272,.267,.258,.012],[.281,.267,.262,.008],[.285,.266,.264,.002]],(k,ang)=>Math.sin(ang)>.4?'#4a2a2c':C.pale,10,2);
    blob(M,'skin',2,[0,.2875,.2885],.0058,.0036,.0032,C.nose,{sides:8,rings:4});
    for(const s of [1,-1]){
      blob(M,'fur',2,[s*.0088,.2735,.2795],.0098,.0076,.0072,C.pale,{sides:8,rings:5});
      eye(M,2,[s*.0185,.301,.262],[s*.28,.03,1],.0088,{iris:C.iris,irisR:.9,pupil:.42,shape:'slit',squash:.86,sclera:tone(C.iris,.55),rim:'#1e1a18',rimWidth:.17,open:1.0,lidBone:6,lid:C.base});
      const along=unit([s*.32,1,-.02]),n=unit([s*.45,0,1]);
      ear(M,s>0?4:5,[s*.026,.314,.226],along,unit(cross(along,n)),.05,.038,.3,u=>(1-u)**.9*(.75+.25*Math.sin(Math.PI*clamp(u+.3))),(u,v)=>mix('#d9a59d',C.kind==='calico'&&s<0?C.dark:C.base,clamp(v*1.4-.3)),C.kind==='calico'?(s>0?C.orange:C.dark):C.base);
    }
    quadLegs(M,CAT,[[
      [[-.2,.025,.034],[.4,.021,.03,-.003],[1,.016,.019]],[[-.05,.015,.018],[.5,.013,.016],[1,.011,.012]],[[-.1,.011,.012],[1,.01,.011]]
    ],[
      [[-.25,.034,.05],[.3,.03,.046,.008],[.75,.021,.03],[1,.017,.021]],[[-.05,.017,.022,-.003],[.4,.015,.022,-.006],[1,.01,.013]],[[-.1,.0095,.013],[1,.009,.01]]
    ]],(p,i,s)=>tone(pattern(p,p[0]*Math.sign(CAT.legs[i].p[0])>Math.abs(CAT.legs[i].p[0])?.3:0,'leg'),.95),(M,i,c,b,pb)=>paw(M,pb,c,.03,.0145,.012,pattern(c,-1,'leg'),'#cf9a96',null));
    pipe(M,'fur',[{p:[0,.205,-.19],rx:.02,ry:.02,bone:0},{p:CAT.tail[0],rx:.016,ry:.016,bone:7},{p:CAT.tail[1],rx:.015,ry:.015,bone:8},{p:CAT.tail[2],rx:.014,ry:.014,bone:9},
      {p:CAT.tail[3],rx:.013,ry:.013,bone:10},{p:[0,.185,-.465],rx:.007,ry:.007,bone:10}],(u,ang,p)=>tone(tabby&&u>.9?C.dark:pattern(p,Math.sin(ang),'tail'),.95),{sides:10,steps:3});
  }

  // --- 院長, 羊教授's brown goat: horns, beard, horizontal pupils, a red collar and a rope.
  const GOAT={
    map:{count:28,body:0,neck:[1,2],head:3,jaw:4,ears:[5,6],lids:null,tail:[7],legs:[[8,9,10],[11,12,13],[14,15,16],[17,18,19]],paws:null,rope:[20,21,22,23,24,25,26,27]},
    body:[0,.60,0],hip:[0,.62,-.31],neck:[[0,.66,.28],[0,.76,.34]],head:[0,.875,.40],jaw:[0,.80,.46],ears:[[.048,.875,.43],[-.048,.875,.43]],
    tail:[[0,.70,-.45]],
    legs:[{p:[.075,.56,.25],L:[.155,.205,.175],beta:.06,dz:.01},{p:[-.075,.56,.25],L:[.155,.205,.175],beta:.06,dz:.01},
      {p:[.072,.62,-.32],L:[.22,.22,.17],beta:.24,dz:.03},{p:[-.072,.62,-.32],L:[.22,.22,.17],beta:.24,dz:.03}],
    pawH:.04,half:.4,r:.24,nose:.48,headY:.85,jawMax:.32,
    neckPitch:[.85,.55],headPitch:.15,earFold:.3,
    gaits:{walk:{off:[.25,.75,0,.5],duty:.64,stride:.85,lift:.06,bob:.007},trot:{off:[0,.5,.5,0],duty:.45,stride:1.2,lift:.09,bob:.014},run:{off:[.55,.65,0,.1],duty:.33,stride:1.8,lift:.1,bob:.02}},
    trotAt:1.3,runAt:2.6,runPitch:.06,
    sit:{y:.62,pitch:0},lie:{y:.62,pitch:0},crouch:{y:.58,pitch:.04},
    rear:{y:.66,pitch:-.42,fz:.06,fy:.22,fb:1.1},strain:{y:.60,dz:.07,pitch:.08,fz:-.04,hdz:-.16}
  };
  {
    // The face runs forward and down from the poll; the collar sits on the upper neck.
    const axis=unit([0,-.62,.78]),up=cross(axis,[1,0,0]);
    GOAT.face=(d,a,x=0)=>add(add([0,.885,.405],scl(axis,d)),add(scl(up,a),[x,0,0]));
    GOAT.collar=[0,.775,.395];GOAT.collarR=[.05,.066];GOAT.axis=axis;GOAT.up=up;
    GOAT.ropeStart=add(GOAT.collar,scl(cross(unit([0,.88,.48]),[1,0,0]),-.078));
  }
  GOAT.build=M=>{
    const top='#6a4329',side='#7f5434',belly='#a77d56',stripe='#3a2618',leg='#3b2a1d';
    const coat=(k,ang,p)=>{
      const up=Math.sin(ang);let c=up>.2?mix(side,top,clamp((up-.2)*1.6)):mix(belly,side,clamp(up+.8));
      if(Math.abs(p[0])<.016&&up>.9)c=stripe;
      return tone(c,.95+.08*hash(p[0]*53,p[1]*59,p[2]*61));
    };
    loft(M,'fur',0,[[-.47,.70,.66,.02],[-.45,.725,.585,.075],[-.40,.74,.52,.115],[-.32,.74,.46,.13],[-.20,.735,.415,.145],[-.06,.74,.40,.152],
      [.08,.745,.405,.145],[.18,.752,.43,.125],[.26,.745,.46,.105],[.32,.72,.50,.08],[.36,.69,.55,.05],[.38,.66,.60,.02],[.385,.64,.62,.003]],coat,26,2.2);
    neckFrom(M,[{p:[0,.62,.22],rx:.095,ry:.12,bone:0},{p:[0,.66,.28],rx:.075,ry:.1,bone:1},{p:[0,.72,.315],rx:.062,ry:.082,bone:1},{p:[0,.775,.36],rx:.052,ry:.068,bone:2},
      {p:[0,.835,.385],rx:.047,ry:.058,bone:2},{p:[0,.88,.405],rx:.045,ry:.05,bone:3},{p:[0,.9,.425],rx:.04,ry:.045,bone:3}],coat,18);
    // Brown face with dark bands from the eyes to the muzzle.
    const F=GOAT.face,face=(k,ang,p)=>{
      const rel=sub(p,[0,.885,.405]),d=dot(rel,GOAT.axis),u=dot(rel,GOAT.up),x=Math.abs(p[0]);
      let c=mix(side,top,.4);
      if(d>.05&&d<.215&&x>.022&&u>-.035&&u<.03)c=mix(c,stripe,.85);
      if(d>.21)c=mix(c,'#4a3424',.6);
      if(Math.sin(ang)<-.6)c=mix(c,belly,.3);
      return tone(c,.95+.08*hash(p[0]*53,p[1]*59,p[2]*61));
    };
    axisLoft(M,'fur',3,[0,.885,.405],GOAT.axis,[[0,.03,-.035,.03],[.02,.05,-.06,.05],[.05,.055,-.068,.056],[.08,.05,-.066,.052],[.11,.042,-.058,.043],[.14,.037,-.05,.036],
      [.17,.034,-.045,.031],[.20,.031,-.042,.028],[.225,.025,-.034,.024],[.24,.014,-.02,.014],[.247,.002,-.006,.003]],face,20,2.3);
    axisLoft(M,'fur',4,[0,.885,.405],GOAT.axis,[[.07,-.03,-.06,.034],[.11,-.03,-.068,.03],[.15,-.03,-.064,.025],[.19,-.032,-.056,.02],[.22,-.034,-.048,.016],[.235,-.036,-.044,.01],[.24,-.038,-.042,.002]],
      (k,ang)=>Math.sin(ang)>.3?'#3b2224':mix(side,belly,.4),12,2);
    // Beard from the chin, horns from the poll, horizontal ears, lateral eyes.
    // A short tuft under the chin, several locks wide.
    for(const x of [-.006,0,.006])pipe(M,'fur',[{p:add(F(.15,-.06),[x,0,0]),rx:.007,ry:.009,bone:4},{p:add(F(.15,-.06),[x*1.3,-.03,-.004]),rx:.006,ry:.007,bone:4},
      {p:add(F(.148,-.06),[x*1.6,-.055,-.004]),rx:.002,ry:.003,bone:4}],(u,ang,p)=>tone(mix('#3a2a1c','#5a4330',u*.6),.9+.2*hash(p[1]*300,u,x)),{sides:6});
    for(const s of [1,-1]){
      const h=[F(.035,.045,s*.022),add(F(.012,.08,s*.03),[0,0,0]),add(F(-.03,.105,s*.038),[0,0,0]),F(-.075,.108,s*.046),F(-.11,.088,s*.052)];
      pipe(M,'skin',h.map((p,i)=>({p,rx:[.013,.011,.008,.005,.0015][i],ry:[.012,.01,.007,.0045,.0015][i],bone:3})),(u,ang,p)=>tone(mix('#5b5246','#9b917f',u),Math.sin(u*70)>.6?.82:1),{sides:9,steps:4});
      const n=unit([s*.15,.5,.85]),along=unit([s,-.28,-.12]);
      ear(M,s>0?5:6,F(.03,.005,s*.046),along,unit(cross(along,n)),.115,.05,.28,u=>Math.sin(Math.PI*(u*.88+.1))**.8,(u,v)=>mix('#b98f72',side,clamp(v*1.3-.25)),side);
      eye(M,3,F(.068,.022,s*.051),[s,.14,.5],.0115,{iris:'#c99b30',irisR:.86,pupil:.42,shape:'bar',sclera:'#3a2a1c',rim:'#22180f',rimWidth:.2,open:1.05});
      blob(M,'skin',3,F(.233,.01,s*.012),.0045,.0028,.006,'#151010',{sides:6,rings:3,axis:GOAT.axis});
    }
    // Red collar strap around the upper neck with a brass ring for the rope.
    const cn=unit([0,.88,.48]),cs=[1,0,0],cu=cross(cn,cs),pts=[];
    for(let k=0;k<16;k++){const a=k/16*TAU;pts.push({p:add(GOAT.collar,add(scl(cs,Math.cos(a)*GOAT.collarR[0]),scl(cu,Math.sin(a)*GOAT.collarR[1]))),rx:.013,ry:.005,bone:2,color:'#a22e27',side:cn})}
    tube(M,'fabric',pts,{sides:6,loop:true});
    blob(M,'metal',2,add(GOAT.collar,scl(cu,-GOAT.collarR[1]-.006)),.011,.011,.004,'#b6923f',{sides:8,rings:4,axis:[1,0,0]});
    quadLegs(M,GOAT,[[
      [[-.2,.06,.075],[.35,.05,.07,-.01],[.85,.036,.045],[1,.032,.038]],[[-.05,.03,.036],[.35,.026,.032],[.85,.021,.025],[1,.022,.026]],[[-.08,.021,.024],[.5,.017,.018],[.92,.019,.02],[1,.02,.021]]
    ],[
      [[-.25,.07,.11],[.3,.065,.1,.01],[.75,.045,.06,.01],[1,.034,.04]],[[-.05,.034,.042,-.006],[.35,.03,.045,-.012],[.8,.019,.026,-.006],[1,.017,.022]],[[-.08,.017,.024,-.004],[.5,.016,.018],[.92,.019,.02],[1,.02,.021]]
    ]],(p,i,s)=>s?tone(leg,.95+.1*hash(p[1]*80,i,s)):tone(side,.95),(M,i,c,b,pb)=>{
      for(const x of [.011,-.011]){
        blob(M,'skin',pb,add(c,[x,-.02,.014]),.0105,.021,.024,'#27221d',{sides:8,rings:5});
        blob(M,'skin',pb,add(c,[x,.022,-.022]),.006,.008,.008,'#2b2520',{sides:6,rings:3});
      }
    });
    pipe(M,'fur',[{p:[0,.70,-.44],rx:.028,ry:.018,bone:7},{p:[0,.74,-.47],rx:.022,ry:.012,bone:7},{p:[0,.79,-.495],rx:.006,ry:.004,bone:7}],(u,ang,p)=>mix(stripe,top,.3),{sides:8});
    // The rope: one ring per world-space bone, drawn between the collar and the stake.
    const R=GOAT.map.rope,rr=.0065,base=M.size('fabric');
    R.forEach((b,i)=>{for(let k=0;k<6;k++){const a=k/6*TAU;M.fix('fabric',M.vert('fabric',[rr*Math.cos(a),rr*Math.sin(a),0],tone('#a8916a',.9+.15*((i+k)%2)),b),[Math.cos(a),Math.sin(a),0])}});
    for(let i=1;i<R.length;i++)for(let k=0;k<6;k++){const a0=base+(i-1)*6+k,a1=base+(i-1)*6+(k+1)%6;M.tri('fabric',a0,a1,a1+6);M.tri('fabric',a0,a1+6,a0+6)}
    blob(M,'fabric',R[R.length-1],[0,0,0],.016,.016,.012,'#9b845f',{sides:8,rings:4});
  };

  // --- Formosan hare: agouti coat, long black-tipped ears, long hind feet, bounding gait.
  const HARE={
    map:{count:24,body:0,neck:[1],head:2,jaw:3,ears:[4,5],lids:6,tail:[7],legs:[[8,9,10],[11,12,13],[14,15,16],[17,18,19]],paws:[20,21,22,23]},
    body:[0,.16,0],hip:[0,.17,-.09],neck:[[0,.19,.10]],head:[0,.215,.135],jaw:[0,.198,.17],ears:[[.016,.252,.15],[-.016,.252,.15]],lids:[0,.228,.168],
    tail:[[0,.17,-.165]],
    legs:[{p:[.03,.15,.10],L:[.055,.07,.03],beta:.2,dz:.01},{p:[-.03,.15,.10],L:[.055,.07,.03],beta:.2,dz:.01},
      {p:[.042,.17,-.09],L:[.075,.085,.10],beta:1.3,dz:.06},{p:[-.042,.17,-.09],L:[.075,.085,.10],beta:1.3,dz:.06}],
    pawH:.01,half:.18,r:.12,nose:.2,headY:.23,jawMax:.3,
    neckPitch:[.6],headPitch:.4,earFold:1.2,
    gaits:{walk:{off:[.0,.12,.5,.5],duty:.55,stride:.35,lift:.04,bob:0,hop:.05},trot:{off:[.0,.1,.5,.52],duty:.42,stride:.75,lift:.06,bob:0,hop:.09},run:{off:[.0,.08,.5,.54],duty:.3,stride:1.6,lift:.08,bob:0,hop:.13}},
    trotAt:.9,runAt:2.2,runPitch:.12,
    sit:{y:.24,dz:.0,pitch:-.6,fz:.0,fb:.1,hz:.04,hb:1.45},lie:{y:.12,pitch:.05,fz:.05,fb:1.4,hz:.05,hb:1.5},crouch:{y:.13,pitch:.08},rear:{y:.17,pitch:0},strain:{y:.17,pitch:0}
  };
  HARE.build=M=>{
    const top='#86694c',side='#9a8062',belly='#e8dfcf';
    const coat=(k,ang,p)=>{const up=Math.sin(ang);const c=up>-.3?mix(side,top,clamp(up)):mix(belly,side,clamp(up+1.1));return tone(c,.9+.16*hash(p[0]*140,p[1]*150,p[2]*160))};
    loft(M,'fur',0,[[-.175,.175,.135,.012],[-.165,.215,.09,.05],[-.13,.245,.07,.068],[-.08,.255,.07,.07],[-.02,.245,.075,.065],[.03,.228,.085,.058],[.07,.21,.10,.05],[.10,.198,.115,.04],[.12,.19,.13,.028],[.128,.18,.145,.006]],coat,22,2.1);
    neckFrom(M,[{p:[0,.17,.07],rx:.04,ry:.045,bone:0},{p:[0,.19,.10],rx:.034,ry:.04,bone:1},{p:[0,.21,.125],rx:.03,ry:.034,bone:2},{p:[0,.22,.14],rx:.028,ry:.03,bone:2}],coat,14);
    loft(M,'fur',2,[[.125,.235,.19,.02],[.135,.25,.18,.035],[.15,.255,.178,.040],[.165,.25,.18,.038],[.18,.24,.185,.031],[.195,.228,.19,.024],[.207,.218,.193,.017],[.214,.212,.197,.010],[.217,.206,.201,.002]],
      (k,ang,p)=>p[2]>.2&&Math.sin(ang)<.2?mix(belly,side,.4):coat(k,ang,p),18,2.1);
    loft(M,'fur',3,[[.165,.196,.186,.014],[.19,.197,.19,.011],[.207,.198,.194,.007],[.212,.198,.196,.002]],belly,8,2);
    blob(M,'skin',2,[0,.211,.2155],.0045,.003,.0025,'#9c7a74',{sides:6,rings:3});
    for(const s of [1,-1]){
      eye(M,2,[s*.029,.229,.168],[s,.12,.42],.0085,{iris:'#3b2716',irisR:.9,pupil:.5,sclera:'#24170e',rim:'#ddd0b6',rimWidth:.22,open:1.05,lidBone:6,lid:side});
      const along=unit([s*.15,1,-.35]),n=unit([s*.6,.1,1]);
      ear(M,s>0?4:5,[s*.016,.245,.15],along,unit(cross(along,n)),.11,.032,.3,u=>Math.sin(Math.PI*(u*.92+.06))**.6,(u,v)=>u>.86?'#1f1a17':mix('#caa89a',side,clamp(v*1.3-.3)),(u)=>u>.86?'#1f1a17':top);
    }
    quadLegs(M,HARE,[[
      [[-.2,.017,.022],[.5,.015,.02],[1,.011,.013]],[[-.05,.011,.013],[1,.009,.01]],[[-.1,.009,.01],[1,.009,.011]]
    ],[
      [[-.3,.035,.055],[.3,.032,.05,.008],[1,.018,.024]],[[-.05,.018,.024],[.5,.015,.02,-.004],[1,.01,.013]],[[-.1,.011,.014],[.5,.012,.013],[1,.013,.012]]
    ]],(p)=>tone(side,.95),(M,i,c,b,pb)=>paw(M,pb,c,i<2?.025:.035,i<2?.011:.014,.01,i<2?side:belly,'#b7a48a',null));
    pipe(M,'fur',[{p:[0,.165,-.16],rx:.02,ry:.018,bone:7},{p:[0,.18,-.185],rx:.018,ry:.016,bone:7},{p:[0,.19,-.2],rx:.004,ry:.004,bone:7}],(u,ang)=>Math.sin(ang)>0?'#262019':belly,{sides:8});
  };
  [DOG,CAT,GOAT,HARE].forEach(Q=>Q.J=quadJoints(Q));

  // Poses a four-legged animal from its state: body placement, gait, leg IK, neck, tail, rope.
  function poseQuad(a){
    const Q=a.Q,B=Q.map,J=Q.J,out=new Float32Array(B.count*16),root=trs(a.x,0,a.z,0,a.heading,0,a.size),w=a.pose,hip=Q.hip;
    let py=hip[1]-a.bob+(a.hopY||0),pz=hip[2],pitch=a.bodyPitch||0;
    for(const k of POSES){const W=w[k];if(!W)continue;const P=Q[k];py+=W*(P.y-hip[1]);pz+=W*(P.dz||0);pitch+=W*P.pitch}
    const rel=mul(trs(0,py,pz,pitch,0,a.lean||0),at(scl(hip,-1)));
    const Fb=mul(root,mul(rel,at(J[B.body])));out.set(Fb,B.body*16);
    for(let i=0;i<4;i++){
      const L=Q.legs[i],front=i<2,bones=B.legs[i],[l1,l2,l3]=L.L,j0=apply(rel,L.p);
      const u=((a.phase+a.legOff[i])%1+1)%1,duty=a.duty,mv=a.move;let dz,lift=0;
      if(u<duty)dz=.5-u/duty;else{const q=(u-duty)/(1-duty);dz=-.5+smooth(q);lift=Math.sin(Math.PI*q)}
      let fz=L.p[2]+L.dz+dz*duty*a.stride*mv,fy=lift*a.lift*mv,beta=L.beta+lift*(front?1.1:.6)*mv;
      for(const k of POSES){
        const W=w[k];if(!W)continue;const P=Q[k];
        const tz=front?(P.fz!=null?j0[2]+P.fz:fz):(P.hz!=null?hip[2]+P.hz:fz+(P.hdz||0));
        fz=lerp(fz,tz,W);beta=lerp(beta,front?(P.fb??beta):(P.hb??beta),W);fy=lerp(fy,front?(P.fy||0):0,W);
      }
      if(i===0&&a.paw){fy=lerp(fy,.17*Q.legs[0].p[1],a.paw);fz+=.09*a.paw*Q.half;beta=lerp(beta,1.2,a.paw)}
      const top=[j0[0],fy+Q.pawH,fz],ank=[j0[0],top[1]+l3*Math.cos(beta),top[2]-l3*Math.sin(beta)];
      const [t1,t2,k]=ik2(j0,ank,l1,l2,front?1:-1);
      const e2=[k[0],k[1]-l2*Math.cos(t2),k[2]-l2*Math.sin(t2)],t3=Math.atan2(-(top[2]-e2[2]),-(top[1]-e2[1]));
      const e3=[e2[0],e2[1]-l3*Math.cos(t3),e2[2]-l3*Math.sin(t3)];
      out.set(mul(root,at(j0,t1)),bones[0]*16);out.set(mul(root,at(k,t2)),bones[1]*16);out.set(mul(root,at(e2,t3)),bones[2]*16);
      if(B.paws)out.set(mul(root,at(e3,-.6*lift*mv)),B.paws[i]*16);
    }
    // The neck and head keep the gaze level when the body pitches, then add grazing and looking.
    let F=Fb,pj=J[B.body];const nk=B.neck.length,level=-pitch*.85;
    B.neck.forEach((b,k)=>{const j=J[b];F=mul(F,trs(j[0]-pj[0],j[1]-pj[1],j[2]-pj[2],(Q.neckPitch[k]||0)*a.graze+(level+a.lookPitch*.5-(a.reach||0)*.35)/nk,a.lookYaw*.55/nk,0));out.set(F,b*16);pj=j});
    const jh=J[B.head],Fh=mul(F,trs(jh[0]-pj[0],jh[1]-pj[1],jh[2]-pj[2],Q.headPitch*a.graze+a.lookPitch*.5+(a.nod||0)+(a.reach||0)*.2,a.lookYaw*.45,a.tilt||0));out.set(Fh,B.head*16);
    out.set(mul(Fh,at(sub(J[B.jaw],jh),a.jaw*Q.jawMax)),B.jaw*16);
    B.ears.forEach((b,k)=>{const s=k?-1:1,j=J[b];out.set(mul(Fh,trs(j[0]-jh[0],j[1]-jh[1],j[2]-jh[2],-Q.earFold*a.earBack+(a.earFlick*(k?.6:1)),s*.25*a.earBack,s*.5*a.earBack)),b*16)});
    if(B.lids!=null){const m=mul(Fh,at(sub(J[B.lids],jh)));out.set(a.blink?m:hide(m),B.lids*16)}
    let Ft=Fb,pt=J[B.body];
    B.tail.forEach((b,k)=>{const j=J[b];Ft=mul(Ft,trs(j[0]-pt[0],j[1]-pt[1],j[2]-pt[2],k?a.tailCurl:a.tailLift,a.tailWag*Math.sin(a.wagPhase-k*.8)*(k?1:.6),0));out.set(Ft,b*16);pt=j});
    if(B.rope){
      const C=apply(out.subarray(B.neck[1]*16,B.neck[1]*16+16),sub(Q.ropeStart,J[B.neck[1]])),K=[a.tether.x,.21,a.tether.z];
      const chord=Math.hypot(...sub(K,C)),sag=chord<a.ropeLen?Math.sqrt(3*chord*(a.ropeLen-chord)/8):0,n=B.rope.length,pts=[];
      for(let i=0;i<n;i++){const u=i/(n-1),p=mid(C,K,u);p[1]=Math.max(.007,p[1]-4*sag*u*(1-u));pts.push(p)}
      for(let i=0;i<n;i++){
        const t=unit(sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)])),x=unit(Math.abs(t[1])>.95?cross([1,0,0],t):cross([0,1,0],t)),y=cross(t,x);
        out.set([x[0],x[1],x[2],0,y[0],y[1],y[2],0,t[0],t[1],t[2],0,pts[i][0],pts[i][1],pts[i][2],1],B.rope[i]*16);
      }
      a.collarAt=C;
    }
    return out;
  }

  // ---------- Birds ----------
  // Bones: body, three neck bones, head, lower bill, tail, folded wings, spread arms and hands,
  // and per leg the drumstick, the tarsus and the toes. The folded and the spread wings are
  // separate pieces; the pair not in use is shrunk to a point.
  const BM={count:19,neck:[1,2,3],head:4,jaw:5,tail:6,fold:[7,8],arm:[9,10],hand:[11,12],legs:[[13,14,15],[16,17,18]]};
  const mirror=(p,s)=>[p[0]*s,p[1],p[2]];
  function birdJoints(S){
    const J=[];
    J[0]=[0,S.hip[1],S.hip[2]];S.neckJ.forEach((p,k)=>J[1+k]=p);J[4]=S.headJ;J[5]=S.jawJ;J[6]=S.tailJ;
    const wrist=add(S.shoulder,[S.arm,0,S.wristZ]);
    [1,-1].forEach((s,i)=>{
      J[7+i]=mirror(S.shoulder,s);J[9+i]=mirror(S.shoulder,s);J[11+i]=mirror(wrist,s);
      const p=[s*S.hip[0],S.hip[1],S.hip[2]];J[13+3*i]=p;J[14+3*i]=[p[0],p[1]-S.L[0],p[2]];J[15+3*i]=[p[0],p[1]-S.L[0]-S.L[1],p[2]];
    });
    return J;
  }
  // Feathers read as fine irregular tone rather than flat paint.
  const plume=(c,p,k=.07)=>tone(c,1-k/2+k*hash(p[0]*211,p[1]*223,p[2]*227));
  function buildBird(M,S){
    const C=S.colors;
    loft(M,'feather',0,S.rows,(k,ang,p)=>plume(C.body(p,Math.sin(ang)),p),18,2.1);
    pipe(M,'feather',S.neck,(u,ang,p)=>plume(C.neck(p,u),p),{sides:14,steps:3});
    const H=S.head;
    blob(M,'feather',4,H.c,H.rx,H.ry,H.rz,(k,ang,p)=>plume(C.head(sub(p,H.c),H,p),p,.05),{sides:16,rings:9});
    // Upper bill on the head, lower bill on its own bone so the bird can call and gape.
    const Bq=S.bill,b0=[0,Bq.y,Bq.z],tip=add(b0,[0,-Bq.droop,Bq.len]);
    pipe(M,'skin',[{p:add(b0,[0,Bq.h*.2,-Bq.len*.12]),rx:Bq.w,ry:Bq.h*.42,bone:4},{p:add(mid(b0,tip,.5),[0,Bq.h*.1,0]),rx:Bq.w*.62,ry:Bq.h*.28,bone:4},
      {p:add(tip,[0,(Bq.hook||0),0]),rx:Bq.w*.05,ry:Bq.h*.05,bone:4}],(u,ang,p)=>C.bill(u,1,p),{sides:10,steps:3});
    pipe(M,'skin',[{p:add(b0,[0,-Bq.h*.24,-Bq.len*.12]),rx:Bq.w*.9,ry:Bq.h*.26,bone:5},{p:add(mid(b0,tip,.5),[0,-Bq.h*.2,0]),rx:Bq.w*.58,ry:Bq.h*.18,bone:5},
      {p:add(tip,[0,-Bq.h*.1,-Bq.len*.04]),rx:Bq.w*.05,ry:Bq.h*.04,bone:5}],(u,ang,p)=>C.bill(u,0,p),{sides:10,steps:3});
    const E=S.eye;
    for(const s of [1,-1])eye(M,4,mirror(E.c,s),mirror(E.dir,s),E.r,{iris:E.iris,irisR:.92,pupil:E.pupil||.45,small:E.r<.004,sclera:E.iris,rim:E.ring||C.lid||'#2a2420',rimWidth:E.ringW||.14,rimMat:'skin',open:1.12});
    // Tail: a shallow roof of feathers.
    const T=S.tail;
    plate(M,'feather',6,(u,v)=>{const x=v*2-1,w=lerp(T.w0,T.w1,u);return [x*w*(1-(T.round||0)*u*u*x*x*.3),lerp(T.y0,T.y1,u)-(T.vee||0)*Math.abs(x)*u+(T.arch||0)*Math.sin(Math.PI*u),lerp(T.z0,T.z1,u)+(T.round||0)*w*.3*(1-x*x)*u]},
      4,6,(u,v,q)=>plume(C.tail(u,v),q),(u,v,q)=>plume(C.tail(u,v),q),T.th||.003);
    // Folded wings lie along the body's flanks.
    const Fo=S.fold;
    [1,-1].forEach((s,i)=>plate(M,'feather',7+i,(u,v)=>{
      const p=mid(Fo.a,Fo.b,u),h=lerp(Fo.h0,Fo.h1,u**1.3);
      // The upper edge curls in over the back so the closed wing hugs the body.
      const curl=v<.3?1-.5*((.3-v)/.3)**2:1;
      return [s*(p[0]+Fo.bulge*Math.sin(Math.PI*Math.min(1,u*1.3))*(1-v*.5)-(v-.3)**2*Fo.bulge*.6)*curl,p[1]+h*(.24-v),p[2]-(Fo.tuck||0)*v*v];
    },10,5,(u,v,q)=>plume(C.fold(u,v),q,.06),(u,v,q)=>plume(C.fold(u,v),q,.06),.004));
    // Spread wings: arm from the shoulder to the wrist and hand from the wrist to the tip.
    const G=S.wing,sh=S.shoulder,wr=add(sh,[S.arm,0,S.wristZ]);
    [1,-1].forEach((s,i)=>{
      const top=part=>(u,v,q)=>plume(C.wing(u,v,part,1),q,.05),under=part=>(u,v,q)=>plume(C.wing(u,v,part,0),q,.05);
      const arm=(u,v)=>{const c=lerp(G.c0,G.c1,u),lead=lerp(sh[2]+G.lead0,wr[2]+G.lead1,u);return [s*lerp(sh[0]-.004,wr[0],u),sh[1]+G.camber*c*Math.sin(Math.PI*v)*(1-v*.4),lead-v*c]};
      const hand=(u,v)=>{const c=lerp(G.c1,G.c2,u**(G.tipPow||1)),x=v*2-1,lead=wr[2]+G.lead1-G.sweep*u*u;
        return [s*(wr[0]+S.hand*u*(1-(G.round||0)*x*x*u**4*.3)),sh[1]+G.camber*c*Math.sin(Math.PI*v)*(1-u*.6)-G.droop*u*u,lead-v*c+(G.round||0)*c*.2*u**3]};
      plate(M,'feather',9+i,arm,5,5,s>0?top('arm'):under('arm'),s>0?under('arm'):top('arm'),.004);
      plate(M,'feather',11+i,hand,9,5,s>0?top('hand'):under('hand'),s>0?under('hand'):top('hand'),.003);
    });
    // Legs: a feathered drumstick, a scaled tarsus, three toes forward and one back.
    [1,-1].forEach((s,i)=>{
      const [b0,b1,b2]=BM.legs[i],k=[s*S.hip[0],S.hip[1],S.hip[2]],an=[k[0],k[1]-S.L[0],k[2]],ft=[k[0],k[1]-S.L[0]-S.L[1],k[2]];
      pipe(M,'feather',[{p:add(k,[0,.15*S.L[0],0]),rx:S.thigh[0],ry:S.thigh[0]*1.15,bone:b0},{p:mid(k,an,S.bare),rx:S.thigh[1],ry:S.thigh[1]*1.1,bone:b0},{p:mid(k,an,S.bare+.04),rx:S.legR*1.12,ry:S.legR*1.12,bone:b0}],
        (u,ang,p)=>plume(C.thigh(p),p),{sides:10,steps:2});
      if(S.bare<.95)pipe(M,'skin',[{p:mid(k,an,S.bare),rx:S.legR*1.12,ry:S.legR*1.12,bone:b0},{p:an,rx:S.legR*1.05,ry:S.legR*1.05,bone:b0}],C.leg,{sides:8,steps:1});
      blob(M,'skin',b1,an,S.legR*1.25,S.legR*1.25,S.legR*1.3,C.leg,{sides:8,rings:4});
      pipe(M,'skin',[{p:an,rx:S.legR,ry:S.legR*1.15,bone:b1},{p:mid(an,ft,.5),rx:S.legR*.86,ry:S.legR,bone:b1},{p:ft,rx:S.legR*.95,ry:S.legR,bone:b1}],(u,ang,p)=>tone(C.leg,.92+.1*(Math.floor(u*14)%2)),{sides:8,steps:2});
      const toe=(a,len,back)=>{
        const d=[Math.sin(a),0,Math.cos(a)],r=S.toeR,pts=[0,.35,.7,1].map(t=>add(ft,add(scl(d,len*t),[0,-r*.15*t*t+(back?r*.2*t:0),0])));
        pipe(M,'skin',pts.map((p,j)=>({p,rx:r*(1-.35*j/3),ry:r*(1-.4*j/3),bone:b2})),C.feet||C.leg,{sides:7,steps:2});
        blob(M,'skin',b2,add(ft,scl(d,len*1.06)),r*.42,r*.42,r*.6,'#1b1714',{sides:6,rings:3,axis:d});
        return pts[3];
      };
      const tips=[-.48,0,.48].map(a=>toe(s*(a<0?a*1.05:a),S.toeLen*(a?.82:1),false));toe(Math.PI+s*.12,S.toeLen*.45,true);
      if(S.web)for(const j of [0,1])plate(M,'skin',b2,(u,v)=>{const e=mid(tips[j],tips[j+1],v),q=mid(ft,e,u*(1-.25*Math.sin(Math.PI*v)));return [q[0],ft[1]-S.toeR*.2,q[2]]},3,3,C.feet||C.leg,C.feet||C.leg,.0015);
    });
    S.extra?.(M);
  }
  // Fine feather bars along a patch: k bars across, each about `w` wide.
  const bars=(t,k,w=.35)=>((t*k)%1)<w;

  // Eurasian tree sparrow: chestnut cap, white cheek with a black spot, black bib, streaked back.
  const SPARROW={
    hip:[.011,.035,.002],L:[.021,.018],legR:.0012,toeLen:.0115,toeR:.001,thigh:[.008,.004],bare:.6,
    rows:[[-.042,.058,.047,.005],[-.033,.064,.036,.016],[-.02,.069,.028,.025],[-.006,.072,.024,.03],[.008,.073,.024,.031],[.02,.073,.028,.029],[.03,.071,.035,.024],[.037,.068,.044,.017],[.041,.064,.052,.008]],
    neck:[{p:[0,.06,.024],rx:.018,ry:.018,bone:1},{p:[0,.068,.031],rx:.0158,ry:.0158,bone:2},{p:[0,.075,.036],rx:.0148,ry:.0148,bone:3},{p:[0,.079,.04],rx:.014,ry:.014,bone:4}],
    neckJ:[[0,.062,.026],[0,.067,.031],[0,.072,.035]],headJ:[0,.076,.038],head:{c:[0,.081,.043],rx:.0146,ry:.0142,rz:.0165},jawJ:[0,.0775,.055],
    bill:{y:.0792,z:.0575,len:.0115,h:.0088,w:.0042,droop:.0028},eye:{c:[.0117,.0838,.049],dir:[1,.1,.42],r:.0034,iris:'#2a1c13',pupil:.55},
    tail:{y0:.06,y1:.05,z0:-.036,z1:-.08,w0:.008,w1:.0165,vee:.002},tailJ:[0,.06,-.036],
    shoulder:[.02,.067,.02],arm:.036,wristZ:-.004,hand:.056,wing:{c0:.042,c1:.042,c2:.022,lead0:.004,lead1:.002,sweep:.018,camber:.07,round:.4,droop:.004},
    fold:{a:[.025,.068,.024],b:[.015,.063,-.054],h0:.027,h1:.007,bulge:.007},
    tuck:[.016,-.008],curl:1.1,crouch:.008,height:.085,peck:{body:.5,neck:[.35,.3,.2],head:.55},
    gait:{duty:.42,stride:.07,lift:.014,hop:.016},hop:true,walk:.32,
    flush:2.6,offer:4,cruise:2.2,flySpeed:4.6,flapRate:13,flapAmp:.95,flapBias:.15,glide:.25,dihedral:.1,land:[4,8],range:14,call:'sparrow',
    rests:['peck','peck','look','preen'],pause:[1.5,4],go:.55,roam:1.6
  };
  {
    const chest='#7b3b1e',back='#8d6643',streak='#2c2118',buff='#cdc2ad',white='#ebe6da',black='#1c1916';
    SPARROW.colors={
      body:(p,up)=>{
        if(up>.25){const s=field(p,420,3);return s>.45?streak:mix(back,'#a27a52',clamp(s+.3))}
        if(p[2]>.028&&Math.abs(p[0])<.008&&p[1]>.05)return black;
        return mix(buff,'#dcd5c6',clamp(-up));
      },
      neck:(p,u)=>{const rel=p[2]-.03;if(rel>0&&p[1]<.075)return Math.abs(p[0])<.009?black:white;return p[1]>.074?chest:mix(white,buff,.4)},
      head:(r,H)=>{
        const x=Math.abs(r[0])/H.rx,y=r[1]/H.ry,z=r[2]/H.rz;
        if(y>.3&&!(z>.75&&y<.6))return chest;
        if(z>.55&&y<-.15&&x<.55)return black;
        if(z>.7&&y<.35&&x>.35)return black;
        if(x>.45){if(z>-.45&&z<.15&&y>-.55&&y<-.05)return black;return white}
        return y<-.2?black:white;
      },
      bill:()=>'#1e1b18',
      tail:(u,v)=>Math.abs(v-.5)<.18?'#4b3424':'#6e4c30',
      fold:(u,v)=>{
        if(u>.68)return mix('#3a2a1e','#6b4b30',clamp(v*1.4-.2));
        if(Math.abs(u-.3)<.035||Math.abs(u-.5)<.03)return '#e9e1cf';
        return bars(v,3,.45)?'#2e2219':mix('#8d5a33','#a8794b',v);
      },
      wing:(u,v,part,top)=>top?(part==='hand'?(v>.7?'#5b4430':'#3d2c1f'):(v<.3?'#8d5a33':bars(u,4,.4)?'#2e2219':'#7b5a3c')):mix('#cfc6b6','#a49a89',v),
      thigh:()=>buff,leg:'#a88a72',lid:'#3a2c22'
    };
  }
  // Village hens and a rooster, the red jungle-fowl type kept loose around Taiwanese farmhouses.
  function chickenSpec(rooster){
    const S={
      hip:[.046,.19,-.005],L:[.11,.092],legR:.0078,toeLen:.052,toeR:.0058,thigh:[.04,.02],bare:.66,
      rows:[[-.185,.335,.28,.012],[-.165,.355,.215,.055],[-.125,.365,.18,.08],[-.065,.36,.16,.094],[0,.352,.155,.1],[.05,.346,.16,.097],[.09,.341,.18,.088],[.125,.336,.21,.07],[.15,.328,.25,.045],[.165,.318,.285,.014]],
      neck:[{p:[0,.31,.11],rx:.058,ry:.06,bone:1},{p:[0,.35,.128],rx:.045,ry:.046,bone:1},{p:[0,.385,.143],rx:.034,ry:.035,bone:2},{p:[0,.41,.153],rx:.028,ry:.03,bone:3},{p:[0,.428,.16],rx:.023,ry:.025,bone:4}],
      neckJ:[[0,.33,.12],[0,.368,.136],[0,.4,.149]],headJ:[0,.42,.156],head:{c:[0,.433,.168],rx:.021,ry:.025,rz:.03},jawJ:[0,.425,.188],
      bill:{y:.431,z:.19,len:.027,h:.016,w:.0085,droop:.009,hook:-.002},eye:{c:[.0172,.441,.176],dir:[1,.12,.36],r:.0062,iris:'#d37d1a',pupil:.38},
      tail:rooster?{y0:.34,y1:.5,z0:-.16,z1:-.25,w0:.025,w1:.05,vee:.035,th:.004}:{y0:.335,y1:.45,z0:-.16,z1:-.235,w0:.028,w1:.052,vee:.03,th:.004},tailJ:[0,.335,-.155],
      shoulder:[.076,.322,.08],arm:.13,wristZ:-.012,hand:.15,wing:{c0:.13,c1:.13,c2:.075,lead0:.012,lead1:0,sweep:.03,camber:.06,round:.5,droop:.01},
      fold:{a:[.09,.335,.09],b:[.07,.3,-.155],h0:.11,h1:.055,bulge:.02,tuck:.01},
      tuck:[.2,-.02],curl:.9,crouch:.035,height:.45,peck:{body:.42,neck:[.7,.55,.35],head:.55},
      gait:{duty:.62,stride:.24,lift:.045},walk:.42,runSpeed:3.2,
      flush:2.6,offer:3.5,flapRate:9,flapAmp:.75,flapBias:.2,range:9,call:'bird',scatter:true,
      rests:['peck','peck','peck','look','scratch','preen'],pause:[1,3.5],go:.5,roam:2.2,bob:.03
    };
    const red='#b91f1b',comb='#c72a22';
    S.colors=rooster?{
      body:(p,up)=>up>.2?(p[2]<-.09?mix('#8c3016','#b5541f',clamp(field(p,60,1)*.5+.5)):mix('#7d2914','#9d3a18',clamp(field(p,70,2)*.5+.5))):up<-.1||p[2]>.11?'#1d1915':'#2b2019',
      neck:(p,u)=>mix('#c97f22','#e5a63a',clamp(u+field(p,120,4)*.25)),
      head:(r,H)=>r[2]>H.rz*.2&&r[1]<-H.ry*.25?red:Math.abs(r[0])>H.rx*.75&&r[1]<0&&r[2]<H.rz*.2?red:'#d48d2c',
      bill:(u,upper)=>mix('#d9b46c','#b08a4c',u*.6),
      tail:(u,v)=>mix('#16201c','#24362c',clamp(field([u,v,0],9,1)*.5+.5)),
      fold:(u,v)=>u>.62?(v>.5?'#2a2018':'#6b3a1c'):v<.35?'#7d2914':Math.abs(v-.55)<.09?'#1f3a2e':'#5a2412',
      wing:(u,v,part,top)=>top?(part==='hand'?(v>.25?'#3a2a1c':'#5a2412'):(v<.4?'#7d2914':'#2a2018')):'#3b302a',
      thigh:()=>'#231c17',leg:'#c9a93f',lid:'#c0392b'
    }:{
      body:(p,up)=>{const base=up>.1?'#8f5225':up<-.2||p[2]>.1?'#b07040':'#9d5d2c',s=field(p,90,1);return s>.75?'#5a3016':mix(base,'#a96a36',clamp(s*.4+.3))},
      neck:(p,u)=>{const s=field(p,140,3);return s>.55?'#5c3517':mix('#b5772f','#c98d3d',clamp(u))},
      head:(r,H)=>r[2]>H.rz*.3&&r[1]<-H.ry*.3?red:Math.abs(r[0])>H.rx*.8&&r[1]<0&&r[2]<H.rz*.2?red:'#a9692c',
      bill:(u,upper)=>mix('#cfae74','#a88651',u*.6),
      tail:(u,v)=>mix('#2a1d16','#4a2e1c',clamp(field([u,v,0],9,1)*.5+.4)),
      fold:(u,v)=>u>.62?(v>.4?'#3b2716':'#7a4520'):bars(u,6,.3)?'#5e3417':'#8f5225',
      wing:(u,v,part,top)=>top?(part==='hand'?(v>.3?'#3b2716':'#7a4520'):(bars(u,4,.3)?'#5e3417':'#8f5225')):'#b07a4c',
      thigh:()=>'#9d5d2c',leg:'#cfae45',lid:'#b03526'
    };
    S.extra=M=>{
      // Comb, wattles and earlobes; the rooster's are larger and he carries arched sickle feathers.
      const k=rooster?1:.55,pts=rooster?5:4;
      plate(M,'skin',4,(u,v)=>{const z=lerp(.142,.19,u),top=.452+.026*k*(.55+.45*Math.abs(Math.sin(Math.PI*u*pts)))*Math.sin(Math.PI*(.1+u*.85));return [0,lerp(.447,top,v),z]},pts*4,3,comb,comb,.006*k+.002);
      for(const s of [1,-1]){
        blob(M,'skin',5,[s*.0055,.403-.006*k,.19],.0055*k+.002,.012*k+.003,.0085*k+.002,red,{sides:8,rings:5});
        blob(M,'skin',4,[s*.0195,.428,.158],.003,.0075*k+.002,.006,rooster?red:'#d4d0c4',{sides:6,rings:4,axis:[1,0,0]});
      }
      if(rooster)for(const [x,h,len] of [[0,.13,.21],[.015,.1,.17],[-.015,.11,.18]])
        pipe(M,'feather',[{p:[x,.36,-.15],rx:.01,ry:.003,bone:6},{p:[x,.4+h*.6,-.2],rx:.013,ry:.003,bone:6},{p:[x*1.4,.36+h,-.15-len*.6],rx:.011,ry:.003,bone:6},{p:[x*1.6,.3+h*.4,-.15-len],rx:.002,ry:.002,bone:6}],
          (u)=>mix('#14201b','#2a4334',Math.sin(u*9)*.5+.5),{sides:6,steps:4});
    };
    if(rooster){S.neck[0].rx=.062;S.neck[1].rx=.048;S.height=.55}
    return S;
  }
  // Little egret: white plumes, black dagger bill, yellow lores and feet on black legs, S neck.
  const EGRET={wader:true,
    hip:[.029,.322,-.03],L:[.158,.15],legR:.0046,toeLen:.064,toeR:.0036,thigh:[.026,.0085],bare:.42,
    rows:[[-.21,.348,.328,.01],[-.18,.362,.308,.035],[-.13,.38,.297,.052],[-.07,.398,.296,.06],[-.01,.414,.305,.06],[.04,.428,.32,.055],[.075,.438,.34,.044],[.098,.443,.365,.03],[.11,.443,.395,.012]],
    neck:[{p:[0,.41,.075],rx:.03,ry:.034,bone:1},{p:[0,.445,.097],rx:.021,ry:.023,bone:1},{p:[0,.48,.1],rx:.017,ry:.018,bone:2},{p:[0,.51,.088],rx:.0155,ry:.016,bone:2},
      {p:[0,.538,.088],rx:.0155,ry:.0155,bone:3},{p:[0,.56,.104],rx:.0158,ry:.016,bone:3},{p:[0,.572,.122],rx:.016,ry:.017,bone:4}],
    neckJ:[[0,.425,.088],[0,.49,.097],[0,.535,.087]],headJ:[0,.566,.112],head:{c:[0,.578,.136],rx:.0158,ry:.0185,rz:.027},jawJ:[0,.573,.158],
    bill:{y:.5775,z:.157,len:.086,h:.0132,w:.0056,droop:.01},eye:{c:[.0126,.585,.147],dir:[1,.12,.42],r:.0042,iris:'#efcd2c',pupil:.42},
    tail:{y0:.338,y1:.322,z0:-.2,z1:-.255,w0:.028,w1:.04,round:1},tailJ:[0,.338,-.2],
    shoulder:[.052,.418,.06],arm:.2,wristZ:-.02,hand:.26,wing:{c0:.2,c1:.18,c2:.1,lead0:.015,lead1:0,sweep:.04,camber:.06,round:.8,droop:.02},
    fold:{a:[.056,.41,.07],b:[.03,.348,-.2],h0:.085,h1:.028,bulge:.014},
    tuck:[.33,-.44],trail:true,curl:.5,crouch:.05,height:.6,peck:{body:.3,neck:[.9,-.5,.9],head:.45},
    gait:{duty:.66,stride:.34,lift:.05},walk:.28,
    flush:6.2,offer:7.5,cruise:3.4,flySpeed:4.2,flapRate:3.2,flapAmp:.85,flapBias:.05,glide:.35,dihedral:-.04,land:[10,18],range:26,call:'bird',
    rests:['look','stalk','strike','look','preen'],pause:[2,5],go:.4,roam:2.4,bob:.035
  };
  {
    const white='#f3f2ec',shade='#e4e3dc';
    EGRET.colors={
      body:(p,up)=>mix(shade,white,clamp(up+.6)),neck:()=>white,
      head:(r,H)=>r[2]>H.rz*.55&&r[1]>-H.ry*.35&&r[1]<H.ry*.35&&Math.abs(r[0])>H.rx*.3?'#b8c25e':white,
      bill:(u,upper)=>u<.12&&upper?'#3b3a2a':'#161513',tail:()=>white,fold:(u,v)=>mix(white,shade,v*.6),wing:(u,v,part,top)=>top?white:shade,
      thigh:()=>white,leg:'#171716',feet:'#d6be37',lid:'#c9c26a'
    };
    EGRET.extra=M=>{
      // Two long nape plumes.
      for(const x of [.004,-.004])pipe(M,'feather',[{p:[x,.588,.12],rx:.002,ry:.002,bone:4},{p:[x*1.5,.585,.08],rx:.0018,ry:.0018,bone:4},{p:[x*2,.565,.035],rx:.0008,ry:.0008,bone:4}],'#f6f5f0',{sides:5,steps:3});
    };
  }
  // Black-tailed gull: white head and body, dark gray mantle, black tail band, red-and-black bill tip.
  const GULL={
    hip:[.035,.14,-.015],L:[.082,.066],legR:.0056,toeLen:.047,toeR:.0046,thigh:[.024,.012],bare:.55,web:true,
    rows:[[-.2,.238,.218,.01],[-.17,.248,.192,.04],[-.11,.257,.166,.062],[-.04,.262,.146,.072],[.03,.262,.146,.072],[.08,.257,.156,.065],[.115,.252,.176,.05],[.14,.247,.2,.03],[.152,.242,.218,.01]],
    neck:[{p:[0,.225,.11],rx:.046,ry:.05,bone:1},{p:[0,.252,.13],rx:.036,ry:.04,bone:2},{p:[0,.276,.145],rx:.029,ry:.032,bone:3},{p:[0,.296,.158],rx:.026,ry:.028,bone:4}],
    neckJ:[[0,.235,.12],[0,.26,.135],[0,.28,.148]],headJ:[0,.295,.155],head:{c:[0,.304,.168],rx:.026,ry:.028,rz:.036},jawJ:[0,.294,.2],
    bill:{y:.3,z:.199,len:.05,h:.0165,w:.0072,droop:.002,hook:-.0045},eye:{c:[.0205,.313,.184],dir:[1,.1,.3],r:.0052,iris:'#ece2a4',pupil:.34,ring:'#c23a2e',ringW:.32},
    tail:{y0:.238,y1:.23,z0:-.18,z1:-.27,w0:.034,w1:.055},tailJ:[0,.238,-.18],
    shoulder:[.06,.248,.07],arm:.26,wristZ:-.02,hand:.33,wing:{c0:.17,c1:.15,c2:.035,lead0:.02,lead1:.005,sweep:.13,camber:.05,round:.15,droop:.01,tipPow:.8},
    fold:{a:[.068,.25,.09],b:[.024,.238,-.3],h0:.085,h1:.016,bulge:.013},
    tuck:[.17,-.08],curl:1,crouch:.03,height:.32,peck:{body:.45,neck:[.4,.35,.3],head:.5},
    gait:{duty:.62,stride:.2,lift:.03},walk:.38,
    flush:4.2,offer:5.5,cruise:4.5,flySpeed:6.2,flapRate:3.4,flapAmp:.7,flapBias:.1,glide:.6,dihedral:.12,land:[9,16],range:24,call:'gull',
    rests:['look','look','peck','preen'],pause:[2,6],go:.35,roam:2.6
  };
  {
    const white='#f2f1ec',mantle='#5d656d',black='#1b1b1c';
    GULL.colors={
      body:(p,up)=>up>.45&&p[2]<.09?mantle:mix('#dedcd6',white,clamp(up+.7)),neck:()=>white,head:()=>white,
      bill:(u,upper,p)=>u>.9?'#c8362a':u>.74?(upper?'#1c1a18':'#1c1a18'):u>.62&&!upper?'#c8362a':'#e1c33b',
      tail:(u,v)=>u>.55&&u<.9?black:white,
      fold:(u,v)=>u>.66?(Math.abs(u-.93)<.025&&v<.5?white:black):v>.82?white:mantle,
      wing:(u,v,part,top)=>part==='hand'?(u>.45?(u>.92&&v<.4?white:black):top?(v>.85?white:mantle):'#c9ccd0'):top?(v>.82?white:mantle):(v>.8?'#d7d9dc':white),
      thigh:()=>white,leg:'#d8c23f',lid:'#c23a2e'
    };
  }
  [SPARROW,EGRET,GULL].forEach(S=>S.J=birdJoints(S));
  const HEN=chickenSpec(false),ROOSTER=chickenSpec(true);HEN.J=birdJoints(HEN);ROOSTER.J=birdJoints(ROOSTER);

  function poseBird(a){
    const S=a.S,J=S.J,out=new Float32Array(BM.count*16),root=trs(a.x,a.y,a.z,0,a.heading,0,1),hip=J[0];
    const py=hip[1]-a.crouch*S.crouch+a.hopY,pitch=a.pitch,rel=mul(trs(0,py,hip[2],pitch,0,a.roll),at(scl(hip,-1)));
    const Fb=mul(root,mul(rel,at(hip)));out.set(Fb,0);
    for(let i=0;i<2;i++){
      const s=i?-1:1,bones=BM.legs[i],[l1,l2]=S.L,Lp=[s*S.hip[0],S.hip[1],S.hip[2]],j0=apply(rel,Lp);
      const u=((a.phase+(S.hop?0:i*.5))%1+1)%1,duty=a.duty,mv=a.move;let dz,lift=0;
      if(u<duty)dz=.5-u/duty;else{const q=(u-duty)/(1-duty);dz=-.5+smooth(q);lift=Math.sin(Math.PI*q)}
      const stance=a.stance||0;
      const ground=[0,S.toeR+lift*a.lift*mv,Lp[2]+.006+dz*duty*a.stride*mv+(i?-1:1)*stance];
      const tuck=apply(rel,[Lp[0],S.tuck[0],S.tuck[1]]),foot=mid(ground,tuck,a.air);
      if(a.scratch&&i===0){foot[2]+=-.06*a.scratch*Math.max(0,Math.sin(clock*9));foot[1]+=.02*a.scratch*Math.max(0,Math.cos(clock*9))}
      const [t1,t2,k]=ik2(j0,foot,l1,l2,1),e2=[k[0],k[1]-l2*Math.cos(t2),k[2]-l2*Math.sin(t2)];
      out.set(mul(root,at(j0,t1)),bones[0]*16);out.set(mul(root,at(k,t2)),bones[1]*16);
      out.set(mul(root,at(e2,a.air*(S.curl+pitch)-lift*.6*mv*(1-a.air))),bones[2]*16);
    }
    let F=Fb,pj=hip;
    BM.neck.forEach((b,k)=>{const j=J[b];F=mul(F,trs(j[0]-pj[0],j[1]-pj[1],j[2]-pj[2],a.neckP[k]+(k?a.lookPitch*.25:-pitch*.6),a.lookYaw*(k?.3:.2),0));out.set(F,b*16);pj=j});
    const jh=J[BM.head],Fh=mul(F,trs(jh[0]-pj[0],jh[1]-pj[1],jh[2]-pj[2]+a.bob,a.headP+a.lookPitch*.5-pitch*.4,a.lookYaw*.4,a.tilt));out.set(Fh,BM.head*16);
    out.set(mul(Fh,at(sub(J[BM.jaw],jh),a.jaw*.45)),BM.jaw*16);
    out.set(stretchX(mul(Fb,at(sub(J[BM.tail],hip),a.tailP)),1+.7*a.fan),BM.tail*16);
    const spread=a.sp>.1;
    [1,-1].forEach((s,i)=>{
      const fold=mul(Fb,at(sub(J[7+i],hip),0,0,s*a.droop));out.set(spread?hide(fold):fold,(7+i)*16);
      const arm=mul(Fb,trs(...sub(J[9+i],hip),0,s*((1-a.sp)*1.35+a.wingFwd),s*(a.flap-(1-a.sp)*1.2))),hand=mul(arm,trs(...sub(J[11+i],J[9+i]),0,s*(1-a.sp)*1.7,s*a.handA));
      out.set(spread?arm:hide(arm),(9+i)*16);out.set(spread?hand:hide(hand),(11+i)*16);
    });
    return out;
  }
  // Eases a bird's pose toward its brain's wishes and advances its walking or hopping gait.
  function animateBird(a,dt){
    const S=a.S,W=a.want,v=a.dTravel/Math.max(dt,1e-4);
    a.vel=ease(a.vel,v,10,dt);
    a.duty=S.gait.duty;a.lift=S.gait.lift;a.stride=S.gait.stride*(W.run?2.2:1);
    a.phase+=(a.dTravel+a.dTurn*S.hip[0]*2)/a.stride;
    a.move=ease(a.move,clamp((v+a.dTurn/Math.max(dt,1e-4)*S.hip[0]*2)/(.08*S.height)),12,dt);
    const hopping=S.hop?S.gait.hop*a.move*Math.max(0,Math.sin(Math.PI*clamp((((a.phase%1)+1)%1-a.duty)/(1-a.duty)))):0;
    if(a.mode!=='fly')a.hopY=hopping+(W.hopY||0);
    const P=W.peck||0,pk=S.peck;
    const air=a.mode==='fly'||a.mode==='soar';
    const neck=W.neck||[0,0,0];
    for(let k=0;k<3;k++)a.neckP[k]=ease(a.neckP[k],neck[k]+pk.neck[k]*P,W.fast?18:9,dt);
    a.headP=ease(a.headP,(W.head||0)+pk.head*P,W.fast?18:9,dt);
    if(!air)a.pitch=ease(a.pitch,(W.pitch||0)+pk.body*P,W.fast?16:8,dt);
    a.crouch=ease(a.crouch,W.crouch||0,10,dt);a.tilt=ease(a.tilt,W.tilt||0,6,dt);a.fan=ease(a.fan,W.fan||0,6,dt);
    a.tailP=ease(a.tailP,W.tail||0,6,dt);a.droop=ease(a.droop,W.droop||0,8,dt);a.scratch=ease(a.scratch,W.scratch||0,8,dt);
    a.jaw=ease(a.jaw,W.jaw||0,20,dt);a.stance=ease(a.stance,W.stance||0,6,dt);
    // Head bob: the head holds still in space through each step, then shoots forward.
    const step=S.bob&&!S.hop?((a.phase*2)%1+1)%1:0;
    a.bob=ease(a.bob,S.bob?S.bob*a.move*(step<.75?.5-step/.75:-.5+(step-.75)/.25):0,25,dt);
    let yaw=0,pitch=0;
    if(W.look){const dx=W.look.x-a.x,dz=W.look.z-a.z;yaw=clamp(wrap(Math.atan2(dx,dz)-a.heading),-1.6,1.6);pitch=clamp(-Math.atan2(W.look.y-a.y-S.height,Math.max(.3,Math.hypot(dx,dz))),-.8,.6)}
    else if(!air&&!P){yaw=.8*Math.sin(clock*.9+a.id*3)*Math.sin(clock*.37+a.id)}
    // Birds look with one eye: turn the head side-on toward what they watch.
    if(W.look&&!S.scatter)yaw=clamp(yaw+(yaw>=0?.55:-.55),-1.8,1.8);
    a.lookYaw=ease(a.lookYaw,yaw*(1-P),S.hop?14:8,dt);a.lookPitch=ease(a.lookPitch,pitch*(1-P),8,dt);
    if(!air){a.sp=ease(a.sp,W.wings||0,W.wings?20:7,dt);a.air=ease(a.air,W.air||0,12,dt);
      if(W.wings){a.flapPh+=dt*S.flapRate*TAU;a.flap=W.wings*(.15+.7*Math.sin(a.flapPh));a.handA=.3*Math.sin(a.flapPh-.8)}else{a.flap=ease(a.flap,0,8,dt);a.handA=ease(a.handA,0,8,dt)}}
  }
  // Takes off toward `dest` on a path that rises, cruises and settles, curving a little.
  function launch(a,dest,P){
    const S=a.S,len=Math.hypot(dest.x-a.x,dest.z-a.z);
    // An egret crossing paddies or water it could not walk over flies at full cruise height.
    const over=!clearPath(a,a.x,a.z,dest.x,dest.z);
    a.path={x0:a.x,z0:a.z,x1:dest.x,z1:dest.z,len:Math.max(len,.5),h:(over?S.cruise:Math.min(S.cruise,len*.18+.35))*rand(a,.85,1.15),s:0,bow:rand(a,-.12,.12)};
    setMode(a,'fly');a.tgt=null;a.sp=Math.max(a.sp,.3);a.flapPh=-Math.PI/2;
    sound(S.call,a,P,.55);
  }
  function flyStep(a,dt){
    const S=a.S,p=a.path,ends=Math.min(p.s,1-p.s);
    const v=S.flySpeed*(.38+.62*smooth(ends*4));
    p.s=Math.min(1,p.s+v*dt/p.len);
    const s=p.s,lat=p.bow*p.len*Math.sin(Math.PI*s),ux=(p.x1-p.x0)/p.len,uz=(p.z1-p.z0)/p.len;
    const nx=lerp(p.x0,p.x1,s)+uz*lat,nz=lerp(p.z0,p.z1,s)-ux*lat;
    // Climb out at about 45 degrees, hold height, then glide down and settle.
    const rise=s<.4?1-(1-s/.4)**2:s>.62?smooth((1-s)/.38):1,ny=p.h*rise;
    const dx=nx-a.x,dz=nz-a.z,hv=Math.hypot(dx,dz)/Math.max(dt,1e-4),vy=(ny-a.y)/Math.max(dt,1e-4);
    if(hv>.05){const h=Math.atan2(dx,dz),turn=wrap(h-a.heading);a.heading=wrap(a.heading+turn*Math.min(1,dt*10));a.roll=ease(a.roll,clamp(-turn/Math.max(dt,1e-3)*.12,-.5,.5),4,dt)}
    a.x=nx;a.z=nz;a.y=ny;
    const flare=smooth((s-.86)/.14);
    a.pitch=ease(a.pitch,lerp(clamp(-Math.atan2(vy,hv+.4)*.7+(S.trail?.35:0),-.6,.45),-.7,flare),6,dt);
    a.sp=ease(a.sp,1,18,dt);a.fan=ease(a.fan,.3+.7*flare,6,dt);a.tailP=ease(a.tailP,-.2*flare,6,dt);
    a.air=ease(a.air,1-.85*smooth((s-.8)/.2),8,dt);a.crouch=ease(a.crouch,0,8,dt);a.hopY=0;
    const neck=S.trail?[-1.15,1.9,-.55]:[.25,.15,.05],head=S.trail?-.15:.1;
    for(let k=0;k<3;k++)a.neckP[k]=ease(a.neckP[k],neck[k]-a.pitch*(k?0:.5),5,dt);
    a.headP=ease(a.headP,head,5,dt);a.lookYaw=ease(a.lookYaw,0,5,dt);a.lookPitch=ease(a.lookPitch,0,5,dt);
    const gliding=S.glide&&s>.3&&s<.82&&vy<.3&&((clock*.23+a.id*.37)%1)<S.glide;
    if(gliding){a.flap=ease(a.flap,S.dihedral,5,dt);a.handA=ease(a.handA,-.05,5,dt);a.wingFwd=ease(a.wingFwd,0,5,dt)}
    else{
      a.flapPh+=dt*S.flapRate*(1+.4*flare)*TAU;
      const amp=S.flapAmp*(1+.25*flare);
      a.flap=S.flapBias+amp*Math.sin(a.flapPh);a.handA=amp*.5*Math.sin(a.flapPh-.9);a.wingFwd=ease(a.wingFwd,-.35*flare,8,dt);
    }
    if(s>=1){a.y=0;a.roll=0;a.mode='landed';a.t=0;a.wingFwd=0;a.landedAt=clock}
  }
  // Ground behavior shared by the birds; chickens scatter on foot, the rest take wing.
  function birdBrain(a,dt,P){
    const S=a.S,W=a.want,d=P.dist(a),run=P.vel>2.6,flush=S.flush*(run?1.5:1);
    const called=clock-a.called<.3,poked=clock-a.poke<.1;
    if(a.mode==='soar'){soar(a,dt);return}
    if(a.mode==='fly'){flyStep(a,dt);return}
    const scare=d<flush||(called||poked)&&d<S.offer+1;
    if(a.mode==='landed'){
      // Wings fold over a few settling beats.
      stand(a,dt);W.wings=a.t<.35?.6:0;W.air=0;W.fan=a.t<.4?.6:0;W.look=d<20?P.head:null;W.crouch=a.t<.18?.6:0;
      if(a.t>.5)setMode(a,'wary');
      return;
    }
    if(a.mode==='takeoff'){
      stand(a,dt);W.crouch=1;W.wings=a.t>.08?1:0;W.look=P.head;W.fan=.5;
      if(a.t>(S.hop?.08:.18))launch(a,a.dest,P);
      return;
    }
    if(a.mode==='scatter'){
      // Hens run off with wings half open, flutter-hop once, and cluck.
      const r=walkTo(a,a.dest.x,a.dest.z,S.runSpeed,dt,{turn:7,stop:.2,accel:10});
      W.run=1;W.wings=.9;W.air=.35*pulse(a.t,.05,.7);W.hopY=.32*pulse(a.t,.05,.7);W.neck=[-.25,-.2,-.1];W.head=-.1;W.fan=.6;W.jaw=.5*Math.max(0,Math.sin(clock*22));
      if(r<.3||a.stuck>.6||a.t>2.6){setMode(a,'wary');a.returnAt=clock+rand(a,6,11)}
      return;
    }
    if(a.mode==='wary'){
      stand(a,dt,d<12?Math.atan2(P.x-a.x,P.z-a.z)+(S.scatter?2.6:1.2):null);
      W.look=d<16?P.head:null;W.neck=[-.12,-.12,-.08];W.droop=S.scatter?.05:0;
      if(S.scatter&&a.t<1.2)W.jaw=.4*Math.max(0,Math.sin(clock*16));
      if(scare&&a.t>.6){flee(a,P);return}
      if(a.t>(a.returnAt?0:4)&&(!a.returnAt||clock>a.returnAt)&&d>flush*1.6){
        const far=Math.hypot(a.home.x-a.x,a.home.z-a.z);
        if(far>3.5&&!S.scatter){a.dest=homeSpot(a);setMode(a,'takeoff')}else{setMode(a,'idle');a.tgt=a.home;a.returnAt=0}
      }
      return;
    }
    // Foraging on the ground.
    if(a.tgt===a.home){const r=walkTo(a,a.home.x,a.home.z,S.walk,dt,{turn:3,stop:.2});if(r<.3||a.stuck>1)a.tgt=null}
    else wander(a,dt,{walk:S.walk,radius:S.roam,rests:S.rests,pause:S.pause,go:S.go});
    const act=a.tgt?null:a.rest,ph=(a.t*1.1+a.id*.3)%1;
    if(act==='peck')W.peck=S.hop?pulse(((a.t*2.2)%1),0,.35):pulse(ph,.05,.32)+pulse(ph,.45,.7);
    else if(act==='scratch'){W.scratch=pulse((a.t*.7)%1,0,.6);W.peck=pulse((a.t*.7)%1,.62,.95)}
    else if(act==='preen'){W.look=null;W.neck=[.3,.6,.6];W.head=.3;W.tilt=.9*Math.sin(a.t*1.3);W.droop=.25}
    else if(act==='strike'){const q=(a.t*.45)%1;W.neck=[.35*pulse(q,0,.6),-.4*pulse(q,0,.6),.4*pulse(q,0,.6)];W.peck=pulse(q,.42,.55);W.fast=q>.38&&q<.6;W.pitch=.1}
    else if(act==='stalk'){W.neck=[.3,-.25,.25];W.pitch=.12}
    else if(act==='look'){W.neck=[-.1,-.1,-.05];W.tilt=.4*Math.sin(a.t*.9)}
    if(S.bob&&a.tgt)W.neck=W.neck||[.08,.06,.04];
    if(d<flush*1.9){W.look=P.head;W.peck=0;W.neck=[-.12,-.12,-.06];W.scratch=0;W.tilt=0}
    if(scare)flee(a,P);
  }
  function flee(a,P){
    const S=a.S;
    if(S.scatter){a.dest=fleePoint(a,P,3,5.5);setMode(a,'scatter');sound(S.call,a,P,.6);return}
    const [lo,hi]=S.land;let dest=fleePoint(a,P,lo,hi,S.wader);
    if(dest.x===a.home.x&&dest.z===a.home.z&&Math.hypot(a.x-a.home.x,a.z-a.home.z)<2)dest=fleePoint(a,P,lo*.5,lo,S.wader);
    a.dest=dest;a.returnAt=clock+rand(a,9,18);setMode(a,'takeoff');
  }
  // A landing spot by the bird's own home, so a flushed bird later comes back.
  function homeSpot(a){
    for(let k=0;k<8;k++){const h=rand(a,0,TAU),r=rand(a,0,1.2),x=a.home.x+Math.sin(h)*r,z=a.home.z+Math.cos(h)*r;if(open(a,x,z))return {x,z}}
    return {x:a.home.x,z:a.home.z};
  }
  // Gulls that ride the wind above the harbor: wide circles, banked, with a few wingbeats now and then.
  function soar(a,dt){
    const S=a.S,R=a.soarR,w=S.flySpeed*.9/R;
    a.ang+=w*dt;const nx=a.home.x+Math.sin(a.ang)*R,nz=a.home.z+Math.cos(a.ang)*R*.75,ny=a.alt+.8*Math.sin(clock*.21+a.id);
    a.heading=Math.atan2(nx-a.x,nz-a.z);a.x=nx;a.z=nz;a.y=ny;a.roll=ease(a.roll,-.38,2,dt);a.pitch=ease(a.pitch,.05,2,dt);
    a.sp=1;a.air=1;a.fan=.4;
    for(let k=0;k<3;k++)a.neckP[k]=ease(a.neckP[k],[.25,.15,.05][k],3,dt);
    if(((clock*.11+a.id*.29)%1)<.18){a.flapPh+=dt*S.flapRate*TAU;a.flap=S.flapBias+S.flapAmp*.8*Math.sin(a.flapPh);a.handA=.35*Math.sin(a.flapPh-.9)}
    else{a.flap=ease(a.flap,S.dihedral,4,dt);a.handA=ease(a.handA,-.06,4,dt)}
  }

  // ---------- Butterflies ----------
  // Plain tiger (orange, black forewing tips with a white bar) and common grass yellow.
  const FLY_COATS=[
    {name:'樺斑蝶',size:1,fore:(u,v)=>{const tip=u<.55&&v>.55;if(tip){return (v>.68&&v<.82&&u>.12&&u<.45)||(v>.9&&(u*7)%1<.4)?'#f3efe6':'#1b1612'}return v>.93||u<.08?'#2a1d16':'#d9772a'},
      hind:(u,v)=>v>.88?((u*6)%1<.35?'#f0ece2':'#1b1612'):(Math.hypot(u-.35,v-.45)<.07||Math.hypot(u-.6,v-.5)<.06)?'#1b1612':'#d36c25',body:'#1b1612'},
    {name:'黃蝶',size:.62,fore:(u,v)=>v>.88&&u<.6?'#3a2c12':'#efd23a',hind:(u,v)=>'#efd847',body:'#3a3012'}
  ];
  const FLY_J=[[0,0,0],[0,0,0],[0,0,0]];
  function buildFly(M,C){
    const k=C.size,fore=(s)=>(u,v)=>{const th=lerp(-.38,.95,u),R=k*(.036-.01*u*u)*(1-.12*Math.abs(Math.sin(th*3))*0);return [s*v*R*Math.cos(th),0,.003*k-v*R*Math.sin(th)]};
    const hind=(s)=>(u,v)=>{const th=lerp(.55,1.95,u),R=k*.026*(1-.18*Math.cos(u*Math.PI*2));return [s*v*R*Math.cos(th),-.0012,-.002*k-v*R*Math.sin(th)]};
    [1,-1].forEach((s,i)=>{
      plate(M,'fabric',1+i,fore(s),10,6,(u,v)=>C.fore(u,v),(u,v)=>tone(C.fore(u,v),.85),.0006);
      plate(M,'fabric',1+i,hind(s),8,5,(u,v)=>C.hind(u,v),(u,v)=>tone(C.hind(u,v),.85),.0006);
      pipe(M,'skin',[{p:[s*.0012*k,.002*k,.008*k],rx:.0004,ry:.0004,bone:0},{p:[s*.005*k,.006*k,.02*k],rx:.0003,ry:.0003,bone:0},{p:[s*.0062*k,.007*k,.023*k],rx:.0008,ry:.0008,bone:0}],C.body,{sides:4,steps:2});
    });
    pipe(M,'fur',[{p:[0,0,.009*k],rx:.0018*k,ry:.0018*k,bone:0},{p:[0,0,.004*k],rx:.0024*k,ry:.0026*k,bone:0},{p:[0,-.0005,-.004*k],rx:.0018*k,ry:.002*k,bone:0},{p:[0,-.001,-.018*k],rx:.0004,ry:.0005,bone:0}],
      (u,ang,p)=>u>.3&&(u*14)%1<.3?'#e9e4d8':C.body,{sides:8,steps:3});
    blob(M,'skin',0,[0,0,.0105*k],.0018*k,.0018*k,.0016*k,C.body,{sides:6,rings:4});
  }
  function poseFly(a){
    const out=new Float32Array(3*16),Fb=trs(a.x,a.y,a.z,a.pitch,a.heading,0,1);out.set(Fb,0);
    out.set(mul(Fb,trs(0,0,0,0,0,a.wing)),16);out.set(mul(Fb,trs(0,0,0,0,0,-a.wing)),32);
    return out;
  }
  function flyBrain(a,dt,P){
    const d=P.dist(a),poked=clock-a.poke<.1;
    if(poked){setMode(a,'circle');a.orbit=Math.atan2(a.x-P.x,a.z-P.z)}
    const goTo=(tx,ty,tz,v)=>{
      const dx=tx-a.x,dy=ty-a.y,dz=tz-a.z,l=Math.hypot(dx,dy,dz)||1,s=Math.min(v*dt,l);
      a.x+=dx/l*s;a.z+=dz/l*s;a.y+=dy/l*s+Math.sin(clock*9+a.id)*.25*dt*v;
      if(Math.hypot(dx,dz)>.02)a.heading=wrap(a.heading+clamp(wrap(Math.atan2(dx,dz)-a.heading),-6*dt,6*dt));
      return l;
    };
    a.pitch=ease(a.pitch,0,4,dt);
    if(a.mode==='rest'){
      // Wings held closed over the back, opened slowly now and then to bask.
      const q=(a.t*.22)%1;a.wing=ease(a.wing,q<.25?.25:1.48,q<.25?1.5:3,dt);
      if(d<1.7||d<3&&P.vel>2.6){setMode(a,'escape');a.dest={x:a.x+(a.x-P.x)/Math.max(d,.1)*4+rand(a,-1.5,1.5),y:rand(a,1.6,2.6),z:a.z+(a.z-P.z)/Math.max(d,.1)*4+rand(a,-1.5,1.5)}}
      else if(a.t>a.restFor)setMode(a,'flit');
      return;
    }
    a.flapPh+=dt*(a.mode==='escape'?11:7.5)*TAU;
    a.wing=.55+.95*Math.sin(a.flapPh);
    if(a.mode==='flit'){
      if(!a.tgt||goTo(a.tgt.x,a.tgt.y,a.tgt.z,.9)<.15){const h=rand(a,0,TAU),r=rand(a,.3,2.2);a.tgt={x:a.home.x+Math.sin(h)*r,y:rand(a,.35,1.5),z:a.home.z+Math.cos(h)*r}}
      if(d<1.2)a.tgt={x:a.x+(a.x-P.x)*2,y:a.y+.4,z:a.z+(a.z-P.z)*2};
      if(a.t>a.flitFor){const h=homeSpot(a);a.tgt=null;a.dest={x:h.x,y:.04,z:h.z};setMode(a,'settle')}
    }else if(a.mode==='settle'){
      if(goTo(a.dest.x,a.dest.y,a.dest.z,.7)<.03){setMode(a,'rest');a.restFor=rand(a,6,14);a.flitFor=rand(a,8,18);a.y=a.dest.y}
      if(d<1.7)setMode(a,'flit');
    }else if(a.mode==='escape'){
      if(goTo(a.dest.x,a.dest.y,a.dest.z,2.4)<.2||a.t>4){setMode(a,'flit');a.tgt=null;a.flitFor=rand(a,10,16)}
    }else if(a.mode==='circle'){
      // Pressing E: the butterfly loops once around the player's head, then drifts off.
      a.orbit+=dt*1.9;goTo(P.x+Math.sin(a.orbit)*.65,P.y+1.45+.15*Math.sin(a.t*3),P.z+Math.cos(a.orbit)*.65,2.2);
      if(a.t>4.2){setMode(a,'flit');a.tgt=null;a.flitFor=rand(a,6,10)}
    }
  }

  // ---------- Behavior ----------
  let blockFn=null,clock=0;
  const rand=(a,lo=0,hi=1)=>{a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;return lo+(hi-lo)*a.seed/4294967296};
  const pick=(a,list)=>list[Math.floor(rand(a)*list.length)%list.length];
  const setMode=(a,m)=>{a.mode=m;a.t=0};
  // Open ground for this animal's body and, when heading is given, for its nose.
  const open=(a,x,z,h)=>!blockFn||(!blockFn(x,z,a.r)&&(h==null||!a.nose||!blockFn(x+Math.sin(h)*a.nose,z+Math.cos(h)*a.nose,a.r*.45)));
  function clearPath(a,x0,z0,x1,z1){
    const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.35),h=Math.atan2(x1-x0,z1-z0);
    for(let i=1;i<=n;i++)if(!open(a,lerp(x0,x1,i/n),lerp(z0,z1,i/n),h))return false;
    return true;
  }
  function nearestOpen(a,x,z,maxR=6){
    if(open(a,x,z))return {x,z};
    for(let r=.25;r<=maxR;r+=.25)for(let k=0;k<20;k++){const h=k/20*TAU,px=x+Math.sin(h)*r,pz=z+Math.cos(h)*r;if(open(a,px,pz))return {x:px,z:pz}}
    return {x,z};
  }
  function roamPoint(a,radius){
    for(let k=0;k<10;k++){
      const h=rand(a,0,TAU),r=radius*Math.sqrt(rand(a)),x=a.home.x+Math.sin(h)*r,z=a.home.z+Math.cos(h)*r;
      if(a.tether&&Math.hypot(x-a.tether.x,z-a.tether.z)>a.tether.length*.8)continue;
      if(open(a,x,z)&&clearPath(a,a.x,a.z,x,z))return {x,z};
    }
    return {x:a.home.x,z:a.home.z};
  }
  // A spot away from the player, reachable in a straight line and within the animal's range.
  // Egrets may fly over paddies and water they could not walk across, so for them a
  // second pass needs only open ground at the landing spot.
  function fleePoint(a,P,lo,hi,flying=false){
    const away=Math.atan2(a.x-P.x,a.z-P.z);
    for(const strict of flying?[true,false]:[true])
      for(const off of [0,.45,-.45,.9,-.9,1.35,-1.35,1.8,-1.8,2.4,-2.4]){
        const h=away+off+rand(a,-.15,.15),d=rand(a,lo,hi),x=a.x+Math.sin(h)*d,z=a.z+Math.cos(h)*d;
        if(Math.hypot(x-a.home.x,z-a.home.z)>a.range)continue;
        if(open(a,x,z)&&(!strict||clearPath(a,a.x,a.z,x,z)))return {x,z};
      }
    return {x:a.home.x,z:a.home.z};
  }
  // Holds the goat's collar inside its rope's reach of the stake.
  function tetherClamp(a,x,z){
    const T=a.tether,cx=x+Math.sin(a.heading)*a.collarFwd,cz=z+Math.cos(a.heading)*a.collarFwd,dx=cx-T.x,dz=cz-T.z,d=Math.hypot(dx,dz),lim=T.length-.12;
    if(d<=lim){a.taut=Math.max(0,a.taut-.05);return [x,z]}
    a.taut=1;return [x-dx*(1-lim/d),z-dz*(1-lim/d)];
  }
  // Walks toward (tx,tz) at up to `want` m/s along the heading only, so feet never slide sideways;
  // turns at most `turn` rad/s and steers around anything `blocked` reports.
  function walkTo(a,tx,tz,want,dt,o={}){
    const dx=tx-a.x,dz=tz-a.z,dist=Math.hypot(dx,dz),stop=o.stop??.08;
    let goal=dist>1e-3?Math.atan2(dx,dz):a.heading,v=dist<=stop?0:Math.min(want,(dist-stop)*(o.brake||2.4)+.05);
    if(o.face!=null&&dist<=stop)goal=o.face;
    if(v>0&&blockFn){
      const look=Math.max(.3,v*.5)+a.r;
      const clear=h=>open(a,a.x+Math.sin(h)*look,a.z+Math.cos(h)*look,h);
      if(!clear(goal)){
        let found=null;const side=a.detour||1;
        for(let k=1;k<=6&&found===null;k++)for(const sg of [side,-side]){const h=goal+sg*k*.42;if(clear(h)){found=h;a.detour=sg;break}}
        if(found===null)v=0;else goal=found;
      }
    }
    const err=wrap(goal-a.heading),before=a.heading,turn=(o.turn||3)*dt;
    a.heading=wrap(a.heading+clamp(err,-turn,turn));
    v*=clamp(1.3-Math.abs(err)/1.3);
    a.speed=ease(a.speed,v,o.accel||6,dt);
    let nx=a.x+Math.sin(a.heading)*a.speed*dt,nz=a.z+Math.cos(a.heading)*a.speed*dt;
    if(blockFn&&!open(a,nx,nz,a.heading)){
      const here=open(a,a.x,a.z,a.heading),h=a.home;
      if(here||Math.hypot(nx-h.x,nz-h.z)>Math.hypot(a.x-h.x,a.z-h.z)){nx=a.x;nz=a.z;a.speed*=.5;a.stuck+=dt}
    }else a.stuck=0;
    // Nobody walks through the player: a step that would end inside the player's footprint slides around it.
    if(P.valid&&a.keep&&a.room===P.room){
      const dx=nx-P.x,dz=nz-P.z,d=Math.hypot(dx,dz),d0=Math.hypot(a.x-P.x,a.z-P.z);
      if(d<a.keep&&d<d0){const k=Math.min(a.keep,d0)/(d||1);nx=P.x+dx*k;nz=P.z+dz*k}
    }
    if(a.tether)[nx,nz]=tetherClamp(a,nx,nz);
    const moved=Math.hypot(nx-a.x,nz-a.z);
    a.x=nx;a.z=nz;a.dTravel+=moved;a.dTurn+=Math.abs(wrap(a.heading-before));
    return dist;
  }
  const stand=(a,dt,face=null)=>walkTo(a,a.x,a.z,0,dt,{face,turn:2.5});
  function wander(a,dt,o){
    if(a.tgt){
      const d=walkTo(a,a.tgt.x,a.tgt.z,o.walk,dt,{turn:o.turn||3,stop:.1});
      if(d<.16||a.stuck>1){a.tgt=null;a.next=clock+rand(a,o.pause[0],o.pause[1]);a.rest=pick(a,o.rests)}
    }else{
      stand(a,dt);
      if(clock>a.next){
        if(Math.hypot(a.x-a.home.x,a.z-a.home.z)>o.radius||rand(a)<o.go){a.tgt=roamPoint(a,o.radius);a.rest=null}
        else{a.rest=pick(a,o.rests);a.next=clock+rand(a,o.pause[0],o.pause[1])}
      }
    }
    a.want.pose=a.tgt?null:a.rest;
  }
  const sound=(name,a,P,intensity=.5)=>{const d=P.dist(a);if(d<40)window.questAudio?.play?.(name,{distance:d,intensity})};

  // The dog trots up wagging, follows the player a few steps, then goes home to lie down.
  function dogBrain(a,dt,P){
    const d=P.dist(a),W=a.want,dh=Math.hypot(a.x-a.home.x,a.z-a.home.z);
    W.tail={lift:0,curl:0,wag:.12,rate:1.5};W.ears=0;
    if(clock-a.poke<.1&&a.mode!=='shake'){setMode(a,'shake');sound('dog',a,P,.6)}
    if(a.mode==='idle'){
      wander(a,dt,{walk:.85,radius:a.roam,rests:['lie','sit','lie',null],pause:[5,12],go:.35});
      if(d<10){W.look=P.head;W.tail.wag=d<6?.35:.2;W.tail.rate=3}
      if(d<7&&clock>a.cool){setMode(a,'greet');a.followed=0;sound('dog',a,P)}
    }else if(a.mode==='greet'){
      const tx=P.x+Math.sin(P.heading)*.8,tz=P.z+Math.cos(P.heading)*.8;
      walkTo(a,tx,tz,d>3?3.4:1.6,dt,{turn:5,stop:.15});
      W.look=P.head;W.tail={lift:.2,curl:.05,wag:.6,rate:7};W.ears=.45;W.pant=1;
      if(d<1.2||a.t>9)setMode(a,'follow');
      if(d===Infinity||dh>16)setMode(a,'home');
    }else if(a.mode==='follow'){
      const back=P.still>.6?.75:1.05,side=.45*(a.id%2?1:-1),fx=Math.sin(P.heading),fz=Math.cos(P.heading);
      const tx=P.x-fx*back+fz*side,tz=P.z-fz*back-fx*side,gap=Math.hypot(tx-a.x,tz-a.z);
      walkTo(a,tx,tz,gap>2?3.2:gap>.6?1.5:.7,dt,{turn:5,stop:.15,face:Math.atan2(P.x-a.x,P.z-a.z)});
      W.look=P.head;W.tail={lift:.15,curl:.05,wag:.5,rate:6};W.ears=.3;W.pant=.7;
      if(P.still>.9&&gap<.45)W.pose='sit';
      a.followed+=P.vel*dt;
      if(a.followed>5||a.t>16||dh>14||d>9){setMode(a,'home');a.cool=clock+25}
    }else if(a.mode==='shake'){
      // Pressing E: the dog comes in front of the crouching player, sits, tilts its head and offers a paw.
      const fx=P.x+Math.sin(P.heading)*.78,fz=P.z+Math.cos(P.heading)*.78;
      if(Math.hypot(fx-a.x,fz-a.z)>.2&&a.t<1.6)walkTo(a,fx,fz,1.4,dt,{turn:6,stop:.12,face:Math.atan2(P.x-a.x,P.z-a.z)});
      else stand(a,dt,Math.atan2(P.x-a.x,P.z-a.z));W.pose='sit';W.look=P.head;W.paw=pulse(a.t,.5,2.7);W.tilt=.32*pulse(a.t,.15,2.4);
      W.tail={lift:.1,curl:0,wag:.7,rate:8};W.ears=.4;W.pant=1;
      if(a.t>3.1){setMode(a,'follow');a.followed=0}
    }else{
      const r=walkTo(a,a.home.x,a.home.z,1.2,dt,{turn:3,stop:.35});
      W.tail.wag=.2;W.tail.rate=2;
      if(r<.5){setMode(a,'idle');a.rest='lie';a.tgt=null;a.next=clock+rand(a,8,14)}
    }
    a.exert=clamp(a.exert+(a.vel>2?dt*.25:-dt*.04));
    W.jaw=Math.max(W.pant||0,a.exert)*(.32+.12*Math.sin(clock*13));
  }
  // Friendly cats come and rub against the player's legs; shy ones run off and watch from cover.
  function catBrain(a,dt,P){
    const d=P.dist(a),W=a.want;
    W.tail={lift:.25,curl:.15,wag:.08,rate:1.2};W.ears=0;
    const poked=clock-a.poke<.1;
    if(a.friendly){
      if(poked){setMode(a,'rub');a.orbit=Math.atan2(a.x-P.x,a.z-P.z);a.bunt=clock;sound('cat',a,P,.55)}
      if(a.mode==='idle'){
        wander(a,dt,{walk:.55,radius:a.roam,rests:['sit','lie','lie','sit',null],pause:[6,14],go:.3});
        if(d<6)W.look=P.head;
        if(d<4.2&&P.vel<3.2&&clock>a.cool){setMode(a,'approach');sound('cat',a,P,.4)}
      }else if(a.mode==='approach'){
        walkTo(a,P.x,P.z,d>2?1.1:.6,dt,{turn:4,stop:.42});
        W.look=P.head;W.tail={lift:-1.35,curl:.22,wag:.06,rate:1.5};
        if(d<.58){setMode(a,'rub');a.orbit=Math.atan2(a.x-P.x,a.z-P.z)}
        if(d>7||a.t>12){setMode(a,'home');a.cool=clock+15}
      }else if(a.mode==='rub'){
        // On E the cat stretches up against the shin and bunts it with its head before weaving on.
        if(clock-(a.bunt??-9)<1.3){
          stand(a,dt,Math.atan2(P.x-a.x,P.z-a.z));W.pose=clock-a.bunt<1?'rear':null;W.look=P.head;
          W.nod=.4*pulse(clock-a.bunt,.35,.7)+.4*pulse(clock-a.bunt,.75,1.05);W.tail={lift:-1.5,curl:.4,wag:.2,rate:3};W.ears=-.3;return;
        }
        // Weave around the shins at about 30 cm, wider round a crouching player's knees, leaning in with the tail up.
        a.orbit+=dt*.85*(a.id%2?1:-1);
        const ring=.3+.2*(P.crouch||0),tx=P.x+Math.sin(a.orbit)*ring,tz=P.z+Math.cos(a.orbit)*ring;
        walkTo(a,tx,tz,.42,dt,{turn:6,stop:.02});
        W.lean=.2*(a.id%2?1:-1);W.look=P.head;W.tilt=.25*(a.id%2?1:-1);W.tail={lift:-1.45,curl:.35,wag:.12,rate:2};W.ears=-.2;
        if(a.t>5)setMode(a,P.still>.5?'watch':'approach');
        if(d>1.4)setMode(a,'approach');
      }else if(a.mode==='watch'){
        const fx=Math.sin(P.heading),fz=Math.cos(P.heading);
        walkTo(a,P.x+fx*.75,P.z+fz*.75,.5,dt,{turn:4,stop:.12,face:Math.atan2(P.x-a.x,P.z-a.z)});
        if(Math.hypot(P.x+fx*.75-a.x,P.z+fz*.75-a.z)<.25)W.pose='sit';
        W.look=P.head;W.slowBlink=1;W.tail={lift:.5,curl:.2,wag:.25,rate:.8};
        if(d>2.2)setMode(a,a.t>8?'home':'approach');
        if(a.t>25&&P.still<.3){setMode(a,'home');a.cool=clock+15}
      }else{
        const r=walkTo(a,a.home.x,a.home.z,.55,dt,{turn:3,stop:.3});
        if(r<.4){setMode(a,'idle');a.rest='lie';a.tgt=null;a.next=clock+rand(a,8,14)}
        if(d<3&&clock>a.cool)setMode(a,'approach');
      }
    }else{
      if((poked||clock-a.called<.3&&d<6)&&a.mode!=='flee'&&a.mode!=='alert'){setMode(a,'alert');a.hiss=1;sound('cat',a,P,.65)}
      if(a.mode==='idle'){
        wander(a,dt,{walk:.5,radius:a.roam,rests:['lie','sit','lie',null],pause:[6,14],go:.3});
        if(d<7)W.look=P.head;
        if(d<4.5||d<6.5&&P.vel>2.5)setMode(a,'alert');
      }else if(a.mode==='alert'){
        stand(a,dt,Math.atan2(P.x-a.x,P.z-a.z));W.pose='crouch';W.look=P.head;W.ears=1;W.tail={lift:.7,curl:-.1,wag:.3,rate:4};
        if(a.hiss)W.jaw=pulse(a.t,.05,.5);
        if(a.t>.45){a.hiss=0;a.dest=fleePoint(a,P,5,7.5);setMode(a,'flee')}
      }else if(a.mode==='flee'){
        const r=walkTo(a,a.dest.x,a.dest.z,3.6,dt,{turn:6,stop:.2});
        W.ears=.8;W.tail={lift:.35,curl:-.1,wag:0,rate:1};
        if(r<.3||a.stuck>.8||a.t>5)setMode(a,'hide');
      }else if(a.mode==='hide'){
        // Sits and watches once the player stops; crouches while the player is still close.
        stand(a,dt,Math.atan2(P.x-a.x,P.z-a.z));W.look=P.head;
        W.pose=d<4.5||P.still<.5?'crouch':'sit';W.ears=d<4.5?.6:.1;
        if(d<3.3||d<5&&P.vel>2.5)setMode(a,'alert');
        if(d>9)a.away+=dt;else a.away=0;
        if(a.away>4)setMode(a,'home');
      }else{
        const r=walkTo(a,a.home.x,a.home.z,.5,dt,{turn:3,stop:.3});
        if(d<5)setMode(a,'alert');
        if(r<.4){setMode(a,'idle');a.rest='sit';a.tgt=null;a.next=clock+rand(a,6,12)}
      }
    }
  }
  // The goat grazes in its circle, looks up and bleats, and leans into the rope toward the player.
  function goatBrain(a,dt,P){
    const d=P.dist(a),W=a.want,face=Math.atan2(P.x-a.x,P.z-a.z);
    W.ears=0;W.tail={lift:-.3,curl:0,wag:.05,rate:3};
    if(clock-a.poke<.1){setMode(a,'butt');a.bleatAt=clock+.25}
    if(a.mode==='idle'){
      // Grazes with the head down, and now and then lifts it to look around while chewing.
      wander(a,dt,{walk:.4,radius:.9,rests:['graze','graze','look'],pause:[3,7],go:.5});
      W.pose=null;W.graze=a.rest==='look'?0:1;W.chew=1;
      if(d<8)setMode(a,'notice');
    }else if(a.mode==='notice'){
      stand(a,dt,face);W.look=P.head;W.ears=-.3;
      if(a.t>.45&&clock>a.bleatCool)a.bleatAt=clock;
      if(a.t>1.3)setMode(a,'pull');
    }else if(a.mode==='pull'){
      const reachTo=Math.hypot(P.x-a.x,P.z-a.z);
      walkTo(a,P.x,P.z,reachTo>2?1.1:.5,dt,{turn:2.6,stop:.75});
      W.look=P.head;W.ears=-.2;
      if(a.taut>.5&&reachTo>1){W.pose='strain';W.reach=1;W.tail={lift:-.6,curl:0,wag:.25,rate:6}}
      if(clock>a.bleatCool&&(a.taut>.5||a.t>6))a.bleatAt=clock;
      if(reachTo<1.05)setMode(a,'nuzzle');
      if(d>9)a.away+=dt;else a.away=0;
      if(a.away>3){setMode(a,'idle');a.tgt=null}
    }else if(a.mode==='nuzzle'){
      stand(a,dt,face);W.look={x:P.x,y:P.y+.9,z:P.z};W.reach=.5;W.chew=1;W.ears=-.2;
      if(Math.hypot(P.x-a.x,P.z-a.z)>1.5)setMode(a,'pull');
    }else if(a.mode==='butt'){
      // Pressing E: a bleat, a little rear on the hind legs and a toss of the horns.
      stand(a,dt,face);W.look=P.head;W.pose=a.t<.9?'rear':null;W.nod=.55*pulse(a.t,.7,1.2)-.25*pulse(a.t,1.2,1.6);W.ears=-.5;
      if(a.t>2)setMode(a,'nuzzle');
    }
    if(a.bleatAt&&clock>=a.bleatAt){a.bleatAt=0;a.bleating=clock;a.bleatCool=clock+rand(a,7,12);sound('goat',a,P,.65)}
    const b=clock-a.bleating;
    if(b<.9){W.jaw=pulse(b,0,.9)*(.6+.4*Math.sin(b*40));W.nod=(W.nod||0)-.25*pulse(b,0,.9)}
    else if(W.chew)W.jaw=.18*Math.max(0,Math.sin(clock*9));
  }
  // The hare nibbles, sits up at a distance, bolts in long bounds, freezes, then hops home.
  function hareBrain(a,dt,P){
    const d=P.dist(a),W=a.want;
    W.ears=0;W.tail={lift:0,curl:0,wag:0,rate:1};
    if((clock-a.poke<.1||clock-a.called<.3&&d<6)&&a.mode!=='bolt'){a.dest=fleePoint(a,P,6,9);setMode(a,'bolt')}
    if(a.mode==='idle'){
      wander(a,dt,{walk:.35,radius:a.roam,rests:['crouch'],pause:[3,8],go:.45});W.pose=W.pose||'crouch';W.graze=.6;W.chew=1;
      if(d<7)setMode(a,'alert');
    }else if(a.mode==='alert'){
      stand(a,dt,Math.atan2(P.x-a.x,P.z-a.z)+1.2);W.pose='sit';W.look=P.head;W.ears=-.4;
      if(d<4||P.vel>2.5&&d<6){a.dest=fleePoint(a,P,6,9);setMode(a,'bolt')}
      if(d>9&&a.t>2)setMode(a,'idle');
    }else if(a.mode==='bolt'){
      const r=walkTo(a,a.dest.x,a.dest.z,4.2,dt,{turn:5,stop:.3});W.ears=.6;
      if(r<.4||a.stuck>.6||a.t>4)setMode(a,'freeze');
    }else if(a.mode==='freeze'){
      stand(a,dt);W.pose='lie';W.ears=1;
      if(d<4)a.dest=fleePoint(a,P,5,8),setMode(a,'bolt');
      if(d>10&&a.t>4)setMode(a,'home');
    }else{
      const r=walkTo(a,a.home.x,a.home.z,.45,dt,{turn:3,stop:.3});W.pose='crouch';
      if(d<6)setMode(a,'alert');
      if(r<.4)setMode(a,'idle');
    }
    if(W.chew&&a.vel<.05)W.jaw=.15*Math.max(0,Math.sin(clock*14));
  }

  // Eases a four-legged animal's pose toward what its brain wants and advances its gait.
  function animateQuad(a,dt){
    const Q=a.Q,W=a.want,v=a.dTravel/Math.max(dt,1e-4),vm=v/a.size;
    a.vel=ease(a.vel,v,10,dt);
    const g=a.vel/a.size>Q.runAt?Q.gaits.run:a.vel/a.size>Q.trotAt?Q.gaits.trot:Q.gaits.walk,k=1-Math.exp(-dt*6);
    for(let i=0;i<4;i++)a.legOff[i]+=wrap((g.off[i]-a.legOff[i])*TAU)/TAU*k;
    a.duty=ease(a.duty,g.duty,6,dt);a.lift=ease(a.lift,g.lift,6,dt);
    a.stride=ease(a.stride,g.stride*(.8+.3*clamp(vm/(Q.runAt*1.3))),4,dt);
    a.phase+=(a.dTravel+a.dTurn*a.half)/(a.stride*a.size);
    a.move=ease(a.move,clamp((v+a.dTurn/Math.max(dt,1e-4)*a.half)/(.18*a.size)),10,dt);
    a.bob=(g.bob||0)*a.move*(.5-.5*Math.cos(2*TAU*a.phase));
    a.hopY=(g.hop||0)*a.move*Math.max(0,Math.sin(TAU*(a.phase+.15)));
    a.bodyPitch=a.vel/a.size>Q.runAt?Q.runPitch*Math.sin(TAU*a.phase)*a.move:0;
    for(const p of POSES)a.pose[p]=ease(a.pose[p],W.pose===p?1:0,W.pose==='rear'?7:3,dt);
    a.graze=ease(a.graze,W.graze||0,2.5,dt);a.reach=ease(a.reach,W.reach||0,3,dt);a.lean=ease(a.lean,W.lean||0,4,dt);
    a.tilt=ease(a.tilt,W.tilt||0,5,dt);a.paw=ease(a.paw,W.paw||0,7,dt);a.nod=ease(a.nod,W.nod||0,10,dt);
    a.jaw=ease(a.jaw,W.jaw||0,14,dt);a.earBack=ease(a.earBack,W.ears||0,8,dt);
    a.earFlick=.35*pulse((clock+a.id*1.7)%(a.Q===GOAT?3.1:5.3),0,.22);
    // Head: look at a point, or scan slowly when idle.
    let yaw=.35*Math.sin(clock*.37+a.id)*Math.sin(clock*.11+a.id*2),pitch=0;
    if(W.look){
      const dx=W.look.x-a.x,dz=W.look.z-a.z,hy=Q.headY*a.size;
      yaw=clamp(wrap(Math.atan2(dx,dz)-a.heading),-1.5,1.5);pitch=clamp(-Math.atan2(W.look.y-hy,Math.max(.3,Math.hypot(dx,dz))),-.9,.5);
    }
    a.lookYaw=ease(a.lookYaw,yaw*(1-a.graze*.7),W.look?6:2,dt);a.lookPitch=ease(a.lookPitch,pitch*(1-a.graze),5,dt);
    const T=W.tail||{lift:0,curl:0,wag:0,rate:1};
    a.tailLift=ease(a.tailLift,T.lift,4,dt);a.tailCurl=ease(a.tailCurl,T.curl,4,dt);a.tailWag=ease(a.tailWag,T.wag,5,dt);a.wagPhase+=dt*T.rate*TAU;
    if(clock>a.nextBlink){a.blinkUntil=clock+(W.slowBlink?.55:.13);a.nextBlink=clock+rand(a,2.5,6.5)}
    a.blink=clock<a.blinkUntil;
  }

  // ---------- The animals on this map ----------
  const speciesName={cat:'貓',rabbit:'野兔',sparrow:'麻雀',gull:'海鷗',butterfly:'蝴蝶',dog:'黑狗',chicken:'雞',egret:'白鷺鷥',goat:'山羊'};
  const BIRDS={sparrow:SPARROW,egret:EGRET,gull:GULL};
  const biome=setup?.biome||'estuary';
  const habitats={
    city:['cat','sparrow'],library:['sparrow','butterfly'],hill:['rabbit','butterfly'],alpine:['rabbit','sparrow'],
    canyon:['rabbit','sparrow'],estuary:['gull','gull'],rainforest:['sparrow','butterfly'],dunes:['gull','gull'],
    railyard:['cat','sparrow'],terraces:['sparrow','butterfly'],cloister:['cat','butterfly'],cleanroom:['sparrow','sparrow'],orchard:['rabbit','butterfly']
  };
  const configured=Array.isArray(setup?.wildlife)&&setup.wildlife.length>0;
  const fallback=configured?(habitats[biome]||['sparrow','butterfly']):['cat','gull'];
  const ground=setup?.wildlife?.find(p=>p.kind==='ground')||{x:-.4,z:6.24};
  const flight=setup?.wildlife?.find(p=>p.kind==='flight')||{x:-1,z:5.4};
  const listed=Array.isArray(setup?.animals)&&setup.animals.length?setup.animals:
    [{species:fallback[0],x:ground.x,z:ground.z,room:ground.room},{species:fallback[1],x:flight.x,z:flight.z,room:flight.room,flying:fallback[1]==='gull'}];
  const models=new Map();
  const model=(key,build)=>{if(!models.has(key))models.set(key,makeMesh(w=>{const M=Model(build.J);build.fn(M);M.emit(w)}));return models.get(key)};
  let cats=0,hens=0,flies=0;
  const animals=listed.map((e,id)=>{
    const a={id,species:e.species,home:{x:e.x,z:e.z},anchor:{x:e.x,z:e.z},room:e.room||'',x:e.x,z:e.z,y:0,heading:wrap(hash(id,3,7)*TAU),
      speed:0,vel:0,mode:'idle',t:0,next:0,seed:(id*7919+17)>>>0,poke:-100,called:-100,cool:0,stuck:0,dTravel:0,dTurn:0,tgt:null,want:{},
      flying:Boolean(e.flying),extent:e.extent,scale:e.scale,clock:id*3.7,notice:0,activeAt:-100,count:0};
    const quad=(Q,size,key,fn)=>{
      Object.assign(a,{Q,size,key,build:{J:Q.J,fn},phase:hash(id,1,1),legOff:Q.gaits.walk.off.slice(),duty:Q.gaits.walk.duty,stride:Q.gaits.walk.stride,lift:Q.gaits.walk.lift,
        move:0,bob:0,pose:{sit:0,lie:0,crouch:0,rear:0,strain:0},graze:0,reach:0,lean:0,tilt:0,paw:0,nod:0,jaw:0,earBack:0,earFlick:0,lookYaw:0,lookPitch:0,
        tailLift:0,tailCurl:0,tailWag:0,wagPhase:0,blink:false,blinkUntil:0,nextBlink:rand(a,1,5),exert:0,away:0,taut:0,bleatAt:0,bleating:-9,bleatCool:0,
        r:Q.r*size,nose:Q.nose*size,half:Q.half*size,roam:clamp((e.extent??.3)*7,1.2,4),range:9});
    };
    if(a.species==='dog')quad(DOG,(e.scale||1.55)/1.55,'dog',DOG.build);
    else if(a.species==='cat'){const coat=CAT_COATS[cats++%CAT_COATS.length];quad(CAT,e.scale||1,'cat-'+coat.name,M=>catBuild(M,coat));a.name=coat.name;a.friendly=coat!==CAT_COATS[1];a.range=10}
    else if(a.species==='goat'){
      quad(GOAT,1,'goat',GOAT.build);
      const T=e.tether||{x:e.x,z:e.z,length:1.6},dx=e.x-T.x,dz=e.z-T.z,d=Math.hypot(dx,dz)||1,k=Math.min(d,T.length*.45)/d;
      Object.assign(a,{tether:T,collarFwd:GOAT.ropeStart[2],ropeLen:Math.hypot(T.length,GOAT.ropeStart[1]-.21)+.04,heading:Math.atan2(-dx,-dz)});
      a.home={x:T.x+dx*k,z:T.z+dz*k};a.x=a.home.x;a.z=a.home.z;
    }
    else if(a.species==='rabbit')quad(HARE,1,'hare',HARE.build);
    else if(BIRDS[a.species]||a.species==='chicken'){
      const S=a.species==='chicken'?(hens++===0?ROOSTER:HEN):BIRDS[a.species];
      if(a.species==='chicken')a.name=S===ROOSTER?'公雞':'母雞';
      Object.assign(a,{S,key:a.species+(S===ROOSTER?'-rooster':''),build:{J:S.J,fn:M=>buildBird(M,S)},size:1,r:Math.max(.025,S.height*.22),nose:S.height*.3,range:S.range,
        phase:hash(id,2,2),duty:S.gait.duty,stride:S.gait.stride,lift:S.gait.lift,move:0,hopY:0,pitch:0,roll:0,crouch:0,air:0,sp:0,flap:0,handA:0,flapPh:0,wingFwd:0,
        neckP:[0,0,0],headP:0,lookYaw:0,lookPitch:0,tilt:0,jaw:0,tailP:0,fan:0,droop:0,scratch:0,stance:0,bob:0,called:-100,returnAt:0,path:null});
      if(a.flying){a.mode='soar';a.ang=hash(id,5,5)*TAU;a.soarR=rand(a,7,11);a.alt=rand(a,7,10);a.sp=1;a.air=1}
    }
    else if(a.species==='butterfly'){
      const C=FLY_COATS[flies++%FLY_COATS.length];
      Object.assign(a,{F:C,name:C.name,key:'fly-'+C.name,build:{J:FLY_J,fn:M=>buildFly(M,C)},y:.8,pitch:0,wing:0,flapPh:0,mode:'flit',flitFor:rand(a,6,14),restFor:8,r:.02,nose:0,range:8,called:-100});
    }
    a.keep=a.Q===DOG?.5:a.Q===GOAT?.55:a.Q===CAT?.24:a.Q===HARE?.3:a.S?Math.max(.18,a.S.height*.55):0;
    return a;
  });
  // Homes inside walls or water move to the nearest open ground once the map's walls are known.
  let homesChecked=false;
  function checkHomes(){
    homesChecked=true;
    for(const a of animals){
      if(!a.Q&&!a.S)continue;
      const h=nearestOpen(a,a.home.x,a.home.z,6);
      if(a.tether&&Math.hypot(h.x-a.tether.x,h.z-a.tether.z)>a.tether.length*.8)continue;
      if(h.x!==a.home.x||h.z!==a.home.z){a.home=h;a.x=h.x;a.z=h.z}
    }
  }

  // ---------- Frame update and the world's interaction hooks ----------
  let last=null;
  const P={x:0,z:0,y:0,heading:0,vel:0,still:0,valid:false,room:'',head:{x:0,y:1.5,z:0},dist:a=>P.valid&&a.room===P.room?Math.hypot(P.x-a.x,P.z-a.z):Infinity};
  function update(time,player=null,room='',blocked=null){
    const dt=last===null?0:clamp(time-last,0,.1);last=time;clock=time;
    blockFn=typeof blocked==='function'?blocked:null;
    if(blockFn&&!homesChecked)checkHomes();
    if(player){
      const moved=P.valid?Math.hypot(player.x-P.x,player.z-P.z):0;
      P.vel=dt>0?ease(P.vel,Math.min(8,moved/dt),8,dt):P.vel;P.still=P.vel<.25?P.still+dt:0;
      Object.assign(P,{x:player.x,z:player.z,y:player.jump?.y||0,heading:player.heading||0,crouch:player.crouchW||0,valid:true,room:room||''});
      P.head={x:P.x,y:P.y+1.45,z:P.z};
    }else P.valid=false;
    const result=[];
    for(const a of animals){
      if(a.Q){
        a.t+=dt;a.dTravel=0;a.dTurn=0;a.want={};
        if(dt>0){
          if(a.Q===DOG)dogBrain(a,dt,P);else if(a.Q===CAT)catBrain(a,dt,P);else if(a.Q===GOAT)goatBrain(a,dt,P);else hareBrain(a,dt,P);
          animateQuad(a,dt);
        }
        const bones=poseQuad(a);a.cy=bones[13];
        result.push({geometry:model(a.key,a.build),bones});
      }else if(a.S){
        a.t+=dt;a.dTravel=0;a.dTurn=0;a.want={};
        if(dt>0){birdBrain(a,dt,P);animateBird(a,dt)}
        result.push({geometry:model(a.key,a.build),bones:poseBird(a)});a.cy=a.y+a.S.height*.5;
      }else{
        a.t+=dt;
        if(dt>0)flyBrain(a,dt,P);
        result.push({geometry:model(a.key,a.build),bones:poseFly(a)});a.cy=a.y;
      }
    }
    return result;
  }
  // The dog and the friendly cats are petted; every other animal is watched.
  const pettable=a=>a.Q===DOG||a.Q===CAT&&a.friendly;
  const verb=a=>(pettable(a)?'摸摸':'觀察')+(a.name||speciesName[a.species]||'動物');
  const available=a=>a&&Number.isFinite(a.x)&&!(a.S&&(a.mode==='soar'||a.mode==='fly'||a.y>.6))&&!(a.F&&a.y>2.4);
  // E is offered from farther away for animals that leave before the player gets close.
  const offerRange=a=>a.Q===CAT&&!a.friendly?5.5:a.Q===HARE?5:{sparrow:4,gull:5.5,egret:7.5,chicken:3.5,butterfly:2.6}[a.species]||2.25;
  // Being walked toward is itself a disturbance: wary animals react before the player arrives.
  update.point=id=>{const a=animals[id];if(!available(a))return null;a.called=clock;return {x:a.x,y:a.S||a.F?0:a.cy*.5,z:a.z,room:a.room}};
  update.nearest=(player,room)=>{
    let best=null;
    for(const a of animals){
      if(!available(a)||a.room!==(room||''))continue;
      const distance=Math.hypot(player.x-a.x,player.z-a.z);
      if(distance<=offerRange(a)&&(!best||distance<best.distance))best={id:a.id,distance,verb:verb(a),pet:pettable(a)};
    }
    return best;
  };
  update.pick=(eye,ray,limit=Infinity)=>{
    let best=null;
    for(const a of animals){
      if(!available(a))continue;
      const s=a.size||1,[rx,ry,rz]=(a.Q===DOG?[.3,.4,.5]:a.Q===GOAT?[.38,.55,.62]:a.Q===CAT?[.18,.22,.33]:a.Q===HARE?[.15,.2,.22]:
        {egret:[.25,.42,.3],chicken:[.2,.27,.24],gull:[.22,.2,.28],butterfly:[.12,.1,.12]}[a.species]||[.12,.12,.14]).map(v=>v*s);
      const cy=a.cy??.2,dx=(eye[0]-a.x)/rx,dy=(eye[1]-cy)/ry,dz=(eye[2]-a.z)/rz,vx=ray[0]/rx,vy=ray[1]/ry,vz=ray[2]/rz;
      const A=vx*vx+vy*vy+vz*vz,B=dx*vx+dy*vy+dz*vz,C=dx*dx+dy*dy+dz*dz-1,D=B*B-A*C;
      if(D<0||A<=0)continue;
      const distance=(-B-Math.sqrt(D))/A;
      if(distance>0&&distance<limit&&(!best||distance<best.distance))best={id:a.id,distance,verb:verb(a)};
    }
    return best;
  };
  update.inspect=(id,player,time)=>{
    const a=animals[id];if(!available(a)||Math.hypot(player.x-a.x,player.z-a.z)>offerRange(a)+.3)return false;
    if(time-a.poke>1.5)a.poke=time;
    return pettable(a)?'pet':true;
  };
  update.debug=()=>animals;
  return update;
};
