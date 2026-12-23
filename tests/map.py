"""Run the lesson and check the map in the published Editor."""
import http.server
import threading
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright, expect

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(locale='ja-JP')
    for width in (375,1366):
        page.set_viewport_size({'width':width,'height':850})
        page.goto('http://127.0.0.1:%d/docs/map/' % server.server_port)
        expect(page.locator('#chance')).to_contain_text('5/10')
        page.check('#ordered')
        expect(page.locator('#chance')).to_contain_text('10/20')
        page.click('#many')
        expect(page.locator('#trials')).to_contain_text('/100')
        page.click('#next')
        expect(page.locator('#state')).to_contain_text('B → C')
        page.click('#end')
        expect(page.locator('#path')).to_contain_text('A → B → D → E')
        page.uncheck('#CD')
        expect(page.locator('#witness')).to_contain_text('反例：C')
        expect(page.locator('#trials')).to_contain_text('試行前')
        page.click('#end')
        expect(page.locator('#path')).to_contain_text('地図は木')
        page.uncheck('#DE')
        page.click('#end')
        expect(page.locator('#path')).to_contain_text('到達できない')
        page.click('#reset')
        page.click('#show')
        expect(page.locator('#srText')).to_contain_text('(-2,3)')
        expect(page.locator('#rsText')).to_contain_text('(-1,6)')
        page.select_option('#factor','1')
        expect(page.locator('#figures')).to_be_hidden()
        page.click('#show')
        for item in ['#srText','#rsText']:
            expect(page.locator(item)).to_contain_text('(-1,3)')
        assert page.evaluate('document.documentElement.scrollWidth')<=width
    print('lesson OK',flush=True)
    editor=page.locator('a.go').get_attribute('href')
    url=unquote(editor.split('project_url=')[1])
    page.route(url+'*',lambda r:r.fulfill(path=Path('docs/map/map.sb3').resolve(),content_type='application/octet-stream'))
    page.goto(editor,wait_until='domcontentloaded',timeout=90000)
    page.wait_for_function("()=>window.vm?.runtime?.getTargetForStage()?.variables.queue",timeout=90000)
    idle='()=>!window.vm.runtime.threads.some(t=>!t.updateMonitor)'
    def press(key):
        page.evaluate("key=>{window.vm.runtime.startHats('event_whenkeypressed',{KEY_OPTION:key})}",key)
        page.wait_for_function(idle)
    def read():
        return page.evaluate("()=>['queue','seen','depth'].map(k=>window.vm.runtime.getTargetForStage().variables[k].value)")
    for cut in (False,True):
        if cut:
            page.evaluate("()=>{window.vm.runtime.getTargetForStage().variables.graph.value=['BC','AD','AD','BC','']}")
        page.evaluate('window.vm.greenFlag()')
        page.wait_for_function(idle)
        assert read()==[['A'],['A'],[0]]
        for i in range(6):
            press('space')
            print(i,read(),flush=True)
        assert read()==([[],list('ABCD'),[0,1,1,2]] if cut else [[],list('ABCDE'),[0,1,1,2,3]])
    for key,point in [('1',[-42,63]),('2',[-21,126])]:
        press(key)
        actual=page.evaluate("()=>{const t=window.vm.runtime.targets.find(t=>!t.isStage&&t.isOriginal);return [t.x,t.y]}")
        print(key,actual,flush=True)
        assert actual==point
    browser.close()
