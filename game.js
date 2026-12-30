"use strict";
const prefKey="sinos-abismo.video";
const options={video:"auto",large:false,calm:false,vibration:false,zoom:1,mute:false,autoStrike:false,meter:false};
try {
  const pref=JSON.parse(localStorage.getItem(prefKey));
  if (pref) {
    if (["auto","low","high"].includes(pref.video)) options.video=pref.video;
    if ([.85,1,1.22].includes(pref.zoom)) options.zoom=pref.zoom;
    for (const k of ["large","calm","vibration","mute","autoStrike","meter"]) options[k]=pref[k]===true;
  }
} catch {}
const systemMotion=matchMedia("(prefers-reduced-motion: reduce)");
const reduced={get matches(){return options.calm || systemMotion.matches;}};

const $ = (id) => document.getElementById(id),
  T = THREE,
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 120),
  renderer = startRenderer();
function startRenderer() {
  const canvas=document.createElement("canvas");
  try {
    const attributes={antialias:true,alpha:false};
    const context=canvas.getContext("webgl2",attributes) || canvas.getContext("webgl",attributes);
    if (context && (context.drawArraysInstanced || context.getExtension("ANGLE_instanced_arrays"))) return new T.WebGLRenderer({canvas,context,antialias:true});
  } catch (error) {console.warn("WebGL indisponível",error);}
  const sheet=document.createElement("canvas"), ink=sheet.getContext("2d");
  if (ink) return paintVigil(sheet,ink);
  $("graphicsError").hidden=false;
  $("play").hidden=$("party").hidden=true;
  throw Error("Não foi possível iniciar o desenho do jogo.");
}

// Sem WebGL, projetar o mesmo mundo no plano do chão. A câmera, as áreas
// de dano, o toque, a partida em grupo e o progresso continuam compartilhados.
function paintVigil(canvas,c) {
  let ratio=1,tile,unit,seaPaint;
  const projection=new T.Matrix4(), brass="#edb35c",light="#ffe8a5",foam="#63f6e1",night="#0b1929";
  function box(x,z,w,d,color) {
    c.fillStyle=color;
    c.fillRect(x,z,w,d);
  }
  function finish(color,border,width=.06) {
    if (color) {c.fillStyle=color;c.fill();}
    if (border) {c.strokeStyle=border;c.lineWidth=width;c.stroke();}
  }
  function disc(x,z,r,color,border,width) {
    c.beginPath();c.arc(x,z,r,0,Math.PI*2);
    finish(color,border,width);
  }
  function shape(color,...points) {
    c.beginPath();
    for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.closePath();
    finish(color);
  }
  function glow(x,z,r,color) {
    const halo=c.createRadialGradient(x,z,0,x,z,r);
    halo.addColorStop(0,color);halo.addColorStop(1,color.slice(0,7)+"00");
    box(x-r,z-r,r*2,r*2,halo);
  }
  function upright(x,z,s=1) {
    c.save();
    c.translate(x,z);
    const pos=c.getTransform();
    c.setTransform(unit*s,0,0,unit*s,pos.e,pos.f);
  }
  function jewel(x,z,color) {
    upright(x,z);
    glow(0,0,.77,color+"aa");
    shape(color,0,-.36,.23,0,0,.36,-.23,0);
    shape("#fff6cf",0,-.36,0,.1,-.23,0);
    c.restore();
  }
  function floor(x,w,d,tint) {
    const left=x-w/2,top=-d/2;
    box(left,top,w,d+.33,night);
    box(left,top,w,d,tile);
    box(left,top,w,d,tint);
    for (const edge of [-1,1]) {
      box(left,edge*(d/2-.2)-.15,w,.3,"#56657a");
      box(left,edge*(d/2-.46)-.03,w,.06,brass);
    }
  }
  function road() {
    for (const [x,w,d] of [[-1.5,16,15],[10.5,8,5],[19,9,15],[37.5,16,15],[27.5,6,5]]) {
      if (x>23 && !save.win) continue;
      floor(x,w,d,x>23?"#133f49cc":"#0d1b37bb");
    }
    SinosVigilia.draw2d({box,disc,upright,shape,glow,restore:()=>c.restore(),
      floor:(x,z,w,d,tint)=>{c.save();c.translate(0,z);floor(x,w,d,tint);c.restore();}});
    if(!particles.hideWindows.value) for(let x=-8;x<=21;x+=3.25) {
      if (x>6 && x<15) continue;
      upright(x,-7);
      box(-1.55,-3.6,3.1,3.6,"#2c354c");
      shape("#14364a",-1.82,-3.45,0,-5.05,1.82,-3.45);
      box(-1.7,-3.51,3.4,.08,brass);
      for(const h of [-2.95,-1.5]) for(const col of [-1,0,1]) {
        box(col-.31,h,.62,1,night);
        box(col-.18,h+.09,.36,.68,"#ffbc56");
        box(col-.03,h,.06,.9,night);
        glow(col,h+.46,.88,"#ffba5333");
      }
      c.restore();
    }
    for (let x=2.5;x<(save.win?44:20);x+=2) shape(light,x,0,x-.3,-.22,x-.18,0,x-.3,.22);
    for (const x of torches) for (const z of [-4,4]) {
      disc(x,z,.61,night,brass);
      upright(x,z);
      box(-.35,-1.38,.7,1.35,"#344161");
      box(-.5,-1.48,1,.21,brass);
      glow(0,-1.75,2.5,"#ff753ade");
      shape("#ff9432",-.28,-1.45,-.32,-1.95,0,-2.5,.32,-1.78,.2,-1.45);
      disc(0,-1.72,.21,light);
      c.restore();
    }
    disc(-3,0,1.94,"#19243b",brass,.13);
    disc(-3,0,1.53,"#2b2132",brass);
    upright(-3,0);
    glow(0,-1.7,3.9,"#fba13a88");
    for(const side of [-1,1]) {
      box(side*1.48-.2,-3.85,.4,3.85,"#962a35");
      box(side*1.48-.25,-.42,.5,.44,brass);
      box(side*1.48-.04,-3.65,.08,3.3,brass);
      shape(brass,side*1.48,-4.66,side*1.48-.35,-3.75,side*1.48+.35,-3.75);
    }
    box(-1.91,-3.95,3.82,.45,night);
    box(-1.95,-3.95,3.9,.1,brass);
    box(-.1,-3.65,.2,1,brass);
    disc(0,-.94,.23,brass);
    const metal=c.createLinearGradient(-1,0,1,0);
    for (const [x,k] of [[0,"#79412c"],[.35,"#ffe18b"],[.78,"#b26a2b"],[1,brass]]) metal.addColorStop(x,k);
    disc(0,-2.39,.76,metal);
    shape(metal,-.76,-2.39,.76,-2.39,.82,-1.52,1.1,-1.1,-1.1,-1.1,-.82,-1.52);
    box(-1.08,-1.18,2.16,.11,light);
    box(-.79,-1.87,1.58,.09,"#83502c");
    for(const x of [-.56,0,.56]) shape("#814a2a",x,-2.39,x+.13,-2.2,x,-2.01,x-.13,-2.2);
    c.restore();
    if (smith.visible) {
      upright(smith.position.x,smith.position.z);
      if (bench.visible) {
        box(-1.16,-1.27,2.32,.68,"#693727");
        box(-1.16,-1.33,2.32,.16,brass);
      }
      shape("#c45227",-.46,0,0,-1.82,.46,0);
      disc(0,-1.41,.32,"#fad498","#843825",.13);
      if (cage.visible) {
        for(let x=-1;x<=1;x+=.5) box(x,-2.3,.08,2.4,night);
        for(const h of [-2.3,-.9,0]) box(-1.1,h,2.2,.16,night);
        disc(0,-.75,.22,brass);
      }
      c.restore();
    }
    if(grotto?.visible){
      for(const [x,z,w,d] of Varzea.paths){
        c.save();c.translate(0,z);floor(x,w,d,"#113846aa");c.restore();
      }
      for(const x of [32.5,42.5])for(let i=0;i<5;i++){
        jewel(x,5.6+i*1.65,x<35?foam:brass);
        for(const s of [-1,1])disc(x+s*2.33,8+i*1.25,.31,night,brass);
      }
      disc(37.5,18,3.4,"#13504c55",brass,.08);
      for(const x of [30,45])for(let j=0;j<10;j++)jewel(x,14+j*.9,foam);
    }
    if (gate.visible) jewel(44,0,foam);
  }
  function arena() {
    const x=centerX;
    disc(x,0,8.35,tile,night,.64);
    disc(x,0,8.35,flood.visible?"#096d9cbd":"#0d2947bb","#688493",.36);
    for(const r of [2.8,5.5,7.85]) disc(x,0,r,null,brass);
    for(const g of valves) {
      const v=x+g.position.x;
      disc(v,0,.68,night,foam,.1);
      for(let i=0;i<6;i++) {
        c.save();c.translate(v,0);c.rotate(i*Math.PI/3);
        box(-.07,0,.14,.8,brass);c.restore();
      }
      if (fight.wet) glow(v,0,1.85,"#65fadacc");
    }
    for (const g of columns) if(g.visible) {
      upright(x+g.position.x,g.position.z);
      box(-.48,-1.62,.96,1.62,night);
      box(-.41,-1.45,.63,1.35,"#667795");
      box(-.55,-1.62,1.1,.22,brass);
      disc(0,-1.78,.28,foam);
      c.restore();
    }
    if (altar.visible) jewel(x,0,foam);
    if (warningArea.visible) {
      c.save();c.translate(bossPos.x,bossPos.z);c.rotate(-warningArea.rotation.y);
      c.beginPath();
      if (fight.phase===3) c.rect(-1.2,0,2.4,15.6);
      else {c.arc(0,0,3.5,0,Math.PI);c.closePath();}
      finish("#ff4618a8","#ffb079",.1);
      c.restore();
    }
    if (guardian.root.visible) knight(guardian,"boss");
  }
  function passage() {
    floor(galleryX,20,6,"#0e3246ce");
    disc(galleryX,0,1.45,"#096f6466",foam);
    for(const j of jets) {
      const x=galleryX+j.x;
      box(x-1.3,-2.8,2.6,5.6,j.mode==="Alerta"?"#d34117c9":j.mode==="Jato"?"#31d8ffbb":"#2bdbb433");
      if (j.mode!=="Livre") for(let z=-2.72;z<2.6;z+=.7)
        shape(j.mode==="Alerta"?light:"#c1feff",x-1.3,z,x+1.3,z+.32,x+1.3,z+.56,x-1.3,z+.18);
    }
    jewel(returnPoint.x,0,foam);
    if(relic.visible) jewel(echoPoint.x,0,light);
  }
  function knight(a,who) {
    const {x,z}=a.p,boss=who==="boss",foe=who==="foe",hostile=foe||boss;
    const cape=hostile?"#0f535c":who==="ally"?SinosParty.colors[a.teamSlot]:a.role?Paths.roles[a.role].tint:"#b72f33",trim=hostile?foam:duo.active?SinosParty.colors[a.teamSlot]:brass;
    if(foe && a.wind>0) disc(x,z,Varzea.foes[a.side]?.r??1.65,"#ff422477","#ffa066");
    disc(x,z,boss?1.46:.69,"#06121e99",hostile?null:trim);
    upright(x,z,boss?1.72:foe?.92:1);
    if(who==="hero")SaltKit.draw(c,shape);
    if(duo.active && a.fallen) c.rotate(-1.25);
    shape(cape,0,-1.6,.85,-.05,0,-.19,-.85,-.05);
    for(const side of [-1,1]) box(side*.24-.13,-.6,.26,.59,night);
    disc(0,-.88,.48,"#223755",trim,.08);
    shape(trim,-.24,-1.05,0,-.69,.24,-1.05,0,-.94);
    if(!hostile) shape(cape,-.12,-1.94,.04,-2.44,.41,-2.58,.16,-1.9);
    disc(0,-1.57,.46,night,trim,.08);
    shape("#566a88",-.42,-1.58,-.33,-1.94,0,-2.06,.35,-1.89,.42,-1.58);
    box(-.46,-1.68,.92,.1,trim); box(-.05,-1.68,.1,.5,trim);
    for(const side of [-1,1]) {
      box(.23*side-.09,-1.52,.18,.09,hostile?foam:light);
      if(boss) shape(brass,.36*side,-1.87,.57*side,-2.42,.67*side,-1.74);
    }
    disc(.56,-.69,.38,cape,trim,.085);
    shape(trim,.56,-.9,.71,-.69,.56,-.48,.41,-.69);
    c.translate(-.56,-.68);
    c.rotate(a.wind>0?-.55:a.arm.rotation.y-.29);
    if(!hostile && a.role) {
      const color=Paths.roles[a.role].tint;
      if(a.role===1)shape(color,0,-1.85,.26,-1.22,0,-.83,-.26,-1.22);
      if(a.role===2){c.beginPath();c.arc(-.34,-.6,.72,-1.3,1.3);finish(null,color,.13);}
      if(a.role===3)disc(0,-1.08,.33,null,color,.12);
    }else shape(hostile?foam:who==="hero" && mark.visible?light:"#e3f8ff",-.12,0,-.1,-.84,0,-1.12,.12,-.84,.12,0);
    box(-.26,-.09,.52,.12,brass);
    c.restore();
    if(foe) {
      upright(x,z);
      box(-.62,-2.29,1.24,.15,night);
      box(-.58,-2.25,a.bar.scale.x,.08,"#ff7357");
      c.restore();
    }
  }
  function render() {
    if (!tile) {
      tile=c.createPattern(stoneMap.image,"repeat");
      tile.setTransform(new DOMMatrix().scale(1/64));
    }
    const w=canvas.width,h=canvas.height;
    c.setTransform(1,0,0,1,0,0);
    box(0,0,w,h,seaPaint);
    const m=projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
    unit=h/(cam.top*2);
    c.setTransform(w*m[0]/2,-h*m[1]/2,w*m[8]/2,-h*m[9]/2,w*(1+m[12])/2,h*(1-m[13])/2);
    const offset=reduced.matches?0:Math.sin(last)*.25;
    for(let i=0;i<135;i++) box(viewCenter.x-20+i*7%41+offset,i*17%29-14,1.1,.055,"#51cad522");
    if(region().active)region().draw({c,tile,box,disc,shape,glow,upright,jewel});
    else if(gallery.visible) passage();
    else if(chamber.visible) arena();
    else {
      road();
      for(const a of duo.active?duo.foes:mobs) if(a.hp>0 && a.root.visible) knight(a,"foe");
    }
    if(duo.active) for(const a of duo.allies)if(a.root.visible)knight(a,"ally");
    Chronicle.draw({c,disc,upright,shape,glow,jewel});
    Seasons.draw({disc,jewel});
    Arts.draw(c,disc,upright,shape);
    if(hero.root.visible) knight(hero,"hero");
    if(arrow.visible) {
      upright(arrow.position.x,arrow.position.z);
      c.translate(0,-arrow.position.y*.81);
      shape(light,0,0,-.28,-.36,0,-.24,.28,-.36);
      c.restore();
    }
  }
  return {compat:true,domElement:canvas,capabilities:{getMaxAnisotropy:()=>1},
    info:{render:{calls:0}},render,setPixelRatio(value){ratio=value;},
    setSize(w,h) {
      canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio);
      canvas.style.width=w+"px";canvas.style.height=h+"px";
      seaPaint=c.createLinearGradient(0,0,0,canvas.height);
      seaPaint.addColorStop(0,"#0a1a31");seaPaint.addColorStop(.55,"#0f4759");seaPaint.addColorStop(1,"#08172c");
    }};
}
document.body.prepend(renderer.domElement);
scene.background = new T.Color(0x0c1b32);
scene.fog = new T.Fog(0x192e4c, 44, 66);
scene.add(new T.HemisphereLight(0xafceff, 0x68444f, 1.32));
const sun = new T.DirectionalLight(0xffd599, 2.45);
sun.position.set(7, 9, 4);
const rim = new T.DirectionalLight(0x70cfff, 2.1);
rim.position.set(-6,4,-7);
scene.add(sun,rim);
let seed = 34;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const resources=SinosRender.create(T), sectors=SinosRender.sectors();
const mats = resources.materials,
  cube = resources.geometry("cube",()=>new T.BoxGeometry()),
  round = resources.geometry("round",()=>new T.CylinderGeometry(1, 1, 1, 10)),
  cone = resources.geometry("cone",()=>new T.ConeGeometry(1, 1, 8)),
  gem = resources.geometry("gem",()=>new T.OctahedronGeometry()),
  stone = 0x465675,
  edge = 0x748399,
  gold = 0xe4983a,
  roof = 0x234148,
  dark = 0x1a292d,
  fire = "#ffcf66";
function group(x = 0, y = 0, z = 0, p = scene) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function part(p, c, x, y, z, w, h, d, geo = cube) {
  let m = resources.material(c);
  let o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  p.add(o);
  return o;
}
function pillar(p, x, z, h) {
  part(p, stone, x, h / 2, z, 0.65, h, 0.65);
  for (let y of [0.2, h - 0.18]) part(p, edge, x, y, z, 0.86, 0.36, 0.86);
}
// Os dois mapas são gerados uma vez. O piso repete a pedra em coordenadas
// do mundo. Luz, musgo e oclusão variam pelas cores dos vértices.

let paintSeed = 757;
function grain() {
  paintSeed = (paintSeed * 16807) % 2147483647;
  return paintSeed / 2147483647;
}
function painted(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"),size);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
const stoneMap = resources.texture("stone",()=>painted(512, (ctx,n) => {
  ctx.fillStyle="#444955";
  ctx.fillRect(0,0,n,n);
  for (let row=0;row<12;row++) {
    const y=row*n/12, h=n/12;
    let x=row%2 ? -38 : 0;
    for (let i=0;i<7;i++) {
      const w=i===6 ? n-(row%2 ? 38 : 0)-x : 58+grain()*26;
      const v=Math.floor(145+grain()*48);
      for (const u of [x,x+n]) {
        if (u>=n) continue;
        for (const [inset,fill] of [[0.7,"#616471"],[1.5,"#c4c9cd"],[2.6,"rgb("+v+","+v+","+v+")"]]) {
          ctx.fillStyle=fill;
          ctx.beginPath();
          ctx.roundRect(u+inset,y+inset,w-inset*2,h-inset*2.1,4);
          ctx.fill();
        }
        if (grain()<0.34) {
          ctx.beginPath();
          ctx.moveTo(u+w*0.57,y);
          ctx.lineTo(u+w*0.43,y+h*0.39);
          ctx.lineTo(u+w*0.48,y+h*0.44);
          ctx.lineTo(u+w*0.36,y+h*0.68);
          ctx.strokeStyle="#25273858";
          ctx.stroke();
        }
      }
      x+=w;
    }
  }
  for (let i=0;i<23000;i++) {
    ctx.fillStyle=i%2 ? "#18182320" : "#ffffff22";
    ctx.fillRect(grain()*n,grain()*n,1+grain()*3,1+grain());
  }
}));
stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;
stoneMap.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const softMap=resources.texture("soft",()=>painted(64,ctx=>{
  const g=ctx.createRadialGradient(32,32,0,32,32,32);
  for (const [r,a] of [[0,1],[0.15,0.8],[0.42,0.35],[0.72,0.08],[1,0]])
    g.addColorStop(r,"rgba(255,255,255,"+a+")");
  ctx.fillStyle=g;
  ctx.fillRect(0,0,64,64);
}));
const poolMaterial=new T.MeshBasicMaterial({map:stoneMap,vertexColors:true,fog:false});
const torches=[-8,5,16,23];
const ruins=[30,35,40,45];
const cottages=[-8,-3.8,0.5,5,16,20.3,24.6];
function paving(parent,x,z,w,d,arena=false,orchard=false) {
  const geo=arena ? new T.RingGeometry(0,7.95,64,18) :
    new T.PlaneGeometry(w,d,Math.ceil(w*2.5),Math.ceil(d*2.5));
  geo.rotateX(-Math.PI/2);
  const {position,uv}=geo.attributes, colors=[];
  const color=new T.Color();
  const pool=(dx,dz,r)=>Math.max(0,1-(dx*dx+dz*dz)/(r*r))**3;
  const shadow=(dx,dz,size)=>color.multiplyScalar(1-0.94*pool(dx,dz,size));
  const warm=(f)=>{ color.r+=1.45*f; color.g+=0.39*f; color.b+=0.055*f; };
  for(let i=0;i<position.count;i++) {
    const u=x+position.getX(i), v=z+position.getZ(i);
    uv.setXY(i,u/6,v/6);
    if(typeof orchard==="number"){
      const r=Math.hypot(u-x,v-z);
      color.set([0x85402d,0x716194,0x236a74][orchard]);
      color.multiplyScalar(.85+.23*grain()+.13*Math.sin(2*u+v));
      const light=arena?pool(r-5.85,0,1.85):pool(u-x,0,4.2);
      if(!orchard)warm(.8*light+.25*pool(0,v,4));
      else{
        color.g+=light*(orchard===1?.13:.49);
        color.b+=light*.38;
        color.r+=light*(orchard===1?.45:.02);
      }
    }else if(orchard==="convoy"){
      const edge=Math.abs(v)-6;
      color.set(0x556883).multiplyScalar(.76+.16*grain()+.13*Math.cos(u*1.7+v));
      for(let lamp=-8;lamp<=8;lamp+=4){
        warm(.95*pool(u-lamp,edge,3.84));
        shadow(u-lamp,edge,1.12);
      }
      for(const track of [-3.65,0,3.65])color.multiplyScalar(1-.32*pool(0,Math.abs(v-track)-.83,.36));
      warm(.45*pool(u-8,0,3.7));
    }else if(orchard==="salt"){
      const r=Math.hypot(u,v);
      color.set(arena?0x518799:0x86c5d1);
      if(!arena)uv.setXY(i,(u+v)*.104,(v-u)*.104);
      color.multiplyScalar(.87+.17*grain()+.14*Math.cos(3*v+.6*u));
      color.b+=.25*pool(0,v,4);
      if(arena)warm(.85*pool(r-5,0,1.3));
      else{
        const salt=.76*pool(0,Math.abs(v)-5,1.9)+.4*pool(Math.abs(u-x)-5.6,0,2);
        color.r+=salt;color.g+=salt;color.b+=salt;
        warm(.49*pool((u%18)-10,Math.abs(v)-3,2.4));
      }
    }else if(orchard){
      const r=Math.hypot(u,v);
      color.set(arena?0x855778:0x897272);
      color.multiplyScalar(.75+.15*Math.cos(1.53*u+.53*v)+.17*grain());
      if(arena){
        warm(.75*pool(r-6.8,0,1.48)+.62*pool(u,v,2.9));
        color.g+=.21*pool(r-3,0,.8);
      }else{
        const bank=pool(0,Math.abs(v)-5.65,3.3);
        color.r+=.29*bank;
        color.g+=.07*pool(0,v,4);
        warm(.58*pool(u-12,v,4.8)+.55*pool(u-33.8,v,4.4));
      }
    } else if (arena) {
      const radius=Math.hypot(u,v);
      color.set(0x527584).multiplyScalar(0.6+0.55*pool(u,v,9));
      color.g+=0.13*pool(radius-7,0,2);
      color.b+=0.16*pool(radius-7,0,2);
    } else {
      const marsh=u>=29.5;
      color.set(marsh?0x528078:0x7087a6);
      color.multiplyScalar(0.64+0.27*Math.cos(u*1.3+v*0.7)+grain()*0.15);
      warm(0.8*pool(u+3,v,4.6));
      shadow(u+3,v,2.5);
      for (const a of torches) {
        const b=Math.abs(v)-4;
        warm(pool(u-a,b,4.6));
        shadow(u-a,b,1.2);
        shadow(u-a+0.68,b,1.6);
      }
      for (const a of cottages) {
        warm(0.56*pool(u-a,v+5.6,3.7));
      }
      if (marsh) for (const a of ruins) {
        const l=pool(u-a,v+5.7,4.6);
        color.g+=l*0.85;
        color.b+=l*0.6;
      }
      if (!marsh && v<-5) color.multiplyScalar(Math.max(0.15,1-(Math.abs(v)-5)*0.77));
      if (u>6.4 && u<14.6) color.multiplyScalar(1-0.22*Math.abs(v));
    }
    colors.push(color.r,color.g,color.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geo,poolMaterial);
  mesh.position.set(x,arena?0.001:-0.004,z);
  parent.add(mesh);
}
const seaMaterial=resources.shader("sea",()=>new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  vertexShader:`
    varying vec2 water;
    void main(){
      vec4 world=modelMatrix*vec4(position,1.);
      water=world.xz;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
  fragmentShader:`
    varying vec2 water;
    uniform float time;
    void main(){
      vec2 p=water;
      float swell=sin(p.x*1.9+p.y*2.1+time)+sin(p.y*4.5-time*.76);
      float crest=sin(p.y*13.+p.x*1.4+swell*2.+time*.7);
      float ripples=smoothstep(.82,1.,crest)*smoothstep(.1,1.95,swell);
      vec3 base=mix(vec3(.004,.017,.055),vec3(.01,.115,.154),.43+.20*swell);
      float glint=pow(max(0.,cos(p.x*1.18+.3*swell)),12.);
      glint *= 1.-smoothstep(43.,50.,p.x);
      gl_FragColor=vec4(base+vec3(.13,.46,.61)*ripples*.4+
         vec3(.56,.21,.05)*glint*max(0.,crest)*.38,1.);
      #include <colorspace_fragment>
    }`
}));
function sea(parent,x,y,width,depth) {
  const m=new T.Mesh(new T.PlaneGeometry(width,depth),seaMaterial);
  m.rotation.x=-Math.PI/2;
  m.position.set(x,y,0);
  // Desenhe o mar depois do chão opaco. O teste de profundidade poupa o shader sob as ilhas.
  m.renderOrder=1;
  parent.add(m);
}
const softShadow=new T.MeshBasicMaterial({color:0x030512,map:softMap,transparent:true,
  opacity:0.94,depthWrite:false});
const shadowGeo = new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function shadow(parent,w,d) {
  const o=new T.Mesh(shadowGeo,softShadow);
  o.scale.set(w,1,d);
  o.position.set(-0.13,0.028,0.1);
  parent.add(o);
}
const lights = [];
function glow(x,y,z,size,tint,alpha=0.55,drift=0) {
  lights.push({x,y,z,size,tint,alpha,drift});
}
// Todas as luzes suaves e faíscas compartilham uma única chamada.
function lanterns(){
  const positions=[],colors=[],params=[];
  const landmarkLights=lights.length;
  for(let i=0;i<300;i++) {
    const x=grain()*86-10;
    glow(x,grain()*4.5,grain()*17-8.5,0.045+grain()*0.17,
      x>28?0x65ffda:0xffca66,0.9,1);
  }
  for (const {x,y,z,size,tint,alpha,drift} of lights) {
    positions.push(x,y,z);
    colors.push(...new T.Color(tint).toArray());
    params.push(size,alpha,drift);
  }
  const geo=new T.BufferGeometry();
  for (const [name,data] of [["position",positions],["tint",colors],["spec",params]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  const material=new T.ShaderMaterial({
    uniforms:{time:seaMaterial.uniforms.time,px:{value:1},arena:{value:0},hideWindows:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 spec,tint;
      uniform float time,px,arena,hideWindows;
      varying vec4 light;
      void main() {
        if ((arena>0.5 && position.x<49.) || (arena<0.5 && position.x>=49.) ||
            (hideWindows>0.5 && position.z< -5.55 && position.x<28. && spec.z==0.)) {
          gl_Position=vec4(2.,2.,2.,1.);
          gl_PointSize=1.;
          light=vec4(0.);
          return;
        }
        float t=position.x*8.+position.z+time;
        vec3 offset=vec3(sin(t*.57),sin(t*.9),cos(t*.43))*spec.z*.58;
        vec4 pos=modelViewMatrix*vec4(position+offset,1.);
        pos.z+=spec.z==0. ? 0.42 : 0.;
        gl_Position=projectionMatrix*pos;
        gl_PointSize=max(1.,spec.x*px);
        light=vec4(tint,spec.y*(.83+.17*sin(t*3.))*(1.-spec.z*.5*(1.+cos(t))));
      }`,
    fragmentShader:`
      varying vec4 light;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float v=max(0.,1.-4.*dot(d,d));
        gl_FragColor=vec4(light.rgb,light.a*v*v*v*v);
      }`
  });
  const sparks=new T.Points(geo,material);
  scene.add(sparks);
  material.uniforms.sparks={value:sparks};
  material.uniforms.lamps={value:landmarkLights};
  return material.uniforms;
}
// Une as partes rígidas em coordenadas locais. Modelos repetidos usam a
// mesma geometria, inclusive depois de sair da sala ou reiniciar a partida.
const shells=new Map(), solid=new T.MeshLambertMaterial({vertexColors:true}),
  luminous=new T.MeshBasicMaterial({vertexColors:true});
