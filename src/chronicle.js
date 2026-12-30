// O diário guarda apenas os marcos. As pistas continuam disponíveis depois de cada vitória.
const Chronicle=(()=>{
  "use strict";
  const voices=[
    ["O segundo avental","Após o Guardião, explore a galeria antes de extrair e atravesse os jatos.",
     "Duas pancadas leves, uma forte. Nilo pendura o avental junto ao da filha. Iara sabe o ritmo mesmo quando esquece o nome."],
    ["O caroço de ameixa","Pomar · Na segunda ilha, busque a luz ao sul das raízes.",
     "A mãe de Iara enterrava um caroço para cada pessoa que partia. À noite os ramos se curvavam para escutar a terra."],
    ["Um rosto emprestado","Salinas · Na terceira ilha, siga até a borda norte, à esquerda do arco.",
     "O espelho devolve a Iara o rosto que tinha aos oito anos. Atrás dela, o Arquivista ainda usa o avental de aprendiz."],
    ["O bilhete do maquinista","Fornos · Cruze os trilhos e investigue a margem sul, entre os altos-fornos.",
     "Na última viagem, o maquinista abriu as portas para quem não podia pagar. O trem trouxe seis famílias e voltou vazio."],
    ["Pausa para respirar","Catedral · Após a ponte, procure o vitral a oeste do coro.",
     "A partitura do Prior tem um compasso em branco. Ali o coro respirava junto. Durante um instante o sino ficava sem voz, e a cidade não caía."],
    ["A primeira maré","Mar · Atravesse o leito e visite as conchas ao norte do Arquivo.",
     "Nilo desenhou as fundações antes de fundir o bronze. Seis mãos sustentam a praça. O sino apenas marcava a hora de trocar a guarda."]
  ];
  const endings=[null,
    ["A forja de Iara","Refundir o bronze","A praça terá alicerces de metal. As vozes presas vão se apagar.",
     "Iara derrama o último sino nos moldes sob a praça. Pela primeira vez, o chão não treme na maré alta. Ao amanhecer, ela pendura dois aventais na oficina. Já não sabe para quem guardou o segundo.","#ffae55"],
    ["A vigília do Arquivista","Guardar as vozes","As vozes continuarão no bronze. A cidade seguirá entregando lembranças à maré.",
     "Você entrega ao Arquivista a chave do campanário. Ao anoitecer, todas as casas escutam a voz de alguém que partiu. Na manhã seguinte, Iara corre o dedo por uma fotografia e pergunta seu nome.","#9bb9ff"],
    ["O coro dos vivos","Libertar as seis vozes","As famílias assumirão a guarda e as vozes poderão partir.",
     "No compasso vazio, seis moradores seguram as correntes. Iara corta a primeira, você corta a última. A praça se firma sobre a rocha. Nilo bate duas vezes de leve e uma forte. A filha responde. Desta vez, a maré leva apenas o som.","#8cffe1"]
  ];
  const coords=[null,[178,4.65],[281,-4.65],...Finale.maps.map((_,i)=>{
    const [x,z]=Finale.point(i,28,i===0?4.65:-4.65);
    return [Finale.origin+x,z];
  })];
  const roman=["I","II","III","IV","V","VI"];
  let marker,monument,shown=-1,selected=0;
  function nextGoal(){
    const f=save.finale,i=f.stages.findIndex(q=>!q.wins);
    if(i>=0)return "Atlas · "+SinosCampaign.regions[3+i].name;
    return f.ending?endings[f.ending][0]:"Atlas · O último toque";
  }
  function menu(){
    document.querySelector(".chapterline").textContent=save.finale.ending?"Epílogo · Vigília":
      save.salt.wins?"Os últimos sinos":"Capítulo I · Vigília";
  }
  function atlas(){
    $("openMemories").textContent="Memórias · "+Finale.count(save)+"/6";
    $("lastChoice").hidden=!save.finale.stages[2].wins;
    $("lastChoice").textContent=save.finale.ending?"Reler epílogo":"O último toque";
    $("lastChoice").disabled=!SaltKit.town();
    if(save.salt.wins&&!SaltKit.town()&&!saveReadError)$("atlasStatus").textContent="Volte à praça de Vigília para viajar ou escolher o final.";
    if(save.salt.wins)$("atlasPoints").textContent=Paths.roles[save.path.role].name+
      " · "+save.finale.stages[0].wins+" núcleos · "+save.finale.stages[1].wins+" penas · "+
      save.finale.stages[2].wins+" ecos do Arquivista";
  }
  function card(a,index){
    if(index<3)return;
    const i=index-3,info=Finale.maps[i],unlocked=Finale.access(save,i);
    a.dataset.locked=String(!unlocked);
    a.style.setProperty("--accent",info.tint);
    if(!unlocked||!SaltKit.town())return;
    const b=document.createElement("button");
    b.id="visit-"+info.id;b.textContent="Viajar · "+roman[index];
    b.setAttribute("aria-label","Viajar para "+SinosCampaign.regions[index].name);
    b.onclick=()=>LastWorld.arrive(i);
    a.append(b);
  }
  function journal(focus=-1){
    clear();
    const n=Finale.count(save);
    $("memLead").textContent=save.finale.ending?n+"/6 · Epílogo escolhido. Você ainda pode procurar e reler as memórias.":
      n===6?"6/6 · Você reuniu as vozes. O coro dos vivos pode ser escolhido após a vitória sobre o Arquivista.":
      n+"/6 · Procure os cristais verdes. As seis vozes permitem escolher um terceiro destino para Vigília.";
    $("memList").replaceChildren(...voices.map(([name,hint,story],i)=>{
      const found=Finale.found(save,i),el=document.createElement("div"),title=document.createElement("b");
      const head=document.createElement("small"),line=document.createElement("p");
      head.textContent=roman[i]+" · "+SinosCampaign.regions[i].name+(found?" · ✓":"");
      title.textContent=name;line.textContent=found?story:hint;
      if(found)el.className="found";
      el.append(head,title,line);
      return el;
    }));
    $("memories").showModal();
    if(focus>=0)$("memList").children[focus].scrollIntoView({block:"center"});
    else $("memories").scrollTop=0;
  }
  function location(){
    if(!region().active||Convoy.active||region().arena||SaltWorld.flying)return 0;
    const id=LastWorld.active?3+LastWorld.index:SaltWorld.active?2:1;
    return !Finale.found(save,id)&&Finale.eligible(save,id)?id:0;
  }
  function near(){
    const id=location();
    return !!id&&Math.hypot(hero.p.x-coords[id][0],hero.p.z-coords[id][1])<1.86;
  }
  function collect(){
    const id=location(),next=Finale.collect(save,id);
    if(next&&near())commitProgress({finale:next},()=>{ui();hammerNotes();journal(id);});
  }
  function signal(){
    $("use").hidden=false;
    if($("action").textContent!=="Ouvir memória")$("action").textContent="Ouvir memória";
  }
  function choose(id){
    if(!Finale.canEnd(save,id))return;
    selected=id;
    for(const [i,b] of [...$("endChoices").children].entries())b.setAttribute("aria-pressed",String(i+1===id));
    $("confirmEnd").hidden=false;$("confirmEnd").textContent="Confirmar · "+endings[id][1];
    $("destiny").style.setProperty("--mark",endings[id][4]);
    $("endHint").textContent="Decisão permanente nesta gravação. Para guardar uma cópia antes de decidir, escolha Adiar e exporte pelo Atlas.";
    $("confirmEnd").scrollIntoView({block:"nearest"});
  }
  function destiny(){
    if(!save.finale.stages[2].wins||!SaltKit.town())return;
    clear();selected=0;
    const id=save.finale.ending;
    $("endChapter").textContent=id?"EPÍLOGO · VIGÍLIA":"SEXTO SINO · "+Finale.count(save)+"/6 MEMÓRIAS";
    $("endTitle").textContent=id?endings[id][0]:"O último toque";
    $("endStory").textContent=id?endings[id][3]:"Iara acende a forja. O Arquivista estende uma chave. Sob seus pés, a cidade inteira prende a respiração.";
    $("destiny").style.setProperty("--mark",id?endings[id][4]:"#ffd48e");
    $("backEnd").textContent=id?"Fechar":"Adiar";
    $("endChoices").replaceChildren();
    if(!id)for(let i=1;i<=3;i++){
      const b=document.createElement("button"),name=document.createElement("b"),desc=document.createElement("span");
      b.id="ending"+i;b.disabled=!Finale.canEnd(save,i);b.setAttribute("aria-pressed","false");
      name.textContent=endings[i][1];
      desc.textContent=b.disabled?"Reúna as seis memórias para libertar as vozes. Veja as pistas no Atlas.":endings[i][2];
      b.append(name,desc);b.onclick=()=>choose(i);$("endChoices").append(b);
    }
    $("confirmEnd").hidden=true;$("endTown").hidden=!id;
    $("endHint").textContent=id?"Todas as regiões continuam abertas. Releia este epílogo no Atlas.":
      "Você pode adiar a decisão e buscar memórias nas outras regiões.";
    if(!$("destiny").open)$("destiny").showModal();
    $("destiny").scrollTop=0;
  }
  function memorial(id){
    if(monument)scene.remove(monument);
    shown=id;monument=null;
    if(!id)return;
    const g=monument=group(-3),tint=endings[id][4];
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,x=2.66*Math.sin(a),z=2.66*Math.cos(a);
      if(id===1){
        part(g,0xbd602b,x,.09,z,.43,.16,.77).rotation.y=a;
        part(g,tint,x,.194,z,.08,.04,.59).rotation.y=a;
        for(let k=0;k<4;k++)part(g,tint,x+.12*Math.sin(j+k),.35+.16*k,z,.045,.08,.05,gem);
      }else if(id===2){
        part(g,0x344376,x,.42,z,.33,.87,.31,cone);
        part(g,tint,x,1.13,z,.14,.3,.14,gem);
        part(g,tint,0,1.14+j*.6,0,1.97,1,1.97,trimRing);
      }else{
        for(let k=0;k<5;k++)part(g,k%2?tint:0x36ac81,x+.22*Math.sin(k),.26,z+.22*Math.cos(k),.16,.34,.15,gem).rotation.z=Math.cos(k);
        part(g,fire,x,.83,z,.095,.21,.095,gem);
      }
    }
    part(g,tint,0,.034,0,2.65,1,2.65,trimRing);
    assemble(g,"epilogue-"+id);
  }
  function frame(t){
    if(shown!==save.finale.ending)memorial(save.finale.ending);
    if(monument)monument.visible=!region().active&&!fight.active&&!duo.active;
    const id=location();
    if(!id){if(marker)marker.visible=false;return;}
    if(!marker){
      marker=group();
      part(marker,"#74ffcb",0,1.05,0,.26,.7,.26,gem);
      part(marker,fire,0,.047,0,.75,1,.75,halo);
      for(let j=0;j<6;j++)part(marker,"#94ffdd",.55*Math.sin(j*1.047),.38,.55*Math.cos(j*1.047),.06,.22,.06,gem);
      assemble(marker,"lost-voice");
    }
    marker.visible=true;marker.position.set(coords[id][0],0,coords[id][1]);
    if(!reduced.matches)marker.rotation.y=t*1.3;
  }
  function draw({disc,glow,jewel}){
    if(marker?.visible){
      const {x,z}=marker.position;
      glow(x,z,1.55,"#79ffc799");disc(x,z,.72,null,"#ffe8ac",.08);jewel(x,z,"#83ffe2");
    }
    if(monument?.visible){
      const c=endings[shown][4];disc(-3,0,2.66,null,c,.1);
      for(let i=0;i<6;i++)jewel(-3+2.66*Math.sin(i*Math.PI/3),2.66*Math.cos(i*Math.PI/3),c);
    }
  }
  function init(){
    menu();
    $("openMemories").onclick=()=>journal();
    $("backMemories").onclick=()=>$("memories").close();
    $("lastChoice").onclick=destiny;
    $("backEnd").onclick=()=>$("destiny").close();
    $("confirmEnd").onclick=()=>{
      if(!$("destiny").open||!SaltKit.town())return;
      const next=Finale.decide(save,selected);
      if(next)commitProgress({finale:next},()=>{
        menu();if(running)ui();atlas();hammerNotes();destiny();
      });
    };
    $("endTown").onclick=()=>{
      $("destiny").close();$("atlas").close();
      if(!running)start(false);
      say(endings[save.finale.ending][0]+" · Epílogo");
    };
  }
  return {init,menu,nextGoal,atlas,card,near,collect,signal,frame,draw,destiny};
})();
