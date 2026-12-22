"""Atlas, export and migration/restore smoke test with a real browser."""
import json, os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
KEY="sinos-abismo.cp01"
legacy={"kills":3,"win":True,"rescued":True,"rune":"Impacto","weapon":3,"armor":7,
        "fallen":[0,1,2,3,4],"guardians":1,"fragments":1,"extractedAt":1,"memory":True}
with ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT))) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--disable-webgl"])
    try:
        page=browser.new_page(viewport={"width":844,"height":390},has_touch=True)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("dialog",lambda d:d.accept())
        url=f"http://127.0.0.1:{server.server_port}/"
        page.goto(url)
        page.evaluate("([key,s])=>localStorage.setItem(key,JSON.stringify(s))",[KEY,legacy])
        page.reload()
        page.click("#menuAtlas")
        assert page.locator(".atlasRegion").count()==6
        assert page.locator('.atlasRegion[data-playable=true]').count()==1
        assert page.evaluate("save.weapon===3 && save.fragments===1 && save.schemaVersion===1")
        assert json.loads(page.evaluate("k=>localStorage.getItem(k+'.cp04f-backup')",KEY))==legacy
        with page.expect_download() as dl:
            page.click("#atlasExport")
        assert json.loads(Path(dl.value.path()).read_text())==legacy
        page.locator("#atlasFile").set_input_files({"name":"invalid.json","mimeType":"application/json","buffer":b'{"weapon":999}'})
        page.wait_for_function("document.querySelector('#atlasStatus').textContent.includes('Não restaurado')")
        assert page.evaluate("save.weapon===3")
        changed={**legacy,"fragments":0}
        with page.expect_navigation():
            page.locator("#atlasFile").set_input_files({"name":"valid.json","mimeType":"application/json","buffer":json.dumps(changed).encode()})
        assert page.evaluate("save.fragments===0 && save.weapon===3")
        assert json.loads(page.evaluate("k=>localStorage.getItem(k+'.antes-restauracao')",KEY))==legacy
        page.click("#play")
        page.click("#openBag")
        page.click("#bagAtlas")
        assert page.locator("#atlasImport").is_disabled()
        assert not errors, errors
        print("Atlas, migração, exportação e restauração OK")
    finally:
        browser.close()
        server.shutdown()
