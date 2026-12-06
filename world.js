/* Harbor campus runtime. Mesh coordinates and camera distances are in meters. */
(function () {
'use strict';
const TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const turn=(a,b,k,dt)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-k*dt));
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const ident=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)m[c*4+r]=a[r]*b[c*4]+a[r+4]*b[c*4+1]+a[r+8]*b[c*4+2]+a[r+12]*b[c*4+3];return m}
function trs(x,y,z,rx=0,ry=0,rz=0,s=1){
  const X=Math.cos(rx),Y=Math.cos(ry),Z=Math.cos(rz),A=Math.sin(rx),B=Math.sin(ry),C=Math.sin(rz);
  return new Float32Array([(Y*Z+B*A*C)*s,X*C*s,(Y*A*C-B*Z)*s,0,(B*A*Z-Y*C)*s,X*Z*s,(B*C+Y*A*Z)*s,0,B*X*s,-A*s,Y*X*s,0,x,y,z,1])
}
function view(eye,at){
  const back=norm(sub(eye,at)),right=norm(cross([0,1,0],back)),up=cross(back,right);
  return new Float32Array([right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,-dot(right,eye),-dot(up,eye),-dot(back,eye),1])
}
function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])}
// Axis-aligned bounds of interleaved vertices (11 floats each), widened by `pad`.
// Ground height under (x,z): level at 0 except where the village slopes (village-map.js).
function ground(x,z){return window.villageGround?.(x,z)||0}
function boundsOf(v,pad=0){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i+=11)for(let k=0;k<3;k++){const x=v[i+k];if(x<lo[k])lo[k]=x;if(x>hi[k])hi[k]=x}
 return [lo[0]-pad,lo[1]-pad,lo[2]-pad,hi[0]+pad,hi[1]+pad,hi[2]+pad]}
// The six clip planes of a view-projection matrix, and whether a box lies at least partly inside them.
function frustumPlanes(m){const r=k=>[m[k],m[4+k],m[8+k],m[12+k]],w=r(3),out=[];
 for(let k=0;k<3;k++){const a=r(k);out.push(w.map((x,i)=>x+a[i]),w.map((x,i)=>x-a[i]))}return out}
function boxInView(planes,b){if(!b)return true;
 for(const p of planes)if(p[0]*(p[0]>0?b[3]:b[0])+p[1]*(p[1]>0?b[4]:b[1])+p[2]*(p[2]>0?b[5]:b[2])+p[3]<0)return false;return true}
function ortho(r,near,far){return new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(far-near),0,0,0,-(far+near)/(far-near),1])}
function clip(m,x,y,z){const w=m[3]*x+m[7]*y+m[11]*z+m[15];return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]}
// A fraction after a material's code picks a surface pattern from harbor-patterns.js while keeping
// that material's shading: brick, wall tile, roof tile and paving are kinds of stone, asphalt, grass, sand
// and road paint kinds of ground, and so on.
const materials={stone:0,brick:.1,walltile:.2,rooftile:.3,paving:.4,ground:1,asphalt:1.1,grass:1.2,sand:1.3,paint:1.4,wood:2,plank:2.1,grain:2.2,glass:3,metal:4,corrugated:4.1,
 leaf:5,water:6,fabric:7,fur:7.2,feather:7.3,hair:7.4,skin:8,prop:9,lamp:10};
const colors=new Map();
function rgb(value){
  if(Array.isArray(value))return value;
  if(colors.has(value))return colors.get(value);
  let str=typeof value==='number'?value.toString(16).padStart(6,'0'):String(value||'#b5b1a1').replace('#','');
  if(str.length===3)str=str.split('').map(x=>x+x).join('');
  const n=parseInt(str,16),c=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];colors.set(value,c);return c;
}
const common=`
precision highp float;
attribute vec3 aPosition,aNormal,aColor;
attribute float aMaterial,aBone;attribute vec4 aSkin;attribute float aSkinW;
attribute vec4 aInst;attribute vec3 aTint;
uniform mat4 uVP,uBones[28],uLight;
uniform bool uActor,uWind,uInst;uniform float uWork,uTime;
// Imported people blend three bones per vertex; the figures' own meshes leave the extra weights at zero.
mat4 skinned(){float w1=aSkin.z/255.,w2=aSkinW/255.;mat4 m=uBones[int(aBone)];if(w1+w2>0.)m=m*(1.-w1-w2)+uBones[int(aSkin.y)]*w1+uBones[int(aSkin.w)]*w2;return m;}
// One copy of an instanced model: aInst holds its place (xyz) and heading (w).
vec3 instTurn(vec3 v){float c=cos(aInst.w),s=sin(aInst.w);return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);}
vec4 position(){
 float mat=aMaterial*.05;
 if(mat>8.5&&mat<9.5&&uWork<.42)return vec4(0.,-180.,0.,1.);
 if(uActor)return skinned()*vec4(aPosition,1.);
 if(uInst)return vec4(instTurn(aPosition)+aInst.xyz,1.);
 vec3 p=aPosition;
 if(uWind){
   float h=clamp(p.y*.21,0.,1.4), bend=h*h;
   float gust=sin(uTime*1.24+p.x*.24+p.z*.17),twist=sin(uTime*2.03+p.z*.76-p.x*.31);
   p.x+=bend*(.084*gust+.018*twist);
   p.z+=bend*(.032*gust+.016*twist);
   p.y-=bend*.009*gust*gust;
 }
 return vec4(p,1.);
}
`;
const vert=common+`
varying vec3 vP,vN,vC,vLocal;varying float vM;varying vec4 vShadow;attribute vec2 aUV;varying vec2 vUV;
void main(){vec4 p=position();vUV=aUV;vLocal=aPosition;vP=p.xyz;vN=uActor?mat3(skinned())*aNormal:uInst?instTurn(aNormal):aNormal;vC=uInst&&aBone>.5?aColor*aTint:aColor;vM=aMaterial*.05;vShadow=uLight*p;gl_Position=uVP*p;}
`;
const shadowVert=common+`void main(){gl_Position=uVP*position();}`;
const shadowFrag=`precision highp float;void main(){float z=gl_FragCoord.z;gl_FragColor=vec4(floor(z*255.)/255.,fract(z*255.),0.,1.);}`;
const frag=`
precision highp float;
varying vec3 vP,vN,vC,vLocal;varying float vM;varying vec4 vShadow;varying vec2 vUV;uniform sampler2D uAtlas,uPat0,uPat1,uPat2,uDet0,uDet1,uDet2;uniform int uLabel;uniform float uPatOn,uDetOn;uniform bool uActor;
uniform vec3 uEye,uSun,uAir,uSunColor,uAmbUp,uAmbDown,uSkyTop,uSkyHor;uniform float uTime,uShadowSize,uFog,uFogStart,uNight,uWet;uniform sampler2D uMap;uniform vec4 uRooms[ROOM_SLOTS],uLamps[12];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
// A pattern value and its change over one texel in each direction, for relief.
vec3 tap(sampler2D s,vec4 ch,vec2 q){float e=1./512.,h=dot(texture2D(s,q),ch);return vec3(h,dot(texture2D(s,q+vec2(e,0.)),ch)-h,dot(texture2D(s,q+vec2(0.,e)),ch)-h);}
// Photo detail maps hold one material per color channel, 1024 texels to a tile. The fourth value is the same
// grain nine times larger and turned, which keeps wide surfaces of unpatterned grain (plaster, concrete, soil,
// grass, sand) from flattening to one color at a distance; bricks, tiles, pavers and road cracks go without it.
vec4 dtap(sampler2D s,vec3 ch,vec2 q){float e=1./1024.,h=dot(texture2D(s,q).rgb,ch);
 return vec4(h,dot(texture2D(s,q+vec2(e,0.)).rgb,ch)-h,dot(texture2D(s,q+vec2(0.,e)).rgb,ch)-h,dot(texture2D(s,mat2(.083,.069,-.069,.083)*q+vec2(.31,.17)).rgb,ch));}
float lit(vec2 uv,float z){vec2 v=texture2D(uMap,uv).rg;return step(z,v.x+v.y/255.);}
// Bilinear comparison between the four nearest texels, so shadow edges are smooth rather than stepped.
float lit4(vec2 uv,float z){vec2 t=uv*uShadowSize-.5,f=fract(t),b=(floor(t)+.5)/uShadowSize;float d=1./uShadowSize;
 return mix(mix(lit(b,z),lit(b+vec2(d,0.),z),f.x),mix(lit(b+vec2(0.,d),z),lit(b+vec2(d),z),f.x),f.y);}
float shadow(vec3 n){
 vec3 q=vShadow.xyz/vShadow.w*.5+.5;
 if(q.x<.003||q.y<.003||q.x>.997||q.y>.997||q.z>1.)return 1.;
 float bias=.00055+.0009*(1.-max(dot(n,uSun),0.)),s=0.,z=q.z-bias;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=lit4(q.xy+vec2(float(x),float(y))*1.25/uShadowSize,z);
 return s/9.;
}
void main(){
 vec3 n=normalize(vN),v=normalize(uEye-vP),l=uSun,h=normalize(l+v);
 float m=vM,noiseValue=noise(vP.xz*1.8+vP.y*2.3),rough=.76,metal=.02,alpha=1.;
 vec3 base=pow(max(vC,vec3(.009)),vec3(2.15));
 // The dominant surface plane keeps scratches and growth rings anchored as
 // the player moves. Fine relief fades with distance to suppress shimmer.
 vec2 uv=abs(n.y)>.72?vP.xz:(abs(n.x)>.65?vP.zy:vP.xy);
 float closeDetail=1.-smoothstep(2.,12.,length(uEye-vP));
 if(m<1.5){
   float macro=noise(uv*.78),aggregate=noise(uv*31.),fleck=noise(uv*112.);
   float pores=smoothstep(.72,.91,aggregate)*closeDetail;
   float seam=abs(noise(uv*2.6+vec2(.55*noise(uv*8.),0.))-.50);
   float fissure=(1.-smoothstep(.002,.018,seam))*smoothstep(.56,.76,macro);
   base*=.85+.22*macro+.08*aggregate-.13*pores-.15*fissure*closeDetail;
   base+=vec3(.013,.011,.008)*smoothstep(.78,.95,fleck)*closeDetail;
   rough=.71+.20*aggregate;
   if(abs(n.y)<.35){
     // Walls weather from the ground up and streak below ledges; damp corners go green.
     float streak=smoothstep(.52,.9,noise(vec2((vP.x+vP.z)*2.2,vP.y*.16)))*smoothstep(.3,2.5,vP.y);
     float splash=exp(-vP.y*1.7);
     base*=1.-.2*splash-.13*streak;
     base=mix(base,base*vec3(.80,.88,.70),splash*.55*smoothstep(.35,.8,noise(uv*.9+3.1)));
   }else if(n.y>.7){
     // Open ground drifts between dusty, damp and grassy patches.
     float patch=noise(vP.xz*.07),wear=noise(vP.xz*.31+7.);
     base*=.88+.24*patch;base=mix(base,base*vec3(.92,1.02,.86),smoothstep(.55,.85,wear)*.5);
     if(vP.z>20.&&vP.y<1.3&&m<1.15){
       // The quay apron is poured in four-meter bays (paved ground only: not grass or sand), with oil and rust stains near the boats.
       float jx=abs(fract(vP.x*.25)-.5),jz=abs(fract(vP.z*.25)-.5),joint=smoothstep(.484,.496,max(jx,jz));
       base*=(1.-.3*joint*closeDetail)*(1.-.16*smoothstep(.6,.86,noise(vP.xz*.45+11.)))*(1.-.1*smoothstep(.5,.9,noise(vP.xz*2.3)));
     }
   }
 }else if(m<2.5){
   vec2 board=uv*vec2(1.9,7.);
   float curl=noise(board*.37),broad=noise(board+curl);
   vec2 cell=floor(uv*vec2(.72,2.3)),offset=fract(uv*vec2(.72,2.3))-.5;
   float knot=length(offset*vec2(1.6,2.8));
   float rings=sin(uv.y*104.+7.*broad+4.*sin(knot*14.)*exp(-knot*4.));
   base*=.82+.22*broad+.095*rings*closeDetail-.14*exp(-knot*15.)*hash(cell);
   rough=.44+.23*broad;
 }else if(m<3.5){
   float film=noise(uv*vec2(10.,1.2));
   rough=.15+.09*film;metal=.16;alpha=.28+.32*pow(1.-abs(dot(n,v)),2.)+.045*film;
 }else if(m<4.5){
   float brushed=noise(uv*vec2(5.,120.)),patina=noise(uv*4.5);
   float scratch=smoothstep(.83,.96,noise(uv*vec2(2.8,160.)+patina))*closeDetail;
   base*=.89+.13*patina+.07*brushed*closeDetail;
   base=mix(base,base*vec3(.79,.86,.78),smoothstep(.70,.91,patina)*.6);
   rough=.30+.18*patina+.12*scratch;metal=.55;
 } else if(m<5.5){base*=.81+.22*noiseValue+.085*noise(vP.xy*19.);rough=.78;}
 else if(m<6.5){
  // Swell from several directions; the short ripples fade with distance so far water does not shimmer.
  vec2 q=vP.xz;float t=uTime,fade=1./(1.+length(uEye-vP)*.05);vec2 g=vec2(0.);
  g+=vec2(.92,.39)*cos(dot(q,vec2(.92,.39))*.55+t*.9)*.07;
  g+=vec2(-.31,.95)*cos(dot(q,vec2(-.31,.95))*1.3+t*1.4)*.045;
  g+=vec2(.6,-.8)*cos(dot(q,vec2(.6,-.8))*2.9+t*2.1)*.03*fade;
  g+=vec2(-.83,-.55)*cos(dot(q,vec2(-.83,-.55))*5.1+t*2.8)*.022*fade*fade;
  g+=(vec2(noise(q*1.7+t*.3),noise(q*1.7-t*.25+5.))-.5)*.08*fade;
  n=normalize(vec3(-g.x,1.,-g.y));
  rough=.12;metal=.19;float fres=.18+.72*pow(1.-max(dot(n,v),0.),3.);base=mix(base,mix(uSkyHor,uSkyTop,.45)*.62,fres);h=normalize(v+l);
  // Foam where the swell meets the beach, the quay and the breakwater.
  float edge=max(max(step(8.,vP.x)*exp(-abs(vP.z-46.4)*1.1),step(vP.x,4.)*step(-46.,vP.x)*exp(-abs(vP.z-30.35)*2.4)),step(30.,vP.z)*step(vP.z,54.5)*exp(-min(abs(vP.x-3.85),abs(vP.x-8.15))*2.4));
  float foam=edge*smoothstep(.5,.8,noise(vec2(vP.x*1.4,vP.z*2.8-uTime*.45))+.3*sin(uTime*1.3+vP.x*.35+vP.z*.2));
  base=mix(base,vec3(.80,.83,.82),clamp(foam,0.,.85));rough=mix(rough,.8,foam);
 }else if(m<7.5){
  vec2 cloth=vLocal.xy+vLocal.z*vec2(.31,.61);
  float weave=sin(cloth.x*702.)*sin(cloth.y*593.),dye=noise(cloth*54.);
  float thread=1.-smoothstep(.45,2.25,length(uEye-vP));
  base*=.97+.055*(dye-.5)+thread*.056*weave;rough=.90+.06*dye;
 }else if(m<9.5){rough=.59;}else{rough=.4;}
 // Surface patterns. Built surfaces project the pattern onto their dominant plane in model space, so it
 // stays put on swaying trees; people and animals use their own body coordinates and get no relief.
 if(uPatOn>.5&&m<7.5&&!(m>2.5&&m<3.5)&&!(m>5.5&&m<6.5)){
   vec3 an=abs(n);bool up=an.y>.72,side=an.x>.65&&!up;
   vec2 st=up?vLocal.xz:(side?vLocal.zy:vLocal.xy);
   vec3 U=side?vec3(0.,0.,1.):vec3(1.,0.,0.),V=up?vec3(0.,0.,1.):vec3(0.,1.,0.);
   float sgn=up?sign(n.y):(side?sign(n.x):sign(n.z));
   // Roof coverings and corrugated sheets run their ridges down the slope.
   bool zs=an.z>an.x;vec2 ro=vec2(zs?vLocal.x:vLocal.z,up?(zs?vLocal.z:vLocal.x):vLocal.y);
   vec3 RU=zs?vec3(1.,0.,0.):vec3(0.,0.,1.),RV=up?(zs?vec3(0.,0.,1.):vec3(1.,0.,0.)):vec3(0.,1.,0.);
   vec2 body=vLocal.xy+vLocal.z*vec2(.31,.61);
   float dEye=length(uEye-vP),near=1.-smoothstep(4.,36.,dEye);vec2 g=vec2(0.);vec3 k;
   if(uDetOn>.5&&!uActor&&(m<.25||(m>.35&&m<.45)||(m>.95&&m<1.35))){
     // Photographed grain at the photo's real size: plaster walls, concrete floors, brick, wall tile, paving,
     // soil, asphalt, grass and sand. The surface keeps its own color; the grain only brightens and darkens it.
     // Roof tiles keep their drawn pattern, whose courses read more clearly from above.
     vec4 p;float amp,bump,wide=.22;
     if(m<.05&&an.y<.35){p=dtap(uDet2,vec3(1.,0.,0.),st/2.);amp=.3;bump=.8;}
     else if(m<.05){p=dtap(uDet2,vec3(0.,1.,0.),st/2.);amp=.32;bump=1.1;}
     else if(m<.15){p=dtap(uDet1,vec3(0.,1.,0.),st/1.4);amp=.42;bump=-2.6;wide=0.;}
     else if(m<.25){p=dtap(uDet1,vec3(0.,0.,1.),st/2.);amp=.3;bump=2.2;wide=0.;}
     else if(m<.45){p=dtap(uDet1,vec3(1.,0.,0.),st/1.92);amp=.4;bump=2.8;wide=0.;}
     else if(m<1.05){p=dtap(uDet0,vec3(0.,1.,0.),st/1.3);amp=.45;bump=1.8;}
     else if(m<1.15){p=dtap(uDet0,vec3(0.,0.,1.),st/3.);amp=.3;bump=1.2;wide=0.;}
     else if(m<1.25){p=dtap(uDet0,vec3(1.,0.,0.),st/2.);amp=.45;bump=1.6;wide=.3;}
     else{p=dtap(uDet2,vec3(0.,0.,1.),st/1.5);amp=.22;bump=1.;}
     base*=max(.05,1.+amp*2.*(p.x-.5))*(1.+wide*2.*(p.w-.5));g=p.yz*bump;
     // Grass dries to straw on the bright blades and in wide patches.
     if(m>1.15&&m<1.25){float w=noise(vP.xz*.045)*.6+noise(vP.xz*.19)*.4;
       base*=mix(vec3(.86,.97,.84),vec3(1.12,1.02,.8),smoothstep(.3,.72,w)*.85+smoothstep(.55,.85,p.x)*.3)*(.9+.2*noise(vP.xz*.8+5.));}
   }
   else if(m<.05&&!uActor){k=tap(uPat0,vec4(0.,0.,0.,1.),st/2.6);base*=.86+.3*k.x;g=k.yz*.7;}
   else if(m>.05&&m<.15){k=tap(uPat0,vec4(1.,0.,0.,0.),st/vec2(.96,.56));float mortar=1.-smoothstep(.13,.24,k.x);
     base=mix(base*(.66+.5*k.x),vec3(.40,.385,.36),mortar*.85);rough=mix(rough,.92,mortar);g=k.yz*2.6;}
   else if(m>.15&&m<.25){k=tap(uPat0,vec4(1.,0.,0.,0.),st/vec2(.96,.56));float grout=1.-smoothstep(.13,.24,k.x);
     base=mix(base*(.9+.22*k.x),base*.5+vec3(.07),grout*.9);rough=mix(.3,.86,grout);metal=.04;g=k.yz*1.7;}
   else if(m>.25&&m<.35){k=tap(uPat0,vec4(0.,0.,1.,0.),ro/vec2(1.6,1.4));base*=.42+.9*k.x;g=k.yz*3.2;U=RU;V=RV;sgn=1.;}
   else if(m>.35&&m<.45){k=tap(uPat0,vec4(0.,1.,0.,0.),st/1.6);float grout=1.-smoothstep(.17,.28,k.x);
     base=mix(base*(.76+.42*k.x),base*.55,grout);g=k.yz*1.6;}
   else if(m>1.05&&m<1.15){k=tap(uPat1,vec4(1.,0.,0.,0.),st/2.4);base*=.58+.8*k.x;g=k.yz*.9;}
   else if(m>1.15&&m<1.25){k=tap(uPat1,vec4(0.,1.,0.,0.),st/1.3);base=mix(base*vec3(.86,.8,.72)*.8,base*vec3(.9,1.1,.72)*1.12,k.x);g=k.yz*1.3;}
   else if(m>1.25&&m<1.35){k=tap(uPat1,vec4(0.,0.,1.,0.),st/1.8);base*=.8+.38*k.x;g=k.yz*1.4;}
   else if(m>2.05&&m<2.15){k=tap(uPat1,vec4(0.,0.,0.,1.),st/vec2(.8,1.8));base*=.62+.58*k.x;g=k.yz*1.6;}
   else if(m>2.15&&m<2.25){k=tap(uPat2,vec4(0.,1.,0.,0.),st/vec2(.09,.8));base*=.7+.42*k.x;g=k.yz*.35;}
   else if(m>4.05&&m<4.15){k=tap(uPat2,vec4(1.,0.,0.,0.),ro/1.2);base*=.55+.6*k.x;g=k.yz*4.;U=RU;V=RV;sgn=1.;}
   else if(m>4.95&&m<5.5){k=tap(uPat2,vec4(0.,0.,0.,1.),(uActor?body:st)/.9);base*=.4+.95*k.x;g=k.yz*1.2;}
   else if(m>7.15&&m<7.25){k=tap(uPat2,vec4(0.,1.,0.,0.),body/.14);base*=.68+.58*k.x;}
   else if(m>7.25&&m<7.35){k=tap(uPat2,vec4(0.,0.,1.,0.),body/.16);base*=.6+.62*k.x;}
   else if(m>7.35&&m<7.45){k=tap(uPat2,vec4(0.,1.,0.,0.),body/vec2(.05,.3));base*=.64+.6*k.x;}
   if(!uActor&&near>0.)n=normalize(n-(g.x*U+g.y*V)*sgn*near);
 }
 // Painted lettering takes its color from the sign texture.
 // Imported models take their color from their own texture and drop the cut-out parts of hair and lashes.
 if(uLabel>0){vec4 tc=texture2D(uAtlas,vUV);if(uLabel==3&&tc.a<.5)discard;base=pow(max(tc.rgb,vec3(.009)),vec3(2.15));rough=uLabel==3?(m>7.95&&m<8.05?.55:m>7.65&&m<7.75?.14:.8):.62;metal=0.;}
 // Rain leaves the ground and paving dark and glossy, pooling in low patches.
 float wet=0.;
 if(uWet>.01&&m<1.5&&n.y>.6){wet=uWet*(.45+.55*smoothstep(.42,.7,noise(vP.xz*.37)+.25*noise(vP.xz*2.1)));base*=1.-.38*wet;rough=mix(rough,.06,wet*.85);}
 float nl=max(dot(n,l),0.),nv=max(abs(dot(n,v)),.045),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
 float a2=pow(max(rough,.13),4.),den=nh*nh*(a2-1.)+1.,D=a2/(3.14159*den*den+.0001),k=(rough+1.)*(rough+1.)*.125;
 vec3 F0=mix(vec3(.035),base,metal),F=F0+(1.-F0)*pow(1.-vh,5.);
 float G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));vec3 spec=D*G*F/(4.*nl*nv+.004);
 float S=m>5.5&&m<6.5?1.:shadow(n);
 vec3 hemi=mix(uAmbDown,uAmbUp,n.y*.5+.5);
 // Skin takes light past the terminator, as light scattered under it does, with a little more fill,
 // so the hollows of a face stay soft instead of going dark.
 float skin=m>7.95&&m<8.05?1.:0.,diffuse=mix(nl,max((dot(n,l)+.42)/1.42,0.),skin);
 vec3 result=base*(hemi*(.74+.12*skin)+uSunColor*diffuse*(.14+1.06*S))+spec*uSunColor*nl*S*(1.35-.45*skin);
 if(wet>.01){vec3 r=reflect(-v,n);float fr=.04+.96*pow(1.-nv,5.);result=mix(result,mix(uSkyHor,uSkyTop,clamp(r.y*1.6,0.,1.))*.62*(1.-.6*uNight),wet*(.06+.55*fr));}
 if(m>2.5&&m<3.5){
   vec3 r=reflect(-v,n);float horizon=.030+.04*sin(r.x*8.+r.z*3.)+.017*cos(r.x*17.-r.z*6.);
   vec3 air=mix(vec3(.52,.64,.62),vec3(.20,.45,.64),pow(max(r.y,0.),.6));
   float cloud=smoothstep(.51,.74,noise(r.xz/(max(r.y,0.)+.20)*3.2));air=mix(air,vec3(.82,.84,.77),cloud*.48);
   vec3 land=mix(vec3(.14,.22,.16),vec3(.31,.38,.29),noise(r.xz*13.+vP.xz*.10));
   vec3 reflection=mix(land,air,smoothstep(horizon-.022,horizon+.022,r.y));
   reflection=mix(reflection,mix(uSkyHor,uSkyTop,clamp(r.y,0.,1.)),.55)*(1.-.75*uNight);
   result=mix(result,reflection,.34+.57*pow(1.-nv,3.));alpha=clamp(alpha+.05,.30,.74);
   // After dusk about half the windows are lit from inside, each its own warm or cool tone.
   if(uNight>.02&&abs(n.y)<.3){
     vec2 cell=floor(vec2(vP.x+vP.z,vP.y)*vec2(.55,.45));float on=step(.48,hash(cell+7.3)),tone=hash(cell+1.9);
     vec3 room=mix(vec3(1.,.66,.33),vec3(.86,.9,1.),step(.78,tone))*(.55+.45*noise(vP.xy*2.3+vP.z));
     result=mix(result,room*1.4,uNight*on*.9);alpha=mix(alpha,.96,uNight*on);
   }
 }
 if(m>4.5&&m<5.5)result+=base*uSunColor*vec3(.22,.21,.10)*max(dot(-n,l),0.)*(.58+.42*S);
 // Street lamps, lanterns and shop lights after dark.
 if(uNight>.02){
   for(int li=0;li<12;li++){vec4 lp=uLamps[li];if(lp.w<.001)continue;vec3 d=lp.xyz-vP;float dd=dot(d,d);
     float reach=max(0.,1.-sqrt(dd)/11.);result+=base*vec3(1.,.70,.40)*lp.w*(.2+.8*max(dot(n,d*inversesqrt(dd+.0001)),0.))*reach*reach/(1.+dd*.08);}
 }
 if(m>9.5)result=base*(.35+2.6*uNight)+base*.25;
 if(uLabel==2)result+=base*uNight*1.5;
 // Indirect ceiling illumination and four broad linear fixtures per occupied room.
 for(int ri=0;ri<ROOM_SLOTS;ri++){
   vec4 room=uRooms[ri];
   if(vP.x>room.x&&vP.x<room.y&&vP.z>room.z&&vP.z<room.w&&vP.y<3.9){
     vec2 center=vec2((room.x+room.y)*.5,(room.z+room.w)*.5);
     float indirect=.19;
     for(int ix=0;ix<2;ix++)for(int iz=0;iz<2;iz++){
       vec3 lamp=vec3(center.x+(float(ix)*2.-1.)*4.,3.73,center.y+(float(iz)*2.-1.)*1.7);
       lamp.x+=clamp(vP.x-lamp.x,-.97,.97);vec3 dl=lamp-vP;
       indirect+=.40*max(.05,dot(n,normalize(dl)))/(1.+.17*dot(dl,dl));
     }
     result+=base*vec3(.98,.95,.85)*indirect;
     if(m>2.5&&m<3.5&&vP.y>3.62){result=mix(result,vec3(.91,.88,.74),.8);alpha=.97;}
   }
 }
 // Filmic shoulder, then aerial haze that brightens toward the sun.
 result=max(result*.8,vec3(0.));result=(result*(2.51*result+.03))/(result*(2.43*result+.59)+.14);
 vec3 srgb=pow(result,vec3(.455));
 float dist=length(uEye-vP),fog=1.-exp(-max(0.,dist-uFogStart)*uFog);
 vec3 haze=uAir+uSunColor*.22*pow(max(dot(-v,uSun),0.),7.)*(1.-uNight);
 gl_FragColor=vec4(mix(srgb,haze,min(.9,fog)),alpha);
}
`;
// Smoke and steam: soft points that rise from a few sources, drift with the breeze and fade.
const puffVert=`attribute float aIndex;uniform mat4 uVP;uniform vec4 uEmit[8];uniform float uTime,uScale;varying float vA;varying vec3 vC;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){vec4 e=uEmit[int(floor(aIndex/40.))];float seed=h(aIndex*1.37),k=e.w;
 float rate=k<1.5?.07:k<2.5?.28:.12,rise=k<1.5?1.9:k<2.5?.9:3.4,age=fract(uTime*rate+seed);
 vec3 p=e.xyz+vec3(sin(seed*40.+uTime*.6)*.07+.55*age*age,age*rise,cos(seed*31.+uTime*.5)*.07+.25*age*age);
 vec4 c=uVP*vec4(p,1.);gl_Position=c;
 float size=k<1.5?.07+.5*age:k<2.5?.12+.5*age:.3+1.3*age;gl_PointSize=e.w<.5?0.:size*uScale/max(c.w,.2);
 vA=(e.w<.5?0.:1.)*smoothstep(0.,.12,age)*(1.-age)*(k<1.5?.28:k<2.5?.30:.34);vC=k<1.5?vec3(.78,.8,.84):k<2.5?vec3(.95):vec3(.42,.4,.38);}`;
