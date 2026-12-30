"""CP10. Execute com Playwright e Chromium. CHROMIUM é opcional."""
import json
from cp04e import CLOCK, Path, partial, ThreadingHTTPServer, Thread, sync_playwright, os
from cp04d import GameFiles


def recovery(page):
    read=page.evaluate
    questions=[]
    def respond(dialog):
        questions.append(dialog.message)
        if len(questions)==1:
            dialog.dismiss()
        else:
            dialog.accept()
    page.on("dialog",respond)
    def upload(obj):
        page.locator("#atlasFile").set_input_files({
            "name":"personagem.json","mimeType":"application/json","buffer":json.dumps(obj).encode()})
    def expect_error(obj):
        read('$("atlasStatus").textContent=""')
        upload(obj)
        page.wait_for_function('$("atlasStatus").textContent.includes("Não restaurado")')

    original=read("""()=>{const old={...fresh(),kills:3,win:true,rescued:true,weapon:3,armor:6,
      fallen:[0,1,2,3,4],receipts:["sala/1"],guardians:1,fragments:1,extractedAt:1};
      old.hunt.until.fill(1,0,3);old.legacy.seconds=0;old.legacy.convoys=1;
      localStorage.setItem(key,JSON.stringify(old));return old;}""")
    page.reload()
    page.click("#menuAtlas")
    for obj in [{},{"fps":30,"profile":"low"},{"kills":3,"win":True,"weapon":99}]:
        expect_error(obj)
    assert not questions
    classic={"kills":3,"win":True,"potions":2}
    upload(classic)
    page.wait_for_function('document.querySelector("#atlas").open')
    assert len(questions)==1 and "nível" in questions[0]
    assert read("JSON.parse(localStorage.getItem(key))")==original
    read("""window.write=Storage.prototype.setItem;
          Storage.prototype.setItem=function(){throw new DOMException("cheio","QuotaExceededError")};true""")
    expect_error(classic)
    assert "espaço" in page.inner_text("#atlasStatus")
    read("Storage.prototype.setItem=window.write;true")
    assert read("JSON.parse(localStorage.getItem(key))")==original
    read("localStorage.setItem(key,JSON.stringify({...save,potions:1}))")
    expect_error(classic)
    assert "Outra aba" in page.inner_text("#atlasStatus")
    assert read("JSON.parse(localStorage.getItem(key)).potions===1")
    read("localStorage.setItem(key,lastSaved)")
    with page.expect_navigation():
        upload(classic)
    assert read("save.potions===2&&save.weapon===1&&save.rescued&&save.legacy.cycles===0")
    page.click("#menuAtlas")
    with page.expect_navigation():
        upload({"kills":1,"win":False,"potions":3})
    page.click("#menuAtlas")
    page.click("#saveCopies summary")
    assert page.locator("#copyList button").count()==2
    with page.expect_navigation():
        page.locator("#copyList button").last.click()
    assert read("save")==original
    page.click("#reset")
    assert read("running&&save.kills===0&&!save.receipts.length")
    assert read("JSON.parse(localStorage.getItem(recentCopy))")==original
    read("localStorage.setItem(key,'{}')")
    page.reload()
    page.click("#play")
    assert read('saveReadError&&!running&&$("saveCopies").open')
    with page.expect_navigation():
        page.locator("#copyList button").first.click()
    assert read("save")==original and read('localStorage.getItem(key+".ilegivel")==="{}"')
    # Um relógio de caravana alterado antes da restauração não pode
    # sobrescrever o novo personagem ao fechar a página.
    page.click("#play")
    read("advance(45)")
    assert read("save.legacy.seconds>0")
    page.click("#home")
    page.click("#menuAtlas")
    with page.expect_navigation():
        upload({"kills":0,"win":False,"potions":3})
    assert read("save.kills===0 && !save.win && save.legacy.seconds===1800 && !save.receipts.length")
    print("CP01 e CP09, cópias, cancelamento, falta de espaço, outra aba, novo jogo e recuperação OK")


