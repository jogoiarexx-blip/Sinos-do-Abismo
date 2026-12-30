// CP09 · Os recibos antigos continuam a provar a posse dos itens e dos atalhos.
(function(root){
  "use strict";
  const interval=1800;
  const talents=[
    ["Brasa","Ataque básico e técnicas ganham 5 ATQ."],
    ["Passo leve","Recarga da esquiva reduzida em 0,4 s."],
    ["Bálsamo","Cada poção recupera mais 20 PV."],
    ["Guarda","A armadura ganha 2 DEF."],
    ["Ressonância","Técnicas causam 25% mais dano."]
  ];
  const pigments=[["Original",""],["Cobre vivo","#ffa861"],["Lagoa","#62f2ec"],["Ametista","#e9a1ff"],
    ["Aurora","#ffd456"],["Lua de gelo","#b8caff"],["Flor de sal","#ff99b2"]];
  const echoes=["Trem das Cinzas","Prior do Eclipse","Arquivista da Maré"];
  const rules=[
    ["Maré seca","O cristal surge sob seus pés. Saia da marca e atraia o chefe para a explosão."],
    ["Ressaca","Uma onda cobre a borda em ataques alternados. Aproxime-se do centro."],
    ["Reflexo","Toda segunda investida marca sua posição e o ponto oposto. Saia dos dois círculos."]
  ];
  const fresh=()=>({cycles:0,start:0,talent:0,paint:0,seconds:interval,convoys:0,saved:0,perfect:0,
    gates:0,raids:echoes.map(()=>({wins:0,best:[0,0,0]}))});
  const int=(x,max=1e8)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const available=s=>!!s.finale?.stages[2].wins;
  const invasion=q=>(q.convoys+1)%3===0;
  const palette=(q,id)=>int(id,pigments.length-1)&&(!id||(id<4?q.perfect>0:q.cycles>=id+2));
  const wins=q=>q.raids.reduce((n,r)=>n+r.wins,0);
  const coins=q=>q?100*q.saved+300*q.gates+450*wins(q):0;
  // Uma semana começa à meia-noite local de segunda-feira, mesmo na troca de horário de verão.
  function week(date=new Date()){
    const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
    return Math.floor((day-4)/7)%rules.length;
  }
  // Uma unidade equivale a 1/20 de um nível. A diferença usa só contadores cumulativos.
  function score(s){
    const q=s.legacy;
    const bosses=s.guardians+s.assists+s.path.wins+s.salt.wins+
      s.finale.stages.reduce((n,r)=>n+r.wins,0);
    return (s.hunt?.xp||0)+s.duoKills*10+100*bosses+200*wins(q)+20*q.saved+60*q.gates;
  }
  const units=s=>Math.min(1980,Math.max(0,score(s)-s.legacy.start));
  function forge(s,level){
    if(s.pending||level!==100)return null;
    const q=s.legacy,cycles=q.cycles+1;
    // A Espada de Vigília (0) pertence a todos os perfis, inclusive os recém-criados.
    return {weapon:0,armor:0,path:{...s.path,specs:[0,0,0,0]},
      legacy:{...q,cycles,start:score(s),talent:q.talent||1}};
  }
  function escort(s,n){
    const q=s.legacy;
    if(s.pending||q.seconds!==interval||!int(n,3))return null;
    const gates=q.gates+Number(n>0&&invasion(q));
    return {fragments:s.fragments+n,legacy:{...q,seconds:0,saved:q.saved+n,convoys:q.convoys+1,
      perfect:q.perfect+Number(n===3),gates}};
  }
  function record(s,i,mod,ms){
    if(s.pending||!available(s)||!int(i,2)||!int(mod,2)||!int(ms,86400000)||!ms)return null;
    const raids=s.legacy.raids.slice(),old=raids[i],best=old.best.slice();
    best[mod]=Math.min(best[mod]||ms,ms);
    raids[i]={best,wins:old.wins+1};
    return {fragments:s.fragments+2,legacy:{...s.legacy,raids}};
  }
  function read(s,level){
    const q=s.legacy,bad=()=>{throw Error("Registro de Reforja ou expedições inválido.");};
    if(!q||!int(q.cycles)||!int(q.start,Number.MAX_SAFE_INTEGER)||!int(q.talent,Math.min(5,q.cycles))||
       !int(q.seconds,interval)||!int(q.convoys)||!int(q.saved,q.convoys*3)||!int(q.perfect,q.convoys)||
       !int(q.gates,Math.floor(q.convoys/3))||q.saved<3*q.perfect||q.saved>2*q.convoys+q.perfect||
       q.gates>q.saved||!palette(q,q.paint)||!Array.isArray(q.raids)||q.raids.length!==3)bad();
    const raids=q.raids.map(r=>{
      if(!r||!int(r.wins)||!Array.isArray(r.best)||r.best.length!==3||
         !r.best.every(v=>int(v,86400000))||!!r.wins!==r.best.some(Boolean)||
         r.wins<r.best.filter(Boolean).length||(r.wins&&!available(s)))bad();
      return {wins:r.wins,best:r.best.slice()};
    });
    if(q.cycles?(level!==100||q.start>score(s)||!q.talent||q.start<(q.cycles-1)*1980):q.start!==0)bad();
    const {cycles,start,talent,paint,seconds,convoys,saved,perfect,gates}=q;
    return {cycles,start,talent,paint,seconds,convoys,saved,perfect,gates,raids};
  }
  const api={interval,talents,pigments,rules,echoes,fresh,available,invasion,palette,coins,week,
    units,forge,escort,record,read};
  if(typeof module!=="undefined")module.exports=api;else root.Legacy=api;
})(globalThis);
