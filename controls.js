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
    hint.textContent = available ? '' : (coarse.matches ? '輕點地面行走，輕點人物交談' : '點地面行走 · 點人物或物件互動 · 空白鍵跳躍');
    verb.textContent = available ? verbs[current] : '';
    hud.classList.toggle('can-act',available);
  }
  window.harborHint = type => {
    const next = Object.hasOwn(verbs,type) ? type : 'walk';
    if(current !== next) { current=next; refresh(); }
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
      ['環視','在右半部拖曳。雙指開合可拉近或拉遠。'],
      ['交談與查看','輕點人物或放在桌上、架上的東西。走近後也可用畫面下方的動作鍵。'],
      ['進出建築','輕點門，或直接走到門前，再穿過門口。'],
      ['時間','村子裡的人照自己的作息走動。找不到人時，點「歇一下」等一等。'],
      ['手記','點「調查手記」看委託、線索、認識的人和身上的東西。進度會自動儲存。']
    ] : [
      ['行走','點地面，或使用 WASD、方向鍵。按空白鍵跳躍。'],
      ['身體動作','按住 Shift 奔跑。靠近座椅按 Z 坐下或起身，靠近梯子按 C 攀爬。靠近動物按 E 互動。'],
      ['環視','行走時視角會跟上你。按住地面拖曳可環視，滾輪可縮放。'],
      ['交談與查看','點人物或放在桌上、架上的東西。走近後也可按 E，或點畫面下方的動作鍵。'],
      ['進出建築','點門，或直接走到門前，再穿過門口。'],
      ['時間','村子裡的人照自己的作息走動。找不到人時，點「歇一下」等一等。'],
      ['手記','點「調查手記」看委託、線索、認識的人和身上的東西。進度會自動儲存。']
    ];
    const dl = document.createElement('dl');dl.className='guide-controls';
    rows.forEach(([term,description])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=term;dd.textContent=description;dl.append(dt,dd)});
    body.append(close,heading,dl);if(!panel.open)panel.showModal();close.focus();
  };
  coarse.addEventListener?.('change',refresh);
  refresh();
})();
