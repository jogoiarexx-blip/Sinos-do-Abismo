// CP07 • Salinas do Espelho. O cenário é montado na primeira viagem.
const SaltWorld=(()=>{
  "use strict";
  const origin=240,center=origin+60,white=0xd6edf1,teal=0x18657b,ice="#9bf9ff",sunlight="#ffe18a";
  const landings=[6,24,42],prisms=Salinas.bridges.map((z,i)=>[10+18*i,z]),lane=[],twins=[],links=[],lights=[];
  const hp=6200;
  let land,coast,isle,markers,active=false,arena=false,flight=null,lift=0;
  let real,phase,mode,clock,turn,pattern,marks,revive;
  const targets=()=>arena?twins:lane;
  const valid=(x,z)=>Salinas.walk(x-origin,z,save.salt,arena);
  const near=(x,z,r=2.25)=>Math.hypot(hero.p.x-origin-x,hero.p.z-z)<r;
  function cluster(g,x,z,n){
    for(let j=-2;j<=2;j++){
      const h=(j===0?1.9:.72+.48*Math.cos(j+n))*(z>0?.49:1);
      const a=-.27*j;
      part(g,j%2?0x4eb1bc:white,x+.29*j,h*.48,z+.3*Math.cos(j+n),.36,h,.33,gem).rotation.z=a;
      part(g,ice,x+.4*j,h*1.18,z+.3*Math.cos(j+n),.071,.27,.055,gem).rotation.z=a;
    }
  }
  function build(){
    land=group(origin);
    coast=group(0,0,0,land);isle=group(60,0,0,land);
    sea(land,30,-.92,128,64);
    for(const x of landings){
      const stonework=group(x,0,0,coast);
      paving(coast,x,0,12.4,11.7,false,"salt");
      part(stonework,teal,0,-.76,0,12.4,1.48,11.7);
      for(let j=-5;j<=5;j++){
        for(const s of [-1,1]){
          part(stonework,white,j,.02,5.74*s,.9,.18,.25);
          if(j%3===0)cluster(stonework,j,s*6.06,j);
          for(let k=0;k<3;k++)part(stonework,ice,j+k*.24,.012,s*(4.94+.43*Math.cos(1.3*j+k)),.07,.03,.09,gem);
        }
      }
      for(const side of [-1,1]){
        // Leques de sal nas bordas quebram a silhueta reta da plataforma.
        for(let k=0;k<17;k++){
          const a=k*2.4,r=.44+.27*(k%4);
          const gx=side*(5.5+.88*Math.sin(a)),gz=side*(4.9+.51*Math.cos(a));
          part(stonework,k%3===0?0xcce3d8:0x387388,gx,-.39,gz,.73,.51+.38*r,.89,gem).rotation.y=a;
          part(stonework,white,gx,.01,gz,.32,.29+.2*r,.39,gem).rotation.y=-a;
        }
        for(let k=0;k<13;k++){
          const gz=side*(k*.13-1.24),gx=side*(5.78-.16*Math.sin(k));
          part(stonework,0x95cbd0,gx,-.12,gz,.31,.19,.21,gem);
        }
      }
      for(const r of [2.1,2.25,4.75])part(stonework,r>4?white:teal,0,.016,0,r,1,r,trimRing);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        part(stonework,gold,2.44*Math.sin(a),.018,2.44*Math.cos(a),.09,.03,.25,gem).rotation.y=a;
      }
      assemble(stonework,"salt-bank");
    }
    const scenery=group(0,0,0,coast);
    for(let j=0;j<13;j++){
      const x=-8+j*5,z=-9-j%3,h=2.5+1.15*Math.cos(j*1.6);
      part(scenery,teal,x,-.7,z,4,1.22,3,round);
      part(scenery,0x7ec7ce,x,h*.46,z,2.8,h*1.3,2.7,cone);
      part(scenery,white,x,h*.92,z,1.38,h*.74,1.36,cone);
      cluster(scenery,x+1.63,z+1.9,j);
    }
    for(const [x,z] of prisms){
      const bridge=group(x+5,0,z,coast);links.push(bridge);
      for(let j=-4;j<=4;j++){
        part(bridge,j%2?0x509fae:0x60aab2,j*.72,-.18,0,.69,.34,3.16);
        part(bridge,white,j*.72,.012,0,.026,.02,2.88);
        for(const s of [-1,1]){
          part(bridge,teal,j*.72,-.22,s*1.58,.68,.56,.23,gem);
          part(bridge,gold,j*.72,.085,s*1.54,.68,.13,.14);
          part(bridge,ice,j*.72,.022,s*.24,.32,.021,.061).rotation.y=s*.57;
        }
        for(const s of [-1,1])part(bridge,sunlight,j*.72,.06,s*1.49,.33,.1,.09);
      }
      assemble(bridge,"salt-bridge");
      for(const s of [-1,1]){
        const post=x+1.94;
        part(scenery,teal,post,.35,z+s*1.66,.18,.81,.18,round);
        part(scenery,gold,post,.68,z+s*1.66,.24,.12,.24,round);
        part(scenery,white,post,1,z+s*1.66,.17,.31,.17,gem);
      }
      part(scenery,gold,x,.04,z,1.31,1,1.31,halo);
      lights.push(part(coast,ice,x,2.93,z,.39,.75,.39,gem));
    }
    markers=group(0,0,0,coast);
    for(const x of Salinas.pads){
      part(markers,sunlight,x,.04,0,1.23,1,1.23,halo);
      for(let j=0;j<3;j++)for(const s of [-1,1])
        part(markers,sunlight,x+s*(.23+.14*j),.04,.21-j*.25,.13,.03,.39,gem).rotation.y=-.85*s;
    }
    assemble(markers,"salt-flight");
    for(const s of [-1,1]){
      part(scenery,white,46,1.5,s*1.93,.32,3.12,.38,round);
      part(scenery,gold,46,3.12,s*1.93,.51,.22,.52,round);
      part(scenery,white,46,3.64,s,.27,.24,2.4).rotation.x=s*.55;
      part(scenery,sunlight,46,2.76,s*.44,.21,.6,.22,gem);
    }
    assemble(scenery,"salt-arches");
    paving(isle,0,0,0,0,true,"salt");
    part(isle,teal,0,-.71,0,8.32,1.39,8.32,circle);
    for(const r of [2.5,4.96,5.12,7.79])part(isle,r<4?teal:gold,0,.021,0,r,1,r,trimRing);
    for(let j=0;j<48;j++){
      const a=Math.PI*j/24,x=Math.sin(a),z=Math.cos(a);
      part(isle,j%3?white:sunlight,x*7.94,.12,z*7.94,.14,.19,.35,gem).rotation.y=a;
      part(isle,white,x*5.4,.025,z*5.4,.07,.028,.26,gem).rotation.y=a;
      if(j%6===0)cluster(isle,8.6*x,8.6*z,j);
      if(j%6===0&&z<-.4){
        part(isle,teal,x*10,1.84,z*10,.52,5.62,.5,round);
        part(isle,gold,x*10,4.68,z*10,.83,.33,.82,round);
        part(isle,ice,x*10,5.52,z*10,.42,.99,.42,gem);
      }
    }
    assemble(isle,"salt-mirror");
    const red=new T.MeshBasicMaterial({color:0xff482a,transparent:true,opacity:.53,depthWrite:false});
    const disk=resources.geometry("salt-warning",()=>new T.CircleGeometry(1,48).rotateX(-Math.PI/2));
    marks=[disk,disk,cube,cube].map(geo=>{
      const m=new T.Mesh(geo,red);isle.add(m);m.visible=false;return m;
    });
    for(let i=0;i<8;i++){
      const m=actor(true),boss=i>=6;
      m.i=i;m.twin=boss;m.life=boss?hp:245+30*i;
      const armor=group(0,0,0,m.body);
      for(const s of [-1,1]){
        part(armor,white,.44*s,1.28,0,.27,.37,.32,gem);
        part(armor,boss?gold:white,s*.17,1.78,.23,.13,.39,.12,gem).rotation.z=-s*.52;
      }
      part(m.arm,gold,0,0,.4,.086,.08,3.3);
      part(m.arm,ice,0,0,2.05,.14,.16,.51,gem);
      part(m.arm,white,0,0,1.69,.44,.09,.1);
      assemble(m.arm,"salt-lance");
      if(boss){
        for(let j=-2;j<=2;j++)
          part(armor,j%2?white:gold,.18*j,2.29,-.16,.17,.86-.13*Math.abs(j),.19,gem).rotation.z=-.35*j;
        part(armor,0x3886ad,0,.94,-.47,.72,1.98,.51,cone);
        m.root.scale.setScalar(1.39);
        // Reflexo estilizado no piso com a silhueta da própria armadura.
        m.mirror=group(0,.043,0,m.root);
        const reflection=new T.Mesh(m.suit.geometry,resources.material(sunlight));
        reflection.scale.set(.96,1,.008);reflection.rotation.x=Math.PI/2;
        m.mirror.add(reflection);
        for(const r of [1.07,1.26])part(m.mirror,sunlight,0,0,0,r,1,r,halo);
        part(m.mirror,sunlight,0,3.32,0,.21,.41,.21,gem);
        assemble(m.mirror,"twin-light");
        twins.push(m);
      }else{
        warning(m);m.zone.scale.set(2.68,1,2.68);
        lane.push(m);
      }
      assemble(armor,boss?"twin-armor":"lancer-armor");
    }
  }
  function sync(){
    for(const m of lane)m.gone=(m.i>>1)>Paths.count(save.salt.prisms);
    links.forEach((g,i)=>{
      g.visible=!!(save.salt.prisms&(1<<i));
      lights[i].position.y=g.visible?.1:2.93;lights[i].scale.y=g.visible?.12:.75;
      lights[i].material=resources.material(g.visible?sunlight:ice);
    });
    markers.visible=SaltKit.canFly();
    ui();signal();
  }
  function arrive(){
    if(!SaltKit.town()||!Salinas.access(save))return;
    if(!save.salt.entered)return commitProgress({salt:{...save.salt,entered:true}},arrive);
    for(const id of ["saltBook","atlas","bag"])$(id).close();
    if(!running)start(false);
    if(!land)build();
    resetMotion();active=land.visible=coast.visible=true;isle.visible=false;angle=0;
    for(const m of twins.concat(mobs))m.root.visible=false;
    for(const m of lane){
      const side=m.i%2;
      m.p.set(origin+landings[m.i>>1]+(side?3:-1),0,side?1.65:-1.45);
      m.root.userData.pooled=true;
      m.root.visible=!(save.salt.mask&(1<<m.i));m.hp=m.root.visible?m.life:0;
      m.root.rotation.y=-Math.PI/2;m.cd=.48;m.bar.scale.x=1.15;m.wind=0;m.zone.visible=false;
    }
    hero.p.set(origin+1.55,0,0);
    $("hud").classList.add("orchard");$("group").hidden=$("route").hidden=true;
    $("homeText").textContent="Voltar";$("home").title="Voltar a Vigília";
    sync();say(SaltKit.canFly()?"Círculos de bronze · Use E para planar":"Encontre o reflexo de Iara nas Salinas.");
  }
  function exit(message){
    active=arena=land.visible=false;flight=null;lift=0;
    for(const m of lane.concat(twins))m.root.userData.pooled=m.root.visible=false;
    for(const m of mobs)m.root.visible=m.hp>0;
    $("hud").classList.remove("orchard","inArena");
    $("bossName").textContent="Guardião da Eclusa";$("boss").max=maxLife;
    $("boss").setAttribute("aria-label","Vida do Guardião");
    $("group").hidden=false;$("alertBox").hidden=true;previousCue="";
    $("homeText").textContent="Menu";$("home").title="Menu (Esc)";
    resetMotion();angle=.42;hero.hp=100;hero.p.set(0,0,0);ui();say(message);
  }
  function leave(){
    if(arena&&mode!=="won"&&!confirm("Voltar a Vigília? Os Gêmeos recuperam a vida. Os contratos ficam salvos."))return;
    exit("De volta a Vigília · Progresso preservado");
  }
  function reward(kind,i,m){
    const next=Salinas.advance(save.salt,kind,i);
    if(!next)return;
    const bonus=Salinas.contracts(next)>Salinas.contracts(save.salt);
    commitProgress({salt:next},()=>{
      if(m)m.root.visible=false;
      if(kind==="twins"){
        clear();mode="won";
        for(const a of twins){a.root.visible=false;a.hp=0;}
        for(const a of marks)a.visible=false;
        say("Reflexo recuperado · 2 cristais · "+(bonus?"1.450 moedas · Conjunto completo":"1.300 moedas"));
      }else if(kind==="prism")say(bonus?"Ponte aberta · +150 moedas · Onda de impacto":"Prisma alinhado · Atravesse a ponte");
      else say(bonus?"Contrato · +3 fibras · +150 moedas · Esquiva mais rápida":"+1 cristal · +55 moedas");
      if(bonus){SaltKit.equip();hammerNotes();}
      sync();
    });
  }
  function defeat(m){reward(m.twin?"twins":"lancer",m.i,m);}
  function choose(i,life){
    real=twins[i];
    for(const m of twins){
      m.hp=life;m.gone=m!==real;m.mirror.visible=!m.gone;m.exposed=false;
      m.body.rotation.x=m.arm.rotation.x=0;
    }
  }
  function enterArena(){
    resetMotion();arena=isle.visible=revive=true;coast.visible=false;
    turn=0;phase=1;mode="hunt";clock=2;angle=0;
    for(const g of marks)g.visible=false;
    for(const m of lane)m.root.userData.pooled=false;
    for(const [i,m] of twins.entries()){
      m.p.set(center+(i?3:-3),0,-.75);m.root.visible=true;
    }
    choose(0,hp);hero.p.set(center,0,4.5);
    $("hud").classList.add("inArena");$("bossName").textContent="Gêmeos de Cal";
    $("boss").max=hp;$("boss").setAttribute("aria-label","Vida dos Gêmeos de Cal");
    ui();say("Só o gêmeo com reflexo e losango dourado recebe dano.");
  }
  function interaction(){
    if(flight)return null;
    if(arena)return mode==="won"?"exit":null;
    const q=save.salt,i=Paths.count(q.prisms);
    if(i<2&&Paths.count(q.mask)===(i+1)*2&&near(...prisms[i]))return "prism";
    if(Salinas.ready(q)&&near(46,0,2.6))return Date.now()<q.until?"wait":"twins";
    return SaltKit.canFly()&&Salinas.launch(hero.p.x-origin,hero.p.z,q)?"fly":null;
  }
  function action(){
    const kind=interaction();
    if(kind==="exit")return exit("O reflexo de Iara voltou · Forje as asas pela mochila.");
    if(kind==="prism")reward("prism",Paths.count(save.salt.prisms));
    else if(kind==="twins")enterArena();
    else if(kind==="fly"){
      const to=origin+Salinas.launch(hero.p.x-origin,hero.p.z,save.salt);
      clear();dash=0;trail.visible=false;hero.root.rotation.y=to>hero.p.x?Math.PI/2:-Math.PI/2;
      flight={from:hero.p.x,z:hero.p.z,to,time:0};hud();
    }
  }
  function hurt(amount){
    if(trail.visible){SaltKit.perfect();return;}
    if(hero.ward>0||!active)return;
    hero.hp-=Math.max(1,amount-gear[save.armor||4][2]-Arts.defense(hero));
    if(hero.hp<=0){
      if(!arena||!revive)return exit("Você voltou a Vigília · Os contratos foram preservados");
      revive=false;hero.hp=50;hero.ward=2;say("Último fôlego · 50 PV");
    }
    ui();
  }
  const labels={prism:"Alinhar prisma",twins:"Enfrentar Gêmeos",fly:"Planar",exit:"Voltar a Vigília"};
  function signal(){
    const kind=interaction();
    const label=kind==="wait"?"Gêmeos em "+Math.ceil((save.salt.until-Date.now())/60000)+" min":labels[kind]||"";
    $("use").hidden=!label;
    if($("action").textContent!==label)$("action").textContent=label;
    $("alertBox").hidden=!arena||mode!=="wind";
    if($("alertBox").hidden)return;
    $("alertBox").classList.remove("safe");
    const cue=["Estilhaço","Ecos duplos","Cruz de cal"][pattern]+" · "+clock.toFixed(1).replace(".",",")+" s";
    if($("alertText").textContent!==cue)$("alertText").textContent=cue;
    $("alertFill").style.transform="scaleX("+(1-clock/1.4)+")";
  }
  function hud(){
    const q=save.salt,i=Paths.count(q.prisms),n=Paths.count(q.mask);
    $("bossPanel").hidden=$("boss").hidden=!arena||mode==="won";
    if(arena){
      $("chapter").textContent=mode==="won"?"SALINAS LIBERTAS":["","I · REFLEXO","II · ECOS","III · RUPTURA"][phase];
      $("goal").textContent=mode==="won"?(q.wings?"Vitória · Reflexo recuperado":"Forje as asas em Vigília"):
        mode==="wind"?["Saia do círculo","Afaste-se dos dois","Saia da cruz"][pattern]:
        real.exposed?"Reflexo aberto · Dano +45%":"Ataque o losango dourado";
      $("boss").value=Math.max(0,real.hp);
      $("bossLife").textContent=Math.ceil(100*real.hp/hp)+"%";$("rune").textContent="";
    }else{
      $("chapter").textContent="SALINAS DO ESPELHO";
      $("goal").textContent=flight?"Planando":i<2&&n===(i+1)*2?"Alinhe o prisma · "+i+"/2":
        n===6?"Entre no arco dos Gêmeos":"Lanceiros de sal · "+n+"/6";
      $("rune").textContent=Salinas.crystals(q)+" cristais · Contratos "+Salinas.contracts(q)+"/3";
    }
  }
  function warn(){
    mode="wind";clock=1.4;pattern=phase===1?0:phase===2?1:turn%3;
    for(const m of marks)m.visible=false;
    const p=hero.p;
    if(pattern===2){
      for(let j=2;j<4;j++){
        marks[j].visible=true;marks[j].position.set(j===2?0:p.x-center,.089,j===2?p.z:0);
        marks[j].scale.set(j===2?16:2.4,.02,j===2?2.4:16);
      }
    }else for(let i=0;i<=pattern;i++){
      const a=pattern?twins[i].p:p;
      marks[i].visible=true;marks[i].position.set(a.x-center,.08,a.z);
      marks[i].scale.setScalar(pattern?2.88:2.28);
    }
    real.arm.rotation.x=-1.22;
    buzz(16);hud();
  }
  function bossTick(dt,t){
    if(mode==="won")return;
    const p=hero.p,b=real.p;
    clock-=dt;
    phase=real.hp>hp*.67?1:real.hp>hp*.33?2:3;
    for(const m of twins){
      m.body.rotation.x*=.89;
      m.root.rotation.y=Math.atan2(p.x-m.p.x,p.z-m.p.z);
    }
    if(mode==="hunt"){
      if(p.distanceTo(b)>1.76)move(real,p.x-b.x,p.z-b.z,dt*3.3,t);
      const shade=real===twins[0]?twins[1]:twins[0];
      const side=b.x<center?1:-1;
      const x=center+side*3.45-shade.p.x,z=-b.z*.64-shade.p.z;
      if(Math.hypot(x,z)>.17)move(shade,x,z,dt*3.75,t);
      if(clock<=0)warn();
    }else if(mode==="wind"&&clock<=0){
      const struck=marks.some((g,i)=>{
        if(!g.visible)return false;
        const x=p.x-center-g.position.x,z=p.z-g.position.z;
        return i<2?Math.hypot(x,z)<=g.scale.x:Math.abs(x)<=g.scale.x/2&&Math.abs(z)<=g.scale.z/2;
      });
      for(const g of marks)g.visible=false;
      mode="rest";clock=1.85;real.exposed=true;real.arm.rotation.x=.53;
      if(struck)hurt(phase===3?34:28);
      if(!active)return;
      hud();
    }else if(mode==="rest"&&clock<=0){
      turn++;choose(turn%2,real.hp);mode="hunt";clock=phase===3?1.8:2.25;hud();
    }
    if($("boss").value!==real.hp)hud();
  }
  function guidePlayer(t){
    const p=hero.p,q=save.salt,i=Paths.count(q.prisms);
    const [m]=nearest(hero,lane);
    let x=m?m.p.x-origin:46,z=m?m.p.z:0;
    if(!m&&i<2){
      [x,z]=prisms[i];
      if(near(x,z)){arrow.visible=false;return;}
    }
    for(let j=0;j<i;j++){
      const edge=12+j*18;
      if(p.x-origin<edge+6&&x>edge+6){
        x=p.x-origin<edge&&Math.abs(p.z-Salinas.bridges[j])>1.2?edge-1:edge+6.55;
        z=Salinas.bridges[j];break;
      }
    }
    arrow.position.set(origin+x,0,z);
    if(p.distanceTo(arrow.position)>3.8){
      arrow.position.sub(p).normalize().multiplyScalar(3).add(p);arrow.position.y=1.26;
    }else arrow.position.y=3.55;
    if(!reduced.matches)arrow.position.y+=.15*Math.sin(t*3);
  }
  function tick(dt,t){
    arrow.visible=!arena&&!flight;
    if(arena)return bossTick(dt,t);
    const p=hero.p;
    if(flight){
      const k=Math.min(1,(flight.time+=dt)/(reduced.matches?.36:1.25));
      lift=k===1?0:Math.sin(k*Math.PI);
      p.set(flight.from+(flight.to-flight.from)*k,reduced.matches?0:lift*2.12,flight.z*(1-k));
      hero.root.rotation.y=Math.sign(flight.to-flight.from)*(Math.PI/2-.55*lift);
      if(k===1){flight=null;target=null;hud();}
      return;
    }
    for(const g of lights)if(!reduced.matches)g.rotation.y=t*1.5;
    for(const m of lane){
      if(m.hp<=0||m.gone)continue;
      m.body.rotation.x*=.87;
      const d=p.distanceTo(m.p);
      m.cd-=dt;
      if(m.wind>0){
        m.wind=Math.max(0,m.wind-dt);
        if(!m.wind){
          m.cd=1.38;
          if(d<2.68)hurt(21);
          if(!active)return;
        }
      }else if(d<2.27&&m.cd<=0)m.wind=1.04;
      else if(d>=2.27&&d<7.3)move(m,p.x-m.p.x,p.z-m.p.z,dt*2.24,t);
      m.zone.visible=m.wind>0;m.arm.rotation.x=-m.wind;
    }
    guidePlayer(t);
  }
  function draw({c,tile,box,disc,shape,upright,jewel}){
    const aqua="#93ecff",ink="#122739",honey="#ffe594";
    if(arena){
      disc(center,0,8,tile,honey,.19);disc(center,0,7.92,"#397d93aa");
      for(const r of [2.5,4.96,5.12,7.76])disc(center,0,r,null,honey,.05);
      for(let i=0;i<16;i++)jewel(center+8*Math.cos(i*Math.PI/8),8*Math.sin(i*Math.PI/8),aqua);
      marks.forEach((g,i)=>{
        if(!g.visible)return;
        const x=g.position.x+center,z=g.position.z,red="#ff492fa8";
        if(i<2)disc(x,z,g.scale.x,red,honey);
        else box(x-g.scale.x/2,z-g.scale.z/2,g.scale.x,g.scale.z,red);
      });
    }else{
      for(const x of landings){
        box(origin+x-6,-5.8,12,11.6,tile);box(origin+x-6,-5.8,12,11.6,"#4691a5a0");
        disc(origin+x,0,4.75,null,honey,.06);disc(origin+x,0,2.18,null,aqua,.095);
        for(let j=-5;j<=5;j++)for(const s of [-1,1]){
          const u=origin+x+j;
          box(u-.44,5.7*s,.88,.12,"#d7ebea");
          if(j%2)jewel(u,s*5.87,aqua);
        }
      }
      prisms.forEach(([x,z],i)=>{
        if(links[i].visible)for(let j=0;j<9;j++)box(origin+x+2+j*.68,z-1.56,.62,3.12,j%2?"#54a0b0":"#75b3bf");
        disc(origin+x,z,1.31,null,honey,.1);jewel(origin+x,z,links[i].visible?honey:aqua);
      });
      if(markers.visible)for(const x of Salinas.pads){
        disc(origin+x,0,1.23,null,honey,.15);
        for(const s of [-1,1])shape(honey,origin+x,0,origin+x+s*.95,-.6,origin+x+s*.47,.5);
      }
      upright(origin+46,0);
      for(const s of [-1,1]){box(s*1.66-.17,-2.77,.34,2.83,honey);shape(aqua,0,-3.78,1.98*s,-2.62,1.54*s,-2.56);}
      c.restore();
    }
    for(const m of targets()){
      if(!m.root.visible)continue;
      const {x,z}=m.p,lit=m.twin&&!m.gone;
      if(m.wind>0)disc(x,z,2.68,"#ff513688",honey);
      disc(x,z,lit?1.55:.75,"#08273b99",lit?honey:ink,lit?.14:.05);
      if(lit)shape(honey,x-.66,z,x+.66,z,x,z+2.18);
      upright(x,z,m.twin?1.43:1);
      shape("#10485b",-.65,0,0,-2.24,.65,0);disc(0,-1.72,.45,ink,aqua);
      box(-.33,-1.72,.66,.1,honey);
      shape(aqua,-.6,-.21,-1.04,-2.81,-.73,-2.57,-.52,-.21);
      for(let j=-1;j<=1;j++)shape(honey,j*.25-.11,-1.95,j*.4,-2.55,j*.25+.11,-1.95);
      if(lit)shape(honey,0,-3.4,.26,-3.04,0,-2.68,-.26,-3.04);
      if(!m.twin){box(-.64,-3,1.28,.17,ink);box(-.59,-2.96,1.18*m.hp/m.life,.1,"#ff855c");}
      c.restore();
    }
  }
  function init(){$("saltTrip").onclick=arrive;}
  return {init,center,targets,valid,action,tick,hud,signal,draw,defeat,leave,
    get active(){return active;},get arena(){return arena;},get flying(){return !!flight;},get lift(){return lift;}};
})();
