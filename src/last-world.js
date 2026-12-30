// Os mapas finais compartilham a simulação e os avisos. Só a região em uso fica visível.
const LastWorld=(()=>{
  "use strict";
  const origin=Finale.origin,center=origin+Finale.arenaX,cache=[],zones=[];
  let index=0,active=false,arena=false,map,art,lane,duel,boss,door,lever,crossing;
  let mode,phase,clock,turn,revive,pattern,bridgeTime,fromX,fromZ,toX,toZ;
  let trial=null,crystal;
  const data=()=>save.finale.stages[index];
  const name=()=>trial?Legacy.echoes[index]:SinosCampaign.regions[3+index].boss;
  const targets=()=>arena?duel:lane;
  const valid=(x,z)=>Finale.walk(index,x-origin,z,data().bell&&!bridgeTime,arena);
  const point=(u,v)=>{
    const [x,z]=Finale.point(index,u,v);
    return new T.Vector3(origin+x,0,z);
  };
  function build(){
    if(!cache[index]){
      const sceneParts=LastArt.set(index,origin);
      const guards=map.foes.map((_,j)=>LastArt.model(index,j));
      const leader=LastArt.model(index,-1);
      cache[index]={sceneParts,guards,leader,duel:[leader]};
    }
    ({sceneParts:art,guards:lane,leader:boss,duel}=cache[index]);
    if(!zones.length){
      const red=new T.MeshBasicMaterial({color:0xff4a27,transparent:true,depthWrite:false,opacity:.54});
      const disk=resources.geometry("last-disk",()=>new T.CircleGeometry(1,56).rotateX(-Math.PI/2));
      const ring=resources.geometry("last-ring",()=>new T.RingGeometry(2.98,8.03,64).rotateX(-Math.PI/2));
      for(const geo of [cube,cube,disk,disk,ring]){
        const mesh=new T.Mesh(geo,red);
        scene.add(mesh);mesh.visible=false;zones.push(mesh);
      }
    }
  }
  function bridge(){
    const k=bridgeTime/1.2;
    art.bridge.visible=data().bell;
    art.bridge.position.y=index===1?5.6*k:index===2?-1.45*k:0;
    art.bridge.rotation.y=!index?k*Math.PI/2:0;
    art.dial.rotation.y=data().bell?(index===1?Math.PI/2:0):Math.PI;
  }
  function sync(){
    const q=data();
    for(const m of lane){
      m.gone=!!(q.mask&(1<<m.i))||(m.i>=2&&!q.bell);
      m.root.visible=!m.gone&&!arena;
    }
    bridge();ui();signal();
  }
  function reset(m,p){
    m.p.copy(p);m.hp=m.life;m.cd=.64;m.wind=0;m.exposed=false;m.gone=false;
    m.body.position.y=m.body.rotation.x=m.arm.rotation.x=m.arm.rotation.y=0;
    m.root.rotation.y=index===1?0:-Math.PI/2;
    if(m.bar){m.zone.visible=false;m.bar.scale.x=1.15;}
  }
  function arrive(i,challenge=false){
    if(!SaltKit.town()||!Finale.access(save,i)||(challenge&&!Legacy.available(save)))return;
    if(save.finale.visited<=i){
      const next=Finale.advance(save,i,"enter");
      return commitProgress({finale:next},()=>arrive(i));
    }
    $("atlas").close();
    if(!running)start(false);
    index=i;map=Finale.maps[i];build();
    trial=challenge?{mod:Legacy.week(),elapsed:0,turns:0,record:false,second:-1}:null;
    boss.life=map.life+(trial?650+index*170:0);
    active=art.land.visible=art.route.visible=true;
    arena=art.arena.visible=boss.root.visible=false;
    resetMotion();angle=0;bridgeTime=0;
    lever=point(11.5,map.offset);door=point(35,0);crossing=point(22.85,map.offset);
    const posts=[[6,-.8],[10.5,1.75],[24.5,map.offset],[30.5,-1.4],[33,1.9]];
    for(const m of lane){
      reset(m,point(...posts[m.i]));
      if(data().mask&(1<<m.i))m.hp=0;
    }
    for(const m of mobs)m.root.visible=false;
    hero.p.copy(point(data().bell?22.67:1.55,data().bell?map.offset:0));
    $("hud").classList.add("orchard");$("group").hidden=$("route").hidden=true;
    $("homeText").textContent="Voltar";$("home").title="Voltar a Vigília";
    if(trial){
      hero.hp=100;
      for(const m of lane)m.root.visible=false;
      return enterArena();
    }
    sync();say(data().bell?"Passagem aberta · O sino guardou o caminho.":map.quest);
  }
  function exit(message){
    active=arena=art.land.visible=boss.root.visible=false;
    if(crystal)crystal.visible=false;
    trial=null;
    for(const m of lane)m.root.visible=false;
    for(const m of zones)m.visible=false;
    for(const m of mobs)m.root.visible=m.hp>0;
    $("hud").classList.remove("orchard","inArena");
    $("bossName").textContent="Guardião da Eclusa";$("boss").max=maxLife;
    $("boss").setAttribute("aria-label","Vida do Guardião");
    $("group").hidden=false;$("alertBox").hidden=true;previousCue="";
    $("homeText").textContent="Menu";$("home").title="Menu (Esc)";
    resetMotion();angle=.42;hero.hp=100;hero.p.set(0,0,0);ui();say(message);
  }
  function leave(){
    if(arena&&mode!=="won"&&!confirm("Voltar à praça? O chefe recupera a vida. A passagem e as memórias ficam salvas."))return;
    exit("De volta a Vigília · Progresso preservado");
  }
  function enterArena(){
    arena=revive=art.arena.visible=boss.root.visible=true;
    art.route.visible=false;
    resetMotion();angle=0;hero.p.set(center,0,5.35);
    reset(boss,new T.Vector3(center,0,-1.26));
    boss.root.rotation.y=0;
    phase=1;turn=0;mode="hunt";clock=2.35;
    $("hud").classList.add("inArena");
    $("bossName").textContent=name();$("boss").max=boss.life;
    $("boss").setAttribute("aria-label","Vida de "+name());
    if(trial){
      ui();signal();say(Legacy.rules[trial.mod][1]);return;
    }
    ui();signal();say(["Saia dos trilhos antes da arrancada.","Procure o espaço livre entre as asas.","O Arquivista repete os golpes dos outros sinos."][index]);
  }
  function action(){
    if(arena){
      if(mode!=="won")return;
      if(trial){
        exit("Expedição concluída · Recorde salvo no Atlas");
        openAtlas();Seasons.open("trial");return;
      }
      exit(map.victory);
      if(index===2&&!save.finale.ending)Chronicle.destiny();
      else openAtlas();
      return;
    }
    const q=data();
    if(!q.bell&&q.mask===3&&hero.p.distanceTo(lever)<2.6){
      const next=Finale.advance(save,index,"bell");
      if(next)commitProgress({finale:next},()=>{
        bridgeTime=reduced.matches?0:1.2;
        hero.hp=100;sync();hammerNotes();say("Risco 1 · Passagem aberta · +150 moedas · Vida restaurada");
      });
    }else if(Finale.ready(q,index)&&hero.p.distanceTo(door)<2.68&&Date.now()>=q.until)enterArena();
  }
  function defeat(m){
    if(trial){
      if(mode==="won"||!m.finalBoss)return;
      const ms=Math.max(1,Math.round(trial.elapsed*1000));
      const patch=Legacy.record(save,index,trial.mod,ms);
      if(!patch)return;
      const last=save.legacy.raids[index].best[trial.mod];
      return commitProgress(patch,()=>{
        trial.record=!last||ms<last;
        m.hp=0;m.root.visible=false;mode="won";clear();
        for(const g of zones)g.visible=false;
        if(crystal)crystal.visible=false;
        hammerNotes();ui();signal();say("+2 fragmentos · +450 moedas");
      });
    }
    const next=Finale.advance(save,index,m.finalBoss?"boss":"enemy",m.i);
    if(!next)return;
    const patch={finale:next};
    if(m.finalBoss)patch.fragments=save.fragments+1;
    const earned=Finale.coins(next)-Finale.coins(save.finale);
    commitProgress(patch,()=>{
      m.hp=0;m.root.visible=false;
      if(m.finalBoss){
        mode="won";clear();
        for(const g of zones)g.visible=false;
        hammerNotes();say("Vitória · +1 fragmento · +"+earned+" moedas");
      }else say(map.foes[m.i]+" · +"+earned+" moedas"+(earned>75?" · Contrato cumprido":""));
      sync();
    });
  }
  function hurt(amount){
    if(trail.visible){SaltKit.perfect();return;}
    if(hero.ward>0||!active)return;
    hero.hp-=Math.max(1,amount-gear[save.armor||4][2]-Arts.defense(hero));
    if(hero.hp<=0){
      if(!arena||!revive)return exit("De volta a Vigília · A caçada e as memórias foram preservadas.");
      revive=false;hero.hp=50;hero.ward=2;say("Último fôlego · 50 PV");
    }
    ui();
  }
  const warnings={
    dry:["Cristal explosivo","Afaste-se do cristal"],surge:["Ressaca","Corra para o centro"],
    reflection:["Reflexo","Fuja dos dois círculos"],
    rush:["Arrancada","Saia dos trilhos"],steam:["Vapor","Afaste-se da caldeira"],
    rails:["Trilho duplo","Vá para o centro"],halo:["Coro vazio","Entre no círculo central"],
    cross:["Asas abertas","Saia da cruz"],wings:["Vitral partido","Saia das diagonais"],
    anchor:["Âncora","Afaste-se do Arquivista"],roots:["Raízes","Saia do círculo"],
    twins:["Cal","Evite os dois círculos"],silence:["Silêncio","Entre no círculo central"]
  };
  function hud(){
    const q=data(),won=arena&&mode==="won";
    $("bossPanel").hidden=$("boss").hidden=!arena||won;
    if(arena){
      $("chapter").textContent=won?"SINO LIBERTO":["","I","II","III"][phase]+" · "+["CALDEIRA","CORO","ARQUIVO"][index];
      $("goal").textContent=won?(index===2?"O último toque":"Próxima região liberada"):
        mode==="wind"?warnings[pattern][1]:mode==="charge"?"Fora da linha de carga":
        boss.exposed?"Vulnerável · +45% de dano":"Aguarde o sinal";
      $("boss").value=Math.max(0,boss.hp);
      $("bossLife").textContent=Math.ceil(100*boss.hp/boss.life)+"%";
      $("rune").textContent=won?"+1 fragmento salvo":"";
      if(trial){
        $("chapter").textContent=won?(trial.record?"NOVO RECORDE":"EXPEDIÇÃO CONCLUÍDA"):
          "EXPEDIÇÃO "+["","I","II","III"][phase];
        if(won)$("goal").textContent=Legacy.echoes[index];
        trial.second=Math.floor(trial.elapsed);
        $("rune").textContent=Legacy.rules[trial.mod][0]+" · "+(won?trial.elapsed.toFixed(2).replace(".",","):trial.second)+" s";
      }
      return;
    }
    $("chapter").textContent=SinosCampaign.regions[index+3].name.toUpperCase();
    $("goal").textContent=!q.bell?(q.mask===3?map.ring+" · Toque o sino":"Proteja o sino · "+Paths.count(q.mask)+"/2"):
      Finale.ready(q,index)?"Entre no arco":bridgeTime?map.cross:"Caçada · "+Paths.count(q.mask)+"/"+lane.length;
    $("rune").textContent="Risco "+Number(q.bell)+" · "+(Finale.found(save,index+3)?"Memória ✓":"Memória opcional");
  }
  function signal(){
    const q=data();let label="";
    if(arena){
      if(mode==="won")label=trial?"Ver recordes":index===2&&!save.finale.ending?"Decidir destino":"Ver Atlas";
    }else if(!q.bell&&q.mask===3&&hero.p.distanceTo(lever)<2.6)label=map.ring;
    else if(Finale.ready(q,index)&&hero.p.distanceTo(door)<2.68){
      const minutes=Math.ceil((q.until-Date.now())/60000);
      label=minutes>0?"Volta em "+minutes+" min":"Enfrentar chefe";
    }
    $("use").hidden=!label;
    if($("action").textContent!==label)$("action").textContent=label;
    $("alertBox").hidden=!arena||mode!=="wind";
    if(!$("alertBox").hidden){
      $("alertBox").classList.remove("safe");
      const cue=warnings[pattern][0]+" · "+clock.toFixed(1).replace(".",",")+" s";
      if($("alertText").textContent!==cue)$("alertText").textContent=cue;
      $("alertFill").style.transform="scaleX("+Math.max(0,1-clock/1.5)+")";
    }
  }
  function floorZone(k,x,z,w,d=1,yaw=0){
    const g=zones[k];g.visible=true;
    g.position.set(x,.084+.004*k,z);g.rotation.y=yaw;
    if(k<2)g.scale.set(w,.025,d);
    else g.scale.setScalar(w);
  }
  function intersects(g,k){
    if(!g.visible)return false;
    const x=hero.p.x-g.position.x,z=hero.p.z-g.position.z;
    if(k===4)return Math.hypot(x,z)>=2.98;
    if(k>=2)return Math.hypot(x,z)<=g.scale.x;
    const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);
    return Math.abs(x*c-z*s)<g.scale.x*.5&&Math.abs(x*s+z*c)<g.scale.z*.5;
  }
  const moves=[
    [["rush"],["steam","rush"],["rails","rush","steam"]],
    [["cross"],["halo","wings"],["wings","halo","cross"]],
    [["anchor","roots"],["twins","rush"],["silence","wings","rush","roots","twins"]]
  ];
  function wind(){
    mode="wind";clock=1.5;
    const list=moves[index][phase-1];
    // A alternância não reinicia na transição de fase. Uma forma por aviso evita áreas sem saída.
    pattern=trial&&++trial.turns%2===0?["dry","surge","reflection"][trial.mod]:list[turn++%list.length];
    const p=hero.p,b=boss.p;
    boss.arm.rotation.x=-.39;
    if(pattern==="dry"){
      floorZone(2,p.x,p.z,3);
      if(!crystal)crystal=part(scene,"#92f2ee",0,0,0,.44,1.13,.44,gem);
      crystal.position.set(p.x,1.14,p.z);crystal.visible=true;
    }else if(pattern==="rush"){
      const a=Math.atan2(p.x-b.x,p.z-b.z),x=Math.sin(a),z=Math.cos(a);
      const dot=(b.x-center)*x+b.z*z;
      const distance=Math.max(.1,Math.sqrt(Math.max(0,7.46**2-(b.x-center)**2-b.z*b.z+dot*dot))-dot);
      fromX=b.x;fromZ=b.z;toX=b.x+x*distance;toZ=b.z+z*distance;
      boss.root.rotation.y=a;
      floorZone(0,(fromX+toX)*.5,(fromZ+toZ)*.5,2.96,distance+2.4,a);
    }else if(pattern==="steam"||pattern==="anchor")floorZone(2,b.x,b.z,3.37);
    else if(pattern==="roots")floorZone(2,p.x,p.z,2.41);
    else if(pattern==="twins"||pattern==="reflection"){
      floorZone(2,p.x,p.z,2.54);floorZone(3,2*center-p.x,-p.z,2.54);
    }else if(pattern==="halo"||pattern==="silence"||pattern==="surge")floorZone(4,center,0,1);
    else if(pattern==="rails"){
      floorZone(0,center,-4.85,16,6.3);floorZone(1,center,4.85,16,6.3);
    }else{
      const a=pattern==="wings"?Math.PI/4:0;
      floorZone(0,center,0,2.54,16,a);floorZone(1,center,0,2.54,16,a+Math.PI/2);
    }
    hud();buzz(19);
  }
  function rest(){
    mode="rest";clock=1.97;boss.exposed=true;boss.arm.rotation.x=.24;hud();
  }
  function bossTick(dt,t){
    if(mode==="won")return;
    if(trial){
      trial.elapsed=Math.min(86400,trial.elapsed+dt);
      if(Math.floor(trial.elapsed)!==trial.second)hud();
    }
    const p=hero.p,b=boss.p;
    const stage=boss.hp>boss.life*.66?1:boss.hp>boss.life*.33?2:3;
    if(phase!==stage){phase=stage;turn=0;hud();}
    boss.body.rotation.x*=.84;
    if(!reduced.matches){
      if(index)boss.body.position.y=.18+.15*Math.sin(t*2.8);
      if(index===2)boss.arm.rotation.y=t*.76;
      if(index===1)boss.arm.rotation.z=.12*Math.sin(t*3);
    }
    clock-=dt;
    if(mode==="hunt"){
      boss.root.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
      if(p.distanceTo(b)>2.14)move(boss,p.x-b.x,p.z-b.z,dt*(index===1?3.6:3.1),t);
      if(clock<=0)wind();
    }else if(mode==="wind"){
      zones[0].material.opacity=reduced.matches?.55:.55+.086*Math.sin(t*9);
      if(clock<=0){
        const hit=zones.some(intersects);
        if(pattern==="dry"){
          crystal.visible=false;
          Arts.effect(crystal.position.x,crystal.position.z,3);
          if(Math.hypot(b.x-crystal.position.x,b.z-crystal.position.z)<=3){
            const n=Math.min(420,boss.hp);
            boss.hp-=n;showDamage(boss,n);
            if(!boss.hp){defeat(boss);return;}
          }
        }
        for(const g of zones)g.visible=false;
        if(pattern==="rush"){mode="charge";clock=.44;hud();}
        else rest();
        if(hit)hurt(25+phase*3+index);
      }
    }else if(mode==="charge"){
      const k=Math.max(0,clock/.44);
      b.set(k*fromX+(1-k)*toX,0,k*fromZ+(1-k)*toZ);
      if(clock<=0)rest();
    }else if(clock<=0){
      boss.exposed=false;boss.arm.rotation.x=0;mode="hunt";clock=phase===3?1.58:2.15;hud();
    }
    if(active&&$("boss").value!==boss.hp)hud();
  }
  function tick(dt,t){
    arrow.visible=!arena;
    if(arena)return bossTick(dt,t);
    if(bridgeTime){
      bridgeTime=Math.max(0,bridgeTime-dt);bridge();
      if(!bridgeTime)hud();
    }
    const p=hero.p;
    for(const m of lane){
      if(m.gone||m.hp<=0)continue;
      m.body.rotation.x*=.82;
      if(!reduced.matches&&(m.kind===1||m.kind===4)){
        m.body.position.y=.24+.14*Math.cos(t*4+m.i);m.arm.rotation.z=.15*Math.sin(5*t);
      }
      const d=p.distanceTo(m.p);
      m.cd-=dt;
      if(m.wind>0){
        m.wind=Math.max(0,m.wind-dt);
        if(!m.wind){
          m.cd=1.66;
          if(d<m.radius)hurt(17+index*2+m.i);
          if(!active||$("saveIssue").open)return;
        }
      }else if(d<m.radius-.32&&m.cd<=0)m.wind=m.i%2?1.3:.96;
      else if(d>=m.radius-.32&&d<6.3)move(m,p.x-m.p.x,p.z-m.p.z,dt*(m.kind===1?2.75:2.22),t);
      m.zone.visible=m.wind>0;m.arm.rotation.x=-m.wind*.69;
    }
    const [m]=nearest(hero,lane);
    const u=index===1?-p.z:p.x-origin,v=index===1?p.x-origin:p.z;
    const where=!data().bell&&!m?lever:data().bell&&u<22?
      (u<14&&Math.abs(v-map.offset)>1.32?lever:crossing):m?m.p:door;
    arrow.position.copy(where);
    if(p.distanceTo(where)>3.8){
      arrow.position.sub(p).normalize().multiplyScalar(3).add(p);arrow.position.y=1.26;
    }else arrow.position.y=3.6;
    if(!reduced.matches)arrow.position.y+=.14*Math.sin(t*3);
  }
  function draw({c,tile,box,disc,shape,upright,glow,jewel}){
    const tint=LastArt.lights[index],shade=LastArt.cloth[index],gold="#ffda8a",dark="#10172d";
    if(arena){
      disc(center,0,8,tile,gold,.2);disc(center,0,7.93,shade+"c7");
      for(const r of [2.9,5.68,5.93,7.77])disc(center,0,r,null,r>7?tint:gold,.075);
      for(let i=0;i<16;i++)jewel(center+8*Math.cos(i*Math.PI/8),8*Math.sin(i*Math.PI/8),tint);
      if(crystal?.visible)jewel(crystal.position.x,crystal.position.z,"#96ffff");
      zones.forEach((g,i)=>{
        if(!g.visible)return;
        const {x,z}=g.position,red="#ff452baa";
        if(i===4){disc(x,z,5.505,null,red,5.05);disc(x,z,2.98,null,gold);}
        else if(i>=2)disc(x,z,g.scale.x,red,gold);
        else{
          c.save();c.translate(x,z);c.rotate(-g.rotation.y);
          box(-g.scale.x/2,-g.scale.z/2,g.scale.x,g.scale.z,red);c.restore();
        }
      });
    }else{
      const o=map.offset;
      c.save();c.translate(origin,0);
      if(index===1)c.rotate(-Math.PI/2);
      for(const [u,w] of [[7,14],[29.5,15]]){
        box(u-w/2,-5.8,w,11.6,tile);box(u-w/2,-5.8,w,11.6,shade+"c7");
        for(const s of [-1,1]){
          box(u-w/2,s*5.72,w,.11,gold);
          if(index===0)box(u-w/2,o+s*.74,w,.1,gold);
          else disc(u,0,s===1?2.4:4.1,null,s===1?gold:tint);
          for(let j=-6;j<=6;j+=2)jewel(u+j,s*5.7,tint);
        }
      }
      if(art.bridge.visible){
        c.save();c.translate(18,o);c.rotate(-art.bridge.rotation.y);
        c.globalAlpha=1-.7*bridgeTime/1.2;
        for(let k=0;k<13;k++)box(-4.15+k*.64,-1.72,.61,3.44,index===1?"#9685bc":shade);
        for(const s of [-1,1])box(-4.16,s*(index===0?.76:1.55),8.32,.18,tint);
        c.restore();
      }
      disc(11.5,o,1.16,null,gold,.13);disc(35,0,1.84,null,tint,.13);
      c.restore();
      for(const p of [lever,door]){
        upright(p.x,p.z);
        for(const s of [-1,1]){
          box(1.26*s-.1,-2.23,.2,2.25,gold);
          shape(tint,0,-3.26,s*1.62,-2.11,s*1.3,-2.04);
        }
        if(p===lever)shape(gold,-.34,-2.11,.34,-2.11,.63,-1.2,-.63,-1.2);
        c.restore();
      }
    }
    for(const m of targets()){
      if(!m.root.visible)continue;
      const {x,z}=m.p;
      if(m.wind>0)disc(x,z,m.radius,"#ff593a99",gold);
      disc(x,z,m.finalBoss?1.41:.73,"#07122299");
      upright(x,z,m.finalBoss?1.52:1);c.translate(0,-m.body.position.y);
      if(!m.kind&&m.finalBoss){
        box(-1.44,-1.08,2.88,.94,dark);box(-.42,-3.1,.84,2.19,dark);
        box(-.62,-3,1.24,.22,gold);disc(0,-1.44,1.15,shade,gold,.13);
        for(const s of [-1,1]){
          disc(.48*s,-1.73,.18,tint);
          disc(1.08*s,-.38,.42,dark,gold,.11);
          for(let j=0;j<4;j++)shape(gold,s*.24*j,-1.12,s*(.1+.24*j),-.71,s*(.21+.24*j),-1.12);
        }
      }else{
        shape(shade,-.9,0,0,-2.28,.9,0);
        if(m.finalBoss)disc(0,-1.98,1.12,null,m.tint,.09);
        for(const s of [-1,1]){
          if(m.kind===1||m.kind===4)for(let j=0;j<5;j++)
            shape(j%2?m.tint:gold,.25*s,-1.55,(1.02+j*.37)*s,-2.81+j*.21,.92*s,-.52);
          else if(m.kind===2)for(let j=0;j<3;j++)box(s*(1.27+j*.21)-.18,-1.16-j*.54,.38,.45,m.tint);
          else box(s*.71-.22,-1.47,.45,.78,m.tint);
        }
        disc(0,-1.75,.48,dark,gold,.07);
        if(!m.finalBoss)box(-.26,-1.74,.52,.094,m.tint);
        glow(0,-.84,.5,m.tint+"b8");disc(0,-.84,.17,m.tint);
      }
      if(!m.finalBoss){box(-.64,-2.98,1.28,.16,dark);box(-.6,-2.94,1.2*m.hp/m.life,.085,"#ff8b6c");}
      c.restore();
    }
  }
  return {center,valid,targets,arrive,leave,action,defeat,hud,signal,tick,draw,
    get active(){return active;},get arena(){return arena;},get index(){return index;}};
})();
