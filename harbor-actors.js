// Research props are built once in hand-local coordinates, in meters.
// The renderer hides this material when the owner's hands are no longer at work.
window.harborActorProp = function harborActorProp(writer, index, player, caseId) {
  if (player) return;
  const left = {bone: 5, material: 'prop'};
  const right = {bone: 8, material: 'prop'};
  const {box, mesh, cone} = writer;
  function patch(points, color, hand = left) {
    const triangles = [];
    for (let j = 1; j + 1 < points.length; j++) triangles.push(0, j, j + 1);
    mesh(points.flat(), triangles, color, hand);
  }
  function roundedCard(x, y, z, width, height, radius, color, hand = left) {
    const pts = [];
    for (let c = 0; c < 4; c++) {
      const a = c * Math.PI / 2;
      const dx = Math.cos(a + Math.PI / 4) > 0 ? 1 : -1;
      const dy = Math.sin(a + Math.PI / 4) > 0 ? 1 : -1;
      for (let i = 0; i <= 4; i++) {
        const angle = a + i * Math.PI / 8;
        pts.push([x + dx * (width / 2 - radius) + radius * Math.cos(angle),
          y + dy * (height / 2 - radius) + radius * Math.sin(angle), z]);
      }
    }
    patch(pts, color, hand);
  }
  function prism(a, b, radius, tipRadius, color, hand) {
    const d = b.map((n, j) => n - a[j]);
    const len = Math.hypot(...d);
    const axis = d.map(n => n / len);
    const side = Math.abs(axis[1]) < .9 ? [axis[2], 0, -axis[0]] : [0, -axis[2], axis[1]];
    const unit = side.map(n => n / Math.hypot(...side));
    const cross = [axis[1]*unit[2]-axis[2]*unit[1], axis[2]*unit[0]-axis[0]*unit[2], axis[0]*unit[1]-axis[1]*unit[0]];
    const vertices = [], indices = [], segments = 12;
    for (const [origin, r] of [[a, radius], [b, tipRadius]]) {
      for (let i = 0; i < segments; i++) {
        const angle = i * 2 * Math.PI / segments;
        vertices.push(...origin.map((n, j) => n + r * (unit[j]*Math.cos(angle)+cross[j]*Math.sin(angle))));
      }
    }
    for (let i = 0; i < segments; i++) {
      const j = (i+1) % segments;
      indices.push(i,j,i+segments,j,j+segments,i+segments);
    }
    mesh(vertices, indices, color, hand);
  }
  function pen() {
    const ink = '#324d56';
    prism([.026,-.011,.033],[-.021,-.123,.055],.006,.005,ink,right);
    prism([-.021,-.123,.055],[-.026,-.137,.058],.005,.0006,'#b9b7aa',right);
    prism([.019,-.023,.039],[.009,-.052,.046],.002,.002,'#c3b99f',right);
  }
  const theme=caseId&&window.getHarborTheme?.(caseId);
  if(index===2 && theme){
    const frame=theme.dark,label='#f1ecdb',silver='#a3a6a1';
    const panel=(w,h,c)=>{box(.035,-.073,.028,w,h,.008,c,left);box(.035,-.073,.033,w*.88,h*.87,.002,label,left)};
    function tube(x,y,z,size,cap){
      const opts={...left,segments:16};
      cone(x,y,z,.009,.009,size,'#b3c6bb',opts);
      cone(x,y-size*.44,z,.005,.009,.012,'#ba9874',opts);
      cone(x,y+size*.5,z,.011,.011,.015,cap,opts);
    }
    function lens(x,y,r){
      const a=[],indices=[];
      for(let i=0;i<32;i++){const t=i*Math.PI/16;
        for(const radius of [r,r*.76])a.push(x+radius*Math.cos(t),y+radius*Math.sin(t),.048);
        const j=(i+1)%32;indices.push(2*i,2*j,2*i+1,2*j,2*j+1,2*i+1)}
      mesh(a,indices,silver,left);
    }
    function slide(x,y,c){box(x,y,.055,.028,.070,.002,'#c3d2cc',left);box(x,y+.025,.057,.027,.016,.002,label,left);box(x,y-.003,.057,.012,.017,.001,c,left)}
    switch(theme.key){
      case 'cyto':panel(.13,.12,frame);for(let i=0;i<3;i++)slide(i*.035,-.083,'#847992');break;
      case 'helix':panel(.13,.085,frame);for(let col=0;col<8;col++)for(let row=0;row<5;row++)cone(-.016+col*.014,-.10+row*.013,.038,.004,.004,.006,'#7f8997',left);break;
      case 'eye':lens(.027,-.082,.039);prism([-.01,-.08,.048],[-.05,-.11,.048],.004,.005,frame,left);lens(.094,-.082,.030);break;
      case 'lungs':panel(.14,.19,frame);for(let i=0;i<6;i++){const x=.003+(i%2)*.063,y=-.025-Math.floor(i/2)*.046;box(x,y,.038,.055,.040,.002,'#353e42',left);lens(x,y,.012)}break;
      case 'renal':panel(.11,.075,'#d7bfa4');for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(.004+i*.014,-.092+j*.013,.039,.009,.006,.001,'#746052',left);break;
      case 'plasma':tube(.002,-.068,.028,.090,'#9e8aab');tube(.038,-.064,.027,.086,'#9e8aab');break;
      case 'repair':panel(.14,.095,frame);for(let i=0;i<4;i++)slide(-.016+i*.033,-.077,['#ac876d','#bda084','#937763','#c8b6a3'][i]);break;
      case 'skin':lens(.032,-.068,.032);prism([.032,-.088,.050],[.032,-.170,.035],.018,.013,frame,left);box(.032,-.14,.049,.014,.012,.004,silver,left);break;
      case 'spectrum':panel(.105,.14,frame);for(let i=0;i<6;i++)box(.034,-.034-i*.012,.039,.06,.003,.003,'#808c81',left);tube(.086,-.08,.02,.062,'#a89066');break;
      case 'eco':panel(.075,.098,frame);box(.034,-.055,.036,.055,.031,.003,'#789998',left);for(let j=0;j<3;j++)box(.015+j*.018,-.091,.038,.011,.010,.003,silver,left);break;
      case 'clock':panel(.13,.18,'#a9875b');for(let i=0;i<5;i++)box(.026,-.019-i*.026,.038,.079,.003,.001,'#a3988a',left);box(.084,-.023,.038,.018,.026,.002,'#8a5f59',left);break;
      case 'nuclei':tube(.018,-.066,.028,.045,'#8985a1');tube(.055,-.064,.028,.045,'#7b9d99');prism([.01,-.015,.031],[-.012,-.135,.055],.006,.001,silver,right);break;
      case 'yeast':cone(.033,-.056,.032,.045,.045,.012,'#d7c6a1',{...left,segments:30});for(let i=0;i<14;i++){const a=i*2.399,r=.008*Math.sqrt(i);cone(.033+Math.cos(a)*r,-.049,.032+Math.sin(a)*r,.002,.002,.002,label,left)}break;
    }
    return;
  }
  if (index === 0) {
    // Bifolium held open by its lower edge. The two leaves meet at a shallow fold.
    for (const [a,b,h1,h2] of [[-.012,.061,.036,.023],[.061,.140,.023,.042]]) {
      patch([[a,-.158,h1],[b,-.147,h2],[b,-.020,h2],[a,-.025,h1]],theme?.accent||'#5d837e');
      patch([[a+.003,-.153,h1+.001],[b-.002,-.144,h2+.001],[b-.002,-.024,h2+.001],[a+.003,-.029,h1+.001]],'#f0ebd7');
      for (let r=0;r<5;r++) {
        const y=-.057-r*.014;
        const l=a+.010, rr=b-(r===4?.023:.009);
        const depth=x=>h1+(x-a)/(b-a)*(h2-h1)+.002;
        patch([[l,y,depth(l)],[l,y-.002,depth(l)],[rr,y-.002,depth(rr)],[rr,y,depth(rr)]],r===0?'#708e84':'#a7aa96');
      }
    }
  } else if (index === 1 || index === 5) {
    const x = .075, y = -.093;
    if (index === 1) {
      box(x,y,.025,.188,.218,.010,'#394a50',left);
      roundedCard(x,y,.031,.184,.213,.009,'#475d62');
      roundedCard(x,y,.032,.169,.195,.005,'#c7d7d1');
      roundedCard(x,y+.080,.033,.157,.016,.003,theme?.accent||'#527d80');
      for(let r=0;r<3;r++) {
        const yy=y+.044-r*.041;
        box(x-.050,yy,.034,.042,.005,.001,'#73918d',left);
        box(x+.018,yy-.012,.034,.096,.002,.001,'#97aaa3',left);
      }
    } else {
      box(x,y,.025,.178,.227,.009,'#926f4c',left);
      roundedCard(x,y-.003,.031,.165,.209,.002,'#eae5cf');
      box(x,y+.100,.038,.068,.019,.008,'#898d86',left);
      for(let r=0;r<7;r++)
        box(x-.007,y+.059-r*.017,.033,r%3===2?.089:.129,.002,.001,'#9da79d',left);
    }
    pen();
  } else if (index === 2) {
    // Sealed archival specimen container and a handheld inspection lens.
    const opts = {...left,segments:20};
    cone(0,-.059,.024,.015,.015,.064,'#b1c3ba',opts);
    cone(0,-.044,.024,.0155,.0155,.023,'#e8e1c8',opts);
    cone(0,-.019,.024,.017,.017,.015,'#516c68',opts);
    prism([.002,-.091,.028],[-.007,-.161,.034],.007,.005,'#685a47',right);
    const outer = [], inner = [], ids = [], cx=-.010, cy=-.193, cz=.035;
    for(let i=0;i<28;i++) {
      const a=2*Math.PI*i/28;
      outer.push(cx+.040*Math.cos(a),cy+.040*Math.sin(a),cz);
      inner.push(cx+.034*Math.cos(a),cy+.034*Math.sin(a),cz);
      const j=(i+1)%28;
      ids.push(i,j,i+28,j,j+28,i+28);
    }
    mesh(outer.concat(inner),ids,'#ad9876',right);
    // Small highlights preserve the transparent sightline through the lens.
    patch([[cx-.012,cy+.029,cz],[cx-.022,cy+.023,cz],[cx-.026,cy+.015,cz]],'#c5dedb',right);
  }
};
