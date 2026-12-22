const test=require('node:test'),assert=require('node:assert/strict'),V=require('../src/vigilia');
test('the extension connects the city to the new plaza without opening the sea',()=>{
  assert(V.inside(0,5));assert(V.walkable(0,8));assert(V.walkable(0,10));
  assert(!V.walkable(7,8));assert(!V.walkable(0,16));assert(!V.walkable(-5.5,12));assert(!V.walkable(-1.2,12));
  for(const s of V.sites)assert(V.walkable(s.x,s.z),s.id);
});
test('NPCs have finite interaction radius and are reachable',()=>{
  for(const s of V.sites)assert.equal(V.nearest(s.x,s.z).id,s.id);
  assert.equal(V.nearest(0,0),null);
});
test('commerce is bounded by local funds and NPC role, without negative costs',()=>{
  assert.deepEqual(V.purchase('alquimista','one',30,0,77),{cost:30,potions:1,hp:77});
  assert.deepEqual(V.purchase('alquimista','three',90,1,77),{cost:90,potions:4,hp:77});
  assert.equal(V.purchase('alquimista','three',89,1,77),null);
  assert.equal(V.purchase('guarda','one',400,1,77),null);
  assert.equal(V.purchase('estalagem','rest',19,3,70),null);
  assert.equal(V.purchase('estalagem','rest',20,3,100),null);
  assert.deepEqual(V.purchase('estalagem','rest',20,3,70),{cost:20,potions:3,hp:100});
});
