// Estrada do Bronze. Três carroças e três atacantes reutilizados entre as ondas.
const Convoy=(()=>{
  "use strict";
  const center=470,wood=0x744333,trim=0xe1a64f,iron=0x242437;
  const stripes=[0xd65238,0x178f87,0x63578e],inks=["#ec7550","#5bebc7","#dfb4ff"];
  const wagons=[],foes=[];
  let road,active=false,done=false,stopped=false,gate=false,wave=0,x=0;
  const valid=(px,pz)=>Math.abs(px-center)<8.65&&Math.abs(pz)<5.75;
  const living=()=>wagons.reduce((n,w)=>n+Number(w.hp>0),0);
  function createCart(id){
    const root=group(center-6,0,(id-1)*3.65);
    // O mesmo lote de instâncias dos atores também desenha as rodas e as barras.
    root.userData.fighter=true;
    shadow(root,3.95,2.99);
    const frame=group(0,0,0,root),wheels=[];
    part(frame,wood,0,.61,0,2.4,.37,1.52);
    for(const side of [-1,1]){
      part(frame,trim,0,.75,side*.77,2.45,.085,.084);
      part(frame,wood,1.51,.47,.42*side,1.37,.12,.11);
      for(const end of [-1,1]){
        part(frame,trim,end*.98,1.06,side*.64,.105,1.25,.105);
        const wheel=group(end*.79,.45,side*.83,root);
        part(wheel,iron,0,0,0,.46,.14,.46,round).rotation.x=Math.PI/2;
        part(wheel,trim,0,0,side*.12,.12,.16,.12,round).rotation.x=Math.PI/2;
        for(let k=0;k<4;k++)part(wheel,wood,0,0,side*.08,.79,.079,.058).rotation.z=k*Math.PI/4;
        assemble(wheel,"axle-"+side);
        wheels.push(wheel);
      }
    }
    for(let j=-3;j<=3;j++){
      const ink=j%2?stripes[id]:0xffe5ba;
      for(const s of [-1,1]){
        part(frame,ink,j*.32,1.65,s*.43,.33,.13,1.08).rotation.x=.53*s;
        part(frame,ink,j*.32,1.27,s*.86,.33,.38,.11);
      }
    }
    part(frame,trim,0,1.93,0,2.43,.079,.091);
    part(frame,inks[id],1.22,1.04,0,.14,.31,.14,gem);
    for(const s of [-1,1])part(frame,wood,s*.51,1,0,.85,.58,1.16);
    assemble(frame,"wagon-"+id);
    const w={root,wheels,hp:5};
    healthMeter(w);
    w.bar.material=resources.material("#70eaa9");
    wagons.push(w);
  }
  function build(){
    if(road)return;
    road=group(center);
    sea(road,0,-.88,104,90);
    paving(road,0,0,18.4,12.46,false,"convoy");
    part(road,0x354558,0,-.84,0,18.4,1.63,12.38);
    for(const s of [-1,1]){
      for(let j=-8;j<=8;j++){
        part(road,wood,j,0,6.13*s,.93,.29,.45);
        if(j%4===0){
          part(road,iron,j,.83,6.23*s,.22,1.98,.2,round);
          part(road,trim,j,1.63,6.23*s,.42,.24,.43,round);
          part(road,fire,j,2.1,6.23*s,.21,.44,.22,gem);
        }
        part(road,trim,j,.019,s*1.82,.59,.031,.068);
      }
      for(const a of [-8.5,8.5]){
        const z=s*6.76;
        part(road,0x33455c,a,.7,z,1.27,3.98,1.27,round);
        for(const h of [0,2.38,2.68])part(road,trim,a,h,z,1.31,.11,1.31,round);
        part(road,0x793442,a,3.58,z,1.37,1.98,1.37,cone);
        part(road,fire,a,4.69,z,.12,.37,.12,gem);
        for(const k of [-1,0,1])part(road,fire,a+k*.61,1.52,z+1.24-.16*Math.abs(k),.14,.84,.08);
      }
      part(road,wood,8.48,2.22,5.83*s,.63,4.56,.65);
      part(road,trim,8.48,4.65,5.83*s,.83,.4,.84);
      part(road,0xa83235,8.48,3.92,4.81*s,.12,1.66,1.28);
      part(road,fire,8.39,3.87,4.81*s,.08,.48,.25,gem);
    }
    part(road,wood,8.46,4.89,0,.68,.18,12.31);
    for(let j=-5;j<=5;j++){
      part(road,trim,8.46,5.01,j,.77,.08,.94);
      if(j%2===0)part(road,fire,8.46,5.19,j,.1,.23,.1,gem);
    }
    assemble(road,"caravan-gate");
    for(let j=0;j<3;j++){
      createCart(j);
      const m=LastArt.model(2,j);
      m.root.userData.fighter=true;
      m.radius=2.25;m.zone.scale.set(2.25,1,2.25);
      foes.push(m);
    }
  }
  function startRoute(){
    if(!SaltKit.town()||save.legacy.seconds<Legacy.interval)return;
    $("season").close();$("atlas").close();
    if(!running)start(false);
    build();resetMotion();angle=0;
    x=-6;wave=0;done=stopped=false;
    gate=Legacy.invasion(save.legacy);
    road.visible=active=true;
    for(const w of wagons){
      w.hp=5;w.root.userData.pooled=true;w.root.position.x=center+x;w.root.visible=true;w.bar.scale.x=1.15;
    }
    for(const m of foes){m.root.userData.pooled=true;defeat(m);}
    for(const m of mobs)m.root.visible=false;
    hero.p.set(center-3,0,0);hero.hp=100;
    $("hud").classList.add("orchard");
    $("group").hidden=$("route").hidden=true;
    $("homeText").textContent="Voltar";$("home").title="Voltar a Vigília";
    ui();signal();say(gate?"Invasão no portão · Três ondas":"Defenda as carroças com a barra verde.");
  }
  function leave(){
    if(!done&&!confirm("Deixar a escolta? A caravana volta à partida. Nenhum prêmio será concedido."))return;
    road.visible=active=false;
    for(const w of wagons){w.root.userData.pooled=false;w.root.visible=false;}
    for(const m of foes){m.root.userData.pooled=false;defeat(m);}
    for(const m of mobs)m.root.visible=m.hp>0;
    $("hud").classList.remove("orchard");$("group").hidden=false;
    $("homeText").textContent="Menu";$("home").title="Menu (Esc)";
    $("use").hidden=true;
    resetMotion();angle=.42;hero.hp=100;hero.p.set(0,0,0);
    ui();say("De volta a Vigília");
  }
  function finish(){
    if(done)return;
    const n=living(),patch=Legacy.escort(save,n);
    if(!patch)return;
    const amount=Legacy.coins(patch.legacy)-Legacy.coins(save.legacy);
    commitProgress(patch,()=>{
      clear();done=true;
      for(const m of foes)defeat(m);
      if(n)hammerNotes();
      ui();signal();say(n?"+"+n+" fragmento"+(n===1?"":"s")+" · +"+amount+" moedas":"A carga se perdeu. Nova escolta em 30 min de jogo.");
    });
  }
  function ambush(){
    stopped=true;wave++;
    for(const m of foes){
      const w=wagons[m.i];
      if(!w.hp)continue;
      m.gone=false;m.root.visible=true;m.wind=0;m.cd=.85+m.i*.54;
      m.root.rotation.y=-Math.PI/2;
      m.p.set(center+8.17,0,w.root.position.z);
      m.hp=m.life=(save.win?116:64)+wave*16;m.bar.scale.x=1.15;
      m.body.rotation.x=0;m.arm.rotation.x=0;
    }
    hud();
    if(wave===3)say("Invasão · Proteja a entrada de Vigília!");
  }
  function defeat(m){
    m.gone=true;m.hp=0;m.zone.visible=m.root.visible=false;
  }
  function tick(dt,t){
    arrow.visible=false;
    for(const w of wagons)w.meter.quaternion.copy(cam.quaternion);
    if(done)return;
    if(!stopped){
      const stop=wave===0?-4:wave===1?1:wave===2&&gate?4:6.6;
      x=Math.min(stop,x+dt*1.7);
      for(const w of wagons){
        w.root.position.x=center+x;
        if(!reduced.matches)for(const wheel of w.wheels)wheel.rotation.z=-x/.46;
      }
      if(x===stop){if(stop===6.6)finish();else ambush();}
      return;
    }
    for(const m of foes){
      if(m.gone)continue;
      const w=wagons[m.i],dx=m.p.x-w.root.position.x;
      m.body.rotation.x*=.83;
      if(dx>1.76)move(m,-1,0,dt*3.8,t);
      else if(m.wind>0){
        m.wind=Math.max(0,m.wind-dt);
        if(!m.wind){
          m.cd=1.8;
          if(hero.p.distanceTo(m.p)<m.radius){
            if(trail.visible)SaltKit.perfect();
            else if(hero.ward<=0)hero.hp-=Math.max(1,13-gear[save.armor||4][2]-Arts.defense(hero));
          }
          if(!m.gone&&--w.hp===0){
            w.root.visible=false;defeat(m);
          }
          w.bar.scale.x=1.15*w.hp/5;
          if(hero.hp<=0||!living()){
            if(hero.hp<=0){
              for(const a of wagons){a.hp=0;a.root.visible=false;}
              hero.hp=1;
            }
            return finish();
          }
          ui();
        }
      }else if((m.cd-=dt)<=0)m.wind=1.25;
      m.zone.visible=!m.gone&&m.wind>0;m.arm.rotation.x=-m.wind*.72;
    }
    const [next]=nearest(hero,foes);
    if(!next){stopped=false;hud();return;}
    arrow.visible=true;arrow.position.copy(next.p);arrow.position.y=3.37;
  }
  function hud(){
    $("chapter").textContent=done?"FIM DA ESCOLTA":wave===3?"INVASÃO":"CARAVANA";
    $("goal").textContent=done?living()+"/3 a salvo":stopped?"Repila a onda "+wave+"/"+(gate?3:2):"Acompanhe a carga";
    $("rune").textContent=done?(living()===3?"Banca liberada":"Retorne à praça"):"Carga · "+wagons.map(w=>w.hp+"/5").join(" · ");
  }
  function signal(){
    $("use").hidden=!done;
    if(done)$("action").textContent="Ver caravana";
  }
  function action(){
    if(done){leave();openAtlas();Seasons.open("escort");}
  }
  function draw({c,box,disc,tile,shape,upright}){
    box(center-9,-6.2,18,12.4,tile);
    for(const s of [-1,1]){
      box(center-9,s*6,18,.16,"#c88c54");
      for(let j=-8;j<=8;j++)box(center+j,s*1.82,.68,.05,"#c9995e");
      box(center+8.2,s*5.2,.58,1,"#e0a058");
    }
    for(const [i,w] of wagons.entries()){
      if(!w.hp)continue;
      upright(w.root.position.x,w.root.position.z);
      for(const s of [-1,1])disc(s*.68,-.36,.41,"#221e27","#d29e5a",.1);
      box(-1.21,-1,2.42,.5,"#904f35");
      for(let j=-3;j<=3;j++)box(j*.37-.18,-1.88,.38,1,j%2?inks[i]:"#ffebc4");
      box(-.79,-2.18,1.59,.14,"#10172d");box(-.78,-2.17,1.56*w.hp/5,.11,"#63f5ad");
      c.restore();
    }
    for(const m of foes){
      if(m.gone)continue;
      if(m.wind>0)disc(m.p.x,m.p.z,m.radius,"#fd572285","#ffaa54");
      upright(m.p.x,m.p.z);
      shape("#632641",-.83,0,0,-2.18,.83,0);
      disc(0,-1.65,.48,"#242638",m.tint,.08);box(-.31,-1.68,.62,.09,m.tint);
      box(-.67,-2.51,1.35,.15,"#10172d");box(-.64,-2.51,1.28*m.hp/m.life,.12,"#ff6c5a");
      c.restore();
    }
  }
  return {center,valid,targets:()=>foes,start:startRoute,action,leave,hud,signal,draw,tick,defeat,
    get active(){return active;},get arena(){return active;}};
})();
