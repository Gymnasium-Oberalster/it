# IT-Buddy – IT-Portal Gymnasium Oberalster

Portal für Ressourcen zur Nutzung der IT am Gymnasium Oberalster –
mobil optimiert, gehostet über GitHub Pages.
QR-Codes an Geräten (z. B. iPad-Koffern) verlinken direkt auf die passende Seite,
z. B. `ipads/koffer1.html`.

## Aufbau

- `index.html` – Startseite
- `ipads/koffer1.html` … `ipads/tasche-f.html` – Seiten der Koffer und Taschen (QR-Code-Ziele), erzeugt von
  `werkzeuge/geraete.py`
- `ipads/probleme.html` – Hilfe „Technische Probleme?“, Texte in `assets/probleme-daten.js`, Ablauf in
  `assets/probleme.js`
- `anleitungen/` – Schritt-für-Schritt-Anleitungen
- `werkzeuge/` – Leitfaden für Screenshot-Anleitungen (`ANLEITUNGEN.md`) und Bildwerkzeug
- `assets/data.js` – **alle Kacheln und Seiten werden hier gepflegt**
- `assets/icons.js` – SVG-Illustrationen der Kacheln
- `assets/app.js` – baut die Kacheln aus `data.js`
- `assets/style.css` – Design (inkl. Dunkelmodus)
- `assets/ansicht.js` – Hell/Dunkel/Automatisch, muss im `<head>` vor dem Stylesheet stehen
- `assets/menue.js` – Seitenleiste, öffnet sich per Tippen auf das Logo
- `assets/tafel.js`, `assets/tafel.css` – Tafelansicht und Druck auf A4. Link mit `?tafel`, oder mit
  fester Kachelzahl `?tafel=4`; in der Ansicht + und −, Pfeiltasten zum Blättern
- `assets/tafel-bilder.js` – erzeugt von `werkzeuge/ausschnitte.py`, nicht von Hand ändern
- `assets/logo-highfive.js` – animiertes Logo (Startseite und Seitenleiste)
- `pdf/` – fertige PDFs und QR-Codes, erzeugt von `werkzeuge/pdfs.py` (Mac mit Google Chrome)

**Nach jeder Änderung an einer Anleitung** `python3 werkzeuge/ausschnitte.py` und
`python3 werkzeuge/pdfs.py` ausführen, sonst zeigen die PDFs den alten Stand.

## Koffer und Taschen ändern

1. Die Übersicht `Uebersicht-iPad-Koffer-und-Taschen.ods` (Ordner „iPads & Apple TVs“ des Admin-Teams) anpassen:
   neue Zeile, andere Farbe …
2. `python3 werkzeuge/geraete.py` ausführen. Das aktualisiert die Geräteliste in `assets/data.js`, die Seiten
   `ipads/koffer….html` und `ipads/tasche-….html` sowie `werkzeuge/geraete.csv` (ohne Gebäude und Raum, weil
   das Repo öffentlich ist).
3. Die Nummer der IServ-Buchung in `assets/data.js` unter `buchung` eintragen.
4. Hat sich die Farbe von Koffer 1 geändert: `python3 werkzeuge/pdfs.py`.

Aufbau der Seiten: `werkzeuge/geraet-vorlage.html`.

## Lokal testen

```bash
python3 -m http.server 8765
```
