// A navigable, keyboard-accessible representation of the same harbour and case stations.
window.startHarborFallback = function startHarborFallback(canvas, stations, visit, caseId) {
  const root = document.createElement('main');
  root.id = 'harbor-accessible-world';
  root.setAttribute('aria-label', '步行探索');
  const css = document.createElement('style');
  css.textContent = `
    #harbor-accessible-world{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;padding:clamp(72px,12vh,125px) max(5vw,16px) 3rem;background:#123f42;color:#f6f3e9}
    #harbor-accessible-world article{margin:auto;max-width:850px;padding:clamp(20px,4vw,48px);background:#fbf8ee;color:#193c37;border:1px solid #98b8aa;border-radius:12px}
    #harbor-accessible-world h2{font-size:clamp(25px,4vw,38px);margin:.4em 0}
    #harbor-accessible-world h3{font-size:1rem;margin:1.3em 0 .4em}
    #harbor-accessible-world nav{display:flex;flex-wrap:wrap;gap:8px}
    #harbor-accessible-world button{margin:0;border:1px solid #a8bfb2;background:#fffdf6;border-radius:.45em;padding:.65em 1em;color:#1b4541;text-align:start}
    #harbor-accessible-world button:hover{background:#e1ece5}
    #harbor-accessible-world button:focus-visible{outline:3px solid #a75e27;outline-offset:2px}
    #harbor-accessible-world h2:focus{outline:none}
    #harbor-accessible-world .interact{background:#215b56;color:white}
    #harbor-accessible-world .interact:hover{background:#193f3c}
    #harbor-accessible-world .path{font-size:.95rem;color:#3b635a;margin:0}
    #harbor-accessible-world ~ header{z-index:1}
  `;
  const article = document.createElement('article');
  root.append(css, article);
  canvas.after(root);
  const concealed = [canvas, document.getElementById('hint')].filter(Boolean);
  const oldDisplay = concealed.map(element => element.style.display);
  concealed.forEach(element => { element.style.display = 'none'; });

  const theme=caseId&&window.getHarborTheme?.(caseId);
  const layout=caseId&&window.harborQuestSetup?.(caseId);
  const sites = theme?{plaza:{name:layout?.name||theme.name,scene:'選擇要前往的地點。',stations:[],exits:stations.map((_,i)=>String(i))}}:fallbackLocations();
  if(theme)stations.forEach((s,i)=>{sites[i]={name:s.place||s.name,scene:s.type==='item'?s.name:s.name+'在這裡。',stations:[i],exits:['plaza']}});
  let location = 'plaza';
  function element(tag, text, parent = article) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function action(parent, label, fn, interactive) {
    const node = element('button', label, parent);
    node.type = 'button';
    if (interactive) node.className = 'interact';
    node.onclick = fn;
  }
  function navigation(label) {
    element('h3', label);
    const nav = element('nav', '');
    nav.setAttribute('aria-label', label);
    return nav;
  }
  function render(focus = true, arrival = '') {
    const site = sites[location];
    article.replaceChildren();
    const path = element('p', arrival || '步行探索');
    path.className = 'path';
    const heading = element('h2', site.name);
    heading.tabIndex = -1;
    element('p', site.scene);
    if (site.stations.length) {
      const nav = navigation('這裡可以調查');
      for (const i of site.stations) {
        const station = stations[i];
        if (station) action(nav, (station.type === 'item' ? '查看' : '找') + ' · ' + station.name, () => visit(i), true);
      }
    }
    const routes = navigation('可步行前往');
    for (const dest of site.exits) {
      action(routes, sites[dest].name, () => {
        const from = site.name;
        location = dest;
        render(true, '從' + from + '步行至' + sites[dest].name);
      });
    }
    if (focus) heading.focus({preventScroll:true});
    root.scrollTop = 0;
  }
  function go(index) {
    const destination = Object.keys(sites).find(id => sites[id].stations.includes(index));
    if (!destination || !stations[index]) return;
    location = destination;
    render(true, '已抵達' + sites[destination].name);
    visit(index);
  }
  render(false);
  return {
    go,
    camera() {},
    stop() {
      root.remove();
      concealed.forEach((element, i) => { element.style.display = oldDisplay[i]; });
    }
  };
};

function fallbackLocations() {
  return {
    plaza: {name:'港區廣場',scene:'海風從岸邊吹過來。西側是門診，東側是分子研究室。沿廣場步道也能走到露天檔案站與港邊露臺。',stations:[],exits:['clinic','lab','records','hall']},
    clinic: {name:'門診入口',scene:'走近西側入口，玻璃門自動打開。走進去可以到候談區或會談室。',stations:[],exits:['waiting','consult','plaza']},
    waiting: {name:'候談區',scene:'窗邊有人低頭翻閱紙袋裡的資料。靠門的走道通回門診入口。',stations:[0],exits:['clinic']},
    consult: {name:'會談室',scene:'桌上攤著資料，有人把散開的頁面按日期排好。談完可以沿原路回到入口。',stations:[1],exits:['clinic']},
    lab: {name:'分子研究室入口',scene:'走近東側入口，自動門往兩邊滑開。裡面有研究工作檯和資料分析工作站。',stations:[],exits:['bench','analysis','plaza']},
    bench: {name:'研究室',scene:'工作檯前的人剛從顯微鏡抬起頭，伸手拿了一張紀錄紙。',stations:[2],exits:['lab']},
    records: {name:'露天檔案站',scene:'廣場西邊的資料櫃收著這次調查的紀錄，走近即可調閱。',stations:[3],exits:['plaza']},
    analysis: {name:'分析室',scene:'工作台備妥這次調查的資料，可以坐下來比對證據。',stations:[4],exits:['lab']},
    hall: {name:'港邊露臺',scene:'循步道來到面海的露臺。有人沿著欄杆散步，手上的文件夾被海風吹開了一角。',stations:[5],exits:['plaza']}
  };
}
