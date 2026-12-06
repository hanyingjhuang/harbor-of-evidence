// Execute in an empty browser profile at ?intern. Exercise native dialogue
// callbacks without waiting for the player to walk between tests.
() => {
 const v=window.villageDebug, state=()=>JSON.parse(localStorage.getItem('xiwei.intern.v1'));
 const visit=k=>v.visit(v.V.people.findIndex(p=>p.intern===k));
 function click(s){
   const b=[...document.querySelectorAll('#body button')].find(x=>x.textContent.startsWith(s));
   if(!b)throw Error(s+' missing, '+document.getElementById('body').textContent.slice(0,190));b.click();
 }
 for(const d of harborStudies)for(let t=0;t<2;t++){
   if(t)click('重玩另一組');
   visit(d.id+'a');click('聽完委託');visit(d.mentor);click('我想先');
   const r=()=>state().runs[d.id];
   visit(d.id+'b');click('記下時間');
   if(t){visit(d.libraryKey);click(d.g[2]);}
   visit(d.hospital);click(d.card[d.id==='M07'&&r().alt?5:3]);
   if(!t){click('請館員');visit(d.libraryKey);click(d.g[2]);}
   visit('lab');click(d.choices[t?0:2]);click('預期支持');
   if(t){click('換一種');click(d.choices[2]);click('尚無法');}
   if(r().alt){visit(d.hospital);click('核對原始');}
   if(t){visit(d.mentor);click(d.card[11]);visit(d.hospital);click('核對原始');}
   visit(d.mentor);click(d.g[r().alt?7:6]);visit(d.id+'a');click('我的判斷');visit(d.mentor);click(d.final[0]);click('提交有條件');
   if(!r().closed||r().time!==(t?15+Number(d.extra[3]):13)+(r().alt?Number(d.extra[4]):0))throw Error(JSON.stringify(r()));
 }
 return state().history.length;
}
