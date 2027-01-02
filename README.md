# IT-Buddy – IT-Portal Gymnasium Oberalster

Portal für Ressourcen zur Nutzung der IT am Gymnasium Oberalster –
mobil optimiert, gehostet über GitHub Pages.
QR-Codes an Geräten (z. B. iPad-Koffern) verlinken direkt auf die passende Seite,
z. B. `ipads/koffer1.html`.

## Aufbau

- `index.html` – Startseite
- `ipads/koffer1.html` – Seite für iPad-Koffer 1 (QR-Code-Ziel)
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

## Neuen Koffer anlegen

1. In `assets/data.js` unter `koffer` Farbe und erstes iPad eintragen (wie im toolhub-Tool
   „Sperrbildschirme für iPads erstellen“), dann eine Seite (z. B. `"ipad-koffer-2"` mit
   `koffer: "2"`) und ggf. eine Buchen-Ressource ergänzen.
2. `ipads/koffer1.html` kopieren → `ipads/koffer2.html`, darin `data-page` und Titel anpassen.
3. `python3 werkzeuge/pdfs.py` ausführen: erzeugt PDFs und QR-Codes auch für den neuen Koffer.

## Lokal testen

```bash
python3 -m http.server 8765
```
