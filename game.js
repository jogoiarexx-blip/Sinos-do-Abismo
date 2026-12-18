"use strict";
const $ = (id) => document.getElementById(id),
  T = THREE,
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 120),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);
scene.background = new T.Color(0x30565b);
scene.fog = new T.FogExp2(0x456770, 0.015);
scene.add(new T.HemisphereLight(0xd8faff, 0x835965, 1.65));
let sun = new T.DirectionalLight(0xffdfaf, 2);
sun.position.set(6, 12, 5);
scene.add(sun);
let seed = 34;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const mats = {},
  cube = new T.BoxGeometry(),
  round = new T.CylinderGeometry(1, 1, 1, 10),
  cone = new T.ConeGeometry(1, 1, 8),
  gem = new T.OctahedronGeometry(),
  stone = 0x536169,
  edge = 0x87908a,
  gold = 0xc7893e,
  roof = 0x234148,
  dark = 0x1a292d,
  fire = "#ffbf54";
function group(x = 0, y = 0, z = 0, p = scene) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function part(p, c, x, y, z, w, h, d, geo = cube) {
  let m = (mats[c] ??=
    typeof c === "string"
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshLambertMaterial({ color: c }));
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
const world = group(),
  tiles = [0x52636a, 0x49585f, 0x627074, 0x556167];
part(world, 0x12414b, 0, -1.1, 0, 110, 0.2, 100);
for (let i = 0; i < 500; i++)
  part(
    world,
    0x39747b,
    rand() * 60 - 30,
    -0.98,
    rand() * 42 - 21,
    rand() * 2,
    0.02,
    0.06,
  );
for (let x = -9; x <= 23; x++)
  for (let z = -7; z <= 7; z++) {
    if (x >= 7 && x <= 14 && Math.abs(z) > 2) continue;
    part(world, tiles[Math.floor(rand() * 4)], x, -0.62, z, 0.98, 1.22, 0.98);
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
}
for (let x of [-8, -3.8, 0.5, 5, 16, 20.3, 24.6])
  house(x, -7.6, 3 + rand() * 3);
for (let x of [-8, 5, 16, 23])
  for (let z of [-4, 4]) {
    pillar(world, x, z, 2.4);
    part(world, gold, x, 2.5, z, 0.47, 0.25, 0.47, round);
    part(world, fire, x, 3, z, 0.32, 0.75, 0.32, gem);
    let light = new T.PointLight(0xff9032, 8, 5);
    light.position.set(x, 2.8, z);
    scene.add(light);
  }
for (let z of [-2.4, 2.4])
  for (let x = 7; x <= 14; x++) {
    part(world, dark, x, 0.4, z, 1, 0.2, 0.24);
    if (x % 2) pillar(world, x, z, 1);
  }
const bell = group(-3, 0, 0, world);
for (let i = 0; i < 3; i++)
  part(
    bell,
    i === 2 ? gold : stone,
    0,
    0.09 + i * 0.17,
    0,
    2 - i * 0.25,
    0.18,
    2 - i * 0.25,
    round,
  );
for (let s of [-1, 1]) {
  pillar(bell, s * 1.38, 0, 4.5);
  part(bell, gold, s * 1.38, 4.9, 0, 0.48, 1.3, 0.48, cone);
  part(bell, 0x922c29, s * 1.38, 3, 0.36, 0.54, 1.9, 0.08);
}
part(bell, dark, 0, 4, 0, 3.8, 0.43, 0.55);
part(bell, gold, 0, 3.65, 0, 0.2, 0.64, 0.2, round);
for (let [y, r, h] of [
  [3.2, 0.58, 0.4],
  [2.75, 0.74, 0.69],
  [2.34, 0.88, 0.25],
  [2.13, 1, 0.18],
  [1.9, 0.24, 0.37],
])
  part(bell, gold, 0, y, 0, r, h, r, round);
part(bell, fire, 0, 2.44, 0, 0.9, 0.05, 0.9, round);
for (let x = 2; x < 20; x += 2)
  part(world, gold, x, 0.01, 0, 0.14, 0.015, 0.38).rotation.y = 0.7;
// Batch static geometry by mesh and material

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
  for (let z = -7; z <= 7; z++) {
    part(
      world,
      [0x384f45, 0x445e50, 0x50655c][Math.floor(rand() * 3)],
      x,
      -0.58,
      z,
      0.995,
      1.14,
      0.995,
    );
    if (Math.abs(z) > 5)
      for (let i = 0; i < 5; i++)
        part(
          world,
          0x809051,
          x + rand() - 0.5,
          0.23,
          z + rand() - 0.5,
          0.07,
          0.4 + rand(),
          0.07,
          cone,
        ).rotation.z = rand() - 0.5;
  }
}
for (let x of [30, 35, 40, 45]) {
  pillar(world, x, -5.9, 4);
  part(world, 0x283839, x, 2, -6.5, 4.9, 3.8, 0.65);
  for (let i = 0; i < 6; i++)
    part(world, 0x58685d, x - 2 + i * 0.8, 4, -6.5, 0.48, 0.55, 0.7);
  part(world, "#77efcc", x, 2.9, -5.52, 0.17, 0.65, 0.17, gem);
}
for (let x = 24; x < 44; x += 2)
  part(world, gold, x, 0.01, 0, 0.13, 0.03, 0.36).rotation.y = 0.7;
