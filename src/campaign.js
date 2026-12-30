/* CP04F — independent rules shared by the current client and future regions. */
(function(root) {
  "use strict";
  const regions = Object.freeze([
    ["varzea","Várzea das Correntes",1,15,"Guardião da Eclusa","Bronze","As pontes emergem quando a maré baixa."],
    ["pomar","Pomar de Ossos",16,30,"Viúva do Enxerto","Fibra","Raízes se transformam em passarelas."],
    ["salinas","Salinas do Espelho",31,50,"Gêmeos de Cal","Cristal","Reflexos revelam o alvo verdadeiro."],
    ["fornos","Fornos Peregrinos",51,70,"Trem de Carne","Núcleo","Os trilhos mudam de direção."],
    ["catedral","Catedral Invertida",71,90,"Prior sem Rosto","Pena","Os sinos abaixam pontes suspensas."],
    ["mar","Mar Suspenso",91,100,"Arquivista","Memória","Correntes abrem o fundo do mar."]
  ].map(([id,name,min,max,boss,resource,description]) =>
    Object.freeze({id,name,min,max,boss,resource,description,playable:true})));
  const marsh=typeof module!=="undefined" ? require("./varzea.js") : root.Varzea;
  const hunt=typeof module!=="undefined"?require("./hunt.js"):root.Hunt;
  const paths=typeof module!=="undefined"?require("./paths.js"):root.Paths;
  const salt=typeof module!=="undefined"?require("./salinas.js"):root.Salinas;
  const finale=typeof module!=="undefined"?require("./finale.js"):root.Finale;
  const legacy=typeof module!=="undefined"?require("./legacy.js"):root.Legacy;
  const MAX_LEVEL=100, VERSION=1;
  const requiredXP = n => 100 + 25*n + 5*n*n;
  const thresholds=[0,0];
  for(let n=1;n<MAX_LEVEL;n++) thresholds[n+1]=thresholds[n]+requiredXP(n);
  const int = n => Number.isSafeInteger(n) && n>=0;
  const count = n => int(n)?n:0;
  function legacyXP(s) {
    return count(s.hunt?.xp)+count(s.duoKills)*30+count(s.kills)*30+Number(!!s.win)*40+
      (Array.isArray(s.fallen)?s.fallen.length:0)*60;
  }
  function progression(s) {
    // Award repeatable XP from already persisted victories; no separate reward counter.
    let xp=thresholds[finale.peak(s,salt.milestone(s))]+(s.salt?.wins>1?400*(s.salt.wins-1):0)+
      (s.path?.wins>1?300*(s.path.wins-1):0)+legacyXP(s)+(s.caveMask?marsh.xp(s.caveMask):0)+
      100*(count(s.guardians)+count(s.assists))+75*Number(!!s.contract);
    if(s.legacy?.cycles){
      const n=legacy.units(s),rank=1+Math.floor(n/20);
      xp=thresholds[rank]+Math.floor(requiredXP(rank)*(n%20)/20);
    }
    let level=1;
    while(level<MAX_LEVEL && xp>=thresholds[level+1]) level++;
    const earned=xp-thresholds[level], needed=level===MAX_LEVEL?0:requiredXP(level);
    return {xp,level,earned,needed,percent:needed?Math.min(100,100*earned/needed):100,
      talentPoints:(level-1)*3};
  }
  function legacyLevel(s) {
    const xp=legacyXP(s);
    return 1+Number(xp>=130)+Number(xp>=250)+Number(xp>=430);
  }
  function decode(raw, defaults) {
    const data=JSON.parse(raw);
    if(!data || typeof data!=="object" || Array.isArray(data) ||
        (data.schemaVersion!==undefined && data.schemaVersion!==VERSION))
      throw Error("Versão de gravação incompatível.");
    // Um JSON de ajustes ou de desempenho não pode virar um personagem vazio.
    if(!Object.hasOwn(data,"kills")||!Object.hasOwn(data,"win"))
      throw Error("Este arquivo não contém uma campanha de Sinos do Abismo.");
    // Migrate by adding defaults; never mutate the source or re-award loot.
    const next={...defaults};
    for(const k of Object.keys(defaults)) if(Object.hasOwn(data,k)) next[k]=data[k];
    for(const k of ["kills","guardians","assists","extractedAt","fragments","potions","spent","duoKills"])
      if(!int(next[k])) throw Error("Contador inválido: "+k);
    for(const k of ["memory","contract","tempered","rescued","win"])
      if(typeof next[k]!=="boolean") throw Error("Campo inválido: "+k);
    if(next.caveMask!==undefined && (!int(next.caveMask)||next.caveMask>7)) throw Error("Contratos inválidos.");
    if(next.kills>3 || ![0,1,2,3].includes(next.weapon) || ![0,4,5,6,7,8,9,10].includes(next.armor) ||
        !["","Impacto","Recuperação"].includes(next.rune) || !Array.isArray(next.fallen) ||
        next.fallen.some(n=>![0,1,2,3,4].includes(n)) || new Set(next.fallen).size!==next.fallen.length ||
        !Array.isArray(next.receipts) || next.receipts.length>64 ||
        next.receipts.some(x=>typeof x!=="string" || x.length>256) ||
        new Set(next.receipts).size!==next.receipts.length)
      throw Error("Equipamento, encontros ou recibos inválidos.");
    if(defaults.hunt){
      if(!Object.hasOwn(data,"hunt"))next.hunt=hunt.empty();
      next.hunt=hunt.read(next);
    }else if(next.armor>=8)throw Error("Armadura sem saque.");
    if(next.pending!==null) {
      const p=next.pending;
      if(!p || !int(p.id) || p.id!==next.guardians+next.assists || p.id<=next.extractedAt ||
          !Number.isFinite(p.hp) || p.hp<=0 || p.hp>100 || typeof p.revive!=="boolean" ||
          (p.helper!==undefined && typeof p.helper!=="boolean"))
        throw Error("Extração pendente inválida.");
      next.pending={id:p.id,hp:p.hp,revive:p.revive,...(p.helper!==undefined?{helper:p.helper}:{})};
    }
    if(defaults.salt&&!Object.hasOwn(data,"salt"))next.salt=salt.fresh();
    if(defaults.path){
      if(!Object.hasOwn(data,"path"))next.path=paths.fresh();
      next.path=paths.read(next,progression({...next,salt:null,finale:null,legacy:null}).level);
    }
    if(defaults.salt){
      next.salt=salt.read(next);
    }
    if(defaults.finale){
      if(!Object.hasOwn(data,"finale"))next.finale=finale.fresh();
      next.finale=finale.read(next);
    }
    if(defaults.legacy){
      if(!Object.hasOwn(data,"legacy"))next.legacy=legacy.fresh();
      next.legacy=legacy.read(next,progression({...next,legacy:null}).level);
      if(next.legacy.cycles&&progression(next).level<30&&next.path.specs.some(Boolean))
        throw Error("A especialização exige o nível 30 neste ciclo.");
    }
    if(next.salt?.wings&&balance(next)<0)throw Error("Saldo insuficiente para as asas.");
    if(next.win) next.rescued=true;
    if(next.win && data.weapon===undefined) next.weapon=1;
    next.schemaVersion=VERSION;
    return next;
  }
  function balance(s){
    return legacy.coins(s.legacy)+finale.coins(s.finale)+salt.coins(s.salt)+paths.coins(s.path)+(s.hunt?.sales||0)+marsh.reward(s.caveMask||0)+
      Number(s.contract)*150+(s.guardians+s.assists)*300+s.duoKills*25+s.kills*25+
      Number(s.win)*100+s.fallen.length*40-s.spent;
  }
  function regionStatus(s,region) {
    const i=finale.maps.findIndex(m=>m.id===region.id);
    if(i>=0){
      if(!finale.access(s,i))return finale.maps[i].unlock;
      const q=s.finale?.stages[i];
      return q?.wins?"Vitórias · "+q.wins:q?.bell?"Risco 1 · Passagem aberta":"Disponível · Solo";
    }
    if(region.id==="salinas")return s.salt?.wings?"Asas forjadas":s.salt?.wins?"Gêmeos derrotados":
      salt.access(s)?"Disponível · Expedição solo":"Vença a Viúva no Pomar";
    if(region.id==="pomar")return s.path?.wins?"Viúva derrotada":paths.access(s)?"Disponível":"Extraia após vencer o Guardião na campanha";
    return s.guardians && s.contract && s.tempered ? "Capítulo concluído" : "Disponível";
  }
  const api=Object.freeze({regions,MAX_LEVEL,VERSION,requiredXP,legacyXP,legacyLevel,progression,decode,regionStatus,balance});
  if(typeof module!=="undefined" && module.exports) module.exports=api;
  else root.SinosCampaign=api;
})(globalThis);