def panel(page,flat):
    read=page.evaluate
    page.click("#openPrefs")
    assert page.is_disabled("#perfExport")
    page.check("#meter")
    page.click("#leavePrefs")
    page.click("#play")
    read("advance(1);advance(39)")
    page.click("#inPrefs")
    before=read("metrics.read()")
    assert before["mode"]=="solo" and before["frames"]==39 and before["p95ms"]==50
    assert page.inner_text("#perfFPS")=="20,0"
    assert page.inner_text("#perfCalls")==("—" if flat else str(before["peakCalls"]))
    read("advance(85)")
    assert read("metrics.read()")==before
    assert page.is_visible("#meterText")
    assert read('$("frameLine").points.length===1')
    with page.expect_download() as dl:
        page.click("#perfExport")
    report=json.loads(Path(dl.value.path()).read_text())
    assert report=={**before,"version":"CP10","renderer":"2D" if flat else "WebGL",
                    "profile":"auto","resolution":read("[measuredWidth,measuredHeight]")}
    if os.getenv("SHOTS"):
        page.locator("#prefs").screenshot(path="/tmp/sinos10/prefs-"+str(flat)+".png")
    page.check("#large")
    for w,h in [(390,844),(844,390),(1280,720)]:
        page.set_viewport_size({"width":w,"height":h})
        assert read('$("prefs").clientWidth===$("prefs").scrollWidth')
    page.click("#perfReset")
    assert read("metrics.read()===null") and page.is_disabled("#perfExport")
    page.select_option("#video","low")
    page.click("#leavePrefs")
    read("advance(1);advance(4)")
    assert read('metrics.read().frames===4 && !$("frameLine").points.length')
    read("advance(510)")
    assert read('$("frameLine").points.length===16')
    if os.getenv("SHOTS"):
        page.screenshot(path="/tmp/sinos10/meter-"+str(flat)+".png",clip={"x":0,"y":0,"width":380,"height":200})
    print("Medição, pausa, relatório local, reinício e interface OK",report["renderer"])


def benchmark(page):
    read=page.evaluate
    read("""for(const m of mobs)scene.remove(m.root);
        mobs.length=0;
        hero.p.set(19,0,0);
        window.mass=Array.from({length:33},(_,i)=>actor(i>=3));
        mass.forEach((a,i)=>{
          if(i>=3)warning(a);
          const phase=i*2.4,d=2.1+i*.13;
          a.p.set(19+Math.cos(phase)*d,0,Math.sin(phase)*d);
          a.root.rotation.y=-phase;
          if(a.meter)a.meter.quaternion.copy(a.root.quaternion).invert().multiply(cam.quaternion);
        });
        advance(2)""")
    def measure():
        return read("""[renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.textures,
                groups.filter(b=>b.material===softShadow).map(b=>b.count)]""")
    baseline=measure()
    assert 0<baseline[0]<=55 and 0<baseline[1]<61000 and baseline[2:]==[2,[34]],baseline
    read("window.startAngle=angle;angle+=Math.PI;advance(2)")
    read("angle=startAngle;advance(2)")
    assert baseline==measure()
    read("mass.forEach(a=>a.root.visible=false);advance(2)")
    assert measure()[1]<baseline[1] and measure()[3]==[]
    read("mass.forEach(a=>a.root.visible=true);advance(2)")
    assert baseline==measure()
    print("4 heróis e 30 inimigos, ida e volta da câmera e das sombras",baseline)


with ThreadingHTTPServer(("127.0.0.1",0),partial(GameFiles,directory=str(Path(__file__).resolve().parents[1]))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    for flat in [True,False]:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
            args=["--disable-webgl" if flat else "--enable-unsafe-swiftshader"])
        try:
            page=browser.new_page(viewport={"width":1280,"height":720},has_touch=flat)
            page.set_default_timeout(8000)
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.add_init_script(CLOCK)
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            assert not errors,errors
            assert page.evaluate("!!renderer.compat")==flat
            if flat:recovery(page)
            panel(page,flat)
            if not flat:benchmark(page)
            assert not errors,errors
        finally:
            browser.close()
    server.shutdown()
