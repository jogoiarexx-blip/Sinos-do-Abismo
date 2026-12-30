// CP07 • Equipamento de expedição solo. Cores trocam materiais, sem copiar imagens.
const SaltKit=(()=>{
  "use strict";
  const names=["Elmo","Gorjal","Luvas","Botas","Cinto","Manto"];
  const hues=[["Penas","#fff3bc","#8de6fe"],["Membrana","#158281","#942f61"],["Armação","#d98543","#99b5dc"]];
  const color=i=>hues[i][1+((save.salt.style>>i)&1)];
  const count=()=>Paths.count(save.salt.worn);
  const cooldown=()=>count()>=2?2.7:3;
  let wave=0,rig,plating,wingLevel=false;
  function syncLevel(level){wingLevel=level>=50;}
  const canFly=()=>save.salt.wings&&wingLevel;
  function perfect(){
    if(duo.active||wave>0||count()<4)return;
    wave=6;
    Arts.effect(hero.p.x,hero.p.z,4.5);
    if(count()===6&&save.salt.healing){
      hero.hp=Math.min(100,hero.hp+18);ui();say("Esquiva perfeita · Onda de cura");return;
    }
    say("Esquiva perfeita · Onda de impacto");
    const foes=region().active?region().targets():fight.active?[guardian]:mobs;
    for(const m of foes){
      if(m.gone||m.hp<=0||hero.p.distanceTo(m.p)>4.5)continue;
      hitSolo(m,1.6);
      if($("saveIssue").open)break;
    }
  }
  function tick(dt){wave=Math.max(0,wave-dt);}
  function equip(){
    const n=count();
    if(!n&&!save.salt.wings&&!plating&&!rig)return;
    if(groups.length)rebuildCrowd([]);
    if(n>=2&&!plating){
      plating=group(0,0,0,hero.body);
      for(let j=0;j<3;j++){
        const badge=group(0,0,0,plating);
        for(const s of [-1,1]){
          if(!j)part(badge,0xd57637,s*.49,1.32,0,.29,.17,.32,helm);
          if(j===1)part(badge,0x55b4a4,s*.49,1.35,.15,.175,.14,.24,gem);
          if(j===2)part(badge,"#ffed99",s*.5,1.46,0,.06,.22,.067,gem);
        }
        assemble(badge,"copper-"+j);
      }
    }
    if(plating)plating.children.forEach((g,j)=>g.visible=n>=2*(j+1));
    if(save.salt.wings&&!rig){
      rig=group(0,1.22,-.38,hero.body);
      // As duas asas usam as mesmas três malhas espelhadas.
      for(const s of [-1,1]){
        const wing=group(s*.17,0,0,rig);
        wing.scale.x=s;
        for(let j=0;j<3;j++){
          const layer=group(0,0,0,wing);
          if(!j)for(let i=0;i<6;i++){
            const x=.63+i*.22;
            part(layer,0xffffff,x,.09+i*.098,-.41-.085*i,.16,.59-.037*i,.09,gem).rotation.z=-.53;
          }
          if(j===1)part(layer,0xffffff,.94,.39,-.44,1.03,.48,.12,gem).rotation.set(0,.37,.53);
          if(j===2){
            part(layer,0xffffff,.74,.54,-.25,1.91,.1,.11).rotation.set(0,.31,.58);
            part(layer,0xffffff,1.58,1.09,-.54,.135,.29,.12,gem).rotation.z=-.81;
          }
          assemble(layer,"wing-layer-"+j);
        }
      }
    }
    if(rig)for(const w of rig.children)w.children.forEach((g,i)=>g.children[0].material=resources.material(color(i)));
    frame();
  }
  function frame(){
    if(plating)plating.visible=!duo.active;
    if(!rig)return;
    rig.visible=canFly()&&!duo.active;
    if(!rig.visible)return;
    const k=SaltWorld.lift;
    rig.scale.setScalar(.65+.69*k);
    rig.children.forEach((wing,i)=>{
      wing.rotation.y=(i?1:-1)*(.97-.59*k);
      wing.rotation.z=(i?1:-1)*(-.94+.54*k);
    });
  }
  function draw(c,shape){
    if(duo.active)return;
    if(SaltWorld.lift&&!reduced.matches)c.translate(0,-SaltWorld.lift*1.6);
    for(const s of [-1,1]){
      if(count()>=2)shape(count()>=4?"#62c7b0":"#e39754",s*.3,-1.3,s*.77,-1.56,s*.63,-.8);
      if(!canFly())continue;
      const a=(.95+SaltWorld.lift*1.34)*s;
      shape(color(1),0,-1,a,-2.27,a*.69,-.47);
      for(let j=0;j<4;j++){
        const x=a*(.5+j*.15);
        shape(color(0),x,-1.35-j*.22,x+a*.27,-.58-j*.17,x,-.9-j*.22);
      }
      shape(color(2),0,-1.1,a,-2.45,a,-2.18,0,-.88);
    }
  }
  const town=()=>!save.pending&&!saveReadError&&!link&&!duo.active&&!fight.active&&!region().active&&
    (!running||(hero.p.x<6&&!viewTime));
  function board(){
    const q=save.salt,done=Salinas.contracts(q),n=count(),here=town(),level=campaignProgress().level;
    $("saltTrip").hidden=!here;
    $("saltHint").textContent=!here?"Volte à praça de Vigília para viajar, forjar ou trocar o equipamento.":
      q.wins?"Os prismas guardaram sua passagem. Cruze as pontes ou plane entre os círculos de bronze.":
      "Iara perdeu o reflexo. Vença os lanceiros e alinhe dois prismas para encontrá-lo. Há uma ponte em cada margem.";
    $("saltJobs").replaceChildren();
    const progress=[Paths.count(q.mask&3)+"/2",Paths.count(q.prisms)+"/2",q.wins?"1/1":"0/1"];
    ["Vença os lanceiros da entrada","Alinhe os dois prismas","Derrote os Gêmeos de Cal"].forEach((task,i)=>{
      const line=document.createElement("li"),reward=document.createElement("span");
      if(i<done)line.className="done";
      reward.textContent=progress[i]+" · "+["3 fibras","Passagem","1.300 moedas"][i];
      line.append((i<done?"✓ ":"")+task,reward);$("saltJobs").append(line);
    });
    $("copperTitle").textContent="Cobre Afogado · "+n+"/6";
    [...$("copperSlots").children].forEach((b,i)=>{
      const on=!!(q.worn&(1<<i));
      b.disabled=!here||!(Salinas.pieces(q)&(1<<i));
      b.setAttribute("aria-pressed",String(on));
      b.textContent=(on?"✓ ":"")+names[i];
    });
    $("copperEffect").textContent="Solo · "+(n>=2?"Esquiva em 2,7 s.":"2 peças reduzem a recarga da esquiva em 0,3 s.")+
      (n>=4?" Esquiva perfeita emite uma onda a cada 6 s.":" 4 liberam uma onda após esquiva perfeita.")+
      (n===6?"":" Com 6, escolha impacto ou cura.");
    $("waveType").hidden=n!==6;$("waveType").disabled=!here;
    $("waveType").textContent=q.healing?"Cura · 18 PV · Mudar para impacto":"Impacto · 160% de dano · Mudar para cura";
    $("saltStock").textContent=Salinas.fiber(save)+" fibras · "+Salinas.crystals(q)+" cristais · "+coins().toLocaleString("pt-BR")+" moedas";
    $("craftWings").hidden=q.wings;
    $("craftWings").disabled=!here||!Salinas.canCraft(save,level,coins());
    $("craftWings").textContent="Forjar asas · 12 fibras, 8 cristais e 2.000 moedas";
    $("wingNote").textContent=q.wings&&level<50?"Asas guardadas. Volte ao nível 50 para planar.":q.wings?"Asas equipadas. Toque nas peças para mudar a cor. Use E ou Planar nos círculos de bronze.":
      "Nível "+level+"/50 · Cada lanceiro deixa um cristal. A vitória sobre os Gêmeos rende mais dois."+
      (q.wins&&coins()<2000?" Faltam "+(2000-coins())+" moedas. Venda materiais ou repita a luta.":"");
    $("wingColors").hidden=!q.wings;
    $("wingView").hidden=!q.wings;
    [...$("wingColors").children].forEach((b,i)=>{
      $("saltBook").style.setProperty("--layer"+i,color(i));
      b.disabled=!here;b.style.setProperty("--swatch",color(i));b.setAttribute("aria-pressed",String(!!(q.style&(1<<i))));
    });
  }
  function update(next){
    if(!next||!town()||!$("saltBook").open)return;
    const forged=next.wings&&!save.salt.wings;
    commitProgress({salt:next},()=>{
      equip();board();
      if(running)ui();
      if($("bag").open)showGear();
      if(forged)hammerNotes();
    });
  }
  function init(){
    $("atlasSalt").onclick=$("bagSalt").onclick=()=>{
      if(!Salinas.access(save))return;
      clear();board();$("saltBook").showModal();$("saltBook").scrollTop=0;
    };
    $("saltClose").onclick=()=>$("saltBook").close();
    $("saltBook").onclose=()=>{if($("atlas").open)openAtlas();};
    $("craftWings").onclick=()=>update(Salinas.craft(save,campaignProgress().level,coins()));
    $("waveType").onclick=()=>update({...save.salt,healing:!save.salt.healing});
    for(let i=0;i<6;i++){
      const b=document.createElement("button");
      b.onclick=()=>update({...save.salt,worn:save.salt.worn^(1<<i)});
      $("copperSlots").append(b);
    }
    hues.forEach(([name],i)=>{
      const b=document.createElement("button");b.textContent=name;
      b.onclick=()=>update({...save.salt,style:save.salt.style^(1<<i)});
      $("wingColors").append(b);
    });
  }
  return {init,equip,draw,frame,perfect,tick,cooldown,town,syncLevel,canFly};
})();