const puffFrag=`precision mediump float;varying float vA;varying vec3 vC;uniform vec3 uLight;
void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=vA*smoothstep(.5,.05,d)*(.75+.25*sin(q.x*9.+q.y*7.));if(a<.004)discard;gl_FragColor=vec4(vC*uLight,a);}`;
// Rain: each streak is two vertices recycled inside a box that travels with the camera.
const rainVert=`attribute float aIndex;uniform mat4 uVP;uniform vec3 uEye;uniform float uTime;varying float vA;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){float i=floor(aIndex*.5),e=mod(aIndex,2.);
 vec3 p=vec3(h(i*1.7)*36.-18.,0.,h(i*3.1)*36.-18.);p.xz+=floor(uEye.xz/36.+.5)*36.;p.xz=uEye.xz+mod(p.xz-uEye.xz+18.,36.)-18.;
 p.y=mod(h(i*5.3)*16.-uTime*(8.5+2.*h(i)),16.);p.x+=p.y*.07;p.y+=e*.42;p.x+=e*.03;
 vA=.55*(1.-smoothstep(9.,18.,length(p.xz-uEye.xz)));gl_Position=uVP*vec4(p,1.);}`;
const rainFrag=`precision mediump float;varying float vA;uniform float uRain;void main(){gl_FragColor=vec4(.80,.84,.88,vA*uRain*.85);}`;
const skyVert=`attribute vec2 aPosition;varying vec2 vUV;void main(){vUV=aPosition;gl_Position=vec4(aPosition,1.,1.);}`;
const skyFrag=`precision highp float;varying vec2 vUV;uniform vec3 uForward,uRight,uUp,uSun,uAir,uSunColor,uSkyTop,uSkyHor;uniform float uCloudCover,uNight;uniform vec2 uLens;uniform float uTime;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 r=normalize(uForward+vUV.x*uLens.x*uRight+vUV.y*uLens.y*uUp);
 float up=max(r.y,0.),s=max(0.,dot(r,uSun));
 vec3 col=mix(uSkyHor,uSkyTop,pow(up,.5));
 // A warm band around the low sun, and the sea of haze just above the horizon.
 col+=uSunColor*.28*pow(s,5.)*(1.-up)*(1.-uNight);
 col=mix(col,uAir,exp(-up*14.)*.55);
 float cloud=0.;
 if(r.y>.006){vec2 p=r.xz/(r.y+.17)*1.47+vec2(uTime*.0025,uTime*.0007);
  float c=noise(p)*.53+noise(p*2.05)*.28+noise(p*4.09)*.13+noise(p*8.1)*.06;
  cloud=smoothstep(.65-uCloudCover*.36,.87-uCloudCover*.34,c)*smoothstep(.012,.25,r.y);
  float lit=noise(p*1.3+uSun.xz*.6);
  vec3 dark=mix(uSkyHor,vec3(.42,.45,.5),.4)*(1.-.75*uNight),bright=mix(uSkyHor,vec3(1.),.55)*(.4+.6*uSunColor)+uSunColor*.35*pow(s,3.);
  col=mix(col,mix(dark,bright,clamp(c*1.2-.15+.3*lit,0.,1.)),cloud*.93);}
 if(uNight>.05){vec2 sp=r.xz/(r.y+.25)*80.;float st=step(.9972,hash(floor(sp)))*smoothstep(.03,.3,r.y);col+=vec3(.85,.88,1.)*st*uNight*(1.-cloud)*(.5+.5*sin(uTime*3.+hash(floor(sp))*40.));
  col+=vec3(.75,.78,.85)*smoothstep(.9994,.9997,s)*uNight*(1.-cloud*.8);}
 else col+=uSunColor*(.25*pow(s,62.)+.6*smoothstep(.99972,.9999,s))*(1.-cloud*.85);
 gl_FragColor=vec4(col,1.);}`;
function program(gl,vs,fs){
 const shaders=[vs,fs].map((s,i)=>{const shader=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(shader,s);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader});
 const p=gl.createProgram();shaders.forEach(s=>gl.attachShader(p,s));gl.linkProgram(p);shaders.forEach(s=>gl.deleteShader(s));
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const attributes={},uniforms={};
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(p,i).name;attributes[n]=gl.getAttribLocation(p,n)}
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;uniforms[n.replace('[0]','')]=gl.getUniformLocation(p,n)}
 return {p,a:attributes,u:uniforms};
}
function shapeWriter(getBatch,onSolid=()=>{},onShape=null){
  function make(color,opt){
    opt=opt||{};const batch=getBatch(opt),c=rgb(color),mat=materials[opt.material]??0,bone=opt.bone||0;
    const angle=opt.ry||0,ca=Math.cos(angle),sa=Math.sin(angle);
    return function vertex(x,y,z,nx,ny,nz,ox=0,oy=0,oz=0){
      batch.push(ox+x*ca+z*sa,oy+y,oz-x*sa+z*ca,nx*ca+nz*sa,ny,-nx*sa+nz*ca,c[0],c[1],c[2],mat,bone);
    }
  }
  function box(x,y,z,w,h,d,col,opt={}){
    const v=make(col,opt),X=w/2,Y=h/2,Z=d/2;
    const pts=[[-X,-Y,-Z],[X,-Y,-Z],[X,Y,-Z],[-X,Y,-Z],[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]];
    const faces=[[0,3,2,1,0,0,-1],[4,5,6,7,0,0,1],[0,4,7,3,-1,0,0],[1,2,6,5,1,0,0],[3,7,6,2,0,1,0],[0,1,5,4,0,-1,0]];
    for(const [a,b,c,e,nx,ny,nz] of faces)for(const j of [a,b,c,a,c,e])v(...pts[j],nx,ny,nz,x,y,z);
    if(opt.collision)onSolid(x,y,z,w,h,d,opt.ry||0);else onShape?.(x,y,z,w,h,d,opt.ry||0,opt);
  }
  function cone(x,y,z,rb,rt,h,col,opt={}){
    const v=make(col,opt),seg=clamp(opt.segments||12,3,64),half=h/2,slope=(rb-rt)/Math.max(.001,h);
    for(let j=0;j<seg;j++){const a=j*TAU/seg,b=(j+1)*TAU/seg,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),na=norm([ca,slope,sa]),nb=norm([cb,slope,sb]);
      const ring=[[ca*rb,-half,sa*rb,...na],[ca*rt,half,sa*rt,...na],[cb*rt,half,sb*rt,...nb],[cb*rb,-half,sb*rb,...nb]];
      for(const k of [0,1,2,0,2,3])v(...ring[k],x,y,z);
      if(rt){v(0,half,0,0,1,0,x,y,z);v(ca*rt,half,sa*rt,0,1,0,x,y,z);v(cb*rt,half,sb*rt,0,1,0,x,y,z)}
      if(rb){v(0,-half,0,0,-1,0,x,y,z);v(cb*rb,-half,sb*rb,0,-1,0,x,y,z);v(ca*rb,-half,sa*rb,0,-1,0,x,y,z)}
    }
    if(opt.collision)onSolid(x,y,z,2*Math.max(rb,rt),h,2*Math.max(rb,rt),0);else onShape?.(x,y,z,2*Math.max(rb,rt),h,2*Math.max(rb,rt),0,opt);
  }
  function ellipsoid(x,y,z,rx,ry,rz,col,opt={}){
    const v=make(col,opt),seg=clamp(opt.segments||12,5,40),n=clamp(opt.rings||Math.ceil(seg*.58),3,28),lines=[];
    for(let j=0;j<=n;j++){
      const b=j*Math.PI/n-Math.PI/2,sb=Math.sin(b),cb=Math.cos(b);
      const ring=[];for(let k=0;k<=seg;k++){const a=k*TAU/seg,xx=cb*Math.cos(a),zz=cb*Math.sin(a);
        ring.push([rx*xx,ry*sb,rz*zz,...norm([xx/Math.max(.001,rx),sb/Math.max(.001,ry),zz/Math.max(.001,rz)])])}
      lines.push(ring);
    }
    for(let j=0;j<n;j++)for(let k=0;k<seg;k++){
      const a=lines[j][k],b=lines[j+1][k],c=lines[j+1][k+1],d=lines[j][k+1];
      if(j<n-1)for(const p of [a,b,c])v(...p,x,y,z);
      if(j>0)for(const p of [a,c,d])v(...p,x,y,z);
    }
    if(opt.collision)onSolid(x,y,z,2*rx,2*ry,2*rz,opt.ry||0);else onShape?.(x,y,z,2*rx*.8,2*ry,2*rz*.8,opt.ry||0,opt);
  }
  function mesh(vertices,indices,color,opt={}){
    const base=make(color,opt),colored=Boolean(opt.colors),given=opt.normals;
    const smoothNormals=!given&&(opt.smooth||['leaf','wood','skin','fabric'].includes(opt.material));
    const average=smoothNormals?new Float32Array(vertices.length):null;
    const p=j=>[vertices[j*3],vertices[j*3+1],vertices[j*3+2]];
    // A surface drawn on both faces lists each triangle twice, once per winding. Culling is off, so the two
    // copies would fight over one depth and flicker as the camera moves: each copy moves 5 mm toward the side
    // it faces, and the copy listed second takes the reversed normal rather than cancelling the first.
    let twin=null;
    if(indices.length>=6){
      const first=new Map(),key=(a,b,c)=>a<b&&a<c?a+','+b+','+c:b<c?b+','+c+','+a:c+','+a+','+b;
      for(let j=0;j<indices.length;j+=3){const a=indices[j],b=indices[j+1],c=indices[j+2],back=first.get(key(a,c,b));
        if(back!==undefined){(twin=twin||new Uint8Array(indices.length/3))[j/3]=2;twin[back]=twin[back]||1}else first.set(key(a,b,c),j/3)}
    }
    if(average){
      for(let j=0;j<indices.length;j+=3){if(twin&&twin[j/3]===2)continue;const a=p(indices[j]),b=p(indices[j+1]),c=p(indices[j+2]),n=cross(sub(b,a),sub(c,a));
        for(let k=0;k<3;k++){const t=indices[j+k]*3;average[t]+=n[0];average[t+1]+=n[1];average[t+2]+=n[2]}}
    }
    const normals=given||average;
    const mixed=Boolean(opt.bones),batch=colored||mixed?getBatch(opt):null,material=materials[opt.material]??0,bone=opt.bone||0,uniformColor=rgb(color);
    for(let j=0;j<indices.length;j+=3){
      let flat;const pair=twin?twin[j/3]:0,flip=pair===2&&normals?-1:1;
      if(!normals||pair){const a=p(indices[j]),b=p(indices[j+1]),c=p(indices[j+2]);flat=norm(cross(sub(b,a),sub(c,a)))}
      for(let k=0;k<3;k++){
        const id=indices[j+k],t=id*3,n=normals?norm([flip*normals[t],flip*normals[t+1],flip*normals[t+2]]):flat,q=p(id);
        if(pair)for(let i=0;i<3;i++)q[i]+=flat[i]*.005;
        if(colored||mixed)batch.push(...q,...n,colored?opt.colors[t]:uniformColor[0],colored?opt.colors[t+1]:uniformColor[1],colored?opt.colors[t+2]:uniformColor[2],material,mixed?opt.bones[id]:bone);
        else base(...q,...n);
      }
    }
  }
  return {box,cone,ellipsoid,mesh};
}
function actorGeometry(index,player,name,caseId,detail='far',carry=''){
 const data=[],w=shapeWriter(()=>data);
 if(window.buildHarborFigure){window.buildHarborFigure(w,index,player,name,caseId,detail,carry);return data}
 const outer=player?'#466878':['#8c9c80','#d8e4df','#849ba8','#a39475','#799397','#73818d'][index%6];
 const inner=player?'#dbccac':'#dbe1d4',pants=player?'#44515d':['#536662','#46576a','#525f68','#555963','#445755','#3e4b54'][index%6];
 const skin=['#c99875','#cda381','#b8876b','#d4aa8c'][index%4],hair=index===2?'#5c5750':'#38302c';
 const e=(b,x,y,z,rx,ry,rz,col,material='fabric',segments=12)=>w.ellipsoid(x,y,z,rx,ry,rz,col,{bone:b,material,segments});
 const box=(b,x,y,z,ww,h,d,col,mat)=>w.box(x,y,z,ww,h,d,col,{bone:b,material:mat||'fabric'});
 const surface=(b,points,col)=>w.mesh(points.flat(),points.length===3?[0,1,2]:[0,1,2,0,2,3],col,{bone:b,material:'fabric'});
 function rings(b,arr,color,mat='fabric',steps=16){
   const pts=[],ind=[];for(const [y,rx,rz,z=0] of arr){for(let j=0;j<steps;j++){const a=j*TAU/steps;pts.push(Math.cos(a)*rx,y,z+Math.sin(a)*rz)}}
   for(let j=0;j<arr.length-1;j++)for(let k=0;k<steps;k++){const a=j*steps+k,bb=(j+1)*steps+k,c=(j+1)*steps+(k+1)%steps,d=j*steps+(k+1)%steps;ind.push(a,bb,c,a,c,d)}
   w.mesh(pts,ind,color,{bone:b,material:mat})
 }
 e(0,0,.018,0,.158,.13,.096,pants);
 rings(1,[[-.075,.171,.107],[.03,.177,.113],[.145,.153,.099],[.32,.185,.117],[.40,.203,.114],[.461,.15,.095],[.484,.083,.065]],outer);
 surface(1,[[-.070,.48,.062],[.064,.478,.061],[.013,.315,.117]],inner);
 surface(1,[[-.074,.477,.062],[-.120,.425,.085],[-.051,.374,.111],[-.017,.398,.110]],player?'#809298':'#b2c0b8');
 surface(1,[[.07,.478,.062],[.109,.432,.086],[.054,.371,.114],[.02,.394,.109]],player?'#73858c':'#bcc8be');
 if(player){
   e(1,0,.205,-.124,.142,.190,.079,'#a17d56','fabric');
   box(1,0,.15,-.182,.197,.121,.045,'#99734f');
   for(const side of [-1,1])surface(1,[[side*.114,.464,.059],[side*.14,.439,.081],[side*.105,.182,.096],[side*.082,.186,.105]],'#93744f');
 }else{
   box(1,.090,.324,.098,.061,.083,.012,'#e8e7ce');box(1,.090,.345,.106,.049,.015,.004,'#748d8a');
   for(let j=0;j<3;j++)e(1,.009,.146+j*.071,.116,.006,.006,.003,'#68787a','metal',7)
 }
 e(2,0,.034,0,.065,.079,.060,skin,'skin');
 rings(2,[[.046,.04,.057,.018],[.070,.075,.076,.011],[.113,.095,.095,.006],[.168,.107,.107],[.219,.106,.112,-.004],[.263,.082,.087,-.008],[.284,.040,.045,-.009]],skin,'skin',20);
 e(2,0,.209,-.021,.109,.092,.108,hair,'fabric',18);
 e(2,0,.153,-.064,.093,.091,.068,hair,'fabric',16);
 for(const side of [-1,1]){
   e(2,side*.100,.155,-.003,.018,.032,.021,skin,'skin');
   e(2,side*.044,.178,.095,.022,.008,.009,'#ddd2bd','skin');
   e(2,side*.042,.178,.103,.007,.007,.004,'#44392e','skin',8);
   e(2,side*.045,.194,.095,.026,.005,.009,hair,'fabric');
 }
 e(2,0,.145,.106,.019,.030,.024,skin,'skin');e(2,0,.101,.09,.025,.005,.008,'#9c6e60','skin');
 if(index===0&&!player){e(2,0,.106,-.124,.066,.065,.056,hair,'fabric');e(2,-.060,.225,.058,.060,.032,.051,hair)}
 if(index===1&&!player)for(const sign of [-1,1]){box(2,sign*.045,.188,.107,.067,.005,.006,'#635e54','metal');box(2,sign*.045,.160,.107,.063,.004,.005,'#8f8b79','metal');box(2,sign*.076,.174,.104,.004,.03,.007,'#706c5e','metal')}
 for(let side=0;side<2;side++){
   const arm=3+side*3,leg=9+side*3;
   rings(arm,[[-.298,.043,.043],[-.238,.051,.051],[-.083,.068,.066],[-.022,.064,.058],[.024,.043,.041]],outer);
   e(arm,0,-.269,.003,.046,.05,.047,outer);
   rings(arm+1,[[-.245,.034,.037],[-.202,.037,.041],[-.081,.054,.050],[.008,.046,.045]],outer);
   e(arm+2,0,-.043,.010,.035,.064,.024,skin,'skin');e(arm+2,(side?1:-1)*.025,-.025,.027,.015,.03,.012,skin,'skin',8);
   for(let f=0;f<4;f++)e(arm+2,(f-1.5)*.012,-.092,.011,.008,.022+(1-Math.abs(f-1.5))*.004,.010,skin,'skin',7);
   rings(leg,[[-.42,.053,.056],[-.33,.070,.073],[-.19,.086,.084],[-.035,.095,.091],[.027,.077,.086]],pants);
   rings(leg+1,[[-.382,.044,.047],[-.31,.049,.054],[-.15,.067,.067],[-.045,.066,.064],[.013,.054,.056]],pants);
   e(leg+2,0,-.003,.035,.053,.044,.108,player?'#5d5044':'#4d4942','fabric');
   e(leg+2,0,-.030,.035,.056,.018,.114,'#b5ad93','fabric');
 }
 return data;
}
function skeleton(actor,t){
 const jump=actor.jump,load=jump?.compression||0,air=jump?.airPose||0;
 const seat=actor.seatedPose||0,climb=actor.climbPose||0,run=(actor.runWeight||0)*(1-air)*(1-seat)*(1-climb);
 const rung=actor.climbPhase||0;
 const tuck=air*Math.sin(Math.PI*(jump?.progress||0)),squat=load*.59;
 const gait=(actor.gait||0)*(1-.83*air)*(1-.73*load),phase=actor.phase||0,breath=Math.sin(t*1.7*(actor.tempo||1)+actor.index)*.0045;
 const step=Math.sin(phase)*gait,rise=(1-Math.cos(phase*2))*(.012+.022*run)*gait,lean=gait*(.045+.115*run);
 // A matched hip drop and knee bend keep the soles planted during compression.
 const hipDrop=.804*(1-Math.cos(squat))+(actor.seatDrop||0)*seat;
 const rig=actor.rig,root=trs(actor.x,(jump?jump.y:ground(actor.x,actor.z))-hipDrop,actor.z,0,actor.heading||0,0,actor.scale||1),bones=[];
 const child=(i,p,m)=>bones[i]=mul(p,m);
 const w=(actor.working||0)*(1-gait),action=actor.action||'idle',micro=Math.sin(t*1.5+actor.index),cycle=(t+actor.index*2.5)%5.5;
 const scanning=action==='look'||action==='scan',reading=/^(read|browse|study)$/.test(action),inspect=action==='inspect',scope=action==='microscope';
 const type=action==='type',write=action==='write'||action==='annotate',talk=actor.talking||0;
 // Eating runs on its own slow beat: the bowl stays up, the chopsticks go to the mouth and back.
 const eating=action==='eat'||action==='drink',bite=Math.sin(t*1.9+actor.index*1.7),phone=action==='phone';
 const nod=talk*.024*Math.sin(t*3.1),glance=scanning?.16*Math.sin(t*.7+actor.index):.023*Math.sin(t*.7+actor.index);
 child(0,root,trs(0,.862+rise,0,0,step*.045,step*.022));
 child(1,bones[0],trs(0,.020+breath,0,lean+w*(scope?.19:type?.11:.025)+load*.20+tuck*.08+seat*.105+climb*.085,-step*.072,-step*.016));
 const tilt=scope?.28:inspect?.12:write?.23:type?.15:reading?.22:eating?.19:phone?.06:.035;
 child(2,bones[1],trs(0,rig?rig.neck[1]:.470,rig?rig.neck[2]:0,w*(tilt+micro*.016)+breath*2+nod-climb*.21,glance,-.012*step+w*(inspect?-.055:0)));
 for(let side=0;side<2;side++){
   const sign=side?1:-1,arm=3+side*3,leg=9+side*3,footPhase=Math.sin(phase+side*Math.PI);
   let upper=0,elbow=.10,inward=0,wrist=0,twist=0;
   if(reading){upper=side?.36:.51;elbow=side?.86:1.01;inward=side?-.12:.13;wrist=side&&cycle>4.5?.18*Math.sin((cycle-4.5)*Math.PI):.02}
   if(write){upper=side?.58:.46;elbow=side?.94:1.03;inward=side?-.31:.14;twist=side?.13*Math.sin(t*5.9):-.04;wrist=side?.12*Math.sin(t*6.8):.02}
   if(type){const key=Math.sin(t*6.4+side*2.1);upper=.73+.03*key;elbow=.53+.037*key;inward=-sign*.055;wrist=-.15+.075*key}
   if(inspect){upper=side?.92:.74;elbow=side?1.02:.94;inward=-sign*.16;twist=side?.065*micro:.20*Math.sin(t*.77);wrist=.055*micro}
   if(inspect&&actor.index===2){
     const beat=t*(actor.tempo||1);
     if(['eye','skin'].includes(actor.kit)){upper+=side?.04:.30;elbow+=side?.03:.24;wrist+=.06*Math.sin(beat*.63)}
     if(['renal','cyto','repair'].includes(actor.kit)){twist+=side?.14*Math.sin(beat*.81):.24*Math.sin(beat*.55);inward-=sign*.075}
     if(['plasma','nuclei','yeast'].includes(actor.kit)){wrist+=.14*Math.sin(beat*.70+side);upper+=.05*Math.cos(beat*.70)}
     if(['helix','clock','eco','spectrum','lungs'].includes(actor.kit)){const trace=Math.sin(beat*.84);inward+=side?.09*trace:0;elbow+=side?.13*trace:0}
   }
   if(scope){upper=side?.64:.84;elbow=side?.87:.56;inward=-sign*.12;twist=side?.2*Math.sin(t*2.4):.02;wrist=side?.085*micro:0}
   // The bowl hand holds steady near the chest; the chopstick hand lifts to the mouth and back.
   if(eating){upper=side?.52:.46+.30*Math.max(0,bite);elbow=side?1.12:1.04+.42*Math.max(0,bite);
     inward=side?-.20:.22;wrist=side?.03:.10*Math.max(0,bite)}
   // A phone to the ear: one arm folded up, the other resting.
   if(phone){if(side){upper=.10;elbow=.22;inward=-.05}else{upper=1.08;elbow=1.68;inward=.30;wrist=.10}}
   const explain=side?talk*Math.max(0,Math.sin(t*1.5+1))*.3:0;
   const armSwing=jump?.state==='load'?load*.49:-load*.31;
   const airborneArm=air*(.30+.62*Math.sin(Math.PI*(jump?.progress||0)));
   // Climbing is a sequence of holds, not a swing: a hand and the opposite foot move to the next
   // rung while the other two keep their grip. Flattening the wave at its ends holds the gripping
   // limb still and makes the moving one travel quickly, which is what a ladder looks like.
   const wave=Math.sin(rung),hold=Math.sign(wave)*Math.pow(Math.abs(wave),.40);
   const reach=(1+sign*hold)*.5,handReach=climb*(1.60+reach*.95);
   const climbKnee=climb*(.26+(1-reach)*.73);
   child(arm,bones[1],trs(sign*(rig?rig.shoulder[0]:.186),rig?rig.shoulder[1]:.416,rig?rig.shoulder[2]:0,-step*sign*(.44+.33*run)-w*upper-explain+armSwing-airborneArm-seat*.42-handReach,0,sign*(.085+air*.10)+w*inward));
   child(arm+1,bones[arm],trs(0,-(rig?rig.upper:.270),0,-.13-(1-footPhase)*gait*.09-w*elbow-explain-air*.28-load*.12-run*(.73+.10*sign*step)-seat*.67-climb*(.97-.4*reach),w*twist,w*inward*.54));
   child(arm+2,bones[arm+1],trs(0,-(rig?rig.fore:.234),0,w*wrist,w*twist*.45));
   const angle=-footPhase*(.49+.32*run)*gait-squat-tuck*(side?.53:.32)-seat*1.40-climbKnee;
   const bend=Math.max(0.,Math.cos(phase+side*Math.PI))*(.78+.66*run)*gait+2*squat+tuck*(side?.84:.68)+seat*1.49+climb*(.46+.78*(1-reach));
   child(leg,bones[0],trs(sign*.084,0,0,angle));
   child(leg+1,bones[leg],trs(0,-.418,0,bend));
   child(leg+2,bones[leg+1],trs(0,-.386,0,-angle-bend*(load>.01?1:.66)+air*.10));
 }
 const out=new Float32Array(15*16);bones.forEach((m,i)=>out.set(m,i*16));return out;
}
// ---- Motion clips ----
// A clip frame holds, for each of the 15 body bones, the rotation (x, y, z, w) that takes the fitted rest pose
// to the clip's pose, and the hips' offset. Poses blend in that form and are then chained from the hips
// outward onto the person's own rest skeleton, so one clip fits every body.
const BONE_PARENT=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13];
function poseAccumulator(){return {q:new Float32Array(60),h:new Float32Array(3),w:0}}
function addPose(acc,q,qo,h,ho,weight){
  // Quaternions are summed after matching signs and normalized once all clips are in.
  for(let j=0;j<15;j++){const o=j*4,s=acc.w>0&&acc.q[o]*q[qo+o]+acc.q[o+1]*q[qo+o+1]+acc.q[o+2]*q[qo+o+2]+acc.q[o+3]*q[qo+o+3]<0?-weight:weight;
    for(let k=0;k<4;k++)acc.q[o+k]+=q[qo+o+k]*s}
  for(let k=0;k<3;k++)acc.h[k]+=h[ho+k]*weight;acc.w+=weight;
}
function addClip(acc,clip,u,weight){
  // u counts frames and wraps; neighboring frames are mixed in proportion.
  if(weight<=1e-4)return;
  const n=clip.n,f=u-Math.floor(u),i0=((Math.floor(u)%n)+n)%n,i1=(i0+1)%n;
  addPose(acc,clip.q,i0*60,clip.hip,i0*3,weight*(1-f));
  if(f>1e-4)addPose(acc,clip.q,i1*60,clip.hip,i1*3,weight*f);
}
function quatOf(m,o){
  // Rotation part of a column-major 4x4 matrix at offset o, as (x, y, z, w).
  const a=m[o],b=m[o+4],c=m[o+8],d=m[o+1],e=m[o+5],f=m[o+9],g=m[o+2],h=m[o+6],i=m[o+10],tr=a+e+i;
  let x,y,z,w;
  if(tr>0){const s=Math.sqrt(tr+1)*2;w=.25*s;x=(h-f)/s;y=(c-g)/s;z=(d-b)/s}
  else if(a>e&&a>i){const s=Math.sqrt(1+a-e-i)*2;w=(h-f)/s;x=.25*s;y=(b+d)/s;z=(c+g)/s}
  else if(e>i){const s=Math.sqrt(1+e-a-i)*2;w=(c-g)/s;x=(b+d)/s;y=.25*s;z=(f+h)/s}
  else{const s=Math.sqrt(1+i-a-e)*2;w=(d-b)/s;x=(c+g)/s;y=(f+h)/s;z=.25*s}
  return [x,y,z,w];
}
function chainPose(root,rest,acc){
  // rest: the person's rest skeleton at the origin (15 matrices); acc: blended rotations and hip offset.
  const out=new Float32Array(240),P=[],R=[];
  for(let j=0;j<15;j++){
    const o=j*4,q=acc.q,l=Math.hypot(q[o],q[o+1],q[o+2],q[o+3])||1,x=q[o]/l,y=q[o+1]/l,z=q[o+2]/l,w=q[o+3]/l;
    const m=[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)];
    const p0=[rest[j*16+12],rest[j*16+13],rest[j*16+14]],par=BONE_PARENT[j];
    let p1;
    if(par<0)p1=[p0[0]+acc.h[0],p0[1]+acc.h[1],p0[2]+acc.h[2]];
    else{const M=R[par],a=P[par],r0=[rest[par*16+12],rest[par*16+13],rest[par*16+14]],d=[p0[0]-r0[0],p0[1]-r0[1],p0[2]-r0[2]];
      p1=[a[0]+M[0]*d[0]+M[3]*d[1]+M[6]*d[2],a[1]+M[1]*d[0]+M[4]*d[1]+M[7]*d[2],a[2]+M[2]*d[0]+M[5]*d[1]+M[8]*d[2]]}
    P[j]=p1;R[j]=m;
    const D=new Float32Array([m[0],m[1],m[2],0,m[3],m[4],m[5],0,m[6],m[7],m[8],0,
      p1[0]-(m[0]*p0[0]+m[3]*p0[1]+m[6]*p0[2]),p1[1]-(m[1]*p0[0]+m[4]*p0[1]+m[7]*p0[2]),p1[2]-(m[2]*p0[0]+m[5]*p0[1]+m[8]*p0[2]),1]);
    out.set(mul(root,mul(D,rest.subarray(j*16,j*16+16))),j*16);
  }
  return out;
}
function invertRigid(m){
  const o=new Float32Array(16);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*4+r]=m[r*4+c];
  for(let r=0;r<3;r++)o[12+r]=-(o[r]*m[12]+o[4+r]*m[13]+o[8+r]*m[14]);o[15]=1;return o;
}
// A scooter rider sits on the saddle with the feet on the floorboard and both hands on the grips. The pose is
// fixed to the scooter (built facing +z), so it is solved once for the body's own arm lengths and then
// carried by the scooter's matrix.
function riderPose(rig){
  const bones=[],child=(i,p,m)=>bones[i]=mul(p,m),hip=[1.01,-.21],L1=.418,L2=.386,ankle=[.40,.14];
  child(0,trs(0,hip[0]-.862,hip[1]),trs(0,.862,0));
  child(1,bones[0],trs(0,.02,0,.4));
  child(2,bones[1],trs(0,rig?rig.neck[1]:.470,rig?rig.neck[2]:0,-.3));
  // Legs, in the side plane: thigh forward from the hip, calf down to the ankle, foot flat on the board.
  const d=Math.hypot(hip[0]-ankle[0],ankle[1]-hip[1]),toward=Math.atan2(ankle[1]-hip[1],hip[0]-ankle[0]);
  const thigh=toward+Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),knee=[hip[0]-L1*Math.cos(thigh),hip[1]+L1*Math.sin(thigh)];
  const calf=Math.atan2(ankle[1]-knee[1],knee[0]-ankle[0]);
  for(const sign of [-1,1]){const leg=sign<0?9:12;
    child(leg,bones[0],trs(sign*.084,0,0,-thigh));child(leg+1,bones[leg],trs(0,-L1,0,thigh-calf));child(leg+2,bones[leg+1],trs(0,-L2,0,calf))}
  // Arms: two-bone reach from the shoulder to the grip, elbows out and down, palms turned onto the grips.
  const B=bones[1],I=invertRigid(B),at=(m,p,w=1)=>[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+w*m[12+r]);
  for(const sign of [-1,1]){const arm=sign<0?3:6,up=rig?rig.upper:.270,fo=rig?rig.fore:.234;
    const S=[sign*(rig?rig.shoulder[0]:.186),rig?rig.shoulder[1]:.416,rig?rig.shoulder[2]:0];
    const T=at(I,[sign*.35,1.14,.30]),pole=at(I,[sign*.55,-.8,-.25],0),D=sub(T,S),u=norm(D),reach=Math.min(Math.hypot(...D),up+fo-.002);
    const ca=clamp((up*up+reach*reach-fo*fo)/(2*up*reach),-1,1),sa=Math.sqrt(1-ca*ca),v=norm(sub(pole,u.map(c=>c*dot(pole,u))));
    const E=S.map((c,k)=>c+up*(ca*u[k]+sa*v[k])),W=S.map((c,k)=>c+reach*u[k]),du=norm(sub(E,S));
    const rx=Math.atan2(-du[2],-du[1]),rz=Math.asin(clamp(du[0],-1,1)),R=trs(0,0,0,rx,0,rz),f=norm(sub(W,E));
    const fl=[0,4,8].map(c=>R[c]*f[0]+R[c+1]*f[1]+R[c+2]*f[2]);
    child(arm,B,trs(S[0],S[1],S[2],rx,0,rz));
    child(arm+1,bones[arm],mul(trs(0,-up,0,Math.atan2(-fl[2],-fl[1]),0,Math.asin(clamp(fl[0],-1,1))),trs(0,0,0,0,sign,0)));
    child(arm+2,bones[arm+1],trs(0,-fo,0));
  }
  const out=new Float32Array(240);bones.forEach((m,i)=>out.set(m,i*16));return out;
}
// Work that puts something in the hands, and which object that is. The renderer draws the object
// only once the figure has settled into the pose, so an idle villager carries nothing.
const CARRY={read:'book',browse:'book',study:'book',write:'clipboard',annotate:'clipboard',inspect:'tool',
 eat:'bowl',drink:'bowl',shop:'basket',gather:'basket',phone:'phone'};
