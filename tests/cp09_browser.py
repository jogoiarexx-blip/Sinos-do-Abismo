"""Regressão CP09 em Chromium, controles por toque e teclado. WEBGL=1 para 3D."""
from cp04e import CLOCK, Path, partial, ThreadingHTTPServer, Thread, sync_playwright, os
from cp04d import GameFiles


def first_trip(browser,url):
    """Perfil sem campanha e perfil sem tempo suficiente para nova partida."""
    page=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(5500)
    page.add_init_script(CLOCK)
    read=page.evaluate
    def press(id):
        page.tap("#"+id)
        read("advance(1)")
    try:
        page.goto(url)
        read("advance(1)")
        press("menuAtlas")
        press("openSeason")
        assert page.is_enabled("#startConvoy")
        assert read('$("season").scrollWidth===$("season").clientWidth')
        if os.getenv("SHOTS"): page.screenshot(path="/tmp/s9-vertical.jpg")
        press("tabTrial")
        assert all(page.is_disabled("#trial"+str(i)) for i in range(3))
        press("tabForge")
        assert page.is_disabled("#startForge")
        press("tabEscort")
        press("startConvoy")
        read("advance(560)")
        assert read("Convoy.active && !save.legacy.saved && save.legacy.convoys===1 && save.fragments===0")
        press("use")
        assert page.is_disabled("#startConvoy")
        read("""()=>{const s=JSON.parse(localStorage.getItem(key));s.legacy.seconds=1798;
          localStorage.setItem(key,JSON.stringify(s));}""")
        page.reload()
        read("advance(1)")
        press("menuAtlas")
        press("openSeason")
        read("advance(80)")
        assert page.is_disabled("#startConvoy") and read("save.legacy.seconds===1798")
        press("closeSeason")
        press("closeAtlas")
        press("play")
        read("advance(46)")
        assert read("save.legacy.seconds===1800 && JSON.parse(localStorage.getItem(key)).legacy.seconds===1800")
        press("openBag")
        press("bagAtlas")
        press("openSeason")
        assert page.is_enabled("#startConvoy")
        assert not errors,errors
        print("Perfil novo, perda da carga, pausa e relógio de 30 minutos OK")
    finally:
        page.close()


