"""Teste solo com um perfil da CP06. As ações usam os controles e o relógio de CP04E."""
from cp04e import CLOCK, Path, partial, ThreadingHTTPServer, Thread, sync_playwright, os
from cp04d import GameFiles


def journey(browser, url, role):
    page = browser.new_page(viewport={"width":844,"height":390},has_touch=True)
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.on("dialog",lambda d:d.accept())
    page.set_default_timeout(5000)
    page.add_init_script(CLOCK)
    read=page.evaluate
    def step(n=1):
        read("n=>advance(n)",n)
    def press(id):
        page.tap("#"+id)
        step()
    def walk(key,n):
        page.keyboard.down(key)
        step(n)
        page.keyboard.up(key)
    def shot(id):
        if os.getenv("SHOTS"):
            page.screenshot(path="/tmp/salinas-"+str(role)+id+".jpg")
    def state():
        return read("""[hero.p,hero.hp,hero.focus,continuous,save.potions,save.salt,
          $("goal").textContent,$("action").textContent,region().targets().map(m=>[m.i,m.hp,m.gone,m.p.x,m.p.z]),
          document.querySelector("dialog[open]")?.id]""")
    try:
        page.goto(url)
        assert read("!!renderer.compat")== (not bool(os.getenv("WEBGL")))
        read("""role=>{
          const old={...save,kills:3,rescued:true,rune:"Impacto",win:true,fallen:[0,1,2,3,4],
            guardians:1,extractedAt:1,fragments:1,weapon:3,armor:6,potions:8,spent:150,
            path:{...save.path,role,specs:[1,1,1,1],mask:63,wins:1,bell:true,until:1,relic:2}};
          delete old.salt;
          localStorage.setItem(key,JSON.stringify(old));
          localStorage.setItem(prefKey,JSON.stringify({autoStrike:true,mute:true}));
        }""",role)
        page.reload()
        step()
        press("menuAtlas")
        press("atlasSalt")
        assert page.is_disabled("#craftWings")
        press("saltTrip")
        assert read("SaltWorld.active && campaignProgress().level===31 && !valid(255,-3,hero)")
        shot("inicio")
        press("strike")
        walk("d",33)
        step(108)
        assert read("save.salt.mask===3 && Salinas.fiber(save)===12 && SaltKit.cooldown()===2.7"),state()
        walk("w",12)
        press("use")
        assert read("save.salt.prisms===1 && valid(255,-3,hero) && !valid(255,0,hero)")
        shot("ponte")
        walk("d",46)
        walk("s",12)
        step(89)
        walk("d",26)
        step(105)
        assert read("save.salt.mask===15"),state()
        walk("s",12)
        press("use")
        assert read("save.salt.prisms===3 && save.salt.worn===15")
        walk("d",46)
        walk("w",12)
        step(105)
        walk("d",26)
        step(102)
        assert read("save.salt.mask===63 && !save.salt.wings && campaignProgress().level===49"),state()
        press("use")
        assert read("SaltWorld.arena"),state()
        press("strike")
        phases=set()
        seen=set()
        peak=0
        for j in range(290):
            if read("save.salt.wins"):break
            i,phase,life,shade,dist,x,z,health,focus,calls=read("""()=>{
              const a=SaltWorld.targets().find(m=>!m.gone),b=SaltWorld.targets().find(m=>m.gone);
              return [a.i,$('chapter').textContent,a.hp,b.hp,hero.p.distanceTo(a.p),a.p.x-hero.p.x,
                a.p.z-hero.p.z,hero.hp,hero.focus,renderer.info.render.calls]
            }""")
            assert 0<life<=shade and i in (6,7)
            peak=max(peak,calls)
            if phase not in phases:shot("arena"+str(len(phases)))
            phases.add(phase)
            seen.add(i)
            if health<=58:page.keyboard.press("q")
            if focus==4 and dist<=3.4:
                page.keyboard.press("f")
                assert read("SaltWorld.targets().find(m=>m.gone).hp") in (0,shade)
            if dist>2.5:
                direction=("d" if x>0 else "a") if abs(x)>abs(z) else ("s" if z>0 else "w")
                walk(direction,6)
            else:step(6)
        assert len(seen)==2 and len(phases)==3 and read("save.salt.wins===1 && campaignProgress().level===50"),state()
        if not read("renderer.compat"):
            assert read("renderer.info.memory.textures===2") and 0<peak<=100
        press("use")
        press("openBag")
        press("bagSalt")
        funds=read("coins()")
        assert funds>=2000 and read("save.salt.worn===63")
        press("waveType")
        if role==0:
            read("""()=>{
              const write=Storage.prototype.setItem;
              Storage.prototype.setItem=function(k,v){
                if(k===key){
                  Storage.prototype.setItem=write;
                  throw new DOMException("simulação","QuotaExceededError");
                }
                return write.call(this,k,v);
              };
            }""")
        press("craftWings")
        if role==0:
            assert page.is_visible("#saveIssue") and read("coins()")==funds
            assert read("!save.salt.wings && !JSON.parse(localStorage.getItem(key)).salt.wings")
            press("retryWrite")
        assert read("[coins(),Salinas.fiber(save),Salinas.crystals(save.salt)]")==[funds-2000,0,0]
        for button in page.locator("#wingColors button").all():button.tap()
        assert read("save.salt.style===7 && save.salt.healing")
        for w,h in [(320,540),(390,844),(1280,720),(844,390)]:
            page.set_viewport_size(dict(width=w,height=h))
            step()
            assert read("$('saltBook').scrollWidth<=$('saltBook').clientWidth+1")
            if w==390:shot("forja")
        page.reload()
        step()
        press("menuAtlas")
        press("atlasSalt")
        assert page.is_hidden("#craftWings") and read("coins()")==funds-2000
        press("saltTrip")
        walk("d",34)
        press("use")
        step(11)
        assert read("SaltWorld.flying && hero.p.y>1")
        shot("voo")
        step(17)
        assert read("!SaltWorld.flying && hero.p.x===260 && valid(hero.p.x,hero.p.z,hero)")
        walk("d",32)
        press("use")
        step(28)
        assert read("hero.p.x===278 && hero.p.y===0")
        walk("d",32)
        assert read("$('action').textContent.includes('min') && save.salt.wins===1")
        press("home")
        counts=read("[resources.counts(),shells.size]")
        for _ in range(2):
            press("openBag")
            press("bagSalt")
            press("saltTrip")
            assert read("[resources.counts(),shells.size]")==counts
            press("home")
        # Em Vigília, simule duas esquivas perfeitas e verifique o limite de 6 s.
        if role==0:
            read("hero.hp=40")
            read("SaltKit.perfect()")
            assert read("hero.hp")==58
            read("SaltKit.perfect()")
            assert read("hero.hp")==58
            step(121)
            read("SaltKit.perfect()")
            assert read("hero.hp")==76
            press("openBag")
            press("bagSalt")
            for item in page.locator("#copperSlots button").all()[1:]:item.tap()
            assert read("save.salt.worn===1 && SaltKit.cooldown()===3")
            press("saltClose")
            press("close")
            press("home")
            press("menuAtlas")
            press("atlasSalt")
            press("saltClose")
            assert page.is_visible("#atlas")
        assert not errors,errors
        print("Salinas OK · classe",role,"· pico amostrado na arena",peak,"· cache",counts)
    except Exception:
        print("Falha",role,errors[:3],state())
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
