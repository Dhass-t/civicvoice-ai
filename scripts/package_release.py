"""Run from the repository root after npm run build. No network dependencies."""
import hashlib
import json
import re
import subprocess
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

LAUNCHER = '''from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

class Handler(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)

    def log_message(self, *args):
        pass

with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(Path(__file__).resolve().parent / "out"))) as server:
    print(f"http://127.0.0.1:{server.server_port}/demo/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
'''


def check_export(root):
    config = json.loads(Path("vercel.json").read_bytes())
    assert "outputDirectory" not in config and config["framework"] == "nextjs"
    assert config["git"]["deploymentEnabled"] is False
    assert config["installCommand"] == "npm ci" and config["buildCommand"] == "npm run build"
    policies = {rule["source"]: header["value"] for rule in config["headers"]
                for header in rule["headers"] if header["key"] == "Permissions-Policy"}
    assert "microphone=(self)" in policies["/(.*)"] and "microphone=()" in policies["/demo/:path*"]
    files = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
            raise ValueError("Linked export path")
        if not path.is_file():
            continue
        name = path.relative_to(root).as_posix()
        if not re.fullmatch(r"(?:(?:assistant/|demo/|voice/|404/|_not-found/)?(?:index|404)\.html|"
                            r"pdf-fonts/(?:latin\.woff|tamil\.woff|LICENSE\.txt)|noto-tamil-license\.txt|(?:assistant/|demo/|voice/|_not-found/)?(?:index|__next\.[\w./-]+)\.txt|"
                            r"_next/static/[\w./-]+\.(?:css|js|woff2?))", name):
            raise ValueError(f"Review unexpected export file {name}")
        files[name] = path.read_bytes()
    for page in ("index.html", "assistant/index.html", "demo/index.html", "voice/index.html", "404.html"):
        for url in re.findall(r'(?:src|href)="(/_next/[^"?]+)', files[page].decode()):
            assert files[url[1:]], url
    for weight in ("400", "600"):
        assert any(f"noto-sans-tamil-tamil-{weight}" in f and f.endswith(".woff2") for f in files)
    assert b"SIL OPEN FONT LICENSE" in files["noto-tamil-license.txt"]
    return files


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run Python with assertions enabled")
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    files = check_export(Path("out"))
    archive = Path("release") / f"CivicVoice-{revision[:7]}.zip"
    archive.parent.mkdir(exist_ok=True)
    manifest = {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}
    with ZipFile(archive, "w", ZIP_DEFLATED) as package:
        package.writestr("serve.py", LAUNCHER)
        package.writestr("README.txt", "Extract first. Run python serve.py with Python 3.13. Open the printed URL.\n"
                         "Remove demo/ for the main app. Use voice/ for diagnostics. Ctrl+C stops the server.\n"
                         "Use fictional data only. The demo receipt is simulated. Speech depends on browser services.\n"
                         "Source revision " + revision + "\n")
        package.writestr("SHA256.json", json.dumps(manifest, indent=2))
        for name, data in files.items():
            package.writestr("out/" + name, data)
    with ZipFile(archive) as package:
        assert package.testzip() is None
    print(archive, len(files), "assets", archive.stat().st_size, "bytes")
