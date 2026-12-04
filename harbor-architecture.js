// Cross sections are measured from the roof deck in meters. Each research
// building retains its clear interior span and continuous waterproof base.
(() => {
  const profiles = {
    '11287972':{form:'monitor',bays:3,rise:1.22,sun:[-.65,.95,.38]},
    '30209399':{form:'gable',bays:2,rise:1.46,sun:[.53,.92,.62]},
    '5279523':{form:'barrel',bays:1,rise:1.82,sun:[-.37,.80,.74]},
    '28445469':{form:'tooth',bays:4,rise:.95,sun:[.88,.75,.38]},
    '28596308':{form:'monitor',bays:2,rise:1.49,sun:[-.56,1.14,.44]},
    '24265155':{form:'barrel',bays:3,rise:1.21,sun:[-.88,.78,.34]},
    '22397650':{form:'tooth',bays:3,rise:1.47,sun:[-.57,.91,.62]},
    '22722843':{form:'gable',bays:1,rise:2.12,sun:[.94,.94,.48]},
    '27811275':{form:'monitor',bays:1,rise:1.65,sun:[-.73,.69,.68]},
    '29180633':{form:'barrel',bays:2,rise:1.52,sun:[.74,.86,.53]},
    '19073976':{form:'gable',bays:3,rise:1.15,sun:[-.34,.77,.84]},
    '21399628':{form:'tooth',bays:5,rise:1.12,sun:[.49,1.21,.71]},
    '40738104':{form:'monitor',bays:4,rise:1.10,sun:[-.85,.95,.30]}
  };
  window.harborDaylight=id=>profiles[id]?.sun||[-.54,.83,.44];
  window.harborRoof=(api,id,x,z,width,depth,theme)=>{
    const cfg=profiles[api.caseId];
    if(!cfg||!theme)return;
    const metal={material:'metal',roof:id},stone={material:'stone',roof:id};
    const base=4.21,front=z+depth*.45,rear=z-depth*.45;
    const sections={
      monitor:[[0,0],[.29,.16],[.29,.82],[.5,1],[.71,.82],[.71,.16],[1,0]],
      gable:[[0,0],[.5,1],[1,0]],tooth:[[0,0],[.76,1],[1,0]],
      barrel:Array.from({length:11},(_,i)=>[i/10,Math.sin(i*Math.PI/10)])
    };
    const span=(width-.32)/cfg.bays;
    const quad=(a,b,c,d,col,opt)=>api.mesh([...a,...b,...c,...d],[0,1,2,0,2,3],col,opt);
    for(let bay=0;bay<cfg.bays;bay++){
      const left=x-width/2+.16+span*bay;
      const profile=sections[cfg.form].map(([f,h])=>[left+f*span,base+h*cfg.rise]);
      for(let i=1;i<profile.length;i++){
        const [ax,ay]=profile[i-1],[bx,by]=profile[i];
        quad([ax,ay,front],[bx,by,front],[bx,by,rear],[ax,ay,rear],theme.dark,metal);
        for(const end of [front,rear]){
          const high=Math.max(ay,by);
          if(high<=base+.01)continue;
          quad([ax,base,end],[bx,base,end],[bx,by,end],[ax,ay,end],theme.light,stone);
          quad([ax,ay-.08,end+.012],[bx,by-.08,end+.012],[bx,by,end+.012],[ax,ay,end+.012],theme.metal,metal);
        }
        // Standing seams follow the slope and lead rain toward each valley.
        for(let dz=rear+.46;dz<front;dz+=.7){
          quad([ax,ay+.017,dz],[bx,by+.017,dz],[bx,by+.017,dz-.025],[ax,ay+.017,dz-.025],theme.metal,metal);
        }
      }
      const center=left+span*.5;
      const ventWidth=Math.min(2.1,span*.38);
      for(let k=0;k<4;k++)api.box(center,base+.20+k*.08,front+.025,ventWidth,.036,.05,theme.dark,metal);
    }
  };
})();
