// CP06 • Arsenal. A simulação recebe o mesmo conjunto de regras no solo e na Eclusa.
const Arts=(()=>{
  "use strict";
  const roles=Paths.roles;
  let selected,branch,lastCharge=-1,burst,bolt;
  function icon(id){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    const use=document.createElementNS(svg.namespaceURI,"use");
    use.setAttribute("href","#sigil"+id);
    svg.setAttribute("aria-hidden","true");svg.append(use);
    return svg;
  }
  function choose(i,spec=save.path.specs[i]){
    const r=roles[i],unlocked=campaignProgress().level>=30;
    selected=i;branch=spec;
    $("roleBook").style.setProperty("--ink",r.tint);
    [...$("roleList").children].forEach((b,k)=>b.setAttribute("aria-pressed",String(i===k)));
    $("roleSkill").textContent=r.skill+" · "+r.resource;
    $("roleDetail").textContent=r.text+" Encha as quatro marcas e pressione F ou toque em "+r.skill+".";
    $("specHint").textContent=unlocked?"Escolha sua especialização. Troque livremente em Vigília.":
      "Nível 30 · "+r.specs[0][0]+" ou "+r.specs[1][0]+". A troca de classe mantém sua campanha.";
    $("specList").replaceChildren();
    if(unlocked) r.specs.forEach(([name,desc],k)=>{
      const b=document.createElement("button"),line=document.createElement("span");
      line.textContent=desc;
      const label=document.createElement("div");label.append(name,line);b.append(label);
      b.setAttribute("aria-pressed",String(spec===k+1));
      b.onclick=()=>choose(i,k+1);$("specList").append(b);
    });
    $("roleSave").textContent="Usar "+r.name+(spec?" · "+r.specs[spec-1][0]:"");
  }
  const canChange=()=>!save.pending&&!saveReadError&&!duo.active&&!fight.active&&!region().active&&!link&&
    (!running || (hero.p.x<6 && !viewTime));
  function open(){
    if(!canChange())return;
    clear();choose(save.path.role);
    $("roleBook").showModal();$("roleBook").scrollTop=0;
  }
  function init(){
    roles.forEach((r,i)=>{
      const b=document.createElement("button"),name=document.createElement("div"),line=document.createElement("span");
      b.id="class"+i;
      b.style.setProperty("--ink",r.tint);
      line.textContent=["Corpo a corpo","Área de efeito","Longo alcance","Cura e dano"][i]+" · "+r.range.toLocaleString("pt-BR")+" m";
      name.append(r.name,line);b.append(icon(i),name);b.onclick=()=>choose(i);
      $("roleList").append(b);
    });
    $("menuRole").onclick=$("bagRole").onclick=open;
    $("roleClose").onclick=()=>$("roleBook").close();
    $("roleSave").onclick=()=>{
      if(!canChange())return;
      const specs=save.path.specs.slice();specs[selected]=branch;
      commitProgress({path:{...save.path,role:selected,specs}},()=>{
        $("roleBook").close();equipVisual();apply();
        if(running)ui();
        if($("bag").open)showGear();
      });
    };
    $("technique").onclick=use;
    apply();
  }
  // As quatro paletas partilham posição, normais e índices. Somente a cor varia.
  function palette(suit,i){
    const original=shells.get("ferrante"+solid.id);
    if(!i){suit.geometry=original;return;}
    suit.geometry=resources.geometry("suit"+i,()=>{
      const g=new T.BufferGeometry(),src=original.attributes.color,color=src.clone();
      g.setIndex(original.index);
      for(const k of ["position","normal"])g.setAttribute(k,original.attributes[k]);
      const swaps=[
        [0x99182a,0x006d82,0x297348,0x922456],
        [0xeb3428,0x69ffef,0xbfef60,0xff68b0],
        [0xb21528,0x18b2ca,0x77b746,0xbd306b],
        [0x782330,0x205076,0x214632,0x6e244d],
        [0xf2ab46,0x90e7f7,0xb6cb61,0xffb47e],
        [0x39466a,0x265064,0x334a33,0x62385d]
      ].map(row=>[new T.Color(row[0]),new T.Color(row[i])]);
      const v=new T.Color();
      for(let j=0;j<color.count;j++){
        v.fromBufferAttribute(src,j);
        for(const [from,to] of swaps){
          if(Math.abs(v.r-from.r)+Math.abs(v.g-from.g)+Math.abs(v.b-from.b)<.0001){
            color.setXYZ(j,to.r,to.g,to.b);break;
          }
        }
      }
      return g.setAttribute("color",color);
    });
  }
  function dress(a,i,spec,relic){
    Object.assign(a,{role:i,spec,relic,focus:0,ward:0,aimX:null,aimZ:null});
    palette(a.suit,i);
    if(a.regalia)a.arm.remove(a.regalia);
    if(a.mantle)a.body.remove(a.mantle);
    const r=roles[i],ornament=a.regalia=group(0,0,0,a.arm);
    a.arm.children[0].visible=a.arm.children[1].visible=a.arm.children[2].visible=!i;
    const mantle=a.mantle=group(0,0,0,a.body);
    if(i===1){
      for(const k of [-1,1]){
        part(mantle,r.tint,k*.41,1.92,-.14,.11,.52,.12,gem).rotation.z=-k*.32;
        part(mantle,0x4f9cad,k*.51,1.31,0,.2,.28,.2,gem);
      }
      part(ornament,gold,0,0,.6,.09,.1,2.05);
      for(const k of [-1,0,1])part(ornament,r.tint,k*.21,0,1.51,.12,.14,k?.35:.65,gem).rotation.y=k*.4;
    }else if(i===2){
      for(let k=-1;k<=1;k++)part(mantle,r.tint,.33+k*.12,1.31,-.46,.038,1.34,.038).rotation.z=-.21;
      part(mantle,0x8c5735,.19,1,-.52,.22,.94,.21,round).rotation.z=-.21;
      for(const k of [-1,1]){
        part(ornament,0x85613e,0,k*.43,.55,.11,1,.13).rotation.x=-k*.54;
        part(ornament,r.tint,0,k*.89,.26,.08,.29,.1,gem);
      }
      part(ornament,"#d7ffe4",0,0,.26,.025,1.78,.025);
      part(ornament,r.tint,0,0,.92,.05,.05,1.2);
      part(ornament,r.tint,0,0,1.55,.1,.1,.3,gem);
    }else if(i===3){
      for(const k of [-1,1])
        part(mantle,0xc53f74,.47*k,1.04,-.42,.24,.85,.18,gem).rotation.z=-.66*k;
      part(mantle,r.tint,0,2.36,-.05,.5,1,.5,halo);
      for(const k of [-1,1])part(ornament,gold,k*.18,.27,.8,.08,.87,.12).rotation.z=-k*.47;
      for(const k of [-1,0,1])part(ornament,r.tint,k*.11,.27,.8,.022,.6,.03);
      part(ornament,r.tint,0,.64,.8,.55,.12,.15,gem);
    }
    assemble(mantle,"mantle"+i);
    if(relic)part(ornament,relic===1?"#99dfbd":"#ff8f98",0,.1,.03,.16,.23,.12,gem);
    assemble(ornament,"regalia"+i+"r"+relic);
  }
  function apply(){
    if(groups.length)rebuildCrowd([]);
    const p=save.path,r=roles[p.role],s=p.specs[p.role];
    dress(hero,p.role,s,p.relic);
    mark.visible=!p.role&&save.tempered&&save.weapon===3;
    document.documentElement.style.setProperty("--tone",r.tint);
    $("menuRole").querySelector("span").textContent=r.short;
    $("menuRole").setAttribute("aria-label","Classe · "+r.name);
    $("heroName").textContent=r.short;
    $("bagName").textContent=r.name+(s?" · "+r.specs[s-1][0]:"");
    $("techLabel").textContent=r.skill;
    $("technique").title=r.skill+" (F) · "+r.text;
    for(const id of ["menuRole","technique"])$(id).querySelector("svg").replaceWith(icon(p.role));
    const portrait=document.querySelector(".portrait svg use");
    portrait.setAttribute("href",p.role?"#sigil"+p.role:"#helmet");
    heroRing.material.color.set(r.tint);
    reset();menu();SaltKit.equip();
  }
  function menu(){
    $("menuRole").disabled=!canChange();
    $("pomar").hidden=!Paths.access(save)||!!save.pending||saveReadError;
  }
  function bag(){
    $("bagRole").disabled=!canChange();
    $("bagRole").textContent=canChange()?"Classe e especialização":"Troque de classe em Vigília";
    const p=save.path,items=$("relicList");
    items.replaceChildren();
    if(!p.mask)return;
    const heading=document.createElement("small");
    heading.textContent="Pomar · "+Salinas.fiber(save)+" fibras · 1 amuleto";
    items.append(heading);
    for(const [i,text] of ["Sem amuleto","Trama de raiz · +2 DEF","Presa da Viúva · +9 ATQ"].entries()){
      if(!Paths.available(p,i))continue;
      const b=document.createElement("button");
      b.textContent=(i===p.relic?"✓ ":"")+text;
      b.setAttribute("aria-pressed",String(p.relic===i));
      b.disabled=i===p.relic;
      b.onclick=()=>commitProgress({path:{...save.path,relic:i}},()=>{
        hero.relic=i;equipVisual();apply();showGear();
      });
      items.append(b);
    }
  }
  function reset(){
    hero.focus=hero.ward=0;hero.aimX=null;
    lastCharge=-1;
    if(burst)burst.visible=false;
    if(bolt)bolt.visible=false;
  }
  const reach=a=>Paths.range(a.role,a.spec);
  const extra=a=>a.relic===2?9:0;
  const defense=a=>(a.relic===1?2:0)+(a===hero&&!duo.active&&save.legacy.talent===4?2:0);
  function gain(a){
    const aimed=a.role===2&&a.aimX!==null&&Math.hypot(a.p.x-a.aimX,a.p.z-a.aimZ)>=2;
    a.focus=Math.min(4,a.focus+(aimed?2:1));a.aimX=a.p.x;a.aimZ=a.p.z;
  }
  function effect(x,z,size){
    if(reduced.matches)return;
    if(!burst) {
      burst=group();
      const ring=part(burst,gold,0,.12,0,1,1,1,warningRing);
      ring.material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false});
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        part(burst,fire,Math.cos(a),.28,Math.sin(a),.084,.46,.084,gem).material=ring.material;
      }
    }
    burst.children[0].material.color.set(roles[hero.role].tint);
    burst.position.set(x,0,z);burst.visible=true;burst.time=.42;burst.size=size;
  }
  function shot(m){
    if(!hero.role||reduced.matches)return;
    if(!bolt)bolt=part(scene,fire,0,1,0,.09,.09,.75,gem);
    bolt.material=resources.material(roles[hero.role].tint);
    bolt.position.copy(hero.p);bolt.position.y=1;
    bolt.rotation.y=hero.root.rotation.y;
    bolt.dx=m.p.x-hero.p.x;bolt.dz=m.p.z-hero.p.z;
    bolt.time=.17;bolt.visible=true;
  }
  function frame(dt){
    if(burst?.visible){
      burst.time-=dt;burst.visible=burst.time>0;
      const t=Math.max(0,burst.time/.42);
      burst.scale.set(burst.size*(1-t*t),Math.sin(t*Math.PI)*(hero.role===1?2.8:1),burst.size*(1-t*t));
      burst.children[0].material.opacity=t;
    }
    if(bolt?.visible){
      bolt.time-=dt;bolt.visible=bolt.time>0;
      bolt.position.x+=dt*bolt.dx/.17;bolt.position.z+=dt*bolt.dz/.17;
    }
    if(!running)return;
    const off=duo.active?!lockRun()||!playing(hero)||hero.zone!=="fight":fight.active&&guardian.hp<=0;
    if($("technique").hidden!==off)$("technique").hidden=off;
    if(!off&&lastCharge!==hero.focus){
      if(lockRun()&&!duo.host&&lastCharge===4&&hero.focus<4)effect(hero.p.x,hero.p.z,2);
      lastCharge=hero.focus;
      $("technique").disabled=lastCharge<4;
      $("technique").setAttribute("aria-label",roles[hero.role].skill+" · "+lastCharge+" de 4");
      [...$("chargeLine").children].forEach((i,k)=>i.classList.toggle("lit",k<lastCharge));
    }
  }
  function cast(a,targets,hit,allies=[]){
    if(a.focus<4||a.hp<=0)return;
    const [m,d]=nearest(a,targets),i=a.role,s=a.spec;
    if(!m||d>reach(a)+1){
      if(a===hero)say("Aproxime-se de um alvo para usar "+roles[i].skill);
      return;
    }
    a.focus=0;
    const yaw=Math.atan2(m.p.x-a.p.x,m.p.z-a.p.z);
    a.root.rotation.y=yaw;
    const center=i===1?m.p:a.p,radius=[3.75,s===1?5:3,9,5.5][i];
    let power=[s===2?4:2,2.4,s===2?4.5:3,s===2?3:1.5][i],over=0;
    if(i===0)a.ward=s===1?3:1.4;
    const heal=i===3?(s===1?40:24):i===1&&s===2?20:0;
    if(heal){
      over=Math.max(0,a.hp+heal-100);
      a.hp=Math.min(100,a.hp+heal);
      if(i===3)for(const b of allies)if(b!==a&&playing(b)&&b.zone===a.zone&&b.p.distanceTo(a.p)<6)b.hp=Math.min(100,b.hp+heal);
      if(!duo.active)ui();
    }
    if(a===hero){
      effect(center.x,center.z,i===2?1.6:radius);
      if(i===2)shot(m);
    }
    for(const b of targets){
      if(b.hp<=0||b.gone)continue;
      const x=b.p.x-center.x,z=b.p.z-center.z;
      if(i===2){
        const along=x*Math.sin(yaw)+z*Math.cos(yaw);
        if(along<0||along>radius||Math.abs(x*Math.cos(yaw)-z*Math.sin(yaw))>1.25)continue;
      }else if(b!==m&&b.p.distanceTo(center)>radius)continue;
      hit(b,power,i===3?over:0);
      if($("saveIssue").open)break;
    }
  }
  function use(){
    if(!running||viewTime||document.querySelector("dialog[open]"))return;
    if(lockRun())return requestRaid("skill");
    if(duo.active||save.pending)return;
    cast(hero,region().active?region().targets():fight.active?[guardian]:mobs,(b,k,n)=>hitSolo(b,k*(save.legacy.talent===5?1.25:1),n));
  }
  function draw(c,disc,upright,shape){
    if(burst?.visible)disc(burst.position.x,burst.position.z,burst.scale.x,null,roles[hero.role].tint,.13);
    if(bolt?.visible){
      upright(bolt.position.x,bolt.position.z);
      shape(roles[hero.role].tint,0,-1.34,.15,-1,0,-.66,-.15,-1);c.restore();
    }
  }
  return {effect,init,menu,apply,bag,reset,dress,reach,extra,defense,gain,shot,frame,use,cast,draw};
})();
