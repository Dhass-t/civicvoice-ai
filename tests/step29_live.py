"""Opt-in loopback model test. Use only the fictional fixture in this file."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
url=os.environ.get("CIVICVOICE_TEST_URL","http://127.0.0.1:3000")
assert urlsplit(url).hostname in ("localhost","127.0.0.1")
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.set_default_timeout(300000)
    page.goto(url+"/assistant/")
    page.get_by_label("Send this transcript",exact=False).check()
    stages=[]
    def response(r):
        if r.url.rstrip("/").endswith("/api/petition") and r.status==200 and r.request.method=="POST":
            body=r.json()
            stages.append((r.request.post_data_json["stage"],body.get("provider"),body.get("tokens"),body.get("result",{}).get("isValid")))
    page.on("response",response)
    page.get_by_label("Original complaint",exact=True).fill("Streetlights are broken near Model Lane in Melur.")
    page.get_by_role("button",name="Review facts",exact=True).click()
    for label,value in [
        ("Applicant full name","Sample Resident"),("Complete postal address","12 Model Lane, Melur 625106"),
        ("Detailed complaint","Streetlights are broken."),("Affected street","Model Lane"),
        ("Village or town","Melur"),("District","Madurai"),("Requested actions","Please repair the streetlights."),
        ("Previous complaint details, or No","No")]:
        page.get_by_label(label,exact=True).fill(value)
    page.get_by_label("I confirm that the affected assets",exact=False).check()
    page.get_by_label("I checked every fact",exact=False).check()
    page.get_by_role("button",name="Prepare petition",exact=True).click()
    expect(page.locator(".assistant-letter")).to_be_visible(timeout=300000)
    page.get_by_label("I reviewed the complete petition",exact=False).check()
    with page.expect_download() as download:
        page.get_by_role("button",name="Download PDF",exact=True).click()
    assert download.value.path().stat().st_size>1000
    print(stages,flush=True)
    assert [s[0] for s in stages]==["extract","draft","review"]
    assert all(s[1] in ("ollama","lmstudio","gemini") for s in stages)
    browser.close()

