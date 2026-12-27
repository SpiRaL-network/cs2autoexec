"""Opens the interface in Chrome with a fake backend and saves screenshots. Usage: python preview.py OUT_DIR [fr|en]"""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parents[2]; out = pathlib.Path(sys.argv[1]); out.mkdir(exist_ok=True)
lang = sys.argv[2] if len(sys.argv) > 2 else 'fr'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root / 'ui'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
fx = lambda n: (root / 'test/fixtures' / n).read_text()
files = dict(machine=fx('cs2_machine_convars.vcfg'), user=fx('cs2_user_convars_0_slot0.vcfg'), keys=fx('cs2_user_keys_0_slot0.vcfg'), video=fx('cs2_video.txt'), defaultKeys='', autoexec=fx('autoexec.cfg'))
mock = """const F=%s;window.calls=[];window.go={main:{App:{Find:async()=>({steam:'x',cfgDir:'x',running:false,backup:'1',accounts:[{id:'1',name:"SpiRaL",modified:1}]}),Read:async()=>F,Apply:async(...a)=>{calls.push(['apply',...a]);return 'b'},Restore:async()=>calls.push(['restore']),OpenProfile:async()=>window.nextOpen||'',SaveProfile:async(...a)=>{calls.push(['save',...a]);return 'x'},ExportFiles:async()=>'x'}}}""" % json.dumps(files)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport=dict(width=1080, height=820), locale='fr-FR' if lang == 'fr' else 'en-US')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.add_init_script(mock); pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_function("document.querySelectorAll('.row').length>3")
    tabs = pg.locator('#tabs button').count()
    for i in range(tabs):
        pg.locator('#tabs button').nth(i).click()
        for j in range(pg.locator('#sections button').count()):
            pg.locator('#sections button').nth(j).click(); pg.screenshot(path=out / f'{i}-{j}.png')
            over = pg.evaluate("document.documentElement.scrollWidth>innerWidth || [...document.querySelectorAll('.row *')].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline'&&e.tagName!='INPUT')")
            if over: print('overflow', i, j)
    # rebind: F8 on "Avancer", then crosshair gap, then apply
    pg.locator('#tabs button').nth(3).click(); pg.locator('#sections button').nth(1).click()
    pg.locator('.add').first.click(); pg.screenshot(path=out / 'listen.png'); pg.keyboard.press('b')
    print('status:', pg.locator('#status').inner_text())
    pg.locator('.key button').first.click(); pg.mouse.click(500, 500, button='middle'); pg.wait_for_timeout(500)
    print('keys:', pg.locator('.row').first.inner_text().replace('\n', ' | '))
    pg.locator('#tabs button').nth(4).click(); pg.locator('#sections button').nth(0).click(); pg.locator('input[type=number]').nth(3).fill('4'); pg.keyboard.press('Tab'); pg.screenshot(path=out / 'changed.png')
    pg.locator('#tabs button').nth(0).click(); pg.locator('#sections button').nth(1).click(); pg.locator('select').nth(4).select_option('8'); 
    pg.locator('#apply').click(); pg.wait_for_selector('dialog[open]'); pg.screenshot(path=out / 'apply.png'); pg.locator('dialog .primary').click()
    pg.wait_for_function('calls.length>0'); c = pg.evaluate('calls[0]')
    print('files:', list(c[2]), '| video changed:', [l.strip() for l in c[3].splitlines() if l not in files['video'].splitlines()])
    print([l for l in c[2]['autoexec.cfg'].splitlines() if 'cl_crosshair_gap' in l or 'scancode5"' in l or '+forward' in l])
    print('errors:', errs); b.close()
