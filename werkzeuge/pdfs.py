#!/usr/bin/env python3
"""Fertige PDFs und QR-Codes aller Anleitungen erzeugen (Mac, mit Google Chrome).

    python3 werkzeuge/pdfs.py

Nach jeder Änderung an einer Anleitung ausführen. Ergebnis:
    pdf/<anleitung>.pdf, pdf/<anleitung>-koffer-1.pdf   (Koffer nur, wo die Seite ihn anzeigt)
    pdf/qr/<anleitung>….svg                             (Adresse der digitalen Anleitung)
Gedruckt wird die Seite mit ?pdf, siehe assets/tafel.js und assets/tafel.css.
"""
import functools
import http.server
import re
import subprocess
import tempfile
import threading
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
ADRESSE = "https://gymnasium-oberalster.github.io/it/anleitungen/"   # ohne .html, hält den Code klein
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128      # sonst gehen bei vielen Bildern Anfragen verloren
    daemon_threads = True


class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    block = re.search(r"\n  koffer: \{(.*?)\n  \}", (WURZEL / "assets/data.js").read_text(), re.S)[1]
    koffer = re.findall(r'^\s*"(\w+)": \{', block, re.M)
    fassungen = []               # (Dateiname, Seite, Abfrage)
    for seite in sorted((WURZEL / "anleitungen").glob("*.html")):
        html = seite.read_text()
        if "data-tafel" not in html:
            continue
        fassungen.append((seite.stem, seite.stem, ""))
        if 'id="koffer-chip"' in html:
            fassungen += [(f"{seite.stem}-koffer-{k}", seite.stem, f"koffer={k}") for k in koffer]
    (WURZEL / "pdf/qr").mkdir(parents=True, exist_ok=True)

    paare = []
    for name, seite, abfrage in fassungen:
        paare += [ADRESSE + seite + ("?" + abfrage if abfrage else ""), str(WURZEL / f"pdf/qr/{name}.svg")]
    subprocess.run(["swift", str(WURZEL / "werkzeuge/qr.swift"), *paare], check=True)

    server = Server(("127.0.0.1", 0), functools.partial(Still, directory=str(WURZEL)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    for name, seite, abfrage in fassungen:
        ziel = WURZEL / f"pdf/{name}.pdf"
        url = f"http://127.0.0.1:{server.server_port}/anleitungen/{seite}.html?pdf&{abfrage}"
        with tempfile.TemporaryDirectory() as profil:      # frisches Profil: kein gemerkter Koffer
            subprocess.run([CHROME, "--headless=new", f"--user-data-dir={profil}", "--no-pdf-header-footer",
                            "--virtual-time-budget=5000", f"--print-to-pdf={ziel}", url],
                           check=True, stderr=subprocess.DEVNULL, timeout=60)
        seiten = len(re.findall(rb"/Type\s*/Page\b", ziel.read_bytes()))
        print(f"{ziel.name:36} {seiten} Seite(n)  {ziel.stat().st_size // 1024} KB")
    server.shutdown()


main()