function carryOf(a){return CARRY[a.action]||''}
function propAmount(a){return CARRY[a.action]?a.working||0:0}
// Pick the rendered surface in the local coordinates of its bone. The triangle
// bounds group fingers, clothing and handheld props without a screen-space hitbox.
function pickGeometry(vertices){
 const groups=new Map();
 for(let t=0;t<vertices.length;t+=33){
   const bone=vertices[t+10]|0,prop=vertices[t+9]>8.5,key=bone*2+(prop?1:0);
   if(!groups.has(key))groups.set(key,{bone,prop,lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity],tri:[]});
   const g=groups.get(key);
   for(let k=0;k<3;k++)for(let v=0;v<3;v++){const x=vertices[t+k*11+v];g.tri.push(x);g.lo[v]=Math.min(g.lo[v],x);g.hi[v]=Math.max(g.hi[v],x)}
 }
 return Array.from(groups.values(),g=>({...g,tri:new Float32Array(g.tri)}))
}
function slab(origin,ray,lo,hi,limit){
 let near=0,far=limit;
 for(let k=0;k<3;k++){
   if(Math.abs(ray[k])<1e-8){if(origin[k]<lo[k]||origin[k]>hi[k])return Infinity;continue}
   const a=(lo[k]-origin[k])/ray[k],b=(hi[k]-origin[k])/ray[k];near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far)return Infinity
 }
 return near;
}
function rayMesh(set,bones,origin,dir,limit,props){
 let best=limit;
 for(const part of set||[]){
   if(part.prop&&!props)continue;
   let O=origin,R=dir;
   if(bones){const i=part.bone*16,B=bones,inv=1/(B[i]*B[i]+B[i+1]*B[i+1]+B[i+2]*B[i+2]),x=O[0]-B[i+12],y=O[1]-B[i+13],z=O[2]-B[i+14];
     O=[0,4,8].map(j=>(x*B[i+j]+y*B[i+j+1]+z*B[i+j+2])*inv);
     R=[0,4,8].map(j=>(dir[0]*B[i+j]+dir[1]*B[i+j+1]+dir[2]*B[i+j+2])*inv)
   }
   if(slab(O,R,part.lo,part.hi,best)===Infinity)continue;
   const v=part.tri;
   for(let j=0;j<v.length;j+=9){
     const ax=v[j],ay=v[j+1],az=v[j+2],bx=v[j+3]-ax,by=v[j+4]-ay,bz=v[j+5]-az,cx=v[j+6]-ax,cy=v[j+7]-ay,cz=v[j+8]-az;
     const px=R[1]*cz-R[2]*cy,py=R[2]*cx-R[0]*cz,pz=R[0]*cy-R[1]*cx,det=bx*px+by*py+bz*pz;
     if(Math.abs(det)<1e-9)continue;
     const sx=O[0]-ax,sy=O[1]-ay,sz=O[2]-az,u=(sx*px+sy*py+sz*pz)/det;
     if(u<0||u>1)continue;
     const qx=sy*bz-sz*by,qy=sz*bx-sx*bz,qz=sx*by-sy*bx,vv=(R[0]*qx+R[1]*qy+R[2]*qz)/det;
     if(vv<0||u+vv>1)continue;
     const dist=(cx*qx+cy*qy+cz*qz)/det;if(dist>.025&&dist<best)best=dist;
   }
 }
 return best;
}
function navigation(colliders,B={x0:-25,x1:25,z0:-18,z1:18},nogo=[]){
 // A uniform grid over the colliders keeps each query local on a village-sized map.
 const step=.5,x0=B.x0,z0=B.z0,width=Math.ceil((B.x1-B.x0)/step)+1,height=Math.ceil((B.z1-B.z0)/step)+1,free=new Uint8Array(width*height);
 const cell=4,gw=Math.ceil((B.x1-B.x0)/cell)+1,gh=Math.ceil((B.z1-B.z0)/cell)+1,grid=Array.from({length:gw*gh},()=>[]);
 for(const c of colliders){
   const pad=c.radius+.6,a=Math.max(0,Math.floor((c.x-pad-x0)/cell)),b=Math.min(gw-1,Math.floor((c.x+pad-x0)/cell));
   const e=Math.max(0,Math.floor((c.z-pad-z0)/cell)),f=Math.min(gh-1,Math.floor((c.z+pad-z0)/cell));
   for(let j=e;j<=f;j++)for(let i=a;i<=b;i++)grid[j*gw+i].push(c);
 }
 const empty=[];
 function nearby(x,z){const i=Math.floor((x-x0)/cell),j=Math.floor((z-z0)/cell);return i<0||j<0||i>=gw||j>=gh?empty:grid[j*gw+i]}
 function hits(c,x,z,r,y){
   if(y<c.bottom-.05||y>c.top+.05||Math.abs(x-c.x)>c.radius+r||Math.abs(z-c.z)>c.radius+r)return false;
   const dx=x-c.x,dz=z-c.z,xx=dx*c.ca-dz*c.sa,zz=dx*c.sa+dz*c.ca;
   return Math.hypot(Math.max(0,Math.abs(xx)-c.w),Math.max(0,Math.abs(zz)-c.d))<r+.0001
 }
 function blocked(x,z,r=.26,y=.88){
   if(x<B.x0+r||x>B.x1-r||z<B.z0+r||z>B.z1-r)return true;
   for(const g of nogo)if(x>g.x0-r&&x<g.x1+r&&z>g.z0-r&&z<g.z1+r)return true;
   for(const c of nearby(x,z))if(hits(c,x,z,r,y))return true;
   if(r>.5)for(const c of nearby(x+r,z+r).concat(nearby(x-r,z-r),nearby(x+r,z-r),nearby(x-r,z+r)))if(hits(c,x,z,r,y))return true;
   return false
 }
 function foot(x,z,r=.26){return blocked(x,z,r,.22)||blocked(x,z,r,.55)||blocked(x,z,r,.9)||blocked(x,z,r,1.22)||blocked(x,z,r,1.53)}
 function view(x,z,r,y){for(const c of nearby(x,z))if(c.radius>.32&&hits(c,x,z,r,y))return true;return false}
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){const x=x0+i*step,z=z0+j*step;free[j*width+i]=!nearby(x,z).length&&x>B.x0+.3&&x<B.x1-.3&&z>B.z0+.3&&z<B.z1-.3&&!nogo.some(g=>x>g.x0-.3&&x<g.x1+.3&&z>g.z0-.3&&z<g.z1+.3)?1:foot(x,z)?0:1}
 const point=n=>({x:x0+(n%width)*step,z:z0+Math.floor(n/width)*step});
 function id(x,z){return clamp(Math.round((z-z0)/step),0,height-1)*width+clamp(Math.round((x-x0)/step),0,width-1)}
 function nearest(x,z){let i=id(x,z);if(free[i])return i;let best=-1,cost=Infinity;const cx=i%width,cz=Math.floor(i/width);
   for(let j=Math.max(0,cz-7);j<=Math.min(height-1,cz+7);j++)for(let k=Math.max(0,cx-7);k<=Math.min(width-1,cx+7);k++){
    const n=j*width+k;if(!free[n])continue;const p=point(n),d=Math.hypot(p.x-x,p.z-z);if(d<cost){best=n;cost=d}
   }return best
 }
 function clear(a,b,r=.25){const d=Math.hypot(b.x-a.x,b.z-a.z),s=Math.ceil(d/.22);
   for(let i=1;i<=s;i++){const f=i/s;if(foot(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,r))return false}return true
 }
 const prev=new Int32Array(free.length),queue=new Int32Array(free.length);
 function solve(start,goal,radius=.14){
   const from=nearest(start.x,start.z),to=nearest(goal.x,goal.z);if(from<0||to<0)return [];
   prev.fill(-2);prev[from]=-1;
   queue[0]=from;let head=0,tail=1,finish=-1;
   const offsets=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
   while(head<tail){const n=queue[head++],p=point(n);
     if(n===to||Math.hypot(p.x-goal.x,p.z-goal.z)<=radius){finish=n;break}
     const x=n%width,z=Math.floor(n/width);
     for(const [a,b] of offsets){const X=x+a,Z=z+b,m=Z*width+X;
       if(X<0||Z<0||X>=width||Z>=height||prev[m]!==-2||!free[m])continue;
       if(a&&b&&(!free[z*width+X]||!free[Z*width+x]))continue;prev[m]=n;queue[tail++]=m
     }
   }
   if(finish<0)return [];
   const raw=[];for(let i=finish;i!==from;i=prev[i])raw.push(point(i));raw.reverse();
   if(radius<.4&&!foot(goal.x,goal.z)&&clear(raw[raw.length-1]||start,goal))raw.push({x:goal.x,z:goal.z});
   const result=[];let i=0,anchor=start;
   while(i<raw.length){let end=i;while(end+1<raw.length&&end-i<40&&clear(anchor,raw[end+1]))end++;result.push(raw[end]);anchor=raw[end];i=end+1}
   return result;
 }
 function overlap(c,x,z,r){
   const dx=x-c.x,dz=z-c.z;
   if(Math.abs(dx)>c.radius+r||Math.abs(dz)>c.radius+r)return false;
   const xx=dx*c.ca-dz*c.sa,zz=dx*c.sa+dz*c.ca;
   return Math.hypot(Math.max(0,Math.abs(xx)-c.w),Math.max(0,Math.abs(zz)-c.d))<r
 }
 function support(x,z,ceiling){
   let top=ground(x,z);
   for(const c of nearby(x,z)){
     if(c.top>top&&c.top<=ceiling+.012&&overlap(c,x,z,.245))top=c.top;
   }
   return top
 }
 function movementBlocked(x,z,feet){
   if(feet===undefined||feet<.012)return foot(x,z);
   if(x<B.x0+.26||x>B.x1-.26||z<B.z0+.26||z>B.z1-.26)return true;
   for(const g of nogo)if(x>g.x0-.26&&x<g.x1+.26&&z>g.z0-.26&&z<g.z1+.26)return true;
   return nearby(x,z).some(c=>c.top>feet+.018&&c.bottom<feet+1.62&&overlap(c,x,z,.245));
 }
 function move(a,dx,dz,feet){
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18)),stuck=movementBlocked(a.x,a.z,feet);
   if(stuck){
     // Already inside something (a seat just left, a restored position): only a step that lands clear or leads out is taken.
     const X=a.x+dx,Z=a.z+dz,depth=(x,z)=>{const n=nearest(x,z);if(n<0)return -1;const p=point(n);return Math.hypot(p.x-x,p.z-z)},d0=depth(a.x,a.z);
     if(d0<0||!movementBlocked(X,Z,feet)||depth(X,Z)<d0){a.x=X;a.z=Z}
     return}
   for(let j=0;j<steps;j++){
     const X=a.x+dx/steps,Z=a.z+dz/steps;
     if(!movementBlocked(X,Z,feet)){a.x=X;a.z=Z}else if(!movementBlocked(X,a.z,feet)){a.x=X}else if(!movementBlocked(a.x,Z,feet)){a.z=Z}
   }
 }
 // A free place to stand near (x,z): the point itself when clear, otherwise the nearest clear point within 1.6 m.
 function stand(x,z){
   if(!foot(x,z))return {x,z};
   for(let r=.3;r<=1.6;r+=.15)for(let k=0;k<20;k++){const t=k/20*Math.PI*2,X=x+Math.sin(t)*r,Z=z+Math.cos(t)*r;if(!foot(X,Z))return {x:X,z:Z}}
   return {x,z};
 }
 return {solve,move,blocked,foot,clear,support,nearby,view,stand}
}
function fallback(canvas,stations,visit,error,caseId){
 console.warn('Harbor 3D renderer unavailable:',error);
 if(window.startHarborFallback)return window.startHarborFallback(canvas,stations,visit,caseId);
 const list=document.createElement('div');list.setAttribute('aria-label','研究港區');list.style.cssText='position:absolute;top:20%;left:8%;padding:1rem;background:white';
 stations.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>visit(i);list.append(b)});canvas.after(list);
 return {go:i=>visit(i),camera(){},stop(){list.remove()}};
}
window.startWorld=function startWorld(canvas,stations,visit,forceSoftware=false,caseId=null){
 let gl=null,softwareRenderer=null;
 try{if(!forceSoftware)gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'})||canvas.getContext('experimental-webgl',{alpha:false,depth:true})}catch(e){console.warn('WebGL context creation failed',e)}
 if(!gl&&window.createHarborSoftware){try{softwareRenderer=window.createHarborSoftware(canvas)}catch(e){console.warn('Software renderer initialization failed',e)}}
 if(!gl&&!softwareRenderer)return fallback(canvas,stations,visit,'No graphics backend available',caseId);
 const resources={buffers:[],programs:[],textures:[],framebuffers:[],renderbuffers:[]},listeners=[];
 const cleanupResources=()=>{if(softwareRenderer)softwareRenderer.dispose?.();if(!gl)return;for(const id of resources.buffers)gl.deleteBuffer(id);for(const id of resources.programs)gl.deleteProgram(id);for(const id of resources.textures)gl.deleteTexture(id);for(const id of resources.framebuffers)gl.deleteFramebuffer(id);for(const id of resources.renderbuffers)gl.deleteRenderbuffer(id)};
 let ownedAction=null,ownedJump=null,ownedExtras={},raf=0,alternate=null,stopped=false;
 function on(target,event,fn,opt){target.addEventListener(event,fn,opt);listeners.push(()=>target.removeEventListener(event,fn,opt))}
 const clean=()=>{cancelAnimationFrame(raf);listeners.splice(0).forEach(f=>f());if(ownedAction&&window.harborInteract===ownedAction)delete window.harborInteract;if(ownedJump&&window.harborJump===ownedJump)delete window.harborJump;for(const [name,fn] of Object.entries(ownedExtras))if(window[name]===fn)delete window[name];canvas.style.cursor='';cleanupResources()};
 try{
 let main,depthProgram,sky,rain,puff,skyBuffer,rainBuffer,puffBuffer,tex,fb,atlasTex=null,shadowSize=1024,softwareGPU=false;const RAIN_DROPS=2400;
 const emitters=new Float32Array(32);
 function buf(data,pick=false){
   const floats=new Float32Array(data),surface=pick?pickGeometry(floats):null;
   if(softwareRenderer)return {surface,mesh:softwareRenderer.upload(floats),count:floats.length/11};
   const id=gl.createBuffer();resources.buffers.push(id);gl.bindBuffer(gl.ARRAY_BUFFER,id);gl.bufferData(gl.ARRAY_BUFFER,packVertices(floats),gl.STATIC_DRAW);return {id,surface,count:floats.length/11}
 }
 function packVertices(f){
   const n=f.length/11,ab=new ArrayBuffer(n*24),F=new Float32Array(ab),B=new Int8Array(ab),U=new Uint8Array(ab),q=v=>Math.round(Math.max(-1,Math.min(1,v))*127),c=v=>Math.round(Math.max(0,Math.min(1,v))*255);
   for(let i=0,j=0;i<n;i++,j+=11){const o=i*24,w=o>>2;F[w]=f[j];F[w+1]=f[j+1];F[w+2]=f[j+2];
     const l=Math.hypot(f[j+3],f[j+4],f[j+5])||1;B[o+12]=q(f[j+3]/l);B[o+13]=q(f[j+4]/l);B[o+14]=q(f[j+5]/l);
     U[o+16]=c(f[j+6]);U[o+17]=c(f[j+7]);U[o+18]=c(f[j+8]);U[o+19]=Math.round(f[j+9]*20);U[o+20]=f[j+10]}
   return ab;
 }
 const staticData=new Map(),rooms=[],doors=[],seats=[],climbs=[],secrets=new Map(),colliders=[],actors=stations.map((s,i)=>({...s,tempo:.90+Array.from(s.name||String(i)).reduce((a,c)=>a+c.codePointAt(0),0)%19/100,index:i,heading:s.heading||0,phase:i,gait:0,scale:s.scale||1}));
 const player={x:0,z:7.6,index:0,heading:Math.PI,phase:0,gait:0,scale:1,working:0,jump:{state:'ground',y:0,vy:0,age:0,compression:0,airPose:0,progress:0}},track={x:player.x,z:player.z,y:0};
 let objectId=-1;const objects=new Map();
 let capture=null,captureLite=false;const protos=new Map(),instances=[];
 const writer=shapeWriter(opt=>{if(capture)return capture;const key=(opt.roof||'')+'|'+(opt.material==='glass'?'glass':'solid')+'|'+objectId+'|'+(opt.wind?'wind':'');
   if(!staticData.has(key))staticData.set(key,[]);return staticData.get(key)
 },(x,y,z,w,h,d,ry)=>{if(capture)return;colliders.push({x,z,objectId,bottom:y-h/2,top:y+h/2,w:w/2,d:d/2,ca:Math.cos(ry),sa:Math.sin(ry),radius:Math.hypot(w,d)/2})},
 // Anything standing on the ground that a body would bump into (stools, crates, pots, scooters, shrubs) blocks
 // walking even when the builder drew it as decoration. Seats, item spots and doorways are cleared below.
 (x,y,z,w,h,d,ry,opt)=>{const bottom=y-h/2,top=y+h/2;
   if(capture||objectId>=0||opt.walk||bottom>.3||top<.32||Math.min(w,d)<.14||/glass|lamp/.test(opt.material||'')||opt.material==='leaf'&&Math.min(w,d)<.6)return;
   furniture.push({x,z,objectId:-1,bottom:Math.max(0,bottom),top,w:w/2,d:d/2,ca:Math.cos(ry),sa:Math.sin(ry),radius:Math.hypot(w,d)/2})});
 const furniture=[],nogo=[],labels=[];
 const setup=window.villageSetup||{};
 window.buildVillage({...writer,items:actors,
   seat:(x,z,heading=0,y=.48)=>seats.push({x,z,heading,y}),
   climb:(bx,bz,tx,tz,ty,by=0)=>climbs.push({low:{x:bx,z:bz,y:by},high:{x:tx,z:tz,y:ty}}),
   secret:(id,x,z,activate,verb)=>secrets.set(id,{x,z,activate,verb}),beginObject:i=>objectId=i,endObject:()=>objectId=-1,room:(id,minX,maxX,minZ,maxZ)=>rooms.push({id,minX,maxX,minZ,maxZ}),
   spawn:(x,z)=>{player.x=track.x=x;player.z=track.z=z},
   // An invisible low barrier, e.g. along a quay edge, that stops walking without hiding the view.
   block:(x,z,w,d,ry=0,h=1.2)=>capture||colliders.push({x,z,objectId:-1,bottom:0,top:h,w:w/2,d:d/2,ca:Math.cos(ry),sa:Math.sin(ry),radius:Math.hypot(w,d)/2}),
   // Ground nobody walks on (a flooded rice paddy): blocks at every height, gives no footing, never stops the camera.
   nogo:(x0,x1,z0,z1)=>capture||nogo.push({x0,x1,z0,z1}),
   // Lettering on a sign face: {x,y,z,ry,w,h,lines:[中文,English,日本語],bg,fg,vertical,serif,glow,roof}; ry turns the face like a heading.
   label:spec=>capture||labels.push(spec),
   door:(x,z,heading,width,id)=>doors.push({x,z,heading,width,id,open:0}),
   station:(i,x,z,heading=0)=>{if(actors[i])Object.assign(actors[i],{x,z,heading,homeAngle:heading})},
   // A model drawn once and placed many times. build(lite) draws it at the origin facing +z; lite is
   // the lighter version used farther away and by the software renderer.
   // While a model is being captured, placement-only calls (colliders, labels, copies) are ignored.
   capturing:()=>capture?(captureLite?'lite':'full'):'',
   model:(name,build,opt={})=>{if(protos.has(name))return;const full=[];let lite=[];capture=full;captureLite=false;build(false);if(opt.shareLite)lite=full;else{capture=lite;captureLite=true;build(true)}capture=null;
     if(opt.tint){const t=rgb(opt.tint);for(const arr of opt.shareLite?[full]:[full,lite])for(let j=0;j<arr.length;j+=11)if(Math.abs(arr[j+6]-t[0])+Math.abs(arr[j+7]-t[1])+Math.abs(arr[j+8]-t[2])<.004){arr[j+6]=arr[j+7]=arr[j+8]=1;arr[j+10]=1}}
     protos.set(name,{full,lite,near:opt.near||26,far:opt.far||95})},
   instance:(name,x,y,z,heading=0,tint='#ffffff',roof='')=>{if(protos.has(name))instances.push({name,x,y,z,heading,tint:rgb(tint),roof:roof||''})},
   // Furniture that a body bumps into, cleared like drawn furniture where a seat or doorway needs room.
   solid:(x,z,w,d,ry=0,h=.9)=>capture||furniture.push({x,z,objectId:-1,bottom:0,top:h,w:w/2,d:d/2,ca:Math.cos(ry),sa:Math.sin(ry),radius:Math.hypot(w,d)/2}),
   // For builders that fit things around what is already built: the rooms so far, and the solid pieces
   // (walls, glass, furniture) that reach into a rectangle, as copies.
   rooms:()=>rooms.map(r=>({...r})),
   boxes:(x0,x1,z0,z1)=>[...colliders,...furniture].filter(c=>c.x+c.radius>x0&&c.x-c.radius<x1&&c.z+c.radius>z0&&c.z-c.radius<z1).map(c=>({...c})),
   // Lettering (centered at y) and placed copies (standing at y) inside a rectangle, so later pieces can keep off them.
   marks:(x0,x1,z0,z1)=>[...labels.map(l=>({x:l.x,y:l.y,z:l.z,ry:l.ry||0,w:l.w||0,h:l.h||0})),...instances.map(t=>({x:t.x,y:t.y,z:t.z,ry:t.heading,name:t.name}))].filter(m=>m.x>x0&&m.x<x1&&m.z>z0&&m.z<z1)});
 // Without instanced drawing (software renderer, old GPUs) every copy becomes ordinary geometry.
 const instancing=gl&&!softwareRenderer?gl.getExtension('ANGLE_instanced_arrays'):null;
 if(!instancing)for(const t of instances){const src=protos.get(t.name).lite,c=Math.cos(t.heading),s=Math.sin(t.heading),key=t.roof+'|solid|-1||'+Math.floor(t.x/32)+','+Math.floor(t.z/32);
   if(!staticData.has(key))staticData.set(key,[]);const out=staticData.get(key);
   for(let i=0;i<src.length;i+=11){const x=src[i],y=src[i+1],z=src[i+2],nx=src[i+3],nz=src[i+5],tinted=src[i+10]>.5;
     out.push(t.x+x*c+z*s,t.y+y,t.z-x*s+z*c,nx*c+nz*s,src[i+4],-nx*s+nz*c,tinted?src[i+6]*t.tint[0]:src[i+6],tinted?src[i+7]*t.tint[1]:src[i+7],tinted?src[i+8]*t.tint[2]:src[i+8],src[i+9],0)}}
 {const keep=[...seats.map(t=>[t.x,t.z,.42]),...actors.filter(a=>a.type==='item'&&Number.isFinite(a.x)).map(a=>[a.x,a.z,.5]),
   ...Object.values(window.villageLayout?.spots||{}).map(t=>[t.x,t.z,.4]),...doors.map(t=>[t.x,t.z,1.3])];
  const reach=(c,x,z,r)=>{const dx=x-c.x,dz=z-c.z,u=dx*c.ca-dz*c.sa,w=dx*c.sa+dz*c.ca;return Math.hypot(Math.max(0,Math.abs(u)-c.w),Math.max(0,Math.abs(w)-c.d))<r};
  for(const c of furniture)if(c.top>1.3||!keep.some(([x,z,r])=>reach(c,x,z,r)))colliders.push(c);}
 const bounds=setup.bounds||{x0:-25,x1:25,z0:-18,z1:18},nav=navigation(colliders,bounds,nogo),activeRooms=rooms.length?rooms:[{minX:1,maxX:-1,minZ:1,maxZ:-1}];
 const roomUniform=new Float32Array(activeRooms.flatMap(r=>[r.minX,r.maxX,r.minZ,r.maxZ]));
 if(gl){
   const ext=gl.getExtension('WEBGL_debug_renderer_info');softwareGPU=Boolean(ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)));
   main=program(gl,vert,frag.replaceAll('ROOM_SLOTS',String(activeRooms.length)));depthProgram=program(gl,shadowVert,shadowFrag);sky=program(gl,skyVert,skyFrag);rain=program(gl,rainVert,rainFrag);puff=program(gl,puffVert,puffFrag);
   resources.programs.push(main.p,depthProgram.p,sky.p,rain.p,puff.p);
 }
 // Static geometry is cut into 32 m squares by triangle center, each with its own bounding box, so the
 // camera and the sun only draw the squares they can see.
 const meshes=[];for(const [key,values] of staticData){const [roof,type,id,deform]=key.split('|'),info={roof,type,wind:deform==='wind',objectId:+id};
   if(+id>=0){const m={...buf(values,true),...info,box:boundsOf(values)};meshes.push(m);if(!objects.has(+id))objects.set(+id,[]);objects.get(+id).push(m.surface);continue}
   const parts=new Map();
   for(let t=0;t<values.length;t+=33){const cx=(values[t]+values[t+11]+values[t+22])/3,cz=(values[t+2]+values[t+13]+values[t+24])/3,k=Math.floor(cx/32)+','+Math.floor(cz/32);
     let part=parts.get(k);if(!part)parts.set(k,part=[]);for(let j=0;j<33;j++)part.push(values[t+j])}
   for(const part of parts.values())meshes.push({...buf(part),...info,box:boundsOf(part,info.wind?.6:0)});
 }staticData.clear();
 const instGroups=[];
 if(instancing){const models=new Map();
   for(const [name,p] of protos){const full=buf(p.full),lite=p.lite===p.full?full:buf(p.lite),box=boundsOf(p.full);models.set(name,{full,lite,near:p.near,far:p.far,radius:Math.max(...box.map(Math.abs))})}
   const cells=new Map();for(const t of instances){const k=t.name+'|'+t.roof+'|'+Math.floor(t.x/32)+','+Math.floor(t.z/32);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t)}
   for(const [k,list] of cells){const model=models.get(list[0].name),data=new Float32Array(list.length*7),r=model.radius;
     list.forEach((t,i)=>data.set([t.x,t.y,t.z,t.heading,...t.tint],i*7));
     const id=gl.createBuffer();resources.buffers.push(id);gl.bindBuffer(gl.ARRAY_BUFFER,id);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
     const xs=list.map(t=>t.x),ys=list.map(t=>t.y),zs=list.map(t=>t.z);
     const box=[Math.min(...xs)-r,Math.min(...ys)-r,Math.min(...zs)-r,Math.max(...xs)+r,Math.max(...ys)+r,Math.max(...zs)+r];
     instGroups.push({model,id,n:list.length,box,roof:list[0].roof,cx:(box[0]+box[3])/2,cz:(box[2]+box[5])/2,reach:Math.hypot(box[3]-box[0],box[5]-box[2])/2})}
 }
 protos.clear();instances.length=0;
 const labelMeshes=makeLabels(labels);
 // Static textured models (glTF, loaded by loadGltf) drawn as they are. None is placed at present.
 const importMeshes=[];
 // Imported people (Microsoft Rocketbox avatars, MIT license): each villager's skinned body replaces the
 // drawn figure once it has loaded. The figure's own mesh still answers clicks, carries held props and
 // serves every software path, and it stands in while the bodies download.
 const people=new Map(),propMeshes=new Map(),skinScratch=new Float32Array(28*16),restPoses=new Map();let motion=null;
 if(gl&&!softwareGPU&&!/[?&]figures\b/.test(location.search))setTimeout(()=>loadPeople().catch(e=>console.warn('People failed to load',e)),800);
 async function loadPeople(){
   const cast=await fetchRetry('models/people/cast.json','json'),bodies=new Map();
   loadMotion().catch(e=>console.warn('Motion failed to load',e));
   const jobs=[];let freed=0;
   for(const a of [player,...actors]){
     const id=a.type==='item'?null:cast[a===player?'調查員':a.name];if(!id)continue;
     if(!bodies.has(id))bodies.set(id,loadBody(id));
     a.motionSet=/Female/.test(id)?'f':'m';
     // A person that still fails after the retries keeps the drawn figure; everyone else loads regardless.
     jobs.push(bodies.get(id).then(body=>{a.rig=body.rig;people.set(a,body);
       // The drawn figure's GPU copy is no longer needed; its CPU copy still answers clicks.
       const m=a===player?playerMesh:actorMeshes[a.index];if(m&&m.id){gl.deleteBuffer(m.id);const k=resources.buffers.indexOf(m.id);if(k>=0)resources.buffers.splice(k,1);freed+=m.count*24;m.id=null}}).catch(()=>{}));
   }
   for(const v of traffic)if(v.rider){if(!bodies.has(v.rider))bodies.set(v.rider,loadBody(v.rider));
     v.motionSet=/Female/.test(v.rider)?'f':'m';jobs.push(bodies.get(v.rider).then(body=>{v.riderLocal=riderPose(body.rig);v.riderBody=body}).catch(()=>{}))}
   await Promise.all(jobs);window.harborPeople={bodies:bodies.size,people:people.size,freedMB:+(freed/1e6).toFixed(1)};
 }
 async function loadMotion(){
   const sets={};
   for(const g of ['m','f']){const data=await fetchRetry('models/motion/'+g+'.json','json');
     for(const c of Object.values(data.clips)){c.q=new Float32Array(c.q);c.hip=new Float32Array(c.hip);let d=0;for(let i=1;i<c.hip.length;i+=3)d+=c.hip[i];c.drop=d/c.n}sets[g]=data.clips}
   motion=sets;
 }
 function imageTexture(url){
   return new Promise((ok,no)=>{const e=new Image();e.onload=()=>{const t=gl.createTexture();resources.textures.push(t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,e);gl.generateMipmap(gl.TEXTURE_2D);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
     const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
     gl.activeTexture(gl.TEXTURE0);ok(t)};let tries=0;e.onerror=()=>++tries>2?no(new Error(url)):setTimeout(()=>{e.src=url+'?retry='+tries},900*tries);e.src=url});
 }
 // Downloads are retried twice, so one dropped connection does not cost a person.
 async function fetchRetry(url,kind){
   for(let k=0;;k++){try{const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);return await r[kind]()}
     catch(e){if(k>=2)throw e;await new Promise(ok=>setTimeout(ok,900*(k+1)))}}
 }
 async function loadBody(id){
   const dir='models/people/'+id+'/',m=await fetchRetry(dir+'mesh.json','json'),bin=await fetchRetry(dir+'mesh.bin','arrayBuffer');
   const n=m.vertices,P=new Float32Array(bin,m.at.position,n*3),N=new Int8Array(bin,m.at.normal,n*3),S=new Uint8Array(bin,m.at.skin,n*5),I=new Uint16Array(bin);
   // Same 24-byte vertex as the figures: the spare bytes 15 and 21-23 hold the second and third bones and weights.
   const ab=new ArrayBuffer(n*24),F=new Float32Array(ab),B=new Int8Array(ab),U=new Uint8Array(ab),first=Math.min(...m.groups.map(g=>g.start));
   for(const g of m.groups)for(let k=g.start;k<g.start+g.count;k++)U[I[k]*24+19]=g.role==='skin'?160:152;
   for(let i=0;i<n;i++){const o=i*24,w=o>>2;F[w]=P[i*3];F[w+1]=P[i*3+1];F[w+2]=P[i*3+2];B[o+12]=N[i*3];B[o+13]=N[i*3+1];B[o+14]=N[i*3+2];
     U[o+15]=S[i*5+4];U[o+16]=U[o+17]=U[o+18]=255;U[o+20]=S[i*5];U[o+21]=S[i*5+1];U[o+22]=S[i*5+2];U[o+23]=S[i*5+3]}
   const make=(target,data)=>{const b=gl.createBuffer();resources.buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b};
   const body={id:make(gl.ARRAY_BUFFER,ab),uv:make(gl.ARRAY_BUFFER,new Float32Array(bin,m.at.uv,n*2)),ib:make(gl.ELEMENT_ARRAY_BUFFER,I.subarray(first)),rig:m.rig,inv:new Float32Array(28*16),
     groups:await Promise.all(m.groups.map(async g=>({count:g.count,offset:(g.start-first)*2,cut:g.cut,tex:await imageTexture(dir+g.tex)})))};
   // Skin matrices are pose times inverse rest; the face joints rest on the head.
   const rest=skeleton({rig:m.rig,x:0,z:0,heading:0,scale:1,index:0,phase:0,gait:0},0);
   for(let j=0;j<28;j++){const r=(j<15?j:2)*16,R=rest;
     for(let c=0;c<3;c++)for(let k=0;k<3;k++)body.inv[j*16+c*4+k]=R[r+k*4+c];
     for(let k=0;k<3;k++)body.inv[j*16+12+k]=-(R[r+k*4]*R[r+12]+R[r+k*4+1]*R[r+13]+R[r+k*4+2]*R[r+14]);body.inv[j*16+15]=1}
   return body;
 }
 function drawPerson(prog,body,bones,shadowPass){
   const have=bones.length/16,S=skinScratch,V=body.inv;
   for(let j=0;j<28;j++){const a=(j<have?j:2)*16,o=j*16;
     for(let c=0;c<4;c++)for(let r=0;r<4;r++)S[o+c*4+r]=bones[a+r]*V[o+c*4]+bones[a+4+r]*V[o+c*4+1]+bones[a+8+r]*V[o+c*4+2]+bones[a+12+r]*V[o+c*4+3]}
   gl.uniform1i(prog.u.uActor,1);gl.uniform1i(prog.u.uWind,0);gl.uniform1f(prog.u.uWork,0);gl.uniformMatrix4fv(prog.u.uBones,false,S);
   useMesh(prog,body);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,body.ib);
   if(shadowPass||!prog.u.uLabel){for(const g of body.groups)if(!g.cut)gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,g.offset);return}
   const loc=prog.a.aUV;gl.uniform1i(prog.u.uAtlas,1);gl.uniform1i(prog.u.uLabel,3);gl.activeTexture(gl.TEXTURE1);
   gl.bindBuffer(gl.ARRAY_BUFFER,body.uv);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,8,0);
   for(const g of body.groups){gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,g.offset)}
   gl.activeTexture(gl.TEXTURE0);gl.disableVertexAttribArray(loc);gl.uniform1i(prog.u.uLabel,0);
 }
 // Only what the figure holds (clipboards, books, tools): drawn on top of an imported body while working.
 function propMesh(key,a){
   const carry=carryOf(a);if(!carry)return null;
   const id=key+'/'+carry;
   if(!propMeshes.has(id)){
     const d=a===player?actorGeometry(0,true,'調查員',caseId,'far',carry):actorGeometry(a.index,false,a.name,caseId,'far',carry),keep=[],prop=m=>m>8.5&&m<9.5;
     for(let t=0;t<d.length;t+=33)if(prop(d[t+9])&&prop(d[t+20])&&prop(d[t+31]))for(let k=0;k<33;k++)keep.push(d[t+k]);
     propMeshes.set(id,keep.length?buf(keep):null);
   }
   return propMeshes.get(id);
 }
 function drawFigure(prog,a,mesh,bones,shadowPass,key){
   const body=people.get(a),work=propAmount(a);
   if(!body)return sendActor(prog,mesh,bones,work);
   drawPerson(prog,body,bones,shadowPass);if(work>.42)sendActor(prog,propMesh(key,a),bones,work);
 }
 async function loadGltf({url,x,y,z,turn}){
   const dir=url.slice(0,url.lastIndexOf('/')+1),g=await (await fetch(url)).json();
   const bins=await Promise.all(g.buffers.map(b=>fetch(dir+b.uri).then(r=>r.arrayBuffer())));
   const images=await Promise.all((g.images||[]).map(im=>new Promise((ok,no)=>{const e=new Image();e.onload=()=>ok(e);e.onerror=no;e.src=dir+im.uri})));
   const textures=images.map(e=>{const t=gl.createTexture();resources.textures.push(t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,e);gl.generateMipmap(gl.TEXTURE_2D);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
     const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
     gl.activeTexture(gl.TEXTURE0);return t});
   const read=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
     const step=v.byteStride?v.byteStride/T.BYTES_PER_ELEMENT:n;return {data:new T(bins[v.buffer],(v.byteOffset||0)+(a.byteOffset||0),step*(a.count-1)+n),step,count:a.count}};
   const local=n=>{if(n.matrix)return Float32Array.from(n.matrix);const [qx,qy,qz,qw]=n.rotation||[0,0,0,1],[sx,sy,sz]=n.scale||[1,1,1],[tx,ty,tz]=n.translation||[0,0,0];
     return Float32Array.from([(1-2*(qy*qy+qz*qz))*sx,2*(qx*qy+qz*qw)*sx,2*(qx*qz-qy*qw)*sx,0,2*(qx*qy-qz*qw)*sy,(1-2*(qx*qx+qz*qz))*sy,2*(qy*qz+qx*qw)*sy,0,2*(qx*qz+qy*qw)*sz,2*(qy*qz-qx*qw)*sz,(1-2*(qx*qx+qy*qy))*sz,0,tx,ty,tz,1])};
   const c=Math.cos(turn),s=Math.sin(turn),groups=new Map();
   const visit=(k,parent)=>{const n=g.nodes[k],m=mul(parent,local(n));
     if(n.mesh!==undefined)for(const p of g.meshes[n.mesh].primitives){
       const P=read(p.attributes.POSITION),N=read(p.attributes.NORMAL),T=read(p.attributes.TEXCOORD_0),I=p.indices!==undefined?read(p.indices).data:Array.from({length:P.count},(_,i)=>i);
       const mat=g.materials[p.material],role=mat?.extras?.role||'cloth',ti=mat?.pbrMetallicRoughness?.baseColorTexture?.index;if(ti===undefined)continue;
       if(!groups.has(p.material))groups.set(p.material,{v:[],t:[],tex:textures[g.textures[ti].source],cut:mat.alphaMode==='MASK',role});const G=groups.get(p.material);
       for(const i of I){const a=i*P.step,b=i*N.step,u=i*T.step,px=P.data[a],py=P.data[a+1],pz=P.data[a+2],nx=N.data[b],ny=N.data[b+1],nz=N.data[b+2];
         const wx=m[0]*px+m[4]*py+m[8]*pz+m[12],wy=m[1]*px+m[5]*py+m[9]*pz+m[13],wz=m[2]*px+m[6]*py+m[10]*pz+m[14];
         const qx=m[0]*nx+m[4]*ny+m[8]*nz,qy=m[1]*nx+m[5]*ny+m[9]*nz,qz=m[2]*nx+m[6]*ny+m[10]*nz;
         G.v.push(x+wx*c+wz*s,y+wy,z-wx*s+wz*c,qx*c+qz*s,qy,-qx*s+qz*c,1,1,1,role==='skin'?8:role==='eye'?7.7:7.6,0);G.t.push(T.data[u],T.data[u+1])}}
     for(const ch of n.children||[])visit(ch,m)};
   for(const k of g.scenes[g.scene||0].nodes)visit(k,ident());
   return [...groups.values()].map(G=>{const m=buf(G.v),uv=gl.createBuffer();resources.buffers.push(uv);gl.bindBuffer(gl.ARRAY_BUFFER,uv);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G.t),gl.STATIC_DRAW);return {...m,uv,tex:G.tex,cut:G.cut}});
 }
 const actorMeshes=actors.map(a=>a.type==='item'?null:buf(actorGeometry(a.index,false,a.name,caseId),true)),playerMesh=buf(actorGeometry(0,true,'調查員',caseId),true);
 const wildlife=window.createHarborWildlife?.(build=>{const geo=[];build(shapeWriter(()=>geo));return buf(geo)},trs,mul,setup);
 let animalsNow=[];
 // Traffic on the main street: scooters and cars, each driving one lane end to end, then gone for a while.
 // A vehicle waits while the investigator stands in its lane just ahead. A scooter carries a seated rider in
 // a helmet: one of the village's people once the bodies load, a drawn figure until then.
 const traffic=(window.villageTraffic||[]).map((v,k)=>{const geo=[];window.villageVehicleModel?.(shapeWriter(()=>geo),v.kind,v.color);
   const far=[];if(!v.sea)window.villageVehicleModel?.(shapeWriter(()=>far),v.kind,v.color,true);
   const out={...v,mesh:buf(geo,true),lite:far.length?buf(far,true):null,x:0,on:false,next:v.sea?0:4+k*9};
   if(v.rider){const hat=[],w=shapeWriter(()=>hat),c=['#e8e4da','#c23b2e','#2f4f7a','#f0c23a'][k%4];
     w.ellipsoid(0,.215,.005,.142,.135,.158,c,{material:'metal',bone:2,segments:14});
     w.box(0,.2,.135,.2,.07,.05,'#2a3238',{material:'glass',bone:2});
     out.helmet=buf(hat);out.standIn=buf(actorGeometry(40+k,false,'騎士'+k,caseId).concat(hat),true);out.riderLocal=riderPose(null)}
   return out});
 const halfLength=v=>v.kind==='car'?2.35:1.05;
 let trafficNow=[];
 // Villagers and road vehicles are solid to the investigator (not to each other, which keeps crowds flowing).
 function vehicleAt(x,z,pad=0){for(const v of traffic){if(!v.on||v.sea)continue;const half=halfLength(v);if(Math.abs(x-v.x)<half+pad&&Math.abs(z-v.z)<.85+pad)return v}return null}
 function bodyAt(x,z){
   for(const a of actors){if(a.type==='item'||a.hidden||!Number.isFinite(a.x))continue;if(Math.abs(a.x-x)<.5&&Math.abs(a.z-z)<.5&&Math.hypot(a.x-x,a.z-z)<.46)return true}
   for(const v of traffic){if(!v.on||v.sea)continue;const half=halfLength(v);if(Math.abs(x-v.x)<half+.3&&Math.abs(z-v.z)<.85)return true}
   return false;
 }
 function drive(dt){
   const hour=(window.villageClockMinutes?.()??600)/60,busy=hour>6.4&&hour<21;
   trafficNow=[];
   const half=halfLength,lane=(u,v)=>u!==v&&u.on&&!u.sea&&u.dir===v.dir&&Math.abs(u.z-v.z)<1.2;
   for(const v of traffic){
     const range=v.range||72,lo=v.from??-range,hi=v.to??range;
     if(!v.on){
       const x=v.start??(v.dir>0?lo:hi);
       if(busy&&time>v.next&&!traffic.some(u=>lane(u,v)&&Math.abs(u.x-x)<half(u)+half(v)+6)){v.on=true;v.x=x;v.vel=v.speed;v.start=undefined}else continue}
     // Room to drive: the gap to the vehicle ahead in the lane, and to anyone standing or crossing in front.
     let room=Infinity;
     if(!v.sea){
       for(const u of traffic)if(lane(u,v)&&(u.x-v.x)*v.dir>0)room=Math.min(room,(u.x-v.x)*v.dir-half(u)-half(v)-1.4);
       for(const a of [player,...actors])if(a.type!=='item'&&!a.hidden&&Number.isFinite(a.x)&&Math.abs(a.z-v.z)<1.3){const d=(a.x-v.x)*v.dir-half(v);if(d>-.4)room=Math.min(room,d-1.1)}
     }
     v.vel=smooth(v.vel??v.speed,room<.2?0:Math.min(v.speed,room*1.6),room<1.5?9:2.5,dt);
     v.x+=v.dir*Math.max(0,Math.min(v.vel*dt,room));
     if(v.dir>0?v.x>hi:v.x<lo){v.on=false;v.next=time+15+((v.x*977+time*31)%1)*(v.sea?120:50);continue}
     const rock=v.sea?.035:0,bob=v.sea?Math.sin(time*1.1+v.x*.2)*.12:Math.sin(time*9+v.x)*.008;
     const bones=trs(v.x,(v.y||0)+bob,v.z,Math.sin(time*.9)*rock,(v.dir>0?Math.PI/2:-Math.PI/2)+(v.turn||0),Math.sin(time*1.3+1)*rock);
     let rider=null;if(v.riderLocal){rider=new Float32Array(240);for(let j=0;j<15;j++)rider.set(mul(bones,v.riderLocal.subarray(j*16,j*16+16)),j*16);
       // The drawn stand-in's face joints follow its head.
       if(!v.riderBody&&window.harborFacePalette){const f=v.face||(v.face={index:40});f.x=v.x;f.z=v.z;rider=window.harborFacePalette(rider,f,time,false,'騎士')}}
     // The light copy serves the software renderer and anything over 30 m from the investigator.
     trafficNow.push({mesh:v.lite&&(softwareRenderer||Math.hypot(v.x-player.x,v.z-player.z)>30)?v.lite:v.mesh,bones,rider,src:v});
   }
 }
 // A shared two-panel door uses the same GPU matrix palette as the articulated characters.
 const doorMeshes=doors.map(d=>{
   const geo=[],w=shapeWriter(()=>geo),half=d.width/2;
   for(const side of [0,1]){
     const b=side+1,dir=side?1:-1,cx=dir*half/2;
     w.box(cx,1.17,0,half-.03,2.31,.034,'#95b4b2',{bone:b,material:'glass'});
     for(const edge of [-1,1])w.box(cx+edge*(half*.5-.023),1.17,.033,.048,2.33,.057,'#6d7e76',{bone:b,material:'metal'});
     for(const y of [.055,1.02,2.31])w.box(cx,y,.035,half,.052,.055,'#819086',{bone:b,material:'metal'});
     w.box(dir*.14,1.14,.073,.025,.26,.029,'#a59b80',{bone:b,material:'metal'});
   }return buf(geo,true)
 });
 if(gl){
 puffBuffer=gl.createBuffer();resources.buffers.push(puffBuffer);gl.bindBuffer(gl.ARRAY_BUFFER,puffBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Array.from({length:320},(_,i)=>i)),gl.STATIC_DRAW);
 rainBuffer=gl.createBuffer();resources.buffers.push(rainBuffer);gl.bindBuffer(gl.ARRAY_BUFFER,rainBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Array.from({length:RAIN_DROPS*2},(_,i)=>i)),gl.STATIC_DRAW);
 skyBuffer=gl.createBuffer();resources.buffers.push(skyBuffer);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 shadowSize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),softwareGPU?768:4096);
 tex=gl.createTexture();resources.textures.push(tex);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shadowSize,shadowSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 fb=gl.createFramebuffer();resources.framebuffers.push(fb);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 const rb=gl.createRenderbuffer();resources.renderbuffers.push(rb);gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,shadowSize,shadowSize);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 // Surface patterns stay bound to texture units 2 to 4 for the life of the page. A software
 // rasterizer skips them, since each one costs three texture reads per pixel.
 const patternData=!softwareGPU&&window.harborPatterns?.(512);
 gl.useProgram(main.p);['uPat0','uPat1','uPat2'].forEach((name,k)=>gl.uniform1i(main.u[name],2+k));gl.uniform1f(main.u.uPatOn,patternData?1:0);
 ['uDet0','uDet1','uDet2'].forEach((name,k)=>gl.uniform1i(main.u[name],5+k));gl.uniform1f(main.u.uDetOn,0);
 if(patternData){const an=gl.getExtension('EXT_texture_filter_anisotropic');
   patternData.forEach((data,k)=>{const t=gl.createTexture();resources.textures.push(t);gl.activeTexture(gl.TEXTURE2+k);gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
     for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.REPEAT);
     if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));});
   gl.activeTexture(gl.TEXTURE0);
   // Photo detail maps (Poly Haven, CC0) arrive after the first frames and take over from the drawn
   // patterns on nine materials; texture units 5 to 7 keep them for the life of the page.
   Promise.all([0,1,2].map(k=>imageTexture('models/textures/detail'+k+'.jpg'))).then(maps=>{
     maps.forEach((t,k)=>{gl.activeTexture(gl.TEXTURE5+k);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE0);
     gl.useProgram(main.p);gl.uniform1f(main.u.uDetOn,1)}).catch(e=>console.warn('Detail maps unavailable',e));}
 }
 let cloudCover=setup.cloudCover??.49;
 let air=rgb(setup.sky||'#b3cbd1').map(c=>.18+.81*c);
 // Light and weather come from the village clock when the scene provides them.
 const fallbackAtmosphere={sunColor:[1,.92,.76],ambUp:[.66,.76,.87],ambDown:[.32,.29,.25],top:[.23,.49,.74],hor:air,fog:.006,fogStart:35,night:0,wet:0,rain:0};
 let atm=fallbackAtmosphere;
 const lamps=(window.villageLamps||[]).slice(),lampUniform=new Float32Array(48);
 (window.villageSmoke||[]).slice(0,8).forEach((e,k)=>emitters.set(e,k*4));
 function readAtmosphere(){
   const a=window.villageAtmosphere?.();if(!a)return;atm=a;air=a.air;cloudCover=a.cloud;
   lampUniform.fill(0);if(a.night<.02)return;
   const sorted=lamps.map(l=>[l,Math.hypot(l[0]-eye[0],l[2]-eye[2])]).sort((p,q)=>p[1]-q[1]),near=sorted.slice(0,12);
   // A lamp about to drop out of the nearest twelve fades first, so lights never switch on and off as the camera moves.
   const edge=sorted[12]?.[1]??Infinity,soft=Math.max(4,edge*.3);
   near.forEach(([l,d],k)=>{lampUniform.set([l[0],l[1],l[2],(l[3]||1)*a.night*clamp((edge-d)/soft,0,1)],k*4)});
 }
 // The sun follows the village clock; the shadow box follows the player and snaps to whole texels.
 let sunDir=norm(window.villageSun?.()||[-.54,.83,.44]),lightVP=ident();
 const shadowReach=30;
 function aimLight(){
   sunDir=norm(window.villageSun?.()||sunDir);
   const back=sunDir,right=norm(cross(Math.abs(back[1])>.98?[1,0,0]:[0,1,0],back)),up=cross(back,right),texel=2*shadowReach/shadowSize;
   const c=[track.x,0,track.z],u=Math.round(dot(c,right)/texel)*texel,v=Math.round(dot(c,up)/texel)*texel,w=dot(c,back);
   const at=[0,1,2].map(k=>right[k]*u+up[k]*v+back[k]*w);
   lightVP=mul(ortho(shadowReach,.1,190),view(at.map((x,k)=>x+back[k]*90),at));
 }
 const keys=new Set(),pointers=new Map();
 let hoverPoint=null,hovered=null,hoverAt=-1,lastHint='';
 function roomAt(x,z){return rooms.find(r=>x>r.minX+.08&&x<r.maxX-.08&&z>r.minZ+.08&&z<r.maxZ-.08)?.id||''}
 const arrivalFocus=setup.viewTarget||setup.hero;
 const arrivalYaw=arrivalFocus?Math.atan2(arrivalFocus.x-player.x,player.z-arrivalFocus.z):-.52;
 if(arrivalFocus)player.heading=Math.PI-arrivalYaw;
 let viewMode='auto',firstBlend=0,adjustedAt=-100,speaker=-1,speakerPose=null,yaw=arrivalYaw,pitch=.17,distance=5.15,yawGoal=yaw,pitchGoal=pitch,distGoal=distance,armLength=distance,time=0,last=0,shadowAt=-99,previousRoom='?',motionX=0,motionZ=0,path=[],target=-1,repathAt=0,orbitAt=-100;
 let pose=null,afterStand=null,pendingUse=null,runToggle=false,travelSpeed=0,showSelf=true,wasPaused=false,walkedOff=false;
 let W=1,H=1,eye=[0,3,12],cameraAt=[0,1,0],right=[1,0,0],up=[0,1,0],forward=[0,0,-1],vp=ident(),lens=Math.tan(.94/2),touch=null,pinch=null;
 const enabled=new Set();
 function useMesh(prog,m){
   gl.bindBuffer(gl.ARRAY_BUFFER,m.id);const attrs=[['aPosition',3,gl.FLOAT,false,0],['aNormal',3,gl.BYTE,true,12],['aColor',3,gl.UNSIGNED_BYTE,true,16],['aMaterial',1,gl.UNSIGNED_BYTE,false,19],['aBone',1,gl.UNSIGNED_BYTE,false,20],['aSkin',4,gl.UNSIGNED_BYTE,false,20],['aSkinW',1,gl.UNSIGNED_BYTE,false,15]];
   for(const [name,n,type,normalized,offset] of attrs){const loc=prog.a[name];if(loc===undefined)continue;gl.enableVertexAttribArray(loc);enabled.add(loc);gl.vertexAttribPointer(loc,n,type,normalized,24,offset)}
 }
 function resetAttributes(){for(const a of enabled)gl.disableVertexAttribArray(a);enabled.clear()}
 function sendActor(prog,m,bones,work=0){if(!m)return;gl.uniform1i(prog.u.uActor,1);gl.uniform1i(prog.u.uWind,0);gl.uniform1f(prog.u.uWork,work);gl.uniformMatrix4fv(prog.u.uBones,false,bones);useMesh(prog,m);gl.drawArrays(gl.TRIANGLES,0,m.count)}
 let actorsNow=[],playerNow=null,doorsNow=[];
 // Near heads: full face detail for the person spoken to and anyone the camera is close to.
 const nearMeshes=new Map();
 function updateNearHeads(){
   // A GPU emulated in software cannot afford the fine head, so it keeps the light one.
   if(softwareRenderer||softwareGPU||!window.buildHarborFigure)return;
   // A near head takes about a quarter of a second to build, so it is built when a conversation opens
   // (the dialog covers the pause) or when the camera comes within arm's reach, and kept while it stays near.
   const gap=i=>Math.hypot(actors[i].x-eye[0],actors[i].z-eye[2]),wanted=i=>actorsNow[i]&&!people.has(actors[i])&&(actors[i].index===speaker||gap(i)<2.4);
   for(const [i,m] of nearMeshes)if(!actorsNow[i]||actors[i].index!==speaker&&gap(i)>7.5){gl.deleteBuffer(m.id);const k=resources.buffers.indexOf(m.id);if(k>=0)resources.buffers.splice(k,1);nearMeshes.delete(i)}
   let best=-1,bd=Infinity;
   for(let i=0;i<actors.length;i++)if(!nearMeshes.has(i)&&actors[i].type!=='item'&&wanted(i)){const d=actors[i].index===speaker?-1:gap(i);if(d<bd){bd=d;best=i}}
   if(best>=0&&nearMeshes.size<4)nearMeshes.set(best,buf(actorGeometry(actors[best].index,false,actors[best].name,caseId,'near')));
 }
 function renderMeshes(prog,room,shadowPass,planes=null){
   gl.uniform1i(prog.u.uActor,0);gl.uniform1f(prog.u.uWork,0);
   for(const m of meshes){if(m.type==='glass'||m.roof&&m.roof===room||m.objectId>=0&&actors[m.objectId]?.hidden||planes&&!boxInView(planes,m.box))continue;gl.uniform1i(prog.u.uWind,m.wind?1:0);useMesh(prog,m);gl.drawArrays(gl.TRIANGLES,0,m.count)}
   if(!shadowPass&&labelMeshes.length&&prog.u.uLabel){
     const loc=prog.a.aUV;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(prog.u.uAtlas,1);gl.activeTexture(gl.TEXTURE0);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-4);gl.uniform1i(prog.u.uWind,0);
     // A sign is lettering on one face. Seen from behind it would read mirrored, so the back is cut away.
     gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
     for(const L of labelMeshes){if(L.roof&&L.roof===room)continue;gl.uniform1i(prog.u.uLabel,L.glow?2:1);useMesh(prog,L);gl.bindBuffer(gl.ARRAY_BUFFER,L.uv);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,L.count)}
     gl.disableVertexAttribArray(loc);gl.uniform1i(prog.u.uLabel,0);gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.CULL_FACE);
   }
   if(importMeshes.length){gl.uniform1i(prog.u.uWind,0);
     if(!shadowPass&&prog.u.uLabel){const loc=prog.a.aUV;gl.uniform1i(prog.u.uAtlas,1);gl.uniform1i(prog.u.uLabel,3);gl.activeTexture(gl.TEXTURE1);
       for(const M of importMeshes){gl.bindTexture(gl.TEXTURE_2D,M.tex);useMesh(prog,M);gl.bindBuffer(gl.ARRAY_BUFFER,M.uv);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,M.count)}
       gl.activeTexture(gl.TEXTURE0);gl.disableVertexAttribArray(loc);gl.uniform1i(prog.u.uLabel,0)}
     else if(shadowPass)for(const M of importMeshes)if(!M.cut){useMesh(prog,M);gl.drawArrays(gl.TRIANGLES,0,M.count)}
   }
   if(instGroups.length){gl.uniform1i(prog.u.uInst,1);gl.uniform1i(prog.u.uWind,0);const li=prog.a.aInst,lt=prog.a.aTint;
     for(const g of instGroups){const d=Math.max(0,Math.hypot(g.cx-eye[0],g.cz-eye[2])-g.reach);if(d>g.model.far||g.roof&&g.roof===room||planes&&!boxInView(planes,g.box))continue;
       const m=shadowPass||d>g.model.near?g.model.lite:g.model.full;useMesh(prog,m);gl.bindBuffer(gl.ARRAY_BUFFER,g.id);
       if(li!==undefined){gl.enableVertexAttribArray(li);enabled.add(li);gl.vertexAttribPointer(li,4,gl.FLOAT,false,28,0);instancing.vertexAttribDivisorANGLE(li,1)}
       if(lt!==undefined){gl.enableVertexAttribArray(lt);enabled.add(lt);gl.vertexAttribPointer(lt,3,gl.FLOAT,false,28,16);instancing.vertexAttribDivisorANGLE(lt,1)}
       instancing.drawArraysInstancedANGLE(gl.TRIANGLES,0,m.count,g.n)}
     for(const l of [li,lt])if(l!==undefined){instancing.vertexAttribDivisorANGLE(l,0);gl.disableVertexAttribArray(l);enabled.delete(l)}gl.uniform1i(prog.u.uInst,0)}
   for(let i=0;i<actors.length;i++)if(actorsNow[i])drawFigure(prog,actors[i],!shadowPass&&nearMeshes.get(i)||actorMeshes[i],actorsNow[i],shadowPass,i);
   for(const animal of animalsNow)sendActor(prog,animal.geometry,animal.bones);
   for(const v of trafficNow){sendActor(prog,v.mesh,v.bones);
     if(v.rider){if(v.src.riderBody){drawPerson(prog,v.src.riderBody,v.rider,shadowPass);sendActor(prog,v.src.helmet,v.rider)}else sendActor(prog,v.src.standIn,v.rider)}}
   if(shadowPass||showSelf)drawFigure(prog,player,playerMesh,playerNow,shadowPass,-1);
   if(!shadowPass){
     gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
     for(let i=0;i<doors.length;i++)sendActor(prog,doorMeshes[i],doorsNow[i]);
     gl.uniform1i(prog.u.uActor,0);gl.uniform1i(prog.u.uWind,0);
     for(const m of meshes){if(m.type!=='glass'||m.roof&&m.roof===room||m.objectId>=0&&actors[m.objectId]?.hidden||planes&&!boxInView(planes,m.box))continue;useMesh(prog,m);gl.drawArrays(gl.TRIANGLES,0,m.count)}
     gl.depthMask(true);gl.disable(gl.BLEND);
   }
 }
 function frameGL(room){
   gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);
   if(time-shadowAt>(softwareGPU?.27:0)||previousRoom!==room){
     shadowAt=time;previousRoom=room;aimLight();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,shadowSize,shadowSize);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.useProgram(depthProgram.p);gl.uniformMatrix4fv(depthProgram.u.uVP,false,lightVP);gl.uniform1f(depthProgram.u.uTime,time);renderMeshes(depthProgram,room,true,frustumPlanes(lightVP));resetAttributes();gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   readAtmosphere();gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(atm.hor[0],atm.hor[1],atm.hor[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);
   gl.useProgram(sky.p);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(sky.a.aPosition);gl.vertexAttribPointer(sky.a.aPosition,2,gl.FLOAT,false,0,0);
   gl.uniform3fv(sky.u.uForward,forward);gl.uniform3fv(sky.u.uUp,up);gl.uniform3fv(sky.u.uRight,right);gl.uniform3fv(sky.u.uSun,sunDir);gl.uniform3fv(sky.u.uAir,air);gl.uniform1f(sky.u.uCloudCover,cloudCover);gl.uniform3fv(sky.u.uSunColor,atm.sunColor);gl.uniform3fv(sky.u.uSkyTop,atm.top);gl.uniform3fv(sky.u.uSkyHor,atm.hor);gl.uniform1f(sky.u.uNight,atm.night);gl.uniform2f(sky.u.uLens,lens*W/H,lens);gl.uniform1f(sky.u.uTime,time);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(sky.a.aPosition);
   gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.useProgram(main.p);gl.uniformMatrix4fv(main.u.uVP,false,vp);gl.uniformMatrix4fv(main.u.uLight,false,lightVP);gl.uniform3fv(main.u.uEye,eye);gl.uniform4fv(main.u.uRooms,roomUniform);gl.uniform3fv(main.u.uSun,sunDir);gl.uniform3fv(main.u.uAir,air);gl.uniform1f(main.u.uTime,time);gl.uniform1f(main.u.uShadowSize,shadowSize);
   gl.uniform3fv(main.u.uSunColor,atm.sunColor);gl.uniform3fv(main.u.uAmbUp,atm.ambUp);gl.uniform3fv(main.u.uAmbDown,atm.ambDown);gl.uniform3fv(main.u.uSkyTop,atm.top);gl.uniform3fv(main.u.uSkyHor,atm.hor);
   gl.uniform1f(main.u.uFog,atm.fog);gl.uniform1f(main.u.uFogStart,atm.fogStart);gl.uniform1f(main.u.uNight,atm.night);gl.uniform1f(main.u.uWet,atm.wet);gl.uniform4fv(main.u.uLamps,lampUniform);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(main.u.uMap,0);renderMeshes(main,room,false,frustumPlanes(vp));resetAttributes();
   if(emitters[3]){
     gl.useProgram(puff.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
     gl.uniformMatrix4fv(puff.u.uVP,false,vp);gl.uniform4fv(puff.u.uEmit,emitters);gl.uniform1f(puff.u.uTime,time);gl.uniform1f(puff.u.uScale,canvas.height/(2*lens));
     gl.uniform3fv(puff.u.uLight,atm.ambUp.map((a,k)=>Math.min(1.2,a*.9+atm.sunColor[k]*.55+.04)));
     gl.bindBuffer(gl.ARRAY_BUFFER,puffBuffer);gl.enableVertexAttribArray(puff.a.aIndex);gl.vertexAttribPointer(puff.a.aIndex,1,gl.FLOAT,false,0,0);
     gl.drawArrays(gl.POINTS,0,320);gl.disableVertexAttribArray(puff.a.aIndex);gl.depthMask(true);gl.disable(gl.BLEND);
   }
   if(atm.rain>.01&&!room){
     gl.useProgram(rain.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
     gl.uniformMatrix4fv(rain.u.uVP,false,vp);gl.uniform3fv(rain.u.uEye,eye);gl.uniform1f(rain.u.uTime,time);gl.uniform1f(rain.u.uRain,atm.rain);
     gl.bindBuffer(gl.ARRAY_BUFFER,rainBuffer);gl.enableVertexAttribArray(rain.a.aIndex);gl.vertexAttribPointer(rain.a.aIndex,1,gl.FLOAT,false,0,0);
     gl.drawArrays(gl.LINES,0,RAIN_DROPS*2);gl.disableVertexAttribArray(rain.a.aIndex);gl.depthMask(true);gl.disable(gl.BLEND);
   }
 }
 function paused(){return document.hidden||document.querySelector('dialog[open]')||window.worldPaused}
 function sameRoom(a,b){return roomAt(a.x,a.z)===roomAt(b.x,b.z)}
 function canVisit(a){
   return !a.hidden&&!pose&&player.jump.state==='ground'&&player.jump.y<1.1&&sameRoom(player,a)&&Math.hypot(player.x-a.x,player.z-a.z)<(a.type==='item'?2.08:1.80);
 }
 function speak(i,line){
   if(alternate)return alternate.speak?.(i,line);
   const actor=actors[i];
   if(!actor||actor.type==='item')return;
   actor.utterance=window.harborSpeechPhrase?.(String(line||''),time);
 }
 // Imported people walk, run, stand, sit, talk, crouch and work on the motion clips. Handwork at a prop
 // (reading, writing, typing, the microscope) keeps the drawn arms, and climbing and jumping keep the drawn
 // body; both blend in and out over a moment.
 function drawnPose(proc,root,rest,scale,heading){
   const c=Math.cos(heading),s=Math.sin(heading),inv=new Float32Array([c/scale,0,s/scale,0,0,1/scale,0,0,-s/scale,0,c/scale,0,0,0,0,1]);
   inv[12]=-(inv[0]*root[12]+inv[4]*root[13]+inv[8]*root[14]);inv[13]=-(inv[1]*root[12]+inv[5]*root[13]+inv[9]*root[14]);inv[14]=-(inv[2]*root[12]+inv[6]*root[13]+inv[10]*root[14]);
   const q=new Float32Array(60),h=new Float32Array(3);
   for(let j=0;j<15;j++){const L=mul(inv,proc.subarray(j*16,j*16+16));q.set(quatOf(mul(L,invertRigid(rest.subarray(j*16,j*16+16))),0),j*4);
     if(!j)for(let k=0;k<3;k++)h[k]=L[12+k]-rest[12+k]}
   return {q,h};
 }
 function clipBones(actor){
   const proc=skeleton(actor,time),set=motion&&people.has(actor)&&motion[actor.motionSet||'m'];
   if(!set)return proc;
   const dt=Math.min(.1,Math.max(0,time-(actor.clipT??time)));actor.clipT=time;
   const moved=actor.clipX===undefined?0:Math.hypot(actor.x-actor.clipX,actor.z-actor.clipZ);actor.clipX=actor.x;actor.clipZ=actor.z;
   const step=moved>1.5?0:moved,v=dt>0?step/dt:actor.clipV||0;
   actor.clipV=smooth(actor.clipV||0,v,8,dt);actor.clipG=smooth(actor.clipG||0,actor.clipV>.15?1:0,6,dt);
   // Clip speeds and strides are for a full-size body; a child's are scaled down with it.
   const size=actor.scale||1,pace=actor.clipV/size;
   const jump=actor.jump,seat=actor.seatedPose||0,climb=actor.climbPose||0,air=jump?.airPose||0,load=jump?.compression||0;
   const want=(1-climb)*(1-air)*(1-Math.min(1,load*3));
   actor.clipW=smooth(actor.clipW??want,want,9,dt);
   if(actor.clipW<.01)return proc;
   const g=actor.clipG*(1-seat),action=actor.action||'idle',busy=actor.working||0;
   const hands=/^(read|browse|study|write|annotate|type|microscope|eat|drink|phone)$/.test(action)?busy:0,handle=action==='inspect'?busy:0;
   if(actor.clipV>.4)actor.crouchUntil=0;
   actor.crouchW=smooth(actor.crouchW||0,time<(actor.crouchUntil||0)?1:0,5,dt);
   actor.listenW=smooth(actor.listenW||0,actor===player&&speaker>=0?1:0,4,dt);
   const crouch=actor.crouchW*(1-seat),stand=(1-seat)*(1-crouch)*(1-g),talk=actor===player?0:Math.min(1,actor.talking||0);
   // Talking takes over from work, and work from listening; what is left stands idle.
   const work=handle*(1-talk),listen=actor.listenW*(1-talk)*(1-work),free=Math.max(0,1-talk-work-listen);
   // Speed picks the clips: three walks, then three runs; a cycle covers that blend's own stride.
   const fam=(names,speed)=>{const c=names.map(n=>set[n]);if(speed<=c[0].speed)return [[c[0],1]];
     for(let k=1;k<c.length;k++)if(speed<=c[k].speed){const f=(speed-c[k-1].speed)/(c[k].speed-c[k-1].speed);return [[c[k-1],1-f],[c[k],f]]}
     return [[c[c.length-1],1]]};
   const run=actor.runWeight||0,mix=[...fam(['walk_slow','walk','walk_fast'],pace).map(([c,w])=>[c,w*(1-run)]),...fam(['jog','run','sprint'],pace).map(([c,w])=>[c,w*run])];
   const stride=mix.reduce((s,[c,w])=>s+c.cycle*w,0)||1.2;
   actor.cycle=((actor.cycle||0)+step/(stride*size))%1;
   // Now and then someone standing about glances around; each glance plays once.
   const look=set.look,ld=look.n/look.fps;
   if(time>(actor.lookNext??(actor.index%17)*1.9)){actor.lookStart=time;actor.lookNext=time+ld+8+(actor.index*7.31+time*3.7)%15}
   const lt=time-(actor.lookStart??-99),glance=lt<ld?Math.sin(Math.PI*lt/ld)**2:0;
   const acc=poseAccumulator(),at=c=>(time*c.fps+actor.index*41.3)%c.n;
   addClip(acc,set.idle,at(set.idle),stand*free*(1-glance));addClip(acc,look,lt*look.fps,stand*free*glance);
   addClip(acc,set.talk,at(set.talk),stand*talk);addClip(acc,set.listen,at(set.listen),stand*listen);
   addClip(acc,set.work,at(set.work),stand*work);addClip(acc,set.crouch,at(set.crouch),crouch);
   // Seated hips sit at the game's seat height: the clip's own drop is swapped for the seat's.
   if(seat>.001){addClip(acc,set.sit,at(set.sit),seat);acc.h[1]+=seat*((.862-(actor.seatDrop??.32))/size-.862-set.sit.drop)}
   for(const [c,w] of mix)addClip(acc,c,actor.cycle*c.n,w*g);
   const scale=actor.scale||1,heading=actor.heading||0,root=trs(actor.x,jump?jump.y:ground(actor.x,actor.z),actor.z,0,heading,0,scale);
   const key=actor.rig||'default';let rest=restPoses.get(key);
   if(!rest){rest=skeleton({rig:actor.rig,x:0,z:0,heading:0,scale:1,index:0,phase:0,gait:0},0);restPoses.set(key,rest)}
   const cw=actor.clipW,hw=hands*(1-actor.clipG)*(1-talk);
   if(cw<.99||hw>.01){
     const d=drawnPose(proc,root,rest,scale,heading);
     // Handwork: the drawn spine, head and arms over the clip's hips and legs.
     if(hw>.01){const q=new Float32Array(60);q.set(d.q.subarray(4,36),4);for(let j=4;j<36;j++)acc.q[j]*=1-hw;
       for(let j=1;j<9;j++){const o=j*4,sg=acc.q[o]*q[o]+acc.q[o+1]*q[o+1]+acc.q[o+2]*q[o+2]+acc.q[o+3]*q[o+3]<0?-hw:hw;for(let k=0;k<4;k++)acc.q[o+k]+=q[o+k]*sg}}
     if(cw<.99){for(let j=0;j<60;j++)acc.q[j]*=cw;for(let k=0;k<3;k++)acc.h[k]*=cw;acc.w=1;addPose(acc,d.q,0,d.h,0,1-cw)}
   }
   const out=chainPose(root,rest,acc);
   // Petting: the right arm swings from the shoulder toward the animal's neck and strokes along its back.
   const pet=actor.petAnimal!=null?wildlife?.debug?.()[actor.petAnimal]:null;
   const reach=pet?actor.crouchW*Math.min(1,Math.max(0,(time-(actor.petStart||0)-.45)/.5)):0;
   if(reach<.02)return out;
   const S=[out[60],out[61],out[62]],H=[out[92],out[93],out[94]],k=pet.scale||1,stroke=.07*Math.sin(time*3.6);
   const T=[pet.x+Math.sin(pet.heading)*(.08*k+stroke),(pet.species==='dog'?.36:.17)*k+(pet.y||0),pet.z+Math.cos(pet.heading)*(.08*k+stroke)];
   // The clip's rotations live in the body's own frame, so the swing axis is turned back by the heading.
   const v1=sub(H,S),v2=sub(T,S),aw=cross(v1,v2),ch=Math.cos(heading),sh=Math.sin(heading),axis=[ch*aw[0]-sh*aw[2],aw[1],sh*aw[0]+ch*aw[2]],n=Math.hypot(...axis);
   if(n<1e-6)return out;
   const ang=Math.acos(clamp(dot(v1,v2)/(Math.hypot(...v1)*Math.hypot(...v2)),-1,1))*reach,sn=Math.sin(ang/2)/n,r=[axis[0]*sn,axis[1]*sn,axis[2]*sn,Math.cos(ang/2)];
   for(let j=3;j<6;j++){const o=j*4,[x,y,z,w]=acc.q.slice(o,o+4);
     acc.q[o]=r[3]*x+r[0]*w+r[1]*z-r[2]*y;acc.q[o+1]=r[3]*y-r[0]*z+r[1]*w+r[2]*x;acc.q[o+2]=r[3]*z+r[0]*y-r[1]*x+r[2]*w;acc.q[o+3]=r[3]*w-r[0]*x-r[1]*y-r[2]*z}
   return chainPose(root,rest,acc);
 }
 function figureBones(actor){
   const base=clipBones(actor);
   if(!window.harborFacePalette)return base;
   return window.harborFacePalette(base,actor,time,speaker===actor.index&&actor!==player,actor===player?'調查員':actor.name);
 }
 function inspect(i){
   const a=actors[i];if(!a||!canVisit(a))return false;
   player.heading=Math.atan2(a.x-player.x,a.z-player.z);

   motionX=motionZ=0;path=[];target=-1;speaker=i;
   if(a.type!=='item'){
     speakerPose={yaw:yawGoal,pitch:pitchGoal,distance:distGoal};
     // Look from behind the investigator toward the side the villager's face will be on. A seated
     // villager turns only part way, so the view swings round to meet their face.
     let face=Math.atan2(player.x-a.x,player.z-a.z);
     if((a.seatedPose||0)>.5&&Number.isFinite(a.seatHeading)){const d=Math.atan2(Math.sin(face-a.seatHeading),Math.cos(face-a.seatHeading));face=a.seatHeading+clamp(d,-.55,.55)}
     const shot=conversationShot(a,face);yawGoal=shot.yaw;pitchGoal=shot.pitch;distGoal=shot.distance;
   }
   visit(i);return true;
 }
 function walkTo(goal){
   if(pose){if(pose.seat){afterStand=()=>walkTo(goal);return stand()}return false}
   pendingUse=null;target=-1;path=nav.solve(player,goal);return Boolean(path.length)
 }
 function go(i){
   if(alternate){alternate.go(i);return}
   if(pose){if(pose.seat){afterStand=()=>go(i);stand()}return}
   pendingUse=null;const a=actors[i];if(!a)return;
   if(inspect(i))return;
   target=i;chase(a);
 }
 let chaseX=0,chaseZ=0;
 function chase(a){path=nav.solve(player,a,a.type==='item'?1.04:.78);repathAt=time;chaseX=a.x;chaseZ=a.z}
 // Picks where the camera stands for a conversation: in front of the villager's face, with the
 // investigator off to one side rather than in the way, and with nothing solid in between.
 function conversationShot(a,face){
   const mx=player.x+(a.x-player.x)*.62,mz=player.z+(a.z-player.z)*.62,room=roomAt(a.x,a.z),fx=Math.sin(face),fz=Math.cos(face);
   let best=null;
   for(let k=0;k<24;k++){
     const yw=k*Math.PI/12,ex=-Math.sin(yw),ez=Math.cos(yw);
     let reach=0;for(let t=.3;t<=2.7;t+=.15){const x=mx+ex*t,z=mz+ez*t;if(nav.view(x,z,.14,1.3)||roomAt(x,z)!==room)break;reach=t}
     const R=Math.min(2.6,reach),cx=mx+ex*R,cz=mz+ez*R;
     const ax=a.x-cx,az=a.z-cz,al=Math.hypot(ax,az)||1,front=-(fx*ax+fz*az)/al;
     // How far the investigator stands from the line between the camera and the villager.
     const px=player.x-cx,pz=player.z-cz,along=(px*ax+pz*az)/al,off=Math.abs(px*az-pz*ax)/al;
     const blocking=along>0&&along<al&&off<.5;
     const score=front*2+Math.min(reach,2.6)*.8-(blocking?3:0)-(reach<1.2?2:0)+.15*Math.cos(yw-yaw);
     if(!best||score>best.score)best={score,yaw:yw,reach};
   }
   const cramped=best.reach<1.6;
   return {yaw:best.yaw,pitch:cramped?.42:.08,distance:cramped?Math.max(1.4,best.reach+.3):2.6};
 }
 // Draws the whole village from straight above, once, in steady midday light, for the map.
 function mapImage(px){
   if(!gl||softwareRenderer||!main)return null;
   px=Math.min(px,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
   const w=px,h=Math.round(px*(bounds.z1-bounds.z0)/(bounds.x1-bounds.x0)),hx=(bounds.x1-bounds.x0)/2,hz=(bounds.z1-bounds.z0)/2,xc=bounds.x0+hx,zc=bounds.z0+hz;
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
   const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
   const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
   let out=null;
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
     gl.viewport(0,0,w,h);gl.clearColor(.36,.55,.6,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(main.p);
     gl.uniformMatrix4fv(main.u.uVP,false,new Float32Array([1/hx,0,0,0, 0,0,-1/40,0, 0,-1/hz,0,0, -xc/hx,zc/hz,.5,1]));
     gl.uniformMatrix4fv(main.u.uLight,false,new Float32Array([0,0,0,0, 0,0,0,0, 0,0,0,0, -9,-9,0,1]));
     const sun=[.32,.9,.28],l=Math.hypot(...sun);
     gl.uniform3fv(main.u.uEye,[xc,400,zc]);gl.uniform4fv(main.u.uRooms,new Float32Array(roomUniform.length));gl.uniform3fv(main.u.uSun,sun.map(v=>v/l));gl.uniform3fv(main.u.uAir,[.7,.78,.8]);
     gl.uniform3fv(main.u.uSunColor,[1.05,1,.92]);gl.uniform3fv(main.u.uAmbUp,[.52,.58,.64]);gl.uniform3fv(main.u.uAmbDown,[.34,.32,.28]);gl.uniform3fv(main.u.uSkyTop,[.45,.62,.8]);gl.uniform3fv(main.u.uSkyHor,[.75,.82,.85]);
     gl.uniform1f(main.u.uFog,0);gl.uniform1f(main.u.uFogStart,1e4);gl.uniform1f(main.u.uNight,0);gl.uniform1f(main.u.uWet,0);gl.uniform4fv(main.u.uLamps,new Float32Array(48));gl.uniform1f(main.u.uTime,0);
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(main.u.uMap,0);
     gl.uniform1i(main.u.uActor,0);gl.uniform1f(main.u.uWork,0);
     for(const m of meshes){if(m.type==='glass'||m.objectId>=0)continue;gl.uniform1i(main.u.uWind,0);useMesh(main,m);gl.drawArrays(gl.TRIANGLES,0,m.count)}
     // Copies of models (houses, trees, vehicles) belong on the map too, in their light version.
     if(instancing&&instGroups.length){const li=main.a.aInst,lt=main.a.aTint;gl.uniform1i(main.u.uInst,1);
       for(const g of instGroups){if(g.roof)continue;useMesh(main,g.model.lite);gl.bindBuffer(gl.ARRAY_BUFFER,g.id);
         if(li!==undefined){gl.enableVertexAttribArray(li);enabled.add(li);gl.vertexAttribPointer(li,4,gl.FLOAT,false,28,0);instancing.vertexAttribDivisorANGLE(li,1)}
         if(lt!==undefined){gl.enableVertexAttribArray(lt);enabled.add(lt);gl.vertexAttribPointer(lt,3,gl.FLOAT,false,28,16);instancing.vertexAttribDivisorANGLE(lt,1)}
         instancing.drawArraysInstancedANGLE(gl.TRIANGLES,0,g.model.lite.count,g.n)}
       for(const l of [li,lt])if(l!==undefined){instancing.vertexAttribDivisorANGLE(l,0);gl.disableVertexAttribArray(l);enabled.delete(l)}gl.uniform1i(main.u.uInst,0)}
     resetAttributes();
     const pixels=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     out=document.createElement('canvas');out.width=w;out.height=h;const c=out.getContext('2d'),img=c.createImageData(w,h);
     for(let y=0;y<h;y++)img.data.set(pixels.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);
     c.putImageData(img,0,0);
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteRenderbuffer(rb);gl.deleteTexture(t);gl.viewport(0,0,canvas.width,canvas.height);
   return out;
 }
 // Sign lettering: real text drawn once into one texture, then mapped onto thin quads over the boards.
 function makeLabels(list){
   if(!gl||softwareRenderer||!list.length)return [];
   const S=2048,cv=document.createElement('canvas');cv.width=S;let SH=S;
   const sans='"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei","Heiti TC",sans-serif',serif='"Songti TC","Noto Serif TC","Noto Serif CJK TC","PMingLiU","MingLiU",serif',latin='"Helvetica Neue",Arial,'+sans;
   let sx=0,sy=0,row=0;const groups=new Map();
   // Tallest first, packed in shelves, so every sign fits at about 128 texels per meter.
   // Signs beyond the old village shrink first (down to 40%); the old village's keep full sharpness unless even that fails.
   // The texture grows to twice the height (2048 x 4096) before any lettering shrinks.
   const outer=L=>L.x<-146||L.x>146||L.z<-76,tall=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096;
   let sized=[],scale=1;
   const pack=(own,far)=>{sized=list.map(L=>{const ppm=Math.min(128,1900/Math.max(L.w,L.h))*(outer(L)?far:own);return {L,pw:Math.ceil(L.w*ppm),ph:Math.ceil(L.h*ppm)}}).sort((a,b)=>b.ph-a.ph);
     let x=0,y=0,r=0;for(const q of sized){if(x+q.pw>S){x=0;y+=r+6;r=0}if(y+q.ph>SH)return false;x+=q.pw+6;r=Math.max(r,q.ph)}return true};
   if(!pack(1,1)&&tall)SH=2*S;
   for(let attempt=0;attempt<20&&!pack(scale>=.4?1:scale/.4,Math.max(scale,.4)*(scale>=.4?1:scale/.4));attempt++)scale*=.9;
   cv.height=SH;const c=cv.getContext('2d');
   makeLabels.skipped=0;makeLabels.scale=scale;
   for(const {L,pw,ph} of sized){
     if(sx+pw>S){sx=0;sy+=row+6;row=0}
     if(sy+ph>SH){makeLabels.skipped++;continue}
     paintLabel(c,L,sx,sy,pw,ph,L.serif?serif:sans,latin);
     const u0=(sx+.5)/S,u1=(sx+pw-.5)/S,v0=(sy+.5)/SH,v1=(sy+ph-.5)/SH;
     const rx=Math.cos(L.ry),rz=-Math.sin(L.ry),nx=Math.sin(L.ry),nz=Math.cos(L.ry),hw=L.w/2,hh=L.h/2,P=(a,b)=>[L.x+rx*a,L.y+b,L.z+rz*a];
     const corners=[[P(-hw,-hh),u0,v1],[P(hw,-hh),u1,v1],[P(hw,hh),u1,v0],[P(-hw,hh),u0,v0]];
     const key=(L.roof||'')+'|'+(L.glow?1:0);if(!groups.has(key))groups.set(key,{v:[],t:[],roof:L.roof||'',glow:Boolean(L.glow)});const g=groups.get(key);
     for(const k of [0,1,2,0,2,3]){const [p,u,v]=corners[k];g.v.push(p[0],p[1],p[2],nx,0,nz,1,1,1,8,0);g.t.push(u,v)}
     sx+=pw+6;row=Math.max(row,ph);
   }
   atlasTex=gl.createTexture();resources.textures.push(atlasTex);gl.bindTexture(gl.TEXTURE_2D,atlasTex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   return [...groups.values()].map(g=>{const m=buf(g.v),uv=gl.createBuffer();resources.buffers.push(uv);gl.bindBuffer(gl.ARRAY_BUFFER,uv);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.t),gl.STATIC_DRAW);return {...m,uv,roof:g.roof,glow:g.glow}});
 }
 // Chinese name large; English and Japanese on a smaller second line. Vertical signs stack the characters.
 function paintLabel(c,L,x,y,w,h,family,latin){
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=L.bg;c.fillRect(x,y,w,h);
   if(L.border){const b=Math.max(3,Math.min(w,h)*.06);c.strokeStyle=L.border;c.lineWidth=b;c.strokeRect(x+b,y+b,w-2*b,h-2*b)}
   c.fillStyle=L.fg;c.textAlign='center';c.textBaseline='middle';
   const [zh='',...rest]=L.lines,chars=[...zh],sub=rest.filter(Boolean).join('   ');
   if(L.vertical){
     const cell=Math.min(w*.78,h*.9/chars.length);c.font='700 '+Math.round(cell*.9)+'px '+family;
     chars.forEach((ch,k)=>c.fillText(ch,x+w/2,y+h/2+(k-(chars.length-1)/2)*cell));
   }else{
     let size=h*(sub?.54:.7);c.font='700 '+Math.round(size)+'px '+family;
     const natural=chars.length*size;if(natural>w*.9){size*=w*.9/natural;c.font='700 '+Math.round(size)+'px '+family}
     // Short names are spaced out across the board, as painted shop signs are.
     const step=Math.min(size*1.55,w*.86/chars.length),cy=y+h*(sub?.4:.52);
     chars.forEach((ch,k)=>c.fillText(ch,x+w/2+(k-(chars.length-1)/2)*step,cy));
     if(sub){let s2=h*.19;c.font='600 '+Math.round(s2)+'px '+latin;const m=c.measureText(sub).width;if(m>w*.9){s2*=w*.9/m;c.font='600 '+Math.round(s2)+'px '+latin}c.fillText(sub,x+w/2,y+h*.82)}
   }
   c.restore();
 }
 function chooseConversationSide(actor,facing){
   let best=-Infinity,bestSign=1;
   for(const sign of [-1,1]){
     const orientation=facing+sign*.72,dx=-Math.sin(orientation),dz=Math.cos(orientation);
     let reach=0;for(let t=.24;t<=1.86;t+=.12){if(nav.blocked(actor.x+dx*t,actor.z+dz*t,.14,1.53)||roomAt(actor.x+dx*t,actor.z+dz*t)!==roomAt(actor.x,actor.z))break;reach=t}
     const score=reach+.08*Math.cos(yaw-orientation);if(score>best){best=score;bestSign=sign;chooseConversationSide.reach=reach}
   }return bestSign
 }
 // The nearest person also standing idle, when each is the other's nearest: a pair that can talk.
 // Someone in conversation with the player, hidden, seated or walking is never a partner.
 function idleMate(a){
  const ok=b=>b.type!=='item'&&!b.hidden&&b.arrived&&b.action==='idle'&&!b.seatedPose&&b.index!==speaker;
  if(!ok(a))return null;
  const near=o=>{let best=null,bd=2.9;
    for(const b of actors)if(b!==o&&ok(b)){const d=Math.hypot(b.x-o.x,b.z-o.z);if(d<bd){bd=d;best=b}}
    return best};
  const m=near(a);return m&&near(m)===a?m:null;
 }
 // Villagers follow a plan from the village clock: walk there, then sit, work, chat or step indoors.
 function advanceNPC(a,dt){
   if(a.type==='item')return;
   const chat=a.chatting?(Math.sin(time*.9+a.index*2.3)>.15?1:0):0;
   a.talking=smooth(a.talking||0,speaker===a.index?1:chat,5,dt);
   if(speaker===a.index){
     a.gait=smooth(a.gait,0,8,dt);a.working=smooth(a.working||0,0,5,dt);
     const face=Math.atan2(player.x-a.x,player.z-a.z);
     if(a.seatedPose>.5){const d=Math.atan2(Math.sin(face-a.seatHeading),Math.cos(face-a.seatHeading));a.heading=turn(a.heading,a.seatHeading+clamp(d,-.55,.55),6,dt)}
     else a.heading=turn(a.heading,face,6,dt);
     return;
   }
   const plan=a.plan?.();if(!plan)return;
   if(plan.key!==a.planKey){
     a.planKey=plan.key;a.arrived=false;a.goal=plan;
     if(a.hidden){a.hidden=false;if(plan.from){a.x=plan.from.x;a.z=plan.from.z}}
     a.steps=null;
   }
   if(a.hidden)return;
   if((a.seatedPose||0)>.02&&!a.arrived){a.seatedPose=smooth(a.seatedPose,0,7,dt);if(a.seatedPose>.06)return;a.seatedPose=0}
   if(!a.arrived&&a.steps===null){
     const goal=plan.seat||plan.hidden?plan:(a.standKey===plan.key?a.stand:nav.stand(plan.x,plan.z));a.stand=goal;a.standKey=plan.key;
     a.steps=Math.hypot(goal.x-a.x,goal.z-a.z)<.3?[]:nav.solve(a,goal,.22);
     if(!a.steps.length&&Math.hypot(goal.x-a.x,goal.z-a.z)>2.5){a.x=goal.x;a.z=goal.z}
   }
   if(a.steps?.length){
     const step=a.steps[0],dx=step.x-a.x,dz=step.z-a.z,dist=Math.hypot(dx,dz);
     if(dist<.09){a.steps.shift();return}
     const speed=(a.pace||1.1)*(a.tempo||1)*(plan.hurry||1);
     a.speed=smooth(a.speed||0,a.steps.length===1?Math.min(speed,.28+dist*1.5):speed,5,dt);
     const traveled=Math.min(dist,a.speed*dt),nx=dx/dist,nz=dz/dist;
     let side=0;
     // People leave clearance when someone stands in their path, without breaking their task.
     const ax=player.x-a.x,az=player.z-a.z,along=ax*nx+az*nz,lateral=ax*nz-az*nx;
     if(along>-.08&&along<1.02&&Math.abs(lateral)<.47)side=(lateral>0?-1:1)*.52*(1-Math.abs(lateral)/.47);
     let mx=(nx+nz*side)*traveled,mz=(nz-nx*side)*traveled;
     // A vehicle in the way: step across the lane, away from it, instead of walking into it.
     const car=vehicleAt(a.x+mx*3,a.z+mz*3,.35);if(car){mx=0;mz=(a.z>car.z?1:-1)*traveled*.8}
     const ox=a.x,oz=a.z;nav.move(a,mx,mz);
     const actual=Math.hypot(a.x-ox,a.z-oz);
     if(actual<traveled*.2&&!car){a.stuck=(a.stuck||0)+dt;if(a.stuck>2.5){a.stuck=0;a.steps=null;a.replans=(a.replans||0)+1;if(a.replans>3&&!nav.foot(step.x,step.z)){a.x=step.x;a.z=step.z;a.replans=0}}}else{a.stuck=0;a.replans=0}
     a.heading=turn(a.heading,Math.atan2(dx,dz),6,dt);a.gait=smooth(a.gait,Math.min(.80,actual/dt*.73),7,dt);a.phase+=actual*5.8;a.working=smooth(a.working||0,0,7,dt);
     a.action='idle';a.chatting=false;return;
   }
   a.arrived=true;a.gait=smooth(a.gait,0,7,dt);a.speed=0;
   if(plan.hidden){a.hidden=true;a.seatedPose=0;return}
   a.action=plan.action||'idle';a.chatting=a.action==='chat';
   // Nobody stands and does nothing: two people idling within a few paces fall into conversation,
   // and turn to face each other while it lasts. Pairs are mutual, so a third person is left out
   // rather than talking at someone's back. The pairing is rechecked a few times a second.
   if(a.action==='idle'&&!plan.seat&&time>(a.mateAt||0)){a.mateAt=time+.6;a.mate=idleMate(a)}
   if(a.action!=='idle'||plan.seat)a.mate=null;
   if(a.mate){a.chatting=true}
   const work=['read','browse','study','write','inspect','type','microscope','annotate','eat','drink','phone'].includes(a.action);
   a.working=smooth(a.working||0,work?1:0,3.4,dt);
   // Someone standing beside their spot (the spot lies inside the counter or stall) faces it.
   const aside=a.stand&&!plan.seat&&Math.hypot(plan.x-a.x,plan.z-a.z)>.25;
   const look=a.mate?Math.atan2(a.mate.x-a.x,a.mate.z-a.z)
     :plan.focus?Math.atan2(plan.focus[0]-a.x,plan.focus[1]-a.z):aside?Math.atan2(plan.x-a.x,plan.z-a.z):plan.heading||0;
   if(plan.seat){
     a.seatHeading=plan.heading||0;a.seatDrop=plan.drop??seatDropAt(plan.x,plan.z);
     a.x=smooth(a.x,plan.x,6,dt);a.z=smooth(a.z,plan.z,6,dt);
     a.heading=turn(a.heading,a.seatHeading,6,dt);a.seatedPose=smooth(a.seatedPose||0,1,4,dt);return;
   }
   a.heading=turn(a.heading,look+(!work?Math.sin(time*.45+a.index)*.09:0),3.3,dt);
 }
 const gravity=9.81,takeoffSpeed=3.55;
 function jump(hop=0){
   if(alternate)return Boolean(alternate.jump?.());
   if(paused()||pose||player.jump.state!=='ground')return false;
   Object.assign(player.jump,{state:'load',age:0,vy:0,compression:0,progress:0,hop,top:0});
   return true;
 }
 // A click on something low and close is read as "get over that": the investigator turns to it and
 // hops, carrying enough forward speed to land on the far side. Anything taller is left alone.
 function hopOver(p){
   if(player.jump.state!=='ground'||pose||paused())return false;
   const ray=rayAt(p);
   for(let d=.4;d<5;d+=.1){
     const x=eye[0]+ray[0]*d,y=eye[1]+ray[1]*d,z=eye[2]+ray[2]*d;
     if(y<nav.support(x,z,y+.4))break;
     if(!nav.blocked(x,z,.1,.3))continue;
     const top=nav.support(x,z,1.9),reach=Math.hypot(x-player.x,z-player.z);
     if(top<.25||top>1.1||reach>2.8||nav.blocked(x,z,.1,top+.55))return false;
     player.heading=Math.atan2(x-player.x,z-player.z);
     path=[];target=-1;pendingUse=null;
     return jump(3.1);
   }
   return false;
 }
 function advanceJump(dt){
   const j=player.jump;
   j.age+=dt;
   const floor=nav.support(player.x,player.z,j.y+.018);
   if(j.state==='ground'&&j.y-floor>.035){
     j.state='air';j.age=0;j.vy=0;
   }
   if(j.state==='load'){
     j.compression=Math.sin(Math.PI*Math.min(1,j.age/.145));
     if(j.age>=.145){j.state='air';j.vy=takeoffSpeed;j.age=0;j.compression=0;window.questAudio?.play('jump',{intensity:.78})}
   }else if(j.state==='air'){
     const y=j.y+j.vy*dt-.5*gravity*dt*dt;
     j.vy-=gravity*dt;j.progress=clamp((takeoffSpeed-j.vy)/(2*takeoffSpeed),0,1);
     j.top=Math.max(j.top||j.y,j.y);
     if(y<=floor&&j.vy<0){
       const drop=j.top-floor;
       j.y=floor;j.impact=clamp(-j.vy/takeoffSpeed,.35,1.12);j.vy=0;j.age=0;j.state='land';j.progress=1;j.hop=0;
       window.questAudio?.play('land',{intensity:j.impact});
       // A drop of more than about a storey is taken badly: the landing is heavy, the knees fold and
       // the next few seconds are walked off slowly. It costs no time, only footing.
       if(drop>1.7){player.hurtUntil=time+(drop>3.2?3.4:2.2);player.crouchUntil=time+.7;
         window.questAudio?.play('land',{intensity:1.12});window.harborFall?.(drop);}
     }else j.y=y;
   }else if(j.state==='land'){
     j.compression=j.impact*Math.sin(Math.PI*Math.min(1,j.age/.22));
     if(j.age>=.22){j.state='ground';j.age=0;j.compression=0;j.progress=0}
   }else j.y=floor;
   j.airPose=smooth(j.airPose,j.state==='air'?1:0,j.state==='air'?13:17,dt);
 }
 // Latch the camera orientation when a directional command starts. Automatic
 // alignment must not feed back into a held sideways key or stationary joystick.
 let inputBasis=null,inputAngle=0,inputDevice='';
 const cameraTrail=[];
 let followHeading=null,lastTravel=-10,sampleX=player.x,sampleZ=player.z;
 function resetFollow(){
   cameraTrail.length=0;followHeading=null;lastTravel=-10;sampleX=player.x;sampleZ=player.z;
 }
 function manualCamera(yawDelta=0){
   if(inputBasis!==null)inputBasis+=yawDelta;
   orbitAt=time;resetFollow();
 }
 // The view turns only when the player turns it (drag, Q/R, two fingers). Walking never swings it,
 // so held keys keep their direction and clicked walks do not spin the scene.
 function followTravel(){sampleX=player.x;sampleZ=player.z}
 const ease01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function run(on){
   if(alternate)return alternate.run?.(on)||false;
   if(paused())return runToggle;
   runToggle=typeof on==='boolean'?on:!runToggle;
   window.harborRunState?.(runToggle||keys.has('shift'));return runToggle;
 }
 function stand(){
   if(!pose?.seat)return false;
   if(pose.stage!=='rising'){
     pose.stage='rising';pose.age=0;pose.startBlend=player.seatedPose||0;
     pose.startX=player.x;pose.startZ=player.z;window.questAudio?.play('stand',{intensity:.62});
   }
   return true
 }
 function seatFront(seat){
   const baseY=Math.max(0,seat.y-.49);
   for(const offset of [0,.40,-.40,.82,-.82,1.4,-1.4,Math.PI]){
     for(const radius of [.82,1.02,1.22]){
       const x=seat.x+Math.sin(seat.heading+offset)*radius,z=seat.z+Math.cos(seat.heading+offset)*radius;
       if(!nav.foot(x,z)&&roomAt(x,z)===roomAt(seat.x,seat.z))return {x,z,y:baseY}
     }
   }
   return null
 }
 function extraPoint(hit){
   if(hit.type==='seat')return seatFront(seats[hit.index]);
   if(hit.type==='climb'||hit.type==='descend')return climbs[hit.index][hit.type==='climb'?'low':'high'];
   if(hit.type==='secret')return secrets.get(hit.index);
   if(hit.type==='animal')return wildlife?.point?.(hit.index);
   return null
 }
 // How far the hips drop to sit at (x, z): from the seat registered there, else a chair's height.
 function seatDropAt(x,z){
   let best=null,bd=.7;for(const s of seats){const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;best=s}}
   return best?clamp(.862-(best.y-ground(x,z)+.062),.15,.5):.32;
 }
 function extraRadius(hit){
   if(hit.type==='animal')return 1.33;
   if(hit.type==='secret')return 1.50;
   return hit.type==='seat'?.31:.55
 }
 function atExtra(hit,goal){
   if(!goal||player.jump.state!=='ground'||roomAt(goal.x,goal.z)!==roomAt(player.x,player.z))return false;
   const subjectY=goal.y||0,allowed=hit.type==='animal'?1.65:.87;
   return Math.abs(player.jump.y-subjectY)<=allowed&&Math.hypot(player.x-goal.x,player.z-goal.z)<=extraRadius(hit)
 }
 function engageExtra(hit,goal){
   path=[];target=-1;pendingUse=null;motionX=motionZ=0;travelSpeed=0;
   if(hit.type==='seat'){
     const seat=seats[hit.index],gx=goal.x-seat.x,gz=goal.z-seat.z,gl=Math.hypot(gx,gz)||1;
     // Sitting starts from just in front of the seat, toward the clear spot, where a table leaves room.
     let near=goal;for(const r of [.38,.5,.62])if(r<gl&&!nav.foot(seat.x+gx/gl*r,seat.z+gz/gl*r,.2)){near={x:seat.x+gx/gl*r,z:seat.z+gz/gl*r};break}
     pose={stage:'approach',seat,age:0,front:goal,near,startX:player.x,startZ:player.z};
     player.seatDrop=clamp(.862-(seat.y-player.jump.y+.062),.15,.50);
     window.questAudio?.play('sit',{intensity:.65});return true
   }
   if(hit.type==='climb'||hit.type==='descend'){
     const climb=climbs[hit.index],down=hit.type==='descend';
     pose={stage:'climb',climb,down,age:0,rung:-1,startX:player.x,startZ:player.z,
       duration:.60+Math.abs(climb.high.y-climb.low.y)/.91};
     window.questAudio?.play('climb',{intensity:.59});return true
   }
   if(hit.type==='animal'){
     const done=wildlife?.inspect?.(hit.index,player,time);
     // Petting: the player turns to the animal and crouches until they move off.
     if(done==='pet'){const an=wildlife.debug?.()[hit.index];if(an)player.heading=Math.atan2(an.x-player.x,an.z-player.z);player.crouchUntil=time+3.4;player.petAnimal=hit.index;player.petStart=time}
     return Boolean(done)
   }
   const secret=secrets.get(hit.index);if(secret){secret.activate?.();return true}
   return false
 }
 function requestExtra(hit){
   if(!hit||paused()||pose||player.jump.state!=='ground')return false;
   const goal=extraPoint(hit);if(!goal)return false;
   if(atExtra(hit,goal))return engageExtra(hit,goal);
   if(Math.abs(player.jump.y-(goal.y||0))>1.65)return false;
   const way=nav.solve(player,goal,Math.min(.82,extraRadius(hit)*.7));
   if(!way.length)return false;path=way;target=-1;pendingUse={hit,goal,recheck:time};return true
 }
 function availableSeat(){
   let best=2.05,result=null;
   seats.forEach((s,index)=>{const d=Math.hypot(player.x-s.x,player.z-s.z);
     if(d<best&&Math.abs(s.y-player.jump.y-.49)<.75&&sameRoom(player,s)){best=d;result={type:'seat',index,distance:d}}});
   return result
 }
 function availableClimb(){
   let best=1.92,result=null;
   climbs.forEach((c,index)=>{for(const [key,type] of [['low','climb'],['high','descend']]){
     const p=c[key],d=Math.hypot(player.x-p.x,player.z-p.z);
     if(d<best&&Math.abs(player.jump.y-p.y)<.63&&sameRoom(player,p)){best=d;result={type,index,distance:d}}}
   });return result
 }
 function sit(){
   if(alternate)return Boolean(alternate.sit?.());if(paused())return false;
   return pose?.seat?stand():requestExtra(availableSeat());
 }
 function climb(){
   if(alternate)return Boolean(alternate.climb?.());return requestExtra(availableClimb())
 }
 function advancePose(dt){
   if(!pose)return false;
   const p=pose;p.age+=dt;player.gait=smooth(player.gait,0,12,dt);player.runWeight=smooth(player.runWeight||0,0,10,dt);travelSpeed=0;
   if(p.seat){
     // Sitting down: step to just in front of the seat, turn round, then lower the hips back onto it.
     // Standing up reverses that and takes a step away to the clear spot in front.
     const sh=p.seat.heading||0,near=p.near;
     const walk=(to,speed)=>{const dx=to.x-player.x,dz=to.z-player.z,d=Math.hypot(dx,dz);if(d<=.04||p.age>3)return false;
       const s=Math.min(d,speed*dt);player.x+=dx/d*s;player.z+=dz/d*s;player.phase+=s*5.3;player.gait=Math.min(.6,d*3);
       player.heading=turn(player.heading,Math.atan2(dx,dz),10,dt);return true};
     if(p.stage==='approach'||p.stage==='turn'){
       if(p.stage==='approach'&&walk(near,1.1))return true;
       if(p.stage==='approach'){p.stage='turn';p.age=0}
       player.heading=turn(player.heading,sh,9,dt);
       if(Math.abs(Math.atan2(Math.sin(player.heading-sh),Math.cos(player.heading-sh)))>.12&&p.age<.6)return true;
       p.stage='lowering';p.age=0;p.startX=player.x;p.startZ=player.z;
     }
     if(p.stage==='leave'){
       if(walk(p.front,1.2))return true;
       pose=null;player.seatedPose=0;const next=afterStand;afterStand=null;next?.();return true;
     }
     if(p.stage!=='rising'&&p.stage!=='lowering'&&(keys.has('w')||keys.has('a')||keys.has('s')||keys.has('d')||[...keys].some(k=>k.startsWith('arrow'))||touch?.mode==='move'&&touch.drag))stand();
     const entering=p.stage!=='rising',t=ease01(p.age/(entering?.62:.48));
     player.seatedPose=entering?t:p.startBlend*(1-t);
     player.heading=turn(player.heading,sh,12,dt);
     const to=entering?p.seat:near;
     player.x=p.startX+(to.x-p.startX)*t;
     player.z=p.startZ+(to.z-p.startZ)*t;
     if(t>=1&&p.stage==='lowering')p.stage='seated';
     if(t>=1&&!entering){p.stage='leave';p.age=0;player.seatedPose=0}
     return true
   }
   const c=p.climb,q=clamp(p.age/p.duration,0,1),u=p.down?1-q:q;
   const height=ease01((u-.05)/.83),over=ease01((u-.64)/.36),across=.16*ease01(u/.25)+.84*over;
   const initial=p.down?c.high:c.low,align=ease01(q/.12);
   player.x=c.low.x+(c.high.x-c.low.x)*across+(p.startX-initial.x)*(1-align);
   player.z=c.low.z+(c.high.z-c.low.z)*across+(p.startZ-initial.z)*(1-align);
   player.jump.y=c.low.y+(c.high.y-c.low.y)*height;
   player.heading=turn(player.heading,Math.atan2(c.high.x-c.low.x,c.high.z-c.low.z),10,dt);
   player.climbPose=ease01(q/.14)*ease01((1-q)/.15);player.climbPhase=height*Math.abs(c.high.y-c.low.y)*Math.PI/.31;
   const rung=Math.floor(height*Math.abs(c.high.y-c.low.y)/.42);
   if(p.rung!==rung&&p.rung>=0&&q<.92)window.questAudio?.play('climb',{intensity:.30});p.rung=rung;
   if(q>=1){
     const exit=p.down?c.low:c.high;
     player.x=exit.x;player.z=exit.z;player.climbPose=0;
     Object.assign(player.jump,{y:exit.y,state:'land',age:0,impact:.32,vy:0,progress:0,airPose:0});
     pose=null;window.questAudio?.play('land',{intensity:.28});
   }
   return true
 }
 function advanceLocals(dt){
   for(const a of actors)advanceNPC(a,dt);
   for(const d of doors){
     const nearDoor=[player,...actors.filter(a=>a.type!=='item')].some(a=>Math.hypot(a.x-d.x,a.z-d.z)<2.75);
     if(nearDoor!==Boolean(d.openRequested)){
       const dx=d.x-player.x,dz=d.z-player.z,distance=Math.hypot(dx,dz);
       if(distance<14)window.questAudio?.play('door',{distance,pan:clamp((dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,distance),-1,1),intensity:nearDoor?.57:.38});
       d.openRequested=nearDoor;
     }
     d.open=smooth(d.open,nearDoor?1:0,nearDoor?6:2.3,dt);
   }
 }
 function simulate(dt){
   advanceLocals(dt);
   if(advancePose(dt))return;
   advanceJump(dt);let dx=0,dz=0;
   if(keys.has('w')||keys.has('arrowup'))dz++;
   if(keys.has('s')||keys.has('arrowdown'))dz--;
   if(keys.has('a')||keys.has('arrowleft'))dx--;
   if(keys.has('d')||keys.has('arrowright'))dx++;
   const stick=touch?.mode==='move'&&touch.drag;
   if(stick){dx=clamp((touch.tx-touch.x)/48,-1,1);dz=clamp((touch.y-touch.ty)/48,-1,1);if(Math.hypot(dx,dz)<.16)dx=dz=0}
   const manual=Boolean(dx||dz);
   if(manual){
     pendingUse=null;target=-1;path=[];
     const angle=Math.atan2(dx,dz),device=stick?'stick':'keys';
     if(inputBasis===null||inputDevice!==device||!stick&&Math.abs(angle-inputAngle)>.001){inputBasis=yaw;inputDevice=device}
     inputAngle=angle;
     const xx=dx,zz=dz;dx=xx*Math.cos(inputBasis)+zz*Math.sin(inputBasis);dz=xx*Math.sin(inputBasis)-zz*Math.cos(inputBasis);
   }else{inputBasis=null;inputDevice=''}
   const wantsRun=runToggle||keys.has('shift');
   let speed=wantsRun?5.3:2;
   if(!manual&&pendingUse){
     const command=pendingUse,goal=extraPoint(command.hit);
     if(!goal){pendingUse=null;path=[]}
     else if(atExtra(command.hit,goal)){engageExtra(command.hit,goal);return}
     else if(time-command.recheck>.85&&(!path.length||Math.hypot(goal.x-command.goal.x,goal.z-command.goal.z)>.82)){
       const way=nav.solve(player,goal,Math.min(.82,extraRadius(command.hit)*.70));
       command.goal=goal;command.recheck=time;if(way.length)path=way;else pendingUse=null
     }
   }
   if(!manual&&target>=0&&canVisit(actors[target])){inspect(target);return}
   while(path.length&&Math.hypot(player.x-path[0].x,player.z-path[0].z)<.20)path.shift();
   if(target>=0&&time-repathAt>.65&&(!path.length||Math.hypot(actors[target].x-chaseX,actors[target].z-chaseZ)>1.0))chase(actors[target]);
   if(path.length){
     dx=path[0].x-player.x;dz=path[0].z-player.z;speed=Math.min(wantsRun?5.3:4.2,Math.max(.72,Math.hypot(dx,dz)*(path.length>1?6:3.8)));
   }
   // A hop keeps its forward speed while airborne, which is what carries it over the obstacle,
   // and a hard landing is walked off slowly until it wears off.
   if(player.jump.state==='air'&&player.jump.hop){dx=Math.sin(player.heading);dz=Math.cos(player.heading);speed=player.jump.hop}
   if(time<(player.hurtUntil||0))speed=Math.min(speed,1.45);
   const len=Math.hypot(dx,dz);
   const response=player.jump.state==='air'?(len?4.2:1.9):(len?8:11);
   motionX=smooth(motionX,len?dx/len*speed:0,response,dt);motionZ=smooth(motionZ,len?dz/len*speed:0,response,dt);
   const ox=player.x,oz=player.z;nav.move(player,motionX*dt,motionZ*dt,player.jump.y);
   if(bodyAt(player.x,player.z)&&!bodyAt(ox,oz)){if(!bodyAt(player.x,oz))player.z=oz;else if(!bodyAt(ox,player.z))player.x=ox;else{player.x=ox;player.z=oz}}
   const traveled=Math.hypot(player.x-ox,player.z-oz),actual=traveled/dt;
   player.gait=smooth(player.gait,Math.min(1,actual/2.10),8,dt);travelSpeed=actual;
   player.runWeight=smooth(player.runWeight||0,clamp((actual-2.85)/1.75,0,1),7.2,dt);
   if(actual>.08){player.heading=turn(player.heading,Math.atan2(player.x-ox,player.z-oz),11,dt);player.phase+=traveled*(speed>3.5?4.50:5.3)}

 }
 // Four ways to look. 'auto' follows behind and settles closer indoors and farther out when running;
 // 'first' is the investigator's own eyes; 'high' looks down from above and behind; 'god' looks down on
 // the whole neighborhood. In every mode only the player turns the view.
 const VIEWS={auto:{pitch:.17,distance:5.15,near:.58,far:13,low:-.1,high:1.02},first:{pitch:.04,distance:0,near:0,far:0,low:-.62,high:.95},
   high:{pitch:.62,distance:9.5,near:4,far:18,low:.3,high:1.12},god:{pitch:1.3,distance:24,near:14,far:50,low:.95,high:1.48}},VIEW_ORDER=Object.keys(VIEWS);
 function setView(mode){
   if(!VIEWS[mode])return viewMode;
   viewMode=mode;pitchGoal=VIEWS[mode].pitch;distGoal=VIEWS[mode].distance;adjustedAt=-100;
   window.harborViewMode?.(mode);return mode;
 }
 function zoom(f){
   const v=VIEWS[viewMode];adjustedAt=time;
   if(viewMode==='first'){if(f>1.05)setView('auto');return}
   distGoal=clamp(distGoal*f,v.near,v.far);
 }
 function tilt(d){const v=VIEWS[viewMode];pitchGoal=clamp(pitchGoal+d,v.low,v.high);adjustedAt=time}
 function camera(action){
   if(alternate){alternate.camera?.(action);return}
   if(VIEWS[action]){setView(action);return}
   const options={left:()=>yawGoal-=.25,right:()=>yawGoal+=.25,up:()=>tilt(.09),down:()=>tilt(-.09),in:()=>zoom(1/1.24),out:()=>zoom(1.24),
     reset:()=>{yawGoal=turn(yawGoal,Math.atan2(Math.sin(player.heading),-Math.cos(player.heading)),100,1);setView(viewMode)},
     mode:()=>setView(VIEW_ORDER[(VIEW_ORDER.indexOf(viewMode)+1)%VIEW_ORDER.length])};
   if(options[action]){const before=yawGoal;options[action]();manualCamera(yawGoal-before)}
 }
 const still={x:0,z:0,at:0,easing:false};
 function updateCamera(dt,room){
   const talking=speakerPose&&speaker>=0?actors[speaker]:null;followTravel(dt,talking);
   // The view no longer adjusts itself. It moves only when the player drags, zooms, tilts or
   // switches mode, and when a wall would come between the camera and the investigator. Indoors
   // the arm still shortens against the wall below, which is what keeps a room usable.
   if(viewMode==='auto'&&!speakerPose&&room&&distGoal>4.6)distGoal=smooth(distGoal,4.6,1.2,dt);
   firstBlend=smooth(firstBlend,viewMode==='first'&&!talking?1:0,7,dt);
   // The camera never turns on its own: where the player leaves it is where it stays. Only a
   // conversation and the reset control move it, and both are explicit.
   still.at=time;still.x=player.x;still.z=player.z;still.easing=false;
   yaw=turn(yaw,yawGoal,12,dt);pitch=smooth(pitch,pitchGoal,10,dt);distance=smooth(distance,distGoal,9,dt);
   // In conversation the view centers between the two speakers, a little toward the villager.
   track.x=smooth(track.x,talking?player.x+(talking.x-player.x)*.62:player.x,talking?6:7.6,dt);
   track.z=smooth(track.z,talking?player.z+(talking.z-player.z)*.62:player.z,talking?6:7.6,dt);
   const supported=pose?.climb?player.jump.y:nav.support(player.x,player.z,player.jump.y+.025);
   track.y=smooth(track.y,supported+(player.jump.y-supported)*.56-(player.seatDrop||0)*(player.seatedPose||0),7.5,dt);
   const ca=Math.cos(yaw),sa=Math.sin(yaw),shoulder=talking?0:distance<1.2?.09:.30;
   lens=smooth(lens,talking?Math.tan(.66/2):Math.tan(.94/2),4,dt);
   cameraAt=[track.x+ca*shoulder,talking?(1.12-.36*(talking.seatedPose||0))*talking.scale:1.39+track.y+player.gait*Math.sin(player.phase*2)*.014,track.z+sa*shoulder];
   const dir=[-sa*Math.cos(pitch),Math.sin(pitch),ca*Math.cos(pitch)];
   let available=distance;
   if(viewMode!=='god')for(let along=.35;along<distance;along+=.15){
     const xx=cameraAt[0]+dir[0]*along,zz=cameraAt[2]+dir[2]*along,yy=cameraAt[1]+dir[1]*along;
     if(nav.view(xx,zz,.12,yy)||room&&along>.68&&roomAt(xx,zz)!==room){available=Math.max(.36,along-.19);break}
   }
   armLength=available<armLength?(armLength-available>.9?available:smooth(armLength,available,18,dt)):smooth(armLength,available,3,dt);
   showSelf=showSelf?armLength>.55:armLength>.8;
   eye=cameraAt.map((x,i)=>x+dir[i]*armLength);
   // Even the shortest arm can leave the eye inside a wall in a tight room or an alley, and the
   // view then fills with one flat surface. Look out from just above the head instead.
   if(viewMode!=='god'&&nav.view(eye[0],eye[2],.05,eye[1])){
     const e=[player.x-dir[0]*.1,track.y+1.56*(player.scale||1),player.z-dir[2]*.1];
     if(!nav.view(e[0],e[2],.05,e[1])){eye=e;showSelf=false}
   }
   if(firstBlend>.001){
     // First person: the eye sits just in front of the face and looks along the view direction.
     const e1=[player.x-dir[0]*.12,track.y+1.56*(player.scale||1),player.z-dir[2]*.12],a1=e1.map((x,i)=>x-dir[i]);
     eye=eye.map((x,i)=>x+(e1[i]-x)*firstBlend);cameraAt=cameraAt.map((x,i)=>x+(a1[i]-x)*firstBlend);
     if(firstBlend>.5)showSelf=false;
   }
   forward=norm(sub(cameraAt,eye));right=norm(cross(forward,[0,1,0]));up=cross(right,forward);
   vp=mul(perspective(2*Math.atan(lens),W/H,.085,540),view(eye,cameraAt));
 }
 function rayAt(p){
   const sx=(p.x/W*2-1)*lens*W/H,sy=(1-p.y/H*2)*lens;
   return norm(forward.map((f,i)=>f+right[i]*sx+up[i]*sy));
 }
 function wallDistance(ray,except,limit){
   let min=limit;
   for(const c of colliders){
     if(except>=0&&c.objectId===except)continue;
     const ox=eye[0]-c.x,oz=eye[2]-c.z;
     const O=[ox*c.ca-oz*c.sa,eye[1],ox*c.sa+oz*c.ca];
     const R=[ray[0]*c.ca-ray[2]*c.sa,ray[1],ray[0]*c.sa+ray[2]*c.ca];
     const t=slab(O,R,[-c.w,c.bottom,-c.d],[c.w,c.top,c.d],min);if(t>.06&&t<min)min=t;
   }
   return min;
 }
 function pickAt(p){
   if(!p||paused())return null;
   const ray=rayAt(p),room=roomAt(player.x,player.z);
   let best=42,hit=null;
   for(const a of actors){
     if(a.hidden||roomAt(a.x,a.z)!==room)continue;
     const isItem=a.type==='item',sets=isItem?objects.get(a.index)||[]:[actorMeshes[a.index]?.surface];
     if(!isItem&&!actorsNow[a.index])continue;
     for(const surface of sets){
       const t=rayMesh(surface,isItem?null:actorsNow[a.index],eye,ray,best,propAmount(a)>.42);
       if(t<best){best=t;hit={type:isItem?'item':'person',index:a.index}}
     }
   }
   for(let i=0;i<doors.length;i++){
     const d=doors[i];if(room&&room!==d.id)continue;
     const t=rayMesh(doorMeshes[i].surface,doorsNow[i],eye,ray,best,false);
     if(t<best){best=t;hit={type:'door',index:i}}
     // An open doorway is itself a walkable opening even when the glass panels retract.
     if(d.open>.20){
       const ca=Math.cos(d.heading),sa=Math.sin(d.heading),dx=eye[0]-d.x,dz=eye[2]-d.z;
       const O=[dx*ca-dz*sa,eye[1],dx*sa+dz*ca],R=[ray[0]*ca-ray[2]*sa,ray[1],ray[0]*sa+ray[2]*ca];
       const t=slab(O,R,[-d.width*.50,.04,-.075],[d.width*.50,2.40,.075],best);
       if(t>.05&&t<best){best=t;hit={type:'door',index:i}}
     }
   }
   for(const [id,secret] of secrets){
     if(roomAt(secret.x,secret.z)!==room)continue;
     for(const surface of objects.get(id)||[]){
       const t=rayMesh(surface,null,eye,ray,best,false);if(t<best){best=t;hit={type:'secret',index:id}}
     }
   }
   for(let i=0;i<seats.length;i++){
     const a=seats[i];if(roomAt(a.x,a.z)!==room)continue;
     const ca=Math.cos(a.heading),sa=Math.sin(a.heading),dx=eye[0]-a.x,dz=eye[2]-a.z;
     const O=[dx*ca-dz*sa,eye[1]-a.y,dx*sa+dz*ca],R=[ray[0]*ca-ray[2]*sa,ray[1],ray[0]*sa+ray[2]*ca];
     const t=slab(O,R,[-.45,-.12,-.27],[.45,.045,.27],best);if(t>.04&&t<best){best=t;hit={type:'seat',index:i}}
   }
   for(let i=0;i<climbs.length;i++){
     const c=climbs[i],a=c.low,b=c.high;if(roomAt(a.x,a.z)!==room)continue;
     const lo=[Math.min(a.x,b.x)-.29,a.y+.10,Math.min(a.z,b.z)-.29],hi=[Math.max(a.x,b.x)+.29,b.y+.14,Math.max(a.z,b.z)+.29];
     const t=slab(eye,ray,lo,hi,best);if(t>.04&&t<best){best=t;hit={type:Math.abs(player.jump.y-b.y)<.60?'descend':'climb',index:i}}
   }
   const observed=wildlife?.pick?.(eye,ray,best,time);
   if(observed&&observed.distance<best){best=observed.distance;hit={type:'animal',index:observed.id,verb:observed.verb}}
   if(!hit)return null;
   const block=wallDistance(ray,hit.type==='item'||hit.type==='secret'?hit.index:-1,best);
   if(block<best-(hit.type==='seat'?.18:.06))return null;
   if(playerNow&&armLength>.87&&rayMesh(playerMesh.surface,playerNow,eye,ray,best,false)<best-.025)return null;
   return hit;
 }
 function near(){
   if(pose?.seat)return {type:'stand'};if(pose)return null;
   let best=Infinity,hit=null;
   for(const a of actors){
     const d=Math.hypot(player.x-a.x,player.z-a.z);
     if(d<best&&canVisit(a)){best=d;hit={type:a.type==='item'?'item':'person',index:a.index}}
   }
   for(let i=0;i<doors.length;i++){
     const d=doors[i],dist=Math.hypot(player.x-d.x,player.z-d.z);
     if(player.jump.y<1.1&&dist<2.1&&dist<best){best=dist;hit={type:'door',index:i}}
   }
   // A thing to use wins over a person only when the player stands closer to the thing.
   let thing=null;
   for(const [id,o] of secrets){
     const d=Math.hypot(o.x-player.x,o.z-player.z);
     if(d<1.53&&sameRoom(player,o)&&player.jump.y<.85&&(!thing||d<thing.distance))thing={type:'secret',index:id,distance:d}
   }
   // A dog or friendly cat at the player's feet is petted rather than a villager farther off; a case item or a
   // door is never displaced by an animal.
   const animal=wildlife?.nearest?.(player,roomAt(player.x,player.z),time),pet=animal&&{type:'animal',index:animal.id,distance:animal.distance,verb:animal.verb};
   // The animal must be clearly nearer, so a dog trotting alongside does not take over a conversation.
   const petFirst=pet&&animal.pet&&pet.distance<1&&hit?.type==='person'&&pet.distance<best-.4;
   if(hit&&!(thing&&thing.distance<best)&&!petFirst)return hit;
   const extras=[availableClimb(),availableSeat(),thing].filter(Boolean);
   if(pet)extras.push(pet);
   return extras.sort((a,b)=>a.distance-b.distance)[0]||null;
 }
 function use(hit){
   if(!hit||paused())return false;
   if(hit.type==='stand')return stand();
   if(['seat','climb','descend','animal','secret'].includes(hit.type))return requestExtra(hit);
   if(hit.type==='door'){
     // Through the doorway to whichever side the player is not on, whichever way the door was drawn.
     const d=doors[hit.index],inside=roomAt(player.x,player.z)===d.id,end=s=>({x:d.x+Math.sin(d.heading)*s*1.56,z:d.z+Math.cos(d.heading)*s*1.56});
     const ahead=end(1),behind=end(-1),aheadIn=roomAt(ahead.x,ahead.z)===d.id;
     walkTo(inside===aheadIn?behind:ahead);
   }else go(hit.index);
   return true;
 }
 function inform(){
   if(paused()){hovered=null;canvas.style.cursor='';return}
   if(time-hoverAt>=.12){hovered=pose?null:pickAt(hoverPoint);hoverAt=time}
   const kind=(hovered||near())?.type||'walk';
   const h=hovered||near(),label=h?.type==='item'?actors[h.index]?.verb||'':h?.type==='secret'?secrets.get(h.index)?.verb||'':h?.type==='animal'?h.verb||'':'';
   if(kind+label!==lastHint){lastHint=kind+label;window.harborHint?.(kind,label)}
   canvas.style.cursor=hovered?'pointer':'';
 }
 function loop(now){
   if(stopped||alternate)return;
   const dt=Math.max(.001,Math.min(.22,(now-(last||now))/1000));last=now;
   const rect=canvas.getBoundingClientRect();W=Math.max(1,rect.width);H=Math.max(1,rect.height);
   const dpr=window.devicePixelRatio||1,width=Math.round(W*dpr),height=Math.round(H*dpr);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   if(document.hidden){raf=requestAnimationFrame(loop);return}
   time+=dt;
   // Opening or closing any panel drops held keys and half-finished drags, so nothing stays stuck.
   const nowPaused=Boolean(paused());if(nowPaused!==wasPaused){wasPaused=nowPaused;if(!walkedOff)keys.clear();walkedOff=false;pointers.clear();touch=pinch=null;inputBasis=null;if(!nowPaused){canvas.focus?.({preventScroll:true});player.action='idle';player.working=0}}
   if(!paused())window.villageTick?.(dt);
   if(!paused()){
     if(speakerPose){yawGoal=speakerPose.yaw;pitchGoal=speakerPose.pitch;distGoal=speakerPose.distance;speakerPose=null}
     speaker=-1;let remain=dt;while(remain>.001){const increment=Math.min(.04,remain);simulate(increment);remain-=increment;if(paused())break}}
   else{
     motionX=motionZ=0;player.gait=smooth(player.gait,0,8,dt);player.working=smooth(player.working||0,player.action&&player.action!=='idle'?1:0,4,dt);
     travelSpeed=0;advanceLocals(dt);
   }
   const room=roomAt(player.x,player.z);
   window.questAudio?.frame({x:player.x,z:player.z,yaw,room:room||null,
     surface:pose?.climb?'metal':room?'tile':player.jump.y>.8?'wood':undefined,
     speed:paused()?0:travelSpeed,grounded:!paused()&&!pose&&player.jump.state==='ground',dt});
   updateCamera(dt,room);playerNow=figureBones(player);actorsNow=actors.map(a=>a.type==='item'||a.hidden||Math.hypot(a.x-eye[0],a.z-eye[2])>95?null:figureBones(a));updateNearHeads();
   doorsNow=doors.map(d=>{const b=new Float32Array(15*16),base=trs(d.x,0,d.z,0,d.heading);b.set(base,0);
     for(let i=0;i<2;i++)b.set(mul(base,trs((i?1:-1)*d.width*.50*d.open,0,0)),(i+1)*16);return b});
   animalsNow=wildlife?wildlife(time,player,room,(x,z,r=.14)=>nav.blocked(x,z,r,.3)||x<bounds.x0||x>bounds.x1||z<bounds.z0||z>bounds.z1):[];if(!paused())drive(dt);
   const cutaway=pitch>.67?room:'';
   if(softwareRenderer){
     const figures=actorsNow.flatMap((bones,i)=>bones?[{mesh:actorMeshes[i].mesh,bones,work:propAmount(actors[i])}]:[]);
     if(showSelf)figures.push({mesh:playerMesh.mesh,bones:playerNow,work:propAmount(player)});
     for(const v of trafficNow){figures.push({mesh:v.mesh.mesh,bones:v.bones,work:0});if(v.rider)figures.push({mesh:v.src.standIn.mesh,bones:v.rider,work:0})}
     softwareRenderer.draw({vp,eye,forward,right,up,lens,air,cloudCover,room:cutaway,time,width:W,height:H,staticMeshes:meshes,actors:figures,animals:animalsNow.map(a=>({mesh:a.geometry.mesh,bones:a.bones})),
       doors:doorMeshes.map((m,i)=>({mesh:m.mesh,bones:doorsNow[i],work:0})),sun:sunDir});
   }else frameGL(cutaway);inform();raf=requestAnimationFrame(loop);
 }
 // Physical key positions, so movement works with Caps Lock or a Chinese input method on.
 const codes={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyQ:'q',KeyR:'r',KeyE:'e',KeyZ:'z',KeyC:'c',ShiftLeft:'shift',ShiftRight:'shift',BracketLeft:'[',BracketRight:']',Equal:'=',Minus:'-',NumpadAdd:'+',NumpadSubtract:'-'};
 const keyOf=e=>codes[e.code]||(e.key||'').toLowerCase();
 function keydown(e){
   const k=keyOf(e),moves=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'];
   // Walking off ends a conversation, and the step that ends it is taken.
   if(paused()){if(k==='shift'||!moves.includes(k)||!window.villageLeave?.()||paused())return;walkedOff=true}
   if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if((e.code==='Space'||k===' ')&&!/^(BUTTON|A)$/.test(e.target.tagName)){
     e.preventDefault();if(!e.repeat)jump();return;
   }
   if((k==='z'||k==='c')&&!e.repeat){if(k==='z'?sit():climb())e.preventDefault();return}
   const views={q:'left',r:'right','[':'down',']':'up','=':'in','+':'in','-':'out',home:'reset',v:'mode'};
   if(moves.includes(k)){e.preventDefault();keys.add(k);if(k==='shift'&&!e.repeat)window.harborRunState?.(true)}else if(views[k]){e.preventDefault();if(!e.repeat||k!=='v')camera(views[k])}else if(k==='e'&&!e.repeat){if(use(hovered||near()))e.preventDefault()}
 }
 function pointer(e){const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
 function span(){const [a,b]=pointers.values();return {l:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
 function down(e){if(paused())return;canvas.focus?.({preventScroll:true});const p=pointer(e);canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,p);
   if(pointers.size===2){pinch=span();touch=null;return}touch={...p,tx:p.x,ty:p.y,drag:false,mode:e.pointerType==='touch'&&p.x<W*.42?'move':'orbit'}
 }
 function move(e){const p=pointer(e);if(!pointers.has(e.pointerId)){if(e.pointerType!=='touch'){hoverPoint=p;hoverAt=-1}return}hoverPoint=null;hovered=null;pointers.set(e.pointerId,p);
   if(pointers.size===2&&pinch){const next=span();zoom(pinch.l/next.l);const delta=-(next.x-pinch.x)*.006;yawGoal+=delta;tilt((next.y-pinch.y)*.004);pinch=next;manualCamera(delta);return}
   if(!touch)return;if(Math.hypot(p.x-touch.x,p.y-touch.y)>6)touch.drag=true;
   if(touch.drag&&touch.mode==='orbit'){const delta=-(p.x-touch.tx)*.0065;yawGoal+=delta;tilt((p.y-touch.ty)*.004);manualCamera(delta)}
   touch.tx=p.x;touch.ty=p.y;
 }
 function tap(p){
   if(use(pickAt(p)))return;
   if(hopOver(p))return;
   const ray=rayAt(p);if(ray[1]>-.012)return;
   const dist=-eye[1]/ray[1];if(dist<=0||dist>65)return;
   const goal={x:eye[0]+dist*ray[0],z:eye[2]+dist*ray[2]};if(goal.x<bounds.x0||goal.x>bounds.x1||goal.z<bounds.z0||goal.z>bounds.z1)return;
   walkTo(goal);
 }
 function release(e){pointers.delete(e.pointerId);if(pinch){if(!pointers.size)pinch=null;touch=null;return}
   if(touch&&!touch.drag&&!paused())tap(pointer(e));touch=null
 }
 on(window,'keydown',keydown);on(window,'keyup',e=>{const k=keyOf(e);keys.delete(k);keys.delete((e.key||'').toLowerCase());if(k==='shift')window.harborRunState?.(runToggle)});on(window,'blur',()=>{keys.clear();pointers.clear();touch=pinch=null;window.harborRunState?.(runToggle)});
 on(canvas,'pointerleave',()=>{hoverPoint=null;hovered=null});on(canvas,'pointerdown',down);on(canvas,'pointermove',move);on(canvas,'pointerup',release);on(canvas,'pointercancel',()=>{pointers.clear();touch=pinch=null});on(canvas,'lostpointercapture',e=>{pointers.delete(e.pointerId);if(!pointers.size){touch=null;pinch=null}});
 on(canvas,'wheel',e=>{if(!paused()){e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.002));manualCamera()}},{passive:false});
 on(canvas,'contextmenu',e=>e.preventDefault());canvas.style.touchAction='none';canvas.tabIndex=0;
 if(gl)on(canvas,'webglcontextlost',e=>{e.preventDefault();clean();alternate=window.startWorld(canvas,stations,visit,true,caseId)});
 ownedAction=()=>use(hovered||near());window.harborInteract=ownedAction;ownedJump=jump;window.harborJump=jump;ownedExtras={harborRun:run,harborSit:sit,harborClimb:climb};Object.assign(window,ownedExtras);
 raf=requestAnimationFrame(loop);
 // Puts every villager where the clock says they should be, e.g. after a night or a long wait.
 function settle(){
   for(const a of actors){if(a.type==='item'||!a.plan)continue;const p=a.plan();if(!p)continue;
     // A spot inside a counter or stall is worked from the clear point beside it.
     const at=p.seat||p.hidden?p:nav.stand(p.x,p.z);a.stand=at;a.standKey=p.key;
     a.planKey=p.key;a.steps=[];a.arrived=true;a.hidden=Boolean(p.hidden);a.x=at.x;a.z=at.z;a.seatedPose=p.seat?1:0;a.seatDrop=seatDropAt(p.x,p.z);
     a.heading=p.focus?Math.atan2(p.focus[0]-a.x,p.focus[1]-a.z):at!==p&&Math.hypot(p.x-a.x,p.z-a.z)>.25?Math.atan2(p.x-a.x,p.z-a.z):p.heading||0;}
 }
 function place(x,z,heading=0){player.x=track.x=x;player.z=track.z=z;player.heading=heading;path=[];target=-1;pendingUse=null;pose=null;player.seatedPose=0;
   yaw=yawGoal=Math.PI-heading;resetFollow()}
 return {go,camera,view:()=>viewMode,jump,speak,run,sit,climb,settle,place,
   setHidden(i,on){if(actors[i])actors[i].hidden=Boolean(on)},
   where(){return {x:player.x,z:player.z,heading:player.heading,room:roomAt(player.x,player.z)}},
   // Whether the investigator could walk from where they stand to within talking or reaching distance of station i.
   reach(i){const a=actors[i];if(!a||!Number.isFinite(a.x))return null;const r=a.type==='item'?1.04:.78,way=nav.solve(player,a,r),end=way[way.length-1]||player;return Math.hypot(end.x-a.x,end.z-a.z)<(a.type==='item'?2.08:1.8)},
   seated(){return Boolean(pose?.seat)},
   actor(i){const a=actors[i];return a&&{x:a.x,z:a.z,hidden:Boolean(a.hidden),room:roomAt(a.x,a.z)}},
   holdPose(action){player.action=action||'idle'},
   // How tall the investigator is drawn, against a grown adult at 1.
   stature(v){player.scale=Math.max(.5,Math.min(1.2,v||1))},
   // Walk to a point chosen on the map. If it lands on something solid, the nearest clear ground
   // within a few meters is used, so a tap on a roof or a hedge still sets off in the right direction.
   walk(x,z){
     if(x<bounds.x0||x>bounds.x1||z<bounds.z0||z>bounds.z1)return false;
     // A point chosen on the map can sit inside a wall, or inside a yard with no way in from here.
     // Take the nearest point a route actually reaches, so the walk ends where it looks like it
     // should instead of against the back of a building.
     const reaches=(px,pz)=>{
       if(nav.blocked(px,pz,.22,.3))return null;
       const route=nav.solve(player,{x:px,z:pz});
       if(!route.length)return null;
       const end=route[route.length-1];
       return Math.hypot(end.x-px,end.z-pz)<1.2?route:null;
     };
     let route=reaches(x,z);
     for(let r=1.2;r<=6&&!route;r+=1.2)for(let a=0;a<12&&!route;a++){
       const q=a/12*Math.PI*2;route=reaches(x+Math.cos(q)*r,z+Math.sin(q)*r);
     }
     if(!route)return false;
     const end=route[route.length-1];
     if(pose){if(pose.seat){afterStand=()=>walkTo({x:end.x,z:end.z});return stand()}return false}
     pendingUse=null;target=-1;path=route;return true;
   },
   labelsSkipped(){return makeLabels.skipped},
   signs(){return labels.filter(l=>l.w>=2.5&&l.lines?.[0]).map(l=>({text:String(l.lines[0]),x:l.x,z:l.z}))},labelScale(){return makeLabels.scale},
   blockedAt(x,z,r=.22){return nav.blocked(x,z,r,.3)},
   mapImage,
   stop(){if(stopped)return;stopped=true;if(alternate){alternate.stop();return}clean()}};
 }catch(e){clean();if(gl&&window.createHarborSoftware){console.warn('Using software graphics after renderer error',e);return window.startWorld(canvas,stations,visit,true,caseId)}return fallback(canvas,stations,visit,e,caseId)}
};
})();
