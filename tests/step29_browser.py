"""Generate and parse five synthetic downloads through the assistant's normal UI."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from pypdf import PdfReader
from petition_print import StaticHandler

target = Path("test-results/step29")
target.mkdir(parents=True, exist_ok=True)
cases = ["no street lights no roads", "There are potholes at Model Lane.",
         "Garbage has accumulated near Model Lane.", "The drain is blocked at Model Lane.",
         "மாதிரி தெருவில் தெருவிளக்கு எரியவில்லை."]
with ThreadingHTTPServer(("127.0.0.1", 0), partial(StaticHandler, directory="out")) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    for index, complaint in enumerate(cases):
        page = browser.new_page(viewport={"width":390,"height":844})
        page.add_init_script("""window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition = class {
            continuous = false;
            start() { window.mic = this; this.onstart(); }
            stop() { this.onend(); }
            abort() {}
            hear(words, final=true) {
                this.onresult({results:words.map((transcript,i) =>
                    Object.assign([{transcript}],{isFinal:final || i < words.length-1}))});
            }
        }""")
        page.clock.set_fixed_time("2027-01-01T09:00:00Z")
        page.goto(f"http://127.0.0.1:{server.server_port}/assistant/")
        ta = index == 4
        if ta:
            page.get_by_label("Language",exact=True).select_option("ta")
        box = page.get_by_role("textbox",name="அசல் புகார்" if ta else "Original complaint",exact=True)
        if index in (0,4):
            record = page.locator(".mic-button")
            record.click()
            assert page.evaluate("mic.continuous && mic.lang") == ("ta-IN" if ta else "en-IN")
            first, second = complaint.split(" ",1)
            page.evaluate("s=>mic.hear([s])",first)
            page.evaluate("s=>mic.hear([s,'incorrect'],false)",first)
            page.evaluate("parts=>mic.hear(parts)",[first,second])
            expect(box).to_be_disabled()
            record.click()
            expect(box).to_have_value(complaint)
            record.click()
            page.evaluate("mic.hear(['extra'])")
            record.click()
            expect(box).to_have_value(complaint+" extra")
        box.fill(complaint)
        page.get_by_role("button",name="விவரங்களைச் சரிபார்" if ta else "Review facts",exact=True).click()
        entries = [
            ("முழுப் பெயர்","Applicant full name","மாதிரி குடியிருப்பாளர்" if ta else "Sample Resident"),
            ("முழு அஞ்சல் முகவரி","Complete postal address","12 மாதிரி தெரு, மேலூர் 625106" if ta else "12 Model Lane, Melur 625106"),
            ("ஊர்","Village or town","மேலூர்" if ta else "Melur"),
            ("மாவட்டம்","District","மதுரை" if ta else "Madurai"),
            ("தெரு","Affected street","மாதிரி தெரு" if ta else "Model Lane"),
            ("கோரிக்கைகள்","Requested actions","தயவுசெய்து ஆய்வு செய்யவும்." if ta else "Please inspect the affected location."),
            ("முந்தைய மனு விவரம் அல்லது இல்லை","Previous complaint details, or No","இல்லை" if ta else "No"),
        ]
        for local,english,value in entries:
            page.get_by_label(local if ta else english,exact=True).fill(value)
        checks = page.get_by_role("checkbox")
        checks.nth(0).check()
        checks.nth(1).check()
        page.get_by_role("button",name="மனுவைத் தயாரி" if ta else "Prepare petition",exact=True).click()
        download = page.get_by_role("button",name="PDF பதிவிறக்கு" if ta else "Download PDF",exact=True)
        expect(download).to_be_disabled()
        checks.nth(2).check()
        with page.expect_download() as event:
            download.click()
        path = target / f"sample-{index+1}.pdf"
        event.value.save_as(path)
        reader = PdfReader(path,strict=True)
        text = " ".join(p.extract_text() for p in reader.pages)
        assert path.stat().st_size > 1000 and len(reader.pages) >= 1
        assert "625106" in text and ("Sample Resident" in text if not ta else "மாதிரி தெரு" in text)
        print(path.name, path.stat().st_size, len(reader.pages), "pages; text extracted",flush=True)
        page.close()
    browser.close()
    server.shutdown()

