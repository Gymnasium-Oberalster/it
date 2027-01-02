#!/usr/bin/env python3
"""Koffer und Taschen aus der Übersicht ins Portal übernehmen.

    python3 werkzeuge/geraete.py [Uebersicht.ods]

Nach jeder Änderung an der Übersicht ausführen (neue Tasche, andere Farbe …). Ergebnis:
    werkzeuge/geraete.csv      Übersicht im Repo, ohne Gebäude und Raum (das Repo ist öffentlich)
    assets/data.js             Geräteliste zwischen den Marken GERAETE
    ipads/<koffer|tasche>.html eine Seite pro Koffer und Tasche
Ohne die ODS-Datei wird werkzeuge/geraete.csv gelesen. Buchungslinks stehen in assets/data.js.
"""
import csv
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
ODS = WURZEL.parent.parent / "iPads & Apple TVs/Uebersicht-iPad-Koffer-und-Taschen.ods"
CSV = WURZEL / "werkzeuge/geraete.csv"
NICHT_OEFFENTLICH = {"Gebäude", "Raum"}
T = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"


def lies_ods(pfad):
    tabelle = next(ET.fromstring(zipfile.ZipFile(pfad).read("content.xml")).iter(T + "table"))
    zeilen = []
    for zeile in tabelle.iter(T + "table-row"):
        zellen = []
        for z in zeile.iter(T + "table-cell"):
            text = " ".join("".join(p.itertext()) for p in z if p.tag.endswith("}p")).strip()
            zellen += [text] * min(int(z.get(T + "number-columns-repeated", "1")), 50)
        if any(zellen):
            zeilen.append(zellen)
    kopf = [k for k in zeilen[0] if k]
    return [dict(zip(kopf, z + [""] * len(kopf))) for z in zeilen[1:]]


def geraet(z):
    nr, art = z["Nr."], z["Art"]
    if art == "Koffer":
        name, datei = f"Koffer {nr}", f"koffer{nr}"
    elif len(nr) == 1:
        name, datei = f"Tasche {nr}", f"tasche-{nr.lower()}"
    else:
        name, datei = f"{nr}-Tasche", f"{nr.lower()}-tasche"
    if not re.fullmatch(r"[a-z0-9-]+", datei) or not re.fullmatch(r"#[0-9a-fA-F]{6}", z["Farbe"]):
        sys.exit(f"Nr. oder Farbe passt nicht: {nr} {z['Farbe']}")
    return {"id": nr.lower(), "art": art, "nr": nr, "name": name, "seite": f"ipads/{datei}.html",
            "farbe": z["Farbe"], "farbname": z["Farbwort"], "anzahl": int(z["Anzahl"]),
            "tastatur": z["Tastatur"] == "ja", "home": z["Home Button"] == "ja"}


def seite(g):
    html = (WURZEL / "werkzeuge/geraet-vorlage.html").read_text()
    for k, w in {"ART": f"iPad-{g['art']}", "NAME": g["name"], "SEITE": "ipad-" + (f"koffer-{g['id']}" if g["art"] == "Koffer" else Path(g["seite"]).stem)}.items():
        html = html.replace("{{" + k + "}}", w)
    return html


def main():
    ods = Path(sys.argv[1]) if len(sys.argv) > 1 else ODS
    if ods.exists():
        zeilen = lies_ods(ods)
        felder = [k for k in zeilen[0] if k not in NICHT_OEFFENTLICH]
        with CSV.open("w", newline="") as f:
            w = csv.DictWriter(f, felder, extrasaction="ignore", lineterminator="\n")
            w.writeheader()
            w.writerows(zeilen)
    else:
        print("Übersicht nicht gefunden, lese", CSV.name)
        zeilen = list(csv.DictReader(CSV.open(newline="")))
    liste = [geraet(z) for z in zeilen if z["Anzahl"].isdigit()]      # Zeilen ohne Anzahl sind nicht im Einsatz

    daten = WURZEL / "assets/data.js"
    block = ",\n".join("    " + re.sub(r'"(\w+)": ', r"\1: ", json.dumps(g, ensure_ascii=False)) for g in liste)
    text, n = re.subn(r"(// GERAETE ANFANG[^\n]*\n).*?( *// GERAETE ENDE)", lambda m: m[1] + block + "\n" + m[2], daten.read_text(), flags=re.S)
    if n != 1:
        sys.exit("Marken GERAETE in assets/data.js fehlen")
    daten.write_text(text)
    for g in liste:
        (WURZEL / g["seite"]).write_text(seite(g))
        print(f"{g['name']:14} {g['farbname']:11} {g['anzahl']:3} iPads  {g['seite']}")


if __name__ == "__main__":
    main()
