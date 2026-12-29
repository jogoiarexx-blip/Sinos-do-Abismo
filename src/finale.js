// CP08 • Regras da campanha solo. Uma entrada por sino e uma decisão por gravação.
(function(root){
  "use strict";
  const P=typeof module!=="undefined"?require("./paths.js"):root.Paths;
  const maps=[
    {id:"fornos",offset:-3,level:51,top:70,life:6500,tint:"#ffb369",reward:900,
      foes:["Autômato","Fundidor","Autômato","Mestre da caldeira"],
      quest:"Desvie o trem para o forno vazio. O maquinista já não lembra como frear.",
      ring:"Mudar trilho",cross:"Cruze os trilhos",unlock:"Vença os Gêmeos nas Salinas",
      victory:"O núcleo parou de bater. Uma pena de bronze aponta para a Catedral."},
    {id:"catedral",offset:3,level:71,top:90,life:7300,tint:"#e2c0ff",reward:1200,
      foes:["Sentinela","Cantor cego","Sentinela","Guardião do coro"],
      quest:"Suba em direção ao coro. O Prior costurou as bocas dos que sabiam o nome do mar.",
      ring:"Baixar ponte",cross:"Suba até o coro",unlock:"Vença o Trem de Carne",
      victory:"O Prior deixa cair a última pena. No verso, Iara reconhece a letra do pai."},
    {id:"mar",offset:0,level:91,top:100,life:8700,tint:"#87f6df",reward:1800,
      foes:["Eco da Várzea","Eco do Pomar","Eco das Salinas","Eco dos Fornos","Eco do Prior"],
      quest:"Solte as correntes do leito do mar. Cinco ecos guardam a porta do Arquivo.",
      ring:"Soltar correntes",cross:"Desça ao leito",unlock:"Vença o Prior sem Rosto",
      victory:"O Arquivista abre as mãos. A última palavra agora é sua."}
  ];
  const empty=()=>({mask:0,bell:false,wins:0,until:0});
  const fresh=()=>({visited:0,stages:maps.map(empty),memories:0,ending:0});
  const full=i=>(1<<maps[i].foes.length)-1;
  const access=(s,i)=>Number.isInteger(i)&&i>=0&&i<3&&!!s.salt?.wins&&(!i||!!s.finale?.stages[i-1].wins);
  const ready=(q,i)=>q.mask===full(i)&&q.bell;
  const count=s=>Number(!!s.memory)+P.count(s.finale?.memories||0);
  const found=(s,id)=>id===0?!!s.memory:!!(s.finale.memories&(1<<(id-1)));
  const eligible=(s,id)=>id===1?!!s.path?.bell:id===2?s.salt?.prisms===3:
    id>=3&&id<=5&&!!s.finale.stages[id-3].bell;
  const peak=(s,base)=>{
    const f=s.finale,i=(f?.visited||0)-1;
    if(i<0)return base;
    const q=f.stages[i],m=maps[i];
    return q.wins?m.top:m.level+Math.floor((P.count(q.mask)+Number(q.bell))*(m.top-m.level-1)/(m.foes.length+1));
  };
  function coins(f){
    if(!f)return 0;
    return f.stages.reduce((sum,q,i)=>sum+P.count(q.mask)*75+q.wins*maps[i].reward+
      150*(Number((q.mask&3)===3)+Number(q.bell)+Number(q.wins>0)),0);
  }
  function advance(s,i,event,id,now=Date.now()){
    const f=s.finale;
    if(!access(s,i))return null;
    if(event==="enter")return {...f,visited:Math.max(i+1,f.visited)};
    if(f.visited<=i)return null;
    const stages=f.stages.slice(),q=stages[i]={...stages[i]};
    if(event==="enemy"){
      if(!Number.isInteger(id)||id<0||id>=maps[i].foes.length||(id>=2&&!q.bell)||(q.mask&(1<<id)))return null;
      q.mask|=1<<id;
    }else if(event==="bell"&&q.mask===3&&!q.bell)q.bell=true;
    else if(event==="boss"&&ready(q,i)&&now>=q.until){
      q.wins++;q.until=now+900000;
    }else return null;
    return {...f,stages};
  }
  function collect(s,id){
    if(!Number.isInteger(id)||!eligible(s,id)||found(s,id))return null;
    return {...s.finale,memories:s.finale.memories|(1<<(id-1))};
  }
  const canEnd=(s,id)=>[1,2,3].includes(id)&&!!s.finale.stages[2].wins&&
    !s.finale.ending&&(id!==3||count(s)===6);
  const decide=(s,id)=>canEnd(s,id)?{...s.finale,ending:id}:null;
  function read(s){
    const f=s.finale,int=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
    const bad=()=>{throw Error("Progresso inválido dos últimos sinos.");};
    if(!f||!int(f.visited,3)||!int(f.ending,3)||!int(f.memories,31)||
       !Array.isArray(f.stages)||f.stages.length!==3)bad();
    const stages=f.stages.map((q,i)=>{
      if(!q||!int(q.mask,full(i))||typeof q.bell!=="boolean"||!int(q.wins,1e8)||
        !int(q.until,8640000000000000)||!!q.wins!==!!q.until||
        (q.bell?(q.mask&3)!==3:q.mask>3)||(q.wins&&!ready(q,i))||
        (i<f.visited?!access(s,i):q.mask!==0))bad();
      return {mask:q.mask,bell:q.bell,wins:q.wins,until:q.until};
    });
    for(let id=1;id<=5;id++)if(found(s,id)&&!eligible(s,id))bad();
    if(f.ending&&(!stages[2].wins||(f.ending===3&&count(s)!==6)))bad();
    return {visited:f.visited,stages,memories:f.memories,ending:f.ending};
  }
  // Na Catedral o caminho segue para o norte. As demais rotas avançam para leste.
  const point=(i,u,v)=>i===1?[v,-u]:[u,v];
  const origin=330,arenaX=55;
  function walk(i,x,z,bell,arena){
    if(arena)return Math.hypot(x-arenaX,z)<7.62;
    const u=i===1?-z:x,v=i===1?x:z;
    return (u>0&&u<14&&Math.abs(v)<5.55)||
      (bell&&u>=13.7&&u<=22.3&&Math.abs(v-maps[i].offset)<1.59)||
      (bell&&u>22&&u<37&&Math.abs(v)<5.55);
  }
  const api={maps,empty,fresh,full,access,ready,count,found,eligible,peak,coins,advance,collect,
    canEnd,decide,read,point,walk,origin,arenaX};
  if(typeof module!=="undefined")module.exports=api;else root.Finale=api;
})(globalThis);
