// CP08 • Os três cenários usam a mesma pedra, sombra, água e formas básicas.
const LastArt=(()=>{
  "use strict";
  const brass=0xd8924a,iron=0x3c3542,bone=0xe5cfaa,ember="#ff733f",ink=0x1e2939;
  const shades=[0x793328,0x66578b,0x186777],lights=["#ff9e42","#ecc8ff","#83ffe2"];
  const cloth=["#52231f","#4c3f70","#154d64"];
  function arch(g,x,z,w,h,tint){
    for(const s of [-1,1]){
      part(g,iron,x+s*w,h*.38,z,.2,h*.76,.24,round);
      for(const y of [.26,h*.6,h*.73])part(g,brass,x+s*w,y,z,.32,.15,.33,round);
      part(g,bone,x+s*w*.51,h*.851,z,Math.hypot(w,h*.29),.26,.3).rotation.z=-s*Math.atan2(h*.29,w);
      part(g,tint,x+s*w*.66,h*.82,z,.072,.25,.11,gem);
    }
    part(g,tint,x,h,z,.2,.43,.19,gem);
  }
  function landmark(g,i,x,z,k,alongPath=false){
    const tint=lights[i];
    if(!i){
      const h=2.7+(k%3)*.88;
      part(g,iron,x,h*.43,z,1.12,h,.99,round);
      part(g,0x923c26,x,h,z,.67,1.25,.67,round);
      for(const y of [.45,h*.55,h*.86,h+1])part(g,brass,x,y,z,y>h?.83:1.18,.17,y>h?.8:1.11,round);
      for(let j=-2;j<=2;j++)part(g,ember,x+j*.26,1.34,z+.96,.17,1.2-.16*Math.abs(j),.1);
      for(const s of [-1,1]){
        part(g,iron,x+s*1.28,1.1,z,.21,2.8,.22,round);
        part(g,brass,x+s*1.28,2.38,z,.26,.33,.25,round);
        part(g,tint,x+s*.24,h+1.15,z,.18,.56,.2,gem);
      }
    }else if(i===1){
      const h=3.9+.9*(k%2);
      const window=group(x,0,z,g);
      window.rotation.y=alongPath?(z<0?-.84:Math.PI+.84):0;
      arch(window,0,0,1.48,h,tint);
      for(let j=-2;j<=2;j++){
        part(window,j%2?"#9d85dd":"#6fa7dd",.47*j,h*.43,0,.21,1.82-.25*Math.abs(j),.07,gem);
        part(window,brass,.47*j,h*.42,.06,.044,2.7,.045);
      }
      part(window,brass,0,h*.53,.1,.73,1,.73,halo).rotation.x=Math.PI/2;
      part(window,shades[i],0,-1.35,0,1.37,4.15,1.2,cone).rotation.z=Math.PI;
      // Inclua os vitrais no mesmo lote estático da margem ou arena.
      window.updateMatrix();
      for(const piece of window.children.slice()){
        piece.applyMatrix4(window.matrix);
        g.add(piece);
      }
      g.remove(window);
    }else{
      part(g,ink,x,-.41,z,1.88,.88,1.63,round);
      for(let j=-2;j<=2;j++){
        const h=1.6+Math.cos(k*.91+j);
        part(g,j%2?0x377f99:0x287879,x+.48*j,h*.4,z,.27,h,.29,round).rotation.z=-j*.21;
        part(g,tint,x+.65*j,h*.88,z,.21,.31,.22,gem);
      }
      for(let n=0;n<6;n++)part(g,"#79d8ff",x+Math.sin(n)*.7,2.67+(n+k)%6*.34,z+.52*Math.cos(n),.06,.07,.06,gem);
    }
  }
  function set(i,origin){
    const o=Finale.maps[i].offset,tint=lights[i];
    const land=group(origin),route=group(0,0,0,land),arena=group(Finale.arenaX,0,0,land);
    route.rotation.y=i===1?Math.PI/2:0;
    sea(land,18,-1.06,135,156);
    const banks=group(0,0,0,route),bridge=group(18,0,o,route);
    const dial=group(11.5,0,o,route);
    for(const [u,w] of [[7,14.4],[29.5,15.4]]){
      paving(route,u,0,w,11.76,false,i);
      part(banks,shades[i],u,-.8,0,w,1.54,11.72);
      for(const s of [-1,1]){
        part(banks,brass,u,.05,5.73*s,w,.11,.17);
        for(let j=-6;j<=6;j++){
          const x=u+j,z=5.79*s;
          part(banks,iron,x,.01,z,.88,.24,.48);
          part(banks,tint,x,.16,z,.31,.04,.1);
          if(j%3===0){
            part(banks,shades[i],x,-.66,z,.55,2.62,.52,cone).rotation.z=Math.PI;
            if(s===-1||i===1)landmark(banks,i,x,z+s*1.46,j+6+(u===7?0:1),true);
          }
        }
      }
      if(!i){
        for(const side of [-1,1])part(banks,brass,u,.045,o+.76*side,w,.085,.14);
        for(let j=-6;j<=6;j++)part(banks,iron,u+j,.012,o,.38,.043,2.44);
        for(let j=-3;j<=3;j++)part(banks,ember,u+j*1.71,.018,3.92,.96,.03,.08);
      }else{
        for(const r of [2.02,2.21,4.1])part(banks,r>3?tint:brass,u,.019,0,r,1,r,trimRing);
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8;
          part(banks,brass,u+2.5*Math.sin(a),.023,2.5*Math.cos(a),.09,.027,.26,gem).rotation.y=a;
        }
      }
    }
    if(i!==1)for(const x of [15,21])landmark(banks,i,x,-6.65,2);
    for(let j=0;j<13;j++){
      const x=(j-6)*.64;
      part(bridge,i===0?iron:i===1?0x9283a9:0x358899,x,-.16,0,.61,.3,3.46);
      for(const s of [-1,1]){
        part(bridge,brass,x,.034,s*(i===0?.76:1.6),.67,.081,.13);
        part(bridge,tint,x,.06,1.68*s,.22,.11,.13,gem);
        if(j%4===0){
          if(i===1){
            part(bridge,brass,x,2.62,1.77*s,.037,5.37,.04,round);
            part(bridge,tint,x,.66,1.77*s,.12,.25,.12,gem);
          }else if(i===2){
            for(let k=0;k<5;k++)part(bridge,brass,x,.48*k,1.86*s,.19,1,.36,halo).rotation.set(Math.PI/2,k%2*.95,0);
          }
        }
      }
    }
    for(const s of [-1,1]){
      part(banks,brass,11.5,1.29,o+s*1.39,.12,2.6,.12,round);
      part(banks,tint,11.5,2.7,o+s*1.39,.14,.33,.14,gem);
      part(banks,iron,35,1.71,s*1.89,.34,3.42,.36,round);
      part(banks,brass,35,3.36,s*1.89,.51,.25,.54,round);
      part(banks,shades[i],35,3.96,s,.38,.43,2.39).rotation.x=s*.51;
    }
    part(banks,tint,35,4.61,0,.29,.62,.28,gem);
    part(banks,brass,11.5,2.61,o,.4,.21,3.24);
    part(banks,brass,11.5,2.24,o,.51,.83,.51,round);
    part(banks,tint,11.5,1.87,o,.67,.15,.67,round);
    part(dial,tint,0,.045,0,1.34,1,1.34,halo);
    for(const s of [-1,1])part(dial,tint,.42,.063,s*.29,.09,.034,.88).rotation.y=s*.73;
    paving(arena,0,0,0,0,true,i);
    part(arena,shades[i],0,-.83,0,8.27,1.6,8.27,circle);
    for(const r of [2.9,5.68,5.93,7.77])part(arena,r>7?tint:brass,0,.025,0,r,1,r,trimRing);
    for(let j=0;j<48;j++){
      const a=j*Math.PI/24,x=Math.sin(a),z=Math.cos(a);
      part(arena,j%4?brass:tint,x*7.97,.12,z*7.97,.13,.14,j%4?.3:.65,gem).rotation.y=a;
      if(j%4===0&&z<-.28)landmark(arena,i,x*10.12,z*10.12,j);
      if(j%4===0)part(arena,tint,x*5.38,.046,z*5.38,.08,.029,.26,gem).rotation.y=a;
    }
    if(!i)for(const z of [-3,0,3]){
      const w=z?14.51:15.6;
      for(const side of [-1,1])part(arena,brass,0,.012,z+side*.65,w,.04,.086);
    }
    for(const [g,k] of [[banks,"coast"],[bridge,"link"],[dial,"dial"],[arena,"ring"]])
      assemble(g,"last-"+i+k);
    return {land,route,bridge,arena,dial};
  }
  function train(body,arm){
    part(body,iron,0,.73,0,2.47,.56,3.96);
    part(body,0x882f29,0,1.53,.13,.94,3.36,.96,round).rotation.x=Math.PI/2;
    for(const z of [-1.18,-.37,.59,1.52])part(body,brass,0,1.5,z,1.03,.17,1.02,round).rotation.x=Math.PI/2;
    part(body,iron,0,2.36,-1.16,2.13,1.52,1.23);
    part(body,brass,0,3.19,-1.16,2.53,.23,1.64);
    part(body,iron,0,2.64,.77,.41,1.16,.41,round);
    part(body,brass,0,3.2,.77,.57,.19,.57,round);
    part(body,ember,0,3.33,.77,.44,.22,.42,round);
    part(body,ink,0,1.39,1.89,1.75,.72,.29);
    for(const s of [-1,1]){
      for(const z of [-1.23,0,1.23]){
        part(body,iron,1.16*s,.59,z,.54,.36,.54,round).rotation.z=Math.PI/2;
        part(body,brass,1.37*s,.59,z,.27,.09,.27,round).rotation.z=Math.PI/2;
        part(body,0xaf4e3e,s*.96,1.79,z,.29,.46,.42,gem);
      }
      part(body,"#ffcf72",s*.44,1.95,1.92,.27,.15,.14,gem).rotation.z=.42*s;
      part(body,ember,s*.55,2.8,-.5,.61,.34,.05);
      for(let j=0;j<4;j++){
        part(arm,bone,s*(.12+.22*j),1.52,2.06,.12,.43,.11,cone).rotation.z=Math.PI;
        part(arm,brass,s*(.14+.31*j),.59,2.19,.21,.25,.64,gem).rotation.x=.55;
      }
    }
  }
  function angel(body,arm,prior){
    const tint=prior?lights[1]:lights[2];
    part(body,prior?0x52326e:0x163c55,0,1.24,0,1.13,2.44,.86,cone);
    part(body,bone,0,2.08,0,.61,.84,.62,gem);
    part(body,ink,0,2.12,.36,.44,.66,.34,gem);
    part(body,tint,0,2.23,-.41,1.18,1,1.18,halo).rotation.x=Math.PI/2;
    for(const s of [-1,1]){
      part(body,brass,.43*s,1.19,.48,.13,1.92,.1).rotation.z=.38*s;
      part(body,brass,.38*s,2.84,0,.19,1.05,.19,cone).rotation.z=-s*.36;
      if(prior){
        for(let j=0;j<7;j++){
          const x=.69+.25*j,y=1.21+.12*j;
          part(arm,j%2?0x9685cd:bone,s*x,y,-.32,.29,1.34,.21,gem).rotation.z=-s*(.43+.092*j);
          part(arm,tint,s*(x+.46),y+.69,-.32,.08,.36,.13,gem).rotation.z=-s*.84;
        }
      }else{
        part(arm,brass,s*.47,1.34,1.04,.95,.17,1.13).rotation.z=.29*s;
        part(arm,bone,s*.47,1.42,1.04,.91,.12,1.07).rotation.z=.29*s;
        for(let j=0;j<3;j++){
          const a=s*(.62+j*.99);
          const x=1.77*Math.sin(a),z=1.62*Math.cos(a);
          part(arm,0x428b8f,x,1.86,z,.52,.77,.12).rotation.y=a;
          part(arm,tint,x,1.86,z,.22,.39,.15,gem).rotation.y=a;
        }
      }
    }
    part(body,tint,0,1.36,.58,.16,.39,.11,gem);
  }
  function model(i,id){
    const boss=id===-1,echo=i===2&&!boss,kind=echo?[3,4,5,0,1][id]:i;
    const tint=echo?["#64ffdc","#ff8ca5","#d2f9ff",lights[0],lights[1]][id]:lights[i];
    const root=group(),body=group(0,0,0,root),arm=group(0,0,0,body);
    const m={i:id,root,body,arm,p:root.position,legs:[],finalBoss:boss,tint,kind};
    m.life=boss?Finale.maps[i].life:240+id*48+i*31;
    shadow(root,boss?5.26:2.86,boss?3.7:1.95);
    if(boss){
      if(!i)train(body,arm);
      else angel(body,arm,i===1);
      root.scale.setScalar(i===0?1.12:1.4);
    }else{
      m.radius=id%2?2.91:2.24;
      warning(m);m.zone.scale.set(m.radius,1,m.radius);
      const coat=echo?0x255664:shades[i];
      part(body,coat,0,1.01,0,1.02,1.03,.87,kind===0?cube:cuirass);
      part(body,iron,0,1.66,0,.44,.63,.45,gem);
      part(body,tint,0,1.73,.33,.28,.073,.1,gem);
      for(const s of [-1,1]){
        part(body,brass,s*.32,.45,0,.19,.81,.18,round);
        part(body,iron,s*.32,.16,.11,.46,.28,.58);
        part(body,tint,s*.43,1.21,.24,.13,.31,.14,gem);
        if(kind===1||kind===4){
          for(let k=0;k<4;k++)part(arm,k%2?tint:bone,s*(.62+k*.25),1.38+k*.11,-.26,.24,.83,.15,gem).rotation.z=-s*.79;
        }else if(kind===0){
          part(arm,iron,s*.71,1.21,.42,.36,.42,.73);
          part(arm,tint,s*.71,1.25,.84,.25,.25,.19,gem);
          part(body,brass,s*.35,1.69,-.29,.14,1.29,.15,round);
        }else{
          part(body,bone,.23*s,2,0,.14,.79,.14,cone).rotation.z=-.32*s;
          part(arm,tint,s*.68,1,.56,.09,.09,kind===5?1.94:.9);
        }
      }
      if(id%2)part(body,tint,0,2.26,-.04,.48,1,.48,halo);
    }
    for(const [g,k] of [[body,"body"],[arm,"arm"]])assemble(g,"last-"+i+"-"+id+k);
    return m;
  }
  return {set,model,cloth,lights};
})();
