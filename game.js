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
    guardians: 0,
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
try {
  const previous = localStorage.getItem(key);
  const data = JSON.parse(previous);
  save = { ...fresh(), ...data };
  if (data && data.rescued === undefined && !localStorage.getItem(key + ".cp03"))
    localStorage.setItem(key + ".cp03", previous);
} catch {}
if (save.win) save.rescued = true;
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {
    say("Não foi possível salvar neste navegador.");
  }
}
// CP04A • O nome que a maré levou. Objetos móveis fora dos lotes estáticos.
const cage = group(20, 0, -2.7), smith = group(), tide = group(26.5, 0, 0);
for (const y of [0.1, 2.45]) part(cage, dark, 0, y, 0, 2, 0.16, 2);
for (const s of [-1, 1]) {
  for (let x = -0.9; x < 1; x += 0.45)
    part(cage, gold, x, 1.25, s * 0.9, 0.065, 2.4, 0.065);
  part(cage, dark, s * 0.9, 1.25, 0, 0.08, 2.4, 0.12);
}
const lock = part(cage, fire, 0, 1, 1, 0.2, 0.27, 0.15, gem);
part(smith, 0x913c26, 0, 0.57, 0, 0.43, 1.12, 0.37, round);
part(smith, 0xe6ac78, 0, 1.4, 0, 0.49, 0.5, 0.49);
part(smith, 0x742b1c, 0, 1.69, 0, 0.6, 0.2, 0.59);
part(smith, gold, 0, 0.82, 0.32, 0.58, 0.58, 0.1);
part(smith, gold, 0.55, 1, 0, 0.1, 1, 0.1);
part(smith, stone, 0.55, 1.55, 0, 0.58, 0.28, 0.29);
part(tide, 0x19747a, 0, -0.4, 0, 6, 0.8, 16);
for (let i = 0; i < 23; i++)
  part(tide, "#82dcc6", (i % 5) - 2, 0.01, i * 0.68 - 7.5, 0.3 + rand(), 0.02, 0.05);
