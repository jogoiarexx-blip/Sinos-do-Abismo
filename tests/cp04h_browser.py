"""Two approaches, live attacks, payout and reloading on both renderers."""
from cp04e import CLOCK, partial, Path, Thread, ThreadingHTTPServer, SimpleHTTPRequestHandler, sync_playwright, os

with ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    for flat in [True,False]:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--disable-webgl" if flat else "--enable-unsafe-swiftshader"])
        page=browser.new_page(viewport={"width":1024,"height":600},has_touch=flat)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.add_init_script(CLOCK)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        ev=page.evaluate
        ev("""Object.assign(save,{kills:3,win:true,rescued:true,rune:"Impacto",fallen:[0,1,2,3,4],weapon:3,armor:6});persist();start(false);advance(2)""")
        before=ev("[coins(),campaignProgress().xp]")
        assert ev("!grotto && !valid(37,10,hero)")
        ev("hero.p.set(32.5,0,4);advance(2)")
        assert ev("grotto.visible && mobs.length===3")
        page.keyboard.down("Space")
        def walk(x,z,n):
            ev("([x,z,n])=>{target=new T.Vector3(x,0,z);advance(n)}",[x,z,n])
            print(ev("[hero.p,hero.hp,save.caveMask,mobs.map(m=>m.hp)]"))
        walk(32.5,11,90)
        assert ev("save.caveMask===1")
        walk(32.5,4,45)
        walk(42.5,4,55)
        walk(42.5,11,95)
        assert ev("save.caveMask===3")
        walk(42.5,16,35)
        walk(37.5,18,24)
        if not flat:
            print(ev("[renderer.info.render.calls,renderer.info.memory.textures]"))
            assert ev("renderer.info.render.calls<=150 && renderer.info.memory.textures<=2")
            if os.getenv("SHOT"):page.screenshot(path=os.getenv("SHOT"))
        ev("advance(180)")
        assert ev("save.caveMask===7 && save.fallen.length===5 && gateReady()")
        page.keyboard.up("Space")
        page.reload()
        ev("start(false);hero.p.set(42.5,0,11);advance(2)")
        assert ev("[coins(),campaignProgress().xp,mobs.length]")==[before[0]+300,before[1]+280,0]
        page.click("#route")
        ev("advance(70)")
        assert ev("hero.p.z<5.2")
        assert not errors,errors
        print("OK",flat)
        browser.close()
    server.shutdown()
