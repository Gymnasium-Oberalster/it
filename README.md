# IT-Buddy – IT-Portal Gymnasium Oberalster

Portal für Ressourcen zur Nutzung der IT am Gymnasium Oberalster –
mobil optimiert, gehostet über GitHub Pages.
QR-Codes an Geräten (z. B. iPad-Koffern) verlinken direkt auf die passende Seite,
z. B. `ipads/koffer1.html`.

## Aufbau

- `index.html` – Startseite
- `ipads/koffer1.html` – Seite für iPad-Koffer 1 (QR-Code-Ziel)
- `anleitungen/` – Schritt-für-Schritt-Anleitungen
- `werkzeuge/` – Leitfaden für Screenshot-Anleitungen (`ANLEITUNGEN.md`) und Bildwerkzeug
- `assets/data.js` – **alle Kacheln und Seiten werden hier gepflegt**
- `assets/icons.js` – SVG-Illustrationen der Kacheln
- `assets/app.js` – baut die Kacheln aus `data.js`
- `assets/style.css` – Design (inkl. Dunkelmodus)
- `assets/ansicht.js` – Hell/Dunkel/Automatisch, muss im `<head>` vor dem Stylesheet stehen
- `assets/menue.js` – Seitenleiste, öffnet sich per Tippen auf das Logo
- `assets/tafel.js`, `assets/tafel.css` – Tafelansicht (alle Schritte auf einmal, Link mit `?tafel`) und
  Druck auf A4; je Anleitung mit `data-tafel` am `#slides` und dem Link auf `tafel.css` im `<head>`.
  Screenshot-Anleitungen brauchen dafür Ausschnitte: `python3 werkzeuge/ausschnitte.py`
- `assets/logo-highfive.js` – animiertes Logo (Startseite und Seitenleiste)

## Neuen Koffer anlegen

1. In `assets/data.js` unter `koffer` Farbe und erstes iPad eintragen (wie im toolhub-Tool
   „Sperrbildschirme für iPads erstellen“), dann eine Seite (z. B. `"ipad-koffer-2"` mit
   `koffer: "2"`) und ggf. eine Buchen-Ressource ergänzen.
2. `ipads/koffer1.html` kopieren → `ipads/koffer2.html`, darin `data-page` und Titel anpassen.

## Lokal testen

```bash
python3 -m http.server 8765
```
