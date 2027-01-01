from io import BytesIO
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect
from pypdf import PdfReader


def button(page, label):
    return page.get_by_role("button", name=label, exact=True)


def status(page, label):
    expect(page.locator(".history-controls > p > strong")).to_have_text(label)


def approve(page):
    page.get_by_role("checkbox", name="I have reviewed this petition and confirmed the details.").check()
    button(page, "Approve petition").click()


def exercise_demo(page):
    button(page, "Demonstration mode").click()
    button(page, "Start sample complaint").click()
    status(page, "Draft")
    button(page, "Edit saved petition").click()
    approve(page)
    button(page, "Save approved petition").click()
    status(page, "Ready")
    button(page, "Edit saved petition").click()
    button(page, "Save draft").click()
    status(page, "Draft")
    button(page, "Edit saved petition").click()
    approve(page)
    button(page, "Save approved petition").click()
    status(page, "Ready")

    button(page, "View saved petition").click()
    button(page, "Prepare email").click()
    expect(page.get_by_label("Email subject")).to_have_value("[DEMONSTRATION] Petition regarding street lighting")
    expect(page.get_by_text("practice@example.invalid", exact=False)).to_be_visible()
    expect(page.locator("a[href^='mailto:']")).to_have_count(0)
    expect(page.get_by_role("link", name="Open official portal")).to_have_count(0)
    button(page, "← Complaint history").click()
    status(page, "Ready")

    page.get_by_label("Submission method").select_option("email")
    expect(button(page, "Record simulated submission")).to_be_disabled()
    page.get_by_role("checkbox", name="I confirm this practice submission.").check()
    button(page, "Record simulated submission").click()
    status(page, "Submitted")
    page.get_by_label("Acknowledgement number", exact=True).fill("DEMO/7-42")
    expect(button(page, "Save acknowledgement")).to_be_disabled()
    page.get_by_role("checkbox", name="Use this number as a simulated acknowledgement.").check()
    button(page, "Save acknowledgement").click()
    status(page, "Acknowledged")
    button(page, "In Progress").click()
    status(page, "In Progress")
    page.get_by_label("Follow-up reminder", exact=True).fill("2020-01-02")
    button(page, "Save reminder").click()
    expect(page.get_by_text("Follow-up reminder due", exact=True)).to_be_visible()
    button(page, "Clear reminder").click()
    expect(page.get_by_text("Follow-up reminder due", exact=True)).to_have_count(0)
    page.get_by_label("Follow-up reminder", exact=True).fill("2020-01-02")
    button(page, "Save reminder").click()
    expect(page.get_by_text("Follow-up reminder due", exact=True)).to_be_visible()
    button(page, "Follow-up Required").click()
    status(page, "Follow-up Required")
    button(page, "Prepare follow-up petition").click()
    expect(page.get_by_role("article")).to_contain_text("DEMO/7-42")
    expect(page.get_by_role("article")).to_contain_text("Please provide an update")
    approve(page)
    pdf = PdfReader(BytesIO(page.pdf(prefer_css_page_size=True, display_header_footer=False)))
    text = pdf.pages[0].extract_text()
    assert "DEMONSTRATION ONLY" in text and "DEMO/7-42" in text
    assert "Status history" not in text
    button(page, "← Complaint history").click()
    button(page, "Resolved").click()
    status(page, "Resolved")
    expect(page.get_by_text("Follow-up reminder due", exact=True)).to_have_count(0)
    page.get_by_text("Status history", exact=True).click()
    expect(page.get_by_text("Resolved · Simulated", exact=False)).to_be_visible()

    page.reload()
    button(page, "Complaint history").click()
    expect(page.get_by_text("No saved complaints.")).to_be_visible()
    button(page, "Home").click()
    button(page, "Demonstration mode").click()
    button(page, "Petition regarding street lighting").click()
    status(page, "Resolved")
    expect(page.get_by_label("Acknowledgement number", exact=True)).to_have_value("DEMO/7-42")
    button(page, "Delete saved complaint").click()
    button(page, "Cancel").click()
    status(page, "Resolved")
    button(page, "Delete saved complaint").click()
    button(page, "Delete permanently").click()
    expect(page.get_by_text("No saved complaints.")).to_be_visible()


