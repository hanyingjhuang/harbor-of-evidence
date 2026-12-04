// Light and weather over 汐尾村, driven by the village clock. Each day draws its weather from the
// save's seed, so a playthrough has its own run of clear, hazy, overcast and drizzly days.
(function(root){
'use strict';
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Key times of day (minutes): sky top, horizon, sun color, sun strength, ambient strength, darkness.
const keys=[
  [0,     '#050814','#0f1526','#6f80b0',.05,.055,1],
  [4.9*60,'#070c1c','#151c33','#7686b4',.05,.06,1],
  [5.6*60,'#25365c','#b9876c','#e7a273',.30,.30,.65],
  [6.4*60,'#5a7fae','#f0bf95','#ffc896',.72,.58,.12],
  [8.5*60,'#4f8ccc','#d3e1e6','#fff0d8',1.0,.86,0],
  [12.5*60,'#468ad0','#cfe0e8','#fff6e6',.98,.86,0],
  [16*60, '#5189c6','#e3dccb','#ffe5c0',.98,.86,0],
  [17.6*60,'#5b78aa','#f3b37a','#ffb26c',.78,.70,0],
  [18.5*60,'#36457a','#e88458','#ff8a4e',.42,.50,.25],
  [19.2*60,'#1a2249','#6a4d68','#b07e72',.12,.2,.7],
  [20.2*60,'#0a1029','#1d2340','#7686b4',.06,.08,.95],
  [24*60, '#050814','#0f1526','#6f80b0',.05,.055,1]
].map(([t,top,hor,sun,s,a,n])=>({t,top:hex(top),hor:hex(hor),sun:hex(sun),s,a,n}));
function at(min){
  const m=((min%1440)+1440)%1440;
  let i=0;while(i<keys.length-2&&keys[i+1].t<=m)i++;
  const a=keys[i],b=keys[i+1],t=clamp((m-a.t)/Math.max(1,b.t-a.t),0,1),e=t*t*(3-2*t);
  return {top:mix(a.top,b.top,e),hor:mix(a.hor,b.hor,e),sun:mix(a.sun,b.sun,e),s:a.s+(b.s-a.s)*e,a:a.a+(b.a-a.a)*e,n:a.n+(b.n-a.n)*e};
}
// Weather for a day: [cloud cover, haze, sunlight kept, rain hours or null, morning sea fog].
const kinds={
  clear:{cloud:.34,haze:.0035,sun:1,rain:null,fog:0},
  fair:{cloud:.5,haze:.0045,sun:.92,rain:null,fog:.4},
  haze:{cloud:.42,haze:.0105,sun:.74,rain:null,fog:.7},
  overcast:{cloud:.86,haze:.0075,sun:.34,rain:null,fog:.2},
  drizzle:{cloud:.95,haze:.012,sun:.22,rain:[13.5,17.2],fog:.3}
};
function weather(day,seed){
  if(day<=1)return 'fair';
  const h=(Math.imul((seed>>>0)^(day*2654435761),2246822507)>>>0)%100;
  return h<34?'clear':h<60?'fair':h<74?'haze':h<88?'overcast':'drizzle';
}
root.villageWeather=()=>weather(root.villageDay?.()??1,root.villageSeed?.()??1);
root.villageAtmosphere=function(){
  const min=root.villageClockMinutes?.()??(10*60),day=root.villageDay?.()??1,w=kinds[root.villageWeather()],c=at(min),hour=min/60;
  // The sun crosses east to west between 06:00 and 18:40; at night a faint moon lights from high south-west.
  const f=clamp((min-6*60)/(12.66*60),0,1),arc=Math.PI*f,elev=Math.sin(arc);
  const sunUp=min>5.8*60&&min<18.9*60;
  const sun=sunUp?[Math.cos(arc)*.86,Math.max(.07,elev)*1.02,.42]:[-.35,.78,.52];
  const rainy=w.rain&&hour>=w.rain[0]&&hour<w.rain[1]?clamp(Math.min(hour-w.rain[0],w.rain[1]-hour)*3,0,1):0;
  const sunKeep=w.sun*(1-.55*rainy);
  const grey=[.62,.65,.67],overcast=clamp((w.cloud-.5)*1.6,0,1)*(1-c.n*.7);
  const top=mix(c.top,mix(grey,c.top,.35).map(v=>v*(.45+.55*c.a)),overcast*.8);
  const hor=mix(c.hor,mix(grey,c.hor,.4).map(v=>v*(.5+.5*c.a)),overcast*.75);
  const morningFog=w.fog*clamp((8.6-hour)/2.2,0,1)*clamp((hour-4.5)/1.2,0,1);
  const fog=w.haze+morningFog*.03+rainy*.016;
  const sunColor=c.sun.map(v=>v*c.s*sunKeep*(sunUp?1:.55));
  const amb=(c.a*(1-.18*overcast)+.08*overcast*(1-c.n))*(1-.3*rainy);
  return {
    sun,sunColor,top,hor,air:mix(mix(hor,[.62,.66,.68],clamp(morningFog,0,1)*(1-c.n)),[.40,.44,.47],rainy*.7*(1-c.n)),
    ambUp:mix(top,[.72,.78,.86],.45).map(v=>v*amb),ambDown:mix([.34,.30,.25],hor,.2).map(v=>v*amb*.9),
    cloud:clamp(w.cloud+rainy*.1,0,1),fog,fogStart:morningFog>.2||rainy>.2?12:30,night:c.n,wet:Math.max(rainy,w.rain&&hour>=w.rain[1]?clamp(1-(hour-w.rain[1])/2.5,0,1):0),rain:rainy,
    kind:root.villageWeather(),day
  };
};
// Kept for callers that only need the sun.
root.villageSun=()=>root.villageAtmosphere().sun;
})(typeof window!=='undefined'?window:globalThis);
