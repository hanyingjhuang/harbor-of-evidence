// Fixed controls describe the available action. World objects carry no HUD nameplates.
(() => {
  const hud = document.getElementById('hint');
  const action = document.getElementById('act');
  const verb = document.getElementById('actWord');
  const hint = document.getElementById('walkHint');
  const guide = document.getElementById('guide');
  const panel = document.getElementById('panel');
  const body = document.getElementById('body');
  const coarse = window.matchMedia('(pointer: coarse)');
  const verbs = {person:'交談',item:'查看',door:'穿過門口',seat:'坐下',stand:'起身',climb:'往上爬',descend:'往下爬',animal:'觀察動物',secret:'仔細看看'};
  let current = 'walk';
  function refresh() {
    const available = Boolean(verbs[current]);
    action.hidden = !available;
    action.querySelector('kbd').hidden = coarse.matches;
    hint.textContent = available ? '' : (coarse.matches ? '輕點地面行走，輕點人物交談，輕點地圖前往' : '點地面行走 · 點地圖前往 · 點人物或物件互動 · 空白鍵跳躍');
    verb.textContent = available ? (label || verbs[current]) : '';
    hud.classList.toggle('can-act',available);
  }
  let label = '';
  window.harborHint = (type, word = '') => {
    const next = Object.hasOwn(verbs,type) ? type : 'walk';
    if(current !== next || label !== word) { current=next; label=word; refresh(); }
  };
  const run=document.getElementById('run');
  window.harborRunState=active=>{run.setAttribute('aria-pressed',String(active));run.textContent=active?'慢走':'跑步'};
  run.onclick=()=>window.harborRun?.(run.getAttribute('aria-pressed')!=='true');
  window.resetMovementControls=()=>{run.setAttribute('aria-pressed','false');run.textContent='跑步';current='walk';refresh()};
  action.onclick = () => window.harborInteract?.();
  guide.onclick = () => {
    panel.classList.remove('catalog','conversation');
    body.replaceChildren();
    const close = document.createElement('button');
    close.className = 'close'; close.textContent = '×'; close.setAttribute('aria-label','返回探索');
    close.onclick = () => panel.close();
    const heading = document.createElement('h2'); heading.textContent = '探索操作';
    const rows = coarse.matches ? [
      ['行走','輕點地面，或在畫面左半部拖曳。點「跳躍」可起跳。'],
      ['身體動作','點「跑步」切換步速。走近椅子、梯子或小動物，再點動作鍵。'],
      ['環視','在右半部拖曳。雙指開合可拉近或拉遠。點上方的「自動視角」，依序換成第一人稱、俯視和上帝視角。'],
      ['交談與查看','輕點人物或放在桌上、架上的東西。走近後也可用畫面下方的動作鍵。走開或點旁邊空白處，就結束對話。'],
      ['進出建築','輕點門，或直接走到門前，再穿過門口。'],
      ['線索','左上角的地圖標出能推進調查的人和東西，點一下就打開整張地圖。點地圖上任何一處，就會自己走過去。地圖下方列出每件事下一步可以找誰。有消息的村民也會主動走過來找你。'],
      ['手記','點「調查手記」看委託、線索、認識的人和身上的東西。進度會自動儲存。']
    ] : [
      ['行走','點地面，或使用 WASD、方向鍵。按空白鍵跳躍；點擋在前面的矮欄杆或箱子，就會翻過去。從高處落下會跌痛，走一段路才回得來。'],
      ['身體動作','按住 Shift 奔跑。靠近座椅按 Z 坐下或起身，靠近梯子按 C 攀爬。靠近動物按 E 互動。'],
      ['環視','按住畫面拖曳可環視，滾輪可縮放。視角只在你拖曳時轉動。按 V 或點上方的「自動視角」，依序換成第一人稱、俯視和上帝視角。'],
      ['交談與查看','點人物或放在桌上、架上的東西。走近後也可按 E，或點畫面下方的動作鍵。數字鍵 1 到 9 選回答，走開就結束對話。'],
      ['進出建築','點門，或直接走到門前，再穿過門口。'],
      ['線索','左上角的地圖標出能推進調查的人和東西，點一下或按 M 打開整張地圖。點地圖上任何一處，就會自己走過去。地圖下方列出每件事下一步可以找誰。有消息的村民也會主動走過來找你。'],
      ['手記','點「調查手記」看委託、線索、認識的人和身上的東西。進度會自動儲存。']
    ];
    const dl = document.createElement('dl');dl.className='guide-controls';
    rows.forEach(([term,description])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=term;dd.textContent=description;dl.append(dt,dd)});
    body.append(close,heading,dl);if(!panel.open)panel.showModal();close.focus();
  };
  coarse.addEventListener?.('change',refresh);
  refresh();
})();
