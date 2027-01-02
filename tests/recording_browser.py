"""Real Chrome encoder with synthetic microphone input. No cloud or physical device."""
import sys
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from petition_print import StaticHandler

fixture, seconds = sys.argv[1], int(sys.argv[2])
folder = Path("test-results/voice")
wav = (folder / (fixture+".wav")).resolve()
assert wav.is_file()
with ThreadingHTTPServer(("127.0.0.1", 0), partial(StaticHandler, directory="out")) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(channel="chrome", args=[
        "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
        "--use-file-for-fake-audio-capture="+str(wav)])
    mobile = fixture in ("mixed","pauses")
    page = browser.new_page(**(pw.devices["Pixel 5"] if mobile else {}))
    page.set_default_timeout(10000)
    page.on("pageerror",lambda ex: print("page error",ex,flush=True))
    page.goto(f"http://127.0.0.1:{server.server_port}/assistant/")
    if fixture=="tamil":
        page.get_by_label("Language",exact=True).select_option("ta")
    panel = page.locator(".manual-recorder")
    mic = panel.locator(".mic-button")
    mic.click()
    expect(panel.locator('[data-recording="true"]')).to_be_visible()
    print(browser.version,fixture,"started",flush=True)
    for i in range(seconds):
        page.wait_for_timeout(1000)
        if i+1 in (10,60,seconds):
            print(fixture,i+1,panel.get_by_role("timer").inner_text(),flush=True)
            assert panel.locator('[data-recording="true"]').is_visible()
    if fixture=="mixed":
        panel.get_by_role("button",name="Pause",exact=True).click()
        page.wait_for_timeout(500)
        t = panel.get_by_role("timer").inner_text()
        page.wait_for_timeout(3000)
        assert panel.get_by_role("timer").inner_text()==t
        panel.get_by_role("button",name="Resume",exact=True).click()
        page.wait_for_timeout(3000)
    mic.click()
    audio = panel.locator("audio")
    expect(audio).to_be_visible()
    metrics = audio.evaluate("""async a=>{
        const blob=await (await fetch(a.src)).blob();
        const ctx=new AudioContext();
        const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());
        const data=decoded.getChannelData(0);
        const peaks=[];
        for(let start=0;start<data.length;start+=decoded.sampleRate){
            let max=0;
            for(const v of data.subarray(start,start+decoded.sampleRate)) max=Math.max(max,Math.abs(v));
            peaks.push(Math.round(max*1000));
        }
        await ctx.close();
        await a.play();
        await new Promise(r=>setTimeout(r,400));
        a.pause();
        return {duration:decoded.duration,bytes:blob.size,peaks,played:a.currentTime};
    }""")
    print(fixture,metrics,flush=True)
    assert metrics["duration"]>=seconds-1 and metrics["played"]>0
    assert max(metrics["peaks"][:4])>10 and max(metrics["peaks"][-4:])>10
    if fixture=="pauses":
        from itertools import groupby
        gaps=[len(list(group)) for silent,group in groupby(metrics["peaks"],key=lambda p:p<5) if silent]
        print("silent full seconds",gaps,flush=True)
        assert len(gaps)>=3 and max(gaps)>=18
    browser.close()
    server.shutdown()
