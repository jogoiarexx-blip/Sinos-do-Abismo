"""Regressão da Eclusa em dupla, com dois perfis e WebRTC real em loopback.

Requer Playwright para Python e Chromium. Execute python tests/cp04d.py.
A variável CHROMIUM pode apontar para uma instalação local do navegador.
Os estados de campanha, posições e transições de fase são preparados no teste.
"""
import os
import socket
import struct
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class GameFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def bindings(server):
    """Responda apenas ao pedido STUN Binding do Chromium na interface local."""
    while True:
        try:
            data, peer = server.recvfrom(2048)
            if len(data) < 20 or data[:2] != b"\x00\x01" or data[4:8] != bytes.fromhex("2112a442"):
                continue
            port = peer[1] ^ 0x2112
            ip = int.from_bytes(socket.inet_aton(peer[0]), "big") ^ 0x2112A442
            address = struct.pack("!HHHHI", 32, 8, 1, port, ip)
            server.sendto(b"\x01\x01\x00\x0c" + data[4:20] + address, peer)
        except OSError:
            return


def player(browser, url, stun_port, errors):
    context = browser.new_context(viewport={"width": 844, "height": 390}, has_touch=True)
    page = context.new_page()
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("dialog", lambda dialog: dialog.accept())
    # Só muda o servidor STUN. A sinalização, a conexão e os canais são do jogo.
    page.add_init_script("""
        const Peer = RTCPeerConnection;
        window.RTCPeerConnection = class extends Peer {
          constructor() { super({iceServers:[{urls:"stun:127.0.0.1:PORT"}]}); }
        };
    """.replace("PORT", str(stun_port)))
    page.goto(url)
    page.set_default_timeout(25000)
    return page


def campaign(page, weapon):
    page.evaluate("""weapon => {
        Object.assign(save, {kills:3,win:true,rescued:true,rune:"Impacto",
            weapon,armor:6,fallen:[0,1,2,3,4]});
        persist();
        start(false);
    }""", weapon)


def connect(host, guest):
    for page in (host, guest):
        page.click("#group" if page.evaluate("running") else "#party")
    host.click("#lockTrip")
    assert host.is_enabled("#host")
    host.click("#host")
    guest.click("#join")
    for sender, receiver in [(host, guest), (guest, host)]:
        sender.wait_for_selector("#out:visible")
        receiver.fill("#incoming", sender.input_value("#out"))
        receiver.click("#applyCode")
    host.wait_for_function("lockRun() && duo.connected")
    guest.wait_for_function("lockRun() && duo.lastFrame > 0")


def extract(page):
    page.keyboard.press("e")
    page.click("#extract")
    page.wait_for_function("watchRaid() && save.fragments === 1")


def finish(host, guest):
    for page in (host, guest):
        page.wait_for_function("!duo.active && !fight.active")
        assert page.evaluate("hero.root.visible && !save.pending && save.receipts.length===1")


def visitor(host, guest):
    campaign(host, 3)
    guest.click("#party")
    guest.click("#lockTrip")
    assert guest.is_disabled("#host")
    guest.click("#cancelRoom")
    connect(host, guest)
    assert host.evaluate("guardian.hp===9900 && hero.attack===50 && duo.friend.attack===20")
    host.evaluate("guardian.hp=0")
    for page in (host, guest):
        page.wait_for_function("duo.ready && save.pending")
    extract(host)
    guest.keyboard.press("e")
    guest.click("#explore")
    host.wait_for_function("gallery.visible && watchRaid()")
    host.evaluate("duo.friend.p.copy(echoPoint)")
    guest.wait_for_function("hero.p.distanceTo(echoPoint)<1")
    guest.keyboard.press("e")
    host.evaluate("duo.friend.p.copy(returnPoint)")
    guest.wait_for_function("hero.p.distanceTo(returnPoint)<1")
    guest.keyboard.press("e")
    guest.click("#extract")
    finish(host, guest)
    assert guest.evaluate("""!save.win && !save.memory && !save.contract && save.guardians===0 &&
        save.assists===1 && owned().includes(7) && save.fragments===1 && coins()===300""")
    assert host.evaluate("save.guardians===1 && coins()===675 && save.fragments===1")