function assemble(parent,id) {
  for(const mat of [solid,luminous]) {
    const members=parent.children.filter(m=>m.isMesh && !m.material.transparent &&
      !m.material.map && !m.material.vertexColors &&
      (mat===luminous ? m.material.isMeshBasicMaterial : m.material.isMeshLambertMaterial));
    if (!members.length) continue;
    const key=id+mat.id;
    if (!shells.has(key)) {
      const coords=[],normals=[],colors=[],indices=[],v=new T.Vector3(),n=new T.Matrix3();
      for (const mesh of members) {
        mesh.updateMatrix();
        const {position,normal}=mesh.geometry.attributes;
        n.getNormalMatrix(mesh.matrix);
        const start=coords.length/3,idx=mesh.geometry.index;
        for (let i=0;i<position.count;i++) {
          v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix);
          coords.push(v.x,v.y,v.z);
          v.fromBufferAttribute(normal,i).applyNormalMatrix(n);
          normals.push(v.x,v.y,v.z);
          const c=mesh.material.color;
          colors.push(c.r,c.g,c.b);
        }
        for (let i=0;i<(idx?idx.count:position.count);i++)
          indices.push(start+(idx?idx.getX(i):i));
      }
      const geo=new T.BufferGeometry();
      for (const [name,data] of [["position",coords],["normal",normals],["color",colors]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
      geo.setIndex(indices);
      shells.set(key,geo);
    }
    parent.remove(...members);
    parent.add(new T.Mesh(shells.get(key),mat));
  }
}
const world = group();
const shore = group();
sea(shore,14,-0.95,106,72);
for (const [x,w,d] of [[-1.5,16,15],[10.5,8,5],[19,9,15],[37.5,16,15]]) {
  part(world,0x2a3647,x,-0.63,0,w,1.24,d);
  paving(shore,x,0,w,d);
  for(let s of [-1,1]) {
    if(x===-1.5 && s===1) continue; // ligação com a Praça do Bronze
    part(world,dark,x,-0.22,s*d/2,w,0.31,0.16);
    for(let i=0;i<w;i++) {
      part(world,stone,x-w/2+i+0.5,-0.05,s*(d/2-0.17),0.95,0.23,0.36);
    }
  }
}
for (let i = 0; i < 95; i++) {
  let x = rand() * 55 - 20,
    z = rand() * 36 - 18;
  if (z > 6 && z < 16) continue;
  if (x > -10 && x < 48 && Math.abs(z) < 9) continue;
  let h = 2 + rand() * 6;
  part(world, 0x294044, x, h / 2 - 1, z, 1.6, h, 1.6, cone);
  for (let j = 0; j < 3; j++)
    part(
      world,
      0x123d3b,
      x,
      h - 1 + j,
      z,
      1.45 - j * 0.24,
      3.8,
      1.45 - j * 0.24,
      cone,
    );
}
function house(x, z, h) {
  let g = group(x, 0, z, world);
  part(g, stone, 0, h / 2, 0, 3.8, h, 3.4);
  for (let y of [0.4, h - 1, h]) part(g, dark, 0, y, 0, 4, 0.24, 3.6);
  for (let s of [-1, 1]) {
    pillar(g, s * 1.76, 1.58, h + 0.2);
    for (let y = 1.6; y < h - 0.3; y += 2) {
      part(g, dark, s * 0.93, y, 1.72, 0.68, 1.4, 0.1);
      part(g, fire, s * 0.93, y, 1.8, 0.33, 1, 0.06);
      part(g, dark, s * 0.93, y, 1.86, 0.05, 1, 0.04);
    }
    part(g, roof, s * 1.1, h + 1, 0, 0.3, 3.5, 4.1).rotation.z = s * 0.76;
  }
  part(g, dark, 0, h + 2.27, 0, 0.34, 0.3, 4.5);
  part(g, 0x343f42, 0, h + 0.6, 0, 2, 2, 1.7, cone);
  part(g, stone, 1, h + 1.8, -0.6, 0.52, 2, 0.52);
  for(const s of [-1,1]) {
    part(g,0x50392d,s*1.71,h*.5,1.79,.17,h,.12);
    part(g,0x50392d,s*.88,h-.42,1.8,1.84,.15,.12).rotation.z=s*.38;
    for(let y=1;y<h-.2;y+=1.7)part(g,edge,s*1.21,y,1.83,.19,.13,.15);
  }
  for(const y of [.48,h-.24])part(g,0x50392d,0,y,1.81,3.65,.14,.13);
  part(g,edge,0,h+.2,1.79,3.9,.14,.15);
}
for (let x of cottages)
  house(x, -7.6, 3 + rand() * 3);
for (let x of torches)
  for (let z of [-4, 4]) {
    pillar(world, x, z, 2.4);
    part(world, gold, x, 2.5, z, 0.47, 0.25, 0.47, round);
    part(world, fire, x, 3, z, 0.32, 0.75, 0.32, gem);
  }
for (let z of [-2.4, 2.4])
  for (let x = 7; x <= 14; x++) {
    part(world, dark, x, 0.4, z, 1, 0.2, 0.24);
    if (x % 2) pillar(world, x, z, 1);
  }
const bell = group(-3, 0, 0, world);
const halo = new T.RingGeometry(.95,1,48).rotateX(-Math.PI/2);
for (let i=0;i<3;i++) {
  part(bell,i===2 ? dark : stone,0,0.09+i*0.17,0,2-i*.25,.18,2-i*.25,round);
  part(bell,gold,0,0.181+i*0.17,0,1.98-i*.25,1,1.98-i*.25,halo);
}
for (let i=0;i<32;i++) {
  const a=i*Math.PI/16;
  part(bell,i%4?gold:fire,2.26*Math.sin(a),0.014,2.26*Math.cos(a),
    0.054,0.024,i%4?0.12:0.43).rotation.y=a;
}
for(let s of [-1,1]) {
  const x=s*1.46;
  pillar(bell,x,0,4.65);
  for(const y of [0.6,1.05,3.96,4.5]) part(bell,gold,x,y,0,.78,.1,.78);
  part(bell,dark,x,4.94,0,0.6,1.34,0.6,cone);
  part(bell,gold,x,5.4,0,.23,.8,.23,cone);
  part(bell,fire,x,5.85,0,.12,.24,.12,gem);
  glow(x-3,5.85,0,1.7,0xff9b35);
  part(bell,0xa5212b,x,2.75,.39,.57,2.3,.09);
  for(const side of [-1,1])
    part(bell,gold,x+side*.25,2.75,.446,.027,2.3,.03);
  part(bell,gold,x,2.2,.45,.33,.33,.04).rotation.z=Math.PI/4;
  part(bell,fire,x,2.2,.48,.16,.16,.03).rotation.z=Math.PI/4;
  part(bell,gold,x,2.91,.45,.04,1.35,.03);
  part(bell,0x823038,x,1.52,.39,.38,.33,.08,cone).rotation.z=Math.PI;
  for(const z of [-.65,.65]) {
    part(bell,dark,x,.75,z,.36,.56,.36,round);
    part(bell,fire,x,1.1,z,.2,.44,.2,gem);
    glow(x-3,1.18,z,2.35,0xff7628,.75);
  }
}
part(bell,dark,0,4.13,0,3.97,.44,.69);
for(const y of [3.95,4.35]) part(bell,gold,0,y,0,4,.065,.73);
part(bell,gold,0,4.4,0,.63,.63,.44).rotation.z=Math.PI/4;
part(bell,fire,0,4.4,.24,.26,.26,.14).rotation.z=Math.PI/4;
part(bell,gold,0,3.7,0,.18,.51,.18,round);
const bronze = new T.MeshPhongMaterial({color:0xd58737,specular:0xffe2a0,shininess:13});
const profile = [[0,3.58],[.4,3.57],[.55,3.45],[.64,3.23],[.7,2.78],
  [.8,2.44],[.91,2.28],[1.06,2.18],[1.06,2.06],[.95,2.06],[.67,2.49],[0,2.51]];
const casting = new T.Mesh(new T.LatheGeometry(profile.reverse().map(p=>new T.Vector2(...p)),40),bronze);
bell.add(casting);
const lip = new T.TorusGeometry(1,.034,6,36);
for(const [y,r] of [[3.41,.58],[3.24,.65],[2.63,.75],[2.49,.8],[2.18,1.055],[2.07,1.055]])
  part(bell,y===2.49||y===3.24?fire:gold,0,y,0,r,r,r,lip).rotation.x=Math.PI/2;
for(let i=0;i<14;i++) {
  const a=i*Math.PI/7;
  const crest=group(.694*Math.sin(a),2.91,.694*Math.cos(a),bell);
  crest.rotation.y=a;
  part(crest,0x5c321c,0,0,0,.18,.18,.047).rotation.z=.785;
  part(crest,fire,0,0,.03,.1,.1,.035).rotation.z=.785;
}
part(bell,dark,0,1.95,0,.085,.69,.085,round);
part(bell,gold,0,1.73,0,.22,.35,.22,gem);
part(bell,fire,0,.535,0,.94,1,.94,halo);
glow(-3,1.09,0,4.6,0xff912b,.42);
glow(-3,2.1,.95,2.5,0xff912b,.32);
for (let x = 2; x < 20; x += 2)
  for(const s of [-1,1])
    part(world,fire,x,.018,s*.105,.064,.032,.3).rotation.y=s*-.88;
// Passarela de madeira, juncos e ruínas da eclusa
for (let x = 24; x <= 45; x++) {
  if (x < 30) {
    part(world, x % 2 ? 0x694938 : 0x80583c, x, -0.14, 0, 0.96, 0.27, 4.6);
    for (let side of [-1, 1]) {
      part(world, dark, x, 0.42, side * 2.25, 1, 0.12, 0.16);
      if (x % 2 === 0)
        part(world, gold, x, 0.15, side * 2.25, 0.24, 1.32, 0.24);
    }
    continue;
  }
}
for (let x of ruins) {
  pillar(world, x, -5.9, 4);
  part(world, 0x283839, x, 2, -6.5, 4.9, 3.8, 0.65);
  for (let i = 0; i < 6; i++)
    part(world, 0x58685d, x - 2 + i * 0.8, 4, -6.5, 0.48, 0.55, 0.7);
  part(world, "#77efcc", x, 2.9, -5.52, 0.17, 0.65, 0.17, gem);
}
for (let x = 24; x < 44; x += 2)
  part(world, gold, x, 0.01, 0, 0.13, 0.03, 0.36).rotation.y = 0.7;
// Bornes, ferragens e vegetação ficam nas margens da rota.
for(const a of torches) for(const z of [-4,4]){
  glow(a,3,z,4.9,0xff7d25,.58);
  glow(a,3,z,1.6,0xffce61,.95);
  for(const s of [-1,1]) {
    part(world,0xff8c29,a+.15*s,2.92,z,.17,.42,.14,gem).rotation.z=-s*.47;
    part(world,gold,a+.36*s,2.65,z,.07,.55,.09).rotation.z=-s*.28;
  }
  for(const y of [.45,1.99]) part(world,gold,a,y,z,.71,.085,.71);
}
for (const x of cottages) {
  for (const s of [-1,1]) {
    glow(x+s*.93,1.68,-5.58,2.6,0xff8829,.31);
    part(world,stone,x+s*.93,.9,-5.65,.88,.15,.5);
    part(world,dark,x+s*.93,1.82,-5.70,.64,.072,.08);
  }
  part(world,0x442b32,x,.92,-5.8,.85,1.85,.18);
  part(world,gold,x+.27,.87,-5.66,.081,.083,.1);
  for(const y of [.3,1.55]) part(world,dark,x,y,-5.68,.78,.08,.09);
}
for(let i=0;i<98;i++) {
  const x=grain()*52-8.5,z=(i%2?1:-1)*(5.55+grain()*1.68);
  if ((x>6.2&&x<14.8)||(x>23.2&&x<29.8)) continue;
  part(world,dark,x,.04,z,.18+grain()*.32,.09,.19+grain()*.31,round);
  for(let j=-2;j<=2;j++)
    part(world,j%2?0x396776:0x477e67,x+j*.08,.18,z+grain()*.25,.08,.3+grain()*.65,.09,cone).rotation.z=-j*.38;
  if (i%4===0) part(world,"#75ffd3",x,.41,z,.08,.18,.08,gem);
}
for(const x of ruins) glow(x,2.9,-5.4,4,0x13ffce,.72);
for(const x of [-6,2.2,18,21.5,32,39]) {
  const z=x===2.2?-5.4:5.95;
  for(const dx of [0,.84]){
    const k=group(x+dx,0,z+grain()*.35,world);
    k.rotation.y=grain();
    part(k,0x724230,0,.43,0,.45,.86,.45,round);
    for(const y of [.12,.68,.89])part(k,dark,0,y,0,.47,.084,.47,round);
  }
  part(world,fire,x,.99,z,.085,.31,.085,gem);
  glow(x,1.1,z,2.2,0xffac36,.55);
}
for(let x=7;x<=14;x++) for(const s of [-1,1]) {
  part(world,gold,x,.64,2.3*s,1,.068,.12);
  if(x%2) {
    part(world,fire,x,1.13,2.4*s,.12,.28,.12,gem);
    glow(x,1.16,2.4*s,1.8,0xffb155,.42);
  }
}
// Instâncias separadas por trecho da estrada. A cor de cada bloco fica no
// atributo instanceColor, sem outro material nem textura por variação.
SinosVigilia.build({world,shore,group,part,paving,glow,round,cone,gem,cube});
const buildings=[], southBuildings=[], statics=group();
function buildStreet() {
  const lit = new T.MeshLambertMaterial(), flat = new T.MeshBasicMaterial();
  const batches = new Map();
  world.updateMatrixWorld(true);
  world.traverse(mesh=>{
    if (!mesh.isMesh) return;
    const {geometry,material,matrixWorld}=mesh;
    const surface = material.isMeshLambertMaterial ? lit :
      material.isMeshBasicMaterial ? flat : material;
    const x=matrixWorld.elements[12],y=matrixWorld.elements[13],z=matrixWorld.elements[14];
    const facade=z < -5.58 && y>0.72 && x<28 ? "north" :
      z>14.65 && y>.72 && x<7 && x>-9 ? "south" : "";
    const sector = z>7.4 && x<7 && x>-10 ? "mercado:"+Math.floor((z-7.4)/8) :
      Math.floor((x+9.5)/16);
    const key=[geometry.id,surface.id,sector,facade].join(":");
    if (!batches.has(key)) batches.set(key,{geometry,surface,facade,sector,items:[]});
    batches.get(key).items.push(mesh);
  });
  for (const {geometry,surface,facade,sector,items} of batches.values()) {
    const mesh=new T.InstancedMesh(geometry,surface,items.length);
    items.forEach((item,i)=>{
      mesh.setMatrixAt(i,item.matrixWorld);
      if (surface!==item.material) mesh.setColorAt(i,item.material.color);
    });
    mesh.computeBoundingBox();
    if (facade==="north") buildings.push(mesh);
    if (facade==="south") southBuildings.push(mesh);
    statics.add(mesh);
    sectors.add(sector,mesh,items.length>=12&&!renderer.compat?SinosRender.compact(mesh,items):null);
  }
  statics.updateMatrixWorld(true);
  scene.remove(world);
  world.clear();
}
buildStreet();
const clipping=new T.Frustum(), viewProjection=new T.Matrix4(), previousStreet=new T.Matrix4();
function cullStreet(orbit) {
  shore.visible=statics.visible=!fight.active&&!region().active;
  cam.updateMatrixWorld();
  clipping.setFromProjectionMatrix(viewProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(renderer.compat || fight.active || region().active)return;
  if(previousStreet.equals(viewProjection))return;
  previousStreet.copy(viewProjection);
  sectors.cull(clipping);
  // Evita que o casario esconda o herói ao girar para o outro lado da praça.
  particles.hideWindows.value=Number(running && Math.cos(orbit)<-0.3 && hero.p.z<0.5);
  if (particles.hideWindows.value) {
    for(const mesh of buildings) mesh.visible=false;
  }
  if(running && Math.cos(orbit)>.3 && hero.p.z>9.5)
    for(const mesh of southBuildings) mesh.visible=false;
}
// Silhuetas distintas para o Ferrante e os afogados.
const cuirass=new T.CylinderGeometry(.49,.34,.75,8);
const helm=new T.SphereGeometry(1,10,6,0,Math.PI*2,0,Math.PI/2);
const skirt=new T.CylinderGeometry(.32,.46,.36,8);
const shield=new T.CylinderGeometry(1,1,.17,8).rotateX(Math.PI/2);
function actor(enemy = false) {
  const root=group(), body=group(0,0,0,root), legs=[];
  const armor=enemy?0x255467:0x39466a, trim=enemy?0x66968b:0xf2ab46;
  const accent=enemy?"#60ffda":"#ffdb83";
  shadow(root,2.8,1.75);
  for(const s of [-1,1]) {
    const leg=group(s*.18,.53,0,body);
    part(leg,dark,0,-.23,0,.14,.47,.14,round);
    part(leg,armor,0,-.41,.038,.27,.22,.38);
    part(leg,trim,0,-.23,0,.14,.064,.14,round);
    assemble(leg,enemy?"ankle":"boot");
    legs.push(leg);
    part(body,trim,s*.415,1.22,0,.29,.29,.32,helm);
    part(body,armor,s*.434,1.12,0,.26,.2,.29,round);
    part(body,trim,s*.45,1,0,.23,.07,.26,round);
    part(body,dark,s*.49,.88,.11,.17,.29,.18,round);
    part(body,accent,s*.121,1.64,.31,.154,.055,.047).rotation.z=s*.21;
    part(body,trim,s*.248,1.58,.164,.093,.34,.3).rotation.z=-s*.16;
    part(body,trim,s*.166,1.16,.286,.35,.058,.05).rotation.z=s*.58;
  }
  part(body,armor,0,.99,0,1,1,.75,cuirass);
  part(body,armor,0,.616,0,1,1,.8,skirt);
  part(body,trim,0,.75,0,.397,.098,.34,round);
  part(body,accent,0,1.09,.356,.084,.125,.063,gem);
  part(body,0x111928,0,1.59,0,.32,.42,.31,round);
  part(body,armor,0,1.77,0,.345,.28,.34,helm);
  part(body,trim,0,1.765,0,.347,.086,.347,round);
  part(body,trim,0,1.64,.32,.075,.32,.065);
  const arm=group(-.56,.89,.18,body);
  if(!enemy) {
    for(const s of [-1,1]) {
      part(body,0x99182a,s*.19,.88,-.39,.43,1.18,.12).rotation.set(.28,0,s*.17);
      part(body,trim,s*.26,.36,-.54,.39,.06,.14).rotation.z=s*.17;
    }
    part(body,0xeb3428,0,2.065,-.07,.126,.27,.53,gem);
    part(body,0xb21528,0,1.96,-.38,.102,.36,.25,gem).rotation.x=.38;
    part(body,trim,.57,.92,.34,.448,.53,.9,shield);
    part(body,0x782330,.57,.92,.409,.36,.435,.71,shield);
    part(body,trim,.57,.92,.49,.172,.27,.06,gem);
    part(arm,gold,0,0,.21,.56,.1,.115);
    part(arm,0xf3ffff,0,0,.94,.13,.055,1.52,gem);
    part(arm,fire,0,0,.13,.085,.085,.1,gem);
  } else {
    for(const s of [-1,1])
      part(body,trim,s*.25,1.99,0,.103,.57,.15,cone).rotation.z=-s*.57;
    part(arm,trim,0,0,.52,.115,.12,1.12);
    part(arm,accent,0,0,1,.11,.15,.25,gem);
  }
  assemble(body,enemy?"drowned":"ferrante");
  root.userData.fighter=true;
  return {root,body,legs,arm,suit:body.children.find(m=>m.material===solid),p:root.position,hp:60,cd:0};
}
const hero = actor(),
  mobs = [],
  key = "sinos-abismo.cp01",
  fresh = () => ({
    schemaVersion:SinosCampaign.VERSION,
    hunt:Hunt.empty(),
    path:Paths.fresh(),
    salt:Salinas.fresh(),
    finale:Finale.fresh(),
    legacy:Legacy.fresh(),
    caveMask:0,
    kills: 0,
    guardians: 0,
    assists: 0,
    receipts: [],
    pending: null,
    extractedAt: 0,
    fragments: 0,
    memory: false,
    contract: false,
    tempered: false,
    rescued: false,
    rune: "",
    win: false,
    potions: 3,
    fallen: [],
    weapon: 0,
    armor: 0,
    spent: 0,
    duoKills: 0,
  });
let save = fresh(),
  running = false,
  angle = 0.42,
  target = null,
  stick = [0, 0],
  keys = {},
  cool = 0,
  timer = 0,
  hold = false;
const recentCopy=key+".antes-restauracao",olderCopy=key+".anterior",legacyCopy=key+".cp04f-backup";
let lastSaved = null, saveReadError=false, snapshotDue=true;
try {
  const previous = lastSaved = localStorage.getItem(key);
  const data = JSON.parse(previous);
  if (previous!==null) {
    save = SinosCampaign.decode(previous,fresh());
    if (data.schemaVersion===undefined && !localStorage.getItem(legacyCopy))
      localStorage.setItem(legacyCopy,previous);
  }
} catch {saveReadError=true;}
if (save.win) save.rescued = true;
function tryCampaign(raw){
  if(!raw)return null;
  try{return SinosCampaign.decode(raw,fresh());}catch{return null;}
}
// Protege a entrada da sessão e cada substituição manual. O salvamento durante
// o combate continua fazendo uma única escrita com a recompensa e o recibo.
function replaceCampaign(raw,backup){
  if(localStorage.getItem(key)!==lastSaved)throw Error("stale");
  if(raw===lastSaved)return;
  if(backup&&lastSaved!==null){
    if(saveReadError){
      localStorage.setItem(key+".ilegivel",lastSaved);
    }else{
      const previous=localStorage.getItem(recentCopy);
      if(previous!==lastSaved){
        if(tryCampaign(previous))localStorage.setItem(olderCopy,previous);
        localStorage.setItem(recentCopy,lastSaved);
      }
    }
  }
  localStorage.setItem(key,raw);
  lastSaved=raw;
  snapshotDue=false;
}
function writeState(next) {
  if(saveReadError)throw Error("stale");
  replaceCampaign(JSON.stringify(next),snapshotDue);
}
function persist() {
  try {
    writeState(save);
  } catch (error) {
    say(error.message === "stale" ? "Outra aba alterou a partida. Recarregue a página." :
      "Não foi possível salvar neste navegador.");
  }
}
function commitProgress(patch, after) {
  const next = { ...save, ...patch };
  const attempt = () => {
    try {
      writeState(next);
    } catch (error) {
      const stale = error.message === "stale";
      clear();
      $("saveReason").textContent = stale
        ? "Outra aba alterou esta partida. Reabra a gravação para preservar o progresso mais recente."
        : "A operação ainda não foi gravada. Verifique o espaço disponível e tente novamente.";
      $("retryWrite").hidden = stale;
      $("retryWrite").onclick = attempt;
      if (!$("saveIssue").open) $("saveIssue").showModal();
      return;
    }
    $("retryWrite").onclick = null;
    if ($("saveIssue").open) $("saveIssue").close();
    save = next;
    after();
  };
  attempt();
}
$("saveIssue").oncancel = event => event.preventDefault();
$("reloadSave").onclick = () => {
  if (confirm("Descartar a operação não gravada e recarregar a partida?")) location.reload();
};
// CP04A • O nome que a maré levou. Objetos móveis fora dos lotes estáticos.
const cage = group(20, 0, -2.7), smith = group(), tide = group(26.5, 0, 0);
for (const y of [0.1, 2.45]) part(cage, dark, 0, y, 0, 2, 0.16, 2);
for (const s of [-1, 1]) {
  for (let x = -0.9; x < 1; x += 0.45)
    part(cage, gold, x, 1.25, s * 0.9, 0.065, 2.4, 0.065);
  part(cage, dark, s * 0.9, 1.25, 0, 0.08, 2.4, 0.12);
}
const lock = part(scene, fire, 0, 1, 1, 0.2, 0.27, 0.15, gem);
part(smith, 0x913c26, 0, 0.57, 0, 0.43, 1.12, 0.37, round);
part(smith, 0xe6ac78, 0, 1.4, 0, 0.49, 0.5, 0.49);
part(smith, 0x742b1c, 0, 1.69, 0, 0.6, 0.2, 0.59);
part(smith, gold, 0, 0.82, 0.32, 0.58, 0.58, 0.1);
part(smith, gold, 0.55, 1, 0, 0.1, 1, 0.1);
part(smith, stone, 0.55, 1.55, 0, 0.58, 0.28, 0.29);
sea(tide,0,0,6,16);
for (let i = 0; i < 23; i++)
  part(tide, "#82dcc6", (i % 5) - 2, 0.01, i * 0.68 - 7.5, 0.3 + rand(), 0.02, 0.05);
assemble(smith,"smith");
assemble(cage,"bars");
cage.add(lock);
assemble(tide,"foam");
const trail = part(hero.root, "#8fffe3", 0, 0.06, -0.55, 0.42, 0.04, 1.15, gem);
trail.visible = false;
let viewTime = 0, dash = 0, recovery = 0, dx = 0, dz = 0;
let hits = 0, victim = null, runeWait = 0;
function updateStory() {
  cage.visible = !save.rescued;
  if (save.rescued) smith.position.set(1.25, 0, -3);
  else smith.position.set(20, 0.2, -2.7);
  tide.position.y = save.win ? -0.97 : 0.69;
}
function chooseRune(name) {
  save.rune = name;
  hits = 0;
  persist();
  $("forge").close();
  ui();
  say("Runa de " + name + " equipada");
}
$("impact").onclick = () => chooseRune("Impacto");
$("restore").onclick = () => chooseRune("Recuperação");
$("later").onclick = () => $("forge").close();
function shouldVisitSmith() {
  return (save.memory && !save.contract) ||
    (!save.tempered && save.fragments>0 && coins()>=100);
}
function smithPanel() {
  $("engraving").textContent = save.contract ? "Iara pendura o segundo avental. “Eu conheço esse ritmo.”" :
    save.memory ? "“De onde você conhece as batidas do meu pai?”" :
    save.win ? "A placa está vazia. “De quem é o outro avental?”" :
    "“Nilo gravou estas runas. Escolha uma para sua arma.”";
  $("smithWork").hidden = !save.guardians;
  $("resources").textContent = coins()+" moedas · "+save.fragments+(save.fragments===1?" fragmento":" fragmentos")+" · Bronze × "+lootCount();
  $("bladeName").textContent = equipment(3)[0];
  $("upgradeHint").textContent = save.tempered ? "46 ATQ · Marca do martelo gravada. Grau máximo desta etapa." :
    !save.fragments ? "Vença o Guardião e extraia um fragmento no altar central." :
    coins()<100 ? "Faltam "+(100-coins())+" moedas. Outra vitória rende 300." :
    "44 → 46 ATQ · Sucesso garantido (100%). A arma atual continua equipada.";
  $("temper").hidden = save.tempered;
  $("temper").disabled = !canTemper();
  $("contractHint").textContent = save.contract ? "Contrato concluído · 150 moedas recebidas." :
    save.memory ? "Memória I · Devolva a Iara a lembrança de Nilo." :
    "Procure a passagem atrás da âncora caída. Escolha a galeria no altar da Eclusa.";
  $("deliver").hidden = !save.memory || save.contract;
}
function workshop() {
  clear();
  smithPanel();
  $("forge").showModal();
  $("forge").scrollTop=0;
}
function canTemper() {
  return save.guardians>0 && save.fallen.length===5 && !save.tempered &&
    save.fragments>0 && coins()>=100;
}
$("temper").onclick = () => {
  if (!$("forge").open || !canTemper()) return;
  if (!confirm("Reforçar a Lâmina da Eclusa de 44 para 46 ATQ? Custo de 100 moedas e 1 fragmento. Sucesso garantido.")) return;
  commitProgress({tempered:true,spent:save.spent+100,fragments:save.fragments-1},()=>{
    equipVisual();
    smithPanel();
    ui();
    hammerNotes();
  });
};
$("deliver").onclick = () => {
  if (!$("forge").open || !save.memory || save.contract) return;
  commitProgress({contract:true},()=>{
    smithPanel();
    ui();
    hammerNotes();
  });
};
// Um único contexto de áudio sob demanda. As batidas são sintetizadas localmente.
let chime;
function hammerNotes() {
  if (options.mute || !window.AudioContext) return;
  try {
    chime ??= new AudioContext();
    chime.resume().catch(()=>{});
    for (const [delay,volume] of [[0,.065],[.23,.065],[.64,.12]]) {
      const t=chime.currentTime+delay;
      for (const ratio of [1,2.71,4.16]) {
        const tone=chime.createOscillator(), gain=chime.createGain();
        tone.frequency.value=528*ratio;
        gain.gain.setValueAtTime(volume/ratio,t);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.85/ratio);
        tone.connect(gain).connect(chime.destination);
        tone.start(t);
        tone.stop(t+.9);
      }
    }
  } catch { $("listen").textContent="Duas batidas leves, uma forte"; }
}
$("listen").onclick=hammerNotes;
$("continueEcho").onclick=()=>$("echo").close();
function runeHit(m) {
  if (victim !== m) {
    victim = m;
    hits = 0;
  }
  if (!save.rune || ++hits < 3) return;
  hits = 0;
  if (runeWait > 0) return;
  if (save.rune === "Impacto") {
    if (m === guardian || m.widow || m.twin || m.finalBoss) {
      m.hp -= 10;
      runeWait = 6;
      return;
    }
    if (m.hp <= 0) return;
    m.wind = 0;
    m.cd = 1.6;
    say("Impacto · golpe interrompido");
  } else {
    if (hero.hp >= 100) return;
    const gain = Math.min(4, 100 - hero.hp);
    hero.hp += gain;
    say("Recuperação · +" + gain + " PV");
    ui();
  }
  runeWait = 6;
}
function dodge() {
  guide=null;
  if (lockRun()) return requestRaid("dash");
  if(SaltWorld.flying)return;
  if (!running || duo.active || recovery > 0 || viewTime || document.querySelector("dialog[open]")) return;
  const x = stick[0] + Number(!!keys.KeyD) - Number(!!keys.KeyA);
  const z = stick[1] + Number(!!keys.KeyS) - Number(!!keys.KeyW);
  let a = Math.atan2(x, z) + angle;
  if (!x && !z) {
    const [foe, dist] = nearest(hero, region().active?region().targets():mobs);
    a = foe && dist < 4 ? Math.atan2(hero.p.x - foe.p.x, hero.p.z - foe.p.z)
      : hero.root.rotation.y;
  }
  dx = Math.sin(a);
  dz = Math.cos(a);
  target = null;
  dash = 0.22;
  recovery = SaltKit.cooldown()-(save.legacy.talent===2?.4:0);
}
$("dodge").onclick = dodge;
function dashLabel() {
  const label = recovery > 0 ? Math.ceil(recovery) + " s" : "Esquiva";
  if ($("dodgeText").textContent !== label) {
    $("dodge").classList.toggle("wait",recovery>0);
    $("dodgeText").textContent=label;
  }
}
// Ciclo fixo de elementos reutilizados para os acertos da campanha.
const numbersPool=Array.from({length:4},()=>{
  const el=document.createElement("b");
  $("floats").append(el);
  return el;
});
const screenPoint=new T.Vector3();
let nextNumber=0;
function showDamage(m,damage) {
  if(reduced.matches || !Element.prototype.animate) return;
  screenPoint.copy(m.p);
  screenPoint.y+=2.6*m.root.scale.y;
  screenPoint.project(cam);
  const el=numbersPool[nextNumber++%numbersPool.length];
  el.textContent="−"+damage;
  el.style.left=(screenPoint.x+1)*50+"%";
  el.style.top=(1-screenPoint.y)*50+"%";
  for (const a of el.getAnimations()) a.cancel();
  el.animate([
    {transform:"translate(-50%,-10px) scale(.9)",opacity:1},
    {transform:"translate(-50%,-36px)",opacity:1,offset:.6},
    {transform:"translate(-50%,-55px)",opacity:0}
  ],{duration:740,easing:"ease-out"});
}
function healthMeter(m) {
  m.meter=group(0,2.58,0,m.root);
  part(m.meter,"#1c0e14",0,0,0,1.27,.137,.028);
  m.bar=part(m.meter,"#ff7052",0,0,.028,1.15,.075,.023);
}
function warning(m) {
  healthMeter(m);
  m.wind = 0;
  const radius=1.65/m.root.scale.x;
  m.zone=part(m.root,"#ff6e3b",0,.07,0,radius,1,radius,warningRing);
  m.zone.visible = false;
}
const warningRing = new T.RingGeometry(0.92, 1, 32).rotateX(-Math.PI / 2);
updateStory();

function say(t) {
  $("msg").textContent = t;
  timer = 3;
}

const gear = [
  ["Espada de Vigília", "weapon", 20],
  ["Espada do Sino +1", "weapon", 25],
  ["Sabre do Estuário", "weapon", 33],
  ["Lâmina da Eclusa", "weapon", 44],
  ["Gibão de couro", "armor", 0],
  ["Cota de junco", "armor", 3],
  ["Couraça do capitão", "armor", 6],
  ["Peitoral da Âncora", "armor", 8],
  ...Hunt.goods.slice(4).map(([name,,def])=>[name,"armor",def]),
];
function equipment(id) {
  if (id===3 && save.tempered) return ["Lâmina da Eclusa +1","weapon",Math.round(gear[3][2]*1.04)];
  return gear[id];
}
const encounters = [
  [31, -1, "Cão de lodo", 80, 5],
  [34, 2, "Cão de lodo", 90, null],
  [37, -2, "Lanceiro", 120, 2],
  [40, 1, "Lanceiro", 125, null],
  [43, 0, "Capitão da eclusa", 260, 6],
];
const xp = () => SinosCampaign.legacyXP(save);
const level = () => save.legacy.cycles?Math.min(4,campaignProgress().level):SinosCampaign.legacyLevel(save);
const campaignProgress=()=>SinosCampaign.progression(save);
const coins=()=>SinosCampaign.balance(save);
const owned = () => [
  0,
  4,
  ...(save.rescued ? [1] : []),
  ...save.fallen.map((i) => encounters[i][4]).filter((i) => i !== null),
  ...(save.fallen.length === 5 ? [3] : []),
  ...(lootCount() ? [7] : []),
  ...[8,9,10].filter(id=>save.hunt.stock[id-4]),
];
if (save.win && !localStorageSafeWeapon()) save.weapon = 1;
function localStorageSafeWeapon() {
  try {
    return JSON.parse(localStorage.getItem(key))?.weapon !== undefined;
  } catch {
    return false;
  }
}
const plate = part(hero.body, gold, 0, 1, 0.25, 0.55, 0.42, 0.09);
part(hero.body, gold, 0, 1.56, 0.27, 0.05, 0.33, 0.035);
part(hero.body, fire, 0, 1, 0.32, 0.08, 0.14, 0.055, gem);
// Um único rastro acompanha o braço, sem criar objetos a cada golpe.
const arc = new T.Mesh(
  new T.RingGeometry(1.38,1.55,24,1,-.04,1.88).rotateX(-Math.PI/2).rotateY(Math.PI),
  new T.MeshBasicMaterial({ color:0xffdf9b, transparent:true,depthWrite:false,side:T.DoubleSide })
);
hero.root.add(arc);
arc.position.set(-.24,.98,.21);
const blade = hero.arm.children[1];
const heroRing = part(hero.root, "#ffce69", 0,.046,0,.75,1,.75,halo);
heroRing.material = new T.MeshBasicMaterial({ color:0xffce69,transparent:true,opacity:0.75,depthWrite:false });
const steel = blade.material;
const emerald = new T.MeshBasicMaterial({ color: 0x85ffdc });
const violet = new T.MeshBasicMaterial({ color: 0xd6a4ff });
const mark=group(0,0,0,hero.arm);
part(mark,fire,0,.081,.66,.08,.038,.32);
part(mark,fire,0,.084,.84,.26,.039,.095);
assemble(mark,"hammerMark");
mark.visible=false;
const forgedMetal=new T.MeshBasicMaterial({color:0xffeb97});
function equipVisual() {
  // A troca de material da lâmina ou da placa exige reagrupar as instâncias.
  if (groups.length) rebuildCrowd([]);
  mark.visible=!save.path.role && save.tempered && save.weapon===3;
  arc.material.color.set(mark.visible ? 0xffbc36 : 0xffdf9b);
  blade.material = mark.visible ? forgedMetal : [steel, mats[fire], emerald, violet][save.weapon];
  blade.scale.z = 0.98 + save.weapon * 0.18;
  plate.visible = save.armor !== 0;
  plate.material = save.armor === 7 ? violet : [5,10].includes(save.armor) ? emerald : save.armor===8?steel:mats[gold];
}
function saleButton(id){
  const value=Hunt.sale(save.hunt).value;
  $(id).disabled=!value || duo.active;
  $(id).textContent="Vender materiais e duplicatas · "+value+" moedas";
}
function sellLoot(town){
  const {hunt,value}=Hunt.sale(save.hunt);
  if(!value || duo.active || !$(town?"town":"bag").open)return;
  commitProgress({hunt},()=>{
    ui();
    if(town)syncTown();else showGear();
    $(town?"townStatus":"saleNote").textContent="Venda concluída · +"+value+" moedas";
  });
}
$("sellTown").onclick=()=>sellLoot(true);
$("sellBag").onclick=()=>sellLoot(false);
function showGear() {
  Arts.bag();
  $("bagSalt").hidden=!Salinas.access(save)||duo.active;
  const lines=[];
  Hunt.goods.forEach(([name,price,def],i)=>{
    const n=save.hunt.stock[i];
    if(n)lines.push(name+" × "+n+" · "+price+" moedas"+(def?" por cópia extra":" por unidade"));
  });
  $("huntList").textContent=(lines.join("\n")||"Derrote inimigos para obter materiais e armaduras.")+
    "\nA primeira peça de cada armadura fica com você.";
  saleButton("sellBag");
  $("bagAtlas").disabled=duo.active || fight.active;
  $("loot").textContent = lootCount() ?
    "Bronze × "+lootCount()+" · Molde da Eclusa · Fragmentos × "+save.fragments+
    (save.pending?" · 1 em risco":"") : save.fragments?"Fragmentos × "+save.fragments:"";
  $("archive").hidden=!save.guardians;
  $("archive").textContent="Memórias "+Finale.count(save)+"/6 · "+(save.memory?
    (save.contract?"O segundo avental foi entregue a Iara.":"Leve a gravação de Nilo a Iara."):
    "Investigue a galeria no altar da Eclusa.")+" Consulte as pistas no Atlas.";
  const best=save.fallen.length===5 ? 3 : owned().includes(2)?2:null;
  const gain=best===null?0:equipment(best)[2]-equipment(save.weapon)[2];
  $("gearNote").hidden=gain<=0;
  if (gain>0) $("gearNote").textContent="Arma disponível com +"+gain+" ATQ sobre a atual";
  $("power").textContent =
    "Ataque " +
    (equipment(save.weapon)[2]+Arts.extra(hero)+(save.legacy.talent===1?5:0)) +
    " · Defesa " +
    (gear[save.armor || 4][2]+Arts.defense(hero)) +
    " · " +
    coins() +
    " moedas";
  $("items").replaceChildren();
  for (let id of owned().sort((a, b) => a - b)) {
    const [name, slot, value] = equipment(id),
      btn = document.createElement("button");
    btn.disabled = (save[slot] || (slot === "armor" ? 4 : 0)) === id;
    btn.textContent =
      (btn.disabled ? "✓ " : "Equipar · ") +
      name +
      " · " +
      value +
      (slot === "armor" ? " DEF" : " ATQ");
    btn.onclick = () => {
      commitProgress({[slot]:id},()=>{hits=0;equipVisual();showGear();});
    };
    $("items").append(btn);
  }
  $("buy").disabled = coins() < 30;
}
$("buy").onclick = () => {
  if (coins() < 30) return;
  save.spent += 30;
  save.potions++;
  persist();
  ui();
  showGear();
};
$("openBag").onclick = () => {
  clear();
  $("saleNote").textContent="";
  showGear();
  $("bag").showModal();
};
$("close").onclick = () => $("bag").close();
// Um único ator por posição. Ocultar mantém os lotes de instâncias entre baixas.
function registerFoe(m,slot,cleared){
  m.slot=slot;
  m.root.userData.pooled=true;
  m.home=m.p.clone();
  m.life=m.hp;
  m.repeat=cleared;
  mobs.push(m);
  if(cleared){
    m.hp=0;
    m.root.visible=false;
  }
}
let huntCheck=0;
function respawn(dt){
  if((huntCheck-=dt)>0)return;
  huntCheck=1;
  const now=Date.now();
  for(const m of mobs){
    if(m.hp>0 || !m.home || now<save.hunt.until[m.slot] ||
       hero.p.distanceToSquared(m.home)<36 || (m.side!==undefined && hero.p.x<=15))continue;
    m.p.copy(m.home);
    m.hp=m.life;
    m.wind=m.cd=m.arm.rotation.x=m.body.rotation.x=m.root.rotation.y=0;
    m.bar.scale.x=1.15;
    m.bar.position.x=0;
    m.zone.visible=false;
    m.root.visible=true;
  }
}
function defeatFoe(m){
  const {hunt,label}=Hunt.reward(save.hunt,m.slot,m.repeat);
  const patch={hunt};
  let msg=label;
  if(save.legacy.cycles&&m.repeat){
    const gain=SinosCampaign.progression({...save,hunt}).xp-campaignProgress().xp;
    msg=label.replace(/ · \+\d+ XP$/,"")+(gain?" · +"+gain+" XP":"");
  }
  if(!m.repeat){
    if(m.side!==undefined){
      const old=save.caveMask, mask=patch.caveMask=old|(1<<m.side);
      const gain=Varzea.reward(mask)-Varzea.reward(old);
      msg+=(gain?" · +"+gain+" moedas · +"+(Varzea.xp(mask)-Varzea.xp(old))+" XP":" · Falta o outro vigia");
    }else if(m.id!==undefined){
      patch.fallen=[...save.fallen,m.id];
      const item=encounters[m.id][4];
      msg+=" · +60 XP · +40 moedas"+(item===null?"":" · "+gear[item][0])+
        (patch.fallen.length===5?" · Lâmina da Eclusa":"");
    }else{
      patch.kills=save.kills+1;
      msg+=patch.kills===3?" · Ponte livre! Solte Iara.":" · +25 moedas";
    }
  }
  commitProgress(patch,()=>{
    m.repeat=true;
    m.root.visible=false;
    if(m.side!==undefined){
      cavePulse.position.copy(m.p);cavePulse.position.y=.1;pulseTime=.42;
    }
    say(msg);
    ui();
  });
}
function spawnMarsh() {
  encounters.forEach(([x, z, name, hp], id) => {
    const m = actor(true);
    m.id = id;
    m.hp = hp;
    m.p.set(x, 0, z);
    if (id < 2) {
      m.body.scale.set(1.2, 0.52, 1.5);
      part(m.body, 0x233d32, 0, 1.18, 0.45, 0.54, 0.44, 0.6);
      for (let side of [-1, 1])
        part(
          m.body,
          0xe7d3a9,
          side * 0.16,
          0.92,
          0.7,
          0.07,
          0.41,
          0.07,
          cone,
        ).rotation.z = Math.PI;
    } else {
      part(m.arm, gold, 0, 0, 1.15, 0.07, 0.07, 2.6);
      part(m.arm, fire, 0, 0, 2.52, 0.14, 0.16, 0.38, gem);
      if (id === 4) {
        m.root.scale.setScalar(1.48);
        for (let i = -2; i <= 2; i++)
          part(m.body, gold, i * 0.14, 1.96, 0.22, 0.11, 0.45, 0.11, cone);
        part(m.body, 0x8c2321, 0, 1, -0.31, 0.86, 1.55, 0.12);
      }
    }

    if (id<2) assemble(m.body,"hound");
    else assemble(m.arm,"lance");
    if (id===4) assemble(m.body,"captain");
    warning(m);
    registerFoe(m,3+id,save.fallen.includes(id));
  });
}
function ui() {
  const progress=campaignProgress();
  SaltKit.syncLevel(progress.level);
  $("level").textContent = progress.level;
  $("level").parentElement.setAttribute("aria-label","Nível "+progress.level);
  $("hp").style.width = hero.hp + "%";
  $("stats").textContent = hero.hp + " / 100 PV";
  $("coins").textContent = coins().toLocaleString("pt-BR");
  $("heroName").dataset.lv=progress.level;
  $("hud").classList.toggle("critical",hero.hp<=25);
  $("healText").textContent = "Curar " + save.potions;
  $("heal").classList.toggle("wait", !duo.active && save.potions===0);
  $("chapter").textContent = save.win
    ? "VÁRZEA DAS CORRENTES"
    : "A ÚLTIMA BADALADA";
  $("xpFill").style.width=progress.percent+"%";
  $("xp").textContent=progress.needed?progress.earned+" / "+progress.needed+" XP":progress.xp+" XP · Nível máximo";
  $("goal").textContent = save.win
    ? save.fallen.length === 5
      ? save.guardians ? "Guardião vencido · Repetir no sino" : "Entre na arena pelo altar ou sino"
      : "Limpe a Várzea · " + save.fallen.length + "/5"
    : save.kills < 3
      ? "Derrote os afogados · " + save.kills + "/3"
      : !save.rescued ? "Solte Iara junto ao guincho"
      : !save.rune ? "Escolha uma runa com Iara na praça" : "Volte ao sino e toque";
  if (!fight.active && !duo.active && !region().active) roadPrompt();
  $("rune").textContent = save.rune ? "◇ " + save.rune : "";
  if (save.win && !save.rune) $("goal").textContent = "Visite Iara na praça para obter sua runa";
  if (save.guardians && save.rune && !fight.active && !duo.active) {
    $("chapter").textContent="Várzea · Risco 0";
    $("goal").textContent=shouldVisitSmith() ? "Vá à oficina de Iara" :
      !save.memory ? "Investigue a galeria após o Guardião" :
      !save.tempered ? "Vença o Guardião e extraia no altar" : "Várzea concluída · Repetir no sino";
  }
  if(Salinas.access(save)&&!duo.active&&!fight.active&&hero.p.x<6)
    $("goal").textContent=save.salt.wins?Chronicle.nextGoal():"Salinas · Abra a mochila";
  $("bagAtlas").textContent=save.salt.wins?"Atlas · Viagens e memórias":"Atlas e progresso";
  $("voyage").textContent=save.salt.wins?"Abrir Atlas":"Ir ao Pomar";
  $("pending").hidden=true;
  $("bossPanel").hidden = $("boss").hidden = true;
  $("voyage").hidden=!Paths.access(save)||region().active||fight.active||duo.active||hero.p.x>=6||!!save.pending;
  gate.visible = gateReady();
  if(region().active)region().hud();
  else if (fight.state==="gallery" && fight.active) galleryHud();
  else if (fight.active) { fight.signature=null; bossHud(); }
  bench.visible=save.rescued && !duo.active && !fight.active;
  apron.visible=save.contract;
  $("reset").hidden = !(save.kills || save.win || save.duoKills);
}
function start(reset) {
  resetMetrics();
  clear();
  lockSignal=-1;
  lock.scale.setScalar(1);
  if (reset) {
    const next=fresh();
    try{
      replaceCampaign(JSON.stringify(next),true);
      save=next;
    }catch(error){
      openAtlas();
      showRestoreError(error);
      return;
    }
  }
  updateStory();
  dash = recovery = hits = runeWait = viewTime = 0;
  victim = null;
  trail.visible = false;
  dashLabel();
  for (let m of mobs) scene.remove(m.root);
  mobs.length = 0; caveLoaded=false;
  huntCheck=0;
  for (let i = 0; i < 3; i++) {
    let m = actor(true);
    m.p.set(12 + i * 3, 0, i - 1);
    warning(m);
    registerFoe(m,i,!!save.hunt.until[i]);
  }
  hero.hp = 100;
  hero.p.set(0, 0, 0);
  equipVisual();Arts.apply();
  if (save.win) spawnMarsh();
  running = true;
  $("menu").hidden = true;
  $("hud").hidden = false;
  if (save.pending && !duo.active) return resumeAltar();
  ui();
  say(
    (save.win && !save.rune) || shouldVisitSmith() ? "Iara espera por você ao lado do sino" : save.win
      ? save.fallen.length === 5
        ? "Atalho para o Guardião junto ao sino"
        : "Cruze as duas pontes até a Várzea"
      : save.kills === 3
        ? save.rescued ? "Volte à praça" : "Liberte Iara depois da ponte"
        : "Siga as marcas douradas até a ponte",
  );
}
$("play").onclick = () => {if(saveReadError) return openAtlas(); start(false);};
$("reset").onclick = () => {
  if (!saveReadError && confirm("Começar um novo jogo? Uma cópia do progresso atual ficará no Atlas deste navegador.")) start(true);
};
function clear() {
  buffer=0;
  padOwner=swordOwner=guide=null;
  setAttack(false);
  keys = {};
  hold = false;
  target = null;
  stick = [0, 0];
  $("nub").style.transform = "";
}
$("home").onclick = () => {
  if(region().active)return region().leave();
  if (lockRun()) return leaveLock();
  if (duo.active) {
    sendPacket(["quit"]);
    leaveDuo("Você voltou ao modo solo.");
    return;
  }
  clear();
  if (fight.active) {
    if (save.pending) return abandonRun();
    if (!confirm("Abandonar a luta e reiniciar o Guardião?")) return;
    exitChamber("");
  }
  running = false;
  Arts.menu();Arts.reset();Chronicle.menu();
  $("menu").hidden = false;
  $("hud").hidden = true;
  hero.p.set(0, 0, 0);
  angle = 0.42;
};
function heal() {
  if (lockRun()) return requestRaid("potion");
  if (duo.active) {
    duo.heal = true;
    return;
  }
  if (save.potions && hero.hp < 100) {
    if (save.pending) {
      const hp=Math.min(100,hero.hp+(save.legacy.talent===3?65:45));
      return commitProgress({pending:{...save.pending,hp},potions:save.potions-1},()=>{
        hero.hp=hp;
        ui();
      });
    }
    hero.hp = Math.min(100, hero.hp + (save.legacy.talent===3?65:45));
    save.potions--;
    persist();
    ui();
  }
}
function nearWorkshop() {
  const d = hero.p.distanceTo(smith.position);
  return save.rescued && d <= 2.5 && (save.win || !save.rune || d < hero.p.distanceTo(bell.position));
}
function ring() {
  if(region().active)return Chronicle.near()?Chronicle.collect():region().action();
  if (lockRun()) return lockUse();
  if (duo.active) return;
  if (fight.active) return chamberAction();
  const vendor=townVendor();
  if(vendor && !viewTime) return openTown(vendor);
  if (byGate() && !nearWorkshop() && save.rune) {
    clear();
    if(bossWait())return say(bossWait());
    if (confirm("Risco 1 · Enfrentar o Guardião? Extraia 1 fragmento no altar após vencer. Equipe a Lâmina da Eclusa e leve poções.")) enterChamber();
    return;
  }
  if (save.kills !== 3 || viewTime) return;
  if (!save.rescued) {
    if (hero.p.distanceTo(cage.position) > 2.8) return say("Aproxime-se da gaiola");
    save.rescued = true;
    save.weapon = 1;
    equipVisual();
    updateStory();
    persist();
    ui();
    clear();
    say("Iara livre · Espada do Sino +1 · Encontre-me na praça!");
    return;
  }
  if (nearWorkshop()) return workshop();
  if (save.win || !save.rune) return say("Procure Iara perto do sino");
  if (hero.p.distanceTo(bell.position) > 3.4)
    return say("Chegue mais perto do sino");
  clear();
  if (!confirm("A maré vai baixar e o nome de Nilo será apagado da oficina. Você poderá extrair 1 fragmento após o Guardião. Tocar o sino?")) return;
  save.win = true;
  viewTime = reduced.matches ? 0 : 3;
  if (!viewTime) updateStory();
  equipVisual();
  spawnMarsh();
  persist();
  ui();
  say("A maré baixou · +100 moedas · Iara esqueceu o nome de Nilo");
}
$("heal").onclick = heal;
$("use").onclick = ring;
$("rotate").onclick = () => (angle += Math.PI / 2);
onkeydown = (e) => {
  if (!running || e.repeat || viewTime || document.querySelector("dialog[open]:not(#bag)")) return;
  if (e.code==="KeyP" && !$("bag").open) return openPrefs();
  if (duo.active && e.code === "KeyI") return;
  if (e.code === "Space") e.preventDefault();
  if (e.code === "KeyI") {
    if ($("bag").open) $("bag").close();
    else $("openBag").click();
    return;
  }
  if ($("bag").open) return;
  if (e.code==="Space") {
    pressAttack();
    if (options.autoStrike) return;
  }
  keys[e.code] = true;
  if (e.key === "Shift") dodge();
  if (e.code === "KeyE") ring();
  if (e.code === "KeyF") Arts.use();
  if (e.code === "KeyQ") heal();
  if (e.code === "KeyR") $("rotate").click();
  if (e.code === "Escape") $("home").click();
};
onkeyup = (e) => (keys[e.code] = false);
onblur = clear;
let pad=$("pad");
pad.onpointerdown=e=>{
  if (padOwner!==null || e.button!==0) return;
  padOwner=e.pointerId;
  pad.setPointerCapture(padOwner);
  pad.onpointermove(e);
};
pad.onpointermove=e=>{
  if (e.pointerId!==padOwner) return;
  const b=pad.getBoundingClientRect();
  const x=e.clientX-b.left-b.width/2, y=e.clientY-b.top-b.height/2;
  const len=Math.hypot(x,y),limit=b.width/3;
  const scale=len<b.width*.075?0:1/Math.max(len,limit);
  stick=[x*scale,y*scale];
  $("nub").style.transform="translate("+stick[0]*36+"px,"+stick[1]*36+"px)";
};
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if (padOwner!==e.pointerId) return;
  padOwner=null;
  stick=[0,0];
  $("nub").style.transform="";
};
$("strike").onpointerdown=e=>{
  if (swordOwner!==null || e.button!==0) return;
  swordOwner=e.pointerId;
  $("strike").setPointerCapture(swordOwner);
  pressAttack();
  hold=!options.autoStrike;
};
$("strike").onpointerup=$("strike").onpointercancel=$("strike").onlostpointercapture=e=>{
  if (e.pointerId!==swordOwner) return;
  swordOwner=null;
  hold=false;
  if (e.type==="pointercancel") {buffer=0;setAttack(false);}
};
$("strike").onclick=e=>{if (!e.detail && !e.pointerType) pressAttack();};
document.addEventListener("visibilitychange",()=>{if (document.hidden) clear();});
let ray = new T.Raycaster(),
  floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