world.updateMatrixWorld(true);
let batches = new Map();
world.traverse((o) => {
  if (o.isMesh) {
    let key = o.geometry.id + "-" + o.material.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(o);
  }
});
for (let list of batches.values()) {
  let o = new T.InstancedMesh(list[0].geometry, list[0].material, list.length);
  list.forEach((a, i) => o.setMatrixAt(i, a.matrixWorld));
  scene.add(o);
}
scene.remove(world);
function actor(enemy = false) {
  let root = group(),
    body = group(0, 0, 0, root),
    legs = [],
    armor = enemy ? 0x2b5852 : 0x35465b,
    trim = enemy ? 0x72a397 : gold;
  part(root, 0x233339, 0, 0.026, 0, 0.59, 0.022, 0.43, round);
  for (let s of [-1, 1]) {
    legs.push(part(body, dark, s * 0.16, 0.33, 0, 0.25, 0.6, 0.29));
    part(body, trim, s * 0.39, 1.12, 0, 0.33, 0.28, 0.52);
    part(body, armor, s * 0.41, 0.88, 0.05, 0.24, 0.4, 0.28);
    part(
      body,
      enemy ? "#62ffca" : fire,
      s * 0.11,
      1.53,
      0.264,
      0.14,
      0.056,
      0.04,
    );
  }
  part(body, armor, 0, 0.92, 0, 0.65, 0.76, 0.48);
  part(body, trim, 0, 0.72, 0, 0.69, 0.11, 0.51);
  part(body, enemy ? 0x122726 : 0x17212d, 0, 1.52, 0, 0.49, 0.5, 0.49);
  part(body, trim, 0, 1.76, 0, 0.53, 0.11, 0.52);
  let arm = group(-0.52, 0.85, 0.22, body);
  if (!enemy) {
    part(body, 0xa52b27, 0, 0.86, -0.34, 0.72, 1.1, 0.09).rotation.x = 0.22;
    part(body, 0xad3523, 0, 1.94, 0, 0.11, 0.36, 0.56);
    part(arm, gold, 0, 0, 0.21, 0.52, 0.1, 0.12);
    part(arm, 0xd1e5f0, 0, 0, 0.88, 0.17, 0.09, 1.38);
    part(body, gold, 0.51, 0.86, 0.26, 0.48, 0.66, 0.13);
  } else {
    part(body, 0x204438, 0, 1.92, 0, 0.31, 0.64, 0.31, cone);
    part(arm, trim, 0, 0, 0.43, 0.13, 0.11, 0.98);
  }
  return { root, body, legs, arm, p: root.position, hp: 60, cd: 0 };
}
const hero = actor(),
  mobs = [],
  key = "sinos-abismo.cp01",
  fresh = () => ({
    kills: 0,
    win: false,
    potions: 3,
    fallen: [],
    weapon: 0,
    armor: 0,
    spent: 0,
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
try {
  save = { ...fresh(), ...JSON.parse(localStorage.getItem(key)) };
} catch {}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {
    say("Não foi possível salvar neste navegador.");
  }
}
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
];
const encounters = [
  [31, -1, "Cão de lodo", 80, 5],
  [34, 2, "Cão de lodo", 90, null],
  [37, -2, "Lanceiro", 120, 2],
  [40, 1, "Lanceiro", 125, null],
  [43, 0, "Capitão da eclusa", 260, 6],
];
const xp = () =>
  save.kills * 30 + Number(save.win) * 40 + save.fallen.length * 60;
