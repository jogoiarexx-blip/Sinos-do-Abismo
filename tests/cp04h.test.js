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
const H=require("../src/hunt");
test("Prazos por encontro e XP de repetição",()=>{
  const original=H.empty();
  for(const [slot,minutes,xp] of [[0,2,10],[4,2,10],[5,5,20],[7,5,20],[10,3,25],[11,15,0]]){
    const {hunt}=H.reward(original,slot,true,100,.99);
    assert.equal(hunt.until[slot],100+minutes*60000);
    assert.equal(C.progression({hunt}).xp,xp);
    assert.equal(original.until[slot],0);
  }
});
test("Venda reserva uma armadura e não permite revenda do mesmo lote",()=>{
  const first=H.reward(H.empty(),0,false,1,.99).hunt;
  const second=H.reward(first,0,true,2,0).hunt;
  const {hunt,value}=H.sale(second);
  assert.equal(value,30);
  assert.equal(hunt.stock[4],1);
  assert.equal(hunt.sales,30);
  assert.equal(H.sale(hunt).value,0);
  assert.equal(second.stock[4],2);
});
test("Migra ponte antiga e valida equipamento, estoque e prazos",()=>{
  const hunt=H.read({kills:2,armor:0,hunt:H.empty()});
  assert.deepEqual(hunt.until.slice(0,3),[1,1,0]);
  assert.throws(()=>H.read({kills:2,armor:10,hunt}));
  hunt.stock[6]=1;
  assert.deepEqual(H.read({kills:2,armor:10,hunt}),hunt);
  hunt.stock[0]=-1;
  assert.throws(()=>H.read({kills:2,hunt}));
  hunt.stock[0]=0;
  hunt.until.pop();
  assert.throws(()=>H.read({kills:2,hunt}));
});
