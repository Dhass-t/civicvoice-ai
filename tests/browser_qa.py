"""Run isolated Playwright checks against the production static export."""

import json
import os
import traceback
from functools import partial
from datetime import datetime, timezone
from http.server import ThreadingHTTPServer
from importlib.util import find_spec
from pathlib import Path
from threading import Thread
from time import perf_counter

from playwright.sync_api import expect, sync_playwright

from petition_print import StaticHandler, verify_petition
from submission_history import approve, button, exercise_demo, verify_submission_history


class FixtureBrowser:
    """Give every test context the same directory date while keeping timers live."""

    def __init__(self, browser):
        self.browser = browser

    def new_context(self, **options):
        context = self.browser.new_context(timezone_id="UTC", **options)
        context.clock.set_fixed_time(datetime(2026, 12, 30, 12, tzinfo=timezone.utc))
        return context

    def new_page(self, **options):
        page = self.browser.new_page(timezone_id="UTC", **options)
        page.clock.set_fixed_time(datetime(2026, 12, 30, 12, tzinfo=timezone.utc))
        return page


def local_page(browser, url, width=320):
    page = browser.new_page(viewport={"width": width, "height": 844})
    page.set_default_timeout(3000)
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    return page


def start(page, url):
    page.goto(url)
    button(page, "Start a complaint").click()
    button(page, "Continue").click()


def enter(page, field, value):
    page.locator(f"#{field}").fill(value)
    button(page, "Continue").click()


def missing_location(browser, url):
    page = local_page(browser, url)
    try:
        start(page, url)
        enter(page, "description", "A streetlight stopped working on Thursday morning.")
        location = page.get_by_role("textbox", name="Street or nearby landmark")
        expect(location).to_be_visible(timeout=1500)
        expect(location).to_have_value("")
        button(page, "Continue").click()
        expect(location).to_be_focused()
        expect(location).to_have_attribute("aria-invalid", "true")
        expect(page.get_by_role("alert").filter(has_text="Enter or select a value")).to_be_visible()
        expect(button(page, "Prepare petition")).to_have_count(0)
    finally:
        page.close()


def location_and_jurisdiction(browser, url):
    page = local_page(browser, url)
    try:
        start(page, url)
        enter(page, "description", "A streetlight failed in the rain.")
        expect(page.locator("#location")).to_have_value("")
        enter(page, "location", "heavy rain")
        expect(page.locator("#location")).to_be_focused()
        expect(page.locator("#location")).to_have_attribute("aria-describedby", "location-error")
        enter(page, "location", "Sample Road")
        enter(page, "district", "Bengaluru")
        enter(page, "authority", "BBMP")
        expect(button(page, "Greater Chennai Corporation service")).to_have_count(0)
        expect(page.locator("#duration")).to_be_visible()
        for _ in range(3):
            button(page, "Skip or clear this answer").click()
        button(page, "These details are correct").click()
        expect(page.get_by_text("outside our Tamil Nadu directory", exact=False)).to_be_visible()
        expect(page.locator(".voice-panel a")).to_have_count(0)
        button(page, "Prepare petition").click()
        page.locator("summary").click()
        page.locator("#petition-location").fill("yesterday")
        page.get_by_role("checkbox").check()
        expect(button(page, "Approve petition")).to_be_disabled()
        expect(page.locator("#petition-location-error")).to_be_visible()
        page.locator("#petition-location").fill("Sample Road")
        approve(page)
        expect(button(page, "Print or save as PDF")).to_be_visible()
        expect(button(page, "Prepare email")).to_have_count(0)
        expect(page.locator(".handoff a")).to_have_count(0)
    finally:
        page.close()


