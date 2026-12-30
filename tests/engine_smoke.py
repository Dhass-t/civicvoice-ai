"""Optional Playwright cross-engine subset. Build first and install firefox and webkit."""
import json
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

from browser_qa import (FixtureBrowser, StaticHandler, accessibility, judge_demo,
                        missing_location, reply_instructions)


def run():
    reports = []
    handler = partial(StaticHandler, directory=Path("out").resolve())
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            url = f"http://127.0.0.1:{server.server_port}/"
            for engine in (playwright.firefox, playwright.webkit):
                browser = engine.launch()
                try:
                    results = {}
                    for check in (judge_demo, accessibility, missing_location, reply_instructions):
                        check(FixtureBrowser(browser), url)
                        results[check.__name__] = "pass"
                        print(engine.name, browser.version, check.__name__, "pass", flush=True)
                    reports.append(dict(engine=engine.name, version=browser.version, results=results))
                finally:
                    browser.close()
        finally:
            server.shutdown()
    path = Path("test-results/engines.json")
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(reports, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    run()
