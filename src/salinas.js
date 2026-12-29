// CP07 • Os contratos são derivados do mapa. Não há um segundo recibo para resgatar.
(function(root){
  "use strict";
  const P=typeof module!=="undefined"?require("./paths.js"):root.Paths;
  const fresh=()=>({entered:false,mask:0,prisms:0,wins:0,until:0,worn:0,healing:false,wings:false,style:0});
  const access=s=>P.access(s)&&s.path?.wins>0;
  const count=P.count;
  const contracts=q=>Number((q.mask&3)===3)+Number(q.prisms===3)+Number(q.wins>0);
  const pieces=q=>(1<<(2*contracts(q)))-1;
  const fiber=s=>P.fiber(s.path)+(contracts(s.salt)?3:0)-(s.salt.wings?12:0);
  const crystals=q=>count(q.mask)+2*q.wins-(q.wings?8:0);
  const coins=q=>55*count(q.mask)+150*contracts(q)+1300*q.wins-(q.wings?2000:0);
  const milestone=s=>!s.salt?.entered?P.milestone(s):s.salt.wins?50:
    31+2*count(s.salt.mask)+3*count(s.salt.prisms);
  const ready=q=>q.mask===63&&q.prisms===3;
  const canCraft=(s,level,funds)=>access(s)&&level>=50&&!s.salt.wings&&s.salt.wins>0&&
    fiber(s)>=12&&crystals(s.salt)>=8&&funds>=2000;
  const craft=(s,level,funds)=>canCraft(s,level,funds)?{...s.salt,wings:true}:null;
  function advance(q,kind,i,now=Date.now()){
    if(!q.entered||!Number.isInteger(i)||i<0)return null;
    const next={...q};
    if(kind==="lancer"){
      if(i>=6||(q.mask&(1<<i))||Math.floor(i/2)>count(q.prisms))return null;
      next.mask|=1<<i;
    }else if(kind==="prism"){
      if(i>=2||i!==count(q.prisms)||count(q.mask)!==2*(i+1))return null;
      next.prisms|=1<<i;
    }else if(kind==="twins"&&(i===6||i===7)&&ready(q)&&now>=q.until){
      next.wins++;next.until=now+900000;
    }else return null;
    next.worn|=pieces(next)^pieces(q);
    return next;
  }
  function read(s){
    const q=s.salt,check=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
    if(!q||Array.isArray(q)||["entered","healing","wings"].some(k=>typeof q[k]!=="boolean")||
      !check(q.mask,63)||![0,1,3].includes(q.prisms)||!check(q.wins,1e8)||!check(q.until,8640000000000000)||
      !check(q.worn,pieces(q))||!check(q.style,7)||(!q.wings&&q.style)||(q.healing&&!q.wins)||
      (q.entered&&!access(s))||(!q.entered&&q.mask)||
      (q.prisms?(q.mask&3)!==3:q.mask>3)||(q.prisms===3?(q.mask&15)!==15:q.mask>15)||
      (!!q.wins!==!!q.until)||(q.wins&&!ready(q))||(q.wings&&(!q.wins||fiber(s)<0||crystals(q)<0)))
      throw Error("Progresso inválido das Salinas.");
    return Object.fromEntries(Object.keys(fresh()).map(k=>[k,q[k]]));
  }
  // Cada ponte liga duas ilhas. As asas só encurtam a travessia.
  const bridges=[-3,3],pads=[10,20,28,38];
  function walk(x,z,q,arena){
    if(arena)return Math.hypot(x-60,z)<7.65;
    for(let i=0;i<=count(q.prisms);i++){
      if(Math.abs(x-6-i*18)<6&&Math.abs(z)<5.55)return true;
      if(i>0&&Math.abs(x-(i*18-3))<=3.3&&Math.abs(z-bridges[i-1])<1.45)return true;
    }
    return false;
  }
  function launch(x,z,q){
    if(!q.wings)return null;
    for(let i=0;i<pads.length;i++)
      if(Math.hypot(x-pads[i],z)<1.45)return pads[i^1];
    return null;
  }
  const api={fresh,access,contracts,pieces,fiber,crystals,coins,milestone,ready,canCraft,craft,advance,read,
    bridges,pads,walk,launch};
  if(typeof module!=="undefined")module.exports=api;else root.Salinas=api;
})(globalThis);
