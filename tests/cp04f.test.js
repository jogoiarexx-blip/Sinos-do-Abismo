const test=require("node:test"), assert=require("node:assert/strict");
const C=require("../src/campaign"), R=require("../src/render-resources");
const fresh=()=>({schemaVersion:1,kills:0,guardians:0,assists:0,receipts:[],pending:null,extractedAt:0,
  fragments:0,memory:false,contract:false,tempered:false,rescued:false,rune:"",win:false,potions:3,fallen:[],
  weapon:0,armor:0,spent:0,duoKills:0});
test("all 6 regions cover levels 1-100 without gaps; all 6 maps playable",()=>{
  assert.deepEqual(C.regions.map(r=>[r.min,r.max]),[[1,15],[16,30],[31,50],[51,70],[71,90],[91,100]]);
  assert.deepEqual(C.regions.filter(r=>r.playable).map(r=>r.id),["varzea","pomar","salinas","fornos","catedral","mar"]);
});
test("GDD progression boundaries, repeat victories, level 100 cap",()=>{
  for(let n=1, sum=0;n<100;n++) {
    sum+=C.requiredXP(n);
    assert.equal(C.progression({...fresh(),duoKills:Math.floor((sum-1)/30)}).level,n);
  }
  assert.equal(C.requiredXP(1),130);
  assert.equal(C.progression({...fresh(),kills:3,guardians:1}).level,2);
  assert.equal(C.progression({...fresh(),duoKills:1e7}).level,100);
  assert.equal(C.progression({...fresh(),duoKills:1e7}).talentPoints,297);
  assert.equal(C.legacyLevel({...fresh(),duoKills:1e7}),4);
});
test("CP04E migration preserves loot, pending extraction and replay receipts",()=>{
  const old={...fresh(),kills:3,win:true,rescued:true,rune:"Impacto",fallen:[0,1,2,3,4],weapon:3,
    armor:7,guardians:2,receipts:["test/1"],pending:{id:2,hp:70,revive:true},extractedAt:1,fragments:1,potions:6};
  delete old.schemaVersion;
  const migrated=C.decode(JSON.stringify(old),fresh());
  assert.deepEqual(migrated,{...old,schemaVersion:1});
  assert.deepEqual(C.decode(JSON.stringify(migrated),fresh()),migrated);
});
test("bad or unsupported backups reject without mutating current campaign",()=>{
  for(const v of [null,[],{schemaVersion:2},{fallen:[8]},{weapon:99},{potions:-1},{receipts:["a","a"]},
    {pending:{id:1,hp:70,revive:true}}]) assert.throws(()=>C.decode(JSON.stringify(v),fresh()));
});
test("resource cache factories invoked only once and sector culling selective",()=>{
  let count=0;
  const fake={MeshBasicMaterial:class {},MeshLambertMaterial:class {}},r=R.create(fake);
  assert.strictEqual(r.material("#fff"),r.material("#fff"));
  for(const name of ["geometry","texture","shader"]) {
    const a=r[name]("shared",()=>({id:++count}));
    assert.strictEqual(a,r[name]("shared",()=>({id:++count})));
  }
  assert.equal(count,3);
  assert.deepEqual(r.counts(),{materials:1,geometries:1,textures:1,shaders:1});
  const sectors=R.sectors(), a={boundingBox:1},b={boundingBox:2};
  sectors.add(0,a);sectors.add(1,b);sectors.cull({intersectsBox:n=>n===1});
  assert.equal(a.visible,true);assert.equal(b.visible,false);assert.equal(sectors.size,2);
});
