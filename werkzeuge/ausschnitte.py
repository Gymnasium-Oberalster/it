#!/usr/bin/env python3
"""Bildausschnitte für Tafelansicht und Druck der Screenshot-Anleitungen.

    python3 werkzeuge/ausschnitte.py            alle Anleitungen
    python3 werkzeuge/ausschnitte.py leg-4a     nur diese Bilder

Liest die Anleitungen mit <div id="slides" data-tafel="3:2"> und schneidet aus jedem Bild den
Fokus (data-focus) aus, erweitert auf das angegebene Seitenverhältnis, soweit das Bild reicht.
Ein abweichender Ausschnitt nur für Tafel und Druck: data-tafel-focus="x y b h" am Bild.
Ergebnis: assets/img/anleitungen/tafel/<name>.jpg. Nach jeder Änderung an Bildern oder
Fokus neu ausführen. Warum eigene Dateien: Alle großen Screenshots gleichzeitig zu zeigen
braucht auf dem iPhone zu viel Speicher (siehe pager.js).
"""
import re
import sys
from pathlib import Path
from PIL import Image

WURZEL = Path(__file__).resolve().parent.parent
ZIEL = WURZEL / "assets/img/anleitungen/tafel"
MAX_BREITE = 1200


def erweitern(f, iw, ih, verh):
    x, y, b, h = f
    nb, nh = (b, b / verh) if b / h > verh else (h * verh, h)
    nb, nh = min(iw, nb), min(ih, nh)
    nx = min(max(0, x + b / 2 - nb / 2), iw - nb)
    ny = min(max(0, y + h / 2 - nh / 2), ih - nh)
    return [round(v) for v in (nx, ny, nx + nb, ny + nh)]


def main():
    nur = set(sys.argv[1:])
    ZIEL.mkdir(exist_ok=True)
    summe = 0
    for seite in sorted((WURZEL / "anleitungen").glob("*.html")):
        html = seite.read_text()
        m = re.search(r'id="slides"[^>]*data-tafel="(\d+):(\d+)"', html)
        if not m:
            continue
        verh = int(m[1]) / int(m[2])
        for tag in re.findall(r"<img[^>]*data-focus=[^>]*>", html):
            pfad = (seite.parent / re.search(r'src="([^"]+)"', tag)[1]).resolve()
            if nur and pfad.stem not in nur:
                continue
            f = re.search(r'data-tafel-focus="([^"]+)"', tag) or re.search(r'data-focus="([^"]+)"', tag)
            bild = Image.open(pfad).convert("RGB")
            aus = bild.crop(erweitern([float(v) for v in f[1].split()], *bild.size, verh))
            if aus.width > MAX_BREITE:
                aus = aus.resize((MAX_BREITE, round(aus.height * MAX_BREITE / aus.width)), Image.LANCZOS)
            ziel = ZIEL / pfad.name
            aus.save(ziel, quality=82, optimize=True, progressive=True)
            summe += ziel.stat().st_size
            print(f"{seite.stem:24} {pfad.name:20} {aus.width}x{aus.height}  {ziel.stat().st_size // 1024} KB")
    print(f"zusammen {summe // 1024} KB")


main()
