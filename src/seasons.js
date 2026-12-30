// Interface do Legado. Abrir o Atlas pausa as lutas e o relógio de escolta.
const Seasons=(()=>{
  "use strict";
  let section="escort",fraction=0,dirty=false,ring,applied=-1;
  const minute=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  const time=ms=>ms?(ms/1000).toFixed(2).replace(".",",")+" s":"Sem recorde";
  function tick(dt){
    const q=save.legacy;
    if(q.seconds>=Legacy.interval||document.hidden||saveReadError||Convoy.active||save.pending)return;
    fraction+=dt;
    if(fraction<1)return;
    fraction-=1;
    q.seconds++;dirty=true;
    if(q.seconds%30===0)flush();
    if(q.seconds===Legacy.interval){
      fraction=0;
      say("Caravana no portão · Abra o Legado no Atlas de Vigília");
    }
  }
  function flush(){
    if(!dirty||saveReadError||$("saveIssue").open)return;
    try{writeState(save);dirty=false;}
    catch{say("O relógio da caravana ainda não foi salvo.");}
  }
  function atlas(){
    const q=save.legacy;
    $("openSeason").disabled=saveReadError;
    $("openSeason").querySelector("span").textContent=q.seconds===Legacy.interval?
      "Escolta pronta":"Caravana · "+minute(Legacy.interval-q.seconds);
    if(q.cycles)$("atlasPoints").textContent+=" · Reforja "+q.cycles+" · "+campaignProgress().talentPoints+" pontos";
  }
  function button(id,title,detail,action){
    const b=document.createElement("button"),label=document.createElement("strong"),info=document.createElement("span");
    b.id=id;label.textContent=title;info.textContent=detail;
    b.append(label,info);b.onclick=action;
    return b;
  }
  function update(patch,msg){
    if(!patch||!SaltKit.town()||!$("season").open)return;
    commitProgress(patch,()=>{
      if(patch.path){
        resetMotion();equipVisual();Arts.apply();hammerNotes();
      }
      if(running||patch.path)ui();
      openAtlas();render();$("seasonStatus").textContent=msg;
    });
  }
  function render(){
    const q=save.legacy,here=SaltKit.town(),p=campaignProgress(),week=Legacy.week();
    $("cycleNote").textContent="Nível "+p.level+" · Reforjas "+q.cycles;
    for(const name of ["escort","trial","forge"]){
      $(name+"Page").hidden=name!==section;
      $("tab"+name[0].toUpperCase()+name.slice(1)).setAttribute("aria-pressed",String(name===section));
    }
    $("seasonStatus").textContent=here?"":"Volte à praça de Vigília para iniciar uma atividade ou mudar o equipamento.";
    const ready=q.seconds>=Legacy.interval;
    $("convoyState").textContent=ready?(Legacy.invasion(q)?"Invasão no portão":"Caravana pronta"):"Partida em "+minute(Legacy.interval-q.seconds);
    $("cargoTotal").textContent=q.saved+" carroças salvas · "+q.gates+" invasões repelidas";
    $("convoyHint").textContent="Abata os saqueadores antes que quebrem a carga. Cada carroça entregue rende 1 fragmento e 100 moedas. "+
      (Legacy.invasion(q)?"Defenda o portão na terceira onda para ganhar mais 300 moedas.":"A cada terceira viagem, defenda também o portão.")+
      " Uma escolta a cada 30 minutos de jogo solo ativo.";
    $("startConvoy").disabled=!ready||!here;
    $("startConvoy").textContent=ready?"Escoltar a caravana · "+(Legacy.invasion(q)?3:2)+" ondas":"Caravana a caminho";
    $("weekTitle").textContent=Legacy.rules[week][0];
    $("weekHint").textContent=Legacy.rules[week][1];
    const unlocked=Legacy.available(save);
    $("trialHint").textContent=unlocked?
      "Escolha um eco. Cada vitória rende 450 moedas e 2 fragmentos. Recordes por chefe e regra. A regra muda na segunda-feira.":
      "Vença o Arquivista no Mar Suspenso para liberar os três ecos. Os tempos ficam salvos neste navegador.";
    $("trials").replaceChildren(...Legacy.echoes.map((name,i)=>{
      const r=q.raids[i];
      const b=button("trial"+i,name,r.wins+" vitórias · "+time(r.best[week]),()=>{
        if(!SaltKit.town()||!Legacy.available(save))return;
        if(week!==Legacy.week())return render();
        $("season").close();LastWorld.arrive(i,true);
      });
      b.disabled=!here||!unlocked;return b;
    }));
    $("verifyForge").hidden=true;$("startForge").hidden=false;
    $("cycleLabel").textContent="Próxima Reforja · "+(q.cycles+1);
    $("cycleProgress").textContent=p.level===100?"O metal está pronto":"Nível "+p.level+" de 100";
    $("cycleBenefit").textContent=q.cycles<5?"Novo talento · "+Legacy.talents[q.cycles][0]:
      q.cycles<8?"Novo pigmento · "+Legacy.pigments[q.cycles-1][0]:"Todos os talentos e pigmentos de Reforja liberados.";
    $("cycleHelp").textContent=q.cycles?"Neste ciclo, uma expedição vale 10 níveis e um chefe de campanha vale 5. Ganhe níveis também caçando ou escoltando. Escolha a especialização no nível 30 e use as asas no 50.":
      "No nível 100, recomece com sua coleção e os atalhos abertos. Escolha um talento por vez em Vigília.";
    $("startForge").disabled=!here||p.level!==100;
    $("startForge").textContent=p.level===100?"Preparar Reforja":"Reforja · Requer nível 100";
    $("talents").replaceChildren(...Legacy.talents.map(([name,desc],i)=>{
      const id=i+1;
      const b=button("talent"+id,(q.cycles<id?"R"+id+" · ":"")+name,desc,()=>{
        if(id<=save.legacy.cycles&&id!==save.legacy.talent)
          update({legacy:{...save.legacy,talent:id}},name+" ativo.");
      });
      b.disabled=!here||id>q.cycles;
      b.setAttribute("aria-pressed",String(id===q.talent));return b;
    }));
    $("dyes").hidden=section!=="escort";
    $("paintInfo").textContent=q.perfect?"Escolha a cor do círculo que acompanha seu herói.":"Entregue as três carroças na mesma viagem para liberar três pigmentos.";
    $("paintList").replaceChildren();
    for(const [id,[name,color]] of Legacy.pigments.entries()){
      if(!Legacy.palette(q,id))continue;
      const b=document.createElement("button"),dot=document.createElement("i");
      b.id="paint"+id;b.append(dot,name);b.disabled=!here;
      b.style.setProperty("--paint",color||Paths.roles[save.path.role].tint);
      b.setAttribute("aria-pressed",String(id===q.paint));
      b.onclick=()=>{if(Legacy.palette(save.legacy,id)&&save.legacy.paint!==id)
        update({legacy:{...save.legacy,paint:id}},"Cor selecionada · "+name);};
      $("paintList").append(b);
    }
  }
  function open(tab){
    if(saveReadError)return;
    clear();section=tab;render();
    if(!$("season").open)$("season").showModal();
    $("season").scrollTop=0;
  }
  function init(){
    $("openSeason").onclick=()=>open("escort");
    $("closeSeason").onclick=()=>$("season").close();
    $("tabEscort").onclick=()=>open("escort");
    $("tabTrial").onclick=()=>open("trial");
    $("tabForge").onclick=()=>open("forge");
    $("startConvoy").onclick=Convoy.start;
    $("startForge").onclick=()=>{
      if(!SaltKit.town()||campaignProgress().level!==100)return;
      $("verifyForge").hidden=false;$("startForge").hidden=true;
      $("verifyForge").scrollIntoView({block:"nearest"});
    };
    $("cancelForge").onclick=()=>open("forge");
    $("confirmForge").onclick=()=>{
      if($("verifyForge").hidden)return;
      update(Legacy.forge(save,campaignProgress().level),"Reforja concluída · Espada de Vigília equipada. O novo ciclo começa no nível 1.");
    };
    addEventListener("pagehide",flush);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)flush();});
  }
  function frame(t){
    const id=save.legacy.paint;
    if(!id||duo.active||!running){if(ring)ring.visible=false;return;}
    if(!ring){
      ring=group();
      part(ring,fire,0,.05,0,1.12,1,1.12,trimRing);
      for(let i=0;i<6;i++){
        const a=Math.PI*i/3;
        part(ring,fire,1.12*Math.sin(a),.09,1.12*Math.cos(a),.065,.14,.14,gem).rotation.y=a;
      }
    }
    if(applied!==id){
      applied=id;
      for(const m of ring.children)m.material=resources.material(Legacy.pigments[id][1]);
    }
    ring.visible=hero.root.visible;ring.position.copy(hero.p);
    ring.rotation.y=reduced.matches?0:t*.48;
  }
  function draw({disc,jewel}){
    if(!ring?.visible)return;
    const color=Legacy.pigments[applied][1],{x,z}=hero.p;
    disc(x,z,1.12,null,color,.08);
    for(let j=0;j<6;j++){
      const a=Math.PI*j/3+ring.rotation.y;
      jewel(x+1.12*Math.sin(a),z+1.12*Math.cos(a),color);
    }
  }
  return {init,open,atlas,frame,tick,draw};
})();