def reply_instructions(browser, url):
    page = local_page(browser, url)
    try:
        page.goto(url)
        button(page, "Understand a reply").click()
        source = ("Your complaint has been rejected.\nPlease appeal within 10 days.\n"
                  "Please submit the address proof by 5 January 2027, not the original.")
        page.locator("#reply-text").fill(source)
        button(page, "Check reply text").click()
        assert page.locator(".reply-original").text_content() == source
        for title in ["Rejection mentioned", "Appeal instructions", "Requested action", "Possible document request"]:
            expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
        expect(page.get_by_role("heading", name="Possible deadline")).to_have_count(2)
        page.get_by_role("checkbox", name="Include in follow-up · Please appeal within 10 days.", exact=True).check()
        button(page, "Generate follow-up draft").click()
        expect(page.get_by_role("article")).to_contain_text("Please appeal within 10 days.")
        expect(page.get_by_role("article")).not_to_contain_text("address proof")
    finally:
        page.close()


def conflicting_operator(browser, url):
    page = local_page(browser, url)
    try:
        start(page, url)
        enter(page, "description", "A housing association owns this gated community streetlight. Location: Sample Junction.")
        enter(page, "district", "Chennai")
        enter(page, "authority", "GCC")
        button(page, "Greater Chennai Corporation service").click()
        for _ in range(3):
            button(page, "Skip or clear this answer").click()
        expect(button(page, "Prepare petition")).to_have_count(0)
        button(page, "These details are correct").click()
        expect(page.get_by_text("Department unresolved.", exact=False)).to_be_visible(timeout=1500)
    finally:
        page.close()


def tamil_zero_typing(browser, url):
    """Synthetic recognizer responses only. Never opens a microphone."""
    page = local_page(browser, url, 390)
    try:
        page.add_init_script("""
            window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition = class {
                start() {
                    if (this.lang !== 'ta-IN') throw Error('Unexpected locale');
                    this.onstart?.();
                    const transcript = window.mockAnswer;
                    setTimeout(() => this.onresult?.({results: [[{transcript}]]}), 10);
                }
                abort() {}
            };
        """)
        page.goto(url)
        button(page, "Start a complaint").click()
        page.get_by_role("radio", name="தமிழ்").check()
        button(page, "Continue").click()

        def dictate(field, answer, retry=False):
            page.evaluate("answer => { window.mockAnswer = answer; }", answer)
            button(page, "மீண்டும் பதிவு செய்யவும்" if retry else "பதிவைத் தொடங்கவும்").click()
            expect(page.locator("#" + field)).to_have_value(answer)

        def proceed():
            button(page, "தொடரவும்").click()

        dictate("description", "தெருவிளக்கு எரியவில்லை")
        proceed()
        dictate("location", "மாதிரி தெரு")
        dictate("location", "மாதிரி தெரு பள்ளி அருகில்", retry=True)
        proceed()
        dictate("district", "சென்னை")
        proceed()
        dictate("authority", "பெருநகர சென்னை மாநகராட்சி")
        proceed()
        button(page, "பெருநகர சென்னை மாநகராட்சி சேவை").click()
        dictate("duration", "மூன்று நாட்களாக")
        proceed()
        button(page, "தவிர்க்கவும் அல்லது பதிலை நீக்கவும்").click()
        dictate("action", "தெருவிளக்கை சரிசெய்யவும்")
        proceed()
        expect(button(page, "மனு தயாரிக்கவும்")).to_have_count(0)
        button(page, "இந்த விவரங்கள் சரியானவை").click()
        expect(page.locator(".voice-panel strong")).to_contain_text("1913")
        button(page, "மனு தயாரிக்கவும்").click()
        article = page.get_by_role("article")
        expect(article).to_contain_text("மாதிரி தெரு பள்ளி அருகில்")
        expect(article).to_contain_text("தெருவிளக்கை சரிசெய்யவும்")
        page.get_by_role("checkbox").check()
        button(page, "மனுவை அங்கீகரிக்கவும்").click()
        expect(button(page, "அச்சிடவும் அல்லது PDF ஆகச் சேமிக்கவும்")).to_be_visible()
    finally:
        page.close()


