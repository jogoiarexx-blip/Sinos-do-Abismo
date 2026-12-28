const test=require("node:test");
const assert=require("node:assert/strict");
const P=require("../src/paths");
const C=require("../src/campaign");
const cleared=()=>({schemaVersion:1,kills:3,guardians:1,assists:0,receipts:[],pending:null,
  extractedAt:1,fragments:1,memory:false,contract:false,tempered:false,rescued:true,rune:"Impacto",
  win:true,potions:3,fallen:[0,1,2,3,4],weapon:3,armor:6,spent:0,duoKills:0,path:P.fresh()});
test("Uma extração da campanha libera o Pomar e preserva o XP das caçadas",()=>{
  const s=cleared();
  const {path,...old}=s;
  assert.equal(C.progression(old).level,16);
  assert.equal(C.progression({...s,duoKills:1}).xp,C.progression(s).xp+30);
  assert.deepEqual(C.decode(JSON.stringify(old),cleared()),s);
  assert.equal(P.access({...s,guardians:0,assists:1}),false);
  assert.equal(P.access({...s,extractedAt:0}),false);
  assert.equal(P.access({...s,fallen:[]}),false);
  assert(P.access({...s,fragments:0,tempered:true}));
});
test("A passarela liga as duas margens só depois da badalada e mantém a arena isolada",()=>{
  const p=P.fresh();
  assert(!P.walk(16,0,p,false));
  p.bell=true;p.mask=3;
  for(let x=1;x<35;x+=.25)assert(P.walk(x,0,p,false));
  assert(!P.walk(17,2,p,false));
  assert(!P.walk(45,0,p,false));
  assert(!P.walk(34,0,p,true));
  assert(P.walk(45,0,p,true));
  assert(!P.walk(45,7.8,p,true));
});
test("Seis alvos únicos, duas relíquias e nova vitória após 15 minutos",()=>{
  const s=cleared();
  let p=s.path;
  assert.equal(P.defeat(p,6),null);
  assert.equal(P.defeat(p,2),null);
  for(let i=0;i<6;i++){
    if(i===2)p={...p,bell:true};
    p=P.defeat(p,i);
    assert.equal(P.defeat(p,i),null);
    assert.equal(P.available(p,1),i>=2);
    assert.equal(P.milestone({...s,path:p}),18+2*i);
  }
  assert(!P.available(p,2));
  const won=P.defeat(p,6,240);
  assert(P.available(won,2));
  assert.equal(won.until,900240);
  assert.equal(P.defeat(won,6,900239),null);
  assert.equal(P.fiber(won),9);
  assert.equal(P.coins(won),620);
  assert.equal(P.fiber(P.defeat(won,6,900240)),12);
  assert.equal(C.progression({...s,path:won}).level,30);
  const next={...s,path:{...won,role:2,specs:[1,2,1,2],relic:2}};
  assert.deepEqual(C.decode(JSON.stringify(next),cleared()),next);
});
test("A importação recusa especialização precoce, relíquia ausente e atalhos impossíveis",()=>{
  const s=cleared();
  for(const change of [{role:4},{role:"1"},{mask:64},{mask:9},{bell:true},{wins:1},{relic:1},
    {specs:[0,0,0,2]},{specs:[0,0,0]},{wins:1,until:1,mask:7,bell:true}]){
    const raw=JSON.stringify({...s,path:{...s.path,...change}});
    assert.throws(()=>C.decode(raw,cleared()));
  }
  assert.deepEqual(s.path,P.fresh());
});
test("Cada classe tem dois caminhos e o alcance do Vigia só se aplica ao Batedor",()=>{
  assert.equal(P.roles.length,4);
  assert.equal(new Set(P.roles.flatMap(r=>r.specs.map(s=>s[0]))).size,8);
  assert.equal(P.range(2,1),8);
  assert.equal(P.range(2,2),6.5);
  assert.equal(P.range(0,1),2.75);
});
