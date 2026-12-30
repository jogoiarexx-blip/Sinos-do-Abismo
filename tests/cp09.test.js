const test=require("node:test"),assert=require("node:assert/strict");
const L=require("../src/legacy"),C=require("../src/campaign"),P=require("../src/paths");
const H=require("../src/hunt"),S=require("../src/salinas"),F=require("../src/finale");
const veteran=()=>({schemaVersion:1,kills:3,guardians:1,assists:0,receipts:["grupo"],pending:null,
  extractedAt:1,fragments:4,memory:true,contract:true,tempered:true,rescued:true,rune:"Impacto",
  win:true,potions:15,fallen:[0,1,2,3,4],weapon:3,armor:10,spent:350,duoKills:0,caveMask:7,
  hunt:{...H.empty(),until:[1,1,1,...Array(9).fill(0)],stock:[3,1,3,1,1,1,2],sales:50,xp:50},
  path:{...P.fresh(),mask:63,wins:1,bell:true,until:1,specs:[1,1,2,1],role:2,relic:2},
  salt:{...S.fresh(),entered:true,mask:63,prisms:3,worn:63,wins:1,until:1,wings:true,style:7},
  finale:{visited:3,ending:3,memories:31,stages:[15,15,31].map(mask=>({mask,wins:1,bell:true,until:1}))},
  legacy:L.fresh()});
const reload=s=>C.decode(JSON.stringify(s),veteran());
const act=(s,patch)=>{assert(patch);return reload({...s,...patch});};
test("CP08 migra intacta e a Reforja concede a arma inicial em uma única transação",()=>{
  const {legacy,...old}=veteran(),s=reload(old),original=JSON.stringify(s);
  assert.deepEqual(s,veteran());
  assert.equal(C.balance(old),C.balance(s));
  assert.equal(C.progression(s).level,100);
  assert(!L.forge(s,99));
  assert(!L.forge({...s,pending:{}},100));
  const n=act(s,L.forge(s,100));
  assert.equal(JSON.stringify(s),original);
  for(const k of ["hunt","salt","receipts","fallen","fragments","tempered","finale","memory","rune"])
    assert.deepEqual(n[k],s[k],k);
  assert.equal(C.balance(s),C.balance(n));
  assert.deepEqual([n.weapon,n.armor,n.path.relic,n.path.role],[0,0,2,2]);
  assert.deepEqual(n.path.specs,[0,0,0,0]);
  assert.deepEqual(C.progression(n),{level:1,xp:0,earned:0,needed:130,percent:0,talentPoints:0});
  for(let i=0;i<3;i++)assert(F.access(n,i));
  assert(!L.forge(n,C.progression(n).level));
  assert.throws(()=>reload({...n,path:s.path}));
});
test("Oito ciclos mantêm os atalhos, zeram o XP e abrem cinco talentos e três cores",()=>{
  let s=veteran();
  for(let cycle=1;cycle<=8;cycle++){
    s=act(s,L.forge(s,C.progression(s).level));
    assert.equal(C.progression(s).level,1);
    assert.equal(s.legacy.cycles,cycle);
    for(let i=4;i<=6;i++)assert.equal(L.palette(s.legacy,i),cycle>=i+2);
    s=act(s,{legacy:{...s.legacy,talent:Math.min(5,cycle)}});
    assert.equal(s.legacy.talent,Math.min(5,cycle));
    for(let j=1;j<=10;j++){
      s=act(s,L.record(s,j%3,j%3,60000+j));
      assert.equal(C.progression(s).level,Math.min(100,1+j*10));
      if(j===3)s=act(s,{path:{...s.path,specs:[1,0,0,0]}});
    }
  }
});
test("Caça, chefe e caravana contam somente as conquistas posteriores à Reforja",()=>{
  let s=veteran();s=act(s,L.forge(s,100));
  s=act(s,{hunt:{...s.hunt,xp:s.hunt.xp+20}});
  assert.equal(C.progression(s).level,2);
  s=act(s,{guardians:s.guardians+1});
  assert.equal(C.progression(s).level,7);
  s=act(s,L.escort(s,2));
  assert.equal(C.progression(s).level,9);
});
test("Uma entrega por caravana, tinta com carga completa e invasão a cada terceira",()=>{
  let s=veteran();
  const budget=C.balance(s),frags=s.fragments;
  for(const [i,n] of [1,0,3,2,3,0].entries()){
    assert.equal(L.invasion(s.legacy),i%3===2);
    assert(!L.escort(s,4));
    s=act(s,L.escort(s,n));
    assert.equal(s.legacy.seconds,0);
    assert.equal(L.palette(s.legacy,1),i>=2);
    assert(!L.escort(s,3));
    s.legacy.seconds=1799;
    assert(!L.escort(s,2));
    s.legacy.seconds=1800;
  }
  assert.equal(s.legacy.saved,9);
  assert.equal(s.legacy.perfect,2);
  assert.equal(s.legacy.gates,1);
  assert.equal(s.fragments,frags+9);
  assert.equal(C.balance(s),budget+1200);
});
test("A segunda-feira local muda a regra e cada combinação guarda o menor tempo",()=>{
  assert.equal(L.week(new Date(2027,0,3,23,59)),L.week(new Date(2026,11,28,0,0)));
  assert.notEqual(L.week(new Date(2027,0,4)),L.week(new Date(2027,0,3)));
  assert.equal(new Set([4,11,18].map(d=>L.week(new Date(2027,0,d)))).size,3);
  let s=veteran();
  const budget=C.balance(s);
  for(const [boss,mod,time] of [[0,0,14000],[0,0,15000],[0,2,12000],[0,0,13000],[2,1,50000]])
    s=act(s,L.record(s,boss,mod,time));
  assert.deepEqual(s.legacy.raids[0],{wins:4,best:[13000,0,12000]});
  assert.deepEqual(s.legacy.raids[2].best,[0,50000,0]);
  assert.equal(C.balance(s),budget+2250);
  assert.equal(s.fragments,14);
  assert.deepEqual(s.finale,veteran().finale);
  assert(!L.record({...s,finale:F.fresh()},1,1,500));
});
test("Importação bloqueia talentos, expedições, tintas e totais de carga impossíveis",()=>{
  const s=veteran();
  for(const patch of [{talent:1},{cycles:1},{cycles:2,talent:1},{cycles:1,talent:1,start:100000000},
    {paint:2},{seconds:-1},{seconds:1801},{saved:1},{convoys:1,saved:3},{convoys:1,perfect:1},
    {convoys:1,saved:1,gates:1},{raids:[]},{raids:[null,null,null]},
    {raids:[{best:[1,1,0],wins:1},...s.legacy.raids.slice(1)]}]){
    assert.throws(()=>reload({...s,legacy:{...s.legacy,...patch}}));
  }
  const early={...s,finale:F.fresh(),legacy:L.record(s,0,0,2).legacy};
  assert.throws(()=>reload(early));
});