renderer.domElement.onpointerdown = (e) => {
  if (running && !viewTime && e.button===0) {
    guide=null;
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    target = ray.ray.intersectPlane(floor, new T.Vector3());
  }
};
function valid(x, z, actor) {
  if(region().active)return region().valid(x,z);
  if (fight.active && (fight.state==="gallery" || (lockRun() && actor.zone==="gallery"))) return Math.abs(x-galleryX)<9.35 && Math.abs(z)<2.58;
  if (fight.active) return Math.hypot(x-centerX,z)<7.5 && !pillarAt(x,z);
  if(gateReady() && x>29 && z>5.15) return Varzea.valid(x,z);
  if (!duo.active && actor===hero && SinosVigilia.inside(x,z))
    return SinosVigilia.walkable(x,z) && !torches.some(a=>Math.abs(x-a)<.78&&Math.abs(z-4)<.78);
  return (
    x > -8.5 &&
    x < (save.win ? 45.2 : 22.5) &&
    Math.abs(z) < ((x > 6 && x < 15) || (x > 23 && x < 30) ? 1.75 : 5.2) &&
    Math.hypot(x + 3, z) > 1.95 &&
    (duo.active || (Math.hypot(x - smith.position.x, z - smith.position.z) > (save.rescued ? 0.7 : 1.25))) &&
    (!bench.visible || Math.abs(x-bench.position.x)>1.36 || Math.abs(z-bench.position.z)>.62) &&
    !torches.some(
      (a) => Math.abs(x - a) < 0.78 && Math.abs(Math.abs(z) - 4) < 0.78,
    )
  );
}
function move(a, x, z, step, t) {
  let l = Math.hypot(x, z);
  if (l < 0.08) return;
  let p = a.p,
    dx = (x / l) * step,
    dz = (z / l) * step;
  if (valid(p.x + dx, p.z, a)) p.x += dx;
  if (valid(p.x, p.z + dz, a)) p.z += dz;
  a.root.rotation.y = Math.atan2(x, z);
  a.legs.forEach(
    (o, i) => (o.rotation.x = Math.sin(t * 12 + i * Math.PI) * 0.55),
  );
}
const arrow = group();
part(arrow,fire,0,.07,0,.2,.31,.2,gem);
part(arrow,fire,0,.49,0,.117,.22,.117,cone);
arrow.rotation.z = Math.PI;
function hitSolo(m,factor=1,bonus=0) {
  if(m.gone||m.hp<=0)return false;
  const previous=m.hp,p=hero.p;
  const rear=m===guardian && fight.exposed>0 &&
    (p.x-m.p.x)*Math.sin(m.root.rotation.y)+(p.z-m.p.z)*Math.cos(m.root.rotation.y)<0;
  const attack=equipment(save.weapon)[2]+(level()-1)*2+Arts.extra(hero)+(save.legacy.talent===1?5:0);
  m.hp-=Math.floor(attack*factor*(rear?1.25:1)*((m.widow||m.twin||m.finalBoss)&&m.exposed?1.45:1))+bonus;
  if(factor===1){
    Arts.gain(hero);Arts.shot(m);runeHit(m);
  }
  showDamage(m,previous-m.hp);
  if(m.bar)m.bar.scale.x=1.15*Math.max(0,m.hp)/m.life;
  m.body.rotation.x=-.45;
  if(m.hp<=0&&m!==guardian){
    if(region().active)region().defeat(m);
    else defeatFoe(m);
    return true;
  }
  return false;
}
function tick(dt, t) {
  Seasons.tick(dt);
  SaltKit.tick(dt);
  if(SaltWorld.flying)return SaltWorld.tick(dt,t);
  hero.ward=Math.max(0,hero.ward-dt);
  const targets=region().active?region().targets():fight.active?[guardian]:mobs;
  timer -= dt;
  if (timer < 0 && $("msg").textContent) $("msg").textContent = "";
  let x = stick[0] + +!!keys.KeyD - +!!keys.KeyA,
    z = stick[1] + +!!keys.KeyS - +!!keys.KeyW,
    c = Math.cos(angle),
    s = Math.sin(angle),
    p = hero.p;
  if (x || z) guide=null;
  if (guide) followRoad();
  recovery = Math.max(0, recovery - dt);
  runeWait = Math.max(0, runeWait - dt);
  dashLabel();
  trail.visible = dash > 0;
  if (dash > 0) {
    move(hero, dx, dz, Math.min(dt, dash) * 10, t);
    dash = Math.max(0, dash - dt);
  } else if (x || z) {
    target = null;
    move(hero, x * c + z * s, z * c - x * s, dt * 5, t);
  } else if (target) {
    if (p.distanceTo(target) < 0.12) target = null;
    else if (!(
      attackPressed() &&
      targets.some((m) => !m.gone && m.hp > 0 && m.p.distanceTo(p) < 2.25)
    ))
      move(hero, target.x - p.x, target.z - p.z, dt * 5, t);
  }
  cool -= dt;
  hero.arm.rotation.y = Math.max(0, cool - 0.12) * 5;
  if (!trail.visible && attackPressed() && cool <= 0) {
    buffer=0;
    cool = 0.42;
    const [m,d]=nearest(hero,targets);
    if (m && d<Arts.reach(hero)) {
      hero.root.rotation.y=Math.atan2(m.p.x-p.x,m.p.z-p.z);
      if(hitSolo(m))return;
    }
  }
  if(region().active)return region().tick(dt,t);
  if (fight.active) return chamberTick(dt,t);
  respawn(dt);
  for (let m of mobs) {
    if (m.hp <= 0) continue;
    let dist = m.p.distanceTo(p);
    m.cd -= dt;
    m.body.rotation.x *= 0.91;
    const side=Varzea.foes[m.side];
    if(side){
      if(p.z<5 || dist>7){m.zone.visible=false;m.wind=0;continue;}
      if(!m.wind && dist>side.r-.5)move(m,p.x-m.p.x,p.z-m.p.z,dt*(m.side===2?1.65:2.4),t);
      if(!m.wind&&dist<side.r-.35&&m.cd<=0)m.wind=side.wind;
    } else if (!m.wind && dist < (m.id === undefined ? 6 : 3.7) && dist > 1.15 && p.x > 5)
      move(m, p.x - m.p.x, p.z - m.p.z, dt * (m.id < 2 ? 3 : 1.85), t);
    if (!side && !m.wind && dist < 1.5 && m.cd <= 0) m.wind = 0.72;
    const strike = m.wind > 0 && m.wind <= dt;
    m.wind = Math.max(0, m.wind - dt);
    m.zone.visible = m.wind > 0;
    if (m.wind) m.arm.rotation.x = -2.3;
    if (strike) {
      m.cd = 0.75;
      m.arm.rotation.x = -1;
      if (dist >= (side?.r??1.65)) continue;
      if(trail.visible){SaltKit.perfect();continue;}
      if(hero.ward>0)continue;
      hero.hp -=
        Math.max(1,(side?.damage??(m.id === 4 ? 20 : m.id >= 2 ? 13 : 8)) - gear[save.armor || 4][2]-Arts.defense(hero));

      if (hero.hp <= 0) {
        hero.hp = 100;
        p.set(0, 0, 0);
        target = null;
        say("Você retornou a Vigília. Saque preservado.");
      }
      ui();
    }
    m.arm.rotation.x *= 0.92;
  }
  const dest=roadGoal() || bell.position;
  arrow.visible = save.fallen.length < 5 || !save.rune || (gateReady() && (!save.guardians || shouldVisitSmith()));
  if(caveActive)arrow.visible=false;
  arrow.position.copy(dest);
  arrow.position.y =
    (dest===bell.position ? 5.3 : 3.6) + Math.sin(t * 3) * 0.13;
  if (dest.distanceTo(p) > 5) {
    arrow.position.copy(dest).sub(p).normalize().multiplyScalar(3).add(p);
    arrow.position.y = 1.2 + Math.sin(t * 4) * 0.2;
  }
}
// CP04B • A câmara da âncora fica separada da estrada e da sala P2P.
const centerX = 66, chamber = group(centerX, 0, 0), gate = group(44, 0, 0);
const fight = { active: false }, guardian = actor(true);
const maxLife = 6000, seaGreen = "#65fada";
function beacon(parent, x, z) {
  const g = group(x, 0, z, parent);
  part(g, gold, 0, 0.09, 0, 1, 0.16, 1, round);
  part(g, dark, 0, 0.2, 0, 0.83, 0.12, 0.83, round);
  part(g, seaGreen, 0, 0.92, 0, 0.32, 0.54, 0.32, gem);
  return g;
}
beacon(gate, 0, 0);
const altar = beacon(chamber, 0, 0);
gate.visible = chamber.visible = guardian.root.visible = false;
const circle = new T.CylinderGeometry(1, 1, 1, 64);
part(chamber, 0x254548, 0, -0.53, 0, 8.35, 1, 8.35, circle);
const trimRing = new T.RingGeometry(0.984,1,64).rotateX(-Math.PI / 2);
for (const radius of [2.8, 5.5, 7.85])
  part(chamber, gold, 0, 0.009, 0, radius, 1, radius,
    trimRing);