def voice_diagnostics(browser, url):
    page = local_page(browser, url)
    try:
        page.add_init_script("""
            window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition = undefined;
            window.webkitSpeechRecognition = undefined;
            window.voices = [{lang: 'en-IN', localService: true}];
            speechSynthesis.getVoices = () => window.voices;
            speechSynthesis.cancel = () => {};
            speechSynthesis.speak = msg => { window.last = msg; setTimeout(() => msg.onstart?.(), 5); };
            window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        """)
        page.goto(url + "voice/")
        expect(page.get_by_text("Unavailable", exact=True)).to_be_visible()
        expect(button(page, "பதிவைத் தொடங்கவும்")).to_be_disabled()
        play = button(page, "ஒலியைச் சோதிக்கவும்")
        expect(play).to_be_disabled()
        page.evaluate("""() => {
            voices.push({lang:'ta-IN',localService:true});
            speechSynthesis.dispatchEvent(new Event('voiceschanged'));
        }""")
        expect(play).to_be_enabled()
        page.locator("select").select_option("0.8")
        play.click()
        button(page, "இடைநிறுத்து").click()
        button(page, "தொடர்ந்து கேட்கவும்").click()
        assert page.evaluate("last.lang === 'ta-IN' && last.rate === 0.8")
        button(page, "ஒலியை நிறுத்தவும்").click()
        button(page, "மீண்டும் கேளுங்கள்").click()
        button(page, "English").click()
        expect(button(page, "Test playback")).to_be_enabled()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    finally:
        page.close()


def voice_commands(browser, url):
    page = local_page(browser, url, 390)
    try:
        page.add_init_script("""
            window.calls = [];
            window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition = class {
                start() {
                    if (this.lang !== 'ta-IN') throw Error('Wrong language');
                    window.liveMic = this;
                    this.onstart?.();
                }
                abort() { window.liveMic = null; }
                stop() { this.onend?.(); }
            };
            window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
            speechSynthesis.getVoices = () => [{lang:'ta-IN', localService:true}];
            speechSynthesis.cancel = () => {};
            speechSynthesis.speak = msg => {
                if (window.liveMic) throw Error('Capture overlap');
                calls.push(msg.text);
                setTimeout(() => msg.onstart?.(), 5);
            };
        """)
        page.goto(url)
        button(page, "தமிழில் பேசுங்கள்").click()
        record = button(page, "பதிவைத் தொடங்கவும்")
        command = button(page, "குரல் கட்டளை")
        stop = button(page, "ஒலியை நிறுத்தவும்")
        expect(stop).to_be_visible()
        expect(record).to_be_disabled()
        stop.click()
        record.click()
        expect(command).to_be_disabled()
        expect(button(page, "வழிமுறைகளைக் கேளுங்கள்")).to_be_disabled()
        page.evaluate("liveMic.onerror({error:'network'})")
        expect(page.get_by_role("alert").filter(has_text="இணைப்பு துண்டிக்கப்பட்டது")).to_be_visible()

        def speak(control, text):
            control.click()
            page.evaluate("""text => {
                const result = liveMic.onresult;
                result({results:[[{transcript:text}]]});
                result({results:[[{transcript:text}]]});
            }""", text)

        speak(button(page, "மீண்டும் பதிவு செய்யவும்"), "தெருவிளக்கு எரியவில்லை")
        speak(command, "மீண்டும் சொல்லுங்கள்")
        expect(stop).to_be_visible()
        stop.click()
        speak(command, "தொடரவும்")
        expect(page.locator("#location")).to_have_value("")
        stop.click()
        speak(record, "மாதிரி தெரு")
        speak(command, "திருத்த வேண்டும்")
        expect(page.locator("#location")).to_have_value("மாதிரி தெரு")
        speak(button(page, "மீண்டும் பதிவு செய்யவும்"), "அண்ணா நகர்")
        speak(command, "ஆம்")
        for field in ("district", "authority", "service", "duration", "reference", "action"):
            stop.click()
            speak(command, "தவிர்க்கவும்")
        stop.click()
        confirm = button(page, "இந்த விவரங்கள் சரியானவை")
        expect(confirm).to_be_visible()
        speak(command, "ஆம் இல்லை")
        speak(command, "ஆம்")
        expect(confirm).to_be_visible()
        expect(button(page, "மனு தயாரிக்கவும்")).to_have_count(0)
        speak(command, "மூன்று")
        expect(page.locator("#location")).to_have_value("அண்ணா நகர்")
        assert page.evaluate("indexedDB.databases().then(items => items.length === 0)")
    finally:
        page.close()


