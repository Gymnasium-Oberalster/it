# Fahrplan IT-Portal

Stand: 02.01.2027. Reihenfolge gemeinsam festgelegt, Änderungen jederzeit möglich.

## 1. Auftritt und Optionen

- [x] **Logo und Name:** IT-Buddy, „it“ als Paar mit gelbem i-Punkt (`assets/favicon.svg`).
- [x] **Seitenleiste:** öffnet sich per Tippen auf das Logo rechts oben. Startseite,
      Hell/Dunkel/Automatisch, Tafelansicht und Drucken.
- [x] **Tafelansicht:** mehrere Schritte auf einmal, über die Seitenleiste, in allen Anleitungen;
      Kachelzahl mit + und −, blättern mit Pfeilen (`assets/tafel.js`).
- [x] **PDF:** „Drucken“ und „PDF öffnen“ in der Seitenleiste, in allen Anleitungen, mit QR-Code zur
      digitalen Version. Ein A4-Blatt, „LEG-Termine anbieten“ zwei (`werkzeuge/pdfs.py`).
- [x] **Kachel-Icons:** Farben und Motive der IServ-Module, in unserem Stil (`assets/icons.js`).
      iPad-Koffer mit Rollen.

## 2. iPad-Hilfe „Technische Probleme?“ (für Lehrkräfte)

- [x] Problem als Kachel wählen, Lösungsschritte, dann „Hat geholfen“ oder „Hilft nicht“
      (`ipads/probleme.html`, Texte in `assets/probleme-daten.js`).
- [x] Oben: iPad reagiert nicht, iPad redet (VoiceOver), Ergebnisse sichern, Speicher voll.
- [x] Danach: kein Internet, Anmeldung, App fehlt, Display gesprungen, anderes Problem.
- [x] Am Ende fertiger Text für die Störungsmeldung und Hinweis auf das Seitenfach.
- [x] Vom Admin-Team bestätigt: VoiceOver per dreimal Home-Button, „In Dateien sichern“ und AirDrop
      im Gast-Modus vorhanden, Neustart beendet die Gast-Sitzung.
- [ ] **Beta:** Hilfe noch einmal in Ruhe durchsehen und nachschärfen. Danach `badge` in
      `assets/data.js` und den Beta-Hinweis in `ipads/probleme.html` entfernen.
- [x] iPads ohne Home-Button (Koffer 9, Kunst-Tasche, Taschen C bis F): eigene Handgriffe, Zuordnung
      unter `geraete` in `assets/data.js`.
- [ ] „An- und Abmelden“ zeigt nur iPads mit Home-Button: Variante ohne Home-Button ergänzen
- [ ] Seitenfächer der Koffer beschriften (Taschen haben keins: defekte iPads ins Regal daneben)

Geklärt: Beim Sichern fehlt meist Speicherplatz. Die Koffer-iPads verbinden sich selbst mit WLAN-SG,
das WLAN lässt sich nicht abschalten. Das IServ-Formular lässt sich nicht per Link vorausfüllen
(getestet 02.01.2027), deshalb Texte zum Kopieren. Wird die Kategorie erst nach dem Einfügen gewählt,
überschreibt IServ den Titel.

## 3. IServ-Anleitungen

- [ ] Vorab: Markierungen als Vektorebene (siehe `ANLEITUNGEN.md`), alte Anleitungen umstellen
- [ ] Klassenbuch mit Wischgesten und Symbol-Legende, bei Bedarf mit Kapiteln
- [ ] Speicherplatz: Belegung ansehen, große Dateien finden, aufräumen
- [ ] Schul-PCs starten langsam oder brauchen lange beim Anmelden: Windows-Profil zurücksetzen;
      bei OPSI-Updates PCs nachts nicht vom Strom trennen
- [ ] Spam-Filter einrichten

## 4. Geräteseiten (sobald die Fakten geklärt sind)

- [x] **Koffer und Taschen auf der Startseite:** eigene Seite für jedes Gerät, erzeugt aus der Übersicht
      (`werkzeuge/geraete.py`).
- [ ] Buchungslinks für Koffer 2 bis 9 und alle Taschen (`buchung` in `assets/data.js`)
- [ ] Neue Taschen und überarbeitete Farben übernehmen
- [ ] „Richtig laden“ für Taschen klären
- [ ] **iPad-Koffer und Taschen:** Apps auflisten und einordnen; Link zum IServ-Formular für neue
      Apps (App-Name, Fachschaft, Einsatzzweck)
- [ ] **Drucker:** IServ, PCs, AirPrint (nur Dienstgeräte), USB-Stick. Tipp: Geht AirPrint nicht,
      WLAN aus- und wieder einschalten
- [ ] **Raumtechnik:** Steuerbox und Beamer, Raum-PC, AppleTV, eigene Geräte
- [ ] **Notebookwagen:** Veyon, installierte Software, richtiges Laden
- [ ] **Computerräume:** Veyon, installierte Software
- [ ] **Dienst-iPads**

Zu klären: Anzahl, Farben und Nummern der Koffer und Taschen; App- und Software-Listen; gibt es
das Formular schon; ist die Raumtechnik überall gleich; dürfen Lehrkräfte ihr Profil zurücksetzen?

## 5. Elternseite (eigener Link, gleicher Stil)

- [ ] Krankmeldungen, Beurlaubungen, Abmeldung vom Ganztag, Klausurtermine der Kinder

Zu klären: Welche Wege gelten offiziell?
