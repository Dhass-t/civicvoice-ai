"""Local production Next build, real browser capture, mocked Gemini and no external traffic."""
import json
import subprocess
import wave
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from pypdf import PdfReader

examples=json.loads(Path("tests/step31.json").read_text(encoding="utf-8"))
folder=Path("test-results/step31")
folder.mkdir(exist_ok=True,parents=True)
wav=Path("test-results/voice/step31.wav").resolve()
server=subprocess.Popen(["node","tests/step31_server.mjs"],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
    for line in server.stdout:
        if line.startswith("PORT="):
            url="http://127.0.0.1:"+line.split("=")[1].strip()+"/"
            break
    else:
        raise RuntimeError("No production build")
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome",args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream",
            "--use-file-for-fake-audio-capture="+str(wav)])
        for lang,text in examples.items():
            ta=lang=="ta"
            page=browser.new_page(**(pw.devices["Pixel 5"] if lang!="en" else {"viewport":{"width":1280,"height":900}}))
            page.set_default_timeout(9000)
            page.clock.set_fixed_time("2027-01-02T10:00:00Z")
            page.route("**/*",lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("console",lambda m:errors.append(m.text[:140]) if m.type=="error" else None)
            stages=[]
            def response(r):
                if "/api/" in r.url:
                    print(lang,r.status,r.url,flush=True)
                    if r.status!=200:errors.append(r.url)
                    if r.request.method=="POST" and r.url.endswith("/api/petition/"):
                        stage=r.request.post_data_json["stage"]
                        data=r.json()
                        stages.append((stage,data.get("provider")))
                        (folder/(lang+"-"+stage+".json")).write_text(json.dumps(data,ensure_ascii=False),encoding="utf8")
                        if stage=="extract":
                            assert json.loads(r.request.post_data_json["input"])["text"]==text
            page.on("response",response)
            def snap(name):
                page.screenshot(path=folder/(lang+"-"+name+".png"),full_page=True)
            page.goto(url)
            page.get_by_text("Open petition assistant",exact=False).first.click()
            page.wait_for_url("**/assistant/")
            if ta:page.get_by_label("Language",exact=True).select_option("ta")
            snap("empty")
            if lang=="en":
                page.get_by_label("Send my entire",exact=False).check()
            box=page.get_by_role("textbox",name="அசல் புகார்" if ta else "Original complaint",exact=True)
            if lang=="en" and wav.is_file():
                panel=page.locator(".manual-recorder")
                panel.get_by_role("button",name="Start recording").click()
                expect(panel.locator("meter")).to_be_visible()
                with wave.open(str(wav)) as f:
                    page.wait_for_timeout(1000*f.getnframes()/f.getframerate())
                panel.get_by_role("button",name="Stop recording").click()
                expect(panel.locator("audio")).to_be_visible()
                panel.get_by_role("checkbox").check()
                panel.get_by_role("button",name="Transcribe audio").click()
                expect(panel.locator("textarea")).to_have_value(text)
                snap("transcript")
                panel.get_by_role("button",name="Confirm and continue").click()
            else:
                box.fill(text)
                snap("transcript")
                page.get_by_role("button",name="விவரங்களைச் சரிபார்" if ta else "Review facts",exact=True).click()
            expect(page.locator("#fact-name")).to_be_visible()
            snap("populated")
            for key,value in dict(name="தாசரதன்" if ta else "Dhasarathan",houseNumber="12",street="வடக்கு தெரு" if ta else "North Street",
                landmark="அஞ்சலகம்" if ta else "Post Office",town="சிங்கம்புணரி" if ta else "Singampunari",district="சிவகங்கை" if ta else "Sivaganga",
                state="தமிழ்நாடு" if ta else "Tamil Nadu",duration="4 முதல் 5 ஆண்டுகள்" if ta else "4–5 years",enclosures="புகைப்படங்கள்" if ta else "Photographs",
                localBody="சிங்கம்புணரி பேரூராட்சி" if ta else "Singampunari Town Panchayat").items():
                expect(page.locator("#fact-"+key)).to_have_value(value)
            expect(page.locator("#office")).to_contain_text("630502")
            check=page.locator("#facts-confirm")
            expect(check).to_be_disabled()
            page.locator("#asset").check()
            expect(check).to_be_disabled()
            snap("clarification")
            page.locator("#hand").check()
            expect(check).to_be_enabled()
            label=page.locator("label[for=facts-confirm]")
            if lang=="en":label.click()
            elif ta:label.tap()
            else:check.focus();check.press("Space")
            expect(check).to_be_checked()
            page.locator("#fact-impact").fill("சிரமம்" if ta else "Travel is difficult.")
            expect(check).not_to_be_checked()
            check.check()
            snap("confirmed")
            page.get_by_role("button",name="மனுவைத் தயாரி" if ta else "Prepare petition",exact=True).click()
            preview=page.locator(".assistant-letter")
            expect(preview).to_be_visible()
            letter=preview.inner_text()
            assert ("இணைப்புகள்" if ta else "Enclosures") not in letter
            assert "630502" in letter and ("சாலை" if ta else "roads") in letter and ("தெருவிளக்கு" if ta else "street lighting") in letter
            if lang=="en":assert stages==[(k,"gemini") for k in ("extract","draft","review")],stages
            else:assert not stages
            page.get_by_label("முழு மனுவையும்" if ta else "I reviewed the complete",exact=False).check()
            snap("preview")
            with page.expect_download() as event:
                page.get_by_role("button",name="PDF பதிவிறக்கு" if ta else "Download PDF",exact=True).click()
            path=folder/(lang+".pdf")
            event.value.save_as(path)
            pdf=PdfReader(path,strict=True)
            result=" ".join(p.extract_text() for p in pdf.pages)
            assert "630502" in result and ("தாசரதன்" if ta else "Dhasarathan") in result and "12" in result
            assert ("சிரமம்" if ta else "Travel is difficult.") in result
            assert ("புகைப்படங்கள்" if ta else "Photographs") not in result
            assert ("4 முதல் 5 ஆண்டுகள்" if ta else "4–5 years") in result
            assert not errors,errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            print(lang,"PASS",len(pdf.pages),stages,flush=True)
            page.close()
        browser.close()
finally:
    server.stdin.close()
    server.wait(timeout=8)