def microphone_error(browser, url):
    page = local_page(browser, url)
    try:
        page.add_init_script("""
            window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition = class {
                start() { setTimeout(() => this.onerror?.({error: 'not-allowed'}), 10); }
                abort() {}
            };
        """)
        start(page, url)
        button(page, "Start recording").click()
        expect(page.get_by_role("alert").filter(has_text="Microphone access was blocked")).to_be_visible()
        expect(button(page, "Record again")).to_be_enabled()
        enter(page, "description", "The garbage truck missed its scheduled pickup.")
        expect(page.get_by_role("textbox", name="Street or nearby landmark")).to_be_visible()
    finally:
        page.close()


def inaccessible_storage(browser, url):
    page = local_page(browser, url)
    try:
        page.add_init_script("Object.defineProperty(window, 'indexedDB', {get() {throw new Error('Synthetic storage denial');}})")
        page.goto(url)
        button(page, "Complaint history").click()
        expect(page.get_by_role("alert").filter(has_text="Local history could not be updated")).to_be_visible()
        expect(button(page, "Reload saved list")).to_be_visible()
    finally:
        page.close()


def accessibility(browser, url):
    page = local_page(browser, url)
    findings = {}

    def scan(screen, language):
        expect(page.locator("html")).to_have_attribute("lang", language)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), screen
        page.add_script_tag(path="node_modules/axe-core/axe.min.js")
        violations = page.evaluate("""async () => (await axe.run({runOnly: {type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}})).violations
            .map(({id, impact, nodes}) => ({id, impact, targets: nodes.map(node => node.target)}))""")
        if violations:
            findings[screen] = violations

    try:
        page.goto(url)
        page.keyboard.press("Tab")
        expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("main")).to_be_focused()
        scan("home", "en-IN")
        button(page, "Start a complaint").focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name="Choose your language")).to_be_focused()
        scan("language", "en-IN")
        button(page, "Continue").focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name="Describe your complaint")).to_be_focused()
        scan("intake", "en-IN")
        button(page, "Continue").focus()
        page.keyboard.press("Enter")
        expect(page.locator("#description")).to_be_focused()
        scan("required error", "en-IN")
        error_linked = page.locator("#description").evaluate("""field =>
            (field.getAttribute('aria-describedby') || '').split(' ').some(id =>
                document.getElementById(id)?.getAttribute('role') === 'alert')""")
        if not error_linked:
            findings["required error association"] = "Focused field has no description referencing its visible error."
        button(page, "Language").click()
        page.get_by_role("radio", name="தமிழ்").check()
        button(page, "Continue").click()
        scan("Tamil intake", "ta-IN")
        page.goto(url)
        page.get_by_role("link", name="Test voice and microphone").click()
        expect(page.get_by_role("heading", name="Voice test", exact=False)).to_be_visible()
        scan("voice diagnostics", "en-IN")
        page.get_by_role("link", name="CivicVoice AI").click()
        page.get_by_role("link", name="Try the guided demo").click()
        expect(page.get_by_role("heading", name="Guided demonstration")).to_be_visible()
        scan("guided demo", "en-IN")
        button(page, "தமிழ்").click()
        expect(page.get_by_role("main")).to_have_attribute("lang", "ta-IN")
        scan("Tamil demo", "en-IN")
        assert not findings, json.dumps(findings, ensure_ascii=False)
    finally:
        page.close()


