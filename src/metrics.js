/* CP10 · Uma amostra local da partida. Histograma fixo, sem guardar quadros. */
(function(root){
  "use strict";
  function create(){
    const bins=new Uint32Array(1001);
    let mode,frames,elapsed,slowest,calls,triangles,textures,geometries,bytes;
    function reset(){
      bins.fill(0);
      mode="";
      frames=elapsed=slowest=calls=triangles=textures=geometries=bytes=0;
    }
    reset();
    function add(kind,ms,info,payload){
      if(!Number.isFinite(ms)||ms<=0)return;
      if(mode!==kind){reset();mode=kind;}
      elapsed+=ms;
      frames++;
      bins[Math.min(1000,Math.round(ms))]++;
      slowest=Math.max(slowest,ms);
      bytes+=payload;
      if(info.memory){
        calls=Math.max(calls,info.render.calls);
        triangles=Math.max(triangles,info.render.triangles);
        textures=Math.max(textures,info.memory.textures);
        geometries=Math.max(geometries,info.memory.geometries);
      }
    }
    function read(){
      if(!frames)return null;
      let target=Math.ceil(frames*.95),p95=0;
      while(target>bins[p95])target-=bins[p95++];
      return {mode,frames,seconds:elapsed/1000,fps:frames*1000/elapsed,
        p95ms:p95,maxFrameMs:slowest,peakCalls:calls,peakTriangles:triangles,
        peakTextures:textures,peakGeometries:geometries,trafficKBps:bytes/elapsed};
    }
    return Object.freeze({reset,add,read});
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={create};
  else root.SinosMetrics={create};
})(globalThis);
