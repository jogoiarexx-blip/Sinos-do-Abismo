"""Campanha solo das quatro classes com Chromium e Playwright.
Prepara um save anterior à Eclusa. Depois usa os controles normais com o
relógio acelerado de CP04E, sem editar a luta, o saque ou a posição dos atores.
Execute com WEBGL=1 para testar a cena em 3D e ROLE=0..3 para uma classe.
"""
from cp04e import CLOCK, Path, partial, ThreadingHTTPServer, Thread, sync_playwright, os
from cp04d import GameFiles


def journey(browser, url, role):
    errors=[]
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True)
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.on("dialog",lambda d:d.accept())
    page.set_default_timeout(5500)
    page.add_init_script(CLOCK)
    page.goto(url)
    read=page.evaluate
    step=lambda n=1:read("n=>advance(n)",n)
    def shot(name):
        if os.getenv("SHOTS"):
            page.screenshot(path="/tmp/cp6-"+str(role)+name+".jpg")
    def press(id):
        page.tap("#"+id)
        step()
    def walk(key,n):
        page.keyboard.down(key)
        step(n)
        page.keyboard.up(key)
    def aim(x,z):
        v=read("""([x,z])=>{const p=new T.Vector3(x,0,z).project(cam);
             return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]}""",[x,z])
        page.touchscreen.tap(*v)
    def state():
        return read("""[hero.p,hero.hp,hero.focus,continuous,save.potions,save.path,
          $("goal").textContent,$("action").textContent,fight.state,guardian.hp,
          Grove.targets().map(m=>[m.i,m.hp,m.p.x,m.p.z]),document.querySelector("dialog[open]")?.id]""")
    def attack():
        if read("hero.hp<=54 && save.potions>0"):page.keyboard.press("q")
        if read("hero.focus===4"):page.keyboard.press("f")
    try:
        read("""()=>{
          Object.assign(save,{kills:3,rescued:true,rune:"Impacto",win:true,fallen:[0,1,2,3,4],
            weapon:3,armor:6,potions:10,spent:210});persist();
          localStorage.setItem(prefKey,JSON.stringify({autoStrike:true,mute:true}));
        }""")
        page.reload()
        step()
        assert not page.is_visible("#pomar")
        press("menuRole")
        press("class"+str(role))
        shot("classes")
        press("roleSave")
        press("play")
        assert read("hero.role") == role
        press("use")
        assert read("fight.active")
        press("strike")
        stages=set()
        for i in range(180):
            phase,bx,bz,dist,done=read("[fight.phase,bossPos.x,bossPos.z,hero.p.distanceTo(bossPos),!!save.pending]")
            stages.add(phase)
            if done:break
            if dist>2.65:aim(bx,bz)
            attack()
            step(13)
        assert stages=={1,2,3} and read("save.guardians===1 && !!save.pending"),state()
        aim(66,0)
        step(60)
        press("use")
        press("extract")
        press("later")
        assert read("campaignProgress().level>=16 && save.fragments===1")
        print("Guardião OK",role)
        page.reload()
        step()
        press("pomar")
        assert read("Grove.active && !Grove.arena && !valid(167,0,hero)")
        shot("inicio")
        press("strike")
        walk("d",33)
        step(87)
        assert read("save.path.mask===3"),state()
        press("use")
        step(25)
        assert read("valid(167,0,hero) && save.path.bell")
        walk("d",31)
        shot("ponte")
        walk("d",23)
        step(58)
        walk("d",15)
        step(87)
        walk("d",17)
        step(88)
        if read("hero.p.x<181.1"):walk("d",7)
        assert read("save.path.mask===63"),state()
        if role==0:
            for w,h in [(320,540),(360,740),(660,360),(1280,720),(844,390)]:
                page.set_viewport_size(dict(width=w,height=h))
                step()
                assert read("""()=>{
                  const a=$("technique").getBoundingClientRect();
                  return ["openBag","use","heal","strike","dodge"].every(id=>{
                    const b=$(id).getBoundingClientRect();
                    return b.right<=a.left||b.left>=a.right||b.top>=a.bottom||b.bottom<=a.top;
                  });
                }"""),(w,h)
        press("use")
        assert read("Grove.arena"),state()
        press("strike")
        stages=set()
        peak=0
        for i in range(120):
            if read("save.path.wins>0"):break
            peak=max(peak,read("renderer.info.render.calls"))
            stage=read("$('chapter').textContent")
            if stage not in stages:shot("viuva"+str(len(stages)))
            stages.add(stage)
            attack()
            step(10)
        assert len(stages)==3 and read("save.path.wins===1 && campaignProgress().level>=30"),state()
        if not read("renderer.compat"):
            tex=read("renderer.info.memory.textures")
            assert 0<peak<=150 and tex==2
            print("Amostras durante a luta",peak,tex)
        press("use")
        assert read("!Grove.active && !fight.active")
        press("openBag")
        page.get_by_text("Presa da Viúva",exact=False).filter(visible=True).first.tap()
        assert read("save.path.relic===2")
        press("bagRole")
        page.locator("#specList button").first.tap()
        press("roleSave")
        assert read("hero.spec===1")
        page.reload()
        step()
        assert read("[save.path.wins,save.path.specs[save.path.role],save.path.relic,Paths.fiber(save.path)]")==[1,1,2,9]
        press("pomar")
        assert read("Grove.targets().every(m=>!m.hp) && save.path.until>Date.now()")
        press("home")
        assert read("!Grove.active && hero.p.x===0")
        counts=read("resources.counts()")
        press("voyage")
        assert read("Grove.active && hero.p.x>170") and read("resources.counts()")==counts
        press("home")
        assert not errors,errors
        print("Pomar, Viúva, amuleto, especialização e gravação OK",role)
    except Exception:
        print("Erros",role,errors[:5],state())
        shot("erro")
        raise
    finally:
        page.close()


if __name__=="__main__":
    root=Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1",0),partial(GameFiles,directory=str(root))) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),
            args=["--enable-unsafe-swiftshader" if os.getenv("WEBGL") else "--disable-webgl"])
        try:
            for i in range(4):
                if "ROLE" not in os.environ or str(i)==os.environ["ROLE"]:
                    journey(browser,f"http://127.0.0.1:{server.server_port}/",i)
        finally:
            browser.close()
