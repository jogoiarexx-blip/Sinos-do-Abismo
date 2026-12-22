// Slots fixos: ponte 0–2, Várzea 3–7, gruta 8–10, Guardião 11.
(function(root){
  "use strict";
  const minutes=[2,2,2,2,2,5,5,5,3,3,3,15];
  const goods=[
    ["Dente de lodo",6],["Insígnia de bronze",16],["Pérola da maré",24],
    ["Núcleo da Eclusa",60],["Colete de escamas",18,2],
    ["Malha de bronze",35,5],["Couraça das marés",65,7]
  ];
  const empty=()=>({until:Array(12).fill(0),stock:Array(goods.length).fill(0),sales:0,xp:0});
  function read(s){
    const h=s.hunt;
    const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12;
    if(!h || !Array.isArray(h.until)||h.until.length!==12||
       !h.until.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000)||
       !Array.isArray(h.stock)||h.stock.length!==goods.length||!h.stock.every(valid)||
       !valid(h.sales)||!valid(h.xp)||(s.armor>=8&&!h.stock[s.armor-4]))
      throw Error("Saque inválido.");
    // Antigas gravações da ponte só registravam a quantidade de baixas.
    if(!h.until.slice(0,3).some(Boolean))h.until.fill(1,0,s.kills);
    if(h.until.slice(0,3).filter(Boolean).length!==s.kills)throw Error("Ponte inválida.");
    return {until:h.until,stock:h.stock,sales:h.sales,xp:h.xp};
  }
  function reward(h,slot,repeat,now=Date.now(),roll=Math.random()){
    const tier=slot===11?3:slot>=8?2:slot>=5?1:0;
    const xp=repeat?[10,20,25,0][tier]:0;
    const stock=h.stock.slice(),until=h.until.slice();
    until[slot]=now+minutes[slot]*60000;
    stock[tier]++;
    let label=goods[tier][0];
    if(slot===11 || (!repeat && [0,5,10].includes(slot)) || roll<[.12,.22,.3][tier]){
      const id=4+Math.min(tier,2);
      stock[id]++;
      label+=" + "+goods[id][0];
    }
    return {hunt:{...h,stock,until,xp:h.xp+xp},label:label+(xp?" · +"+xp+" XP":"")};
  }
  function sale(h){
    const stock=h.stock.slice();
    let value=0;
    goods.forEach(([,price,def],i)=>{
      const count=Math.max(0,stock[i]-(def?1:0));
      value+=count*price;
      stock[i]-=count;
    });
    return {value,hunt:{...h,stock,sales:h.sales+value}};
  }
  const api={goods,empty,read,reward,sale};
  if(typeof module!=="undefined")module.exports=api;else root.Hunt=api;
})(globalThis);
