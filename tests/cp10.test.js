const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const Render=require("../src/render-resources"),Metrics=require("../src/metrics");
const C=require("../src/campaign");

test("O carregamento inicial do Pages permanece local e abaixo de 15 MiB",()=>{
  const root=path.resolve(__dirname,".."),html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const scripts=[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
  assert.ok(scripts.includes("game.js")&&scripts.includes("vendor/three.min.js"));
  assert.equal(new Set(scripts).size,scripts.length);
  let bytes=Buffer.byteLength(html);
  for(const file of scripts){
    assert.match(file,/^(?:(?:src|vendor)\/)?[a-z0-9.-]+\.js$/i);
    bytes+=fs.statSync(path.join(root,file)).size;
  }
  assert.ok(bytes<=15*1024**2,bytes);
});

test("A troca de câmera preserva a matriz e a cor de cada instância, inclusive no retorno",()=>{
  const T=require("../vendor/three.min.js");
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),4);
  const items=[0,1,2,3].map(i=>{
    const matrixWorld=new T.Matrix4().makeTranslation(i,1,2);
    mesh.setMatrixAt(i,matrixWorld);
    mesh.setColorAt(i,new T.Color(i/4,0,1));
    return {matrixWorld};
  });
  mesh.computeBoundingBox();
  const sectors=Render.sectors();
  sectors.add(0,mesh,Render.compact(mesh,items));
  function view(ids){
    sectors.cull({intersectsBox:b=>b.max.x===3.5,intersectsSphere:s=>ids.includes(s.center.x)});
    assert.equal(mesh.count,ids.length);
    assert.equal(mesh.visible,!!ids.length);
    ids.forEach((id,i)=>{
      const m=new T.Matrix4(),color=new T.Color();
      mesh.getMatrixAt(i,m);mesh.getColorAt(i,color);
      assert.ok(m.equals(items[id].matrixWorld));
      assert.equal(color.r,id/4);
    });
  }
  view([1,3]);
  const revision=mesh.instanceMatrix.version;
  view([1,3]);view([]);view([1]);
  assert.equal(mesh.instanceMatrix.version,revision);
  view([0,2,3]);view([0,1,2,3]);
});

test("O monitor guarda o P95, inclusive travadas, e separa as sessões e os modos de desenho",()=>{
  const m=Metrics.create(),info={render:{calls:46,triangles:60000},memory:{textures:2,geometries:25}};
  assert.equal(m.read(),null);
  for(let i=0;i<19;i++)m.add("host",20,info,1000);
  m.add("host",620,{...info,render:{calls:50,triangles:30000}},1000);
  const s=m.read();
  assert.deepEqual(s,{mode:"host",frames:20,seconds:1,fps:20,p95ms:20,maxFrameMs:620,
    peakCalls:50,peakTriangles:60000,peakTextures:2,peakGeometries:25,trafficKBps:20});
  m.add("host",1234,info,0);
  assert.equal(m.read().p95ms,620);
  m.add("solo",1600,{render:{calls:0}},0);
  assert.equal(m.read().p95ms,1000);
  assert.equal(m.read().maxFrameMs,1600);
  assert.equal(m.read().peakTextures,0);
  assert.equal(m.read().frames,1);
  m.reset();
  assert.equal(m.read(),null);
});

test("O Atlas aceita os três campos da CP01 e rejeita relatórios e arquivos sem campanha",()=>{
  const defaults={schemaVersion:1,kills:0,guardians:0,assists:0,receipts:[],pending:null,extractedAt:0,
    fragments:0,memory:false,contract:false,tempered:false,rescued:false,rune:"",win:false,potions:3,
    fallen:[],weapon:0,armor:0,spent:0,duoKills:0};
  const restore=obj=>C.decode(JSON.stringify(obj),defaults);
  assert.deepEqual(restore({kills:3,win:true,potions:2}),{...defaults,kills:3,win:true,potions:2,rescued:true,weapon:1});
  for(const obj of [{},{schemaVersion:1},{profile:"low",fps:30},{kills:1},{win:false},{kills:4,win:false}]){
    assert.throws(()=>restore(obj));
  }
});
