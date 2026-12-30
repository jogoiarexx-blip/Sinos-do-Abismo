"""Expedições com três e quatro perfis independentes no Chromium.
Usa WebRTC local real. Prepara a progressão e os estados de combate para
testar quedas, repetição de pacotes, reanimação e gravação no altar.
"""
from cp04d import (GameFiles, partial, Path, ThreadingHTTPServer, socket, sync_playwright,
                   Thread, bindings, player, campaign, os)


def exchange(host, guest, previous=None):
    host.wait_for_selector("#out:visible")
    offer = host.input_value("#out")
    if previous:
        assert offer != previous
    guest.fill("#incoming", offer)
    guest.click("#applyCode")
    guest.wait_for_selector("#out:visible")
    answer = guest.input_value("#out")
    host.fill("#incoming", answer)
    host.click("#applyCode")
    return offer


def connect(pages, mode):
    host, *friends = pages
    if mode == "lock":
        for page in pages[:-1]:
            campaign(page, 3)
    host.click("#group" if mode == "lock" else "#party")
    host.select_option("#partySize", str(len(pages)))
    host.click("#"+mode+"Trip")
    if os.getenv("SHOTS"):
        host.screenshot(path="/tmp/sala.jpg")
    host.click("#host")
    offers = []
    for index, guest in enumerate(friends, 1):
        guest.click("#group" if guest.evaluate("running") else "#party")
        guest.click("#join")
        offers.append(exchange(host, guest))
        host.wait_for_function("i=>!!link?.peers[i]?.open", arg=index)
        if index < len(friends):
            assert not host.evaluate("duo.active")
        print("Conectou J", index+1)
    for i, page in enumerate(pages):
        page.wait_for_function("duo.active && duo.connected && !duo.paused")
        assert page.evaluate("[duo.players.length,duo.slot]") == [len(pages), i]
    assert len(set(offers)) == len(friends)
    return offers


def quartet(pages):
    host, second, third, fourth = pages
    for i,page in enumerate(pages):
        page.click("#menuRole")
        page.click("#class"+str(i))
        page.click("#roleSave")
    offers = connect(pages,"lock")
    host.wait_for_function('metrics.read()?.mode==="host" && metrics.read().seconds>=3')
    stats=host.evaluate("metrics.read()")
    assert stats["trafficKBps"]>0 and stats["frames"]>0
    print("Anfitrião com quatro jogadores",stats)
    for page in pages:
        assert page.evaluate("guardian.hp===17700 && raidLife===17700")
        assert page.evaluate("duo.players.map(a=>a.role)")==[0,1,2,3]
    if os.getenv("SHOTS"):
        second.screenshot(path="/tmp/4hud.jpg")
    if not host.evaluate("renderer.compat"):
        host.wait_for_function("renderer.info.memory.textures===2")
        stats=host.evaluate("[renderer.info.render.calls,renderer.info.memory.textures]")
        print("Desenho da arena",stats)
        assert 0 < stats[0] <= 150
    host.evaluate("""()=>{
      guardian.hp=10700;
      fight.time=50;
      for(const a of duo.players)a.p.set(66,0,0);
      lockDamage(duo.players[2],140);
      duo.players[0].p.set(65,0,5);
      duo.players[1].p.set(67,0,5);
    }""")
    fourth.wait_for_function("duo.players[2].fallen>0 && !$('use').hidden")
    fourth.click("#use")
    host.wait_for_function("duo.players[3].aid>0")
    host.evaluate("()=>{for(let i=0;i<92;i++)lockStep(1/30,0)}")
    third.wait_for_function("hero.hp===50 && !hero.fallen")
    print("J4 reanimou J3")
    # A Cantora envia somente a ação. O anfitrião resolve a cura e o dano.
    host.evaluate("duo.players[3].focus=4")
    fourth.wait_for_function("hero.focus===4 && !$('technique').disabled")
    fourth.click("#technique")
    for page in pages:
        page.wait_for_function("duo.players[2].hp===74 && !duo.players[3].focus && guardian.hp<10700")
    print("Cura da Cantora e dano confirmados nos quatro perfis")
    # Confirma a gravação local, mas interrompe o canal antes da confirmação ao anfitrião.
    third.evaluate("""() => {
      const report=postReport;
      postReport=()=>{if(!duo.receipt)report();else link.peers[0].dc.close();};
    }""")
    host.evaluate("guardian.hp=0")
    host.wait_for_function("duo.paused && !!link.peers[2].deadline")
    assert host.evaluate("!duo.ready && !link.peers[2].receipt")
    third.wait_for_function("save.receipts.length===1 && !!save.pending")
    assert third.evaluate("coins()===675 && save.hunt.stock[3]===1")
    third.reload()
    third.click("#party")
    third.click("#join")
    host.wait_for_selector("#out:visible")
    # Sem o registro da aba original, nem o convite novo permite assumir a vaga.
    key="sinos-abismo.vaga"
    seat=third.evaluate("key=>sessionStorage.getItem(key)",key)
    assert seat
    third.evaluate("key=>sessionStorage.removeItem(key)",key)
    third.fill("#incoming",host.input_value("#out"))
    third.click("#applyCode")
    assert "mesma aba" in third.inner_text("#status")
    assert not third.is_visible("#out")
    third.evaluate("([key,seat])=>sessionStorage.setItem(key,seat)",[key,seat])
    fourth.wait_for_function("duo.paused")
    exchange(host,third,offers[1])
    for page in pages:
        page.wait_for_function("duo.ready && !duo.paused && save.pending?.id===1")
        assert page.evaluate("duo.players.map(a=>a.role)")==[0,1,2,3]
        assert page.evaluate("save.receipts.length===1 && save.hunt.stock[3]===1 && save.hunt.stock[6]===1")
    print("Reentrada com recibo pendente OK")
    packet=host.evaluate("lockPacket()")
    for page in pages[1:]:
        assert page.evaluate("packet=>{acceptLock(packet);return !acceptLock(packet)&&save.receipts.length===1}",packet)
    for page in [third,host,fourth,second]:
        page.click("#use")
        page.click("#extract")
        page.wait_for_function("save.fragments===1 && !save.pending")
    for i,page in enumerate(pages):
        page.wait_for_function("!duo.active && !fight.active")
        page.reload()
        assert page.evaluate("[save.fragments,save.guardians,save.assists,save.receipts.length,save.hunt.stock[3],coins()]")==(
            [1,0,1,1,1,300] if i==3 else [1,1,0,1,1,675])
    print("Quatro extrações independentes e recarga OK")


