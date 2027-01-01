"""Serve the static build and exercise the petition flow and A4 output in Chromium."""

import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from pypdf import PdfReader
from reply_assistance import verify_reply_assistance
from submission_history import verify_submission_history


class StaticHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def verify_petition(browser, url, tamil, artifacts):
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    page.add_init_script("""
        window.spoken = [];
        window.printCalls = 0;
        window.print = () => window.printCalls++;
        const voice = { lang: 'en-IN', localService: true };
        window.SpeechSynthesisUtterance = class {
            constructor(text) { this.text = text; }
        };
        speechSynthesis.getVoices = () => [voice];
        speechSynthesis.speak = (message) => {
            window.spoken.push(message.text);
            setTimeout(() => {
                message.onstart?.();
                message.onend?.();
            }, 5);
        };
    """)

    def button(english, tamil_label):
        return page.get_by_role("button", name=tamil_label if tamil else english, exact=True)

    page.goto(url)
    page.get_by_role("button", name="Start a complaint").click()
    if tamil:
        page.get_by_role("radio", name="தமிழ்").check()
    page.get_by_role("button", name="Continue", exact=True).click()
    next_answer = button("Continue", "தொடரவும்")
    page.locator("#description").fill("தெருவிளக்கு எரியவில்லை." if tamil else "The streetlight is out.")
    next_answer.click()
    page.locator("#location").fill("மாதிரி தெரு" if tamil else "Sample Street")
    next_answer.click()
    skip = button("Skip or clear this answer", "தவிர்க்கவும் அல்லது பதிலை நீக்கவும்")
    for _field in ("district", "authority", "service", "duration", "reference", "action"):
        skip.click()

    prepare = button("Prepare petition", "மனு தயாரிக்கவும்")
    expect(prepare).to_have_count(0)
    button("These details are correct", "இந்த விவரங்கள் சரியானவை").click()
    prepare.click()
    article = page.get_by_role("article")
    approve = button("Approve petition", "மனுவை அங்கீகரிக்கவும்")
    print_button = button("Print or save as PDF", "அச்சிடவும் அல்லது PDF ஆகச் சேமிக்கவும்")
    listen = button("Listen to petition", "மனுவைக் கேட்கவும்")
    reviewed = page.get_by_role("checkbox")
    download = button("Download text (.txt)", "உரையைப் பதிவிறக்கவும் (.txt)")
    expect(download).to_have_count(0)
    expect(approve).to_be_disabled()
    expect(print_button).to_have_count(0)
    expect(article.locator(".petition-address p").first).to_have_text("")
    expect(article.locator(".petition-address p").last).to_have_text("")
    expect(article.locator("ol")).to_have_count(0)
    page.emulate_media(media="print")
    expect(article).to_be_hidden()
    page.emulate_media(media="screen")

    page.locator("summary").click()
    subject = page.locator("#petition-subject")
    original_subject = subject.input_value()
    subject.fill("")
    reviewed.check()
    expect(approve).to_be_disabled()
    subject.fill(original_subject)
    expect(reviewed).not_to_be_checked()
    page.locator("#petition-sender").fill("மாதிரி நபர்\n7, மாதிரி தெரு" if tamil else "Sample Resident\n7 Sample Street")
    page.locator("#petition-recipient").fill("மாதிரி அலுவலகம்" if tamil else "Sample Office")
    page.locator("#petition-action").fill("விளக்கைச் சரிசெய்யவும்." if tamil else "Please repair the lamp.")
    page.locator("#petition-reference").fill("REF/7-42")
    page.locator("#petition-evidence").fill("A&B <photo>\n\nWard-7 “inspection”")

    sentence = (
        "மாதிரி தெருவில் தெருவிளக்கு எரியவில்லை. இரவில் பாதையைப் பார்க்கச் சிரமமாக உள்ளது."
        if tamil else "The streetlight on Sample Street has failed. Residents have difficulty seeing the path at night."
    )
    count = 58 if tamil else 4
    token = "கோ" * 90 if tamil else "AB" * 80
    lines = [
        f"Part{index:02d} {sentence} “A&B” <Ward-7> ₹50. {token if index == 0 else ''}".rstrip()
        for index in range(count)
    ]
    description = "\n".join(lines)
    page.locator("#petition-description").fill(description)
    assert article.get_by_role("listitem").all_text_contents() == ["A&B <photo>", "Ward-7 “inspection”"]
    assert article.locator("section[aria-label] > p").first.text_content() == description
    assert article.evaluate("node => node.scrollWidth <= node.clientWidth")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    if tamil:
        expect(listen).to_be_disabled()
    else:
        listen.click()
        page.wait_for_function("window.spoken.join('').includes('Part03')")
        expect(listen).to_be_enabled()
    reviewed.check()
    approve.click()
    expect(print_button).to_be_visible()
    page.locator("#petition-reference").fill("REF/7-43")
    expect(print_button).to_have_count(0)
    expect(download).to_have_count(0)
    expect(reviewed).not_to_be_checked()
    reviewed.check()
    approve.click()
    print_button.click()
    page.wait_for_function("window.printCalls === 1")

    with page.expect_download() as event:
        download.click()
    assert event.value.suggested_filename == "petition.txt"
    text_copy = event.value.path().read_text(encoding="utf8")
    assert "REF/7-43" in text_copy and "A&B <photo>" in text_copy
    assert ("மாதிரி தெரு" if tamil else "Sample Street") in text_copy
    assert ("தெருவிளக்குகள்" if tamil else "Petition regarding street lighting") in text_copy

    if tamil:
        assert page.evaluate("""async () => {
            await document.fonts.ready;
            return [...document.fonts].some(font => font.family.includes('Noto Sans Tamil') && font.status === 'loaded');
        }""")
    page.emulate_media(media="print")
    pdf = page.pdf(prefer_css_page_size=True, display_header_footer=False)
    (artifacts / ("tamil.pdf" if tamil else "english.pdf")).write_bytes(pdf)
    reader = PdfReader(BytesIO(pdf))
    assert (len(reader.pages) > 1 if tamil else len(reader.pages) == 1)
    extracted = []
    fonts = set()
    for sheet in reader.pages:
        assert abs(float(sheet.mediabox.width) - 595.28) < 1
        assert abs(float(sheet.mediabox.height) - 841.89) < 1
        extracted.append(sheet.extract_text())
        fonts.update(str(font.get_object()["/BaseFont"]) for font in sheet["/Resources"]["/Font"].values())
    text = "\n".join(extracted)
    assert all(text.count(f"Part{index:02d}") == 1 for index in range(count))
    assert "REF/7-43" in text and "A&B <photo>" in text
    assert "CivicVoice AI" not in text and "Print or save as PDF" not in text
    assert all(part.strip() for part in extracted)
    if tamil:
        assert any("NotoSansTamil" in name for name in fonts)
    else:
        assert all(label in text for label in ("Dear Sir or Madam", "Yours faithfully", "Signature", "Sample Resident"))
    print(f"{'Tamil' if tamil else 'English'}: {len(reader.pages)} A4 page(s), {sorted(fonts)}")
    page.close()


def main():
    build = Path("out").resolve()
    if not (build / "index.html").exists():
        raise SystemExit("Run npm run build before the browser tests.")
    channel = os.environ.get("CIVICVOICE_BROWSER", "chrome")
    artifacts = Path("test-results") / f"petition-{channel}"
    artifacts.mkdir(parents=True, exist_ok=True)
    handler = partial(StaticHandler, directory=build)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(channel=channel)
                for tamil in (False, True):
                    verify_petition(browser, f"http://127.0.0.1:{server.server_port}/", tamil, artifacts)
                verify_submission_history(browser, f"http://127.0.0.1:{server.server_port}/")
                verify_reply_assistance(browser, f"http://127.0.0.1:{server.server_port}/")
                browser.close()
        finally:
            server.shutdown()
            worker.join()


if __name__ == "__main__":
    main()