def prepare_personal(page):
    button(page, "Home").click()
    page.get_by_role("button", name="Start a complaint").click()
    button(page, "Continue").click()
    page.locator("#description").fill("A streetlight is out.")
    button(page, "Continue").click()
    for field, value in (
        ("location", "Sample Street"), ("district", "Chennai"), ("authority", "Greater Chennai Corporation"),
    ):
        page.locator(f"#{field}").fill(value)
        button(page, "Continue").click()
    button(page, "Greater Chennai Corporation service").click()
    for _field in ("duration", "reference", "action"):
        button(page, "Skip or clear this answer").click()
    button(page, "These details are correct").click()
    button(page, "Prepare petition").click()
    approve(page)
    expect(page.get_by_role("link", name="Open official portal")).to_have_attribute("href", "https://erp.chennaicorporation.gov.in/pgr/")
    expect(page.get_by_role("article").get_by_text("The Commissioner, Greater Chennai Corporation", exact=False)).to_be_visible()
    expect(page.locator(".handoff").get_by_text("The Commissioner, Greater Chennai Corporation", exact=False)).to_be_visible()
    button(page, "Prepare email").click()
    link = page.get_by_role("link", name="Open email app")
    mailto = urlparse(link.get_attribute("href"))
    assert mailto.scheme == "mailto" and mailto.path == "cmhelpline@tn.gov.in"
    query = parse_qs(mailto.query)
    assert query["subject"] == ["Petition regarding street lighting"]
    assert "Sample Street" in query["body"][0]
    assert set(query) == {"subject", "body"}
    # Intercept the user gesture so the test opens neither an email client nor an external site.
    page.evaluate("""document.addEventListener('click', event => {
        if (event.target.closest('a[href^="mailto:"]')) event.preventDefault();
    }, {capture: true});""")
    link.click()
    button(page, "Save approved petition").click()
    status(page, "Ready")


def exercise_concurrency_and_retention(context, page, url):
    second = context.new_page()
    second.goto(url)
    button(second, "Complaint history").click()
    button(second, "Petition regarding street lighting").click()
    status(second, "Ready")
    button(page, "Edit saved petition").click()
    button(page, "Save draft").click()
    status(page, "Draft")

    button(second, "Edit saved petition").click()
    button(second, "Save draft").click()
    expect(second.get_by_role("alert").filter(has_text="changed in another tab")).to_be_visible()
    button(second, "Reload saved list").click()
    expect(second.get_by_text("Draft", exact=True)).to_be_visible()
    second.close()

    # Age the synthetic draft in the database, then ensure reopening history purges it.
    page.evaluate("""() => new Promise((resolve, reject) => {
        const request = indexedDB.open('civicvoice-history', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction('complaints', 'readwrite');
            const cursor = tx.objectStore('complaints').openCursor();
            cursor.onsuccess = () => {
                const row = cursor.result;
                if (row) row.update({...row.value, updatedAt: Date.now() - 91 * 86400000});
            };
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onabort = () => reject(tx.error);
        };
    })""")
    page.reload()
    button(page, "Complaint history").click()
    expect(page.get_by_text("No saved complaints.")).to_be_visible()
    count = page.evaluate("""() => new Promise(resolve => {
        const request = indexedDB.open('civicvoice-history', 1);
        request.onsuccess = () => {
            const db = request.result;
            const count = db.transaction('complaints').objectStore('complaints').count();
            count.onsuccess = () => { db.close(); resolve(count.result); };
        };
    })""")
    assert count == 0


def exercise_personal_report(page):
    # These are fictional self-reported actions. Neither portal nor email client is invoked.
    page.get_by_label("Submission method").select_option("paper")
    expect(button(page, "Record submission")).to_be_disabled()
    page.get_by_role("checkbox", name="I have submitted this complaint myself.").check()
    button(page, "Record submission").click()
    status(page, "Submitted")
    expect(page.get_by_text("Submission recorded from your report", exact=False)).to_be_visible()
    page.get_by_label("Acknowledgement number", exact=True).fill("SAMPLE-123")
    page.get_by_role("checkbox", name="I received this number from the office or official portal.").check()
    button(page, "Save acknowledgement").click()
    status(page, "Acknowledged")
    expect(page.get_by_text("Acknowledgement number entered by you.", exact=False)).to_be_visible()
    page.locator(".history-controls").get_by_role("button", name="Understand a reply", exact=True).click()
    page.get_by_label("Reply text", exact=True).fill("Reference: DIFFERENT-VERIFY-456")
    button(page, "Check reply text").click()
    expect(page.locator("blockquote")).to_have_text("Reference: DIFFERENT-VERIFY-456")
    button(page, "← Back").click()
    status(page, "Acknowledged")
    expect(page.get_by_label("Acknowledgement number", exact=True)).to_have_value("SAMPLE-123")


def verify_submission_history(browser, url):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    page = context.new_page()
    page.goto(url)
    exercise_demo(page)
    prepare_personal(page)
    exercise_concurrency_and_retention(context, page, url)
    prepare_personal(page)
    exercise_personal_report(page)
    context.close()
    print("Submission and history: demo lifecycle, composer, follow-up PDF, reload, stale write, retention and deletion passed")