for (let i = 0; i < 24; i++) {
  const a = i * Math.PI / 12, rim = group(8 * Math.sin(a), 0, 8 * Math.cos(a), chamber);
  rim.rotation.y = a;
  part(rim, stone, 0, 0.17, 0, 2, 0.45, 0.52);
  part(rim, i % 3 ? gold : seaGreen, 0, 0.43, 0, 0.18, 0.06, 0.55);
  for(const block of [...rim.children]) chamber.attach(block);
  chamber.remove(rim);
}
// Correntes de amarração e quebra-mar ao redor da câmara.
sea(chamber,0,-1.4,88,88);
paving(chamber,0,0,16,16,true);
const linkGeo = new T.TorusGeometry(0.34,0.085,5,10);
for (let i=0;i<8;i++) {
  const mooring=group(0,0,0,chamber);
  mooring.rotation.y=(i+0.5)*Math.PI/4;
  pillar(mooring,0,11,1.85);
  glow(centerX+11*Math.sin(mooring.rotation.y),2.45,11*Math.cos(mooring.rotation.y),3.7,0x2ffff7,.66);
  part(mooring,gold,0,1.98,11,0.58,0.18,0.58,round);
  part(mooring,seaGreen,0,2.45,11,0.23,0.64,0.23,gem);
  for (let j=0;j<5;j++) {
    const chain=part(mooring,j%2 ? gold : edge,0,0.2+j*j*0.05,8.36+j*0.57,0.72,1.35,1,linkGeo);
    chain.rotation.set(Math.PI/2-0.12*j,0,0);
    if (j%2) chain.rotateY(Math.PI/2);
  }
  for(const block of [...mooring.children]) chamber.attach(block);
  chamber.remove(mooring);
}
const columns = [[0,-4],[-3.3,2.2],[3.3,2.2]].map(([x,z]) => {
  const g = group(x,0,z,chamber);
  pillar(g,0,0,2);
  shadow(g,2.7,2.5);
  part(g,seaGreen,0,2.04,0,.28,.05,.28,round);
  part(g,gold,0,1.5,0,0.92,0.16,0.92);
  return g;
});
const wheel=new T.TorusGeometry(1,.13,6,14);
const valves = [-6.4,6.4].map(x => {
  const g = group(x,0,0,chamber);
  shadow(g,2.4,2);
  part(g,stone,0,0.48,0,0.33,1,0.33,round);
  part(g,seaGreen,0,1.14,0,0.62,0.62,0.62,wheel);
  for (let i=0;i<3;i++) part(g,gold,0,1.14,0,1.15,0.09,0.1).rotation.z = i*Math.PI/3;
  return g;
});
const flood = part(chamber,0x13787c,0,0.015,0,7.8,0.02,7.8,circle);
flood.material = new T.MeshBasicMaterial({color:0x34ddce,transparent:true,opacity:0.32,depthWrite:false});
guardian.root.scale.setScalar(1.55);
part(guardian.body,0x772f26,0,1,-0.44,1.2,1.65,0.13);
for (let i=-2;i<=2;i++) part(guardian.body,gold,i*0.21,2,0,0.13,0.8-Math.abs(i)*0.15,0.13,cone);
part(guardian.arm,gold,0,0,0.92,0.16,0.17,2);
part(guardian.arm,stone,0,0,1.73,1.28,0.21,0.2);
for (let s of [-1,1]) part(guardian.arm,gold,s*0.61,0,1.62,0.23,0.25,0.61).rotation.y=-s*0.5;
for(const g of columns) assemble(g,"column");
for(const g of valves) assemble(g,"valve");
assemble(altar,"beacon");
assemble(chamber,"floor");
assemble(guardian.arm,"anchor");
// A âncora caída usa a geometria e os materiais já carregados do Guardião.
const fallenAnchor=guardian.arm.clone();
fallenAnchor.position.set(-1.85,.22,-1.18);
fallenAnchor.rotation.set(0,2.02,0);
fallenAnchor.scale.setScalar(1.52);
altar.add(fallenAnchor);
assemble(guardian.body,"crown");
// CP04C · Galeria do Bronze. Reutiliza pedra, água, sombras e emissores da Eclusa.
const galleryX=106, gallery=group(galleryX,0,0);
gallery.visible=false;
sea(gallery,0,-1.35,84,84);
paving(gallery,0,0,20,6);
const masonry=group(0,0,0,gallery);
part(masonry,stone,0,-.69,0,20,1.34,6);
for (const side of [-1,1]) {
  const z=side*3;
  part(masonry,gold,0,.018,z*.92,19.9,.042,.07);
  for(let i=-9;i<=9;i+=2) {
    part(masonry,dark,i,.06,z,1.94,.3,.35);
    part(masonry,edge,i,.22,z,1.86,.08,.31);
    if (Math.abs(i)===3) continue;
    const h=side<0 ? 2.65 : .65;
    pillar(masonry,i,z,h);
    part(masonry,gold,i,h+.05,z,.42,.13,.42,round);
    part(masonry,side<0?seaGreen:fire,i,h+.38,z,.15,.38,.15,gem);
    glow(galleryX+i,h+.42,z,2,side<0?0x35f9cb:0xff892b,.65);
  }
}
for(const x of [-8,0,8]) {
  part(masonry,gold,x,.016,0,1.57,1,1.57,halo);
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    part(masonry,fire,x+1.74*Math.cos(a),.025,1.74*Math.sin(a),.1,.03,.1).rotation.y=.7;
  }
}
for (const x of [-8,8]) {
  part(masonry,dark,x,.2,0,.96,.4,.96,round);
  part(masonry,gold,x,.43,0,.87,.08,.87,round);
  part(masonry,stone,x,.54,0,.73,.18,.73,round);
  part(masonry,x<0?seaGreen:fire,x,.65,0,.63,1,.63,halo);
  glow(galleryX+x,1.48,0,3.5,x<0?0x20ffdf:0xff9621,.56);
}
part(masonry,seaGreen,-8,1.24,0,.34,.54,.34,gem);
const relic=group(8,1.45,0,gallery);
part(relic,fire,0,0,0,.34,.58,.34,gem);
for(const a of [0,Math.PI/2])
  part(relic,gold,0,0,0,.76,.76,.76,lip).rotation.y=a;