def partners(host, guest):
    campaign(host, 3)
    campaign(guest, 2)
    connect(host, guest)
    host.evaluate("""() => {
        const other=duo.friend;
        if (other.attack!==39 || hero.attack!==50) throw Error("Equipamentos");
        guardian.hp=6400;
        chamberTick(.01,0);
        fight.rise=.01;
        chamberTick(.02,0);
        hero.p.set(59.6,0,0);
        other.p.set(72.4,0,0);
        raidAction(hero,"use");
        raidAction(other,"use");
        if (!hero.turn || !other.turn) throw Error("Duas válvulas");
        for (let i=0;i<18;i++) chamberTick(1/30,0);
        if (fight.wet || fight.exposed!==5 || hero.turn || other.turn) throw Error("Maré");
        hero.p.set(66,0,0);
        other.p.set(66,0,1);
        lockDamage(hero,140);
        fight.time=40;
    }""")
    guest.wait_for_function("duo.friend.fallen>0")
    guest.click("#use")
    host.wait_for_function("duo.friend.aid>0")
    host.evaluate("""() => {
        for(let j=0;j<91;j++) lockStep(1/30,0);
        if(hero.hp!==50 || hero.fallen || !hero.shield) throw Error("Reanimação");
    }""")
    guest.evaluate("""() => {
        window.originalWrite=Storage.prototype.setItem;
        Storage.prototype.setItem=()=>{throw Error("quota")};
    }""")
    host.evaluate("guardian.hp=0")
    guest.wait_for_selector("#saveIssue:visible")
    assert host.evaluate("!duo.ready && !duo.otherReceipt && save.pending.id===1")
    guest.evaluate("Storage.prototype.setItem=window.originalWrite;true")
    guest.click("#retryWrite")
    for page in (host, guest):
        page.wait_for_function("duo.ready && save.pending.id===1")
    packet = host.evaluate("lockPacket()")
    assert guest.evaluate("""packet => {
        acceptLock(packet);
        return !acceptLock(packet) && coins()===675 && save.receipts.length===1;
    }""", packet)
    extract(guest)
    host.keyboard.press("e")
    host.click("#explore")
    host.wait_for_function('hero.zone==="gallery"')
    host.evaluate("hero.p.copy(echoPoint)")
    host.keyboard.press("e")
    host.click("#continueEcho")
    host.evaluate("hero.p.copy(returnPoint)")
    host.keyboard.press("e")
    host.click("#extract")
    finish(host, guest)
    host.click("#deliver")
    host.click("#temper")
    for page in (host, guest):
        page.reload()
        page.click("#play")
    assert host.evaluate("save.tempered && save.contract && save.memory && coins()===725 && !save.fragments")
    assert guest.evaluate("""!save.tempered && !save.memory && !save.contract &&
        coins()===675 && save.fragments===1 && save.weapon===2""")


def main():
    files = partial(GameFiles, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), files) as http, socket.socket(
        socket.AF_INET, socket.SOCK_DGRAM
    ) as stun, sync_playwright() as runtime:
        stun.bind(("127.0.0.1", 0))
        Thread(target=bindings, args=(stun,), daemon=True).start()
        Thread(target=http.serve_forever, daemon=True).start()
        browser = runtime.chromium.launch(
            executable_path=os.environ.get("CHROMIUM"),
            args=["--allow-loopback-in-peer-connection", "--enable-unsafe-swiftshader"],
        )
        url = f"http://127.0.0.1:{http.server_port}/"
        try:
            for test in (visitor, partners):
                errors = []
                pages = [player(browser, url, stun.getsockname()[1], errors) for _ in range(2)]
                test(*pages)
                assert not errors, errors
                for page in pages:
                    page.context.close()
                print(test.__name__, "OK")
        finally:
            browser.close()
            http.shutdown()


if __name__ == "__main__":
    main()
