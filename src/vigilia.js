/* CP04G — Praça do Bronze: shared layout, commerce and 3D/2D appearance. */
(function(root){
  "use strict";
  const bounds=Object.freeze({minX:-8.5,maxX:6.1,minZ:4.8,maxZ:14.5});
  const sites=Object.freeze([
    {id:"alquimista",name:"Mara, alquimista",label:"Alquimista",x:-5.5,z:9.8,color:0x418d7f,description:"Poções de cura preparadas com ervas das margens."},
    {id:"estalagem",name:"Bento, estalajadeiro",label:"Estalagem",x:3.6,z:12.6,color:0x9a5938,description:"Descanse junto à lareira da Estalagem do Bronze."},
    {id:"guarda",name:"Dário, guarda de Vigília",label:"Guarda",x:3.5,z:8.2,color:0x536e97,description:"A ponte a leste leva à Várzea. Iara trabalha perto do sino. A praça é um refúgio: compre poções antes de enfrentar o Guardião."}
  ].map(Object.freeze));
  const blocks=Object.freeze([
    {x:-5.5,z:12,w:3.2,d:2.2},{x:3.6,z:14.1,w:3.3,d:1.7},
    {x:-1.2,z:12.0,w:2.1,d:1.8}
  ].map(Object.freeze));
  const inside=(x,z)=>x>bounds.minX&&x<bounds.maxX&&z>bounds.minZ&&z<bounds.maxZ;
  const walkable=(x,z)=>inside(x,z)&&!blocks.some(b=>Math.abs(x-b.x)<b.w/2+.22&&Math.abs(z-b.z)<b.d/2+.22);
  const nearest=(x,z,max=2.2)=>sites.map(s=>({s,d:Math.hypot(x-s.x,z-s.z)}))
    .filter(p=>p.d<=max).sort((a,b)=>a.d-b.d)[0]?.s||null;
  function purchase(site,action,coins,potions,hp){
    const allowed=site==="alquimista"?{one:[30,1],three:[90,3]}:{};
    if(site==="estalagem"&&action==="rest") return hp<100&&coins>=20?{cost:20,potions,hp:100}:null;
    const offer=Object.hasOwn(allowed,action)?allowed[action]:null;
    return offer&&coins>=offer[0]?{cost:offer[0],potions:potions+offer[1],hp}:null;
  }
  function build(a){
    const {world,shore,group,part,paving,glow,round,cone,gem,cube}=a;
    const bronze=0xb58b43,stone=0x586074,wood=0x55382e,trim=0x293343,
      mint="#a5f8d4",amber="#ffc46b",slate=0x314b55;
    const p=(...args)=>part(...args);
    // Continuation of the island, without overlapping the original paving.
    p(world,stone,-1.2,-.64,11.25,16,1.24,7.5);
    paving(shore,-1.2,11.25,16,7.5);
    for(const z of [8,14.9]) for(const x of [-8.7,6.3]){
      p(world,trim,x,.48,z,.52,.98,.52);
      p(world,bronze,x,1.04,z,.66,.18,.66);
    }
    for(const x of [-8.7,6.3]) for(let z=8.5;z<15;z+=1.1)
      p(world,stone,x,.28,z,.45,.55,1.05);
    // Canal-facing shopfronts. Each module reuses the cube, cone and palette.
    function building(x,z,w,h,roofColor,accent){
      const g=group(x,0,z,world);
      p(g,stone,0,h/2,0,w,h,2.6);
      p(g,trim,0,.25,0,w+.15,.45,2.72);
      for(const y of [1.32,h-.22]) p(g,wood,0,y,-1.36,w+.08,.15,.12);
      for(const s of [-1,1]){
        p(g,wood,s*(w/2-.09),h/2,-1.38,.18,h,.17);
        p(g,roofColor,s*w*.253,h+.56,0,w*.57,.19,3.0).rotation.z=-s*.52;
        p(g,bronze,s*(w/2+.05),h-.05,-1.4,.13,.18,.14);
        p(g,trim,s*w*.29,2.03,-1.37,.67,1.02,.16);
        p(g,accent,s*w*.29,2.04,-1.46,.42,.75,.08);
        p(g,wood,s*w*.29,2.03,-1.51,.055,.82,.07);
        p(g,wood,s*w*.29,2.12,-1.51,.48,.055,.07);
      }
      p(g,wood,0,.83,-1.41,.77,1.64,.16);
      p(g,bronze,.24,.78,-1.51,.09,.09,.09,round);
      // Detalhes nas fachadas voltadas para o canal, visíveis na câmera inicial.
      for(const s of [-1,1]){
        p(g,wood,s*(w/2-.12),h/2,1.38,.18,h,.15);
        p(g,trim,s*w*.27,2.03,1.38,.7,1.0,.15);
        p(g,accent,s*w*.27,2.03,1.47,.44,.73,.07);
        p(g,wood,s*w*.27,2.03,1.52,.06,.79,.06);
        p(g,wood,s*w*.27,2.04,1.52,.48,.055,.06);
        p(g,wood,s*w*.24,h-.45,1.4,w*.54,.14,.12).rotation.z=s*.35;
      }
      for(const y of [.5,1.37,h-.22])p(g,wood,0,y,1.4,w,.14,.12);
      p(g,bronze,0,.78,1.47,.45,.52,.065).rotation.z=.785;
      p(g,trim,0,h+1.05,0,.16,.16,3.1);
      p(g,stone,w*.31,h+.92,.47,.48,1.3,.53);
      p(g,trim,w*.31,h+1.56,.47,.58,.16,.66);
      p(g,bronze,0,2.05,-1.52,.6,.4,.08);
      p(g,accent,0,2.05,-1.59,.22,.22,.08,gem);
      glow(x,2.1,z-1.65,2.6,0xffad56,.45);
    }
    building(-5.5,15.5,3.8,3.2,slate,mint);
    building(-1.0,15.7,4.4,4.2,0x743b40,amber);
    building(3.6,15.5,3.8,3.4,slate,amber);
    // Market stalls and goods. Walkable rectangles match the counter footprints.
    function stall(x,z,cloth,goods){
      const g=group(x,0,z,world);
      for(const s of [-1,1])for(const t of [-1,1]) p(g,wood,s*1.42,1.14,t*.82,.12,2.28,.12);
      p(g,wood,0,.57,0,2.9,1.05,1.38);
      p(g,bronze,0,1.13,0,3.05,.13,1.49);
      for(let i=0;i<7;i++){
        const a=p(g,i%2?cloth:0xd3bc8e,-1.35+i*.45,2.52,0,.45,.11,2.1);
        a.rotation.x=-.13;
        p(g,i%2?cloth:0xd3bc8e,-1.35+i*.45,2.35,-1.03,.45,.28,.07);
      }
      for(let i=0;i<5;i++){
        const x=-1.05+i*.48;
        p(g,goods[i%goods.length],x,1.32,-.3,.24,.35,.24,round);
        p(g,bronze,x,1.54,-.3,.13,.1,.13,round);
      }
    }
    stall(-5.5,12,0x357e72,[mint,"#d39beb","#f9886c"]);
    stall(3.6,14.1,0xa45735,[amber,0x653c2b]);
    // A well, stacked casks, banners and paving inlays.
    const g=group(-1.2,0,12,world);
    p(g,stone,0,.42,0,1.03,.85,1.03,round);
    p(g,trim,0,.87,0,1.13,.16,1.13,round);
    p(g,0x287879,0,.96,0,.85,.06,.85,round);
    for(const s of [-1,1]) p(g,wood,s*.92,1.61,0,.14,2.0,.14);
    p(g,wood,0,2.55,0,2.12,.15,.16);
    p(g,bronze,0,2.18,0,.04,.7,.04);
    for(const x of [-7.75,5.5])for(const z of [10.9,13.1]){
      p(world,wood,x,.42,z,.38,.84,.38,round);
      for(const y of [.12,.63])p(world,bronze,x,y,z,.41,.07,.41,round);
    }
    for(const x of [-7,4.8]){
      p(world,trim,x,1.49,7.75,.25,3,.25);
      p(world,bronze,x,2.95,7.75,.45,.15,.45);
      p(world,amber,x,3.17,7.75,.25,.4,.25,gem);
      glow(x,3.15,7.75,3.4,0xffa34c,.7);
    }
    for(let z=7.2;z<14.3;z+=.75){
      p(world,bronze,.2,.008,z,.14,.025,.27).rotation.y=.78;
      p(world,bronze,-.2,.008,z,.14,.025,.27).rotation.y=-.78;
    }
    // Three static civilian silhouettes merged into the same district batches.
    for(const site of sites){
      const n=group(site.x,0,site.z,world);
      p(n,trim,0,.17,0,.48,.35,.35);
      p(n,site.color,0,.76,0,.44,1.1,.37,cone);
      p(n,site.color,0,1.02,0,.54,.61,.34);
      p(n,0xc9a183,0,1.53,0,.34,.43,.34,round);
      p(n,trim,0,1.78,0,.42,.17,.42,round);
      for(const s of [-1,1]){
        p(n,site.color,s*.31,1.0,0,.15,.55,.16).rotation.z=-s*.23;
        p(n,0xc9a183,s*.38,.72,0,.15,.19,.16);
      }
      p(n,bronze,0,.87,.19,.4,.1,.05);
      p(n,amber,0,2.25,0,.15,.22,.15,gem);
    }
  }
  function draw2d(a){
    const {box,disc,upright,shape,glow,restore,floor}=a;
    floor(-1.2,11.25,16,7.5,"#233247bd");
    for(const x of [-8.7,6.3]) box(x-.2,7.5,.4,7.5,"#536277");
    for(const [x,w,h] of [[-5.5,3.8,3.2],[-1,4.4,4.2],[3.6,3.8,3.4]]){
      upright(x,15.5);box(-w/2,-h,w,h,"#485065");
      shape("#324e59",-w*.57,-h,w*.57,-h,0,-h-1.1);
      box(-.4,-1.55,.8,1.55,"#563629");
      for(const s of [-1,1]){box(s*w*.29-.3,-2.45,.6,.94,"#192a38");box(s*w*.29-.18,-2.3,.36,.65,"#f3b76a");}
      restore();
    }
    for(const [x,z,col] of [[-5.5,12,"#357e72"],[3.6,14.1,"#a45735"]]){
      upright(x,z);box(-1.45,-1.1,2.9,.95,"#77523b");
      for(let i=0;i<7;i++)box(-1.6+i*.46,-2.5,.46,.45,i%2?col:"#d3bc8e");
      for(let i=0;i<5;i++)box(-1.15+i*.5,-1.5,.19,.35,i%2?"#a5f8d4":"#dfb676");
      restore();
    }
    disc(-1.2,12,1.08,"#4c5b6d","#b58b43",.12);
    disc(-1.2,12,.79,"#287879");
    for(const s of sites){
      upright(s.x,s.z);shape("#"+s.color.toString(16).padStart(6,"0"),-.45,0,0,-1.6,.45,0);
      disc(0,-1.48,.26,"#c9a183");disc(0,-2.12,.11,"#ffc46b");restore();
    }
  }
  const api=Object.freeze({bounds,sites,blocks,inside,walkable,nearest,purchase,build,draw2d});
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SinosVigilia=api;
})(globalThis);