assemble(relic,"memory");
const jets=[-3.5,3.5].map(x=>{
  const plume=group(x,.05,0,gallery), stripes=group(x,.04,0,gallery);
  const band=part(gallery,"#207f90",x,.013,0,2.6,.018,5.55);
  band.material=new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false});
  for (const side of [-1,1]) {
    part(masonry,gold,x+1.3*side,.025,0,.062,.05,5.63);
    for(let i=-4;i<=4;i++){
      part(masonry,dark,x+.68*side,.023,i*.59,.25,.035,.25,round);
      part(plume, i%2 ? "#a4f8ff" : "#41bacd",.68*side,.69,i*.59,
        .18,1.6+grain()*.55,.21,cone);
      part(plume,"#bffcff",.68*side,1.34+grain()*.64,i*.59,.085,.16,.085,gem);
      part(stripes,"#ffdc8d",.57*side,.02,i*.59,.91,.024,.105).rotation.y=.44*side;
    }
  }
  assemble(plume,"waterJet");
  assemble(stripes,"jetHatch");
  return {x,band,plume,stripes,hit:false,mode:""};
});
assemble(masonry,"galleryWall");

// A oficina nasce na praça após o resgate. O segundo avental volta com o contrato.
const bench=group(1.25,0,-4.28);
part(bench,0x64372a,0,.52,0,2,.82,.68);
part(bench,gold,0,.98,0,2.15,.09,.76);
part(bench,dark,-.38,1.16,0,.52,.26,.44);
part(bench,edge,-.38,1.36,0,.91,.17,.5);
part(bench,fire,.6,1.15,0,.16,.27,.14,gem);
part(bench,dark,0,2,0,2,.12,.12);
for (const s of [-1,1]) part(bench,dark,s*.91,1.47,0,.1,1.17,.1);
assemble(bench,"anvil");
const apron=group(.52,1.65,.15,bench);
part(apron,0xb34528,0,0,0,.54,.75,.08);
part(apron,gold,0,-.26,.05,.48,.06,.04);
assemble(apron,"apron");

const particles=lanterns();
const warningArea = group();
const fan = part(warningArea,"#ff7d45",0,0.09,0,3.5,1,3.5,
  new T.CircleGeometry(1,36,0,Math.PI).rotateX(-Math.PI/2).rotateY(Math.PI));
const strip = part(warningArea,"#ff7d45",0,0.09,7.8,2.4,0.05,15.6);
fan.material = strip.material = new T.MeshBasicMaterial({color:0xff582b,transparent:true,opacity:0.58,depthWrite:false});
warningArea.visible = false;
const bossPos = guardian.p;
function pillarAt(x,z) {
  return columns.find(g => g.visible && Math.hypot(x-centerX-g.position.x,z-g.position.z)<0.92);
}
function gateReady() {
  return save.win && save.fallen.length===5 && !duo.active && !fight.active && !region().active;
}
function bossWait(){
  const seconds=Math.ceil((save.hunt.until[11]-Date.now())/1000);
  return seconds>0?"Guardião em "+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):"";
}
function byGate() {
  return gateReady() && (hero.p.distanceTo(gate.position)<3 || hero.p.distanceTo(bell.position)<3.5);
}
function resetMotion() {
  Arts.reset();
  clear();
  dash = recovery = runeWait = hits = cool = 0;
  victim = null;
  trail.visible = arrow.visible = false;
}
function enterChamber() {
  resetMotion();
  Object.assign(fight,{active:true,phase:1,state:"hunt",time:1.5,revive:true,
    shield:0,wet:false,rise:25,pulse:0,turn:0,exposed:0});
  for (const g of columns) g.visible=true;
  altar.visible = gate.visible = flood.visible = false;
  chamber.visible = guardian.root.visible = true;
  $("hud").classList.add("inArena");
  guardian.hp = maxLife;
  guardian.root.rotation.y = 0;
  bossPos.set(centerX,0,-1.5);
  mobs.push(guardian);
  hero.p.set(centerX,0,5.5);
  angle=0;
  $("group").hidden = true;
  ui();
  say("Saia do arco vermelho ou esquive no momento do golpe");
}
function exitChamber(message) {
  fight.active = false;
  gallery.visible=false;
  $("gallerySignal").hidden=true;
  $("hud").classList.remove("inGallery");
  $("hud").classList.remove("inArena");
  chamber.visible = guardian.root.visible = warningArea.visible = false;
  mobs.splice(mobs.indexOf(guardian),1);
  resetMotion();
  hero.p.set(0,0,0);
  hero.hp=100;
  $("group").hidden=false;
  ui();
  say(message);
}
function setBossState(state,seconds) {
  fight.state=state;
  fight.time=seconds;
  warningArea.visible=state==="wind";
  guardian.arm.rotation.x=state==="wind" ? -0.82 : 0;
}
// O número da vitória identifica o único fragmento ainda não resolvido.
function defeatGuardian() {
  if (fight.state==="won" || fight.state==="saving") return;
  setBossState("saving",0);
  const id=lootCount()+1;
  const {hunt,label}=Hunt.reward(save.hunt,11,false);
  commitProgress({hunt,guardians:save.guardians+1,pending:{id,hp:hero.hp,revive:fight.revive}},()=>{
    atAltar(false);
    say(label+" · +300 moedas e bronze. Vá ao altar.");
  });
}
function atAltar(reposition) {
  resetMotion();
  setBossState("won",0);
  guardian.hp=0;
  chamber.visible=altar.visible=true;
  gallery.visible=guardian.root.visible=flood.visible=false;
  $("hud").classList.remove("inGallery");
  $("gallerySignal").hidden=true;
  if (reposition) {
    hero.p.set(centerX,0,1.6);
    angle=0;
  }
  ui();
}
function resumeAltar() {
  enterChamber();
  hero.hp=save.pending.hp;
  fight.revive=save.pending.revive;
  atAltar(true);
  say("O fragmento ainda está em risco. Escolha seu destino.");
  openAltar();
}
function openAltar() {
  if (!save.pending || fight.state!=="won" || $("altarMenu").open) return;
  clear();
  $("secured").textContent="Salvos · 300 moedas, 1 bronze e Peitoral da Âncora. "+
    (save.memory?"Memória de Nilo preservada.":"");
  $("explore").hidden=save.memory || !!save.pending.helper;
  $("extract").textContent=save.pending.helper?"Extrair 1 fragmento e voltar à praça":"Extrair 1 fragmento e voltar à oficina";
  $("clue").textContent=save.pending.helper?"Saque de visitante. Complete a Várzea para recuperar a memória.":save.contract ? "Memória entregue a Iara. Contrato concluído." :
    save.memory ? "Leve a memória de Nilo para a oficina de Iara." :
    "Atravesse dois jatos e recupere a voz de Nilo. Cada onda tira 20 PV. "+
    "Você tem "+hero.hp+" PV · "+(fight.revive?"1 reanimação":"Sem reanimação");
  $("altarMenu").showModal();
  $("altarMenu").scrollTop=0;
}
$("stay").onclick=()=>$("altarMenu").close();
$("extract").onclick=()=>{
  if (lockRun()) {
    if ($("altarMenu").open) { $("altarMenu").close();requestRaid("extract"); }
    return;
  }
  if (!$("altarMenu").open || fight.state!=="won" || !save.pending ||
      save.pending.id!==lootCount() || save.pending.id<=save.extractedAt) return;
  commitProgress({pending:null,extractedAt:save.pending.id,fragments:save.fragments+1},()=>{
    $("altarMenu").close();
    exitChamber("Extração concluída · +1 fragmento");
    if (!save.guardians) return;
    hero.p.set(0,0,-2.15);
    workshop();
  });
};
function abandonRun() {
  if (!save.pending || !confirm("Abandonar a saída? Você perderá 1 fragmento. O saque salvo e as memórias ficam com você.")) return;
  commitProgress({pending:null},()=>exitChamber("Retorno a Vigília · Fragmento perdido. Saque preservado."));
}
$("explore").onclick=()=>{
  if (lockRun()) {
    if ($("altarMenu").open) { $("altarMenu").close();requestRaid("enter"); }
    return;
  }
  if (save.pending?.helper) return;
  if (!$("altarMenu").open || !save.pending || save.memory || fight.state!=="won") return;
  $("altarMenu").close();
  resetMotion();
  angle=0;
  fight.state="gallery";
  fight.clock=0;
  fight.shield=0;
  for(const jet of jets) {
    jet.hit=false;
    jet.mode="";
  }
  chamber.visible=false;
  gallery.visible=relic.visible=true;
  $("hud").classList.add("inGallery");
  $("gallerySignal").hidden=false;
  hero.p.set(galleryX-7,0,0);
  ui();
  say("Atravesse quando o piso estiver livre. Espere no círculo central.");
  galleryTick(0,0);
};
function galleryAction() {
  if (hero.p.distanceTo(echoPoint)<2.1 && !save.memory) {
    clear();
    commitProgress({memory:true},()=>{
      relic.visible=false;
      ui();
      $("echo").showModal();
      $("echo").scrollTop=0;
    });
  } else if (hero.p.distanceTo(returnPoint)<2.1) {
    atAltar(true);
    openAltar();
  }
}
function passageHit() {
  const hp=hero.hp-20;
  if (hp<=0 && !fight.revive) {
    commitProgress({pending:null},()=>exitChamber("A maré levou o fragmento. Saque e memórias preservados."));
    return;
  }
  const status={...save.pending,hp:hp>0?hp:50,revive:hp>0 && fight.revive};
  commitProgress({pending:status},()=>{
    hero.hp=status.hp;
    fight.revive=status.revive;
    if (hp<=0) {
      fight.shield=2;
      say("Último fôlego · 50 PV · 2 s de proteção");
    } else say("Jato de água · −20 PV");
    ui();
  });
}
const echoPoint=new T.Vector3(galleryX+8,0,0);
const returnPoint=new T.Vector3(galleryX-8,0,0);
function galleryHud() {
  $("chapter").textContent="Galeria do Bronze";
  $("goal").textContent=save.memory ? "Volte ao cristal verde" : "Recupere a voz de Nilo";
  $("pending").textContent="1 fragmento em risco · "+(fight.revive?"1 reanimação":"Sem reanimação");
  $("pending").hidden=false;
  galleryPrompt();
}
function galleryPrompt() {
  const returning=hero.p.distanceTo(returnPoint)<2.1;
  const collecting=!save.memory && hero.p.distanceTo(echoPoint)<2.1;
  const hidden=!(returning || collecting);
  if ($("use").hidden!==hidden) $("use").hidden=hidden;
  const label=returning?"Voltar ao altar":"Recolher memória";
  if ($("action").textContent!==label) $("action").textContent=label;
}
function galleryTick(dt,t) {
  fight.clock+=dt;
  fight.shield=Math.max(0,fight.shield-dt);
  galleryPrompt();
  const destination=save.memory?returnPoint:echoPoint;
  arrow.visible=true;
  arrow.position.copy(destination).sub(hero.p).clampLength(0,3.5).add(hero.p);
  arrow.position.y=hero.p.distanceTo(destination)<3.6 ? 3 : 1.15;
  if (!reduced.matches) {
    relic.rotation.y=t*1.45;
    relic.position.y=1.54+.12*Math.sin(2*t);
  }
  animateJets(fight.clock,t);
}
function jetMode(phase) {
  return phase<1 ? "Alerta" : phase<2.85 ? "Jato" : "Livre";
}
function animateJets(clock,t) {
  for(const [i,jet] of jets.entries()) {
    // Seis segundos por ciclo. Aviso de 1 s e uma única batida por onda.
    const mode=jetMode((clock+3*i)%6);
    if (mode!==jet.mode) {
      jet.mode=mode;
      jet.hit=false;
      jet.stripes.visible=mode==="Alerta";
      jet.plume.visible=mode==="Jato";
      jet.band.material.color.set(mode==="Jato"?0x27ebff:mode==="Alerta"?0xff5d1a:0x27cdb2);
      jet.band.material.opacity=mode==="Livre"?.16:.56;
      const indicator=$("jet"+i);
      indicator.textContent=(i===0?"I · ":"II · ")+mode;
      indicator.className=mode==="Alerta"?"alert":mode==="Jato"?"spray":"";
    }
    if (jet.plume.visible) {
      jet.plume.scale.y=reduced.matches ? 1 : .87+.14*Math.sin(16*t);
      if (!lockRun() && !jet.hit && Math.abs(hero.p.x-galleryX-jet.x)<=1.3) {
        jet.hit=true;
        if (fight.shield<=0) passageHit();
      }
    }
  }
}

function hurtHero(damage) {
  if(damage!==5 && trail.visible){SaltKit.perfect();return;}
  if(fight.shield>0 || hero.ward>0)return;
  hero.hp -= damage===5 ? damage : damage-gear[save.armor||4][2]-Arts.defense(hero);
  if (hero.hp<=0) {
    if (!fight.revive) return exitChamber("A eclusa se fechou. Tente novamente junto ao sino.");
    fight.revive=false;
    fight.shield=2;
    hero.hp=50;
    say("Último fôlego · 50 PV · proteção por 2 s");
  }
  ui();
}
function closeValve(a=hero) {
  return fight.wet && valves.find(g=>Math.hypot(a.p.x-centerX-g.position.x,a.p.z)<1.9);
}
function chamberAction() {
  if (fight.state==="gallery") return galleryAction();
  if (fight.state==="won") {
    if (hero.p.distanceTo(chamber.position)<2.4) openAltar();
    else say("Aproxime-se do altar central");
  } else if (closeValve() && !fight.turn) {
    clear();
    fight.turn=0.6;
  }
}
function bossHud() {
  const won=fight.state==="won";
  const signature=[fight.phase,won,!!fight.turn,fight.wet,fight.exposed>0,Math.ceil(fight.rise),!!closeValve(),guardian.hp].join("|");
  if (fight.signature===signature) return;
  fight.signature=signature;
  $("chapter").textContent=won ? "ECLUSA LIBERTA" :
    ["","I · A ÂNCORA","II · A MARÉ","III · INVESTIDA"][fight.phase];
  $("pending").hidden=!won;
  if (won) $("pending").textContent="1 fragmento em risco";
  $("goal").textContent=won ? "Escolha seu destino no altar central" :
    fight.turn ? "Girando válvula…" : fight.wet ? "Gire uma válvula lateral" :
    fight.exposed>0 ? "Costas expostas · +25%" :
    fight.phase===2 ? "Maré em "+Math.ceil(fight.rise)+" s" :
    fight.phase===3 ? "Atraia a carga até um pilar" : "Evite a varredura";
  $("bossPanel").hidden=$("boss").hidden=won;
  $("bossLife").textContent=(won?0:Math.max(1,Math.floor(guardian.hp*100/(lockRun()?raidLife:maxLife))))+"%";
  $("boss").value=Math.max(0,guardian.hp);
  $("use").hidden=!(won || closeValve());
  $("action").textContent=won ? "Altar · 1 fragmento" : "Girar válvula";
}
function chamberTick(dt,t) {
  const team=lockRun();
  const f=fight, p=team?raidTarget().p:hero.p, b=bossPos;
  if (f.state==="gallery") return galleryTick(dt,t);
  if (guardian.hp<=0) {
    defeatGuardian();
    arrow.visible=true;
    arrow.position.set(centerX,2.1+0.2*Math.sin(t*4),0);
    return;
  }
  f.shield=Math.max(0,f.shield-dt);
  f.exposed=Math.max(0,f.exposed-dt);
  const hpRatio=guardian.hp/(team?raidLife:maxLife);
  const phase=hpRatio<=.30 ? 3 : hpRatio<=.65 ? 2 : 1;
  if (phase!==f.phase) {
    f.phase=phase;
    f.wet=flood.visible=false;
    f.turn=f.exposed=0;
    if (team) for (const a of duo.players) a.turn=0;
    setBossState("hunt",1.2);
    say(phase===2 ? "A maré sobe a cada 25 s" : "Proteja-se atrás dos pilares");
  }
  if (phase===2) {
    if (!f.wet && (f.rise-=dt)<=0) {
      f.wet=flood.visible=true;
      f.pulse=2;
    }
    if (team) raidValve(dt);
    if (f.turn && !closeValve()) f.turn=0;
    if (f.turn && (f.turn-=dt)<=0) {
      f.wet=flood.visible=false;
      f.turn=0;
      f.rise=25;
      f.exposed=5;
      setBossState("rest",5);
    }
    if (f.wet && (f.pulse-=dt)<=0) {
      f.pulse=2;
      if (team) for (const a of duo.players) lockDamage(a,5);
      else hurtHero(5);
      if (!f.active) return;
    }
  }
  if (!team) bossHud();
  guardian.body.rotation.x*=0.85;
  f.time-=dt;
  const dist=p.distanceTo(b);
  if (f.state==="rest") {
    guardian.arm.rotation.x=Math.max(0,guardian.arm.rotation.x-dt*4);
    if (f.time<=0) setBossState("hunt",0.35);
    return;
  }
  if (f.state==="hunt") {
    const a=Math.atan2(p.x-b.x,p.z-b.z);
    guardian.root.rotation.y=a;
    if (f.time<=0 && (phase===3 || dist<=2.85)) {
      f.x=Math.sin(a);
      f.z=Math.cos(a);
      f.hit=false;
      if (team) for(const runner of duo.players) runner.struck=false;
      warningArea.position.copy(b);
      warningArea.rotation.y=a;
      strip.visible=phase===3;
      fan.visible=!strip.visible;
      setBossState("wind",phase===3 ? 1 : 1.2);
    } else if (dist>1.65 && phase!==3) {
      // Contornar as colunas quando a linha direta estiver fechada.
      for (const offset of [0,0.85,-0.85,1.65,-1.65]) {
        const x=b.x+Math.sin(a+offset)*dt*2.4, z=b.z+Math.cos(a+offset)*dt*2.4;
        if (!pillarAt(x,z)) { b.set(x,0,z); break; }
      }
    }
    return;
  }
  if (f.state==="wind") {
    fan.material.opacity=reduced.matches?.58:.43+.18*Math.cos(f.time*10);
    if (f.time>0) return;
    if (phase===3) setBossState("charge",2);
    else {
      setBossState("rest",2);
      guardian.arm.rotation.x=1.2;
      if (team) {
        for (const a of duo.players)
          if (a.p.distanceTo(b)<=3.5 && (a.p.x-b.x)*f.x+(a.p.z-b.z)*f.z>=0) lockDamage(a,22);
      } else if (dist<=3.5 && (p.x-b.x)*f.x+(p.z-b.z)*f.z>=0) hurtHero(22);
      return;
    }
  }
  if (f.state==="charge") {
    const x=b.x+f.x*dt*11,z=b.z+f.z*dt*11;
    const obstacle=pillarAt(x,z);
    if (obstacle || Math.hypot(x-centerX,z)>7.4 || f.time<=0) {
      if (obstacle) obstacle.visible=false;
      setBossState("rest",obstacle ? 3 : 1.5);
      return;
    }
    b.set(x,0,z);
    if (team) {
      for (const a of duo.players) if (!a.struck && b.distanceTo(a.p)<1.2) {
        a.struck=true;
        lockDamage(a,28);
      }
    } else if (!f.hit && b.distanceTo(p)<1.2) {
      f.hit=true;
      hurtHero(28);
    }
  }
}

