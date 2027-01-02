#!/usr/bin/env python3
"""Bildausschnitte für Tafelansicht und Druck der Screenshot-Anleitungen.

    python3 werkzeuge/ausschnitte.py

Liest die Anleitungen mit <div id="slides" data-tafel="3:2">. Aus jedem Bild wird der Fokus
(data-focus), erweitert auf das angegebene Seitenverhältnis, mit etwas Umgebung ausgeschnitten.
Der Fokus ist auf der Karte immer ganz zu sehen, die Umgebung füllt den Rest der Fläche.
Nur für Tafel und Druck, alles am <img>:
    data-tafel-focus="x y b h"        anderer Ausschnitt
    data-tafel-teile="a b c"          diese Teilschritte stehen zusammen auf einer Karte …
    data-tafel-bild="leg-4abc"        … mit diesem Bild aus werkzeuge/tafelbilder/
    data-tafel-buchstaben="a 585 576 b 585 870"   Buchstaben an den Markierungen (Pixel)
    data-tafel-hinweis="oben"         Hinweiskarte oben statt unten
    data-tafel-oben="220"             leerer Streifen über dem Bild für die Hinweiskarte (Pixel)
Ergebnis: assets/img/anleitungen/tafel/<name>.jpg und assets/tafel-bilder.js mit den Lagen.
Nach jeder Änderung an Bildern oder Fokus neu ausführen, danach werkzeuge/pdfs.py.
Warum eigene Dateien: Alle großen Screenshots gleichzeitig zu zeigen braucht auf dem iPhone
zu viel Speicher (siehe pager.js).
"""
import json
import re
from pathlib import Path
from PIL import Image

WURZEL = Path(__file__).resolve().parent.parent
ZIEL = WURZEL / "assets/img/anleitungen/tafel"
MAX_BREITE = 1200        # des Fokus in der Ausgabe
UMGEBUNG = 0.4           # je Seite, Anteil am Fokus


def attr(tag, name):
    m = re.search(rf'\b{name}="([^"]*)"', tag)
    return m and m[1]


def erweitern(f, iw, ih, verh):
    x, y, b, h = f
    nb, nh = (b, b / verh) if b / h > verh else (h * verh, h)
    nb, nh = min(iw, nb), min(ih, nh)
    nx = min(max(0, x + b / 2 - nb / 2), iw - nb)
    ny = min(max(0, y + h / 2 - nh / 2), ih - nh)
    return nx, ny, nb, nh


def lage(davor, danach, mass, namen):
    """Bild endet auf einer Seite: dort anlegen, damit kein leerer Streifen entsteht."""
    if davor < 0.05 * mass <= danach:
        return namen[0]
    if danach < 0.05 * mass <= davor:
        return namen[2]
    return namen[1]


def main():
    ZIEL.mkdir(exist_ok=True)
    daten, summe = {}, 0
    for seite in sorted((WURZEL / "anleitungen").glob("*.html")):
        html = seite.read_text()
        m = re.search(r'id="slides"[^>]*data-tafel="(\d+):(\d+)"', html)
        if not m:
            continue
        verh = int(m[1]) / int(m[2])
        for slide in html.split('<section class="slide"')[1:]:
            erledigt = set()
            for tag in re.findall(r"<img[^>]*data-focus=[^>]*>", slide):
                if attr(tag, "data-teil") in erledigt:
                    continue        # steht schon auf einer gemeinsamen Karte
                erledigt.update((attr(tag, "data-tafel-teile") or "").split())
                pfad = (seite.parent / attr(tag, "src")).resolve()
                if attr(tag, "data-tafel-bild"):
                    pfad = WURZEL / "werkzeuge/tafelbilder" / (attr(tag, "data-tafel-bild") + ".jpg")
                bild = Image.open(pfad).convert("RGB")
                f = attr(tag, "data-tafel-focus") or attr(tag, "data-focus")
                x, y, b, h = erweitern([float(v) for v in f.split()], *bild.size, verh)
                oben = int(attr(tag, "data-tafel-oben") or 0)
                y, h = y - oben, h + oben
                x0, y0 = max(0, x - b * UMGEBUNG), max(0, y - h * UMGEBUNG)
                x1, y1 = min(bild.width, x + b * (1 + UMGEBUNG)), min(bild.height, y + h * (1 + UMGEBUNG))
                x0, y0, x1, y1 = (round(v) for v in (x0, y0, x1, y1))
                s = min(1, MAX_BREITE / b)
                aus = bild.crop((x0, y0, x1, y1)).resize((round((x1 - x0) * s), round((y1 - y0) * s)), Image.LANCZOS)
                aus.save(ZIEL / pfad.name, quality=80, optimize=True, progressive=True)
                summe += (ZIEL / pfad.name).stat().st_size
                eintrag = {
                    "bild": [aus.width, aus.height],
                    "fokus": [round((x - x0) * s), round((y - y0) * s), round(b * s), round(h * s)],
                    "lage": lage(x - x0, x1 - x - b, b, ("xMin", "xMid", "xMax"))
                    + ("YMax" if oben else lage(y - y0, y1 - y - h, h, ("YMin", "YMid", "YMax"))),
                }
                bu = (attr(tag, "data-tafel-buchstaben") or "").split()
                if bu:
                    eintrag["buchstaben"] = [[bu[i], round((int(bu[i + 1]) - x0) * s), round((int(bu[i + 2]) - y0) * s)]
                                             for i in range(0, len(bu), 3)]
                daten[pfad.stem] = eintrag
    for alt in ZIEL.glob("*.jpg"):
        if alt.stem not in daten:
            alt.unlink()
    zeilen = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in daten.items())
    (WURZEL / "assets/tafel-bilder.js").write_text(
        "/* Erzeugt von werkzeuge/ausschnitte.py – nicht von Hand ändern. */\n"
        "window.GOA_AUSSCHNITTE = {\n" + zeilen + "\n};\n")
    print(f"{len(daten)} Ausschnitte, zusammen {summe // 1024} KB")


main()
