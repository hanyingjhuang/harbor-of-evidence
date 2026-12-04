// An eight-meter coastal workboat lying alongside the campus quay.
// Local X runs stern to bow. The waterline is local Y=0.
window.buildHarborBoat = function buildHarborBoat(api) {
  const X = 6.4, Y = -.95, Z = 21.20;
  const m = {material:'metal'}, timber = {material:'wood'}, rubber = {material:'fabric'}, glass = {material:'glass'};
  const cream='#e5ddc8',teal='#437579',deep='#294b53',rail='#abb3a5',rope='#b6a480',red='#b25a41';
  const xyz = (x,y,z) => [X+x,Y+y,Z+z];
  const box = (x,y,z,w,h,d,c,mat=m) => api.box(...xyz(x,y,z),w,h,d,c,mat);
  function face(points,color,mat=m) {
    const ids=[];
    for(let n=1;n+1<points.length;n++)ids.push(0,n,n+1,0,n+1,n);
    api.mesh(points.flatMap(p=>xyz(...p)),ids,color,mat);
  }
  function rod(a,b,r,color,mat=m,sides=8) {
    const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);
    if(len<.0001)return;
    const v=d.map(x=>x/len);
    const side=Math.abs(v[1])<.9?[v[2],0,-v[0]]:[0,v[2],-v[1]];
    const u=side.map(x=>x/Math.hypot(...side));
    const t=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
    const verts=[],idx=[];
    for(const p of [a,b])for(let j=0;j<sides;j++){
      const angle=j*2*Math.PI/sides;
      verts.push(...xyz(...p.map((q,i)=>q+r*(u[i]*Math.cos(angle)+t[i]*Math.sin(angle)))));
    }
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides;idx.push(j,k,j+sides,k,k+sides,j+sides);
    }
    api.mesh(verts,idx,color,mat);
  }
  // Successive transverse hull sections define the sheer, tumblehome and keel.
  // Each section stores longitudinal position, beam radius and local deck level.
  const stations=[[-3.85,1.00,.68],[-3.45,1.17,.67],[-2.4,1.24,.64],[-.8,1.28,.64],[.8,1.22,.67],[1.9,1.06,.74],[2.8,.78,.85],[3.55,.40,1.00],[3.96,.055,1.12]];
  const profile=[
    [0,-.54,'#795348'],[.45,-.42,'#86594b'],[.80,-.16,'#97624d'],
    [.94,.015,deep],[.97,.14,teal],[1.0,.48,cream],[1.0,.88,cream],[.99,.95,deep],[.985,1,teal]
  ];
  function chine(section,layer,side) {
    const [x,w,h]=section,[fraction,y]=profile[layer];
    const lift=x>2?(x-2)*.10:0;
    return [x, y>0?y*h:y+lift*(1-fraction),side*fraction*w];
  }
  for(let i=0;i+1<stations.length;i++){
    const s=stations[i],n=stations[i+1];
    for(const sign of [-1,1])for(let j=0;j+1<profile.length;j++)
      face([chine(s,j,sign),chine(n,j,sign),chine(n,j+1,sign),chine(s,j+1,sign)],profile[j][2]);
    face([chine(s,8,-1),chine(n,8,-1),chine(n,8,1),chine(s,8,1)],'#aea794');
    for(const sign of [-1,1])rod(chine(s,8,sign),chine(n,8,sign),.032,deep,rubber);
  }
  for(const end of [stations[0],stations.at(-1)])for(let j=0;j+1<profile.length;j++)
    face([chine(end,j,-1),chine(end,j,1),chine(end,j+1,1),chine(end,j+1,-1)],profile[j][2]);
  // Raised cabin coaming, raked windscreen, rounded roof lip, working side door.
  box(.50,.77,0,2.55,.21,1.68,teal);
  box(.43,1.20,0,2.28,.71,1.58,cream);
  for(const side of [-1,1]){
    const z=.792*side,zg=.799*side;
    face([[-.71,1.51,z],[1.59,1.51,z],[1.31,2.03,.73*side],[-.66,2.03,.73*side]],cream);
    for(const [l,r] of [[-.575,-.035],[.055,.623],[.709,1.285]]){
      const skew=r>1?.103:0;
      face([[l,1.57,zg],[r+.12*skew,1.57,zg],[r-skew,1.96,.749*side],[l,1.96,.749*side]],deep);
      face([[l+.025,1.60,zg+.003*side],[r-.025,1.60,zg+.003*side],[r-skew-.022,1.93,.754*side],[l+.025,1.93,.754*side]],'#597e83',glass);
    }
    rod([-.63,.91,zg],[-.63,1.96,.752*side],.010,'#84938a');
    rod([-.005,.91,zg],[-.005,1.96,.752*side],.010,'#84938a');
    box(-.115,1.405,zg+.020*side,.12,.021,.034,'#52686b');
  }
  face([[1.59,1.51,-.792],[1.59,1.51,.792],[1.31,2.03,.73],[1.31,2.03,-.73]],cream);
  for(const sign of [-1,1]){
    face([[1.566,1.565,sign*.04],[1.566,1.565,sign*.72],[1.342,1.971,sign*.674],[1.342,1.971,sign*.04]],'#587a7e',glass);
    rod([1.564,1.59,sign*.15],[1.422,1.84,sign*.50],.012,'#354b4c');
  }
  face([[-.712,1.51,-.792],[-.712,1.51,.792],[-.662,2.03,.73],[-.662,2.03,-.73]],cream);
  face([[-.707,1.57,-.52],[-.707,1.57,.52],[-.673,1.93,.48],[-.673,1.93,-.48]],'#5e7e83',glass);
  box(.33,2.045,0,2.42,.09,1.77,deep);
  box(.33,2.103,0,2.37,.041,1.73,'#c4c4ad');
  box(.82,2.144,0,.47,.043,.47,'#98a99d');
  rod([-.36,2.11,.10],[-.37,2.85,.13],.021,'#727e76');
  rod([-.37,2.83,.13],[-.44,3.36,.14],.009,'#666e66');
  box(-.37,2.58,.13,.43,.065,.10,'#c7cdbb');
  // The aft cockpit is left clear around two timber lockers and a grated hatch.
  box(-2.09,.662,0,1.10,.041,.80,deep);
  for(let n=0;n<9;n++)box(-2.56+n*.118,.689,0,.036,.021,.742,'#949b8c');
  for(const side of [-1,1]){
    box(-2.24,.79,.93*side,1.14,.25,.31,'#a89c81',timber);
    box(-2.24,.926,.93*side,1.20,.035,.37,'#c3ab83',timber);
    for(let i=0;i<3;i++)box(-2.24,.947,(.81+.105*i)*side,1.17,.006,.008,'#958568',timber);
  }
  for(const side of [-1,1]){
    const posts=[[1.82,.75,1.05],[2.5,.83,.85],[3.16,.93,.57],[3.62,1.055,.31]];
    for(const [x,h,z] of posts)rod([x,h,side*z],[x,h+.40,side*z],.018,rail);
    for(let i=0;i<posts.length-1;i++){
      const [x,h,z]=posts[i],[nx,nh,nz]=posts[i+1];
      for(const rise of [.22,.40])rod([x,h+rise,side*z],[nx,nh+rise,side*nz],.015,rail);
    }
    rod([3.62,1.455,side*.31],[3.86,1.47,0],.018,rail);
  }
  const cleat=(x,h,z)=>{
    box(x,h+.029,z,.17,.058,.09,'#666f69');
    rod([x-.16,h+.075,z],[x+.16,h+.075,z],.025,'#a1a497');
  };
  cleat(2.70,.855,-.61);cleat(-3.40,.68,-.87);
  // Bow and stern lines lead outward to existing quay posts at world X 12 and 0.
  function line(a,b,sag){
    const n=8;
    let from=a;
    for(let i=1;i<=n;i++){
      const t=i/n,p=a.map((v,j)=>v+(b[j]-v)*t);
      p[1]-=4*sag*t*(1-t);
      rod(from,p,.019,rope,timber,6);from=p;
    }
  }
  line([2.70,.927,-.61],[12-X,.32-Y,19.57-Z],.13);
  line([-3.40,.755,-.87],[-X,.32-Y,19.57-Z],.16);
  // Fenders hang from individual lashings just above the waterline.
  for(const [x,z,h] of [[-2.87,-1.21,.66],[-.52,-1.28,.65],[1.70,-1.10,.74]]){
    line([x,h,z],[x+.023,h-.19,z-.105],.012);
    api.ellipsoid(...xyz(x+.023,h-.34,z-.105),.095,.168,.083,'#a7ac9d',rubber);
    rod([x+.023,h-.203,z-.105],[x+.023,h-.173,z-.105],.027,deep,rubber);
  }
};