// Instâncias para as partes rígidas dos personagens. A pose, a vida e as
// colisões continuam nos objetos de cada ator. Os lotes vivem só nesta cena.
const crowd=new T.Group(), crowdSphere=new T.Sphere(new T.Vector3(),4.5);
scene.add(crowd);
let cast=[], groups=[];
function rebuildCrowd(roots) {
  for(const item of cast) for(const [mesh] of item.parts) mesh.layers.enable(0);
  for(const batch of groups) batch.dispose();
  crowd.clear();
  groups=[];
  const byPart=new Map();
  cast=roots.map(root=>({root,parts:[]}));
  if (roots.length<3) return;
  for (const item of cast) item.root.traverse(mesh=>{
    if (!mesh.isMesh || (mesh.material.transparent && mesh.material!==softShadow)) return;
    const name=mesh.geometry.id+"/"+mesh.material.id;
    if (!byPart.has(name)) byPart.set(name,[]);
    byPart.get(name).push({mesh,item});
  });
  for (const items of byPart.values()) {
    if (items.length<2) continue;
    const {geometry,material}=items[0].mesh;
    const batch=new T.InstancedMesh(geometry,material,items.length);
    if(material===softShadow)batch.renderOrder=-1;
    batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (const {item,mesh} of items) {
      mesh.layers.disable(0);
      item.parts.push([mesh,batch]);
    }
    groups.push(batch);
    crowd.add(batch);
  }
}
// A cena tem transformada identidade. Atualizamos uma vez por quadro apenas as
// raízes visíveis. As matrizes da rua e dos lotes são fixas em coordenadas globais.
if(!renderer.compat)scene.matrixWorldAutoUpdate=false;
const frameRoots=[];
function updateCrowd() {
  if (renderer.compat) return;
  const roots=frameRoots;
  roots.length=0;
  let changed=false;
  for(const o of scene.children){
    if(o.userData.fighter && (o.visible || o.userData.pooled)){
      if(cast[roots.length]?.root!==o)changed=true;
      roots.push(o);
    }
    if(o.visible && o!==statics && o!==crowd)o.updateMatrixWorld();
  }
  if (changed||roots.length!==cast.length) rebuildCrowd(roots);
  if (!groups.length) return;
  for (const batch of groups) batch.count=0;
  for (const item of cast) {
    const root=item.root;
    if(!root.visible)continue;
    crowdSphere.center.copy(root.position);
    if (!clipping.intersectsSphere(crowdSphere)) continue;
    for(const [mesh,batch] of item.parts) {
      if (!mesh.visible) continue;
      let parent=mesh.parent;
      while(parent!==root && parent.visible) parent=parent.parent;
      if (parent===root) batch.setMatrixAt(batch.count++,mesh.matrixWorld);
    }
  }
  for (const batch of groups) {
    batch.visible=batch.count>0;
    if (batch.visible) batch.instanceMatrix.needsUpdate=true;
  }
}
// A interface usa pixels CSS. Somente a superfície do jogo muda de resolução.
let qualityScale=1, elapsedFrames=0, elapsedMs=0, fastRuns=0;
const metrics=SinosMetrics.create(),sample={fps:0,bytes:0};
const historyFPS=[];
let previousMode="",measuredWidth=0,measuredHeight=0;
function clearGraph(){
  historyFPS.length=0;
  $("frameLine").setAttribute("points","");
  $("meterText").removeAttribute("data-slow");
}
function resetMetrics(){
  metrics.reset();
  clearGraph();
  $("meterValue").textContent="Medindo…";
  previousMode="";
  sample.fps=sample.bytes=elapsedFrames=elapsedMs=fastRuns=0;
}
document.addEventListener("visibilitychange",()=>{previousMode="";});
function pixelRatio() {
  const area=innerWidth*innerHeight;
  const cap=options.video==="low"?921600:renderer.compat?1440000:2600000;
  return Math.min(devicePixelRatio,options.video==="low"?1:1.5,Math.sqrt(cap/area))*qualityScale;
}
function resize() {
  renderer.setPixelRatio(pixelRatio());
  renderer.setSize(innerWidth, innerHeight);
}
function frameBudget(seconds,paused) {
  const active=running&&!document.hidden&&!(duo.active?duo.paused:paused);
  const mode=active?(duo.active?(duo.host?"host":"guest"):"solo"):"";
  const bytes=sample.bytes;
  sample.bytes=0;
  // Não misture o intervalo do menu, da troca de sessão ou da aba oculta.
  if(!mode||mode!==previousMode||seconds<=0){
    if(mode&&mode!==previousMode)elapsedMs=elapsedFrames=0;
    previousMode=mode;
    return;
  }
  const ms=seconds*1000;
  metrics.add(mode,ms,renderer.info,bytes);
  measuredWidth=renderer.domElement.width;
  measuredHeight=renderer.domElement.height;
  elapsedMs+=ms;
  elapsedFrames++;
  if(elapsedMs<1250)return;
  sample.fps=elapsedFrames*1000/elapsedMs;
  const target=matchMedia("(pointer:coarse)").matches || options.video==="low"?30:60;
  if(options.meter){
    // Dezesseis medições recentes, na escala de 0 a 60 FPS. Sem superfícies WebGL adicionais.
    historyFPS.push(Math.min(60,sample.fps));
    if(historyFPS.length>16)historyFPS.shift();
    $("frameLine").setAttribute("points",historyFPS.map((n,i)=>
      (47-3*(historyFPS.length-1-i))+","+(13-n/5).toFixed(1)).join(" "));
    $("meterText").toggleAttribute("data-slow",sample.fps<target*.77);
  }
  if(options.meter||$("prefs").open)showMeter();
  elapsedFrames=elapsedMs=0;
  if(options.video==="high"||paused)return;
  fastRuns=sample.fps>target*.95?fastRuns+1:0;
  const old=qualityScale;
  if (sample.fps<target*.77) qualityScale=Math.max(.65,qualityScale-.1);
  else if (fastRuns>=5) {qualityScale=Math.min(1,qualityScale+.05);fastRuns=0;}
  if (Math.abs(old-qualityScale)>.001) resize();
}
onresize = resize;
resize();
const viewCenter=new T.Vector3();
let last = 0;
function frame(ms) {
  let t = ms / 1000,
    dt = Math.min(0.05, t - last);
  const paused=!!document.querySelector("dialog[open]");
  frameBudget(t-last,paused);
  last = t;
  lock.rotation.y = reduced.matches ? 0 : t * 3;
  if (viewTime > 0 && running && !duo.active && !paused) {
    viewTime = Math.max(0, viewTime - dt);
    tide.position.y = -0.97 + 1.66 * Math.min(1, viewTime / 2);
    arrow.visible = false;
    clear();
  } else if (duo.active) duoFrame(dt, t);
  else if (running && !paused) tick(dt, t);
  else arrow.visible = false;
  buffer=Math.max(0,buffer-dt);
  Arts.frame(dt);
  SaltKit.frame();
  Chronicle.frame(t);
  Seasons.frame(t);
  visualSignals(dt);
  const inGallery=lockRun()?gallery.visible:fight.active && fight.state==="gallery";
  let aspect = innerWidth / innerHeight,
    h = inGallery ? Math.max(5.9,5.2/aspect) : fight.active ? Math.max(8.8, 8.8 / aspect) : running ? Math.max(5.75, 4.8 / aspect) : Math.max(4.55, 3.75 / aspect);
  if(region().arena)h=Math.max(8.9,8.9/aspect);
  else if (running && !fight.active) h*=options.zoom;
  cam.left = -h * aspect;
  cam.right = h * aspect;
  cam.top = h;
  cam.bottom = -h;
  cam.updateProjectionMatrix();
  const center = running
    ? viewCenter.copy(hero.p)
    : viewCenter.set(aspect > 1 ? -6.1 : -2, aspect > 1 ? 1.65 : -.9, 0);
  if(region().arena)center.set(region().center,.25,0);
  else if (inGallery) {
    center.set(lockRun()?lockView().p.x:hero.p.x,0.55,0);
    if (aspect>1.7 && Math.abs(Math.cos(angle))>.95) center.x=galleryX;
  } else if (fight.active) center.set(centerX, 0.25, 0);
  if (viewTime && running && !duo.active)
    center.lerp(tide.position, Math.min(1, (3 - viewTime) * 2, viewTime * 2));
  const orbit = angle + (!running && !reduced.matches ? Math.sin(t*.18)*.095 : 0);
  cam.position
    .set(30 * Math.sin(orbit), running ? 29 : 16, 30 * Math.cos(orbit))
    .add(center);
  cam.lookAt(center);
  cullStreet(orbit);
  caveUpdate(dt);
  townLabels();
  seaMaterial.uniforms.time.value=reduced.matches ? 0 : t;
  particles.px.value=renderer.domElement.height/(2*h);
  particles.arena.value=Number(fight.active);
  heroRing.visible=running && hero.root.visible;
  const swing=duo.active ? hero.cd : cool;
  arc.visible=running && !hero.role && hero.root.visible && !reduced.matches && swing>.18 && !trail.visible;
  if (arc.visible) {
    arc.rotation.y=(swing-.18)*4-.37;
    arc.material.opacity=Math.min(.74,(swing-.18)*3.4);
  }
  for(const m of region().active?region().targets():duo.active ? duo.foes : mobs) {
    if (!m.meter || m.hp<=0 || !m.root.visible) continue;
    m.meter.quaternion.copy(m.root.quaternion).invert().multiply(cam.quaternion);
    m.bar.position.x=(m.bar.scale.x-1.15)*.5;
  }
  const extras=options.video==="low" || qualityScale<.8 || reduced.matches ? 0 : 300;
  particles.sparks.value.geometry.setDrawRange(0,particles.lamps.value+extras);
  updateCrowd();
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// CP05. A ordem dos jogadores é fixa, mesmo durante uma reconexão.
// O índice zero pertence ao anfitrião. A campanha solo permanece em memória.
const duo={active:false},hint=$("hint").textContent;
let link=null,activity="bridge";
const sendPacket=Room.send;
const lockRun=()=>duo.active && duo.mode==="lock";
const hasRoad=()=>save.win && save.fallen.length===5 && [0,1,2,3,4].every(i=>save.fallen.includes(i));
const available=()=>hasRoad() && !!save.rune && !save.pending && !bossWait();
const lootCount=()=>save.guardians+save.assists;
const tripName=mode=>mode==="lock" ? "Eclusa" : "A guarda da ponte";
function joinTerms() {
  return hasRoad() ? "Estrada completa. Você recebe o saque e pode recuperar a memória de Nilo." :
    "A vitória garante 300 moedas, bronze e peitoral. Extraia no altar para levar o fragmento. Sua campanha continua no ponto atual. Complete a Várzea para liberar a memória e o contrato.";
}
function selectTrip(mode) {
  activity=mode;
  const lock=mode==="lock";
  const size=Number($("partySize").value);
  $("roomName").textContent="Expedição em grupo";
  $("seatPreview").textContent="Várzea · "+(lock?"Nível 4+":"Nível 1+")+" · "+size+" jogadores";
  $("bridgeTrip").setAttribute("aria-pressed",String(!lock));
  $("lockTrip").setAttribute("aria-pressed",String(lock));
  $("host").disabled=lock && !available();
  $("tripDesc").textContent=lock ?
    "Guardião · "+SinosParty.life(size).toLocaleString("pt-BR")+" PV. Usem armas, poções e runas da campanha. Se o aliado cair, você tem 20 s para reanimá-lo. Fique perto por 3 s. Cada um extrai no altar." :
    "Derrotem três sentinelas. Cada baixa rende 30 XP e 25 moedas por jogador. O equipamento da campanha fica guardado.";
  $("eligible").textContent=!lock ? "Ponte aberta a todos. Com convite, a atividade é definida pelo anfitrião." :
    save.pending ? "Extraia ou abandone o fragmento pendente em Vigília antes de entrar na Eclusa." :
    bossWait() || (available()?"Você pode hospedar a Eclusa. ":"Para hospedar, toque o sino, escolha uma runa e limpe a Várzea (5/5). ")+joinTerms();
}
$("bridgeTrip").onclick=()=>selectTrip("bridge");
$("lockTrip").onclick=()=>selectTrip("lock");
function loadout() {
  return [save.weapon,save.armor,level(),["","Impacto","Recuperação"].indexOf(save.rune),
    +save.tempered,save.potions,+hasRoad(),+save.memory,save.path.role,save.path.specs[save.path.role],save.path.relic];
}
function validKit(v) {
  return numbers(v,11,100000) && (!v[10]||v[6]) && v[8]<=3 && v[9]<=2 && v[10]<=2 && v.every(n=>Number.isInteger(n)&&n>=0) &&
    v[0]<=3 && [0,4,5,6,7,8,9,10].includes(v[1]) && v[2]>=1 && v[2]<=4 && v[3]<=2 &&
    v[4]<=1 && v[6]<=1 && v[7]<=1 && (!v[4] || v[6]) && (!v[7] || v[6]);
}

function statusText(s) {
  $("status").textContent = s;
}
$("copyCode").onclick = async () => {
  $("out").select();
  try {
    await navigator.clipboard.writeText($("out").value);
    $("copyCode").textContent = "Código copiado";
  } catch {
    statusText("Selecione o código acima e use a opção Copiar do navegador.");
  }
};
function numbers(a, len, max) {
  return (
    Array.isArray(a) &&
    a.length === len &&
    a.every((v) => Number.isFinite(v) && Math.abs(v) <= max)
  );
}
function beginDuo(l) {
  clear();
  const ticket=SinosParty.ticket(l.id,l.mode,l.index);
  Object.assign(duo,{
    active:true,mode:l.mode,host:l.host,ticket,
    paid:SinosParty.paid(save.receipts,ticket),persisting:false,lateExit:"",
    paused:true,connected:false,sequence:0,lastFrame:0,
    heal:false,elapsed:0,step:0,received:null,slot:l.index,
  });
  $("room").close();
  if (!running) start(false);
  duo.old={position:hero.p.clone(),hp:hero.hp,heading:hero.root.rotation.y};
  for (const m of mobs) m.root.visible=false;
  duo.players=l.kits.map((kit,i)=>{
    const a=i===l.index?hero:actor();
    Arts.dress(a,kit[8],kit[9],kit[10]);
    a.teamSlot=i;
    a.gone=false;
    a.fallen=0;
    a.hp=100;
    a.cd=a.rest=0;
    a.p.set(5,0,(i-(l.size-1)/2)*Math.min(1.5,3/(l.size-1)));
    a.root.rotation.y=Math.PI/2;
    if(a!==hero) {
      const color=SinosParty.colors[i];
      part(a.body,color,0,2.55,0,.18,.32,.18,gem);
      a.arm.children[1].material=emerald;
      a.teamRing=part(a.root,color,0,.055,0,.81,1,.81,halo);
    }
    return a;
  });
  duo.allies=duo.players.filter(a=>a!==hero);
  duo.friend=duo.allies[0];
  $("hud").classList.add("inGroup");
  $("ally").replaceChildren(...duo.allies.map(a=>{
    const item=document.createElement("span");
    item.style.color=SinosParty.colors[a.teamSlot];
    a.badge=item;
    return item;
  }));
  duo.foes = lockRun() ? [] : [10, 14, 19].map((x, i) => {
    const a = actor(true);
    a.p.set(x, 0, 0);
    a.hp = a.max = 100 + i * 50;
    if (i === 2) {
      a.root.scale.setScalar(1.32);
      part(a.body, gold, 0, 2, 0.02, 0.51, 0.22, 0.51, round);
    }
    healthMeter(a);
    return a;
  });
  $("menu").hidden = true;
  $("group").hidden = $("openBag").hidden = $("use").hidden = true;
  $("dodge").hidden = $("rune").hidden = true;
  cage.visible = smith.visible = trail.visible = false;
  $("homeText").textContent = $("home").title = "Sair";
  $("home").classList.add("exit");
  $("hint").textContent = "WASD ou clique para mover · R para girar";
  $("ally").hidden = false;
  if (lockRun()) return startLock(l);
  duoHud();
  say("Grupo conectado · Protejam a ponte.");
}
function leaveDuo(msg) {
  if (!duo.active) return;
  if (duo.persisting) {duo.lateExit=msg;return;}
  const result=lockRun()?lockCleanup():null;
  duo.active = false;
  Room.dispose();
  clear();
  scene.remove(...duo.allies.map(a=>a.root), ...duo.foes.map(a=>a.root));
  $("hud").classList.remove("inGroup");
  $("ally").replaceChildren();
  duo.players=duo.allies=duo.foes=duo.friend=duo.received=hero.rescue=null;
  duo.paused=false;
  for (const m of mobs) m.root.visible = m.hp > 0;
  hero.p.copy(duo.old.position);
  hero.hp = duo.old.hp;
  hero.root.rotation.y = duo.old.heading;
  hero.arm.rotation.y = 0;
  Arts.apply();
  $("dodge").hidden = $("rune").hidden = false;
  smith.visible = true;
  updateStory();
  $("homeText").textContent="Menu";
  $("home").title="Menu (Esc)";
  $("home").classList.remove("exit");
  $("group").hidden = $("openBag").hidden = false;
  $("ally").hidden = true;
  $("hint").textContent = hint;
  if (save.pending) return resumeAltar();
  ui();
  if (result==="out") {
    say("Extração concluída · +1 fragmento salvo");
    if (hasRoad()) {
      hero.p.set(0,0,-2.15);
      workshop();
    }
  } else say(result==="lost"?"Fim da tentativa. Saque confirmado preservado.":msg);
}
function groupBadges() {
  for(const a of duo.allies){
    const badge=a.badge;
    const text="J"+(a.teamSlot+1)+" "+(a.gone?"Saiu":lockRun()&&a.zone==="out"?"✓":
      lockRun()&&a.zone==="lost"?"Fora":a.fallen?"↓"+Math.ceil(a.fallen)+"s":a.hp+" PV");
    if(badge.textContent!==text)badge.textContent=text;
  }
}
function duoHud() {
  ui();
  $("use").hidden = true;
  $("chapter").textContent =
    duo.paid === 3 ? "PONTE PROTEGIDA" : "A GUARDA DA PONTE";
  $("goal").textContent =
    duo.paid === 3
      ? "Ponte livre · +90 XP · +75 moedas"
      : "Sentinelas · " + duo.paid + "/3";
  groupBadges();
  $("heal").classList.toggle("wait",hero.rest>0);
  $("healText").textContent =
    hero.rest > 0 ? "Cura " + Math.ceil(hero.rest) + "s" : "Curar";
}
function rewardDuo() {
  if(duo.persisting)return;
  const count=duo.foes.filter(m=>m.hp<=0).length;
  if(count<=duo.paid)return;
  const patch=SinosParty.award(save,duo.ticket,count);
  if(!patch)return;
  duo.persisting=true;
  commitProgress(patch,()=>{
    duo.paid=count;
    duo.persisting=false;
    if(duo.lateExit)return leaveDuo(duo.lateExit);
    if(duo.host)sendPacket(bridgePacket());
    say(count===3?"Ponte protegida! Recompensas salvas.":"+30 XP · +25 moedas para cada jogador");
  });
}
const idleInput=[0,0,0,0];
function remoteInput(p) {
  return p?.input && performance.now()-p.inputAt<600 ? p.input : idleInput;
}
function controls() {
  const x = stick[0] + Number(!!keys.KeyD) - Number(!!keys.KeyA),
    z = stick[1] + Number(!!keys.KeyS) - Number(!!keys.KeyW);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  let dx = x * c + z * s,
    dz = z * c - x * s;
  const attack = Number(!!attackPressed());
  if (x || z) target = null;
  else if (target) {
    if (hero.p.distanceTo(target) < 0.24) target = null;
    else if (
      !attack ||
      !(lockRun()?[guardian]:duo.foes).some((a) => a.hp > 0 && a.p.distanceTo(hero.p) < 2.25)
    ) {
      dx = target.x - hero.p.x;
      dz = target.z - hero.p.z;
    }
  }
  const scale = Math.max(1, Math.hypot(dx, dz));
  return [dx / scale, dz / scale, attack, Number(duo.heal)];
}
function nearest(a, others) {
  let d = Infinity,
    b = null;
  for (const o of others) {
    const dist = o.p.distanceTo(a.p);
    if (o.hp > 0 && !o.gone && dist < d) {
      b = o;
      d = dist;
    }
  }
  return [b, d];
}
function simulateDuo(dt, t) {
  const input = controls();

  for (const [i, a] of duo.players.entries()) {
    if(a.gone)continue;
    const p=link.peers[i];
    const [x,z,attack]=i?remoteInput(p):input;
    move(a, x, z, dt * 5, t);
    a.p.x = Math.min(22, a.p.x);
    a.cd = Math.max(0, a.cd - dt);
    a.rest = Math.max(0, a.rest - dt);
    const healing=i?p.heal:duo.heal;
    if(i)p.heal=false;
    if (healing && a.rest === 0 && a.hp < 100) {
      a.rest = 8;
      a.hp = Math.min(100, a.hp + 40);
    }
    if (attack && a.cd === 0) {
      a.cd = 0.42;
      const [m, d] = nearest(a, duo.foes);
      if (d < Arts.reach(a)) {
        a.root.rotation.y = Math.atan2(m.p.x - a.p.x, m.p.z - a.p.z);
        if(a===hero)Arts.shot(m);
        m.hp = Math.max(0, m.hp - 25);
      }
    }
  }
  duo.heal=false;
  for (const a of duo.foes) {
    if (!a.hp) continue;
    const [victim, d] = nearest(a, duo.players);
    a.cd = Math.max(0, a.cd - dt);
    if (d < 4.2 && d > 1.15)
      move(a, victim.p.x - a.p.x, victim.p.z - a.p.z, dt * 1.95, t);
    if (d < 1.55 && a.cd === 0) {
      a.cd = 1.1;
      victim.hp -= a.max === 200 ? 18 : 12;
      if (victim.hp <= 0) {
        victim.p.set(5, 0, 0);
        victim.hp = 100;
        if (victim === hero) target = null;
      }
    }
  }
}
function packState() {
  return [...duo.players, ...duo.foes].map((a) => [
    a.p.x,
    a.p.z,
    a.root.rotation.y,
    a.hp,
    a.cd,
    a.rest || 0,
  ]);
}
function bridgePacket() {
  return ["bridge",++duo.sequence,packState()];
}
function receiveState(data) {
  const size=duo.players.length;
  if (
    !Array.isArray(data) ||
    data.length !== size+duo.foes.length ||
    !data.every(
      (v, i) =>
        numbers(v, 6, 200) &&
        v[0] >= -9 &&
        v[0] <= 23 &&
        Math.abs(v[1]) <= 6 &&
        Number.isInteger(v[3]) &&
        v[3] >= 0 &&
        v[3] <= (i<size?100:duo.foes[i-size].hp) &&
        v[4]>=0 && v[4]<=2 && v[5]>=0 && v[5]<=8,
    )
  )
    return false;
  duo.received = data;
  [...duo.players, ...duo.foes].forEach((a, i) => {
    const [x, z, angle, hp, cd, rest] = data[i];
    if (Math.hypot(x - a.p.x, z - a.p.z) > 3) {
      a.p.set(x, 0, z);
      if (a === hero) target = null;
    }
    a.root.rotation.y = angle;
    a.hp = hp;
    a.cd = cd;
    a.rest = rest;
  });
  rewardDuo();
  return true;
}
function duoFrame(dt, t) {
  timer -= dt;
  if (timer <= 0 && $("msg").textContent) $("msg").textContent = "";
  if (duo.paused || duo.persisting) return;
  if (lockRun()) return raidFrame(dt,t);
  if (duo.host) {
    duo.step += dt;
    while (duo.step >= 1 / 30) {
      simulateDuo(1 / 30, t);
      duo.step -= 1 / 30;
    }
    rewardDuo();
  } else if (duo.received) {
    [...duo.players, ...duo.foes].forEach((a, i) => {
      const [x, z] = duo.received[i],
        k = 1 - Math.exp(-25 * dt);
      a.p.x += (x - a.p.x) * k;
      a.p.z += (z - a.p.z) * k;
    });
  }
  duo.elapsed += dt;
  if (duo.elapsed >= 1 / 15) {
    duo.elapsed %= 1 / 15;
    const packet=duo.host?bridgePacket():["input",++duo.sequence,controls()];
    sendPacket(packet,duo.sequence%15!==0 && !duo.heal);
    if (!duo.host) duo.heal = false;
    duoHud();
  }
  for (const a of duo.players) a.arm.rotation.y = Math.max(0, a.cd - 0.12) * 5;
  for (const m of duo.foes) {
    m.root.visible = m.hp > 0;
    m.bar.scale.x = (1.15 * m.hp) / m.max;
    m.arm.rotation.x = -Math.max(0, m.cd - 0.8) * 3;
  }
  const [dest, d] = nearest(hero, duo.foes);
  arrow.visible = !!dest;
  if (dest) {
    arrow.position.copy(dest.p).sub(hero.p).clampLength(0, 3).add(hero.p);
    arrow.position.y = (d > 3 ? 1.35 : 3.9) + Math.sin(t * 3) * 0.12;
  }
}

// CP04D · O anfitrião simula a luta e as duas rotas em passos de 1/30 s.
// Cada participante tem seu próprio estado de queda, válvula e extração.
let raidLife=SinosParty.life(2,maxLife);
const inPlay=a=>!a.gone && (a.zone==="fight" || a.zone==="altar" || a.zone==="gallery");
const playing=a=>inPlay(a) && a.hp>0;
const watchRaid=()=>lockRun() && !inPlay(hero);
const lockView=()=>watchRaid()?(duo.allies.find(playing)||duo.allies.find(inPlay)||hero):hero;
// Uma reanimação iniciada fica vinculada ao alvo, mesmo se outro aliado cair.
function companion(a){
  if(a.aid && a.rescue)return a.rescue;
  let best=null,d=Infinity;
  for(const b of duo.players){
    if(a===b||!b.fallen||a.zone!==b.zone)continue;
    const distance=a.p.distanceToSquared(b.p);
    if(distance<d){best=b;d=distance;}
  }
  return best || duo.players.find(b=>b!==a&&b.fallen) ||
    duo.players.find(b=>b!==a&&playing(b)) || duo.players.find(b=>b!==a);
}
function startLock(l) {
  raidLife=SinosParty.life(l.size,maxLife);
  const receipt=save.receipts.includes(duo.ticket)?(save.pending?1:2):0;
  Object.assign(duo,{won:false,ready:false,receipt,otherReceipt:0,
    pathClock:0,order:0,finished:false,lastStamp:"",remotePause:false,terminal:false,
    screen:"",lastHud:"",localZone:"fight",oldAngle:angle});
  enterChamber();
  guardian.hp=raidLife;
  $("boss").max=raidLife;
  $("hud").classList.add("inRaid");
  for (const [i,a] of duo.players.entries()) {
    const kit=l.kits[i];
    const [weapon,armor,level,rune,forged,potions,eligible,memory]=kit;
    Object.assign(a,{zone:"fight",hp:100,cd:0,rest:0,shield:0,fallen:0,aid:0,turn:0,
      dash:0,combo:0,charge:0,evade:0,rune,eligible,memory,potions,
      attack:gear[weapon][2]+(weapon===3&&forged?2:0)+(level-1)*2+Arts.extra(a),
      defense:gear[armor||4][2]+Arts.defense(a),hitWave:[-1,-1],struck:false});
    a.px=a.pz=undefined;
    a.rescue=null;
    a.p.set(centerX+(i-(l.size-1)/2)*2,0,5.45);
    a.root.rotation.y=Math.PI;
    if (a!==hero) {
      a.arm.children[1].material=forged&&weapon===3?forgedMetal:[steel,mats[fire],emerald,violet][weapon];
      a.arm.children[1].scale.z=.98+weapon*.18;
    }
  }
  $("hint").textContent="E para interagir ou reanimar · Shift para esquivar · Q para curar";
  $("dodge").hidden=false;
  say("Guarde o flanco do aliado. Aproxime-se para reanimar.");
  raidHud();
}
function raidTarget() {
  const [a]=nearest(guardian,duo.players.filter(playing));
  return a || hero;
}
function lockDamage(a,n) {
  if (!playing(a) || a.shield>0 || a.ward>0 || (n!==5 && n!==20 && a.dash>0)) return;
  a.hp=Math.max(0,a.hp-(n===5||n===20?n:n-a.defense));
  if (!a.hp) {
    a.fallen=20;
    a.turn=a.aid=a.dash=0;
    if (a===hero) clear();
  }
}
function canAid(a,b) {
  return playing(a) && a.zone===b.zone && b.fallen>0 && a.p.distanceTo(b.p)<2.3;
}
function resolveFalls(dt) {
  for(const a of duo.players) {
    if (!a.fallen) continue;
    a.fallen=Math.max(0,a.fallen-dt);
    if (!a.fallen || !duo.players.some(playing)) {
      a.zone="lost";
      a.fallen=0;
      for(const rescuer of duo.players)if(rescuer.rescue===a)rescuer.aid=0;
    }
  }
  if (!duo.won && !duo.players.some(playing)) {
    duo.terminal=true;
    for (const a of duo.players) {a.zone="lost";a.fallen=0;}
  }
}
function raidStrike(a) {
  if (a.cd>0 || a.aid || a.turn) return;
  a.cd=.42;
  if (a.p.distanceTo(bossPos)>=Arts.reach(a) || guardian.hp<=0) return;
  Arts.gain(a);
  if(a===hero)Arts.shot(guardian);
  const yaw=guardian.root.rotation.y;
  a.root.rotation.y=Math.atan2(bossPos.x-a.p.x,bossPos.z-a.p.z);
  const rear=fight.exposed>0 && (a.p.x-bossPos.x)*Math.sin(yaw)+(a.p.z-bossPos.z)*Math.cos(yaw)<0;
  let damage=Math.floor(a.attack*(rear?1.25:1));
  if (a.rune && ++a.combo===3) {
    a.combo=0;
    if (!a.charge) {
      if (a.rune===1) {
        damage+=10;
        a.charge=6;
      } else if (a.hp<100) {
        a.hp=Math.min(100,a.hp+4);
        a.charge=6;
      }
    }
  }
  guardian.hp=Math.max(0,guardian.hp-damage);
  showDamage(guardian,damage);
}
function raidMove(a,input,dt,t) {
  if (!playing(a)) return;
  const [x,z,attack]=input;
  for (const k of ["shield","cd","charge","evade","ward"]) a[k]=Math.max(0,a[k]-dt);
  if (a.dash>0) {
    move(a,a.dx,a.dz,10*Math.min(dt,a.dash),t);
    a.dash=Math.max(0,a.dash-dt);
  } else if (!a.aid && !a.turn) move(a,x,z,5*dt,t);
  if (a.aid) {
    const b=a.rescue;
    if (!b || !canAid(a,b)) a.aid=0;
    else if ((a.aid-=dt)<.00001) {
      a.aid=b.fallen=0;
      b.hp=50;
      b.shield=2;
    }
  }
  if (a.zone==="fight" && attack) raidStrike(a);
  if (a.zone==="gallery") for(const [i,j] of jets.entries()) {
    const time=duo.pathClock+i*3, wave=Math.floor(time/6);
    if (jetMode(time%6)==="Jato" && Math.abs(a.p.x-galleryX-j.x)<=1.3 && a.hitWave[i]!==wave) {
      a.hitWave[i]=wave;
      lockDamage(a,20);
    }
  }
}
function raidValve(dt) {
  if (!fight.wet) return;
  // Uma única abertura encerra o ciclo e cancela as duas tentativas.
  for(const a of duo.players) {
    if (!a.turn) continue;
    if (!playing(a) || !closeValve(a)) a.turn=0;
    else if ((a.turn-=dt)<.00001) {
      for (const p of duo.players) p.turn=0;
      fight.wet=flood.visible=false;
      fight.rise=25;
      fight.exposed=5;
      setBossState("rest",5);
      break;
    }
  }
}
function raidAction(a,task,x=0,z=0) {
  if (!playing(a) || duo.terminal || (duo.won&&!duo.ready)) return;
  const b=companion(a);
  if(task==="skill" && a.zone==="fight" && !a.turn && !a.aid){
    Arts.cast(a,[guardian],(b,k,n)=>{
      const damage=Math.floor(a.attack*k)+n;
      b.hp=Math.max(0,b.hp-damage);showDamage(b,damage);
    },duo.players);
  } else if (task==="potion" && a.hp<100 && a.potions>0) {
    a.hp=Math.min(100,a.hp+45);
    a.potions--;
  } else if (task==="dash" && !a.evade && !a.turn && !a.aid) {
    const yaw=Math.hypot(x,z)>.08 ? Math.atan2(x,z) : !duo.won ?
      Math.atan2(a.p.x-bossPos.x,a.p.z-bossPos.z):a.root.rotation.y;
    a.dx=Math.sin(yaw);a.dz=Math.cos(yaw);
    a.dash=.22;a.evade=3;
  } else if (task==="use" && canAid(a,b) && !a.aid && !a.dash) {
    a.aid=3; a.turn=0; a.rescue=b;
  } else if (task==="use" && a.zone==="fight" && closeValve(a) && !a.turn && !a.aid && !a.dash) {
    a.turn=.6;
  } else if (duo.won) {
    if (task==="drop") a.zone="lost";
    if (a.zone==="altar" && a.p.distanceTo(chamber.position)<2.4) {
      if (task==="extract") a.zone="out";
      if (task==="enter") {
        a.zone="gallery";
        a.p.set(galleryX-7,0,(a.teamSlot-(duo.players.length-1)/2)*.9);
        a.dash=0;
      }
    } else if (task==="use" && !a.aid && a.zone==="gallery") {
      if (a.p.distanceTo(echoPoint)<2.1 && a.eligible) a.memory=1;
      else if (a.p.distanceTo(returnPoint)<2.1) {
        a.zone="altar";
        a.p.set(centerX,0,1.6);
        a.dash=0;
      }
    }
  }
}
function lockStep(dt,t) {
  if (duo.terminal || !duo.connected || duo.remotePause || duo.persisting) return;
  if (duo.won && !duo.ready) return;
  if (duo.won) duo.pathClock+=dt;
  raidMove(hero,localControls(),dt,t);
  for(const a of duo.allies)if(!a.gone)raidMove(a,remoteInput(link.peers[a.teamSlot]),dt,t);
  if (!duo.won) {
    if (guardian.hp>0) chamberTick(dt,t);
    else {
      duo.won=true;
      setBossState("won",0);
      fight.wet=flood.visible=false;
      for(const a of duo.players) {
        if (a.zone==="lost") continue;
        if (a.fallen) a.hp=50;
        a.zone="altar";
        a.p.set(centerX+(a.teamSlot-(duo.players.length-1)/2)*1.18,0,1);
        a.fallen=a.turn=a.aid=a.dash=a.cd=0;
      }
    }
  }
  resolveFalls(dt);
}

// O recibo e os recursos locais são gravados juntos. O parceiro recebe apenas
// o nível já confirmado (0 em luta, 1 vitória, 2 saída). Não recebe o save.
function raidSave() {
  if (duo.persisting) return;
  if (!duo.won && inPlay(hero) && hero.potions===save.potions) return;
  const patch={};
  const isWin=duo.won, done=!inPlay(hero);
  const first=isWin && !duo.receipt;
  if (hero.potions<save.potions) patch.potions=hero.potions;
  if (first && save.receipts.includes(duo.ticket)) {
    leaveDuo("Esta vitória já foi registrada.");
    return;
  }
  if (first) {
    patch.hunt=Hunt.reward(save.hunt,11,false).hunt;
    if (hasRoad()) patch.guardians=save.guardians+1;
    else patch.assists=save.assists+1;
    patch.receipts=[...save.receipts.slice(-63),duo.ticket];
    patch.pending=done ? null : {id:lootCount()+1,hp:hero.hp,revive:false,helper:!hasRoad()};
  }
  const memory=isWin && hero.memory && !save.memory && hasRoad();
  if (memory) patch.memory=true;
  if (isWin && !first && save.pending) {
    if (done) {
      if (hero.zone==="out" && save.pending.id===lootCount() && save.pending.id>save.extractedAt) {
        patch.extractedAt=save.pending.id;
        patch.fragments=save.fragments+1;
      }
      patch.pending=null;
    } else if (hero.hp>0 && save.pending.hp!==hero.hp) patch.pending={...save.pending,hp:hero.hp};
  }
  function confirmed() {
    duo.persisting=false;
    if (first) {
      duo.receipt=1;
      say("Vitória · 300 moedas, bronze e peitoral salvos.");
    }
    if (done) duo.receipt=2;
    if (duo.lateExit) return leaveDuo(duo.lateExit);
    if (memory && !done) {
      clear();
      $("echo").showModal();
      $("echo").scrollTop=0;
    }
    if (!duo.host) postReport();
  }
  if (!Object.keys(patch).length) {
    if (done && duo.receipt!==2) confirmed();
    return;
  }
  duo.persisting=true;
  commitProgress(patch,confirmed);
}
function lockCleanup() {
  const result=hero.zone;
  if ($("altarMenu").open) $("altarMenu").close();
  if ($("echo").open) $("echo").close();
  $("extract").textContent="Extrair 1 fragmento e voltar à oficina";
  $("risk").hidden=false;
  $("explore").textContent="Explorar a galeria secreta";
  $("boss").max=maxLife;
  $("reviveBar").hidden=true;
  $("hud").classList.remove("watching","inRaid","inArena","inGallery");
  $("gallerySignal").hidden=true;
  $("ally").removeAttribute("data-down");
  hero.root.visible=true;
  hero.fallen=hero.aid=hero.turn=0;
  hero.body.rotation.z=0;
  hero.arm.rotation.y=0;
  angle=duo.oldAngle;
  fight.active=false;
  chamber.visible=warningArea.visible=guardian.root.visible=gallery.visible=flood.visible=false;
  const i=mobs.indexOf(guardian);
  if(i>=0) mobs.splice(i,1);
  resetMotion();
  dashLabel();
  return result;
}
function leaveLock() {
  if (duo.persisting) return;
  if (!inPlay(hero)) return say("Aguarde a saída do aliado para encerrar a sala.");
  if (duo.won) {
    if (!duo.ready) return say("Aguardando a gravação do grupo.");
    if (confirm("Abandonar seu fragmento e assistir ao aliado? O saque já salvo será mantido.")) requestRaid("drop");
  } else if (confirm("Sair da luta? O anfitrião encerra a sala ao sair. As poções usadas não voltam.")) {
    sendPacket(["quit"]);
    leaveDuo("Expedição encerrada.");
  }
}
function lockAltar() {
  if (!duo.ready || !save.pending || !playing(hero) || hero.zone!=="altar") return;
  if (hero.p.distanceTo(chamber.position)>=2.4) return say("Aproxime-se do altar central.");
  clear();
  $("clue").dataset.timer="";
  $("secured").textContent="Salvos · 300 moedas, 1 bronze e Peitoral da Âncora.";
  $("risk").hidden=false;
  $("extract").textContent="Extrair 1 fragmento"+(duo.allies.some(inPlay)?" e assistir ao grupo":" e voltar");
  $("explore").hidden=false;
  $("explore").textContent=hero.eligible&&!save.memory?"Explorar a galeria secreta":"Acompanhar o aliado na galeria";
  $("clue").textContent=!hero.eligible ? "Você pode ajudar na travessia. A memória e o contrato exigem a Várzea completa." :
    save.memory?"Memória de Nilo salva. Você pode voltar para ajudar seu aliado.":
    "Dois jatos alternados causam 20 PV por onda. Recupere a memória e volte ao cristal verde.";
  $("altarMenu").showModal();
  $("altarMenu").scrollTop=0;
}
function lockUse() {
  if (hero.zone==="altar" && !canAid(hero,companion(hero))) return lockAltar();
  requestRaid("use");
}

// Os comandos discretos e os recibos usam o canal confiável. Posições têm
// sequência própria e podem pular quadros. Um quadro completo vai a cada 1 s.
const orders=["use","dash","potion","enter","extract","drop","skill"];
const places=["fight","altar","gallery","out","lost"];
const phases=["hunt","wind","rest","charge","won"];
const flag=n=>n===0 || n===1;
const serial=n=>Number.isSafeInteger(n)&&n>0;
function localControls() {
  if (duo.paused || !playing(hero) || document.querySelector("dialog[open]")) return [0,0,0,0];
  return controls();
}
function requestRaid(task) {
  if (!playing(hero) || duo.persisting || duo.paused || duo.remotePause) return;
  const [x,z]=localControls();
  if (task==="dash") target=null;
  if (duo.host) {
    raidAction(hero,task,x,z);
    raidSave();
  } else sendPacket(["act",++duo.order,task,x,z]);
}
function postReport() {
  sendPacket(["ack",duo.receipt,Number(duo.persisting)]);
}
function lockPacket() {
  const player=a=>[places.indexOf(a.zone),a.p.x,a.p.z,a.root.rotation.y,a.hp,a.cd,a.fallen,
    a.aid,a.turn,a.dash,a.evade,a.potions,a.memory,a.focus,a.ward];
  const boss=[bossPos.x,bossPos.z,guardian.root.rotation.y,guardian.hp,phases.indexOf(fight.state),
    fight.phase,fight.rise,+fight.wet,fight.exposed,fight.time,guardian.arm.rotation.x,
    ...columns.map(c=>+c.visible)];
  return ["state",++duo.sequence,+duo.ready,duo.pathClock,boss,...duo.players.map(player)];
}
function validRunner(v,a) {
  if (!numbers(v,15,100000) || !Number.isInteger(v[13]) || v[13]<0 || v[13]>4 || v[14]<0 || v[14]>3 || !places[v[0]] || Math.abs(v[2])>8 || !Number.isInteger(v[4]) ||
      v[4]<0 || v[4]>100 || !Number.isInteger(v[11]) || v[11]<0 || v[11]>a.potions ||
      !flag(v[12]) || v[12]<a.memory || (v[12] && !a.eligible)) return false;
  if (!v.slice(5,11).every(n=>n>=0&&n<=20)) return false;
  if (v[0]===2) return Math.abs(v[1]-galleryX)<9.36 && Math.abs(v[2])<2.59;
  if (v[0]<3) return Math.hypot(v[1]-centerX,v[2])<=7.51;
  return v[1]>=58 && v[1]<=116;
}
function acceptLock(data) {
  const [,seq,ready,clock,boss,...runners]=data;
  if (data.length!==5+duo.players.length || !serial(seq) || seq<=duo.lastFrame || !flag(ready) ||
      !Number.isFinite(clock) || clock<0 || clock>86400 ||
      !numbers(boss,14,raidLife) || !phases[boss[4]] || ![1,2,3].includes(boss[5]) ||
      !flag(boss[7]) || !boss.slice(11).every(flag) || Math.hypot(boss[0]-centerX,boss[1])>8 ||
      !Number.isInteger(boss[3]) || boss[3]<0 || boss[3]>guardian.hp ||
      !runners.every((v,i)=>validRunner(v,duo.players[i]))) return false;
  const won=phases[boss[4]]==="won";
  if (won!==(boss[3]===0) || (duo.won&&!won) || (ready&&!won)) return false;
  for (const [i,v] of runners.entries()) {
    const a=duo.players[i], zone=places[v[0]];
    // Ao reconectar, um aliado ausente pode já ter extraído antes de sair.
    if ((a.gone ? zone!=="out" && zone!=="lost" : !inPlay(a) && a.zone!==zone) ||
        (!won && zone!=="fight" && zone!=="lost") ||
        (won && zone==="fight") || (zone==="out" && (!ready || (a===hero&&!duo.receipt)))) return false;
  }
  if (duo.persisting) return false;
  duo.lastFrame=seq;
  duo.won=won;
  duo.ready=!!ready;
  duo.pathClock=clock;
  const [x,z,yaw,hp,state,phase,rise,wet,exposed,time,arm]=boss;
  if (guardian.hp>hp && !won) showDamage(guardian,guardian.hp-hp);
  bossPos.set(x,0,z);
  guardian.root.rotation.y=yaw;
  guardian.hp=hp;
  Object.assign(fight,{phase,rise,wet:!!wet,exposed});
  setBossState(phases[state],time);
  guardian.arm.rotation.x=arm;
  warningArea.position.copy(bossPos);
  warningArea.rotation.y=yaw;
  strip.visible=phase===3;
  fan.visible=!strip.visible;
  flood.visible=!!wet;
  columns.forEach((g,i)=>g.visible=!!boss[11+i]);
  runners.forEach((v,i)=>{
    const a=duo.players[i];
    const [place,px,pz,y,life,cd,fallen,aid,turn,dash,evade,potions,memory,focus,ward]=v;
    const zone=places[place];
    if (zone!==a.zone || Math.hypot(px-a.p.x,pz-a.p.z)>2.2) {
      a.p.set(px,0,pz);
      if (a===hero) target=null;
    }
    Object.assign(a,{zone,hp:life,cd,fallen,aid,turn,dash,evade,potions,memory,focus,ward,px,pz});
    a.root.rotation.y=y;
  });
  raidSave();
  return true;
}
function receiveGroup(p,data) {
  const [kind,n,task,x,z]=data;
  if (!duo.host) {
    if (!lockRun()) {
      if(kind!=="bridge" || !serial(n) || n<=duo.lastFrame || !receiveState(task))return false;
      duo.lastFrame=n;
      return true;
    }
    if (kind==="state")return acceptLock(data);
    if (kind==="end" && duo.receipt===2) {
      sendPacket(["bye"]);
      leaveDuo("Expedição encerrada.");
      return true;
    }
    return false;
  }
  if (kind==="input" && serial(n) && n>p.lastInput && SinosParty.input(task)) {
    p.lastInput=n;
    p.input=task;
    p.inputAt=performance.now();
    if(!lockRun() && task[3])p.heal=true;
    return true;
  }
  if(!lockRun())return false;
  const player=duo.players[p.slot];
  if (kind==="bye" && duo.finished) {
    p.bye=true;
    if(Room.peers().every(q=>q.bye))leaveDuo("Expedição encerrada.");
    return true;
  }
  if (kind==="ack" && [0,1,2].includes(n) && flag(task)) {
    if ((n===2 && inPlay(player)) || (n===1 && !duo.won))return false;
    p.receipt=Math.max(p.receipt,n);
    p.saving=!!task;
    return true;
  }
  if (kind==="act" && serial(n) && n>p.lastOrder && orders.includes(task) && numbers([x,z],2,1)) {
    p.lastOrder=n;
    if (duo.connected && !duo.paused && !duo.persisting && !duo.remotePause)raidAction(player,task,x,z);
    return true;
  }
  return false;
}

function raidHud() {
  const a=hero,b=watchRaid()?lockView():companion(a),watch=watchRaid();
  const revive=a.aid||b.aid;
  $("reviveBar").hidden=!revive;
  if (revive) $("reviveBar").value=3-revive;
  const state=p=>p.zone==="out"?"Extraído":p.zone==="lost"?"Fora de combate":
    p.fallen?"Caído · "+Math.ceil(p.fallen)+" s":p.hp+" PV";
  const label=duo.allies.map(p=>state(p)+p.zone).join("|");
  if ($("altarMenu").open && b.fallen && $("clue").dataset.timer!==String(Math.ceil(b.fallen))) {
    $("clue").dataset.timer=String(Math.ceil(b.fallen));
    $("clue").textContent="Seu aliado caiu na galeria! Entre para reanimá-lo em até "+Math.ceil(b.fallen)+" s.";
    $("explore").textContent="Socorrer o aliado";
  } else if ($("altarMenu").open && b.zone==="lost" && $("clue").dataset.timer!=="lost") {
    $("clue").dataset.timer="lost";
    $("clue").textContent="Seu aliado caiu. O saque salvo dele foi preservado.";
    $("extract").textContent="Extrair 1 fragmento e voltar";
    $("explore").textContent="Explorar a galeria";
  }
  const rescue=canAid(a,b);
  const key=[a.hp,a.zone,label,b.zone,Math.ceil(a.fallen),Math.ceil(a.aid),a.turn>0,
    rescue,duo.ready,duo.remotePause,duo.persisting,save.potions,coins(),save.memory,
    guardian.hp,fight.phase,fight.wet,Math.ceil(fight.rise),fight.exposed>0,!!closeValve(),a.memory,
    a.zone==="altar" && a.p.distanceTo(chamber.position)<2.4,
    a.zone==="gallery" && a.p.distanceTo(returnPoint)<2.1,
    a.zone==="gallery" && a.p.distanceTo(echoPoint)<2.1,duo.receipt].join("|");
  if (duo.lastHud===key) return;
  duo.lastHud=key;
  ui();
  $("hud").classList.toggle("watching",watch || !!a.fallen);
  $("hud").classList.toggle("critical",!watch&&a.hp<=25);
  $("ally").dataset.down=String(!!b.fallen);
  groupBadges();
  $("heal").classList.toggle("wait",!save.potions);
  $("use").hidden=true;
  $("rune").hidden=true;
  const prompt=label=>{ $("action").textContent=label; $("use").hidden=false; };
  const status=msg=>{ $("pending").hidden=false;$("pending").textContent=msg; };
  if (!duo.won) {
    status("J"+(duo.slot+1)+" · "+(save.rune || "Sem runa"));
    if (closeValve()) prompt(a.turn?"Girando…":"Girar válvula");
  } else {
    $("chapter").textContent="Eclusa liberta";
    status("1 fragmento em risco");
    $("goal").textContent=b.zone==="gallery" ? "Aliado na galeria" :
      b.zone==="out" ? "Aliado já extraiu" : "Escolha seu destino no altar";
    if (a.zone==="altar" && duo.ready && a.p.distanceTo(chamber.position)<2.4) prompt("Altar");
    if (a.zone==="gallery") {
      $("chapter").textContent="Galeria do Bronze";
      $("goal").textContent=!a.eligible?"Ajude o aliado e volte ao cristal verde":
        a.memory?"Volte ao cristal verde":"Recupere a voz de Nilo";
      if (a.p.distanceTo(returnPoint)<2.1) prompt("Voltar ao altar");
      if (a.p.distanceTo(echoPoint)<2.1 && !a.memory && a.eligible) prompt("Recolher memória");
    }
  }
  if (watch) {
    $("chapter").textContent="Espectador";
    $("goal").textContent=b.zone==="gallery"?"Aliado na galeria":b.zone==="altar"?"Aliado no altar":"Acompanhando o aliado";
    status(a.zone==="out"?"+1 fragmento · Salvo":"Fora de combate");
  } else if (a.fallen) {
    $("goal").textContent="Aguarde o aliado · "+Math.ceil(a.fallen)+" s";
    status(b.aid?"Reanimando…":"Você caiu");
  } else if (b.fallen) {
    $("goal").textContent=a.aid?"Reanimando · "+Math.ceil(a.aid)+" s":
      a.zone!==b.zone?"Vá até o aliado na galeria":"Aproxime-se do aliado";
    status("Resgate · "+Math.ceil(b.fallen)+" s");
    if (rescue) prompt(a.aid?"Reanimando…":"Reanimar J"+(b.teamSlot+1)+" · 3 s");
  }
  if ((duo.won&&!duo.ready) || duo.remotePause) status("Aguardando gravação do grupo…");
}
function renderRaid(dt,t) {
  const focus=lockView();
  const area=focus.zone==="gallery"?"gallery":duo.won?"altar":"fight";
  if (duo.screen!==area) {
    duo.screen=area;
    clear();
    angle=0;
    gallery.visible=area==="gallery";
    chamber.visible=!gallery.visible;
    altar.visible=duo.won;
    guardian.root.visible=!duo.won;
    $("hud").classList.toggle("inGallery",gallery.visible);
    $("gallerySignal").hidden=!gallery.visible;
  }
  if (duo.localZone!==hero.zone) {
    const previous=duo.localZone;
    duo.localZone=hero.zone;
    clear();
    if (hero.zone==="gallery") say("Espere o piso livre. O círculo central é seguro.");
    if (previous==="gallery" && hero.zone==="altar") lockAltar();
    if (hero.zone==="out") say("Extração salva. Aguarde seu aliado.");
  }
  for (const a of duo.players) {
    a.root.visible=inPlay(a) && a.zone===area;
    a.body.rotation.z=a.fallen?1.32:0;
    a.arm.rotation.y=Math.max(0,a.cd-.12)*5;
  }
  for(const a of duo.allies)a.teamRing.material=a.fallen?mats[fire]:mats[SinosParty.colors[a.teamSlot]];
  trail.visible=hero.dash>0 && hero.root.visible;
  recovery=hero.evade;
  dashLabel();
  arrow.visible=false;
  if (gallery.visible) {
    animateJets(duo.pathClock,t);
    relic.visible=!focus.memory && !!focus.eligible;
    if (relic.visible && !reduced.matches) {
      relic.rotation.y=t*1.45;
      relic.position.y=1.54+.12*Math.sin(2*t);
    }
  }
  if (playing(hero)) {
    const b=companion(hero);
    const dest=b.fallen && b.zone===hero.zone?b.p:gallery.visible?
      (relic.visible?echoPoint:returnPoint):duo.won?chamber.position:null;
    if(dest) {
      arrow.visible=true;
      arrow.position.copy(dest).sub(hero.p).clampLength(0,3.5).add(hero.p);
      arrow.position.y=2.45;
    }
  }
  raidHud();
}
function raidFrame(dt,t) {
  if (duo.host) {
    const peers=Room.peers();
    duo.otherReceipt=Math.min(...peers.map(p=>p.receipt));
    duo.remotePause=peers.some(p=>p.saving);
    duo.step+=dt;
    while (duo.step>=1/30) {
      lockStep(1/30,t);
      duo.step-=1/30;
    }
    raidSave();
    if (!lockRun()) return;
    if (duo.won && duo.receipt && duo.otherReceipt) duo.ready=true;
    if (duo.receipt===2 && duo.otherReceipt===2 && (!duo.finished || performance.now()-duo.finished>800)) {
      duo.finished=performance.now();
      sendPacket(["end"]);
    }
  } else {
    for (const a of duo.players) {
      if (a.px===undefined) continue;
      const k=1-Math.exp(-30*dt),dx=a.px-a.p.x,dz=a.pz-a.p.z;
      a.p.x+=dx*k;a.p.z+=dz*k;
      if (Math.hypot(dx,dz)>.045) a.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(12*t+i*Math.PI)*.5);
    }
  }
  duo.elapsed+=dt;
  if (duo.elapsed>=1/15) {
    duo.elapsed%=1/15;
    // Recibos, mudanças de área e vida também seguem pelo canal confiável.
    if (duo.host) {
      if (!duo.persisting) {
        const packet=lockPacket();
        const stamp=JSON.stringify([duo.won,duo.ready,...duo.players.map(a=>[a.zone,a.hp,a.memory,a.potions])]);
        sendPacket(packet,stamp===duo.lastStamp && duo.sequence%15!==0);
        duo.lastStamp=stamp;
      }
    } else {
      sendPacket(["input",++duo.sequence,localControls()],true);
      if (duo.sequence%8===1) postReport();
    }
  }
  renderRaid(dt,t);
}

