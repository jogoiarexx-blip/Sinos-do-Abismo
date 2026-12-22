"""Navigate the new plaza and buy/rest, with both renderers and controls."""
import os
from functools import partial
from pathlib import Path
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from cp04e import CLOCK

root=Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    for flat in (True,False):
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--disable-webgl" if flat else "--enable-unsafe-swiftshader"])
        page=browser.new_page(viewport={"width":1280,"height":720} if not flat else {"width":844,"height":390},has_touch=flat,is_mobile=flat)
        errors=[]
        page.on("pageerror",lambda exc:errors.append(str(exc)))
        page.add_init_script(CLOCK)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        ev=page.evaluate
        assert ev("!!renderer.compat")==flat
        # Existing saved funds / injury fixture, all navigation and purchases use UI.
        ev("save.duoKills=8; persist()")
        page.click("#play");ev("advance(1)")
        def step(n=1):ev("n=>advance(n)",n)
        def travel(x,z):
            px,py=ev("""([x,z])=>{const v=new T.Vector3(x,0,z).project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}""",[x,z])
            assert 0<px<page.viewport_size["width"] and 0<py<page.viewport_size["height"],(px,py)
            (page.touchscreen.tap if flat else page.mouse.click)(px,py)
            step(35)
            assert ev("([x,z])=>Math.hypot(hero.p.x-x,hero.p.z-z)<.4",[x,z]),ev("[hero.p,target]")
        travel(0,3.4);travel(0,7.6);travel(-3.3,9.0);travel(-5.5,9.3)
        assert ev("townVendor()?.id")== "alquimista"
        assert ev("!valid(0,9,mobs[0]) && valid(0,9,hero)")
        if not flat:
            print("Draw calls e texturas na praça:",ev("[renderer.info.render.calls,renderer.info.memory.textures]"))
            assert ev("renderer.info.render.calls<=150 && renderer.info.memory.textures<=2")
            if os.environ.get("SCREENSHOT"):page.screenshot(path=os.environ["SCREENSHOT"])
        page.click("#use");page.click("#townThree")
        assert ev("coins()===110 && save.potions===6")
        page.click("#townOne")
        assert ev("coins()===80 && save.potions===7")
        assert page.locator("#townThree").is_disabled()
        page.click("#townClose");step()
        travel(-2.1,9.2);travel(1.3,9.2);travel(3.6,10.1);travel(3.6,12.1)
        ev("hero.hp=65;ui()");step()
        assert ev("townVendor()?.id")=="estalagem"
        page.click("#use");page.click("#townRest")
        assert ev("hero.hp===100 && coins()===60 && save.potions===7")
        assert page.locator("#townRest").is_disabled()
        page.click("#townClose");step()
        travel(3.6,9.0)
        assert ev("townVendor()?.id")=="guarda"
        page.click("#use")
        assert page.locator("#townTitle").inner_text().startswith("Dário")
        page.click("#townClose")
        # Follow original mission from district back toward the bridge.
        step();page.click("#route");step(60)
        assert ev("hero.p.z<5.3"),ev("[hero.p,guide,target]")
        page.reload();step()
        assert ev("save.potions===7 && coins()===60")
        assert not errors,errors
        print("Praça, lojas, descanso, guarda, retorno e save OK", "2D toque" if flat else "3D mouse")
        browser.close()
    server.shutdown()
