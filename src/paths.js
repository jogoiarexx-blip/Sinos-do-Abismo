// CP06 • Progressão compartilhada pelo Atlas, pelo jogo e pelo importador.
(function(root){
  "use strict";
  const roles=[
    {name:"Ferrante",short:"Ferrante",tint:"#ffc66e",range:2.75,skill:"Forja",resource:"Calor",
      text:"Combate corpo a corpo. Descarregue calor em volta do herói e bloqueie golpes por 1,4 s.",
      specs:[["Bastião","A proteção dura 3 s."],["Carrasco","A descarga causa o dobro de dano."]]},
    {name:"Tecelã de Sal",short:"Tecelã",tint:"#6df2ec",range:5.3,skill:"Cristal",resource:"Foco",
      text:"Marque o inimigo à distância. Erga cristais em torno do alvo para atingir todo o bando.",
      specs:[["Geômetra","A explosão cresce de 3 para 5 m."],["Oráculo","A detonação também restaura 20 PV."]]},
    {name:"Batedor de Vidro",short:"Batedor",tint:"#b7ed74",range:6.5,skill:"Flecha",resource:"Mira",
      text:"Acerte de longe. Mover-se 2 m entre disparos dá mais mira. A flecha atravessa os alvos em linha.",
      specs:[["Vigia","Alcance básico de 8 m."],["Sabotador","A flecha causa 50% a mais de dano."]]},
    {name:"Cantora de Cinzas",short:"Cantora",tint:"#ff99ba",range:4.5,skill:"Pulso",resource:"Ecos",
      text:"Ataque com ecos. O pulso cura 24 PV e converte a cura excedente em dano. Na Eclusa também cura aliados próximos.",
      specs:[["Custódia","A cura aumenta para 40 PV."],["Arauta","O pulso causa o dobro de dano direto."]]}
  ];
  const fresh=()=>({role:0,specs:[0,0,0,0],mask:0,bell:false,wins:0,until:0,relic:0});
  const access=s=>!!(s.win && s.guardians>0 && s.extractedAt>0 && s.fallen?.length===5);
  const valid=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const count=mask=>{let n=0;for(let i=0;i<6;i++)n+=(mask>>i)&1;return n;};
  function milestone(s){
    if(!access(s))return 1;
    const p=s.path||fresh();
    return p.wins?30:16+count(p.mask)*2;
  }
  const fiber=p=>count(p.mask)+p.wins*3;
  const coins=p=>45*count(p.mask)+350*p.wins;
  const available=(p,i)=>i===0 || (i===1 && fiber(p)>=3) || (i===2 && p.wins>0);
  function read(s,level){
    const p=s.path;
    if(!p||Array.isArray(p)||!valid(p.role,3)||!Array.isArray(p.specs)||p.specs.length!==4||
       p.specs.some(n=>!valid(n,2)||(n&&level<30))||!valid(p.mask,63)||typeof p.bell!=="boolean"||
       !valid(p.wins,1e8)||!valid(p.until,8640000000000000)||!available(p,p.relic)||
       (p.mask&&!access(s))|| (p.bell&&(p.mask&3)!==3)||(!p.bell&&p.mask>3)||
       (p.wins&&p.mask!==63)||!!p.wins!==!!p.until)throw Error("Progresso inválido do Pomar.");
    return {role:p.role,specs:p.specs.slice(),mask:p.mask,bell:p.bell,wins:p.wins,until:p.until,relic:p.relic};
  }
  function defeat(p,i,now=Date.now()){
    if(!valid(i,6))return null;
    if(i===6)return p.mask===63&&p.bell&&now>=p.until?{...p,wins:p.wins+1,until:now+900000}:null;
    if((p.mask&(1<<i)) || (i>=2&&!p.bell))return null;
    return {...p,mask:p.mask|(1<<i)};
  }
  function walk(x,z,p,arena){
    if(arena)return Math.hypot(x-45,z)<7.65;
    return (x>0&&x<14&&Math.abs(z)<5.7) || (p.bell&&x>=13&&x<=22&&Math.abs(z)<1.64) ||
      (p.bell&&x>21&&x<35&&Math.abs(z)<6.3);
  }
  const range=(i,spec)=>i===2&&spec===1?8:roles[i].range;
  const api={roles,fresh,access,count,milestone,fiber,coins,available,read,defeat,walk,range};
  if(typeof module!=="undefined")module.exports=api;else root.Paths=api;
})(globalThis);