def trio(pages):
    host,second,third=pages
    offers=connect(pages,"bridge")
    host.evaluate("duo.foes[0].hp=0")
    for page in pages:
        page.wait_for_function("duo.paid===1 && save.duoKills===1")
    third.evaluate("link.peers[0].dc.close()")
    host.wait_for_function("duo.paused && !!link.peers[2].deadline")
    third.wait_for_selector("#incoming:visible")
    exchange(host,third,offers[1])
    for page in pages:
        page.wait_for_function("!duo.paused && duo.paid===1")
    host.evaluate("duo.foes[1].hp=duo.foes[2].hp=0")
    for page in pages:
        page.wait_for_function("duo.paid===3")
        assert page.evaluate("save.duoKills===3 && coins()===75")
    third.evaluate("link.peers[0].dc.close()")
    host.wait_for_function("duo.paused && link.peers[2].deadline>Date.now()")
    host.evaluate("link.peers[2].deadline=Date.now()-1")
    host.wait_for_function("duo.active && !duo.paused && duo.players[2].gone")
    third.evaluate("link.until=Date.now()-1")
    third.wait_for_function("!duo.active")
    host.click("#home")
    for page in pages:
        page.wait_for_function("!duo.active")
        assert page.evaluate("save.duoKills===3 && coins()===75")
    print("Ponte, reentrada, expiração e saque único OK")


def main():
    files=partial(GameFiles,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1",0),files) as server, socket.socket(
        socket.AF_INET,socket.SOCK_DGRAM
    ) as stun, sync_playwright() as pw:
        stun.bind(("127.0.0.1",0))
        Thread(target=bindings,args=(stun,),daemon=True).start()
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
            args=["--allow-loopback-in-peer-connection","--enable-unsafe-swiftshader",
                  "--enable-webgl" if os.getenv("WEBGL") else "--disable-webgl"])
        try:
            for test,count in [(quartet,4),(trio,3)]:
                if os.getenv("CASE") and os.getenv("CASE")!=test.__name__:continue
                errors=[]
                pages=[player(browser,f"http://127.0.0.1:{server.server_port}/",stun.getsockname()[1],errors) for _ in range(count)]
                try:
                    test(pages)
                    assert not errors,errors
                except Exception:
                    print("Erros", errors)
                    for page in pages:
                        print(page.evaluate("""[duo.active,duo.paused,duo.ready,duo.receipt,duo.otherReceipt,
                          $("status").textContent,$("goal").textContent,$("room").open,hero.zone,hero.hp,
                          link?.peers.map(p=>[p.slot,p.open,p.receipt,p.arrived]) ]"""))
                    raise
                for page in pages:page.context.close()
        finally:
            browser.close()
            server.shutdown()


if __name__=="__main__":
    main()