// Um toque pode começar e acabar entre dois quadros. Conserve a intenção
// até o próximo golpe disponível, sem empilhar ataques durante a recarga.
let buffer=0,continuous=false,guide=null,padOwner=null,swordOwner=null;
function attackPressed() {return hold || keys.Space || buffer>0 || continuous;}
function setAttack(on) {
  continuous=on;
  $("strike").classList.toggle("loop",on);
  $("attackLabel").textContent=on?"Parar":"Atacar";
  $("strike").setAttribute("aria-pressed",String(on));
}
function pressAttack() {
  if (options.autoStrike) {
    setAttack(!continuous);
    buffer=0;
  } else buffer=.19;
}
function buzz(ms) {
  if (options.vibration && navigator.vibrate && document.visibilityState==="visible") navigator.vibrate(ms);
}
const assistPoint=new T.Vector3();
function roadGoal() {
  if (save.kills<3) return mobs.find(m=>m.hp>0&&!m.repeat)?.p;
  if (!save.rescued) return cage.position;
  if (!save.rune || shouldVisitSmith()) return smith.position;
  if (!save.win) return bell.position;
  if (save.fallen.length<5) return mobs.find(m=>m.hp>0&&!m.repeat)?.p;
  return hero.p.x<10 ? bell.position : gate.position;
}
function routeHint() {
  const btn=$("route"), p=hero.p;
  const dest=running&&!duo.active&&!fight.active&&!viewTime ? roadGoal() : null;
  if (!dest || p.distanceTo(dest)<=2.3) {
    if (!btn.hidden) btn.hidden=true;
    if (guide) {guide=null;target=null;}
    return;
  }
  if (btn.hidden) btn.hidden=false;
  const name=dest===cage.position?"Gaiola":dest===smith.position?"Iara":
    dest===gate.position?"Arena":dest===bell.position?"Sino":"Alvo";
  const label=(guide?"Parar":"Ir · "+name)+" · "+Math.ceil(p.distanceTo(dest))+" m";
  if ($("routeText").textContent!==label) $("routeText").textContent=label;
  btn.classList.toggle("active",!!guide);
  const theta=Math.atan2(dest.x-p.x,p.z-dest.z)+angle;
  $("compass").style.transform="rotate("+theta+"rad)";
}
$("route").onclick=()=>{
  if (!running || fight.active || duo.active || viewTime) return;
  target=null;
  guide=guide?null:roadGoal();
  routeHint();
};
function followRoad() {
  if (!guide) return;
  const p=hero.p;
  if (guide!==roadGoal() || p.distanceTo(guide)<=2.25) {
    target=guide=null;
    return;
  }
  if(p.z>5.15 && p.x>29){
    const lane=p.x<37.5?32.5:42.5;
    target=assistPoint.set(lane,0,p.z>13.85&&Math.abs(p.x-lane)>1.8?15:3.8);
    return;
  }
  if(p.z>5.15){
    const x=p.z>10.8 && p.x<-.2 ? -3.35 : Math.max(-7.8,Math.min(5.2,p.x));
    target=assistPoint.set(x,0,4.65);
    return;
  }
  // Entremos na ponte pelo centro e evitemos o sino e as tochas.
  const sign=Math.sign(guide.x-p.x);
  if (Math.abs(guide.x-p.x)>3) {
    const nextX=p.x+sign*2.8;
    const passBell=Math.min(p.x,guide.x)<-2 && Math.max(p.x,guide.x)>-4 && guide!==bell.position;
    const z=passBell && Math.abs(p.x+3)<4.3?(p.z<0?-2.45:2.45):0;
    target=assistPoint.set(nextX,0,z);
  } else target=guide;
}
function roadPrompt() {
  const near=nearWorkshop();
  let action="";
  if (save.kills===3 && !viewTime) {
    if (!save.rescued && hero.p.distanceTo(cage.position)<=2.8) action="Soltar Iara";
    else if (near) action=save.guardians?"Oficina":"Runas";
    else if (byGate() && save.rune) action=bossWait()||"Guardião";
    else if (!save.win && save.rune && hero.p.distanceTo(bell.position)<=3.4) action="Tocar sino";
  }
  const vendor=townVendor();
  if(!action && vendor && !viewTime) action=vendor.label;
  if ($("use").hidden===!!action) $("use").hidden=!action;
  if (action && $("action").textContent!==action) $("action").textContent=action;
}
let lockSignal=-1, previousCue="", oldHealth=100;
function visualSignals(dt) {
  const f=fight;
  if (running && hero.hp<oldHealth) buzz(30);
  oldHealth=hero.hp;
  if(region().active)return Chronicle.near()?Chronicle.signal():region().signal();
  if(running && Paths.access(save) && !duo.active && !fight.active)
    $("voyage").hidden=hero.p.x>=6||!!save.pending;
  if (!fight.active && running && !duo.active && !save.rescued) {
    if (hero.p.x>6 && lockSignal<0) {
      lockSignal=0;
      hammerNotes();
      say("Três batidas · Iara está na gaiola depois da ponte.");
    }
    if (lockSignal>=0 && lockSignal<2) {
      lockSignal+=dt;
      const beat=[0,.23,.64].some(n=>lockSignal>=n && lockSignal<n+.14);
      lock.scale.setScalar(beat&&!reduced.matches?1.65:1);
    }
  }
  if (running && !duo.active && !fight.active) roadPrompt();
  routeHint();
  const post=f.active && f.state==="won" && !gallery.visible;
  $("use").classList.toggle("reward",post && !duo.active);
  if (post && !duo.active) {
    $("use").hidden=hero.p.distanceTo(chamber.position)>=2.4;
    if ($("action").textContent!=="Altar · 1 fragmento") $("action").textContent="Altar · 1 fragmento";
  }
  let label="",fraction=0,safe=false;
  if (f.active && guardian.hp>0 && !hero.fallen && !watchRaid()) {
    const valve=lockRun()?hero.turn:f.turn;
    if (valve) {
      label="↻ Abrindo válvula";fraction=1-valve/.6;safe=true;
    } else if (f.state==="wind" || f.state==="charge") {
      const charge=f.phase===3;
      label=f.state==="charge"?"➤ Investida":(charge?"➤ Investida":"◒ Varredura")+" · "+(Math.ceil(f.time*10)/10).toFixed(1).replace(".",",")+" s";
      fraction=f.state==="charge"?1:1-f.time/(charge?1:1.2);
    } else if (f.exposed>0) {
      label="◆ Costas +25% · "+Math.ceil(f.exposed)+" s";fraction=f.exposed/5;safe=true;
    } else if (f.phase===2 && !f.wet && f.rise<=3) {
      label="≈ Maré · "+Math.ceil(f.rise)+" s";fraction=1-f.rise/3;
    }
  }
  if (label!==previousCue) {
    if (label && !safe && !previousCue) buzz(15);
    previousCue=label;
    $("alertBox").hidden=!label;
    $("alertBox").classList.toggle("safe",safe);
    $("alertText").textContent=label;
  }
  if (label) $("alertFill").style.transform="scaleX("+Math.min(1,Math.max(0,fraction))+")";
}
function syncPrefs() {
  for(const [key,v] of Object.entries(options)) {
    const el=$(key);
    if (typeof v==="boolean") el.checked=v;
    else el.value=String(v);
  }
  document.body.classList.toggle("large",options.large);
  document.body.classList.toggle("calm",reduced.matches);
  $("meterText").hidden=!options.meter;
  $("modeTag").textContent=renderer.compat?"Modo compatível · 2D":"Vigília · 3D";
  $("vibration").disabled=!navigator.vibrate;
  $("listen").textContent=options.mute || !window.AudioContext ?
    "Ritmo do martelo · duas batidas leves, uma forte":"Ouvir o ritmo do martelo";
  $("listen").disabled=options.mute || !window.AudioContext;
  $("calm").disabled=systemMotion.matches;
  if (systemMotion.matches) $("calm").checked=true;
}
function openPrefs() {
  clear();
  syncPrefs();
  $("controlGuide").textContent=matchMedia("(pointer:coarse)").matches?
    "Use o direcional para andar. Toque em Ir para seguir o objetivo e na barra de vida para abrir os ajustes.":
    "WASD ou clique para andar · Espaço ataca · F usa a técnica · Shift esquiva · Q cura · E interage · I mochila · R gira · P ajustes";
  $("prefStatus").textContent=duo.active?"A expedição em grupo continua durante os ajustes.":"";
  $("prefs").showModal();
  showMeter();
  $("prefs").scrollTop=0;
}
function downloadJSON(raw,name){
  const url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
  const a=document.createElement("a");
  a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function showMeter() {
  const size=renderer.domElement.width+"×"+renderer.domElement.height;
  if(options.meter)$("meterValue").textContent=(sample.fps?Math.round(sample.fps)+" FPS":"Medindo…")+" · "+size;
  if(!$("prefs").open)return;
  const data=metrics.read(),seconds=Math.floor(data?.seconds||0);
  $("perfTime").textContent=Math.floor(seconds/60)+" min "+String(seconds%60).padStart(2,"0")+" s";
  $("perfFPS").textContent=data?data.fps.toFixed(1).replace(".",","):"—";
  $("perfP95").textContent=data?(data.p95ms===1000?"≥1000":data.p95ms):"—";
  $("perfCalls").textContent=data&&!renderer.compat?data.peakCalls:"—";
  $("perfTextures").textContent=data&&!renderer.compat?data.peakTextures:"—";
  $("perfReset").disabled=$("perfExport").disabled=!data;
  let desc=(renderer.compat?"Canvas 2D":"WebGL")+" · "+(data?measuredWidth+"×"+measuredHeight:size);
  if(!data)desc+=" · Jogue para medir. O relatório fica no seu dispositivo.";
  else {
    if(!renderer.compat)desc+=" · até "+data.peakTriangles.toLocaleString("pt-BR")+" triângulos";
    if(data.mode!=="solo")desc+=" · "+(data.mode==="host"?"Anfitrião":"Convidado")+" · "+data.trafficKBps.toFixed(1)+" kB/s";
    if(duo.active)desc+=" · "+Room.peers().map(p=>"J"+(p.slot+1)+" "+(p.rtt===undefined?"…":p.rtt+" ms")).join(" · ");
    desc+=data.p95ms===1000?". O P95 atingiu o limite de 1 segundo.":
      ". 95% dos quadros levaram até cerca de "+data.p95ms+" ms.";
  }
  $("perfDetail").textContent=desc;
}
$("perfReset").onclick=()=>{resetMetrics();showMeter();};
$("perfExport").onclick=()=>{
  const data=metrics.read();
  if(!data)return;
  const report={version:"CP10",profile:options.video,renderer:renderer.compat?"2D":"WebGL",
    resolution:[measuredWidth,measuredHeight],...data};
  downloadJSON(JSON.stringify(report,null,2),"sinos-do-abismo-desempenho.json");
};
$("openPrefs").onclick=$("inPrefs").onclick=openPrefs;
$("leavePrefs").onclick=()=>$("prefs").close();
$("prefs").onchange=e=>{
  const k=e.target.id;
  if (!Object.hasOwn(options,k)) return;
  options[k]=typeof options[k]==="boolean"?e.target.checked:k==="zoom"?Number(e.target.value):e.target.value;
  if (k==="video") {resetMetrics();qualityScale=1;resize();}
  if (k==="meter"&&!options.meter)clearGraph();
  if (k==="vibration") buzz(25);
  if (k==="mute" && chime && options.mute) chime.suspend().catch(()=>{});
  try {localStorage.setItem(prefKey,JSON.stringify(options));}
  catch {$("prefStatus").textContent="Os ajustes valem apenas nesta sessão.";}
  syncPrefs();
  showMeter();
};
systemMotion.addEventListener("change",syncPrefs);
syncPrefs();

ui();

// Atlas da campanha, viagens e gravação local.
function openAtlas() {
  if(duo.active || link || fight.active) return;
  clear();
  if($("bag").open) $("bag").close();
  const p=campaignProgress();
  $("atlasProgress").textContent="Nível "+p.level+" / 100 · "+p.xp.toLocaleString("pt-BR")+" XP acumulados";
  $("atlasPoints").textContent=Paths.roles[save.path.role].name+" · "+p.talentPoints+" pontos acumulados · "+(p.level<30?"Especializações no nível 30":"Especializações disponíveis em Vigília");
  $("atlasSalt").hidden=!Salinas.access(save);
  $("atlasTrip").hidden=region().active||!Paths.access(save)||!!save.pending||saveReadError||(running&&hero.p.x>=6);
  $("atlasStatus").textContent=saveReadError?"A gravação não pôde ser lida. Exporte o original ou restaure um backup válido.":"";
  $("atlasImport").disabled=running;
  $("atlasFile").disabled=running;
  listCopies();
  Chronicle.atlas();
  Seasons.atlas();
  $("atlasRegions").replaceChildren(...SinosCampaign.regions.map((r,index)=>{
    const a=document.createElement("article");
    a.className="atlasRegion";
    a.dataset.playable=String(r.playable);
    const h=document.createElement("strong"); h.textContent=r.name;
    const status=document.createElement("small"); status.textContent="NV "+r.min+"–"+r.max+" · "+SinosCampaign.regionStatus(save,r);
    const desc=document.createElement("p"); desc.textContent=r.description;
    const boss=document.createElement("small"); boss.textContent=r.boss+" · "+r.resource;
    a.append(h,status,desc,boss);
    Chronicle.card(a,index);
    return a;
  }));
  $("atlas").showModal();
  $("atlas").scrollTop=0;
}
$("menuAtlas").onclick=$("bagAtlas").onclick=openAtlas;
$("closeAtlas").onclick=()=>$("atlas").close();
$("atlasExport").onclick=()=>{
  try {
    const raw=localStorage.getItem(key);
    if(!raw) throw Error("Ainda não existe uma campanha gravada.");
    downloadJSON(raw,"sinos-do-abismo-personagem.json");
    $("atlasStatus").textContent="Backup solicitado ao navegador.";
  } catch(e) {$("atlasStatus").textContent=e.message;}
};
function campaignLabel(next){
  const p=SinosCampaign.progression(next);
  return Paths.roles[next.path.role].name+" · nível "+p.level+" · "+p.xp.toLocaleString("pt-BR")+" XP · "+
    next.fragments+(next.fragments===1?" fragmento":" fragmentos")+" · Reforja "+next.legacy.cycles;
}
function showRestoreError(error){
  const message=error.message==="stale"?"Outra aba alterou a campanha. Recarregue antes de continuar.":
    error.name==="QuotaExceededError"?"Sem espaço para salvar a cópia. Exporte seu personagem.":
    error instanceof SyntaxError?"Arquivo JSON incompleto ou inválido.":error.message;
  $("atlasStatus").textContent="Não restaurado: "+message;
}
function restoreCampaign(raw){
  const next=SinosCampaign.decode(raw,fresh());
  if(running||duo.active||link||!$("atlas").open)throw Error("Abra o Atlas pelo menu antes de restaurar.");
  if(!confirm("Restaurar "+campaignLabel(next)+"? Uma cópia da gravação atual ficará neste navegador."))return;
  replaceCampaign(JSON.stringify(next),true);
  // O evento pagehide ainda pode descarregar o relógio de uma caravana anterior.
  save=next;
  location.reload();
}
function listCopies(){
  const list=$("copyList"),panel=$("saveCopies");
  panel.hidden=true;
  panel.open=false;
  list.replaceChildren();
  if(running)return;
  const seen=new Set([lastSaved]);
  for(const [slot,title] of [[recentCopy,"Cópia recente"],[olderCopy,"Cópia anterior"],[legacyCopy,"Antes da migração"]]){
    let raw;
    try{raw=localStorage.getItem(slot);}catch{return;}
    if(!raw||seen.has(raw))continue;
    const next=tryCampaign(raw);
    if(!next)continue;
    seen.add(raw);
    const button=document.createElement("button"),info=document.createElement("span");
    button.textContent=title;
    info.textContent=campaignLabel(next);
    button.append(info);
    button.onclick=()=>{
      try{
        if(localStorage.getItem(slot)!==raw)throw Error("stale");
        restoreCampaign(raw);
      }catch(error){showRestoreError(error);}
    };
    list.append(button);
  }
  panel.hidden=!list.childElementCount;
  panel.open=saveReadError&&!panel.hidden;
}
$("atlasImport").onclick=()=>$("atlasFile").click();
$("atlasFile").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";
  if(!file||running||duo.active||link)return;
  try{
    if(file.size>256*1024)throw Error("Arquivo de gravação muito grande.");
    restoreCampaign(await file.text());
  }catch(error){showRestoreError(error);}
};
// Compile the visible initial scene outside the first input path. Other regions
// can reuse the same cache; the Canvas fallback never attempts GPU compilation.
if(!renderer.compat && typeof renderer.compile==="function" && typeof requestIdleCallback==="function")
  requestIdleCallback(()=>{if(!running && !document.hidden) {try{renderer.compile(scene,cam);}catch(e){console.warn("Pré-compilação indisponível",e);}}},{timeout:1500});


