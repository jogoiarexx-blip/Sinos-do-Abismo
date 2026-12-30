"""Teste sintético do desenho de 4 heróis e 30 inimigos. Requer Playwright e Chromium.
Execute python tests/cp04e_carga.py [segundos] [largura] [altura] no repositório.
É uma cena local animada, sem rede ou IA. Para uma medida de hardware use o navegador do aparelho.
"""
import json
import os
from pathlib import Path
import sys
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright


def run(seconds, width, height):
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as runtime:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = runtime.chromium.launch(
            executable_path=os.environ.get("CHROMIUM"),
            args=["--enable-unsafe-swiftshader", "--enable-precise-memory-info"],
        )
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=width <= 1280)
        page.set_default_timeout((seconds + 60) * 1000)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.evaluate("""() => {
          if (renderer.compat) throw Error("A medição exige WebGL");
          options.video=innerWidth*innerHeight>921600?"high":"low";
          resize();
          start(false);
          for (const mob of mobs) scene.remove(mob.root);
          mobs.length=0;
          hero.p.set(19,0,0);
          const actors=Array.from({length:33},(_,i)=>actor(i>=3));
          for (let i=3;i<33;i++) warning(actors[i]);
          window.measure={frames:[],triangles:0,peak:0,draws:0,textures:0,start:0,end:0};
          function step(time) {
            actors.forEach((a,i)=>{
              const phase=i*2.4+time*.0002,d=2.1+i*.13;
              a.p.set(19+Math.cos(phase)*d,0,Math.sin(phase)*d);
              a.root.rotation.y=-phase;
              a.arm.rotation.x=Math.cos(i+time*.006);
              a.legs[0].rotation.x=Math.sin(phase*18)*.4;
              a.legs[1].rotation.x=-a.legs[0].rotation.x;
              if (a.meter) a.meter.quaternion.copy(a.root.quaternion).invert().multiply(cam.quaternion);
            });
            const m=window.measure;
            if (m.start) {
              m.frames.push(time-m.end);
              m.triangles=Math.max(m.triangles,renderer.info.render.triangles);
              m.draws=Math.max(m.draws,renderer.info.render.calls);
              m.textures=Math.max(m.textures,renderer.info.memory.textures);
              m.peak=Math.max(m.peak,performance.memory?.usedJSHeapSize||0);
              m.end=time;
            } else if (time>3000) {
              m.initial=performance.memory?.usedJSHeapSize||0;
              m.start=m.end=time;
            }
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }""")
        page.wait_for_function(f"measure.end-measure.start>={seconds*1000}")
        result = page.evaluate("""() => {
          const {start,end,frames,draws,textures,peak}=measure;
          frames.sort((a,b)=>a-b);
          return {seconds:(end-start)/1000,frames:frames.length,fps:frames.length*1000/(end-start),
            median:frames[Math.floor(frames.length/2)],p95:frames[Math.floor(frames.length*.95)],
            maxDraws:draws,maxTextures:textures,maxTriangles:measure.triangles,
            jsHeapStart:measure.initial,jsHeapPeak:peak,jsHeapEnd:performance.memory?.usedJSHeapSize||0,
            profile:options.video,resolution:[renderer.domElement.width,renderer.domElement.height]};
        }""")
        print(json.dumps(result))
        browser.close()
        server.shutdown()
        assert not errors, errors
        assert 0 < result["maxDraws"] <= 150, result
        assert 0 < result["maxTextures"] <= 2, result


if __name__ == "__main__":
    run(*[int(sys.argv[i+1]) if len(sys.argv)>i+1 else n for i,n in enumerate([600,1280,720])])
