from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
url=(ROOT/'cappadociatourbooking-preview.html').resolve().as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--allow-file-access-from-files'])
    page=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
    failures=[]
    page.on('pageerror',lambda error:failures.append(str(error)))
    page.set_content((ROOT/'cappadociatourbooking-preview.html').read_text('utf8'),wait_until='load',timeout=15000)
    page.screenshot(path=str(ROOT/'preview-desktop.png'),full_page=True)
    print('home cards',page.locator('.tour-card').count())
    page.locator('a[href="#tours"]').first.click()
    page.wait_for_function("document.querySelectorAll('.tour-card').length===41",timeout=8000)
    print('list cards',page.locator('.tour-card').count())
    page.locator('#filter').fill('ATV')
    print('ATV filtered cards',page.locator('.tour-card').count())
    assert page.locator('.tour-card').count()==1
    page.evaluate("location.hash='#tour/2-days-cappadocia-from-istanbul'")
    print('PDF quote default',page.locator('#total').inner_text())
    assert page.locator('#total').inner_text()=='$1,470'
    page.locator('button[data-tier="high"]').click()
    print('PDF quote high',page.locator('#total').inner_text())
    assert page.locator('#total').inner_text()=='$1,720'
    print('PDF WhatsApp',page.locator('#wa-link').get_attribute('href')[:80])
    page.evaluate("location.hash='#tour/cappadocia-balloon-standard'")
    print('reference quote',page.locator('#total').inner_text())
    assert page.locator('#total').inner_text()=='Teklif gerekli'
    print('reference content',page.locator('h1').first.inner_text())
    page.screenshot(path=str(ROOT/'preview-detail.png'),full_page=True)
    mobile=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    mobile.on('pageerror',lambda error:failures.append('mobile: '+str(error)))
    mobile.set_content((ROOT/'cappadociatourbooking-preview.html').read_text('utf8'),wait_until='load',timeout=15000)
    mobile.screenshot(path=str(ROOT/'preview-mobile.png'),full_page=True)
    print('mobile width',mobile.evaluate('document.documentElement.scrollWidth'), 'viewport',390)
    print('JS errors',failures)
    assert not failures
    assert mobile.evaluate('document.documentElement.scrollWidth')<=390
    browser.close()
