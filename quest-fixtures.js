// Working fittings mounted beside exterior entrances. Local dimensions are meters.
window.installQuestFixtures=function(writer,setup){
  if(!setup?.rooms?.length)return;
  const {theme,cfg}=setup;
  const iron='#525853',zinc='#a6aaa0',brass='#b09360',ivory='#dbd7c5';
  for(const [index,room] of setup.rooms.entries()){
    const side=index?-1:1, cx=side*(room.w/2-1.38), cz=room.d/2+.19;
    const cs=Math.cos(room.yaw),sn=Math.sin(room.yaw);
    const point=(u,y,v)=>[room.x+(cx+u)*cs+(cz+v)*sn,y,room.z-(cx+u)*sn+(cz+v)*cs];
    const box=(u,y,v,w,h,d,col,material='metal')=>writer.box(...point(u,y,v),w,h,d,col,{material,ry:room.yaw});
    function strip(x,y,x2,y2,v,width,col){
      const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)||1,ex=-dy*width/(2*len),ey=dx*width/(2*len);
      const vs=[point(x+ex,y+ey,v),point(x2+ex,y2+ey,v),point(x2-ex,y2-ey,v),point(x-ex,y-ey,v)];
      writer.mesh(vs.flat(),[0,2,1,0,3,2],col,{material:'metal'});
    }
    function disc(u,y,v,r,col,material='metal'){
      const verts=[point(u,y,v)],indices=[];
      for(let i=0;i<32;i++){const a=2*Math.PI*i/32;verts.push(point(u+r*Math.cos(a),y+r*Math.sin(a),v));indices.push(0,1+i,1+(i+1)%32)}
      writer.mesh(verts.flat(),indices,col,{material});
    }
    function dial(x,y,r,angle){
      disc(x,y,.087,r,iron);disc(x,y,.089,r*.89,ivory);
      for(let n=0;n<11;n++){const a=-.68+n*.45;strip(x-r*.77*Math.cos(a),y+r*.77*Math.sin(a),x-r*.62*Math.cos(a),y+r*.62*Math.sin(a),.092,.008,iron)}
      strip(x,y,x-r*.64*Math.cos(angle),y+r*.64*Math.sin(angle),.094,.011,iron);disc(x,y,.096,.017,brass);
    }
    function conduit(x,y,h){box(x,y,.052,.034,h,.035,zinc);for(let k=-1;k<=1;k++)box(x,y+k*h*.40,.075,.081,.027,.024,iron)}
    function louvers(x,y,w,h,count){
      box(x,y,.055,w,h,.10,iron);for(let n=0;n<count;n++)box(x,y-h/2+(n+.6)*h/count,.13,w*.9,h/count*.47,.055,zinc);
    }
    switch(cfg.biome){
      case 'city':
        for(let i=0;i<3;i++){const x=(i-1)*.30;box(x,1.68,.052,.26,.42,.09,'#7b806d');dial(x,1.72,.086,1+i*.55);conduit(x,.92,1.09)}break;
      case 'library':
        box(0,1.31,.095,.94,.29,.16,'#785f43','wood');box(0,1.34,.182,.72,.091,.01,iron);box(0,1.39,.22,.83,.024,.086,brass);
        for(let i=0;i<3;i++)box((i-1)*.26,1.16,.11,.031,.12,.12,brass);break;
      case 'hill':
        box(0,1.61,.05,.67,.82,.07,'#667168');for(let i=0;i<4;i++){disc(-.17+i%2*.34,1.42+Math.floor(i/2)*.35,.091,.115,brass);disc(-.17+i%2*.34,1.42+Math.floor(i/2)*.35,.095,.084,i%2?'#718988':'#9baaa1','glass')}break;
      case 'alpine':
        box(0,1.60,.04,.84,.57,.076,'#70817e');dial(-.16,1.63,.165,.85);conduit(.21,1.54,.38);
        for(let i=0;i<8;i++)box(.28,1.39+i*.046,.08,i%2?.044:.073,.007,.009,ivory);break;
      case 'canyon':
        for(let i=0;i<3;i++){box(0,1.06+i*.28,.07,.97,.085,.14,'#735643','wood');for(let j=0;j<4;j++){
          const p=point(-.35+j*.22,1.15+i*.28,.085);
          writer.ellipsoid(...p,.09,.06+.018*Math.sin(i+j),.066,['#a66b4e','#d5af74','#ad826a','#b7aa8d'][(i+j)%4],{material:'stone',segments:9,rings:5});}}break;
      case 'estuary':
        box(0,1.35,.046,.19,1.95,.067,ivory);for(let i=0;i<28;i++)box(-.045, .43+i*.066,.087,i%5?.059:.106,.014,.012,'#4d6a6c');break;
      case 'rainforest':
        conduit(-.17,1.1,1.83);dial(-.17,1.73,.119,2.15);box(.16,1.24,.09,.39,.35,.15,'#728377');louvers(.16,1.24,.28,.20,5);break;
      case 'dunes':
        louvers(0,1.67,.90,.56,8);for(let i=0;i<5;i++)box((i-2)*.175,1.68,.155,.012,.53,.025,'#907f67');break;
      case 'railyard':
        box(0,1.63,.065,.40,.90,.12,iron);for(let i=0;i<3;i++){disc(0,1.34+i*.28,.141,.101,['#6f8370','#bda168','#9e6658'][i],'glass');box(0,1.45+i*.28,.19,.24,.028,.17,iron)}conduit(0,.71,.93);break;
      case 'terraces':
        box(0,1.26,.06,.87,.49,.1,'#667b71');for(let i=0;i<3;i++){const x=(i-1)*.24;conduit(x,.82,.69);disc(x,1.26,.135,.083,brass);strip(x-.055,1.21,x+.055,1.31,.139,.018,iron)}break;
      case 'cloister':
        box(0,1.67,.04,.76,.76,.07,'#725e4d','wood');disc(0,1.67,.084,.315,brass);disc(0,1.67,.088,.288,ivory);
        for(let i=0;i<12;i++){const a=i*Math.PI/6;strip(.24*Math.cos(a),1.67+.24*Math.sin(a),.27*Math.cos(a),1.67+.27*Math.sin(a),.092,.015,iron)}strip(0,1.67,.12,1.81,.096,.028,iron);strip(0,1.67,-.205,1.73,.097,.013,iron);break;
      case 'cleanroom':
        box(0,1.54,.051,.80,.53,.10,zinc);dial(-.19,1.54,.13,1.65);louvers(.17,1.53,.31,.27,6);break;
      case 'orchard':
        box(0,1.62,.042,1.10,.15,.085,'#85674d','wood');
        for(let i=0;i<4;i++){const x=(i-1.5)*.235;box(x,1.43,.098,.037,.32,.04,'#a27e50','wood');box(x,1.20,.091,.098,.16,.042,zinc);for(let j=0;j<3;j++)box(x+(j-1)*.038,1.09,.093,.013,.12,.016,iron)}break;
    }
  }
};
