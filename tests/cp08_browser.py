"""Um perfil CP07 independente por classe. Após a migração só usamos os controles.
CHROMIUM aponta para o navegador. WEBGL=1 seleciona 3D. ROLE=0..3 filtra a classe.
"""
from cp04e import CLOCK, Path, partial, ThreadingHTTPServer, Thread, sync_playwright, os
from cp04d import GameFiles


def journey(browser, url, role):
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True)
    errors=[]
    page.on("pageerror",lambda err: errors.append(str(err)))
    page.on("dialog",lambda dialog: dialog.accept())
    page.set_default_timeout(5500)
    page.add_init_script(CLOCK)
    read=page.evaluate
    def step(n=1):
        read("n=>advance(n)",n)
    def press(id):
        page.tap("#"+id)
        step()
    def shot(id):
        if os.getenv("SHOTS"):
            page.screenshot(path="/tmp/sda8-"+str(role)+"-"+id+".jpg")
    def state():
        return read("""[hero.p,hero.hp,hero.focus,continuous,save.potions,save.finale,
          $("goal").textContent,$("action").textContent,region().targets().map(m=>[m.i,m.hp,m.gone,m.p.x,m.p.z]),
          document.querySelector("dialog[open]")?.id]""")
    def walk(direction,n):
        if n<=0:return
        page.keyboard.down(direction)
        step(n)
        page.keyboard.up(direction)
    def go(x,z):
        px,pz=read("[hero.p.x,hero.p.z]")
        walk("d" if px<x else "a",round(4*abs(x-px)))
        walk("s" if pz<z else "w",round(4*abs(z-pz)))
        assert read("([x,z])=>Math.hypot(hero.p.x-x,hero.p.z-z)<.35",[x,z]),(x,z,state())
    def clear_enemies(mask,i):
        for _ in range(35):
            if read("i=>save.finale.stages[i].mask",i)==mask:return
            if read("hero.hp<=50"):page.keyboard.press("q")
            if read("hero.focus===4"):page.keyboard.press("f")
            step(14)
        raise AssertionError(state())
    def memory():
        assert read("Chronicle.near()"),state()
        press("use")
        assert page.is_visible("#memories")
        press("backMemories")
    try:
        page.goto(url)
        assert read("Array.from(document.querySelectorAll('[id]'),el=>el.id).every((id,i,a)=>a.indexOf(id)===i)")
        assert read("!!renderer.compat")== (not bool(os.getenv("WEBGL")))
        read("""role=>{
          const old={...save,kills:3,rescued:true,rune:"Impacto",win:true,fallen:[0,1,2,3,4],
            guardians:1,extractedAt:1,fragments:1,weapon:3,armor:6,potions:18,spent:450,memory:role>=2,
            path:{...save.path,role,specs:[1,1,1,1],mask:63,wins:1,bell:true,until:1,relic:2},
            salt:{...save.salt,mask:63,entered:true,prisms:3,worn:63,wins:1,until:1,wings:role===3}};
          delete old.finale;
          localStorage.setItem(key,JSON.stringify(old));
          localStorage.setItem(prefKey,JSON.stringify({autoStrike:true,mute:true}));
        }""",role)
        page.reload()
        step()
        assert read("campaignProgress().level===50 && save.finale.visited===0")
        press("menuAtlas")
        assert not page.is_visible("#visit-catedral") and not page.is_visible("#visit-mar")
        shot("atlas")
        for i,region in enumerate(["fornos","catedral","mar"]):
            def point(u,v):
                return (330+v,-u) if i==1 else (330+u,v)
            offset=[-3,3,0][i]
            press("visit-"+region)
            assert read("LastWorld.active && !LastWorld.arena")
            assert read("campaignProgress().level")==[51,71,91][i]
            assert not read("([x,z])=>valid(x,z,hero)",point(18,offset))
            shot(region)
            route_calls=read("renderer.info.render.calls")
            press("strike")
            go(*point(8,0))
            clear_enemies(3,i)
            go(*point(11.5,offset))
            press("use")
            step(26)
            assert read("([x,z])=>valid(x,z,hero)",point(18,offset))
            shot(region+"-bridge")
            if role==0 and i==0:
                press("home")
                press("openBag")
                press("bagAtlas")
                press("visit-fornos")
                assert read("hero.p.x>352 && save.finale.stages[0].mask===3")
                press("strike")
            go(*point(26,offset))
            route_calls=max(route_calls,read("renderer.info.render.calls"))
            go(*point(29,0))
            clear_enemies([15,15,31][i],i)
            if role>=2:
                go(*point(28,4.65 if not i else -4.65))
                memory()
                go(*point(28,0))
            go(*point(35,0))
            press("use")
            assert read("LastWorld.arena"),state()
            press("strike")
            phases=set()
            peak=0
            seen=set()
            for j in range(360):
                if read("i=>save.finale.stages[i].wins",i):break
                phase,dist,x,z,health,focus,calls,alert=read("""()=>{
                  const a=LastWorld.targets()[0];
                  return [$("chapter").textContent,hero.p.distanceTo(a.p),a.p.x-hero.p.x,a.p.z-hero.p.z,
                    hero.hp,hero.focus,renderer.info.render.calls,$("alertBox").hidden?"":$("alertText").textContent.split(" · ")[0]]
                }""")
                peak=max(peak,calls)
                if phase not in phases:shot(region+"-boss"+str(len(phases)))
                if alert and alert not in seen:
                    shot(region+"-"+str(len(seen))+"warn")
                    seen.add(alert)
                phases.add(phase)
                if health<=58:page.keyboard.press("q")
                if focus==4 and dist<=3.4:page.keyboard.press("f")
                if dist>2.57:
                    direction=("d" if x>0 else "a") if abs(x)>abs(z) else ("s" if z>0 else "w")
                    walk(direction,5)
                else:step(6)
            assert len(phases)==3 and len(seen)>=2,(phases,seen,state())
            assert read("i=>save.finale.stages[i].wins===1 && save.fragments===2+i",i),state()
            assert read("campaignProgress().level")==[70,90,100][i]
            if not read("renderer.compat"):
                assert read("renderer.info.memory.textures===2") and 0<peak<=150 and 0<route_calls<=150
            print("OK",role,region,"chamadas na rota e arena",route_calls,peak,"avisos",sorted(seen))
            press("use")
        assert page.is_visible("#destiny") and page.is_disabled("#ending3")
        shot("decisao")
        if role>=2:
            # As memórias dos capítulos II e III são recuperáveis após o Arquivista.
            press("backEnd")
            assert page.inner_text("#voyage")=="Abrir Atlas"
            press("voyage")
            press("atlasTrip")
            go(178,4.65)
            memory()
            press("home")
            press("openBag")
            press("bagSalt")
            press("saltTrip")
            go(250,-3)
            go(260,-3)
            go(260,3)
            go(281,3)
            go(281,-4.65)
            memory()
            press("home")
            page.reload()
            step()
            press("menuAtlas")
            press("lastChoice")
            assert read("Finale.count(save)===6") and page.is_enabled("#ending3")
        choice=min(role+1,3)
        press("ending"+str(choice))
        assert read("!save.finale.ending")
        press("confirmEnd")
        assert read("save.finale.ending")==choice
        assert page.is_visible("#endTown") and not page.is_visible("#confirmEnd")
        story=page.inner_text("#endStory")
        shot("fim")
        press("endTown")
        assert read("running && hero.p.x===0")
        shot("praca")
        press("voyage")
        press("openMemories")
        assert page.locator("#memList .found").count()==(6 if role>=2 else 0)
        press("backMemories")
        page.reload()
        step()
        assert read("save.finale.ending")==choice and read("campaignProgress().level===100")
        press("menuAtlas")
        press("lastChoice")
        assert page.inner_text("#endStory")==story and page.locator("#endChoices button").count()==0
        press("backEnd")
        press("visit-mar")
        assert read("LastWorld.active && save.fragments===4 && save.finale.stages[2].until>Date.now()")
        counts=read("[resources.counts(),shells.size]")
        press("home")
        press("openBag")
        press("bagAtlas")
        press("visit-mar")
        assert read("[resources.counts(),shells.size]")==counts
        assert not errors,errors
        print("Epílogo",choice,"· classe",role,"· gravação, reentrada e cache OK")
    except Exception:
        print("Erros",role,errors[:3],state())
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