const trail = part(hero.root, "#8fffe3", 0, 0.06, -0.55, 0.42, 0.04, 1.15, gem);
trail.visible = false;
let viewTime = 0, dash = 0, recovery = 0, dx = 0, dz = 0;
let hits = 0, victim = null, runeWait = 0;
function updateStory() {
  cage.visible = !save.rescued;
  if (save.rescued) smith.position.set(-1, 0, -3);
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
function workshop() {
  clear();
  $("engraving").textContent = save.win
    ? "A placa está vazia. “De quem é o outro avental?”"
    : "“Nilo gravou estas runas. Escolha uma para sua arma.”";
  $("forge").showModal();
}
function runeHit(m) {
  if (victim !== m) {
    victim = m;
    hits = 0;
  }
  if (!save.rune || ++hits < 3) return;
  hits = 0;
  if (runeWait > 0) return;
  if (save.rune === "Impacto") {
    if (m === guardian) {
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
  if (!running || duo.active || recovery > 0 || viewTime || document.querySelector("dialog[open]")) return;
  const x = stick[0] + Number(!!keys.KeyD) - Number(!!keys.KeyA);
  const z = stick[1] + Number(!!keys.KeyS) - Number(!!keys.KeyW);
  let a = Math.atan2(x, z) + angle;
  if (!x && !z) {
    const [foe, dist] = nearest(hero, mobs);
    a = foe && dist < 4 ? Math.atan2(hero.p.x - foe.p.x, hero.p.z - foe.p.z)
      : hero.root.rotation.y;
  }
  dx = Math.sin(a);
  dz = Math.cos(a);
  target = null;
  dash = 0.22;
  recovery = 3;
}
$("dodge").onclick = dodge;
function dashLabel() {
  const label = recovery > 0 ? Math.ceil(recovery) + " s" : "Esquiva";
  if ($("dodge").textContent !== label) $("dodge").textContent = label;
}
function warning(m) {
  m.wind = 0;
  m.zone = part(m.root, "#ff8454", 0, 0.05, 0, 1.65, 0.025, 1.65, warningRing);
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
];
const encounters = [
  [31, -1, "Cão de lodo", 80, 5],
  [34, 2, "Cão de lodo", 90, null],
  [37, -2, "Lanceiro", 120, 2],
  [40, 1, "Lanceiro", 125, null],
  [43, 0, "Capitão da eclusa", 260, 6],
];
const xp = () =>
  save.duoKills * 30 +
  save.kills * 30 +
  Number(save.win) * 40 +
  save.fallen.length * 60;
const level = () =>
  1 + Number(xp() >= 130) + Number(xp() >= 250) + Number(xp() >= 430);
const coins = () =>
  save.guardians * 300 +
  save.duoKills * 25 +
  save.kills * 25 +
  Number(save.win) * 100 +
  save.fallen.length * 40 -
  save.spent;
const owned = () => [
  0,
  4,
  ...(save.rescued ? [1] : []),
  ...save.fallen.map((i) => encounters[i][4]).filter((i) => i !== null),
  ...(save.fallen.length === 5 ? [3] : []),
  ...(save.guardians ? [7] : []),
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
  plate.material = save.armor === 7 ? violet : save.armor === 5 ? emerald : mats[gold];
}
function showGear() {
  $("loot").textContent = save.guardians ? "Bronze × " + save.guardians + " · Molde da Eclusa" : "";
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
      hits = 0;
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
    warning(m);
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
      ? save.guardians ? "Guardião vencido · Repetir no sino" : "Entre na arena pelo altar ou sino"
      : "Limpe a Várzea · " + save.fallen.length + "/5"
    : save.kills < 3
      ? "Derrote os afogados · " + save.kills + "/3"
      : !save.rescued ? "Solte Iara junto ao guincho"
      : !save.rune ? "Escolha uma runa com Iara na praça" : "Volte ao sino e toque";
  $("use").hidden = save.kills < 3 || (save.win && hero.p.distanceTo(smith.position) > 2.5);
  $("use").textContent = !save.rescued ? "Soltar Iara" : !save.rune || save.win ? "Runas" : "Sino";
  $("rune").textContent = save.rune ? "◇ " + save.rune : "";
  if (save.win && !save.rune) $("goal").textContent = "Visite Iara na praça para obter sua runa";
  $("boss").hidden = true;
  gate.visible = gateReady();
  if (fight.active) { fight.signature=null; bossHud(); }
  $("reset").hidden = !(save.kills || save.win || save.duoKills);
}
function start(reset) {
  if (reset) {
    save = fresh();
    persist();
  }
  updateStory();
  dash = recovery = hits = runeWait = viewTime = 0;
  victim = null;
  trail.visible = false;
  dashLabel();
  for (let m of mobs) scene.remove(m.root);
  mobs.length = 0;
  for (let i = save.kills; i < 3; i++) {
    let m = actor(true);
    m.p.set(12 + i * 3, 0, i - 1);
    warning(m);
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
    save.win && !save.rune ? "Iara espera por você ao lado do sino" : save.win
      ? save.fallen.length === 5
        ? "Atalho para o Guardião junto ao sino"
        : "Cruze as duas pontes até a Várzea"
      : save.kills === 3
        ? save.rescued ? "Volte à praça" : "Liberte Iara depois da ponte"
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
  if (duo.active) {
    leaveDuo("Você voltou ao modo solo.");
    return;
  }
  clear();
  if (fight.active) {
    if (fight.state !== "won" && !confirm("Abandonar a luta e reiniciar o Guardião?")) return;
    exitChamber("");
  }
  running = false;
  $("menu").hidden = false;
  $("hud").hidden = true;
  hero.p.set(0, 0, 0);
  angle = 0.42;
};
function heal() {
  if (duo.active) {
    duo.heal = true;
    return;
  }
  if (save.potions && hero.hp < 100) {
    hero.hp = Math.min(100, hero.hp + 45);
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
  if (duo.active) return;
  if (fight.active) return chamberAction();
  if (byGate() && !nearWorkshop() && save.rune) {
    clear();
    if (confirm("Enfrentar o Guardião? Equipe a Lâmina da Eclusa na mochila e leve poções.")) enterChamber();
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
  if (!confirm("A maré vai baixar e o nome de Nilo será apagado da oficina. Tocar o sino?")) return;
  save.win = true;
  viewTime = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3;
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
  if (!running || e.repeat || $("room").open || $("forge").open || viewTime) return;
  if (duo.active && e.code === "KeyI") return;
  if (e.code === "KeyI") {
    if ($("bag").open) $("bag").close();
    else $("openBag").click();
    return;
  }
  if ($("bag").open) return;
  keys[e.code] = true;
  if (e.key === "Shift") dodge();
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
  if (fight.active) return Math.hypot(x-centerX,z)<7.5 && !pillarAt(x,z);
  return (
    x > -8.5 &&
    x < (save.win ? 45.2 : 22.5) &&
    Math.abs(z) < ((x > 6 && x < 15) || (x > 23 && x < 30) ? 1.75 : 5.2) &&
    Math.hypot(x + 3, z) > 1.95 &&
    (duo.active || (Math.hypot(x - smith.position.x, z - smith.position.z) > (save.rescued ? 0.7 : 1.25))) &&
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
  if (timer < 0 && $("msg").textContent) $("msg").textContent = "";
  let x = stick[0] + +!!keys.KeyD - +!!keys.KeyA,
    z = stick[1] + +!!keys.KeyS - +!!keys.KeyW,
    c = Math.cos(angle),
    s = Math.sin(angle),
    p = hero.p;
  if (!fight.active) {
    const atSmith = nearWorkshop();
    const access = byGate() && !atSmith && save.rune;
    const hidden = save.kills < 3 || (save.win && !atSmith && !access);
    if ($("use").hidden !== hidden) $("use").hidden = hidden;
    const action = access ? "Guardião" : !save.rescued ? "Soltar Iara" : atSmith || !save.rune ? "Runas" : "Sino";
    if ($("use").textContent !== action) $("use").textContent = action;
  }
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
      (hold || keys.Space) &&
      mobs.some((m) => m.hp > 0 && m.p.distanceTo(p) < 2.25)
    ))
      move(hero, target.x - p.x, target.z - p.z, dt * 5, t);
  }
  cool -= dt;
  hero.arm.rotation.y = Math.max(0, cool - 0.12) * 5;
  if (!trail.visible && (hold || keys.Space) && cool <= 0) {
    cool = 0.42;
    let m = mobs
      .filter((a) => a.hp > 0)
      .sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0];
    if (m && m.p.distanceTo(p) < 2.75) {
      hero.root.rotation.y = Math.atan2(m.p.x - p.x, m.p.z - p.z);
      const rear = m === guardian && fight.exposed > 0 &&
        (p.x-m.p.x)*Math.sin(m.root.rotation.y)+(p.z-m.p.z)*Math.cos(m.root.rotation.y)<0;
      m.hp -= Math.floor((gear[save.weapon][2] + (level() - 1) * 2) * (rear ? 1.25 : 1));
      runeHit(m);
      if (m.bar)
        m.bar.scale.x = (1.15 * Math.max(0, m.hp)) / encounters[m.id][3];
      m.body.rotation.x = -0.45;
      if (m.hp <= 0 && m !== guardian) {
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
          say(save.kills === 3 ? "Ponte livre! Solte Iara." : "+25 moedas");
        }
        persist();
        ui();
      }
    }
  }
  if (fight.active) return chamberTick(dt,t);
  for (let m of mobs) {
    if (m.hp <= 0) continue;
    let dist = m.p.distanceTo(p);
    m.cd -= dt;
    m.body.rotation.x *= 0.91;
    if (!m.wind && dist < (m.id === undefined ? 6 : 3.7) && dist > 1.15 && p.x > 5)
      move(m, p.x - m.p.x, p.z - m.p.z, dt * (m.id < 2 ? 3 : 1.85), t);
    if (!m.wind && dist < 1.5 && m.cd <= 0) m.wind = 0.72;
    const strike = m.wind > 0 && m.wind <= dt;
    m.wind = Math.max(0, m.wind - dt);
    m.zone.visible = m.wind > 0;
    if (m.wind) m.arm.rotation.x = -2.3;
    if (strike) {
      m.cd = 0.75;
      m.arm.rotation.x = -1;
      if (trail.visible || dist >= 1.65) continue;
      hero.hp -=
        (m.id === 4 ? 20 : m.id >= 2 ? 13 : 8) - gear[save.armor || 4][2];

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
  let dest = save.rescued && !save.rune ? smith.position :
    mobs.find((m) => m.hp > 0)?.p || (save.rescued ? bell.position : cage.position);
  if (gateReady() && save.rune) dest = p.x < 10 ? bell.position : gate.position;
  arrow.visible = save.fallen.length < 5 || !save.rune || (gateReady() && !save.guardians);
  arrow.position.copy(dest);
  arrow.position.y =
    (save.kills === 3 && !save.win ? 5.3 : 3.2) + Math.sin(t * 3) * 0.13;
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
for (const radius of [2.8, 5.5, 7.85])
  part(chamber, gold, 0, 0, 0, radius, 1, radius,
    new T.RingGeometry(0.984, 1, 64).rotateX(-Math.PI / 2));
for (let i = 0; i < 24; i++) {
  const a = i * Math.PI / 12, rim = group(8 * Math.sin(a), 0, 8 * Math.cos(a), chamber);
  rim.rotation.y = a;
  part(rim, stone, 0, 0.17, 0, 2, 0.45, 0.52);
  part(rim, i % 3 ? gold : seaGreen, 0, 0.43, 0, 0.18, 0.06, 0.55);
}
// Correntes de amarração e quebra-mar ao redor da câmara.
part(chamber,0x123a43,0,-1.45,0,26,0.12,26,circle);
const linkGeo = new T.TorusGeometry(0.34,0.085,5,10);
for (let i=0;i<8;i++) {
  const mooring=group(0,0,0,chamber);
  mooring.rotation.y=(i+0.5)*Math.PI/4;
  pillar(mooring,0,11,1.85);
  part(mooring,gold,0,1.98,11,0.58,0.18,0.58,round);
  part(mooring,seaGreen,0,2.45,11,0.23,0.64,0.23,gem);
  for (let j=0;j<5;j++) {
    const chain=part(mooring,j%2 ? gold : edge,0,0.2+j*j*0.05,8.36+j*0.57,0.72,1.35,1,linkGeo);
    chain.rotation.set(Math.PI/2-0.12*j,0,0);
    if (j%2) chain.rotateY(Math.PI/2);
  }
  for (let j=0;j<3;j++)
    part(mooring,0x287074,j*1.3-1,-1.37,9.4+j*1.1,1.35,0.04,0.09);
}
const columns = [[0,-4],[-3.3,2.2],[3.3,2.2]].map(([x,z]) => {
  const g = group(x,0,z,chamber);
  pillar(g,0,0,2);
  part(g,gold,0,1.5,0,0.92,0.16,0.92);
  return g;
});
const valves = [-6.4,6.4].map(x => {
  const g = group(x,0,0,chamber);
  part(g,stone,0,0.48,0,0.33,1,0.33,round);
  part(g,seaGreen,0,1.14,0,0.62,0.62,0.62,new T.TorusGeometry(1,0.13,6,14));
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
  return save.win && save.fallen.length===5 && !duo.active && !fight.active;
}
function byGate() {
  return gateReady() && (hero.p.distanceTo(gate.position)<3 || hero.p.distanceTo(bell.position)<3.5);
}
function resetMotion() {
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
function defeatGuardian() {
  if (fight.state==="won") return;
  setBossState("won",0);
  guardian.root.visible=flood.visible=false;
  altar.visible=true;
  save.guardians++;
  persist();
  ui();
  say("Vitória · +300 moedas · +1 bronze · Confira a mochila");
}
function hurtHero(damage) {
  if (fight.shield>0 || (damage!==5 && trail.visible)) return;
  hero.hp -= damage===5 ? damage : damage-gear[save.armor||4][2];
  if (hero.hp<=0) {
    if (!fight.revive) return exitChamber("A eclusa se fechou. Tente novamente junto ao sino.");
    fight.revive=false;
    fight.shield=2;
    hero.hp=50;
    say("Último fôlego · 50 PV · proteção por 2 s");
  }
  ui();
}
function closeValve() {
  return fight.wet && valves.find(g=>Math.hypot(hero.p.x-centerX-g.position.x,hero.p.z)<1.9);
}
function chamberAction() {
  if (fight.state==="won") {
    if (hero.p.distanceTo(chamber.position)<2.4) exitChamber("Vitória registrada · Veja a mochila");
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
  $("chapter").textContent=won ? "◆ ECLUSA LIBERTA" : "◆ GUARDIÃO · FASE "+fight.phase;
  $("goal").textContent=won ? "Volte pelo altar central" :
    fight.turn ? "Girando válvula…" : fight.wet ? "Gire uma válvula lateral" :
    fight.exposed>0 ? "Costas expostas · +25%" :
    fight.phase===2 ? "Maré em "+Math.ceil(fight.rise)+" s" :
    fight.phase===3 ? "Atraia a carga até um pilar" : "Evite a varredura";
  $("boss").hidden=won;
  $("boss").value=Math.max(0,guardian.hp);
  $("use").hidden=!(won || closeValve());
  $("use").textContent=won ? "Voltar" : "Válvula";
}
function chamberTick(dt,t) {
  const f=fight, p=hero.p, b=bossPos;
  if (guardian.hp<=0) {
    defeatGuardian();
    arrow.visible=true;
    arrow.position.set(centerX,2.1+0.2*Math.sin(t*4),0);
    return;
  }
  f.shield=Math.max(0,f.shield-dt);
  f.exposed=Math.max(0,f.exposed-dt);
  const phase=guardian.hp<=1800 ? 3 : guardian.hp<=3900 ? 2 : 1;
  if (phase!==f.phase) {
    f.phase=phase;
    f.wet=flood.visible=false;
    f.turn=f.exposed=0;
    setBossState("hunt",1.2);
    say(phase===2 ? "A maré sobe a cada 25 s" : "Proteja-se atrás dos pilares");
  }
  if (phase===2) {
    if (!f.wet && (f.rise-=dt)<=0) {
      f.wet=flood.visible=true;
      f.pulse=2;
    }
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
      hurtHero(5);
      if (!f.active) return;
    }
  }
  bossHud();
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
    fan.material.opacity=0.43+0.18*Math.cos(f.time*10);
    if (f.time>0) return;
    if (phase===3) setBossState("charge",2);
    else {
      setBossState("rest",2);
      guardian.arm.rotation.x=1.2;
      if (dist<=3.5 && (p.x-b.x)*f.x+(p.z-b.z)*f.z>=0) hurtHero(22);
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
    if (!f.hit && b.distanceTo(p)<1.2) {
      f.hit=true;
      hurtHero(28);
    }
  }
}

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
let last = 0;
function frame(ms) {
  let t = ms / 1000,
    dt = Math.min(0.05, t - last);
  last = t;
  lock.rotation.y = t * 3;
  if (viewTime > 0 && running && !duo.active && !$("room").open && !$("bag").open) {
    viewTime = Math.max(0, viewTime - dt);
    tide.position.y = -0.97 + 1.66 * Math.min(1, viewTime / 2);
    arrow.visible = false;
    clear();
  } else if (duo.active) duoFrame(dt, t);
  else if (running && !$("bag").open && !$("room").open) tick(dt, t);
  else arrow.visible = false;
  let aspect = innerWidth / innerHeight,
    h = fight.active ? Math.max(8.2, 8.8 / aspect) : running ? Math.max(6, 5 / aspect) : Math.max(5, 4 / aspect);
  cam.left = -h * aspect;
  cam.right = h * aspect;
  cam.top = h;
  cam.bottom = -h;
  cam.updateProjectionMatrix();
  let center = running
    ? hero.p.clone()
    : new T.Vector3(aspect > 1 ? -5.4 : -2, 1, 0);
  if (fight.active) center.set(centerX, 0.6, 0);
  if (viewTime && running && !duo.active)
    center.lerp(tide.position, Math.min(1, (3 - viewTime) * 2, viewTime * 2));
  cam.position
    .set(30 * Math.sin(angle), running ? 29 : 16, 30 * Math.cos(angle))
    .add(center);
  cam.lookAt(center);
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// CP03. One browser simulates the expedition. The other sends controls only.
const duo = { active: false },
  protocol = "SDA3",
  hint = $("hint").textContent;
let link = null;
function statusText(s) {
  $("status").textContent = s;
}
function disposeLink() {
  const old = link;
  link = null;
  if (!old) return;
  clearTimeout(old.expiry);
  clearInterval(old.watch);
  old.dc?.close();
  old.pc.close();
}
function resetRoom(msg = "Escolham quem vai hospedar a sala.") {
  disposeLink();
  $("choices").hidden = false;
  $("inbox").hidden = $("outbox").hidden = true;
  $("incoming").value = $("out").value = "";
  $("applyCode").disabled = false;
  $("copyCode").textContent = "Copiar código";
  statusText(msg);
}
$("party").onclick = $("group").onclick = () => {
  clear();
  resetRoom();
  $("room").showModal();
};
$("cancelRoom").onclick = () => $("room").close();
$("room").onclose = () => {
  if (!duo.active) disposeLink();
};
$("copyCode").onclick = async () => {
  $("out").select();
  try {
    await navigator.clipboard.writeText($("out").value);
    $("copyCode").textContent = "Código copiado";
  } catch {
    statusText("Selecione o código acima e use a opção Copiar do navegador.");
  }
};
function failLink(l, msg) {
  if (l !== link) return;
  if (duo.active) leaveDuo(msg);
  else resetRoom(msg);
}
function createLink(host) {
  if (!window.RTCPeerConnection) {
    statusText("Este navegador não oferece WebRTC. Use o modo solo.");
    return;
  }
  const pc = new RTCPeerConnection({
    iceServers: $("stun").checked
      ? [{ urls: "stun:stun.l.google.com:19302" }]
      : [],
  });
  const l = (link = {
    pc,
    host,
    nonce: Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
    expires: Date.now() + 300000,
  });
  $("choices").hidden = true;
  l.expiry = setTimeout(
    () => failLink(l, "Convite expirado. Gere outro código."),
    300000,
  );
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "failed")
      failLink(l, "Não foi possível manter a conexão direta.");
  };
  return l;
}
async function makeCode(l) {
  const pc = l.pc;
  await pc.setLocalDescription(
    l.host ? await pc.createOffer() : await pc.createAnswer(),
  );
  if (pc.iceGatheringState !== "complete")
    await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timeout);
        pc.removeEventListener("icegatheringstatechange", change);
        resolve();
      };
      const change = () => {
        if (pc.iceGatheringState === "complete") finish();
      };
      const timeout = setTimeout(finish, 8500);
      pc.addEventListener("icegatheringstatechange", change);
    });
  if (l !== link || duo.active) return;
  const { type, sdp } = pc.localDescription;
  if (!sdp.includes("a=candidate:"))
    return failLink(
      l,
      "Nenhuma rota de rede disponível. Confira a conexão, ative STUN ou volte ao solo.",
    );
  $("out").value =
    protocol +
    "." +
    btoa(JSON.stringify({ type, sdp, nonce: l.nonce, expires: l.expires }));
  $("outbox").hidden = false;
  $("inbox").hidden = !l.host;
  $("incoming").placeholder = "Cole a resposta do amigo";
  $("applyCode").textContent = "Confirmar resposta";
  statusText(
    l.host
      ? "1. Envie o convite ao amigo. 2. Cole a resposta dele no último campo."
      : "Envie sua resposta ao anfitrião e mantenha esta tela aberta.",
  );
}
$("host").onclick = async () => {
  const l = createLink(true);
  if (!l) return;
  statusText("Preparando convite…");
  try {
    bindChannel(l, l.pc.createDataChannel(protocol));
    await makeCode(l);
  } catch {
    failLink(l, "Falha ao criar convite. Confira a rede e tente novamente.");
  }
};
$("join").onclick = () => {
  const l = createLink(false);
  if (!l) return;
  l.pc.ondatachannel = (e) => {
    if (l.dc || e.channel.label !== protocol) {
      e.channel.close();
      return;
    }
    bindChannel(l, e.channel);
  };
  $("inbox").hidden = false;
  $("incoming").placeholder = "Cole o convite do anfitrião";
  $("applyCode").textContent = "Gerar resposta";
  statusText("Cole o convite recebido e devolva o código de resposta.");
};
$("applyCode").onclick = async () => {
  const l = link;
  if (!l || duo.active) return;
  let data;
  try {
    const raw = $("incoming").value.replace(/\s/g, "");
    if (!raw.startsWith(protocol + ".")) throw Error();
    data = JSON.parse(atob(raw.slice(protocol.length + 1)));
    if (
      data.type !== (l.host ? "answer" : "offer") ||
      typeof data.sdp !== "string" ||
      typeof data.nonce !== "string" ||
      (l.host && data.nonce !== l.nonce) ||
      !data.sdp.includes("m=application") ||
      data.sdp.match(/^m=(?!application)/m) ||
      !Number.isFinite(data.expires) ||
      data.expires < Date.now() ||
      data.expires > Date.now() + 320000
    )
      throw Error();
  } catch {
    statusText(
      "Código inválido, expirado ou de outra versão. Confira e cole novamente.",
    );
    return;
  }
  $("applyCode").disabled = true;
  statusText("Conectando…");
  try {
    await l.pc.setRemoteDescription({ type: data.type, sdp: data.sdp });
    if (l !== link) return;
    if (!l.host) {
      l.nonce = data.nonce;
      l.expires = data.expires;
      await makeCode(l);
    } else if (!duo.active) {
      clearTimeout(l.expiry);
      l.expiry = setTimeout(
        () =>
          failLink(
            l,
            "Sem conexão em 30 segundos. Tente inverter o anfitrião.",
          ),
        30000,
      );
    }
  } catch {
    failLink(l, "Não foi possível abrir esta sala. Gere um novo convite.");
  }
};
function sendPacket(packet) {
  const dc = link?.dc;
  if (dc?.readyState === "open" && dc.bufferedAmount < 32768)
    dc.send(JSON.stringify(packet));
}
function bindChannel(l, dc) {
  l.dc = dc;
  dc.onclose = () => failLink(l, "Conexão encerrada. Você voltou ao solo.");
  dc.onerror = () => failLink(l, "Falha no canal da dupla.");
  dc.onopen = () => {
    if (l !== link) return;
    clearTimeout(l.expiry);
    l.last = performance.now();
    l.watch = setInterval(() => {
      if (performance.now() - l.last > 30000)
        failLink(l, "A dupla ficou sem conexão.");
    }, 2000);
    beginDuo(l);
  };
  dc.onmessage = (e) => {
    if (
      l !== link ||
      !duo.active ||
      typeof e.data !== "string" ||
      e.data.length > 2048
    )
      return;
    try {
      const data = JSON.parse(e.data);
      if (l.host) {
        if (!numbers(data, 4, 1)) return;
        duo.input = data;
        if (data[3]) duo.remoteHeal = true;
      } else if (!receiveState(data)) return;
      l.last = performance.now();
    } catch {}
  };
}
function numbers(a, len, max) {
  return (
    Array.isArray(a) &&
    a.length === len &&
    a.every((v) => Number.isFinite(v) && Math.abs(v) <= max)
  );
}
function beginDuo(l) {
  clear();
  Object.assign(duo, {
    active: true,
    host: l.host,
    paid: 0,
    input: [0, 0, 0, 0],
    heal: false,
    remoteHeal: false,
    elapsed: 0,
    step: 0,
    received: null,
  });
  $("room").close();
  if (!running) start(false);
  duo.old = {
    position: hero.p.clone(),
    hp: hero.hp,
    heading: hero.root.rotation.y,
  };
  for (const m of mobs) m.root.visible = false;
  const friend = actor();
  part(friend.body, "#6affea", 0, 2.55, 0, 0.18, 0.32, 0.18, gem);
  friend.arm.children[1].material = emerald;
  duo.friend = friend;
  duo.players = l.host ? [hero, friend] : [friend, hero];
  duo.players.forEach((a, i) => {
    a.p.set(5, 0, i ? 0.75 : -0.75);
    a.hp = 100;
    a.cd = a.rest = 0;
    a.root.rotation.y = Math.PI / 2;
  });
  duo.foes = [10, 14, 19].map((x, i) => {
    const a = actor(true);
    a.p.set(x, 0, 0);
    a.hp = a.max = 100 + i * 50;
    if (i === 2) {
      a.root.scale.setScalar(1.32);
      part(a.body, gold, 0, 2, 0.02, 0.51, 0.22, 0.51, round);
    }
    a.bar = part(a.root, "#ff714c", 0, 2.5, 0, 1.1, 0.08, 0.09);
    return a;
  });
  $("menu").hidden = true;
  $("group").hidden = $("openBag").hidden = $("use").hidden = true;
  $("dodge").hidden = $("rune").hidden = true;
  cage.visible = smith.visible = trail.visible = false;
  $("home").textContent = "Sair da dupla";
  $("hint").textContent = "WASD ou clique · Espaço ataca · Q cura · R gira";
  $("ally").hidden = false;
  duoHud();
  say("Dupla conectada! Siga a ponte com seu aliado.");
}
function leaveDuo(msg) {
  if (!duo.active) return;
  duo.active = false;
  disposeLink();
  clear();
  scene.remove(duo.friend.root, ...duo.foes.map((a) => a.root));
  for (const m of mobs) m.root.visible = m.hp > 0;
  hero.p.copy(duo.old.position);
  hero.hp = duo.old.hp;
  hero.root.rotation.y = duo.old.heading;
  hero.arm.rotation.y = 0;
  $("dodge").hidden = $("rune").hidden = false;
  smith.visible = true;
  updateStory();
  $("home").textContent = "☰";
  $("group").hidden = $("openBag").hidden = false;
  $("ally").hidden = true;
  $("hint").textContent = hint;
  ui();
  say(msg);
}
function duoHud() {
  ui();
  $("use").hidden = true;
  $("chapter").textContent =
    duo.paid === 3 ? "◆ PONTE PROTEGIDA" : "◆ A GUARDA DA PONTE";
  $("goal").textContent =
    duo.paid === 3
      ? "Use Sair da dupla · +90 XP · +75 moedas"
      : "Sentinelas · " + duo.paid + "/3";
  $("ally").textContent =
    (duo.host ? "Anfitrião" : "Visitante") +
    " · Aliado " +
    duo.friend.hp +
    " PV";
  $("heal").textContent =
    hero.rest > 0 ? "Cura " + Math.ceil(hero.rest) + "s" : "Curar";
}
function rewardDuo() {
  const count = duo.foes.filter((m) => m.hp <= 0).length;
  if (count <= duo.paid) return;
  save.duoKills += count - duo.paid;
  duo.paid = count;
  if (duo.host) sendPacket(packState());
  say(
    count === 3
      ? "Ponte protegida! Recompensas na sua campanha."
      : "+30 XP · +25 moedas para cada jogador",
  );
  persist();
}
function controls() {
  const x = stick[0] + Number(!!keys.KeyD) - Number(!!keys.KeyA),
    z = stick[1] + Number(!!keys.KeyS) - Number(!!keys.KeyW);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  let dx = x * c + z * s,
    dz = z * c - x * s;
  const attack = Number(!!(hold || keys.Space));
  if (x || z) target = null;
  else if (target) {
    if (hero.p.distanceTo(target) < 0.24) target = null;
    else if (
      !attack ||
      !duo.foes.some((a) => a.hp > 0 && a.p.distanceTo(hero.p) < 2.25)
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
    if (o.hp > 0 && dist < d) {
      b = o;
      d = dist;
    }
  }
  return [b, d];
}
function simulateDuo(dt, t) {
  const input = controls();
  const other = performance.now() - link.last < 600 ? duo.input : [0, 0, 0, 0];
  for (const [i, a] of duo.players.entries()) {
    const [x, z, attack] = i ? other : input;
    move(a, x, z, dt * 5, t);
    a.p.x = Math.min(22, a.p.x);
    a.cd = Math.max(0, a.cd - dt);
    a.rest = Math.max(0, a.rest - dt);
    if ((i ? duo.remoteHeal : duo.heal) && a.rest === 0 && a.hp < 100) {
      a.rest = 8;
      a.hp = Math.min(100, a.hp + 40);
    }
    if (attack && a.cd === 0) {
      a.cd = 0.42;
      const [m, d] = nearest(a, duo.foes);
      if (d < 2.75) {
        a.root.rotation.y = Math.atan2(m.p.x - a.p.x, m.p.z - a.p.z);
        m.hp = Math.max(0, m.hp - 25);
      }
    }
  }
  duo.heal = duo.remoteHeal = false;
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
function receiveState(data) {
  if (
    !Array.isArray(data) ||
    data.length !== 5 ||
    !data.every(
      (v, i) =>
        numbers(v, 6, 200) &&
        v[0] >= -9 &&
        v[0] <= 23 &&
        Math.abs(v[1]) <= 6 &&
        Number.isInteger(v[3]) &&
        v[3] >= 0 &&
        v[3] <= (i < 2 ? 100 : duo.foes[i - 2].max),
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
  if (timer <= 0) $("msg").textContent = "";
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
    sendPacket(duo.host ? packState() : controls());
    if (!duo.host) duo.heal = false;
    duoHud();
  }
  for (const a of duo.players) a.arm.rotation.y = Math.max(0, a.cd - 0.12) * 5;
  for (const m of duo.foes) {
    m.root.visible = m.hp > 0;
    m.bar.scale.x = (1.1 * m.hp) / m.max;
    m.arm.rotation.x = -Math.max(0, m.cd - 0.8) * 3;
  }
  const [dest, d] = nearest(hero, duo.foes);
  arrow.visible = !!dest;
  if (dest) {
    arrow.position.copy(dest.p).sub(hero.p).clampLength(0, 3).add(hero.p);
    arrow.position.y = (d > 3 ? 1.35 : 3.9) + Math.sin(t * 3) * 0.12;
  }
}

ui();
