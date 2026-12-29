const test=require("node:test"),assert=require("node:assert/strict");
const C=require("../src/campaign"),P=require("../src/paths"),S=require("../src/salinas");
const F=require("../src/finale");
const prior=()=>({schemaVersion:1,kills:3,guardians:1,assists:0,receipts:[],pending:null,
  extractedAt:1,fragments:1,memory:true,contract:false,tempered:false,rescued:true,rune:"Impacto",
  win:true,potions:3,fallen:[0,1,2,3,4],weapon:3,armor:6,spent:150,duoKills:0,caveMask:0,
  path:{...P.fresh(),mask:63,wins:1,bell:true,until:1},
  salt:{...S.fresh(),entered:true,mask:63,prisms:3,worn:63,wins:1,until:1}});
const fresh=()=>({...prior(),finale:F.fresh()});
const reload=s=>C.decode(JSON.stringify(s),fresh());
function act(s,i,event,id){
  const result=F.advance(s,i,event,id,1000);
  assert(result,event);
  s.finale=result;
}
function cleared(){
  const s=fresh();
  for(let i=0;i<3;i++){
    act(s,i,"enter");
    for(let id=0;id<F.maps[i].foes.length;id++){
      if(id===2)act(s,i,"bell");
      act(s,i,"enemy",id);
    }
    act(s,i,"boss");
  }
  return s;
}
test("CP07 vai para a CP08 com a mesma carteira, equipamento, XP e memória de Nilo",()=>{
  const old=prior(),s=reload(old);
  assert.deepEqual(s,fresh());
  assert.equal(C.balance(s),C.balance(old));
  assert.deepEqual(C.progression(s),C.progression(old));
  assert.equal(F.count(s),1);
  assert(!F.advance({...s,salt:S.fresh()},0,"enter"));
  assert(!F.advance(s,1,"enter"));
  assert(!F.advance(s,0,"enemy",1));
  assert.equal(C.progression(s).level,50);
});
test("Sinos em ordem, passagens a pé e recompensas dos nove contratos",()=>{
  const s=fresh(),start=C.balance(s);
  for(let i=0;i<3;i++){
    const {level,top,offset,reward,foes}=F.maps[i];
    const before=C.balance(s);
    act(s,i,"enter");
    assert.equal(C.progression(s).level,level);
    assert(!F.advance(s,i,"bell"));
    assert(!F.advance(s,i,"enemy",2));
    assert(!F.advance(s,i+1,"enter"));
    assert(!F.walk(i,...F.point(i,18,offset),false,false));
    assert(!F.collect(s,i+3));
    for(const id of [1,0]){
      act(s,i,"enemy",id);
      assert(!F.advance(s,i,"enemy",id));
    }
    act(s,i,"bell");
    assert(!F.advance(s,i,"bell"));
    assert(!F.advance(s,i,"boss"));
    assert.equal(C.balance(s)-before,450);
    for(let u=11;u<=26;u+=.1)assert(F.walk(i,...F.point(i,u,offset),true,false));
    assert(!F.walk(i,...F.point(i,18,offset+2),true,false));
    assert(F.walk(i,F.arenaX,0,true,true));
    for(let id=2;id<foes.length;id++)act(s,i,"enemy",id);
    assert.deepEqual(reload(s),s);
    assert.equal(C.progression(s).level,top-1);
    act(s,i,"boss");
    assert.equal(C.progression(s).level,top);
    assert.equal(C.balance(s)-before,foes.length*75+450+reward);
    assert.deepEqual(reload(s),s);
  }
  assert.equal(C.balance(s)-start,6225);
  act(s,0,"enter");
  assert.equal(C.progression(s).level,100);
});
test("Repetir chefe após 15 minutos mantém contrato único e memória recuperada",()=>{
  const s=cleared();
  s.finale=F.collect(s,4);
  for(let i=0;i<3;i++){
    const before=C.balance(s);
    assert(!F.advance(s,i,"boss",null,900999));
    s.finale=F.advance(s,i,"boss",null,901000);
    assert.equal(C.balance(s)-before,F.maps[i].reward);
    assert.equal(s.finale.stages[i].wins,2);
    assert(F.found(s,4));
    assert.deepEqual(reload(s),s);
  }
});
test("Três epílogos independentes, escolha permanente e seis vozes para o coro",()=>{
  assert(!F.decide(fresh(),1));
  for(const id of [1,2,3]){
    const s=cleared();
    s.memory=false;
    assert(!F.decide(s,3));
    if(id===3){
      for(const voice of [5,4,1,2,3]){
        s.finale=F.collect(s,voice);
        assert(!F.collect(s,voice));
        assert(!F.decide(s,3));
      }
      s.memory=true;
      assert.equal(F.count(s),6);
    }
    s.finale=F.decide(s,id);
    const restored=reload(s);
    assert.equal(restored.finale.ending,id);
    for(const other of [1,2,3])assert(!F.decide(restored,other));
    for(const i of [0,1,2])assert(F.access(restored,i));
  }
});
test("Importação rejeita saltos de capítulo, memórias antecipadas e decisões impossíveis",()=>{
  const s=fresh();
  for(const patch of [{visited:2},{visited:-1},{memories:4},{memories:32},{ending:1},{ending:4},
    {stages:[]},{stages:[null,F.empty(),F.empty()]}]){
    assert.throws(()=>reload({...s,finale:{...s.finale,...patch}}));
  }
  for(const patch of [{mask:4},{mask:3,bell:1},{bell:true},{mask:3,bell:true,wins:1,until:1},
    {mask:15,bell:true,wins:1},{until:1},{mask:16,bell:true}]){
    const f=F.fresh();f.visited=1;Object.assign(f.stages[0],patch);
    assert.throws(()=>reload({...s,finale:f}));
  }
  const done=cleared();done.finale.ending=3;
  assert.throws(()=>reload(done));
});
