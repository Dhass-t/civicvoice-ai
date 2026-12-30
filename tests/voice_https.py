"""Loopback-only HTTPS server for a disposable Android voice test over USB."""
import os
import shutil
import ssl
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

    def list_directory(self, path):
        self.send_error(404)


def context_for(directory):
    executable = shutil.which("openssl") or str(Path(os.environ.get("ProgramFiles", "C:/Program Files")) /
                                               "Git/usr/bin/openssl.exe")
    if not Path(executable).is_file():
        raise SystemExit("OpenSSL 3 is required. Git for Windows includes it.")

    def openssl(*args):
        subprocess.run([executable, *args], cwd=directory, check=True, stderr=subprocess.PIPE)

    # Issue a single short-lived localhost certificate, then discard both private key files.
    openssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1",
            "-subj", "/CN=CivicVoice one-day USB test", "-keyout", "issuer.key",
            "-addext", "basicConstraints=critical,CA:TRUE,pathlen:0",
            "-addext", "keyUsage=critical,keyCertSign,cRLSign", "-out", "issuer.pem")
    openssl("req", "-newkey", "rsa:2048", "-nodes", "-subj", "/CN=localhost",
            "-keyout", "server.key", "-out", "server.csr")
    (directory / "extensions").write_text(
        "subjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=critical,CA:FALSE\n"
        "extendedKeyUsage=serverAuth\n", encoding="ascii")
    openssl("x509", "-req", "-in", "server.csr", "-CA", "issuer.pem", "-CAkey", "issuer.key",
            "-CAcreateserial", "-days", "1", "-extfile", "extensions", "-out", "server.pem")
    (directory / "issuer.key").unlink()
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(directory / "server.pem", directory / "server.key")
    (directory / "server.key").unlink()
    openssl("x509", "-in", "issuer.pem", "-outform", "DER", "-out", "CivicVoiceUSB.crt")
    return ctx


def main():
    build = Path(__file__).resolve().parents[1] / "out"
    if not (build / "voice/index.html").exists():
        raise SystemExit("Run npm run build first.")
    with TemporaryDirectory(prefix="civic-voice-") as temp:
        directory = Path(temp)
        with ThreadingHTTPServer(("127.0.0.1", 8443), partial(Static, directory=build)) as server:
            ctx = context_for(directory)
            server.socket = ctx.wrap_socket(server.socket, server_side=True)
            print("USB test only. In a second terminal, copy the public certificate with:")
            print(f'adb push "{directory / "CivicVoiceUSB.crt"}" /sdcard/Download/CivicVoiceUSB.crt')
            print("Open https://localhost:8443/voice/ after USB forwarding and certificate setup.")
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