// CP04G — local town interactions, using the existing atomic save transaction.
const townLabelPoint=new T.Vector3();
const townLabelsData=SinosVigilia.sites.map(site=>{
  const el=document.createElement("span");el.className="townLabel";
  el.textContent=site.label;el.hidden=true;$("townLabels").append(el);
  return {site,el};
});
function townVendor() {
  return running && !duo.active && !fight.active && !viewTime ?
    SinosVigilia.nearest(hero.p.x,hero.p.z):null;
}
function townLabels(){
  const show=running&&!fight.active&&!duo.active&&!viewTime;
  const near=show && hero.p.x<6.1 && hero.p.x>-8.5 && hero.p.z<7.4 && hero.p.z>-5.2;
  $("townHint").hidden=!near;
  for(const {site,el} of townLabelsData){
    if(!show || Math.hypot(hero.p.x-site.x,hero.p.z-site.z)>11){el.hidden=true;continue;}
    townLabelPoint.set(site.x,2.65,site.z).project(cam);
    const {x,y,z}=townLabelPoint;
    el.hidden=Math.abs(x)>.94||Math.abs(y)>.84||Math.abs(z)>1;
    if(!el.hidden) el.style.transform="translate("+((x+1)*innerWidth/2)+"px,"+((1-y)*innerHeight/2)+"px) translate(-50%,-100%)";
  }
}
let openedTown=null;
function openTown(site){
  if(!site || site!==townVendor())return;
  clear();openedTown=site;
  $("townTitle").textContent=site.name;
  $("townDesc").textContent=site.description;
  $("townStatus").textContent="";
  syncTown();
  if(!$("town").open)$("town").showModal();
}
function syncTown(){
  saleButton("sellTown");
  if(!openedTown)return;
  $("townFunds").textContent=coins()+" moedas · "+save.potions+" poções · "+hero.hp+" PV";
  for(const [id,action,site] of [["townOne","one","alquimista"],["townThree","three","alquimista"],["townRest","rest","estalagem"]]){
    const b=$(id);b.hidden=openedTown.id!==site;
    b.disabled=!SinosVigilia.purchase(openedTown.id,action,coins(),save.potions,hero.hp);
  }
}
function townPurchase(action){
  if(!$("town").open || !openedTown || openedTown!==townVendor())return;
  const offer=SinosVigilia.purchase(openedTown.id,action,coins(),save.potions,hero.hp);
  if(!offer)return;
  commitProgress({spent:save.spent+offer.cost,potions:offer.potions},()=>{
    hero.hp=offer.hp;ui();syncTown();
    $("townStatus").textContent=action==="rest"?"Descanso concluído. Vida restaurada.":"Compra salva.";
  });
}
$("townOne").onclick=()=>townPurchase("one");
$("townThree").onclick=()=>townPurchase("three");
$("townRest").onclick=()=>townPurchase("rest");
$("townClose").onclick=()=>$("town").close();
$("town").onclose=()=>{openedTown=null;};

// CP04H — dois contratos automáticos, isolados da contagem da estrada.
let grotto=null, caveDetail=null, caveActive=false, caveLoaded=false;
const cavePulse=new T.Mesh(warningRing,new T.MeshBasicMaterial({color:0x71ffdf,transparent:true,depthWrite:false}));
scene.add(cavePulse);cavePulse.visible=false;
let pulseTime=0;
function buildGrotto(){
  grotto=group(); caveDetail=group(0,0,0,grotto);
  const rock=group(0,0,0,grotto);
  for(const [x,z,w,d] of Varzea.paths){
    paving(grotto,x,z,w,d);
    part(rock,0x203849,x,-.55,z,w,1.05,d);
  }
  for(const x of [32.5,42.5]){
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const a=x+s*2.34,z=8+i*1.3;
      part(rock,0x435667,a,.2,z,.4,.53,1.24);
      if(i%2===0){
        const h=x<35?1.1+i*.47:1.2;
        pillar(rock,a,z,h);
        part(rock,x<35?"#8dffe4":fire,a,h+.2,z,.26,.48,.26,gem);
      }
      for(let j=0;j<4;j++)part(caveDetail,0x467c72,a+s*.16,.36,z+j*.16,.07,.7+j*.09,.08,cone).rotation.z=.12*j*s;
    }
    for(let j=0;j<8;j++)part(rock,x<35?"#81ffe2":fire,x,.023,5.3+j*.87,.12,.025,.28).rotation.y=.68;
  }
  // Open cutaway walls leave the floor and attack indicators visible from above.
  for(let i=0;i<21;i++){
    const x=30+i*.75,h=1.6+Math.sin(i*2.3)*.75;
    part(rock,0x324354,x,h/2,22.5,.85,h,.95,round);
    part(caveDetail,0x45576a,x,h+.22,22.5,.82,.95,.79,cone);
  }
  for(const s of [-1,1])for(let j=0;j<10;j++){
    const x=37.5+s*7.7,z=14+j*.88,h=1.3+.55*Math.sin(j*4);
    part(rock,0x223446,x,h/2,z,.7,h,.75,round);
    for(let i=0;i<3;i++)part(caveDetail,i===1?"#5eebcd":0x279d98,x-s*.36,.38+i*.16,z+i*.14,.18,.95+.27*i,.18,gem).rotation.z=s*(.35-i*.19);
  }
  for(let j=0;j<13;j++){
    const a=j*Math.PI/12;
    const rib=part(rock,j%2?0x576878:0x42586b,37.5+2.85*Math.cos(a),.64+2.85*Math.sin(a),21.55,.85,.74,.94);
    rib.rotation.z=a;
    part(caveDetail,"#82ffdb",rib.position.x,rib.position.y,21.04,.11,.23,.1,gem).rotation.z=a;
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    part(rock,i%4?gold:"#8affdc",37.5+3.4*Math.sin(a),.03,18+3.4*Math.cos(a),.09,.035,.36).rotation.y=a;
  }
  assemble(rock,"grotto");assemble(caveDetail,"grottoDetails");
}
function spawnCave(){
  caveLoaded=true;
  Varzea.foes.forEach((f,i)=>{
    const m=actor(true);m.side=i;m.hp=f.hp;m.p.set(f.x,0,f.z);
    m.root.scale.setScalar([1,1.14,1.43][i]);
    const tint=["#64ffe0","#ffba63","#ff7865"][i];
    for(const s of [-1,1]){
      part(m.body,tint,s*.48,1.39,0,.17,.59,.18,gem).rotation.z=-s*.62;
      if(i===2)part(m.body,gold,s*.33,2.03,0,.15,.84,.18,cone).rotation.z=-s*.5;
    }
    part(m.arm,gold,0,0,1.2,.12,.12,2);
    part(m.arm,tint,0,0,2,i===0?.22:1,.14,.57,gem);
    assemble(m.body,"reefBody"+i);assemble(m.arm,"reefArm"+i);
    warning(m);m.zone.scale.x=m.zone.scale.z=f.r/m.root.scale.x;
    registerFoe(m,8+i,!!(save.caveMask&(1<<i)));
  });
}
function caveUpdate(dt){
  const p=hero.p, unlocked=running&&gateReady()&&p.x>15;
  if(unlocked&&!grotto)buildGrotto();
  if(grotto){
    grotto.visible=unlocked;
    caveDetail.visible=unlocked && p.z>3 && options.video!=="low" && qualityScale>=.8;
  }
  if(unlocked&&!caveLoaded)spawnCave();
  if(caveLoaded)for(const m of mobs)if(m.side!==undefined)m.root.visible=unlocked && m.hp>0;
  caveActive=unlocked&&p.z>5&&p.x>29;
  const hint=$("caveHint");
  hint.hidden=!unlocked || p.x<28;
  if(!hint.hidden){
    const mask=save.caveMask;
    const label=caveActive?(p.z>13.5?"Gruta da Maré":"Ruínas do Canal"):"Sul · Ruínas e gruta";
    const msg=label+" · Vigias "+((mask&1)+((mask>>1)&1))+"/2 · Carrasco "+(mask&4?"✓":"0/1");
    if(hint.textContent!==msg)hint.textContent=msg;
  }
  pulseTime=Math.max(0,pulseTime-dt);
  cavePulse.visible=unlocked&&pulseTime>0&&!reduced.matches;
  if(cavePulse.visible){cavePulse.scale.setScalar(.4+(.42-pulseTime)*4);cavePulse.material.opacity=pulseTime*2;}
}

Room.init();
Arts.init();
Grove.init();
SaltKit.init();
SaltWorld.init();
Chronicle.init();
Seasons.init();
function region(){return Convoy.active?Convoy:LastWorld.active?LastWorld:SaltWorld.active?SaltWorld:Grove;}
