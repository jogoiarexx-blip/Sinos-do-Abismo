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
  function sectors() {
    const batches=new Map();
    return {
      add(id,mesh) {
        if(!batches.has(id)) batches.set(id,[]);
        batches.get(id).push(mesh);
      },
      cull(frustum) {
        for(const meshes of batches.values())
          for(const mesh of meshes) mesh.visible=frustum.intersectsBox(mesh.boundingBox);
      },
      get size(){return batches.size;}
    };
  }
  const api=Object.freeze({create,sectors});
  if(typeof module!=="undefined" && module.exports) module.exports=api;
  else root.SinosRender=api;
})(globalThis);
