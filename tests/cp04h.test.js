const test=require("node:test"),assert=require("node:assert/strict");
const V=require("../src/varzea"),C=require("../src/campaign");
test("Duas vias ligam a estrada à gruta, mantendo o canal fechado",()=>{
  for(let z=5;z<=19;z+=.25) for(const x of [32.5,42.5])assert(V.valid(x,z));
  for(let x=32.5;x<=42.5;x+=.25)assert(V.valid(x,18));
  assert(!V.valid(37,10));assert(!V.valid(37,23));
});
test("Contratos independentes e progresso persistente",()=>{
  for(let mask=0;mask<=7;mask++){
    const n=Number((mask&3)===3),boss=Number(!!(mask&4));
    assert.equal(V.reward(mask),150*(n+boss));
    assert.equal(C.progression({caveMask:mask}).xp,100*n+180*boss);
  }
  assert.equal(V.reward(undefined),0);
});
