"""Test actual downloads from the static build. Uses tests/requirements-browser.txt."""
from pathlib import Path
from datetime import datetime, timezone
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import os
import json
from io import BytesIO
from playwright.sync_api import expect, sync_playwright
from pypdf import PdfReader
from petition_print import StaticHandler


def exercise(browser, url, tamil, issue, index, folder):
    page = browser.new_page(viewport={"width": 390 if tamil else 1200, "height": 820},
                            is_mobile=tamil, has_touch=tamil, device_scale_factor=2 if tamil else 1, accept_downloads=True)
    page.clock.set_fixed_time(datetime(2026,12,31,12,tzinfo=timezone.utc))
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.add_init_script("""window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition =class {start(){this.onstart?.();
        this.onresult?.({results:[Object.assign([{transcript:window.answer}],{isFinal:true})]})} abort(){}}""")
    page.add_init_script("""const create = URL.createObjectURL.bind(URL); window.blobTypes = new Map();
        URL.createObjectURL = blob => {const url = create(blob); window.blobTypes.set(url,blob.type); return url};""")
    page.goto(url)
    def button(en, ta):
        return page.get_by_role("button", name=ta if tamil else en, exact=True)
    page.get_by_role("button",name="Start a complaint").click()
    if tamil:
        page.get_by_role("radio",name="தமிழ்").check()
    page.get_by_role("button",name="Continue",exact=True).click()
    def say(field, text):
        page.evaluate("s=>window.answer=s",text)
        button("Start recording","பதிவைத் தொடங்கவும்").click()
        expect(page.locator("#"+field)).to_have_value(text)
        button("Continue","தொடரவும்").click()
    say("description", issue + (" மூணு நாலு வருஷமா. மேலூர் கார்ப்பரேஷன்." if tamil else " for 3 to 4 years. Melur Corporation."))
    street = "மாதிரி தெரு" if tamil else "Sample Road"
    say("location",street)
    say("district","மதுரை" if tamil else "Madurai")
    page.get_by_role("button",name="இந்த நகராட்சியின்" if tamil else "maintained by this municipality").click()
    button("Skip or clear this answer","தவிர்க்கவும் அல்லது பதிலை நீக்கவும்").click()
    say("action","ஆய்வு செய்து சரிசெய்யவும்" if tamil else "Please inspect and repair")
    name = page.get_by_label("உங்கள் பெயர்" if tamil else "Your name",exact=True)
    address = page.get_by_label("உங்கள் வீட்டு முகவரி" if tamil else "Residential postal address",exact=True)
    button("Dictate sender details","அனுப்புநர் விவரங்களைக் கூறவும்").click()
    for control,value in ((name,"மாதிரி நபர்" if tamil else "Sample Resident"),
                          (address,"324, மாதிரி வீதி" if tamil else "324 Model Lane")):
        page.evaluate("s=>window.answer=s",value)
        button("Start recording","பதிவைத் தொடங்கவும்").click()
        expect(control).to_have_value(value)
    button("These details are correct","இந்த விவரங்கள் சரியானவை").click()
    expect(page.locator(".voice-panel strong")).to_contain_text("0452-2415239")
    button("Prepare petition","மனு தயாரிக்கவும்").click()
    article = page.get_by_role("article")
    for text in ["625106","324",street,"3–4"]:
        expect(article).to_contain_text(text)
    results=[]
    for long in ([False,True] if tamil else [False]):
        if long:
            page.locator("summary").first.click()
            page.locator("#petition-description").fill((issue+" "+street+"\n")*105)
        page.get_by_role("checkbox").check()
        button("Approve petition","மனுவை அங்கீகரிக்கவும்").click()
        with page.expect_download() as capture:
            button("Download PDF","PDF பதிவிறக்கம்").click()
        download=capture.value
        assert download.suggested_filename=="petition.pdf"
        data=download.path().read_bytes()
        assert data.startswith(b"%PDF-") and b"%%EOF" in data[-100:]
        href=page.locator('a[download="petition.pdf"]').get_attribute("href")
        mime=page.evaluate("url=>window.blobTypes.get(url)",href)
        assert mime=="application/pdf"
        reader=PdfReader(BytesIO(data),strict=True)
        assert len(reader.pages)>=(2 if long else 1)
        assert all(len(p.images)>0 and abs(float(p.mediabox.width)-595.28)<1 for p in reader.pages)
        filename=f"{'ta' if tamil else 'en'}-{index}-{'long' if long else 'short'}.pdf"
        (folder/filename).write_bytes(data)
        results.append(dict(file=filename,bytes=len(data),pages=len(reader.pages),mime=mime))
    page.close()
    return results


if __name__=="__main__":
    cases=[("The streetlight failed","எங்க தெருவுல தெருவிளக்கு எரியல"),("Potholes","சாலை குழி"),("No drinking water","குடிநீர் வரவில்லை"),("Garbage uncollected","குப்பை அகற்றவில்லை"),("Blocked drain","சாக்கடை அடைப்பு")]
    engine=os.environ.get("STEP28_ENGINE","chromium")
    folder=Path("test-results/step28-pdf" + ("" if engine=="chromium" else "-"+engine))
    folder.mkdir(exist_ok=True,parents=True)
    results=[]
    with ThreadingHTTPServer(("127.0.0.1",0),partial(StaticHandler,directory="out")) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=getattr(pw,engine).launch()
        for i,variants in enumerate(cases):
            for t,issue in enumerate(variants):
                results.extend(exercise(b,f"http://127.0.0.1:{server.server_port}/",bool(t),issue,i,folder))
                print(i,t,results[-1],flush=True)
        b.close()
        server.shutdown()
    (folder/"results.json").write_text(json.dumps(results,indent=2)+"\n",encoding="utf8")