def journey(browser,url,profile):
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True)
    errors=[]
    read=page.evaluate
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:d.accept())
    page.set_default_timeout(5000)
    page.add_init_script(CLOCK)
    # Segundas-feiras distintas exercitam todas as regras semanais sem editar o combate.
    page.add_init_script("""const Calendar=Date;window.Date=class extends Calendar{
        constructor(...args){super(...(args.length?args:[2027,0,4+7*%d,12]))}
    }"""%profile)
    def step(n=1): read("n=>advance(n)",n)
    def press(id):
        page.tap("#"+id)
        step()
    def shot(name):
        if os.getenv("SHOTS"):page.screenshot(path=f"/tmp/s9-{profile}-{name}.jpg")
    def state():
        return read("""[hero.p,hero.hp,hero.focus,save.legacy,campaignProgress().level,
          document.querySelector('dialog[open]')?.id,$("goal").textContent,$("action").textContent,
          region().targets().map(m=>[m.i,m.hp,m.gone,m.p.x,m.p.z])]""")
    def fight(escort):
        peak=0
        seen=set()
        press("strike")
        for j in range(440):
            d,x,z,hp,focus,can,calls,warning=read("""()=>{
              const [m,d]=nearest(hero,region().targets());
              return [m?d:null,m?m.p.x-hero.p.x:0,m?m.p.z-hero.p.z:0,
                hero.hp,hero.focus,!$("use").hidden,renderer.info.render.calls,
                $("alertBox").hidden?"":$("alertText").textContent.split(" · ")[0]]
            }""")
            peak=max(peak,calls)
            if can:break
            if warning:seen.add(warning)
            if j==17:shot("defesa" if escort else "chefe")
            if hp<=53:page.keyboard.press("q")
            if focus==4 and d is not None and d<=3.3:page.keyboard.press("f")
            if d is not None and d>2.12:
                key=("d" if x>0 else "a") if abs(x)>abs(z) else ("s" if z>0 else "w")
                page.keyboard.down(key)
                step(4)
                page.keyboard.up(key)
            else:step(6)
        else:raise AssertionError(state())
        if os.getenv("WEBGL"):
            assert read("renderer.info.memory.textures===2") and 0<peak<=150
        if not escort:
            assert ["Cristal explosivo","Ressaca","Reflexo"][read("Legacy.week()")] in seen,seen
        print("Caravana" if escort else "Eco",profile,peak,sorted(seen))
    try:
        page.goto(url)
        assert read("!!renderer.compat")!=bool(os.getenv("WEBGL"))
        read("""profile=>{
          const old={...save,kills:3,rescued:true,rune:"Impacto",win:true,fallen:[0,1,2,3,4],
            guardians:1,extractedAt:1,fragments:4,weapon:3,armor:6,potions:35,spent:450,memory:true,
            path:{...save.path,role:profile,specs:[1,1,1,1],mask:63,wins:1,bell:true,until:1,relic:2},
            salt:{...save.salt,mask:63,entered:true,prisms:3,worn:63,wins:1,until:1,wings:true,style:6},
            finale:{visited:3,ending:3,memories:31,stages:[15,15,31].map(mask=>({mask,wins:1,bell:true,until:1}))}};
          if(profile===0)delete old.legacy;
          else old.legacy.convoys=2;
          localStorage.setItem(key,JSON.stringify(old));
          localStorage.setItem(prefKey,JSON.stringify({autoStrike:true,mute:true}));
        }""",profile)
        page.reload()
        step()
        assert read("!saveReadError && campaignProgress().level===100")
        before=read("[coins(),save.salt,save.finale,owned(),save.hunt,save.path.relic]")
        press("menuAtlas")
        press("openSeason")
        shot("painel")
        press("tabForge")
        press("startForge")
        press("cancelForge")
        assert read("!save.legacy.cycles&&save.weapon===3")
        press("startForge")
        shot("confirmar")
        press("confirmForge")
        assert read("campaignProgress().level===1 && !campaignProgress().talentPoints && save.legacy.talent===1")
        assert read("!save.armor && save.weapon===0 && owned().includes(0) && !SaltKit.canFly()")
        assert read("[coins(),save.salt,save.finale,owned(),save.hunt,save.path.relic]")==before
        assert page.is_disabled("#startForge") and page.is_disabled("#talent2")
        page.reload()
        step()
        assert read("!saveReadError && !save.weapon && !save.path.specs.some(Boolean) && !SaltKit.canFly()")
        press("menuAtlas")
        assert page.is_visible("#visit-mar")
        press("openSeason")
        press("startConvoy")
        assert read("Convoy.active")
        shot("partida")
        press("home")
        assert read("!Convoy.active && save.legacy.seconds===1800")
        press("voyage")
        press("openSeason")
        press("startConvoy")
        fight(True)
        assert read("save.legacy.saved===3 && save.legacy.perfect===1 && save.fragments===7"),state()
        assert read("save.legacy.gates")==int(profile!=0)
        assert read("coins()")==before[0]+(600 if profile else 300)
        press("use")
        assert page.is_disabled("#startConvoy")
        press("paint2")
        assert read("save.legacy.paint===2")
        t=read("save.legacy.seconds")
        step(80)
        assert read("save.legacy.seconds")==t
        press("closeSeason")
        press("closeAtlas")
        step(65)
        assert 2<=read("save.legacy.seconds")-t<=4
        shot("cor")
        press("openBag")
        page.get_by_role("button",name="Equipar · Lâmina da Eclusa",exact=False).tap()
        page.get_by_role("button",name="Equipar · Couraça do capitão",exact=False).tap()
        press("bagAtlas")
        press("openSeason")
        press("tabTrial")
        shot("ecos")
        press("trial"+str(profile))
        assert read("LastWorld.arena")
        fight(False)
        assert read("i=>save.legacy.raids[i].best[Legacy.week()]>0",profile)
        assert read("campaignProgress().level")==(14 if not profile else 17)
        assert read("save.fragments===9 && save.finale.stages.every(q=>q.wins===1)")
        press("use")
        shot("recorde")
        counts=read("[resources.counts(),shells.size]")
        press("trial"+str(profile))
        press("home")
        assert read("[resources.counts(),shells.size]")==counts
        page.reload()
        step()
        assert read("!saveReadError&&save.fragments===9&&save.weapon===3&&save.armor===6&&save.legacy.paint===2")
        assert read("save.legacy.seconds>=2 && !SaltKit.canFly() && save.finale.ending===3")
        assert not errors,errors
        print("Reforja, escolta, talento, equipamento, recorde e recarga OK",profile)
    except Exception:
        print("Falha",profile,errors[:4],state())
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
            if "ROLE" not in os.environ or os.getenv("ROLE")=="first":
                first_trip(browser,f"http://127.0.0.1:{server.server_port}/")
            for i in range(3):
                if "ROLE" not in os.environ or str(i)==os.environ["ROLE"]:
                    journey(browser,f"http://127.0.0.1:{server.server_port}/",i)
        finally:
            browser.close()
