"""Percurso sem som por toque ou teclado, desde uma gravação vazia.

Execute python tests/cp04e.py com Playwright e Chromium. CHROMIUM é opcional.
O relógio avança em passos de 50 ms, desenhando o último quadro de cada lote.
A automação só lê a simulação. Todas as ações do jogador passam pela interface.
"""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


CLOCK = """
const schedule = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = f => f.name==="frame" ? (window.playFrame=f,1) : schedule(f);
let ms=0;
window.advance = n => {
  const paint=renderer.render;
  try {
    renderer.render=()=>{};
    for(let i=1;i<n;i++) playFrame(ms+=50);
  } finally {renderer.render=paint;}
  playFrame(ms+=50);
};
"""


def play(browser, url, touch, flat):
    page = browser.new_page(
        viewport=dict(width=844, height=390) if touch else dict(width=1280, height=720),
        has_touch=touch, is_mobile=touch,
    )
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("dialog", lambda d: d.accept())
    page.add_init_script(CLOCK)
    page.goto(url)
    read = page.evaluate
    assert read("!!renderer.compat") == flat
    step = lambda n=1: read("n=>advance(n)", n)
    keys = {"use": "e", "heal": "q", "openBag": "i", "close": "i",
            "strike": "Space", "inPrefs": "p", "rotate": "r"}
    def press(item):
        assert page.is_visible("#"+item), (item, read('[hero.p,save,fight.state,$("goal").textContent]'))
        if not touch and item in keys:
            page.keyboard.press(keys[item])
        elif touch:
            page.tap("#"+item)
        else:
            page.click("#"+item)
        step()

    def aim(x, z):
        px, py = read("""([x,z])=>{
          const v=new T.Vector3(x,0,z).project(cam);
          return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
        }""", [x,z])
        (page.touchscreen.tap if touch else page.mouse.click)(px,py)

    def heal():
        if read("hero.hp<=56 && save.potions>0"):
            press("heal")

    def travel():
        press("route")
        for _ in range(12):
            step(20)
            if not read("!!guide"):
                return
        raise AssertionError(read("[hero.p,guide,save]"))

    def clear_road(goal):
        press("strike")
        assert read("continuous")
        for _ in range(44):
            if read(goal):
                return
            if read("!guide && !$('route').hidden"):
                press("route")
            step(20)
            heal()
        raise AssertionError(read("[hero.p,guide,save]"))

    step()
    press("openPrefs")
    press("mute")
    press("calm")
    press("leavePrefs")
    press("play")
    assert not page.is_visible("#use")
    press("strike")
    assert read("cool>0 && !hold")
    press("inPrefs")
    press("autoStrike")
    press("leavePrefs")
    if not touch:
        page.keyboard.down("d")
        step(5)
        page.keyboard.up("d")
        assert read("hero.p.x>0")
    clear_road("save.kills===3")
    if not page.is_visible("#use"):
        travel()
    press("use")
    assert read("save.rescued")
    travel()
    press("use")
    press("impact")
    if not read('document.getElementById("action").textContent==="Tocar sino" && !$("use").hidden'):
        travel()
    press("use")
    assert read("save.win && !chime")
    clear_road("save.fallen.length===5")
    press("openBag")
    assert page.is_visible("#gearNote")
    for name in ("Lâmina da Eclusa", "Couraça do capitão"):
        item = page.get_by_text("Equipar · "+name)
        item.tap() if touch else item.click()
    for _ in range(7):
        press("buy")
    press("close")
    if not page.is_visible("#use"):
        travel()
    press("use")
    assert read("fight.active && save.weapon===3 && save.armor===6")
    print("Ponte, Iara, sino, Várzea e equipamento OK")
    press("strike")
    phases = set()
    drained = warned = False
    for _ in range(330):
        phase, life, wet, state, cue = read('[fight.phase,guardian.hp,fight.wet,fight.state,$("alertText").textContent]')
        phases.add(phase)
        if state == "won":
            break
        assert read("fight.active"), (phase, life)
        warned |= "Varredura" in cue
        if phase == 2 and not drained:
            if read("continuous"):
                press("strike")
                aim(66, 0)
                step(26)
                aim(59.6, 0)
                step(28)
            if wet:
                press("use")
                step(14)
                assert read("!fight.wet && fight.exposed>0")
                drained = True
                press("strike")
        if phase == 3 and state == "rest" and read("hero.p.distanceTo(bossPos)>2.5"):
            aim(*read("[bossPos.x,bossPos.z]"))
        step(10)
        heal()
    assert phases == {1,2,3} and drained and warned and read("!!save.pending"), read("[fight,guardian.hp,hero.p,bossPos]")
    print("Guardião, avisos, maré e válvula OK")
    aim(66,0)
    step(40)
    press("use")
    press("explore")
    aim(114,0)
    step(65)
    press("use")
    assert read('$("listen").disabled && $("listen").textContent.includes("batidas leves")')
    press("continueEcho")
    heal()
    aim(98,0)
    step(68)
    press("use")
    press("extract")
    press("deliver")
    press("temper")
    page.reload()
    step()
    assert read("save.tempered && save.memory && save.contract && !save.pending && save.fragments===0 && save.guardians===1")
    assert read("options.mute && options.autoStrike && options.calm && !chime")
    assert not errors, errors
    print("Galeria, extração, oficina e gravação OK", "toque" if touch else "teclado", "2D" if flat else "3D")
    page.close()


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as runner:
        Thread(target=server.serve_forever, daemon=True).start()
        for flat in (True, False):
            browser = runner.chromium.launch(
                executable_path=os.environ.get("CHROMIUM"),
                args=["--disable-webgl" if flat else "--enable-unsafe-swiftshader"],
            )
            for touch in (True, False):
                play(browser, f"http://127.0.0.1:{server.server_port}/", touch, flat)
            browser.close()
        server.shutdown()