def mock_submission(browser, url):
    page = local_page(browser, url, width=390)
    attempted_external = []
    page.on("request", lambda request: attempted_external.append(request.url) if not request.url.startswith(url) else None)
    try:
        page.goto(url)
        exercise_demo(page)
        assert not attempted_external, attempted_external
    finally:
        page.close()


def revised_petition(browser, url):
    page = local_page(browser, url)
    try:
        start(page, url)
        enter(page, "description", "Streetlight out. Location: Example Square.")
        enter(page, "district", "Chennai")
        enter(page, "authority", "GCC")
        button(page, "Greater Chennai Corporation service").click()
        for _ in range(3):
            button(page, "Skip or clear this answer").click()
        button(page, "These details are correct").click()
        button(page, "Prepare petition").click()
        page.locator("summary").click()
        page.locator("#petition-district").fill("Madurai")
        approve(page)
        portal = page.get_by_role("link", name="Open official portal")
        expect(button(page, "Print or save as PDF")).to_be_visible()
        expect(portal).to_have_count(0, timeout=1000)
        expect(button(page, "Prepare email")).to_have_count(0)
        button(page, "Save approved petition").click()
        button(page, "View saved petition").click()
        expect(page.get_by_role("article")).to_contain_text("Madurai")
        expect(portal).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    finally:
        page.close()


def expired_history(browser, url):
    page = local_page(browser, url)
    try:
        page.goto(url)
        button(page, "Complaint history").click()
        expect(page.get_by_text("No saved complaints.")).to_be_visible()
        page.evaluate("""() => new Promise((resolve, reject) => {
            const request = indexedDB.open('civicvoice-history');
            request.onsuccess = () => {
                const db = request.result;
                const tx = db.transaction('complaints', 'readwrite');
                const store = tx.objectStore('complaints');
                for (const age of [1, 91]) {
                    store.put({id: 'legacy-' + age, updatedAt: Date.now() - age * 86400000,
                        petition: {sender: 'Synthetic sender'}});
                }
                tx.oncomplete = () => {db.close(); resolve();};
                tx.onabort = () => reject(tx.error);
            };
            request.onerror = () => reject(request.error);
        })""")
        page.reload()
        button(page, "Complaint history").click()
        expect(page.get_by_text("No saved complaints.")).to_be_visible()
        keys = page.evaluate("""() => new Promise((resolve, reject) => {
            const request = indexedDB.open('civicvoice-history');
            request.onsuccess = () => {
                const db = request.result;
                const keys = db.transaction('complaints').objectStore('complaints').getAllKeys();
                keys.onsuccess = () => {db.close(); resolve(keys.result);};
                keys.onerror = () => reject(keys.error);
            };
            request.onerror = () => reject(request.error);
        })""")
        assert keys == ["legacy-1"], keys
    finally:
        page.close()