const level = () =>
  1 + Number(xp() >= 130) + Number(xp() >= 250) + Number(xp() >= 430);
const coins = () =>
  save.kills * 25 +
  Number(save.win) * 100 +
  save.fallen.length * 40 -
  save.spent;
const owned = () => [
  0,
  4,
  ...(save.win ? [1] : []),
  ...save.fallen.map((i) => encounters[i][4]).filter((i) => i !== null),
  ...(save.fallen.length === 5 ? [3] : []),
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
const blade = hero.arm.children[1];
const steel = blade.material;
const emerald = new T.MeshBasicMaterial({ color: 0x85ffdc });
const violet = new T.MeshBasicMaterial({ color: 0xd6a4ff });
function equipVisual() {
  blade.material = [steel, mats[fire], emerald, violet][save.weapon];
  blade.scale.z = 1.38 + save.weapon * 0.18;
  plate.visible = save.armor !== 0;
  plate.material = save.armor === 5 ? emerald : mats[gold];
}
function showGear() {
  $("power").textContent =
    "Ataque " +
    gear[save.weapon][2] +
    " · Defesa " +
    gear[save.armor || 4][2] +
    " · " +
    coins() +
    " moedas";
  $("items").replaceChildren();
  for (let id of owned().sort((a, b) => a - b)) {
    const [name, slot, value] = gear[id],
      btn = document.createElement("button");
    btn.disabled = (save[slot] || (slot === "armor" ? 4 : 0)) === id;
    btn.textContent =
      (btn.disabled ? "✓ " : "Equipar · ") +
      name +
      " · " +
      value +
      (slot === "armor" ? " DEF" : " ATQ");
    btn.onclick = () => {
      save[slot] = id;
      equipVisual();
      persist();
      showGear();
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
  showGear();
  $("bag").showModal();
};
$("close").onclick = () => $("bag").close();
function spawnMarsh() {
  encounters.forEach(([x, z, name, hp], id) => {
    if (save.fallen.includes(id)) return;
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
    m.bar = part(m.root, "#ff714c", 0, 2.52, 0, 1.15, 0.09, 0.09);
    mobs.push(m);
  });
}
function ui() {
  $("level").textContent = level();
  $("hp").style.width = hero.hp + "%";
  $("stats").textContent = hero.hp + " PV · " + coins() + " moedas";
  $("heal").textContent = "Curar " + save.potions;
  $("chapter").textContent = save.win
    ? "◆ VÁRZEA DAS CORRENTES"
    : "◆ A ÚLTIMA BADALADA";
  $("xp").textContent =
    xp() +
    " XP · " +
    (level() === 4
      ? "Nível máximo"
      : [0, 130, 250, 430][level()] + " para subir");
  $("goal").textContent = save.win
    ? save.fallen.length === 5
      ? "Eclusa livre · Confira a mochila"
      : "Limpe a Várzea · " + save.fallen.length + "/5"
    : save.kills < 3
      ? "Derrote os afogados · " + save.kills + "/3"
      : "Volte ao sino e use E";
  $("use").hidden = save.kills < 3 || save.win;
  $("reset").hidden = !(save.kills || save.win);
}
function start(reset) {
  if (reset) {
    save = fresh();
    persist();
  }
  for (let m of mobs) scene.remove(m.root);
  mobs.length = 0;
  for (let i = save.kills; i < 3; i++) {
    let m = actor(true);
    m.p.set(12 + i * 3, 0, i - 1);
    mobs.push(m);
  }
  hero.hp = 100;
  hero.p.set(0, 0, 0);
  equipVisual();
  if (save.win) spawnMarsh();
  running = true;
  $("menu").hidden = true;
  $("hud").hidden = false;
  ui();
  say(
    save.win
      ? save.fallen.length === 5
        ? "A Várzea está segura"
        : "Cruze as duas pontes até a Várzea"
      : save.kills === 3
        ? "Aproxime-se do sino"
        : "Siga as marcas douradas até a ponte",
  );
}
$("play").onclick = () => start(false);
$("reset").onclick = () => {
  if (confirm("Apagar o progresso e reiniciar?")) start(true);
};
function clear() {
  keys = {};
  hold = false;
  target = null;
  stick = [0, 0];
  $("nub").style.transform = "";
}
$("home").onclick = () => {
  clear();
  running = false;
  $("menu").hidden = false;
  $("hud").hidden = true;
  hero.p.set(0, 0, 0);
  angle = 0.42;
};
function heal() {
  if (save.potions && hero.hp < 100) {
    hero.hp = Math.min(100, hero.hp + 45);
    save.potions--;
    persist();
    ui();
  }
}
function ring() {
  if (save.kills !== 3 || save.win) return;
  if (hero.p.distanceTo(bell.position) > 3.4)
    return say("Chegue mais perto do sino");
  save.win = true;
  save.weapon = 1;
  equipVisual();
  spawnMarsh();
  persist();
  ui();
  say("Missão concluída! Nível 2 · Espada +1 · 100 moedas");
}
$("heal").onclick = heal;
$("use").onclick = ring;
$("rotate").onclick = () => (angle += Math.PI / 2);
onkeydown = (e) => {
  if (!running || e.repeat) return;
  if (e.code === "KeyI") {
    if ($("bag").open) $("bag").close();
    else $("openBag").click();
    return;
  }
  if ($("bag").open) return;
  keys[e.code] = true;
  if (e.code === "KeyE") ring();
  if (e.code === "KeyQ") heal();
  if (e.code === "KeyR") $("rotate").click();
  if (e.code === "Escape") $("home").click();
};
onkeyup = (e) => (keys[e.code] = false);
onblur = clear;
let pad = $("pad");
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  let b = pad.getBoundingClientRect(),
    x = e.clientX - b.left - 54,
    y = e.clientY - b.top - 54,
    l = Math.max(36, Math.hypot(x, y));
  stick = [x / l, y / l];
  $("nub").style.transform =
    "translate(" + (36 * x) / l + "px," + (36 * y) / l + "px)";
};
pad.onlostpointercapture = () => {
  stick = [0, 0];
  $("nub").style.transform = "";
};
$("strike").onpointerdown = (e) => {
  $("strike").setPointerCapture(e.pointerId);
  hold = true;
};
$("strike").onlostpointercapture = () => (hold = false);
let ray = new T.Raycaster(),
  floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
renderer.domElement.onpointerdown = (e) => {
  if (running) {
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
function valid(x, z) {
  return (
    x > -8.5 &&
    x < (save.win ? 45.2 : 22.5) &&
    Math.abs(z) < ((x > 6 && x < 15) || (x > 23 && x < 30) ? 1.75 : 5.2) &&
    Math.hypot(x + 3, z) > 1.95 &&
    ![-8, 5, 16, 23].some(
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
  if (valid(p.x + dx, p.z)) p.x += dx;
  if (valid(p.x, p.z + dz)) p.z += dz;
  a.root.rotation.y = Math.atan2(x, z);
  a.legs.forEach(
    (o, i) => (o.rotation.x = Math.sin(t * 12 + i * Math.PI) * 0.55),
  );
}
const arrow = part(scene, fire, 0, 0, 0, 0.25, 0.55, 0.25, cone);
arrow.rotation.z = Math.PI;
function tick(dt, t) {
  timer -= dt;
  if (timer < 0) $("msg").textContent = "";
  let x = stick[0] + +!!keys.KeyD - +!!keys.KeyA,
    z = stick[1] + +!!keys.KeyS - +!!keys.KeyW,
    c = Math.cos(angle),
    s = Math.sin(angle),
    p = hero.p;
  if (x || z) {
    target = null;
    move(hero, x * c + z * s, z * c - x * s, dt * 5, t);
  } else if (target) {
    if (p.distanceTo(target) < 0.12) target = null;
    else if (!(
      (hold || keys.Space) &&
      mobs.some((m) => m.hp > 0 && m.p.distanceTo(p) < 2.25)
    ))
      move(hero, target.x - p.x, target.z - p.z, dt * 5, t);
  }
  cool -= dt;
  hero.arm.rotation.y = Math.max(0, cool - 0.12) * 5;
  if ((hold || keys.Space) && cool <= 0) {
    cool = 0.42;
    let m = mobs
      .filter((a) => a.hp > 0)
      .sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0];
    if (m && m.p.distanceTo(p) < 2.75) {
      hero.root.rotation.y = Math.atan2(m.p.x - p.x, m.p.z - p.z);
      m.hp -= gear[save.weapon][2] + (level() - 1) * 2;
      if (m.bar)
        m.bar.scale.x = (1.15 * Math.max(0, m.hp)) / encounters[m.id][3];
      m.body.rotation.x = -0.45;
      if (m.hp <= 0) {
        scene.remove(m.root);
        if (m.id !== undefined) {
          save.fallen.push(m.id);
          const item = encounters[m.id][4];
          say(
            encounters[m.id][2] +
              " · +60 XP · +40 moedas" +
              (item === null ? "" : " · " + gear[item][0]) +
              (save.fallen.length === 5 ? " · Lâmina da Eclusa" : ""),
          );
        } else {
          save.kills++;
          say(save.kills === 3 ? "Ponte livre! Volte ao sino." : "+25 moedas");
        }
        persist();
        ui();
      }
    }
  }
  for (let m of mobs) {
    if (m.hp <= 0) continue;
    let dist = m.p.distanceTo(p);
    m.cd -= dt;
    m.body.rotation.x *= 0.91;
    if (dist < (m.id === undefined ? 6 : 3.7) && dist > 1.15 && p.x > 5)
      move(m, p.x - m.p.x, p.z - m.p.z, dt * (m.id < 2 ? 3 : 1.85), t);
    if (dist < 1.5 && m.cd <= 0) {
      hero.hp -=
        (m.id === 4 ? 20 : m.id >= 2 ? 13 : 8) - gear[save.armor || 4][2];
      m.cd = 1.3;
      m.arm.rotation.x = -1;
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
  let dest = mobs.find((m) => m.hp > 0)?.p || bell.position;
  arrow.visible = save.fallen.length < 5;
  arrow.position.copy(dest);
  arrow.position.y =
    (save.kills === 3 && !save.win ? 5.3 : 3.2) + Math.sin(t * 3) * 0.13;
  if (dest.distanceTo(p) > 5) {
    arrow.position.copy(dest).sub(p).normalize().multiplyScalar(3).add(p);
    arrow.position.y = 1.2 + Math.sin(t * 4) * 0.2;
  }
}
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
ui();
let last = 0;
function frame(ms) {
  let t = ms / 1000,
    dt = Math.min(0.05, t - last);
  last = t;
  if (running && !$("bag").open) tick(dt, t);
  else arrow.visible = false;
  let aspect = innerWidth / innerHeight,
    h = running ? Math.max(6, 5 / aspect) : Math.max(5, 4 / aspect);
  cam.left = -h * aspect;
  cam.right = h * aspect;
  cam.top = h;
  cam.bottom = -h;
  cam.updateProjectionMatrix();
  let center = running
    ? hero.p.clone()
    : new T.Vector3(aspect > 1 ? -5.4 : -2, 1, 0);
  cam.position
    .set(30 * Math.sin(angle), running ? 29 : 16, 30 * Math.cos(angle))
    .add(center);
  cam.lookAt(center);
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
