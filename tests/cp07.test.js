const test=require("node:test"),assert=require("node:assert/strict");
const S=require("../src/salinas"),C=require("../src/campaign"),P=require("../src/paths");
const cleared=()=>({schemaVersion:1,kills:3,guardians:1,assists:0,receipts:[],pending:null,
  extractedAt:1,fragments:1,memory:false,contract:false,tempered:false,rescued:true,rune:"Impacto",
  win:true,potions:3,fallen:[0,1,2,3,4],weapon:3,armor:6,spent:0,duoKills:0,caveMask:0,
  path:{...P.fresh(),mask:63,wins:1,bell:true,until:1},salt:S.fresh()});
function island(s,i){
  for(const id of [2*i+1,2*i]){
    s.salt=S.advance(s.salt,"lancer",id);
    assert.equal(S.advance(s.salt,"lancer",id),null);
  }
  if(i<2)s.salt=S.advance(s.salt,"prism",i);
}
function won(){
  const s=cleared();s.salt.entered=true;
  for(let i=0;i<3;i++)island(s,i);
  s.salt=S.advance(s.salt,"twins",6,1000);
  return s;
}
test("O perfil CP06 mantém carteira, XP, amuleto e nove fibras antes de entrar",()=>{
  const s=cleared(),{salt,...prior}=s;
  const restored=C.decode(JSON.stringify(prior),cleared());
  assert.deepEqual(restored,s);
  assert.equal(C.balance(restored),1295);
  assert.equal(S.fiber(restored),9);
  assert.equal(C.progression(restored).level,30);
  assert(S.access(restored));
  assert(!S.access({...s,path:{...s.path,wins:0}}));
});
test("Três ilhas, dois prismas em ordem e caminho completo sem asas",()=>{
  const s=cleared();s.salt.entered=true;
  assert.equal(C.progression(s).level,31);
  for(let i=0;i<3;i++){
    assert(!S.walk(15+i*18,0,s.salt,false));
    assert(!S.launch(10,0,s.salt));
    assert(!S.advance(s.salt,"prism",i));
    assert(!S.advance(s.salt,"lancer",i*2+2));
    assert(!S.advance(s.salt,"twins",6));
    if(i<2)assert(!S.walk(15+18*i,S.bridges[i],s.salt,false));
    island(s,i);
    if(i<2)for(let x=10;x<=20;x+=.1)assert(S.walk(x+i*18,S.bridges[i],s.salt,false));
    assert.equal(S.fiber(s),12);
    assert.equal(S.contracts(s.salt),Math.min(2,i+1));
    assert.deepEqual(C.decode(JSON.stringify(s),cleared()),s);
  }
  assert(S.ready(s.salt));
  assert.equal(C.progression(s).level,49);
  assert(!S.walk(60,0,s.salt,false));
  assert(S.walk(60,0,s.salt,true));
  assert(!S.walk(46,0,s.salt,true));
});
test("Contratos únicos, peças desequipadas preservadas, nova vitória só após 15 min",()=>{
  const s=won();
  assert.equal(S.coins(s.salt),2080);
  assert.equal(S.crystals(s.salt),8);
  assert.equal(S.contracts(s.salt),3);
  assert.equal(s.salt.worn,63);
  s.salt.worn=15;
  assert(!S.advance(s.salt,"twins",7,900999));
  const repeat=S.advance(s.salt,"twins",7,901000);
  assert.equal(S.coins(repeat),3380);
  assert.equal(repeat.worn,15);
  assert.equal(S.crystals(repeat),10);
  assert.equal(S.fiber({...s,salt:repeat}),12);
});
test("Forja no nível 50 debita uma vez e habilita os quatro pontos de voo",()=>{
  const s=won(),funds=C.balance(s);
  assert.equal(C.progression(s).level,50);
  assert(!S.craft(s,49,funds));
  assert(!S.craft(s,50,1999));
  assert(!S.craft({...s,path:{...s.path,mask:31}},50,funds));
  s.salt=S.craft(s,50,2000);
  assert(!S.craft(s,50,funds));
  assert.deepEqual([S.fiber(s),S.crystals(s.salt),C.balance(s)],[0,0,funds-2000]);
  s.salt.style=7;s.salt.healing=true;
  assert.deepEqual(C.decode(JSON.stringify(s),cleared()),s);
  assert.deepEqual(S.pads.map(x=>S.launch(x,0,s.salt)),[20,10,38,28]);
  assert(!S.launch(10,-3,s.salt));
  assert(!S.launch(15,0,s.salt));
});
test("Importação recusa progresso impossível, peças antecipadas e asas sem recursos",()=>{
  const s=cleared();
  const decode=v=>C.decode(JSON.stringify(v),cleared());
  for(const patch of [{entered:1},{prisms:1},{mask:1},{entered:true,mask:4},{prisms:2},
    {worn:1},{wins:1,until:2},{healing:true},{wings:true},{style:1},{until:1}]){
    assert.throws(()=>decode({...s,salt:{...s.salt,...patch}}));
  }
  assert.throws(()=>decode({...s,salt:null}));
  assert.throws(()=>decode({...s,path:P.fresh(),salt:{...s.salt,entered:true}}));
  const done=won();done.salt.wings=true;
  assert.throws(()=>decode({...done,spent:2000}));
  assert.throws(()=>decode({...done,salt:{...done.salt,style:8}}));
});