def judge_demo(browser, url):
    page = local_page(browser, url)
    external = []
    page.on("request", lambda request: external.append(request.url) if not request.url.startswith(url) else None)
    try:
        page.goto(url + "demo/")
        for width in (320, 390, 1024):
            page.set_viewport_size({"width": width, "height": 844})
            expect(page.get_by_role("heading", name="Guided demonstration")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.set_viewport_size({"width": 320, "height": 844})
        page.get_by_role("button", name="தமிழ்", exact=True).click()
        expect(page.get_by_role("main")).to_have_attribute("lang", "ta-IN")
        assert page.evaluate("""async () => {
            await document.fonts.ready;
            return [...document.fonts].some(font => font.family.includes('Noto Sans Tamil') && font.status === 'loaded');
        }""")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        button(page, "English").click()
        button(page, "Correct to school gate").click()
        button(page, "Confirm sample details and prepare petition").click()
        expect(page.get_by_role("article")).to_contain_text("Model Lane school gate")
        expect(page.get_by_role("article")).not_to_contain_text("playground")
        expect(page.get_by_role("article")).to_contain_text("DEMONSTRATION ONLY")
        expect(button(page, "Print or save as PDF")).to_be_visible()
        expect(page.locator("a[href], input, textarea, select, form")).to_have_count(0)
        button(page, "Record simulated submission").click()
        expect(page.get_by_role("heading", name="Simulated receipt · DEMO-LIGHT-001")).to_be_focused()
        assert page.evaluate("indexedDB.databases().then(rows => rows.length === 0)")
        assert not external, external
        page.reload()
        expect(button(page, "Confirm sample details and prepare petition")).to_be_visible()
    finally:
        page.close()


def insecure_microphone_fallback(browser, url):
    page = local_page(browser, url)
    try:
        page.add_init_script("""
            Object.defineProperty(window, 'isSecureContext', { value: false });
            window.MediaRecorder = undefined; /* recognition-only fallback */ window.SpeechRecognition = class {};
        """)
        start(page, url)
        expect(button(page, "Start recording")).to_be_disabled()
        enter(page, "description", "A streetlight is out.")
        expect(page.get_by_role("textbox", name="Street or nearby landmark")).to_be_visible()
    finally:
        page.close()


def main():
    build = Path("out").resolve()
    if not (build / "index.html").exists():
        raise SystemExit("Run npm run build before the browser tests.")
    channel = os.environ.get("CIVICVOICE_BROWSER", "chrome")
    artifacts = Path("test-results") / f"petition-{channel}"
    artifacts.mkdir(parents=True, exist_ok=True)
    checks = {
        "judge_demo": judge_demo,
        "tamil_zero_typing_mock": tamil_zero_typing,
        "voice_commands_mock": voice_commands,
        "voice_diagnostics_mock": voice_diagnostics,
        "insecure_microphone_fallback": insecure_microphone_fallback,
        "revised_petition": revised_petition,
        "expired_history": expired_history,
        "english_pdf": lambda browser, url: verify_petition(browser, url, False, artifacts),
        "tamil_pdf": lambda browser, url: verify_petition(browser, url, True, artifacts),
        "submission_and_history": verify_submission_history,
        "missing_location": missing_location,
        "location_and_jurisdiction": location_and_jurisdiction,
        "reply_instructions": reply_instructions,
        "conflicting_operator": conflicting_operator,
        "microphone_permission_denied": microphone_error,
        "storage_denied": inaccessible_storage,
        "accessibility": accessibility,
        "mock_submission": mock_submission,
    }
    if find_spec("reply_assistance"):
        from reply_assistance import verify_reply_assistance

        checks["reply_validation_and_follow_up"] = verify_reply_assistance
    results = []
    server_handler = partial(StaticHandler, directory=build)
    with ThreadingHTTPServer(("127.0.0.1", 0), server_handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(channel=None if channel == "chromium" else channel)
                url = f"http://127.0.0.1:{server.server_port}/"
                version = browser.version
                for name, check in checks.items():
                    observed_at = perf_counter()
                    try:
                        check(FixtureBrowser(browser), url)
                    except Exception as error:
                        results.append({"name": name, "passed": False, "failure": str(error)})
                        traceback.print_exc()
                    else:
                        results.append({"name": name, "passed": True})
                    results[-1]["elapsedMs"] = round((perf_counter() - observed_at) * 1000, 1)
                    print(f"{name}: {'PASS' if results[-1]['passed'] else 'FAIL'}", flush=True)
                browser.close()
        finally:
            server.shutdown()
            worker.join()
    passed = sum(result["passed"] for result in results)
    report = {"browser": f"{channel} {version}", "passed": passed, "total": len(results), "checks": results}
    path = Path(os.environ.get("CIVICVOICE_BROWSER_REPORT", "test-results/browser.json"))
    path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Browser checks: {passed}/{len(results)} passed")
    return int(passed != len(results))


if __name__ == "__main__":
    raise SystemExit(main())
