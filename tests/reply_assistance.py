from io import BytesIO

from playwright.sync_api import expect
from pypdf import PdfReader


def button(page, label):
    return page.get_by_role("button", name=label, exact=True)


def file_input(page, name, media_type, data):
    page.locator("#reply-file").set_input_files({"name": name, "mimeType": media_type, "buffer": data})


def exercise_english(page):
    button(page, "Understand a reply").click()
    text = page.get_by_label("Reply text", exact=True)
    button(page, "Check reply text").click()
    expect(page.get_by_role("alert").filter(has_text="Paste the reply text")).to_be_visible()
    file_input(page, "notice.pdf", "application/pdf", b"%PDF-synthetic")
    expect(page.get_by_role("alert").filter(has_text="Choose a UTF-8 .txt file")).to_be_visible()
    notice = (
        "Reference: DEMO-142/27\nDated: 29 December 2026.\n"
        "If applicable, please submit proof of address by 03/01/2027.\n"
        "Please reply within 7 working days of receiving the letter.\n"
        "Notice marker <script>synthetic text only</script>"
    )
    text.fill(notice)
    button(page, "Check reply text").click()
    expect(page.get_by_role("heading", name="Details found")).to_be_focused()
    original = page.get_by_role("region", name="Original reply text")
    expect(original).to_contain_text("<script>synthetic text only</script>")
    expect(original.locator("script")).to_have_count(0)
    assert page.locator("blockquote").all_text_contents() == [
        "If applicable, please submit proof of address by 03/01/2027.",
        "Please reply within 7 working days of receiving the letter.",
        "If applicable, please submit proof of address by 03/01/2027.",
        "Please reply within 7 working days of receiving the letter.",
        "If applicable, please submit proof of address by 03/01/2027.",
        "Reference: DEMO-142/27",
        "Dated: 29 December 2026.",
    ]
    expect(page.get_by_text("The date order or year needs confirmation.", exact=False)).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    button(page, "Listen to explanation").click()
    page.wait_for_function("window.spoken.join('').includes('within 7 working days')")
    expect(button(page, "Listen to explanation")).to_be_enabled()
    assert page.evaluate("window.spokenVoices.every(voice => voice === 'en-IN')")

    page.get_by_role("checkbox", name="Include in follow-up · DEMO-142/27", exact=True).check()
    page.get_by_role("checkbox", name="Include in follow-up · within 7 working days", exact=True).check()
    button(page, "Generate follow-up draft").click()
    article = page.get_by_role("article")
    expect(article).to_contain_text("DEMO-142/27")
    expect(article).to_contain_text("within 7 working days")
    expect(article).not_to_contain_text("proof of address")
    expect(button(page, "Approve petition")).to_be_disabled()
    page.get_by_role("checkbox", name="I have reviewed this petition and confirmed the details.").check()
    button(page, "Approve petition").click()
    expect(button(page, "Print or save as PDF")).to_be_visible()
    pdf = PdfReader(BytesIO(page.pdf(prefer_css_page_size=True)))
    assert len(pdf.pages) == 1
    assert abs(float(pdf.pages[0].mediabox.width) - 595.28) < 1
    exported = pdf.pages[0].extract_text()
    assert "DEMO-142/27" in exported and "within 7 working days" in exported
    assert all(value not in exported for value in ("Notice marker", "proof of address", "Original reply text"))

    button(page, "← Back to reply").click()
    expect(text).to_have_value(notice)
    text.fill("This is a synthetic notification. No recognised fields are present.")
    expect(page.get_by_role("heading", name="Details found")).to_have_count(0)
    button(page, "Check reply text").click()
    expect(page.get_by_text("No supported details were found.", exact=False)).to_be_visible()
    button(page, "Generate follow-up draft").click()
    expect(page.get_by_role("article")).to_contain_text("ask for clarification")
    expect(page.get_by_role("article")).not_to_contain_text("DEMO-142/27")
    page.reload()
    button(page, "Understand a reply").click()
    expect(text).to_have_value("")
    assert page.evaluate("indexedDB.databases().then(databases => databases.length)") == 0


def exercise_tamil(page):
    button(page, "Language").click()
    page.get_by_role("radio", name="தமிழ்").check()
    button(page, "Continue").click()
    # Switching the app language starts a fresh reply screen.
    expect(page.get_by_role("heading", name="அரசு அலுவலகப் பதிலைப் புரிந்துகொள்ளவும்")).to_be_visible()
    notice = "புகார் எண்: DEMO-52\nமுகவரிச் சான்று ஆவணத்தை 15 ஜனவரி 2027க்குள் சமர்ப்பிக்கவும்."
    file_input(page, "synthetic-tamil.txt", "text/plain", notice.encode("utf-8"))
    expect(page.get_by_label("பதில் உரை", exact=True)).to_have_value(notice)
    button(page, "பதில் உரையைச் சரிபார்க்கவும்").click()
    expect(page.get_by_role("heading", name="சாத்தியமான காலக்கெடு")).to_be_visible()
    expect(page.get_by_role("heading", name="சாத்தியமான ஆவணக் கோரிக்கை")).to_be_visible()
    expect(page.get_by_role("region", name="அசல் பதில் உரை")).to_contain_text("DEMO-52")
    expect(button(page, "விளக்கத்தைக் கேட்கவும்")).to_be_disabled()
    expect(page.get_by_text("இந்த மொழியில் வாசிக்கும் குரல் சாதனத்தில் கிடைக்கவில்லை.", exact=False)).to_be_visible()
    button(page, "பதில் உரையை நீக்கவும்").click()
    expect(page.get_by_label("பதில் உரை", exact=True)).to_have_value("")
    expect(page.get_by_role("heading", name="கண்டறியப்பட்ட விவரங்கள்")).to_have_count(0)


def verify_reply_assistance(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    page.add_init_script("""
        window.spoken = [];
        window.spokenVoices = [];
        window.SpeechSynthesisUtterance = class {
            constructor(text) { this.text = text; }
        };
        speechSynthesis.getVoices = () => [
            {lang: 'en-IN', localService: true}, {lang: 'ta-IN', localService: false}
        ];
        speechSynthesis.speak = message => {
            window.spoken.push(message.text);
            window.spokenVoices.push(message.lang);
            setTimeout(() => {
                message.onstart?.();
                message.onend?.();
            }, 5);
        };
    """)
    page.goto(url)
    exercise_english(page)
    exercise_tamil(page)
    page.close()
    print("Reply assistance: local text and Tamil upload, supporting text, playback fallback, follow-up A4 and tab-only data passed")
