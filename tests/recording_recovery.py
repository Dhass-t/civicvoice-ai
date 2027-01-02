"""Chrome capture with simulated recognition and HTTP faults. No provider calls."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from petition_print import StaticHandler

wav = Path("test-results/voice/english.wav").resolve()
assert wav.is_file()
with ThreadingHTTPServer(("127.0.0.1",0),partial(StaticHandler,directory="out")) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/assistant/"
    browser=pw.chromium.launch(channel="chrome",args=["--use-fake-device-for-media-stream",
        "--use-file-for-fake-audio-capture="+str(wav)])
    page=browser.new_page(permissions=["microphone"])
    page.set_default_timeout(10000)
    page.add_init_script("""
        window.mics=[];
        window.SpeechRecognition=class {
            start(track) {this.track=track; mics.push(this); this.onstart()}
            abort(){}
            hear(words) {this.onresult({results:words.map(transcript=>[{transcript}])})}
        };
        const open=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia=async c=>window.input=await open(c);
    """)
    requests=[]
    def api(route):
        req=route.request
        if req.method=="GET":
            return route.fulfill(json={"available":True})
        assert req.headers["x-audio-consent"]=="yes"
        requests.append(req.post_data_buffer)
        if len(requests)==1:
            return route.abort("internetdisconnected")
        return route.fulfill(json={"text":"Street lights are broken."})
    page.route("**/api/petition/transcribe/",api)
    page.goto(url)
    box=page.get_by_role("textbox",name="Original complaint")
    box.fill("Existing answer.")
    panel=page.locator(".manual-recorder")
    panel.get_by_role("checkbox").check()
    panel.locator(".mic-button").click()
    page.wait_for_function("mics.length===1")
    page.evaluate("""()=>{
        mics[0].hear(["Street"]);
        mics[0].hear(["Street","lights"]);
        window.late=mics[0].onresult;
        mics[0].onend();
    }""")
    page.wait_for_function("mics.length===2")
    page.evaluate("""()=>{
        late({results:[[{transcript:"stale"}]]});
        mics[1].hear(["are"]);
        mics[1].onerror({error:"network"});
    }""")
    page.wait_for_function("mics.length===3")
    page.evaluate('mics[2].hear(["broken"])')
    assert page.evaluate("input.active && mics[0].track.readyState==='ended' && mics[2].track.readyState==='live'")
    page.wait_for_timeout(1400)
    expect(panel.locator("meter")).to_be_visible()
    panel.get_by_role("button",name="Stop recording").click()
    expect(panel.locator("audio")).to_be_visible()
    assert page.evaluate("!input.active && mics.every(m=>m.track.readyState==='ended')")
    expect(panel.locator("textarea")).to_have_value("Street lights are broken")
    expect(box).to_have_value("Existing answer.")
    assert not requests
    panel.get_by_role("checkbox").check()
    panel.get_by_role("button",name="Transcribe audio").click()
    expect(panel.get_by_role("alert")).to_be_visible()
    expect(panel.locator("textarea")).to_have_value("Street lights are broken")
    expect(panel.locator("audio")).to_be_visible()
    panel.get_by_role("button",name="Retry transcription").click()
    expect(panel.locator("textarea")).to_have_value("Street lights are broken.")
    assert len(requests)==2 and len(requests[0])>1000 and requests[0]==requests[1]
    assert requests[0].startswith(bytes.fromhex("1a45dfa3")) and b"A_OPUS" in requests[0][:4096]
    panel.get_by_role("button",name="Confirm and continue").click()
    expect(box).to_have_value("Existing answer. Street lights are broken.")
    expect(panel.locator("audio")).to_have_count(0)
    print("Recognition end, stale events, network interruption, retry with identical bytes, confirmation: PASS",flush=True)
    page.close()
    denied=browser.new_page(permissions=[])
    denied.goto(url)
    denied.locator(".manual-recorder .mic-button").click()
    expect(denied.get_by_role("alert").filter(has_text="Microphone access was blocked")).to_be_visible()
    denied.locator(".manual-recorder").get_by_role("button",name="Cancel recording").click()
    expect(denied.get_by_role("textbox",name="Original complaint")).to_be_enabled()
    print("Microphone permission denial and keyboard recovery: PASS",flush=True)
    browser.close()
    server.shutdown()
