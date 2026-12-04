// CPU mesh renderer used when a WebGL context cannot be created.
// It uses the same world-space vertices, skeletal poses and camera as the GPU path.
window.createHarborSoftware = function createHarborSoftware(canvas) {
  'use strict';
  let output=canvas,ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx){
    output=document.createElement('canvas');output.setAttribute('aria-hidden','true');
    output.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    canvas.after(output);ctx=output.getContext('2d',{alpha:false});
  }
  if(!ctx) throw Error('Canvas drawing unavailable');
  const buffer=document.createElement('canvas'), paint=buffer.getContext('2d',{alpha:false});
  const near=.075, stride=11;
  let image,pixels,depth,width=0,height=0,budget=550000,elapsed=0,measurements=0;
  const clampByte=n=>Math.max(0,Math.min(255,n|0));
  const pack=(r,g,b)=>(0xff000000 | (clampByte(b)<<16) | (clampByte(g)<<8) | clampByte(r))>>>0;
  const meshList=[];
  function upload(data) {
    const cells=new Map(),indices=[],points=[],bones=[],lookup=new Map(),colors=[],normals=[],materials=[];
    // Rigid scene parts share positions. Articulated figures also retain seams at
    // material and normal changes, so an eyelid never inherits the iris shading.
    let articulated=false;
    for(let i=10;i<data.length;i+=stride)if(data[i]>0){articulated=true;break}
    const vertexNormals=[],vertexColors=[];
    function indexed(i){
      const x=data[i],y=data[i+1],z=data[i+2],bone=data[i+10]|0;
      let key=x+'/'+y+'/'+z+'/'+bone;
      if(articulated)key+='/'+data[i+3]+'/'+data[i+4]+'/'+data[i+5]+'/'+data[i+6]+'/'+data[i+7]+'/'+data[i+8]+'/'+data[i+9];
      let id=lookup.get(key);
      if(id===undefined){
        id=bones.length;lookup.set(key,id);points.push(x,y,z);bones.push(bone);
        if(articulated){vertexNormals.push(data[i+3],data[i+4],data[i+5]);vertexColors.push(data[i+6]*255,data[i+7]*255,data[i+8]*255)}
      }
      return id;
    }
    for(let p=0;p<data.length;p+=3*stride) {
      const a=indexed(p),b=indexed(p+stride),c=indexed(p+stride*2);
      if(a===b||a===c||b===c)continue;
      const x=(data[p]+data[p+11]+data[p+22])/3,z=(data[p+2]+data[p+13]+data[p+24])/3;
      const cellKey=Math.floor(x/7)+'/'+Math.floor(z/7);
      let cell=cells.get(cellKey);
      if(!cell){cell={tri:[],lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]};cells.set(cellKey,cell)}
      cell.tri.push(materials.length);
      for(const id of [a,b,c])for(let j=0;j<3;j++){
        const v=points[id*3+j];cell.lo[j]=Math.min(cell.lo[j],v);cell.hi[j]=Math.max(cell.hi[j],v);
      }
      indices.push(a,b,c);
      let nx=data[p+3]+data[p+14]+data[p+25],ny=data[p+4]+data[p+15]+data[p+26],nz=data[p+5]+data[p+16]+data[p+27];
      const scale=1/(Math.hypot(nx,ny,nz)||1);
      normals.push(nx*scale,ny*scale,nz*scale);colors.push(data[p+6]*255,data[p+7]*255,data[p+8]*255);
      materials.push(data[p+9]|0);
    }
    const chunks=[];
    for(const cell of cells.values()){
      const center=cell.lo.map((v,j)=>(v+cell.hi[j])*.5);
      chunks.push({center,radius:Math.hypot(...cell.hi.map((v,j)=>v-center[j])),tri:new Uint32Array(cell.tri)});
    }
    const mesh={points:new Float32Array(points),bones:new Uint8Array(bones),indices:new Uint32Array(indices),
      normals:new Float32Array(normals),colors:new Uint8Array(colors),materials:new Uint8Array(materials),chunks,
      projected:new Float32Array(bones.length*3),stamp:new Int32Array(bones.length),world:new Float32Array(points.length)};
    if(articulated)Object.assign(mesh,{vertexNormals:new Float32Array(vertexNormals),vertexColors:new Uint8Array(vertexColors),lightStamp:new Int32Array(bones.length),lightColor:new Uint32Array(bones.length)});
    meshList.push(mesh);return mesh;
  }
  let shadowMask,stampId=0;
  function setup(w,h){
    if(width===w&&height===h)return;
    width=w;height=h;buffer.width=w;buffer.height=h;
    image=paint.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(w*h);shadowMask=new Uint32Array(w*h);
  }
  // Directional shadow map in ground-projected coordinates. A cell stores the highest
  // solid surface intersecting a ray along the sun direction.
  const mapSize=512, shadow=new Float32Array(mapSize*mapSize), unit=mapSize/66;
  let cachedRoom=null, sx=0, sz=0, rayFrame=null;
  let tones=new Uint32Array(16),shadeTones=new Uint32Array(16);
  const palettes=new Map(),grain=new Uint8Array(256*256);
  let seed=183;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const noiseTable=Float32Array.from({length:64*64},random);
  function noise(u,v){
    const x=Math.floor(u),y=Math.floor(v),s=u-x,t=v-y,
      a=noiseTable[(x&63)+((y&63)<<6)],b=noiseTable[((x+1)&63)+((y&63)<<6)],
      c=noiseTable[(x&63)+(((y+1)&63)<<6)],d=noiseTable[((x+1)&63)+(((y+1)&63)<<6)];
    return (a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t;
  }
  const woodGrain=new Uint8Array(grain.length),metalGrain=new Uint8Array(grain.length);
  let materialGrain=grain,textureAxis=1;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=y*256+x,broad=noise(x/32,y/36),fine=noise(x/8,y/8);
    grain[i]=Math.max(0,Math.min(15,Math.round(6*broad+6*fine+3*random()-(fine>.77?3:0))));
    const knot=Math.hypot((x-153)*.08,(y-104)*.14);
    const ring=Math.sin(y*.58+5*noise(x/36,y/18)+3*Math.sin(knot)*Math.exp(-knot*.22));
    woodGrain[i]=Math.max(0,Math.min(15,Math.round(7+4*ring+4*(broad-.4)-2*Math.exp(-knot))));
    metalGrain[i]=Math.round(4+6*broad+5*noise(x/40,y));
  }
  let lastCamera=null, stillSince=0, cachedVp=null, cachedGeometryRoom=null, cachedWidth=0, cachedHeight=0, cachedPixels=null, cachedDepth=null;
  function bakeShadow(frame){
    if(cachedRoom===frame.room)return;
    cachedRoom=frame.room;shadow.fill(-50);
    sx=frame.sun[0]/frame.sun[1];sz=frame.sun[2]/frame.sun[1];
    for(const entry of frame.staticMeshes){
      if(entry.type==='glass'||entry.roof&&entry.roof===frame.room)continue;
      const m=entry.mesh,p=m.points,ind=m.indices;
      for(let i=0;i<ind.length;i+=3){
        const a=ind[i]*3,b=ind[i+1]*3,c=ind[i+2]*3,ay=p[a+1],by=p[b+1],cy=p[c+1];
        if(Math.max(ay,by,cy)<.15||Math.min(ay,by,cy)>16)continue;
        const au=(p[a]-ay*sx+33)*unit,av=(p[a+2]-ay*sz+33)*unit;
        const bu=(p[b]-by*sx+33)*unit,bv=(p[b+2]-by*sz+33)*unit;
        const cu=(p[c]-cy*sx+33)*unit,cv=(p[c+2]-cy*sz+33)*unit;
        const x0=Math.max(0,Math.ceil(Math.min(au,bu,cu)-.5)),x1=Math.min(mapSize-1,Math.floor(Math.max(au,bu,cu)-.5));
        const y0=Math.max(0,Math.ceil(Math.min(av,bv,cv)-.5)),y1=Math.min(mapSize-1,Math.floor(Math.max(av,bv,cv)-.5));
        if(x0>x1||y0>y1)continue;
        const det=(bu-au)*(cv-av)-(cu-au)*(bv-av);if(Math.abs(det)<.01)continue;
        const ub=(cv-av)/det,uc=-(bv-av)/det,vb=-(cu-au)/det,vc=(bu-au)/det;
        for(let v=y0;v<=y1;v++){
          let w=(x0+.5-au)*ub+(v+.5-av)*vb,h=(x0+.5-au)*uc+(v+.5-av)*vc;
          for(let u=x0;u<=x1;u++,w+=ub,h+=uc){if(w<0||h<0||w+h>1)continue;
            const y=ay+(by-ay)*w+(cy-ay)*h,k=v*mapSize+u;if(y>shadow[k])shadow[k]=y;
          }
        }
      }
    }
  }
  function sky(frame) {
    const up=frame.up||[0,1,0], forward=frame.forward||[0,0,-1], lens=frame.lens||.5;
    const warmth=Math.max(0,Math.min(1,(.85-(frame.sun?.[1]??.85))*2.8));
    for(let y=0;y<height;y++){
      const a=Math.max(0,Math.min(1,forward[1]+(1-2*y/height)*lens*up[1])),t=Math.pow(a,.60);
      const air=frame.air||[.82,.87,.87],cover=frame.cloudCover??.5;
      const red=air[0]*255*(1-.60*t)+warmth*8,green=air[1]*255*(1-.32*t),blue=air[2]*255+(235-air[2]*255)*t;

      pixels.fill(pack(red,green,blue),y*width,(y+1)*width);
      if(a>.01){
        if(y%3){pixels.copyWithin(y*width,(y-1)*width,y*width);continue}
        const sy=(1-2*y/height)*lens,span=lens*width/height;
        for(let x=0;x<width;x+=6){
          const xx=(2*x/width-1)*span,rx=forward[0]+up[0]*sy+frame.right[0]*xx,rz=forward[2]+up[2]*sy+frame.right[2]*xx;
          const u=3.7*rx/(a+.20),v=3.7*rz/(a+.20),value=noise(u,v)*.56+noise(u*2,v*2)*.29+noise(u*4,v*4)*.15;
          const cloud=Math.max(0,Math.min(.80,(value-.67+cover*.31)*2.7))*Math.min(1,a*5);
          if(cloud>.01)pixels.fill(pack(red+(247-red)*cloud,green+(245-green)*cloud,blue+(235-blue)*cloud),y*width+x,y*width+Math.min(x+6,width));
        }
      }
    }
  }
  // Screen-space gradients of inverse depth keep intersecting polygons correctly ordered.
  function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color,transparent,shader) {
    const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),maxY=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(maxY<minY)return;
    const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(Math.abs(det)<.14)return;
    const dzdx=((bz-az)*(cy-ay)-(cz-az)*(by-ay))/det,dzdy=((cz-az)*(bx-ax)-(bz-az)*(cx-ax))/det;
    if(ay>by){[ax,bx]=[bx,ax];[ay,by]=[by,ay];[az,bz]=[bz,az]}
    if(by>cy){[bx,cx]=[cx,bx];[by,cy]=[cy,by];[bz,cz]=[cz,bz]}
    if(ay>by){[ax,bx]=[bx,ax];[ay,by]=[by,ay];[az,bz]=[bz,az]}
    const ac=(cx-ax)/(cy-ay||1),ab=(bx-ax)/(by-ay||1),bc=(cx-bx)/(cy-by||1);
    let long=ax+(minY+.5-ay)*ac;
    for(let y=minY;y<=maxY;y++,long+=ac){
      const scan=y+.5;
      const short=scan<by?ax+(scan-ay)*ab:bx+(scan-by)*bc;
      const start=Math.max(0,Math.ceil(Math.min(short,long)-.5)),end=Math.min(width-1,Math.floor(Math.max(short,long)-.5));
      let z=az+(start+.5-ax)*dzdx+(scan-ay)*dzdy,offset=y*width+start;
      for(let x=start;x<=end;x++,offset++,z+=dzdx){
        if(z<depth[offset]-.000004)continue;
        if(transparent){
          if(transparent===2){if(shadowMask[offset]===stampId)continue;shadowMask[offset]=stampId}
          const bg=pixels[offset],r=((bg&255)*.72+(color&255)*.28),g=(((bg>>8)&255)*.72+((color>>8)&255)*.28),b=(((bg>>16)&255)*.72+((color>>16)&255)*.28);
          pixels[offset]=pack(r,g,b);
        }else{
          depth[offset]=z;
          if(shader){
            const d=1/z,wx=rayFrame.eye[0]+(rayFrame.rowX[y]+rayFrame.xx*x)*d,
              wy=rayFrame.eye[1]+(rayFrame.rowY[y]+rayFrame.xy*x)*d,
              wz=rayFrame.eye[2]+(rayFrame.rowZ[y]+rayFrame.xz*x)*d;
            const u=((wx-wy*sx+33)*unit)|0,v=((wz-wy*sz+33)*unit)|0;
            let covered=u>=0&&u<mapSize&&v>=0&&v<mapSize&&shadow[v*mapSize+u]>wy+.14;
            const tu=textureAxis===0?wz:wx,tv=textureAxis===1?wz:wy;
            const tex=materialGrain[(((tu*79)|0)&255)+((((tv*79)|0)&255)<<8)];
            pixels[offset]=covered?shadeTones[tex]:tones[tex];
          }else pixels[offset]=color;
        }
      }
    }
  }
  // Gouraud gradients share the same coverage and inverse-depth test as the
  // scene rasterizer. Actor triangles are small enough for affine color interpolation.
  function actorTriangle(ax,ay,az,bx,by,bz,cx,cy,cz,colA,colB,colC) {
    if(colA===colB&&colB===colC){
      triangle(ax,ay,az,bx,by,bz,cx,cy,cz,colA,false,false);return;
    }
    const ar=colA&255,ag=(colA>>8)&255,ab=colA>>16&255;
    const br=(colB&255)-ar,bg=((colB>>8)&255)-ag,bb=((colB>>16)&255)-ab;
    const cr=(colC&255)-ar,cg=((colC>>8)&255)-ag,cb=((colC>>16)&255)-ab;
    const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(Math.abs(det)<.14)return;
    const ux=(cy-ay)/det,uy=(ax-cx)/det,vx=(ay-by)/det,vy=(bx-ax)/det;
    const zx=(bz-az)*ux+(cz-az)*vx,zy=(bz-az)*uy+(cz-az)*vy;
    const rx=br*ux+cr*vx,ry=br*uy+cr*vy,gx=bg*ux+cg*vx,gy=bg*uy+cg*vy;
    const blueX=bb*ux+cb*vx,blueY=bb*uy+cb*vy;
    const x0=ax,y0=ay,z0=az;
    if(ay>by){[ax,bx]=[bx,ax];[ay,by]=[by,ay]}
    if(by>cy){[bx,cx]=[cx,bx];[by,cy]=[cy,by]}
    if(ay>by){[ax,bx]=[bx,ax];[ay,by]=[by,ay]}
    const s=Math.max(0,Math.ceil(ay-.5)),end=Math.min(height-1,Math.floor(cy-.5)),ac=(cx-ax)/(cy-ay||1),bc=(cx-bx)/(cy-by||1),abSlope=(bx-ax)/(by-ay||1);
    for(let y=s;y<=end;y++){
      const Y=y+.5,dy=Y-y0,long=ax+(Y-ay)*ac,short=Y<by?ax+(Y-ay)*abSlope:bx+(Y-by)*bc;
      const start=Math.max(0,Math.ceil(Math.min(long,short)-.5)),last=Math.min(width-1,Math.floor(Math.max(long,short)-.5)),dx=start+.5-x0;
      let p=y*width+start,z=z0+zx*dx+zy*dy,r=ar+rx*dx+ry*dy,g=ag+gx*dx+gy*dy,b=ab+blueX*dx+blueY*dy;
      for(let x=start;x<=last;x++,p++,z+=zx,r+=rx,g+=gx,b+=blueX){
        if(z<depth[p]-.000004)continue;
        depth[p]=z;pixels[p]=pack(r,g,b);
      }
    }
  }
  let frameId=0, foliageTime=0,windTick=-1,windPixels=null,windDepth=null;
  function renderMesh(mesh,matrices,work,vp,eye,sun,glassPass,wind=false,shadowOnly=false){
    if(!mesh)return;
    frameId++;
    const {points,normals,bones,colors,materials,indices,chunks,projected,stamp,world}=mesh;
    function project(id){
      if(stamp[id]===frameId)return;stamp[id]=frameId;
      const idx=id*3;let x=points[idx],y=points[idx+1],z=points[idx+2];
      if(matrices){
        const t=bones[id]*16,xx=x,yy=y;
        x=matrices[t]*xx+matrices[t+4]*yy+matrices[t+8]*z+matrices[t+12];
        y=matrices[t+1]*xx+matrices[t+5]*yy+matrices[t+9]*z+matrices[t+13];
        z=matrices[t+2]*xx+matrices[t+6]*yy+matrices[t+10]*z+matrices[t+14];
      }
      if(wind){
        const h=Math.min(1.4,Math.max(0,y*.21)),bend=h*h;
        const gust=Math.sin(foliageTime*1.24+x*.24+z*.17),twist=Math.sin(foliageTime*2.03+z*.76-x*.31);
        x+=bend*(.084*gust+.018*twist);z+=bend*(.032*gust+.016*twist);y-=bend*.009*gust*gust;
      }
      world[idx]=x;world[idx+1]=y;world[idx+2]=z;
      projected[idx]=vp[0]*x+vp[4]*y+vp[8]*z+vp[12];
      projected[idx+1]=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
      projected[idx+2]=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
    }
    function actorLight(id,mat){
      if(mesh.lightStamp[id]===frameId)return mesh.lightColor[id];
      mesh.lightStamp[id]=frameId;
      const i=id*3,m=bones[id]*16,n=mesh.vertexNormals,col=mesh.vertexColors;
      const x=n[i],y=n[i+1],z=n[i+2];
      let nx=matrices[m]*x+matrices[m+4]*y+matrices[m+8]*z,ny=matrices[m+1]*x+matrices[m+5]*y+matrices[m+9]*z,nz=matrices[m+2]*x+matrices[m+6]*y+matrices[m+10]*z;
      const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1);nx*=inv;ny*=inv;nz*=inv;
      const nl=nx*sun[0]+ny*sun[1]+nz*sun[2],skin=mat===8;
      const diffuse=skin?Math.max(0,(nl+.32)/1.32):Math.max(0,nl);
      const gain=(skin?.69:.68)+ny*.09+diffuse*(skin?.38:.42);
      let gloss=0;
      if(skin&&nl>0){
        let vx=eye[0]-world[i],vy=eye[1]-world[i+1],vz=eye[2]-world[i+2];
        const invV=1/Math.sqrt(vx*vx+vy*vy+vz*vz||1);
        vx=vx*invV+sun[0];vy=vy*invV+sun[1];vz=vz*invV+sun[2];
        const nh=Math.max(0,(vx*nx+vy*ny+vz*nz)/Math.sqrt(vx*vx+vy*vy+vz*vz||1));
        const s2=nh*nh,s4=s2*s2,s8=s4*s4;gloss=6*s8*s8;
      }
      const warm=skin?(1-diffuse)*2.4:0;
      const result=pack(col[i]*gain+warm+gloss,col[i+1]*(gain+.013)+gloss,col[i+2]*(gain+.027)+gloss);
      mesh.lightColor[id]=result;return result;
    }
    function renderClipped(a,b,c,color,alpha,shader){
      const input=[a,b,c],polygon=[];
      for(let j=0;j<3;j++){
        const i=input[j],k=input[(j+2)%3],w=projected[i+2],old=projected[k+2];
        if((w>=near)!==(old>=near)){
          const t=(near-old)/(w-old);
          polygon.push([projected[k]+(projected[i]-projected[k])*t,projected[k+1]+(projected[i+1]-projected[k+1])*t,near]);
        }
        if(w>=near)polygon.push([projected[i],projected[i+1],w]);
      }
      const v=polygon.map(([x,y,w])=>[(1+x/w)*width*.5,(1-y/w)*height*.5,1/w]);
      for(let i=1;i<v.length-1;i++)triangle(...v[0],...v[i],...v[i+1],color,alpha,shader);
    }
    const xLen=Math.hypot(vp[0],vp[4],vp[8]),yLen=Math.hypot(vp[1],vp[5],vp[9]);
    for(const chunk of chunks){
      if(!matrices){
        const x=chunk.center[0],y=chunk.center[1],z=chunk.center[2],r=chunk.radius;
        const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
        if(w+r<near||Math.abs(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])>w+r*(1+xLen)||Math.abs(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])>w+r*(1+yLen))continue;
      }
      for(let k=0;k<chunk.tri.length;k++){
        const ti=chunk.tri[k],t=ti*3,mat=materials[ti];
        if(mat===9&&work<.42||glassPass!==(mat===3))continue;
        const ia=indices[t],ib=indices[t+1],ic=indices[t+2];project(ia);project(ib);project(ic);
        const a=ia*3,b=ib*3,c=ic*3;
        const wa=projected[a+2],wb=projected[b+2],wc=projected[c+2];
        if(Math.max(wa,wb,wc)<near)continue;
        const xa=projected[a],xb=projected[b],xc=projected[c],ya=projected[a+1],yb=projected[b+1],yc=projected[c+1];
        if(xa>wa&&xb>wb&&xc>wc||xa<-wa&&xb<-wb&&xc<-wc||ya>wa&&yb>wb&&yc>wc||ya<-wa&&yb<-wb&&yc<-wc)continue;
        const clipped=Math.min(wa,wb,wc)<near;
        let ax,ay,bx,by,cx,cy;
        if(!clipped){
          ax=(1+xa/wa)*width*.5;bx=(1+xb/wb)*width*.5;cx=(1+xc/wc)*width*.5;
          ay=(1-ya/wa)*height*.5;by=(1-yb/wb)*height*.5;cy=(1-yc/wc)*height*.5;
          if(Math.floor(Math.max(ax,bx,cx)-.5)<Math.ceil(Math.min(ax,bx,cx)-.5)||
             Math.floor(Math.max(ay,by,cy)-.5)<Math.ceil(Math.min(ay,by,cy)-.5)||
             Math.abs((bx-ax)*(cy-ay)-(cx-ax)*(by-ay))<.14)continue;
        }
        if(shadowOnly){
          if(clipped)renderClipped(a,b,c,0xff40473e,2,false);
          else triangle(ax,ay,1/wa,bx,by,1/wb,cx,cy,1/wc,0xff40473e,2,false);
          continue;
        }
        if(!clipped&&matrices&&mesh.vertexNormals&&(mat===7||mat===8)&&Math.min(wa,wb,wc)<7){
          const pixelArea=Math.abs((bx-ax)*(cy-ay)-(cx-ax)*(by-ay))*.5;
          // One sampled vertex is sufficient when a face projects to one pixel.
          const aColor=actorLight(ia,mat);
          if(pixelArea<1.1)triangle(ax,ay,1/wa,bx,by,1/wb,cx,cy,1/wc,aColor,false,false);
          else actorTriangle(ax,ay,1/wa,bx,by,1/wb,cx,cy,1/wc,aColor,actorLight(ib,mat),actorLight(ic,mat));
          continue;
        }
        let nx=normals[t],ny=normals[t+1],nz=normals[t+2];
        if(matrices){const h=bones[ia]*16,x=nx,y=ny;nx=matrices[h]*x+matrices[h+4]*y+matrices[h+8]*nz;ny=matrices[h+1]*x+matrices[h+5]*y+matrices[h+9]*nz;nz=matrices[h+2]*x+matrices[h+6]*y+matrices[h+10]*nz}
        const lit=Math.max(0,nx*sun[0]+ny*sun[1]+nz*sun[2]),ambient=.70+ny*.095;
        const fog=Math.max(0,Math.min(.80,((wa+wb+wc)/3-30)*.006));
        const shade=mat===6?.99:ambient+lit*.40;
        const r=colors[t]*shade,g=colors[t+1]*(shade+.014),blue=colors[t+2]*(shade+.036);
        const col=pack(r+(192-r)*fog,g+(210-g)*fog,blue+(215-blue)*fog),alpha=mat===3;
        const shadeSurface=!matrices&&(mat<3||mat===4)&&Math.min(wa,wb,wc)<28;
        textureAxis=Math.abs(ny)>.72?1:Math.abs(nx)>.65?0:2;
        materialGrain=mat===2?woodGrain:mat===4?metalGrain:grain;
        if(shadeSurface){
          const paletteKey=(col&0xfefefe)+mat*0x1000000;
          let palette=palettes.get(paletteKey);
          if(!palette){
            const light=new Uint32Array(16),shaded=new Uint32Array(16);
            for(let m=0;m<16;m++){const v=(m-7.5)*(mat===1?1.35:mat===2?1.85:mat===4?.82:1.05);
              light[m]=pack(r+v,g+v,blue+v);shaded[m]=pack(r*.75+v,g*.80+v,blue*.85+v)}
            palette=[light,shaded];palettes.set(paletteKey,palette);
          }
          tones=palette[0];shadeTones=palette[1];
        }
        if(clipped)renderClipped(a,b,c,col,alpha,shadeSurface);
        else triangle(ax,ay,1/wa,bx,by,1/wb,cx,cy,1/wc,col,alpha,shadeSurface);
      }
    }
  }
  function contactShadow(bones,vp){
    const px=bones[12],pz=bones[14],y=.045;
    if(Math.abs(px-rayFrame.eye[0])+Math.abs(pz-rayFrame.eye[2])>35)return;
    const cmp=vp[3]*px+vp[7]*y+vp[11]*pz+vp[15];if(cmp<.5)return;
    function point(x,z){
      const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
      return [(1+(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/w)*width*.5,(1-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/w)*height*.5,1/w];
    }
    function joint(b,lx,ly,lz){
      const i=b*16,wY=bones[i+1]*lx+bones[i+5]*ly+bones[i+9]*lz+bones[i+13];
      return [bones[i]*lx+bones[i+4]*ly+bones[i+8]*lz+bones[i+12]-sx*wY,bones[i+2]*lx+bones[i+6]*ly+bones[i+10]*lz+bones[i+14]-sz*wY];
    }
    const ink=pack(34,50,48);
    function capsule(p,q,r){
      let dx=q[0]-p[0],dz=q[1]-p[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
      const center=point((p[0]+q[0])*.5,(p[1]+q[1])*.5),v=[];
      for(const which of [0,1])for(let k=0;k<=5;k++){
        const a=(k/5-.5+which)*Math.PI,h=which?p:q,ac=Math.cos(a)*r,as=Math.sin(a)*r;
        v.push(point(h[0]+dx*ac-dz*as,h[1]+dz*ac+dx*as));
      }
      for(let i=0;i<v.length;i++)triangle(...center,...v[i],...v[(i+1)%v.length],ink,2,false);
    }
    stampId++;
    const hand=i=>joint(i,0,0,0);
    capsule(joint(1,0,-.02,0),joint(1,0,.39,0),.145);
    capsule(joint(2,0,.10,0),joint(2,0,.23,0),.094);
    for(let s=0;s<2;s++){
      const a=3+s*3,l=9+s*3;
      capsule(hand(a),hand(a+1),.056);capsule(hand(a+1),joint(a+2,0,-.085,0),.043);
      capsule(hand(l),hand(l+1),.076);capsule(hand(l+1),hand(l+2),.055);
      capsule(joint(l+2,0,0,-.039),joint(l+2,0,0,.106),.05);
    }
  }
  function draw(f){
    const start=performance.now();
    const changed=!lastCamera||f.vp.some((v,i)=>Math.abs(v-lastCamera[i])>.00015);
    if(changed){stillSince=start;lastCamera=new Float32Array(f.vp)}
    const resting=start-stillSince>320;
    const scale=resting ? Math.min(canvas.width/f.width,canvas.height/f.height) : Math.min(1,Math.sqrt(budget/(f.width*f.height)));
    setup(Math.max(2,Math.round(f.width*scale)),Math.max(2,Math.round(f.height*scale)));
    const sun=f.sun||[-.54,.83,.44];
    bakeShadow(f);
    const aspect=width/height;
    rayFrame={eye:f.eye,rowX:new Float32Array(height),rowY:new Float32Array(height),rowZ:new Float32Array(height),
      xx:2*f.lens*aspect*f.right[0]/width,xy:2*f.lens*aspect*f.right[1]/width,xz:2*f.lens*aspect*f.right[2]/width};
    for(let j=0;j<height;j++){const yy=(1-(j+.5)*2/height)*f.lens,xx=(1/width-1)*f.lens*aspect;
      rayFrame.rowX[j]=f.forward[0]+yy*f.up[0]+xx*f.right[0];rayFrame.rowY[j]=f.forward[1]+yy*f.up[1]+xx*f.right[1];rayFrame.rowZ[j]=f.forward[2]+yy*f.up[2]+xx*f.right[2];
    }
    const staticChanged=cachedWidth!==width||cachedHeight!==height||cachedGeometryRoom!==f.room||!cachedVp||f.vp.some((v,i)=>Math.abs(v-cachedVp[i])>.00015);
    if(staticChanged){
      sky(f);depth.fill(0);
      for(const entry of f.staticMeshes){
        if(entry.wind||entry.roof&&entry.roof===f.room||entry.type==='glass')continue;
        renderMesh(entry.mesh,null,0,f.vp,f.eye,sun,false);
      }
      if(!cachedPixels||cachedPixels.length!==pixels.length){cachedPixels=new Uint32Array(pixels.length);cachedDepth=new Float32Array(pixels.length)}
      cachedPixels.set(pixels);cachedDepth.set(depth);
      cachedVp=new Float32Array(f.vp);cachedWidth=width;cachedHeight=height;cachedGeometryRoom=f.room;
    }
    // Reuse the rigid opaque pass while the canopy moves. Include the depth
    // layer so people remain correctly occluded by trunks and leaves.
    const tick=Math.floor((f.time||0)*20);
    const cachedWind=resting&&!staticChanged&&windTick===tick&&windPixels?.length===pixels.length;
    if(cachedWind){pixels.set(windPixels);depth.set(windDepth)}
    else {
      if(!staticChanged){pixels.set(cachedPixels);depth.set(cachedDepth)}
      foliageTime=(f.time||0);
      for(const entry of f.staticMeshes)if(entry.wind&&(!entry.roof||entry.roof!==f.room))
        renderMesh(entry.mesh,null,0,f.vp,f.eye,sun,false,true);
      if(resting){
        if(windPixels?.length!==pixels.length){windPixels=new Uint32Array(pixels.length);windDepth=new Float32Array(pixels.length)}
        windPixels.set(pixels);windDepth.set(depth);windTick=tick;
      }else windTick=-1;
    }
    for(const animal of f.animals||[]){
      const rig=animal.bones,flat=animal.mesh.shadowBones||=new Float32Array(rig.length);
      // Project the same posed silhouette onto the quay or the sea surface.
      const plane=rig[14]-sz*rig[13]>19.1?-.925:.055;
      stampId++;
      for(let i=0;i<rig.length;i+=16){
        for(let j=0;j<16;j+=4){
          const offset=i+j;
          flat[offset]=rig[offset]-sx*rig[offset+1];flat[offset+2]=rig[offset+2]-sz*rig[offset+1];
        }
        flat[i+12]+=sx*plane;flat[i+13]=plane;flat[i+14]+=sz*plane;flat[i+15]=1;
      }
      renderMesh(animal.mesh,flat,0,f.vp,f.eye,sun,false,false,true);
      renderMesh(animal.mesh,rig,0,f.vp,f.eye,sun,false);
    }
    for(const a of f.actors){if(a){contactShadow(a.bones,f.vp);renderMesh(a.mesh,a.bones,a.work||0,f.vp,f.eye,sun,false)}}
    for(const a of f.doors)if(a)renderMesh(a.mesh,a.bones,1,f.vp,f.eye,sun,false);
    for(const a of f.doors)if(a)renderMesh(a.mesh,a.bones,1,f.vp,f.eye,sun,true);
    for(const entry of f.staticMeshes){
      if(entry.roof&&entry.roof===f.room||entry.type!=='glass')continue;
      renderMesh(entry.mesh,null,0,f.vp,f.eye,sun,true);
    }
    paint.putImageData(image,0,0);
    if(output!==canvas&&(output.width!==canvas.width||output.height!==canvas.height)){output.width=canvas.width;output.height=canvas.height}
    ctx.imageSmoothingEnabled=true;ctx.drawImage(buffer,0,0,output.width,output.height);
    if(!resting&&staticChanged){elapsed+=performance.now()-start;measurements++;}
    if(measurements===16){const avg=elapsed/measurements;
      if(avg>42)budget=Math.max(150000,budget*.76);else if(avg<18)budget=Math.min(820000,budget*1.14);
      elapsed=0;measurements=0;
    }
  }
  return {upload,draw,dispose(){if(output!==canvas)output.remove();meshList.length=0;buffer.width=buffer.height=1;image=pixels=depth=null}};
};
