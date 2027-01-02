"""Schrittbilder für Screenshot-Anleitungen: Markierungen zeichnen, als JPEG speichern.

Aufruf (im Repo-Ordner):
    python3 -I werkzeuge/schrittbilder.py werkzeuge/schrittbilder/<anleitung>.json [schritt …]

Die JSON-Datei beschreibt die Anleitung:
    {
      "praefix": "leg",                                 -> assets/img/anleitungen/leg-<schritt>.jpg
      "quelle": "werkzeuge/roh/elternsprechtage",       -> zusammengesetzte Screenshots <q>.png
      "schritte": {
        "6a": {"q": "s5",                               Quellbild
               "mark": [[x0, y0, x1, y1]],              grün: hier tippen / das ist gemeint
               "gelb": [[x0, y0, x1, y1]],              gelb: gehört zur gelben Hinweiskarte
               "orange": […], "violett": […],           ebenso zur orangeroten / violetten Karte
               "blur": [[x0, y0, x1, y1]],              unscharf (nur wenn Pseudonyme nicht gehen)
               "unten": [hoehe, zeile, ab],             Bild nach unten auf hoehe verlängern: ab y=ab
                                                        in den leeren Hintergrund auslaufen lassen,
                                                        dessen Farben aus Bildzeile zeile stammen
               "fokus": [x0, y0, x1, y1],               Ausschnitt, auf den gezoomt wird
               "tafel": true}                           nur für Tafelansicht und Druck: mehrere
                                                        Teilschritte auf einem Bild
                                                        -> werkzeuge/tafelbilder/
      }
    }
Alle Angaben in Pixeln des Quellbilds. Die Bilder werden nicht verkleinert, damit alle
Schritte mit gleichem data-basis ein Koordinatensystem teilen. Ausgegeben werden je Schritt
die Attribute fürs <img> (width, height, data-focus als x y b h).
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

GRUEN = (34, 197, 94)
GELB = (245, 180, 0)     # passt zur gelben Hinweiskarte (callout warn)
ORANGE = (242, 84, 45)   # passt zur orangeroten Hinweiskarte (callout alle)
VIOLETT = (139, 92, 246)  # passt zur violetten Hinweiskarte (callout folgt)

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(REPO, "assets", "img", "anleitungen")
TAFEL = os.path.join(REPO, "werkzeuge", "tafelbilder")   # Vorlage für ausschnitte.py


def rahmen(d, box, farbe):
    x0, y0, x1, y1 = box
    r = [x0 - 8, y0 - 8, x1 + 8, y1 + 8]
    d.rounded_rectangle([r[0] - 12, r[1] - 12, r[2] + 12, r[3] + 12], radius=34,
                        outline=farbe + (90,), width=10)          # weicher Schein
    d.rounded_rectangle(r, radius=24, outline=farbe + (255,), width=10)


def verlaengern(im, hoehe, zeile, ab):
    """Querformat-Bild für hohe Bildflächen: läuft unten weich in den Seitenhintergrund aus."""
    b, h = im.size
    leer = im.crop((0, zeile, b, zeile + 1)).resize((b, hoehe))
    maske = Image.new("L", (1, hoehe), 0)
    for y in range(h):
        maske.putpixel((0, y), 255 if y < ab else round(255 * (h - 1 - y) / (h - 1 - ab)))
    leer.paste(im, (0, 0), maske.resize((b, hoehe)).crop((0, 0, b, h)))
    return leer


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8") as f:
        cfg = json.load(f)
    nur = set(sys.argv[2:])
    quelle = os.path.join(REPO, cfg["quelle"])
    info = {}
    for n, s in cfg["schritte"].items():
        if nur and n not in nur:
            continue
        im = Image.open(os.path.join(quelle, s["q"] + ".png")).convert("RGB")
        for (x0, y0, x1, y1) in s.get("blur", []):
            im.paste(im.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(16)), (x0, y0))
        if "unten" in s:
            im = verlaengern(im, *s["unten"])
        ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for farbe, liste in ((GRUEN, s.get("mark", [])), (GELB, s.get("gelb", [])),
                             (ORANGE, s.get("orange", [])), (VIOLETT, s.get("violett", []))):
            for box in liste:
                rahmen(d, box, farbe)
        im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
        x0, y0, x1, y1 = s["fokus"]
        ziel = os.path.join(TAFEL if s.get("tafel") else ZIEL, f"{cfg['praefix']}-{n}.jpg")
        im.save(ziel, quality=78, optimize=True, progressive=True)
        info[n] = f'width="{im.width}" height="{im.height}" data-focus="{x0} {y0} {x1 - x0} {y1 - y0}"'
    for n, a in info.items():
        print(f"{cfg['praefix']}-{n}.jpg  {a}")


if __name__ == "__main__":
    main()
