/* CP04F — lazy shared resources and sector visibility. */
(function(root) {
  "use strict";
  function create(three) {
    const materials=Object.create(null), geometries=new Map(), textures=new Map(), shaders=new Map();
    const cached=(map,key,create)=> {
      if(!map.has(key)) map.set(key,create());
      return map.get(key);
    };
    return Object.freeze({
      materials,
      material(color) {
        return materials[color] ??= typeof color==="string" ?
          new three.MeshBasicMaterial({color}) : new three.MeshLambertMaterial({color});
      },
      geometry:(id,factory)=>cached(geometries,id,factory),
      texture:(id,factory)=>cached(textures,id,factory),
      shader:(id,factory)=>cached(shaders,id,factory),
      counts:()=>({materials:Object.keys(materials).length,geometries:geometries.size,textures:textures.size,shaders:shaders.size})
    });
  }
  // O lote pode atravessar a tela inteira. Teste cada instância dos lotes maiores
  // contra o volume da câmera, mantendo cor e transformação no mesmo índice.
  function compact(mesh,items) {
    const geo=mesh.geometry;
    if(!geo.boundingSphere)geo.computeBoundingSphere();
    const bounds=items.map(o=>geo.boundingSphere.clone().applyMatrix4(o.matrixWorld));
    const matrices=mesh.instanceMatrix.array.slice(), colors=mesh.instanceColor?.array.slice();
    const order=Uint32Array.from(items,(_,i)=>i);
    mesh.frustumCulled=false; // O teste externo usa a caixa original, mesmo após count mudar.
    return frustum=>{
      let n=0,changed=false;
      for(let i=0;i<bounds.length;i++){
        if(!frustum.intersectsSphere(bounds[i]))continue;
        if(order[n]!==i){
          order[n]=i;
          const dst=mesh.instanceMatrix.array;
          for(let j=0;j<16;j++)dst[n*16+j]=matrices[i*16+j];
          if(colors)for(let j=0;j<3;j++)mesh.instanceColor.array[n*3+j]=colors[i*3+j];
          changed=true;
        }
        n++;
      }
      mesh.count=n;
      if(changed){
        mesh.instanceMatrix.needsUpdate=true;
        if(colors)mesh.instanceColor.needsUpdate=true;
      }
      return n>0;
    };
  }
  function sectors() {
    const batches=new Map();
    return {
      add(id,mesh,select) {
        if(!batches.has(id)) batches.set(id,[]);
        batches.get(id).push({mesh,select});
      },
      cull(frustum) {
        for(const meshes of batches.values())
          for(const item of meshes){
            const {mesh,select}=item;
            mesh.visible=frustum.intersectsBox(mesh.boundingBox)&&(!select||select(frustum));
          }
      },
      get size(){return batches.size;}
    };
  }
  const api=Object.freeze({create,sectors,compact});
  if(typeof module!=="undefined" && module.exports) module.exports=api;
  else root.SinosRender=api;
})(globalThis);
