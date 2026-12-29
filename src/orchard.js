// CP06 • O Pomar ocupa uma área separada e só aloca seus modelos na primeira visita.
const Grove=(()=>{
  "use strict";
  const origin=150,center=origin+45;
  const spawns=[[6,-1,180],[11,1.4,255],[23,-1.2,200],[26,2.3,295],[29,-2,225],[32,1,360],[45,-.8,5200]];
  let land,roots,gate,bloom,windowTime=0,active=false,arena=false,boss,revive,phase,mode,clock,turn,pattern;
  const mob=[],lane=[],duel=[];
  const targets=()=>arena?duel:lane;
  const valid=(x,z)=>Paths.walk(x-origin,z,save.path,arena)&&
    (!windowTime||arena||x<origin+14+7*(1-windowTime/1.1)||x>=origin+21);
  const leaf="#f98882",ivory=0xd7ba8a,wood=0x542c3c,amber="#ffe4a1";
  function tree(parent,x,z,index){
    const flip=index%2?1:-1, h=2.2+(index*7%5)*.31;
    part(parent,wood,x,h*.45,z,.32,h,.35,round).rotation.z=flip*.14;
    for(const side of [-1,1]){
      part(parent,ivory,x+.58*side,h*.8,z,.19,1.98,.2,round).rotation.z=-side*.82;
      part(parent,0x752a47,x+1.08*side,h+.23,z,1.33,.76,.93,gem).rotation.y=index;
      part(parent,index%2?0xb24150:0xb56952,x+1.2*side,h+.55,z-.13,.95,.6,.82,gem);
      part(parent,wood,x+.6*side,.18,z,.87,.32,.52,gem);
      for(let k=0;k<3;k++){
        const fx=x+side*(.72+k*.43),y=h-.46-(k+index)%3*.27;
        part(parent,ivory,fx,(y+h)/2,z+.1,.032,h-y,.034);
        part(parent,k===1?amber:leaf,fx,y,z+.1,.14,.22,.15,gem);
      }
    }
    part(parent,ivory,x-.26*flip,h+.3,z,.21,1.93,.21,cone).rotation.z=-flip*.23;
  }
  function build(){
    land=group(origin);roots=group(0,0,0,land);gate=group(33.8,0,0,land);
    const woods=group(0,0,0,land),isle=group(45,0,0,land);
    sea(land,22,-1,105,60);
    for(const [x,w,d] of [[7,14.6,12],[28,14.6,13.2]]){
      paving(land,x,0,w,d,false,true);
      part(woods,0x3b273e,x,-.67,0,w,1.29,d);
      for(const side of [-1,1]){
        for(let j=0;j<13;j++){
          const u=x-6+j;
          part(woods,ivory,u,.06,side*d*.49,.78,.12,.22);
          for(let n=0;n<3;n++){
            const tint=n===0?leaf:n===1?0x96475a:0x794753;
            part(woods,tint,u+n*.28,.18,side*(d*.5+.22*Math.cos(u+n)),.21,.37+n*.12,.28,gem);
          }
        }
      }
      for(let j=0;j<5;j++)tree(woods,x-6+j*3,-d*.5-.42,j+x);
      for(let j=0;j<65;j++){
        const a=j*2.37,r=1+(j*5%13)*.36;
        part(woods,j%7?0x984457:amber,x+r*Math.sin(a),.016,r*Math.cos(a),.115,.022,.063,gem).rotation.y=a;
      }
    }
    // Ilhotas e árvores laterais emolduram a entrada e a ponte.
    for(const [u,v,j] of [[-3,-3,3],[-1.7,-5,0],[-4,3,2],[16,-4.2,1],[19,-5,4],[36,-5,3],[37,4,0]]){
      part(woods,0x4e3547,u,-.66,v,2,1.3,1.77,round);
      tree(woods,u,v,j);
      for(let n=0;n<8;n++)part(woods,n%3?0xab445e:leaf,u+1.6*Math.sin(n),0,v+1.3*Math.cos(n),.39,.41,.36,gem);
    }
    for(let k=0;k<8;k++) {
      for(let j=0;j<20;j++){
        const z=(k-3.5)*.465+.15*Math.cos(j*.6+k),y=-.17+.055*Math.sin(j*.55);
        part(roots,k%2?0x734539:0xa16c44,13.6+j*.414,y,z,.35,.21,.26,gem).rotation.y=.15*Math.sin(j*.6+k);
        if((k===0||k===7)&&j%2===1)part(roots,amber,13.6+j*.414,.08,z,.09,.14,.1,gem);
      }
    }
    for(let j=0;j<21;j++)part(roots,0x6f4938,13.65+j*.39,-.29,0,.45,.4,3.6);
    for(const side of [-1,1]){
      part(woods,wood,12,1.64,side*1.24,.29,3.28,.29);
      part(woods,amber,12,3.28,side*1.24,.21,.42,.21,gem);
      for(let k=0;k<9;k++)part(gate,ivory,0,k*.39,side*(1.95-.021*k*k),.19,.63,.19,round).rotation.x=-side*k*.095;
    }
    part(woods,ivory,12,2.98,0,.45,.24,3.15);
    part(woods,gold,12,2.25,0,.63,1.14,.63,round);
    part(woods,amber,12,1.65,0,.81,.14,.81,round);
    part(woods,leaf,12,1.23,0,.25,.4,.25,gem);
    part(gate,leaf,0,3.53,0,.27,.64,.46,gem);
    paving(isle,0,0,0,0,true,true);
    part(isle,0x39273a,0,-.63,0,8.4,1.2,8.4,circle);
    for(const r of [2.9,6.8,7.84])part(isle,r===2.9?0x72ac9c:gold,0,.016,0,r,1,r,trimRing);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18,x=8.12*Math.sin(a),z=8.12*Math.cos(a);
      part(isle,i%3===0?leaf:ivory,x,.06,z,.18,.2,.47,gem).rotation.y=a;
      for(const sign of [-1,1]){
        part(isle,0x8e3e57,x*.83,.033,z*.83,.1,.03,.66,gem).rotation.y=a+sign*.56;
        part(isle,ivory,x*.96,.16,z*.96,.085,.21,.24,gem).rotation.y=a+sign*.6;
      }
      if(i%3===0)part(isle,ivory,x,.44,z,.25,1.6,.21,cone).rotation.x=.25;
      if(i>=12&&i<=24&&i%3===0)tree(isle,x*1.17,z*1.17,i);
    }
    for(const [g,id] of [[isle,"circle"],[woods,"trees"],[gate,"arch"],[roots,"roots"]])assemble(g,"pomar-"+id);
    bloom=group(0,0,0,land);
    const mat=new T.MeshBasicMaterial({transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide,color:0xf45139});
    for(const [i,r] of [[0,0],[1,2.9],[2,0]]){
      const shape=i===2?new T.BoxGeometry(16,.03,2.8):new T.RingGeometry(r,i?8:2.42,56).rotateX(-Math.PI/2);
      bloom.add(new T.Mesh(shape,mat));
    }
    bloom.visible=false;
    spawns.forEach(([x,z,hp],i)=>{
      const widow=i===6,moth=i%2===0&&!widow;
      const root=group(0,0,0,land),body=group(0,0,0,root),arm=group(0,0,0,body);
      const m={i,root,body,arm,legs:[],p:root.position,life:hp,hp,moth,widow};
      shadow(root,widow?5:2.9,widow?3.6:1.75);
      if(moth){
        for(const side of [-1,1]){
          const wing=group(0,1.17,0,body);
          part(wing,0xb04f6e,side*.61,0,-.21,.86,.19,.73,gem).rotation.y=side*.55;
          part(wing,amber,side*.92,.13,-.23,.21,.08,.19,gem);
          part(wing,0xf99a73,side*.52,0,.43,.61,.14,.39,gem);
          assemble(wing,"wing"+side);m.legs.push(wing);
        }
        part(body,wood,0,1.18,0,.26,.25,.72,gem);
        part(body,amber,0,1.2,.55,.19,.21,.24,gem);
      }else{
        part(body,widow?0x8b2447:0xa6683f,0,1,0,.74,1.94,.59,cone);
        part(body,ivory,0,1.85,0,.46,.56,.44,gem);
        part(body,wood,0,1.9,.3,.55,.15,.18);
        if(!widow){
          part(body,wood,0,2.16,0,.86,.12,.86,round);
          part(body,0x9c523c,0,2.45,0,.54,.77,.54,cone);
          part(arm,ivory,0,1.42,0,2.6,.17,.17);
        }
        for(const side of [-1,1]){
          if(widow){
            part(body,0x95344b,.4*side,1.21,-.27,.24,1.33,.3,gem).rotation.z=side*.42;
            part(body,amber,.42*side,1.46,.38,.12,.26,.14,gem);
            for(let j=0;j<5;j++)part(body,ivory,side*(.13+.07*j),1.44-j*.14,.39,.27,.057,.073).rotation.z=side*.64;
          }
          part(body,leaf,side*.14,1.91,.409,.08,.08,.05,gem);
          if(widow){
            for(let k=0;k<3;k++){
              const z=(k-1)*.73;
              part(arm,ivory,side*.81,1.13,z,1.53,.15,.18).rotation.z=side*.57;
              part(arm,0x70213a,side*1.65,.76,z,.17,1.87,.19,round).rotation.z=side*.32;
              part(arm,leaf,side*1.47,1.58,z,.2,.31,.2,gem);
              part(body,k===1?amber:ivory,side*(.29+k*.32),2.29,z*.3,.17,1.19,.19,cone).rotation.z=-side*(.2+k*.29);
            }
          }else part(arm,leaf,side*1.27,1.22,0,.18,.51,.13,gem);
        }
      }
      assemble(body,moth?"moth":widow?"widow":"straw");
      assemble(arm,widow?"graft":"scythe");
      if(widow){root.scale.setScalar(1.31);boss=m;duel.push(m);}
      else {warning(m);m.zone.scale.x=m.zone.scale.z=moth?1.9:2.58;lane.push(m);}
      // A malha está na área local. A simulação e os avisos usam coordenadas do mundo.
      scene.add(root);
      mob.push(m);
    });
  }
  function reset(m,on){
    const [x,z]=spawns[m.i];
    m.root.visible=on;
    m.p.set(x+origin,0,z);m.hp=on?m.life:0;
    m.cd=.45;m.wind=0;m.exposed=false;
    m.arm.rotation.x=m.body.rotation.x=m.root.rotation.y=0;
    if(m.bar){m.bar.scale.x=1.15;m.zone.visible=false;}
  }
  function ready(){
    return active&&!arena&&save.path.mask===63&&save.path.bell;
  }
  function arrive(){
    if(active||!Paths.access(save)||save.pending||saveReadError||duo.active||link||fight.active||
      (running&&hero.p.x>=6))return;
    $("atlas").close();
    if(!running)start(false);
    if(!land)build();
    resetMotion();angle=0;active=land.visible=true;
    roots.visible=save.path.bell;roots.scale.x=1;roots.position.x=0;
    windowTime=0;
    for(const m of mob)reset(m,!m.widow&&!(save.path.mask&(1<<m.i)));
    for(const m of mobs)m.root.visible=false;
    hero.p.set(origin+(save.path.bell?21.8:1.6),0,0);
    $("hud").classList.add("orchard");
    $("group").hidden=$("route").hidden=true;
    $("homeText").textContent="Voltar";$("home").title="Voltar a Vigília";
    ui();signal();say(save.path.bell?"As raízes guardaram seu caminho.":"O sino ainda pulsa sob a casca.");
  }
  function exit(message){
    active=arena=land.visible=bloom.visible=false;
    for(const m of mob)m.root.visible=false;
    $("hud").classList.remove("orchard","inArena");
    $("bossName").textContent="Guardião da Eclusa";
    $("boss").max=maxLife;$("boss").setAttribute("aria-label","Vida do Guardião");
    $("group").hidden=false;
    $("alertBox").hidden=true;previousCue="";
    $("homeText").textContent="Menu";$("home").title="Menu (Esc)";
    resetMotion();angle=.42;hero.hp=100;hero.p.set(0,0,0);
    for(const m of mobs)m.root.visible=m.hp>0;
    ui();say(message);
  }
  function leave(){
    if(arena&&boss.hp>0&&!confirm("Sair da luta? A Viúva recupera a vida. As fibras coletadas ficam salvas."))return;
    exit("Retorno a Vigília · Fibras e equipamentos salvos.");
  }
  function action(){
    const p=save.path,x=hero.p.x-origin;
    if(arena){if(boss.hp<=0)exit("Vitória · Especializações e Salinas liberadas na mochila.");return;}
    if(!p.bell&&(p.mask&3)===3&&Math.hypot(x-12,hero.p.z)<2.8){
      commitProgress({path:{...p,bell:true}},()=>{
        hammerNotes();roots.visible=true;windowTime=reduced.matches?0:1.1;
        say("O sino acordou as raízes. Cruze a ponte.");ui();
      });
    }else if(ready()&&Math.hypot(x-33.8,hero.p.z)<2.8&&Date.now()>=p.until){
      resetMotion();arena=revive=true;turn=0;phase=1;clock=2;mode="hunt";pattern=0;
      reset(boss,true);hero.p.set(center,0,5.5);angle=0;
      $("hud").classList.add("inArena");
      $("bossName").textContent="Viúva do Enxerto";
      $("boss").setAttribute("aria-label","Vida da Viúva do Enxerto");
      $("boss").max=boss.life;
      ui();say("Saia das raízes vermelhas e ataque quando a coroa se abrir.");
    }
  }
  function defeat(m){
    const next=Paths.defeat(save.path,m.i);
    if(!next)return;
    commitProgress({path:next},()=>{
      m.hp=0;m.root.visible=false;
      if(m.widow){
        clear();mode="won";bloom.visible=false;
        $("alertBox").hidden=true;$("use").hidden=false;
        say(next.wins===1?"Vitória · 3 fibras, 350 moedas e Presa da Viúva":"Vitória · 3 fibras e 350 moedas");
        hammerNotes();
      }else say((m.moth?"Mariposa":"Espantalho")+" · +45 moedas · +1 fibra"+
        (Paths.fiber(next)===3?" · Trama de raiz na mochila":""));
      ui();signal();
    });
  }
  function hurt(amount){
    if(trail.visible){SaltKit.perfect();return;}
    if(hero.ward>0||!active)return;
    hero.hp-=Math.max(1,amount-gear[save.armor||4][2]-Arts.defense(hero));
    if(hero.hp<=0){
      if(arena&&revive){
        revive=false;hero.hp=50;hero.ward=2;
        say("Último fôlego · 50 PV");
      }else return exit("As raízes recuaram. A caçada e as fibras foram salvas.");
    }
    ui();
  }
  function hud(){
    const p=save.path;
    $("chapter").textContent=arena?boss.hp<=0?"POMAR LIBERTO":["","I · RAÍZES","II · COROA","III · ESPINHOS"][phase]:"POMAR DE OSSOS";
    $("bossPanel").hidden=$("boss").hidden=!arena||boss.hp<=0;
    if(!arena){
      $("goal").textContent=!p.bell?(p.mask&3)===3?"Toque o sino no arco":"Liberte o sino · "+Paths.count(p.mask)+"/2":
        ready()?"Entre pelo arco de ossos":"Atravesse e cace · "+Paths.count(p.mask)+"/6";
      $("rune").textContent=Salinas.fiber(save)+" fibras · "+(p.wins?"Viúva derrotada":"Siga o cristal dourado");
    }else{
      $("goal").textContent=boss.hp<=0?"Salinas liberadas · Veja a mochila":boss.exposed?"Coroa aberta · Dano +45%":
        mode==="wind"?["Saia do círculo","Fique no centro","Saia da faixa"][pattern]:"Observe a coroa";
      $("boss").value=Math.max(0,boss.hp);
      $("bossLife").textContent=Math.ceil(100*boss.hp/boss.life)+"%";
    }
  }
  function signal(){
    const p=hero.p,x=p.x-origin,data=save.path;
    let label="";
    if(arena&&boss.hp<=0)label="Voltar a Vigília";
    else if(!data.bell&&(data.mask&3)===3&&Math.hypot(x-12,p.z)<2.8)label="Tocar sino";
    else if(ready()&&Math.hypot(x-33.8,p.z)<2.8){
      const wait=Math.ceil((data.until-Date.now())/1000);
      label=wait>0?"Viúva em "+Math.ceil(wait/60)+" min":"Enfrentar Viúva";
    }
    $("use").hidden=!label;
    if($("action").textContent!==label)$("action").textContent=label;
    $("alertBox").hidden=!arena||mode!=="wind";
    if(!$("alertBox").hidden){
      $("alertBox").classList.remove("safe");
      const cue=["Raízes","Coroa oca","Espinhos"][pattern]+" · "+clock.toFixed(1).replace(".",",")+" s";
      if($("alertText").textContent!==cue)$("alertText").textContent=cue;
      $("alertFill").style.transform="scaleX("+(1-clock/1.4)+")";
    }
  }
  function bossTick(dt,t){
    if(boss.hp<=0)return;
    const p=hero.p,b=boss.p;
    const stage=boss.hp>boss.life*.66?1:boss.hp>boss.life*.32?2:3;
    if(stage!==phase){phase=stage;turn=0;hud();}
    boss.body.rotation.x*=.9;
    boss.arm.rotation.y=reduced.matches?0:Math.sin(t*2)*.09;
    clock-=dt;
    if(mode==="hunt"){
      boss.root.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
      if(b.distanceTo(p)>1.9)move(boss,p.x-b.x,p.z-b.z,dt*2.45,t);
      if(clock<=0){
        pattern=phase===1?0:phase===2?[1,0][turn%2]:[2,1,0][turn%3];turn++;
        mode="wind";clock=1.4;boss.arm.rotation.x=-.6;
        bloom.visible=true;
        bloom.children.forEach((g,i)=>g.visible=i===pattern);
        bloom.position.set((pattern===0?p.x:pattern===1?center:b.x)-origin,.07,pattern===0?p.z:pattern===1?0:b.z);
        buzz(16);hud();
      }
    }else if(mode==="wind"){
      bloom.children[0].material.opacity=reduced.matches?.48:.48+.12*Math.cos(t*12);
      if(clock>0)return;
      const x=p.x-origin-bloom.position.x,z=p.z-bloom.position.z;
      const struck=pattern===0?Math.hypot(x,z)<=2.42:pattern===1?Math.hypot(x,z)>=2.9:Math.abs(z)<=1.4&&Math.abs(x)<=8;
      bloom.visible=false;mode="rest";boss.exposed=true;boss.arm.rotation.x=.58;clock=1.6;
      if(struck)hurt(phase===3?32:26);
      if(active)hud();
    }else if(clock<=0){
      mode="hunt";boss.arm.rotation.x=0;boss.exposed=false;clock=phase===3?.8:1.3;hud();
    }
  }
  function tick(dt,t){
    arrow.visible=!arena;
    if(arena){
      const previous=$("boss").value;
      bossTick(dt,t);
      if(active&&previous!==boss.hp)hud();
      return;
    }
    windowTime=Math.max(0,windowTime-dt);
    roots.scale.x=1-windowTime/1.1;
    roots.position.x=13.5*(1-roots.scale.x);
    const p=hero.p;
    for(const m of lane){
      if(m.hp<=0||!m.root.visible)continue;
      m.body.rotation.x*=.86;
      if(m.moth&&!reduced.matches){
        m.body.position.y=.14*Math.sin(t*4+m.i);
        m.legs.forEach((g,i)=>g.rotation.z=(i?1:-1)*(.34+.46*Math.sin(t*10)));
      }
      const d=m.p.distanceTo(p),r=m.moth?1.9:2.58;
      m.cd-=dt;
      if(m.wind>0){
        m.wind=Math.max(0,m.wind-dt);
        if(!m.wind){
          m.cd=1.2;
          if(d<r)hurt(m.moth?16:23);
          if(!active)return;
        }
      }else if(d<r-.33&&m.cd<=0)m.wind=m.moth?.84:1.15;
      else if(d>=r-.33&&d<6.25)move(m,p.x-m.p.x,p.z-m.p.z,dt*(m.moth?2.7:1.9),t);
      m.zone.visible=m.wind>0;m.arm.rotation.y=m.wind?m.wind*1.3:0;
    }
    const [m]=nearest(hero,lane);
    const dest=(!save.path.bell&&((save.path.mask&3)===3))?12:save.path.bell&&p.x-origin<21?21.8:m?m.p.x-origin:33.8;
    arrow.position.set(origin+dest,0,m&&dest===m.p.x-origin?m.p.z:0);
    if(p.distanceTo(arrow.position)>4){
      arrow.position.sub(p).normalize().multiplyScalar(3).add(p);arrow.position.y=1.15;
    }else arrow.position.y=3.95;
    arrow.position.y+=.12*Math.sin(t*3);
  }
  function draw({c,tile,box,disc,shape,glow,upright,jewel}){
    const honey="#ffdf9b",bark="#553348",ink="#221831";
    if(!arena){
      for(const [x,d] of [[origin+7,12],[origin+28,13]]){
        box(x-7,-d/2,14,d,tile);box(x-7,-d/2,14,d,"#462633b0");
        for(let j=0;j<7;j++){
          const u=x-6+j*2;
          upright(u,-d/2);
          shape(bark,-.7,0,0,-3,.5,-.1,0,-.54);
          disc(0,-2.72,1.21,"#852c4c",leaf);
          disc(-.61,-3.18,.77,"#ac494f");
          glow(.62,-1.85,.71,"#ff947aaa");disc(.62,-1.85,.14,honey);c.restore();
          jewel(u,d/2,leaf);
          for(let k=0;k<6;k++)disc(u+Math.sin(j*k),Math.sin(j+k*2)*5,.07,k%2?honey:leaf);
        }
      }
      if(roots.visible)for(let j=0;j<8;j++)box(origin+14,-1.77+j*.45,7*roots.scale.x,.42,j%2?"#985344":"#bf8056");
      for(const x of [origin+12,origin+33.8]){
        upright(x,0);
        c.beginPath();c.arc(0,-.45,1.62,Math.PI,2*Math.PI);c.strokeStyle=honey;c.lineWidth=.19;c.stroke();
        if(x===origin+12)shape(honey,-.42,-1.72,.42,-1.72,.64,-.64,-.64,-.64);
        c.restore();jewel(x,0,leaf);
      }
    }else{
      disc(center,0,8,tile,honey,.26);disc(center,0,7.92,"#471c37af");
      for(let j=0;j<24;j++)jewel(center+8*Math.cos(j*Math.PI/12),8*Math.sin(j*Math.PI/12),j%3?honey:leaf);
      if(bloom.visible){
        const x=bloom.position.x+origin,z=bloom.position.z,red="#ff4a2c99";
        if(pattern===0)disc(x,z,2.42,red,honey);
        else if(pattern===1){disc(x,z,5.45,null,red,5.1);disc(x,z,2.9,null,honey);}
        else box(x-8,z-1.4,16,2.8,red);
      }
    }
    for(const m of targets()){
      if(!m.root.visible)continue;
      const {x,z}=m.p;
      if(m.wind>0)disc(x,z,m.moth?1.9:2.58,"#f4442980",honey);
      disc(x,z,.81,"#1e092ca0");
      upright(x,z,m.widow?1.47:1);
      if(m.moth){
        for(const k of [-1,1]){
          shape(leaf,0,-1.27,1.23*k,-1.74-m.body.position.y,.77*k,-.43,0,-.84);
          disc(.6*k,-1.2,.14,honey);
        }
      }else {
        shape("#a84158",-.88,0,.88,0,0,-2.14);
        if(m.widow)for(let k=-2;k<=2;k++)shape(honey,k*.31,-1.87,k*.56,-2.85,.12,-1.73);
        for(let k of [-1,1])shape(honey,0,-1.35,1.34*k,-1.66,1.56*k,-.4,1.12*k,-1.27,0,-1);
        if(!m.widow)box(-.77,-2,.77*2,.19,"#a6713c");
      }
      disc(0,m.moth?-1.2:-1.66,.35,ink,honey,.065);
      for(let k of [-1,1])disc(k*.13,m.moth?-1.2:-1.66,.066,leaf);
      if(!m.widow){box(-.65,-2.45,1.3,.14,ink);box(-.6,-2.43,1.2*m.hp/m.life,.1,leaf);}
      c.restore();
    }
  }
  function init(){
    $("pomar").onclick=$("atlasTrip").onclick=arrive;
    $("voyage").onclick=()=>save.salt.wins?openAtlas():arrive();
  }
  return {init,center,targets,valid,arrive,action,tick,hud,signal,draw,defeat,leave,
    get active(){return active;},get arena(){return arena;}};
})();
