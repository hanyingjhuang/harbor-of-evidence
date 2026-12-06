// The two places the internship adds to the map: 汐尾研究所 on the back road behind the school, and the
// city hospital on the north town's main street, one bus ride from the village. Built last, on its own
// random sequence, so nothing already placed in the village moves.
(function(root){
'use strict';
const L=root.villageLayout,P=Math.PI,N=P,S=0,E=P/2,W=-P/2;
const spot=(id,x,z,heading=S,extra={})=>{L.spots[id]={id,x,z,heading,...extra}};
const INST={x0:-18,x1:-2,z0:-60,z1:-48},HOSP={x0:-13,x1:8.5,z0:-168,z1:-155};
// The institute: a whiteboard on the back wall, a lab bench along the east side, desks on the west.
spot('inst.board',-11,-57.4,S);spot('inst.bench',-4.6,-55.5,W);spot('inst.desk',-15.4,-52.6,E);spot('inst.door',-10,-46.6,S);
// The hospital: the front counter, the molecular lab, the clinic desk and the pathology bench.
spot('hosp.counter',-1.6,-158.2,S);spot('hosp.lab',5.6,-162.8,W);spot('hosp.desk',-9.6,-162.6,E);spot('hosp.path',-5,-165.6,S);
// Where the bus leaves the player: in front of each place, facing the door.
spot('hosp.stop',-2,-153.4,N);spot('busstop.post',4.4,-43.4,S);spot('busstop.chief',8.2,-41.6,W);
// Where the cases' townspeople wait, at the landmarks the script names, and 郭其安's desk in the reading room.
spot('photo.a',-53,15.4,3.14);spot('photo.b',-54.4,14.4,1.85);spot('photo.c',-53.7,12.8,0.53);spot('inn.a',41,13,-2.36);spot('busstop.a',9.4,-44,-1.57);spot('busstop.b',6.8,-44.7,1.04);spot('busstop.c',8.4,-45.4,-0.28);spot('busstop.d',9.6,-42.4,-2.36);spot('plaza.a',5.4,-4,-1.57);spot('plaza.b',4.4,-2.6,-2.86);spot('plaza.c',2.8,-3.3,2.1);spot('farm.a',64.2,-3.6,-1.57);spot('pharmacy.a',11.8,11.4,-1.57);spot('school.a',-19.7,-21.2,-1.57);spot('school.b',-20.6,-19.6,-2.63);spot('school.c',-22.4,-19.6,2.63);spot('station.a',-121.6,0,-1.57);spot('station.b',-122.6,1.4,-2.86);spot('hall.a',28.4,-2.6,-2.86);spot('hall.b',27,-5,0.79);spot('hall.c',26.7,-2.7,2.36);spot('field.a',-19.7,-28,-1.57);spot('field.b',-20.6,-26.4,-2.63);spot('market.a',-23.6,22.4,-2.86);spot('market.b',-25.2,20.3,1.04);spot('jetty.a',7.4,45,-1.57);spot('jetty.b',6.4,46.4,-2.86);spot('quay.a',-16.6,28,-1.57);spot('bridge.a',-78.6,2.4,-1.85);spot('salon.a',59,10,-0.79);spot('noodle.a',0.6,14,1.57);spot('sundry.a',-38.4,13.4,1.85);spot('sundry.b',-38.1,14.9,2.62);spot('sundry.c',-37,10,0);spot('pond.a',-59.4,-14,-1.57);spot('cai.a',-44.6,-24,-1.57);spot('netshed.a',-41.3,22.3,-0.53);spot('hall.qian',25.8,-4,1.57);spot('hall.d',27.3,-6.5,0.27);
root.villageIntern={INST,HOSP,ride:{village:{x:6,z:-41.5,h:S},city:{x:-2,z:-153.4,h:N}}};

root.buildInternPlaces=function(api,K){
  const {slab,box,sign,look,solid,shophouse,shelf,pot,lamps,rnd,pick,HP}=K;
  K.seed(424242);
  const H1=3.9;
  // Fittings both rooms share: a tiled floor, a painted dado along the walls, ceiling lights, notices and plants.
  const fit=(r,id,tileA,tileB,dado,notes)=>{
    const {x0,x1,z0,z1}=r;
    for(let x=x0+.3;x<x1-.3;x+=.6)for(let z=z0+.3;z<z1-.3;z+=.6){const k=(Math.round((x-x0)/.6)+Math.round((z-z0)/.6))%2;slab(x,Math.min(x+.6,x1-.3),.031,.036,z,Math.min(z+.6,z1-.3),k?tileA:tileB,look('stone',{roof:id}));}
    slab(x0+.2,x1-.2,0,1.05,z0+.2,z0+.24,dado,look('paint',{roof:id}));
    for(const x of [x0+.2,x1-.24])slab(x,x+.04,0,1.05,z0+.2,z1-.3,dado,look('paint',{roof:id}));
    for(let x=x0+2;x<x1-1;x+=3.2)for(let z=z0+2;z<z1-1;z+=3.6){box(x,H1-.34,z,1.2,.05,.3,'#f6f6ef',look('lamp',{roof:id}));box(x,H1-.3,z,1.3,.04,.4,'#d9d9d2',look('metal',{roof:id}));}
    notes.forEach(([x,y,w,h,col],k)=>{slab(x,x+w,y,y+h,z0+.24,z0+.26,col,look('fabric',{roof:id}));for(let j=0;j<3;j++)slab(x+.08,x+w-.08-(j%2)*.15,y+h-.2-j*.14,y+h-.16-j*.14,z0+.26,z0+.265,'#5a5f62',look('paint',{roof:id}));});
    for(const [x,z] of [[x0+.7,z1-.8],[x1-.7,z1-.8]])pot(x,z,1.1);
  };
  // ---------- 汐尾研究所 ----------
  {
    const {x0,x1,z0,z1}=INST;
    shophouse('institute',{x0,x1,z0,z1,front:'s',floors:3,arcade:0,room:true,tone:'#e9e7e1'});
    sign('x',z1,1,x0+1.2,x1-1.2,H1+.2,H1+1.05,'#f4f1e8','#24476e','institute',['汐尾研究所','XIWEI RESEARCH INSTITUTE']);
    // Whiteboard with two columns, the way 沈知微 keeps it.
    slab(-14.5,-7.5,1,2.3,z0+.22,z0+.28,'#f7f7f4',look('metal',{roof:'institute'}));
    slab(-11.03,-10.97,1.05,2.25,z0+.28,z0+.3,'#9aa3a6',look('metal',{roof:'institute'}));
    for(const [a,b,c] of [[-14,-11.6,'#c0392b'],[-10.4,-8.2,'#2a5f9a']])slab(a,b,1.95,1.99,z0+.28,z0+.3,c,look('paint',{roof:'institute'}));
    // Lab bench: a long counter with sample racks and a microscope.
    box(-3,.45,-55.5,1,.9,6,'#e6e8e6',solid('metal',{roof:'institute'}));
    box(-3,.92,-55.5,1.06,.04,6.06,'#2f3335',look('stone',{roof:'institute'}));
    for(const z of [-57.6,-55.6,-53.4]){box(-3.1,1.02,z,.3,.14,.5,'#d9dcdc',look('metal',{roof:'institute'}));for(let k=0;k<5;k++)box(-3.1,1.12,z-.2+k*.1,.04,.12,.04,['#c94b3a','#3c76a8','#e2c35a','#5c9a6b','#ebe5d3'][k],look('glass',{roof:'institute'}));}
    box(-3.2,1.12,-54.4,.22,.3,.3,'#2b2e30',look('metal',{roof:'institute'}));
    // Desks and shelves on the west side.
    for(const z of [-54.5,-51])HP.place(api,'foldTable',-16,z,0,{w:1.4,d:.8,h:.76,color:'#d9d2c2',legs:'#6f6a60'});
    shelf(-17.3,-57.5,2.2,.45,2,E,true,'#8b7b63','institute');
    HP.place(api,'chair',-15.2,-54.5,W,{color:'#3f5a6b'});HP.place(api,'chair',-15.2,-51,W,{color:'#3f5a6b'});
    slab(x0+.6,x1-.6,0,.02,z1,z1+1.6,'#b9b4a8',look('paving'));
    fit(INST,'institute','#e4e1d8','#cfd3d0','#7f9aa3',[[-6.6,1.2,.6,.8,'#f2efe4'],[-5.8,1.4,.5,.7,'#e8eef2'],[-16.6,1.3,.7,.9,'#f6e7c8']]);
    // Binders and sample boxes on the shelf, a fridge, a fume hood and a water dispenser.
    for(let k=0;k<32;k++)box(-17.15,.32+(k%4)*.46,-58.5+Math.floor(k/4)*.25,.3,.32,.06,pick(['#2f5f8a','#c94b3a','#e2c35a','#eee9da','#5c9a6b']),look('fabric',{roof:'institute'}));
    box(-2.7,.95,-59.2,.8,1.9,.7,'#eef0f0',solid('metal',{roof:'institute'}));box(-2.33,1.2,-59.2,.03,.5,.04,'#9aa0a2',look('metal',{roof:'institute'}));
    box(-6.5,1.1,-59.4,1.6,2.2,.8,'#e1e4e3',solid('metal',{roof:'institute'}));box(-6.5,1.15,-59,1.4,.7,.02,'#b9cfd6',look('glass',{roof:'institute'}));
    box(-17.4,.6,-49.2,.35,1.2,.35,'#e9ecec',solid('metal',{roof:'institute'}));box(-17.4,1.35,-49.2,.28,.3,.28,'#8fb7d4',look('glass',{roof:'institute'}));
    for(const z of [-54.5,-51]){box(-16.2,.86,z,.5,.32,.04,'#202426',look('metal',{roof:'institute'}));box(-15.9,.78,z+.2,.36,.02,.26,'#f2efe4',look('fabric',{roof:'institute'}));}
  }
  // ---------- 市立醫院 ----------
  {
    const {x0,x1,z0,z1}=HOSP;
    shophouse('hospital',{x0,x1,z0,z1,front:'s',floors:5,arcade:0,room:true,tone:'#eef0ee'});
    sign('x',z1,1,x0+3,x1-3,H1+.25,H1+1.25,'#f4f6f4','#1f6b4a','hospital',['市立醫院','CITY HOSPITAL']);
    // A red cross over the door, an entrance canopy and a drop-off apron.
    slab(-2.55,-1.45,H1+1.5,H1+3.1,z1+.02,z1+.14,'#c8312b',look('metal',{roof:'hospital'}));
    slab(-2.8,-1.2,H1+2.05,H1+2.55,z1+.02,z1+.14,'#c8312b',look('metal',{roof:'hospital'}));
    slab(-6,2,3.1,3.3,z1,z1+2.6,'#dfe3e2',look('metal'));
    for(const x of [-5.8,1.8]){slab(x-.08,x+.08,0,3.1,z1+2.4,z1+2.56,'#b8bdbc',solid('metal'));}
    slab(x0,x1,0,.03,z1,-152,'#c4c0b5',look('paving'));
    // Front counter, lab bench with an analyzer, a clinic desk and a light box for slides.
    box(-1.6,.5,-159.4,3.2,1,.6,'#e3e6e4',solid('stone',{roof:'hospital'}));
    box(6.8,.45,-162.8,.9,.9,4,'#e6e8e6',solid('metal',{roof:'hospital'}));
    box(6.8,1.15,-163.6,.7,.5,.7,'#d4d8d8',look('metal',{roof:'hospital'}));
    HP.place(api,'foldTable',-10.6,-162.6,0,{w:1.2,d:.8,h:.76,color:'#d9d2c2',legs:'#6f6a60'});
    box(-5,.85,-166.8,1.6,.06,.8,'#f2f4f6',look('lamp',{roof:'hospital'}));
    box(-5,.42,-166.8,1.6,.82,.8,'#cfd4d4',solid('metal',{roof:'hospital'}));
    for(const x of [-11,-8,4,7])HP.place(api,'chair',x,-157.2,S,{color:'#6f8fa6'});
    fit(HOSP,'hospital','#e9ece8','#d5dcd9','#6aa38c',[[-12.4,1.3,.7,.9,'#eaf3ee'],[-11.4,1.4,.5,.7,'#f6e7c8'],[2.6,1.3,.8,.9,'#e8eef2'],[3.6,1.5,.5,.6,'#f2efe4']]);
    // A row of waiting seats, a queue display, files behind the counter, sample racks and a slide cabinet.
    for(let k=0;k<6;k++){HP.place(api,'chair',-12+k*.62,-160.2,P,{color:'#5f86a3'});}
    box(-1.6,2.6,-165.6,1.4,.5,.06,'#1d2a2a',look('metal',{roof:'hospital'}));box(-1.6,2.6,-165.56,1.2,.32,.02,'#5fd08f',look('lamp',{roof:'hospital'}));
    box(-1.65,.9,-160.7,3.2,1.8,.12,'#c9cfcc',solid('metal',{roof:'hospital'}));for(let k=0;k<5;k++)box(-1.65,.1+k*.42,-160.45,3.2,.03,.4,'#b8bebb',look('metal',{roof:'hospital'}));
    for(let k=0;k<40;k++)box(-3+(k%10)*.3,.3+Math.floor(k/10)*.42,-160.4,.06,.34,.28,pick(['#e8d38a','#a9c4d6','#eee9da','#d9b4a0']),look('fabric',{roof:'hospital'}));
    for(const z of [-164.4,-163.2,-162,-161.2])for(let k=0;k<5;k++)box(6.6,1.02,z-.2+k*.1,.04,.14,.04,['#c94b3a','#3c76a8','#e2c35a','#5c9a6b','#ebe5d3'][k],look('glass',{roof:'hospital'}));
    box(-7.6,.6,-167.4,1.2,1.2,.5,'#c8ccc9',solid('metal',{roof:'hospital'}));for(let k=0;k<6;k++)box(-7.6,.2+k*.18,-167.14,1.1,.02,.02,'#8f9592',look('metal',{roof:'hospital'}));
    box(-10.4,.88,-162.6,.5,.32,.04,'#202426',look('metal',{roof:'hospital'}));
  }
  // ---------- The bus stop sign in front of the hospital ----------
  HP.place(api,'bench',3.4,-152.6,S);
  api.beginObject(20001);
  slab(1.97,2.03,0,2.4,-152.2,-152.14,'#5d6763',solid('metal'));
  slab(1.6,2.4,1.7,2.3,-152.24,-152.1,'#2f7a5e',look('metal'));
  api.endObject();
  api.secret(20001,2,-152.2,()=>root.villageThing?.('ride'),'搭公車');
  api.label?.({x:2,y:2,z:-152.08,ry:0,w:.76,h:.56,lines:['公車','汐尾村'],bg:'#2f7a5e',fg:'#ffffff'});
  // And the one at the village stop.
  api.beginObject(20002);
  slab(8.17,8.23,0,2.4,-44.2,-44.14,'#5d6763',solid('metal'));
  slab(7.8,8.6,1.7,2.3,-44.24,-44.1,'#2f7a5e',look('metal'));
  api.endObject();
  api.secret(20002,8.2,-44.2,()=>root.villageThing?.('ride'),'搭公車');
};
})(window);
