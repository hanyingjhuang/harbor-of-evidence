// Layout of 汐尾村 in meters. +X runs east, +Z runs south toward the sea, Y is up.
// Headings follow the engine: 0 faces +Z (south), PI faces -Z (north), PI/2 faces +X (east).
(function(root){
'use strict';
const P=Math.PI,E=P/2,W=-P/2,N=P,S=0;
const bounds={x0:-340,x1:340,z0:-230,z1:62};

// Buildings. front is the side that faces its street or yard: n, s, e or w.
// arcade is the depth of the covered walkway (騎樓) inside the footprint.
const buildings={
  photo:   {name:'阿輝照相館',x0:-58,x1:-50,z0:10,z1:20,front:'n',floors:3,arcade:2.6,room:true,tone:'#e8bca4'},
  houseS1: {x0:-50,x1:-42,z0:10,z1:20,front:'n',floors:3,arcade:2.6,tone:'#efe0c2'},
  sundry:  {name:'阿珠雜貨店',x0:-42,x1:-34,z0:10,z1:20,front:'n',floors:2,arcade:2.6,room:true,tone:'#cfe0c6'},
  noodle:  {name:'阿娥麵店',x0:-4,x1:6,z0:10,z1:20,front:'n',floors:2,arcade:2.6,room:true,tone:'#e9cf9c'},
  pharmacy:{name:'安康藥局',x0:6,x1:14,z0:10,z1:20,front:'n',floors:3,arcade:2.6,room:true,tone:'#f2ebdc'},
  clinic:  {name:'汐尾衛生所',x0:18,x1:32,z0:10,z1:22,front:'n',floors:2,arcade:0,room:true,tone:'#f1ede2'},
  inn:     {name:'海角民宿',x0:36,x1:46,z0:10,z1:20,front:'n',floors:3,arcade:2.6,room:true,tone:'#c9dbe3'},
  houseS2: {x0:46,x1:54,z0:10,z1:20,front:'n',floors:3,arcade:2.6,tone:'#e0ae86'},
  salon:   {name:'阿蘭美髮',x0:54,x1:62,z0:10,z1:20,front:'n',floors:2,arcade:2.6,tone:'#efc9c4'},
  houseN1: {x0:-60,x1:-52,z0:-8,z1:2,front:'s',floors:3,arcade:2.6,tone:'#e9cf9c'},
  houseN2: {x0:-52,x1:-44,z0:-8,z1:2,front:'s',floors:2,arcade:2.6,tone:'#c9dbe3'},
  shui:    {name:'阿水伯家',x0:-44,x1:-36,z0:-8,z1:2,front:'s',floors:2,arcade:2.6,tone:'#e0ae86'},
  houseN3: {x0:-30,x1:-22,z0:-8,z1:2,front:'s',floors:3,arcade:2.6,tone:'#efe0c2'},
  houseN4: {x0:-22,x1:-14,z0:-8,z1:2,front:'s',floors:3,arcade:2.6,tone:'#e8bca4'},
  hall:    {name:'汐尾社區活動中心',x0:18,x1:34,z0:-10,z1:2,front:'s',floors:2,arcade:0,room:true,tone:'#f0e2c4'},
  houseN5: {x0:36,x1:44,z0:-8,z1:2,front:'s',floors:3,arcade:2.6,tone:'#cfe0c6'},
  houseN6: {x0:44,x1:52,z0:-8,z1:2,front:'s',floors:2,arcade:2.6,tone:'#ead5b0'},
  temple:  {name:'汐尾天后宮',x0:-6,x1:10,z0:-30,z1:-14,front:'s',room:true},
  cai:     {name:'蔡家古厝',x0:-58,x1:-36,z0:-38,z1:-16,front:'s',room:true},
  brewery: {name:'阿土伯酒坊',x0:24,x1:38,z0:-34,z1:-22,front:'s',room:true,tone:'#c98468'},
  yijun:   {name:'怡君家',x0:42,x1:52,z0:-32,z1:-22,front:'s',floors:2,room:true,tone:'#e6d2b8'},
  school:  {name:'汐尾國小',x0:-28,x1:-15,z0:-41,z1:-34,front:'s',floors:2},
  market:  {name:'漁會拍賣場',x0:-32,x1:-14,z0:16,z1:26},
  netshed: {name:'漁具間',x0:-45,x1:-38,z0:21,z1:28,front:'e'},
  farmshed:{name:'阿旺的工寮',x0:60,x1:66,z0:-6,z1:-1,front:'w'},
  pondhut: {name:'魚塭工寮',x0:-70,x1:-64,z0:-38,z1:-33,front:'e'},
  // An old Japanese-era timber house across the back road, with a garden and a bamboo grove behind.
  prof:    {name:'朱教授的老屋',x0:18,x1:30,z0:-66,z1:-57,front:'s',room:true},
  yang:    {name:'羊教授家',x0:-34,x1:-22,z0:-66,z1:-57,front:'s',room:true}
};

// Named places villagers walk to and items rest on. y is the resting height for items.
const spots={};
function spot(id,x,z,heading=S,extra={}){spots[id]={id,x,z,heading,...extra}}
// Inn: the player's room key is at the lobby counter.
spot('arrive',6,-41.5,S);
spot('inn.door',41,8.6,S);spot('inn.lobby',41,15.5,N);spot('inn.table',39,17.2,N,{seat:true});spot('inn.counter',43.6,16,W);
// Noodle shop: kitchen cart in the arcade, tables inside and under the arcade.
spot('noodle.stove',-2.4,11.6,N);spot('noodle.t1',1.5,11.5,E,{seat:true});spot('noodle.t2',3.8,11.5,W,{seat:true});
spot('noodle.t3',-1.6,15.4,E,{seat:true});spot('noodle.t4',1.2,15.4,W,{seat:true});spot('noodle.t5',3.4,17.6,N,{seat:true});
spot('noodle.wipe',2.2,14.2,S);spot('noodle.counter',4.6,18.4,N);
// Surfaces for things left lying around: the back table, the till end of the counter, the salon trolley.
spot('noodle.t6',3.4,15.8,N);spot('sundry.till',-36.5,14.3,W);spot('salon.cart',58.9,12.1,S);
// Street and plaza.
spot('street.w',-46,6,E);spot('street.c',2,6,E);spot('street.e',40,6,W);
spot('plaza.tree.n',-3,-6.9,N,{seat:true});spot('plaza.tree.s',-3,-1.1,S,{seat:true});spot('plaza.tree.e',-.1,-4,E,{seat:true});spot('plaza.tree.w',-5.9,-4,W,{seat:true});
spot('plaza.chess.a',7.2,-3.4,E,{seat:true});spot('plaza.chess.b',9.6,-3.4,W,{seat:true});spot('plaza.chess.c',8.4,-1.9,N,{seat:true});
spot('plaza.burner',2,-10.6,N);spot('plaza.sweep',5,-7,W);spot('plaza.bench',13,-1,N,{seat:true});
// Temple hall.
spot('temple.altar',2,-24.4,N);spot('temple.keeper',6.4,-19.5,E,{seat:true});spot('temple.kneel',2,-21.8,N);spot('temple.table',7.6,-18.5,N);
// Courtyard house.
spot('cai.yard',-47,-20,N);spot('cai.chickens',-50.5,-23.5,W);spot('cai.bench',-44.2,-27.2,S,{seat:true});spot('cai.hall',-47,-32.3,S);
spot('cai.table',-45.4,-33.2,S);spot('cai.chair',-48.8,-31.9,E,{seat:true});spot('cai.desk',-51.2,-32.8,N);
// Photo studio.
spot('photo.counter',-54.8,17.6,N);spot('photo.desk',-56.6,19.3,N);spot('photo.wall',-51.2,15.6,E);
// Sundry store.
spot('sundry.counter',-35,15.2,W);spot('sundry.shelf',-40.4,17.6,N);spot('sundry.front',-38,11.4,N);spot('sundry.stool',-35.8,11.6,W,{seat:true});
// Pharmacy.
spot('pharmacy.counter',10,17.8,N);spot('pharmacy.rack',12.4,14.4,E);spot('pharmacy.front',10,11.4,N);
// Clinic: waiting room, counter, consulting desk and records shelves.
spot('clinic.door',25,8.6,S);spot('clinic.counter',19.6,15.8,E);spot('clinic.desk',30.75,19.2,W,{seat:true});spot('clinic.patient',28.85,19.2,E,{seat:true});spot('clinic.wait1',24.2,13.4,N,{seat:true});
spot('clinic.wait2',25.4,13.4,N,{seat:true});spot('clinic.records',19.4,20.4,W);spot('clinic.board',22.6,11.4,N);
// Activity center: office desk, reading room table and the study laptop.
spot('hall.door',26,3.4,N);spot('hall.office',21.4,-5.8,N,{seat:true});spot('hall.read1',29,-5.2,S,{seat:true});spot('hall.read2',31.2,-3.4,N,{seat:true});
spot('hall.shelf',32.6,-8.4,N);spot('hall.table',30.1,-4.3,N);spot('hall.desk',23.4,-6.4,N);spot('hall.notice',26,2.6,N);
// Harbor.
spot('quay.nets',-26.6,28.4,N);spot('quay.boatA',-30,29.2,S);spot('quay.boatB',-12,29.2,S);spot('quay.bollard',-20,29,S);
spot('market.desk',-23,19.7,N);spot('market.boxes',-21,22.2,S);spot('market.ice',-29,22.1,S);
spot('netshed.in',-41.5,24.5,E,{seat:true});spot('netshed.wall',-44.2,25,E);spot('netshed.floats',-43.2,22.4,E);spot('jetty.end',6,48,S);
spot('salon.work',57.4,10.5,S);spot('salon.chair',57.4,11.4,S,{seat:true});
spot('cai.gate',-45.2,-16.8,N);
spot('beach.bench',24,30.5,S,{seat:true});spot('beach.wall',34,29,S);spot('beach.walk',50,34,S);
// Brewery and the student's house.
spot('brew.vat',29,-28.6,N);spot('brew.bench',32.7,-26.5,E);spot('brew.door',31,-20.6,S);spot('brew.shelf',35.6,-31.4,E);
spot('yijun.desk',44.4,-28.6,N,{seat:true});spot('yijun.laptop',44.4,-29.35,N);spot('yijun.door',47,-20.6,S);spot('yijun.shelf',50.6,-30.6,E);
// Fields, ponds, school, road.
spot('paddy.a',64,-25.8,N);spot('paddy.b',69,-12,W);spot('farm.shed',62.4,-3.6,W,{seat:true});spot('shrine',56,-40.2,N);
spot('pond.a',-68,-8,N);spot('pond.bags',-69.2,-37.1,E);spot('pond.hut',-66.5,-35.6,E,{seat:true});spot('pond.feed',-61.2,-14,W);
// 朱教授's house: desk by the west window, the pinned wall on the north side, a tea table, the porch.
spot('prof.desk',20.9,-62.2,W,{seat:true});spot('prof.wall',26.2,-64.7,N);spot('prof.tea',24,-60.6,N,{seat:true});spot('prof.porch',21.4,-56.5,S,{seat:true});spot('prof.gate',24,-53.4,S);spot('prof.shelf',28.9,-61.5,E);
spot('yang.desk',-32.15,-62.2,W,{seat:true});spot('yang.chart',-25.6,-64.7,N);spot('yang.tea',-28,-60.5,N,{seat:true});spot('yang.porch',-31,-56.5,S,{seat:true});spot('yang.yard',-25.2,-54.6,E);spot('yang.gate',-28,-53.4,S);spot('yang.shelf',-22.9,-61.5,E);
spot('school.gate',-21.5,-21.2,S);spot('school.yard',-21.5,-28,E);spot('busstop',6,-43.2,N,{seat:true});spot('road.w',-40,-41.6,E);
// Private rooms where villagers go when they are out of sight (indoors or out of the village).
const away={
  home:{hidden:true},city:{hidden:true}
};

// Front doors of homes: a villager steps in here and vanishes until the clock brings them out.
const doors={
  ae:[2,10.6],kun:[2,10.6],chief:[26,3.2],keeper:[2,-13.4],xiong:[-41.5,22.2],zhong:[-23,15.2],ama:[-47,-15.4],
  zhiming:[-47,-15.4],hui:[-54,9.4],nurse:[25,8.6],doctor:[6,-41.5],song:[41,8.6],yijun:[47,-20.6],tu:[31,-20.6],
  teacher:[48,3],shui:[-40,3],kai:[10,9.4],zhu:[-38,9.4],fang:[-66,-32.4],de:[-56,3],lan:[58,9.4],wang:[63,-.2],pzhu:[24,-56.2],pyang:[-28,-56.2]
};

const sky='#b5ccd3';
root.villageLayout={bounds,buildings,spots,doors,away,sky};
// Animals the villagers talk about: 阿娥's black dog, the temple cats, 蔡阿嬤's hens, egrets in
// the paddies and ponds, gulls on the quay, sparrows under the banyan.
const animals=[
  {species:'dog',x:4.2,z:8.4,extent:.5,scale:1.55},
  {species:'cat',x:4.4,z:-12.6,extent:.22},{species:'cat',x:-4.6,z:-12.8,extent:.12,scale:.9},
  {species:'chicken',x:-50.5,z:-23.5},{species:'chicken',x:-49.2,z:-22.2},{species:'chicken',x:-51.8,z:-21.9},
  {species:'egret',x:65,z:-22},{species:'egret',x:68.5,z:-15.5},{species:'egret',x:-66,z:-12},
  {species:'gull',x:-17.6,z:29.6},{species:'gull',x:-9.5,z:29.8},
  {species:'gull',x:-8,z:38,flying:true},{species:'gull',x:12,z:44,flying:true},
  {species:'sparrow',x:-1.2,z:-2.2},{species:'sparrow',x:-21.5,z:-27},
  {species:'butterfly',x:55,z:-37.6},{species:'butterfly',x:26,z:-54.5},
  {species:'cat',x:22.6,z:-56.4,extent:.1,scale:.85},
  // 院長, 羊教授's goat, tethered to a stake by his gate.
  {species:'goat',x:-24,z:-53.6,tether:{x:-25.6,z:-53.1,length:1.6}},
  // Beyond the old edge: egrets in the new paddies and along the river, 吳家's hens and dog,
  // a cat that sleeps by the station, sparrows in the square, gulls at the river mouth.
  {species:'egret',x:101,z:-60},{species:'egret',x:111,z:-25},{species:'egret',x:132,z:-66},{species:'egret',x:-110.2,z:-30,extent:.4},
  {species:'chicken',x:127,z:-22},{species:'chicken',x:128.5,z:-20},{species:'chicken',x:122.6,z:-38.6},
  {species:'dog',x:126,z:-14.5,extent:.4},
  {species:'cat',x:-127.4,z:-1.4,extent:.15,scale:.9},
  {species:'sparrow',x:-119,z:-8},{species:'sparrow',x:-126,z:-43},
  {species:'gull',x:-118,z:25.6},{species:'gull',x:-120,z:30,flying:true},
  {species:'butterfly',x:-122,z:-38},{species:'butterfly',x:130,z:-43}
];
// Vehicles on the main street: eastbound in the south lane, westbound in the north lane. A scooter's rider
// is one of the village's people (models/people).
root.villageTraffic=[
  // They come in from the station square in the west and leave at the farm road's end in the east.
  {kind:'scooter',color:'#8f1f24',z:4.1,dir:1,speed:7.5,from:-111,to:138,rider:'Male_Adult_05'},{kind:'scooter',color:'#d8d4c8',z:7.9,dir:-1,speed:6.8,from:-111,to:138,rider:'Female_Adult_07_gray'},
  {kind:'car',color:'#2f5f9e',z:4.3,dir:1,speed:5.6,from:-111,to:138},{kind:'scooter',color:'#2d4a68',z:7.8,dir:-1,speed:8.2,from:-111,to:138,rider:'Wood_Male_01'},
  {kind:'car',color:'#d9d6cc',z:7.7,dir:-1,speed:6.2,from:-111,to:138},{kind:'scooter',color:'#3f8a5a',z:4.1,dir:1,speed:7,from:-111,to:138,rider:'Female_Adult_14_gray'},
  // A fishing boat working along the coast, well offshore.
  {kind:'boat',z:78,dir:-1,speed:2.4,y:-1,turn:-Math.PI/2,range:170,sea:true,start:40}
];
// Ground height, level everywhere but at the shore: the beach falls from 0 at z 26 to -1 m at the waterline
// (z 46), the west shore's stone slope from 0 at z 26 to -1 m at z 31. Builders, walkers and seats all use it.
root.villageGround=(x,z)=>z<=26?0:x>=8?-Math.min(1,(z-26)/20):x>=-142.5&&x<=-104?-Math.min(1,(z-26)/5):0;
root.villageSetup={bounds,sky,cloudCover:.46,viewTarget:{x:6,z:-30},biome:'city',animals,
  wildlife:[{kind:'ground',x:4.4,z:-12.6},{kind:'flight',x:-3,z:-4}]};
// Ambience and the text-only view read the village through the same hooks the old scenes used.
// What each part of the village sounds like: a point, how far it carries, and when it is heard.
// The ambience picks among those within earshot, so walking from the paddies to the main street
// changes what you hear.
const zones=[
  {kind:'traffic',x:0,z:11.2,r:40,hours:[6,22]},        // the village main street
  {kind:'traffic',x:-54,z:-146,r:55,hours:[6,22]},      // the town's back street
  {kind:'traffic',x:-20,z:-60,r:45,hours:[6,22]},       // the frontage road
  {kind:'market',x:-2,z:12.6,r:22,hours:[6.5,20]},      // the noodle shop and the shops beside it
  {kind:'market',x:-244,z:24,r:30,hours:[5,11]},        // the fish market at the harbor
  {kind:'market',x:-54,z:-151,r:28,hours:[8,20]},       // the town's shopping street
  {kind:'harbor',x:-250,z:30,r:60,hours:[0,24]},        // the fishing port
  {kind:'surf',x:0,z:62,r:95,hours:[0,24]},             // the sea off the beach
  {kind:'surf',x:-300,z:50,r:90,hours:[0,24]},
  {kind:'water',x:-94,z:-120,r:34,hours:[0,24]},        // 汐尾溪 under the bridges
  {kind:'water',x:-94,z:10,r:30,hours:[0,24]},          // the river mouth
  {kind:'frogs',x:92,z:-20,r:42,hours:[18,24]},         // the paddies after dark
  {kind:'frogs',x:92,z:-20,r:42,hours:[0,5.5]},
  {kind:'cicada',x:96,z:-210,r:60,hours:[9,17.5]},      // the flower farm and the hills behind it
  {kind:'cicada',x:-60,z:-230,r:55,hours:[9,17.5]},
  {kind:'cicada',x:60,z:-60,r:50,hours:[10,16.5]},
  {kind:'school',x:-54,z:-207,r:46,hours:[7.5,16.5]},   // the junior high and its field
  {kind:'school',x:-21.5,z:-27,r:28,hours:[7.5,16]},    // the village school yard
  {kind:'rail',x:-118,z:4,r:52,hours:[5.5,23]},         // the railway and the level crossing
  {kind:'temple',x:56,z:-41.6,r:26,hours:[5,19]},       // the earth god shrine
  {kind:'temple',x:-14,z:-178,r:30,hours:[5,19]},       // the town temple
  {kind:'dog',x:30,z:-20,r:36,hours:[0,24]},
  {kind:'dog',x:-170,z:-150,r:36,hours:[0,24]},
  {kind:'dog',x:120,z:-150,r:36,hours:[0,24]}
];
root.harborQuestSetup=()=>({name:'汐尾村',biome:'estuary',spawn:{x:9.6,z:-40.8},rooms:[],zones,
  cfg:{channels:[],path:[],features:[[2,-10.6],[-20,29],[-250,30],[-54,-151],[0,62]],
    green:[[-3,-4],[64,-20],[96,-210],[92,-20],[-60,-230],[60,-60]]},
  wildlife:[{kind:'flight',x:-20,z:30}]});
root.getHarborTheme=()=>({name:'汐尾村',accent:'#b5683c'});
})(typeof window!=='undefined'?window:globalThis);
