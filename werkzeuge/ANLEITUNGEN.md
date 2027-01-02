# Leitfaden: Screenshot-Anleitungen im IT-Portal

Erarbeitet an der Anleitung „LEG-Termine anbieten“ (`anleitungen/elternsprechtage.html`).
Sie ist das Vorbild für neue Anleitungen mit Screenshots.

## Ansprüche

- **Mobil zuerst:** Jeder Schritt passt komplett auf ein iPhone 12 mini (375 × 629 im
  Browser, 375 × 812 im Vollbild); auf dem iPad 11 (834 × 1194) wirkt er genauso aufgeräumt.
- **Blättern, nicht scrollen.** Das Bild wird nie seitlich geschoben, nur gezoomt:
  heraus, überblenden, hinein. Dabei nur so weit wie nötig herauszoomen.
  Nichts darf springen oder zucken.
- **Randlos:** Der Bildbereich ist immer ganz gefüllt; Screenshots wirken nie
  „komisch abgeschnitten“, auch nicht im herausgezoomten Zustand.
- **Nur hochauflösende Screenshots** (gekachelt aufgenommen, siehe unten).
- **Alles Markierte ist zu sehen:** Hat ein Bild zwei Markierungen, zeigt der Fokus beide.
- **Kurze Texte:** ein Satz oder Teilschritte a/b/c mit fetten Schlüsselwörtern.
  Kein Text, der schon im Bild steht.
- **Keine Fließtexte für mehrere Handlungen:** Umfasst ein Schritt mehr als eine Handlung
  (tippen, wählen, bestätigen …) oder Handlung plus Ergebnis, wird er in Teilschritte a/b/c
  gegliedert – auch ohne Bildfolge. Ein einzelner `<p>` nur für genau eine Handlung.
- **Schrittnummer auf der Trennlinie:** Der Kreis mit der Nummer sitzt auf der Linie zwischen
  Bild und Text, mittig über den Buchstaben a/b/c. Die Überschrift (Phase) steht bündig mit den
  Texten der Teilschritte, ihre Grundlinie auf der Unterkante des Kreises. Der Text nutzt die
  volle Breite. Hinweiskarten enden 26 px über der Linie.
- **Textbereich nur so hoch wie nötig:** Die Oberkante gleitet beim Wechsel an die passende
  Stelle (`pager.js`), das Bild bekommt den Rest. Innerhalb einer Bildfolge bleibt sie stehen.
  Die Bildfläche ist also je Schritt verschieden hoch: Bilder müssen auch hohe Flächen füllen.
- **Hinweiskarten** liegen im Bild und sind präsent. Sie dürfen nichts Markiertes verdecken.
- **Personenbezogene Daten:** Namen von Schüler:innen und Eltern durch Pseudonyme ersetzen
  (Max Mustermann, Erika Mustermann). Unschärfe nur, wenn Pseudonyme nicht sauber gehen.
  Lehrkräfte-Kürzel sind unproblematisch.
- **Testdaten statt echter Daten:** In IServ nur mit Testklassen/-gruppen arbeiten;
  nichts anlegen, was echte Eltern oder Schüler:innen erreichen könnte.

## Seite anlegen

Vorlage: `anleitungen/elternsprechtage.html` kopieren. Wichtig sind:

```html
<body class="pager-page" data-root="../">
<div class="slides" id="slides" tabindex="0" aria-label="Schritte der Anleitung"
     data-zoom-wechsel data-fokus-ganz data-tafel="4:3">
  <section class="slide" id="schritt-1" aria-label="Schritt 1 von 9">
    <div class="slide-card">
      <div class="slide-media shot">
        <img src="../assets/img/anleitungen/xyz-1.jpg" width="2516" height="1746"
             data-focus="x y b h" data-basis="iserv-quer" alt="…">
      </div>
      <div class="slide-text">
        <span class="step-num">1</span>
        <div class="step-text">
          <p class="phase">Kurzer Titel</p>
          <p>Ein Satz mit <strong>Schlüsselwort</strong>.</p>
        </div>
      </div>
    </div>
  </section>
```

- `data-zoom-wechsel`: Wechsel nur per Zoom, Textbereich mit gleitender Oberkante.
  `data-fokus-ganz`: Der Fokus wird nie abgeschnitten (notfalls mit Rand).
- `data-focus="x y b h"` in Pixeln des Bildes: Ausschnitt, auf den gezoomt wird.
  Ihn großzügig um die Markierung legen, mit etwas Umgebung zur Orientierung.
- `data-basis`: Bilder mit gleicher Basis teilen ein Koordinatensystem (gleiche Oberfläche,
  gleicher Maßstab). Dann zoomt der Wechsel nur so weit heraus, dass beide Ausschnitte
  passen. Gängig: `iserv-quer` (Desktop-Ansicht), `iserv-hoch`; eine eigene Basis für Seiten
  mit anderem Aufbau (z. B. `iserv-bestaetigen`).
- `data-offset="0 y"`: Das Bild wurde weiter unten auf derselben Seite aufgenommen
  (y = scrollY × Pixel pro CSS-Pixel). So bleibt der Wechsel ruhig.
- Teilschritte: `<ol class="sub-steps"><li><span class="letter">a</span><span>…</span></li>…</ol>`.
- Weiter-Knopf umbenennen: `data-next-label` an der `.slide`. Letzter Knopf:
  `data-done-href` und `data-done-label` am `#slides`.
- Im Portal eintragen: Kachel in `assets/data.js` (`tiles`, z. B. `"anleitung-leg"`) und in
  die passende Gruppe einer Seite aufnehmen.

## Bildfolgen (ein Schritt, mehrere Bilder)

Bildfolgen lohnen sich, wenn mehrere Klicks zu einem Gedanken gehören, z. B. eine Navigation
(Modul → Verwalten → Hinzufügen) oder Bearbeiten → Eintragen → Speichern. So entstehen keine
Mini-Schritte. Ein Schritt mit viel Inhalt (viele Felder plus Hinweiskarte) bleibt dagegen
für sich.

```html
<div class="slide-media shot" data-folge>
  <img src="…-6a.jpg" … data-teil="a">
  <img src="…-6b.jpg" … data-teil="b">
  <img src="…-6c.jpg" … data-teil="c" data-neue-seite>
  <div class="media-notes top" data-teil="b"><div class="callout warn">…</div></div>
</div>
…
<ol class="sub-steps"><li data-teil="a">…</li><li data-teil="b">…</li>…</ol>
```

- **Kein automatisches Abspielen:** Die Anleitung wird beim Tun benutzt, jede Ansicht
  entspricht einer Handlung. Weiter, Wischen und Pfeiltasten gehen Teilschritt für
  Teilschritt, Zurück ebenso rückwärts. Kommt man von hinten in einen Schritt, landet man
  beim letzten Teilschritt. „Fertig“ erscheint erst beim letzten Teilschritt des letzten
  Schritts. Tippen auf einen Buchstaben springt direkt dorthin.
- **Adresse mit Teilschritt:** Die Adresse zeigt den Teilschritt mit an (`#schritt-8b`).
  Dadurch übersteht die Position ein Neuladen, etwa wenn iOS den Tab nach einem Wechsel
  in die IServ-App neu lädt. Außerdem lässt sich so gezielt verlinken. `#schritt-8` öffnet a.
  Die Adresse wird nur ersetzt, die Zurück-Taste des Browsers verlässt also die Anleitung.
  Gezielte Links erst setzen, wenn eine Anleitung stabil ist, denn die Nummern verschieben
  sich beim Umbauen.
- **Gleiche Seite** (gleiche Basis, anderer Fokus): Der Wechsel „scrollt“ zum neuen Ausschnitt.
- **Andere Seite:** `data-neue-seite` an das Bild der neuen Seite. Dann wird herausgezoomt,
  überblendet und hineingezoomt, wie beim Blättern zwischen Schritten.
- **Hinweiskarte nur bei einem Teilschritt:** `data-teil` an die `.media-notes`.

## Hinweiskarten

```html
<div class="media-notes top"><div class="callout warn"><p><strong>Überschrift?</strong>Text.</p></div></div>
```

- Die Farbe sagt, für wen der Hinweis wichtig ist:
  - `folgt` (**violett**): verweist auf nachfolgende Schritte („… folgt im nächsten Schritt“).
  - `warn` (**gelb**): wichtig für die Nutzerin oder den Nutzer selbst.
  - `alle` (**orangerot**): wichtig fürs System oder für alle (z. B. eindeutiger Titel,
    Abmelden, Einschränkungen zurücksetzen).
- Position: Standard unten, `top` oben, `mid` mittig. Die Position so wählen, dass keine
  Markierung verdeckt wird; auf dem iPhone und dem iPad prüfen.
- Die Karten wachsen mit der Bildfläche (iPhone 15 px, iPad etwa 22 px Schrift).
- Gehört ein Bereich im Screenshot zur Karte, wird er in der **Farbe der Karte** markiert
  (`gelb`, `orange`, `violett`, siehe unten).
  Dann braucht die Überschrift keinen Zusatz wie „Feld …“: Die Farbe stellt den Bezug her.
- Mehrere Absätze: Fette Einleitungen (`<b>Beide als Anbieter:</b> …`) in eigenen `<p>`.
  Der Abstand unter der Überschrift ist so groß wie zwischen den Absätzen.
- Ein Hinweis gehört zu dem Schritt, in dem er gebraucht wird, nicht davor oder danach.

## Screenshots aufnehmen (Browser-Fenster in der Claude-App)

1. Die Seite im eingebauten Browser öffnen und das Fenster auf **1180 × 820** stellen
   (Desktop-Ansicht von IServ).
2. Personenbezogene Daten **nur in der Ansicht** ersetzen. Das ist eine lokale DOM-Änderung,
   es wird nichts gespeichert:
   ```js
   window.__namen = () => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
     while (t = w.nextNode()) t.nodeValue = t.nodeValue.replace(/echter Name/g, 'Max Mustermann'); };
   ```
   Genauso lassen sich Anzeigen anpassen, ohne echte Daten zu ändern
   (z. B. andere Uhrzeiten in einer Spalte).
3. Maus aus dem Bild nehmen (Hover-Effekte!), dann gekachelt aufnehmen: Die Seite wird
   per CSS auf 2× vergrößert, und vier Viertel werden einzeln fotografiert
   (Screenshot in voller Größe, ohne `scale`).
   ```js
   window.__tile=(qx,qy)=>{ const TW=innerWidth/2, TH=innerHeight/2; if(window.__s===undefined) window.__s=scrollY;
     const s=window.__s; scrollTo(0,0); const h=document.documentElement; h.style.transformOrigin='0 0';
     h.style.overflow='hidden'; h.style.transform=`translate(${-qx*TW*2}px, ${-(s+qy*TH)*2}px) scale(2)`; };
   window.__untile=()=>{ const h=document.documentElement; h.style.transform=''; h.style.overflow='';
     const s=window.__s||0; window.__s=undefined; scrollTo(0,s); };
   ```
   Reihenfolge: `__tile(0,0)` → Screenshot, `(1,0)`, `(0,1)`, `(1,1)`, dann `__untile()`.
   Die Helfer nach jedem Seitenwechsel neu einfügen.
4. Die Kacheln (je 1258 × 873) mit PIL zu 2516 × 1746 zusammensetzen und als
   `werkzeuge/roh/<anleitung>/sN.png` ablegen. Der Ordner ist in `.gitignore`, denn
   Roh-Screenshots können Namen enthalten.
5. Einzelne Spalten oder Bereiche aus einer neueren Aufnahme lassen sich in ältere
   Zustände einsetzen (z. B. geänderte Uhrzeiten in eine Aufnahme mit aufgeklappter Buchung).

## Bilder erzeugen

> **Beschlossen am 28.12.2026, noch nicht gebaut:** Neue Anleitungen bekommen die Markierungen
> als Vektorebene (SVG) über dem Screenshot, statt sie ins JPEG einzubrennen. Teilschritte mit
> gleicher Ansicht teilen sich dann ein Bild, und Farben oder Rahmen lassen sich ohne neue
> Bilder ändern. Die Ebene muss jede Zoom- und Scrollbewegung des Bildes genau mitmachen
> (`focus-img.js`) und beim Teilschrittwechsel überblenden (`pager.js`). Vor der nächsten neuen
> Anleitung einbauen, die bestehenden bei Gelegenheit umstellen, damit alles einheitlich ist.
> Bis dahin gilt der folgende Weg.
>
> Screenshots **nicht** enger zuschneiden, um Speicher zu sparen: Beim Herauszoomen sähen sie
> abgeschnitten aus.

Markierungen und Fokus kommen in eine Konfigurationsdatei, zum Beispiel
`werkzeuge/schrittbilder/elternsprechtage.json`. Dann:

```bash
python3 -I werkzeuge/schrittbilder.py werkzeuge/schrittbilder/elternsprechtage.json
```

- **Grün** (`mark`): hier tippen bzw. das ist gemeint. **Gelb**, **orangerot**,
  **violett** (`gelb`, `orange`, `violett`): gehört zur Hinweiskarte in dieser Farbe.
- **Querformat-Bilder mit breitem Fokus** sind für die hohe Bildfläche oft zu niedrig (Rand
  oben und unten). `"unten": [höhe, zeile, ab]` verlängert sie: Ab Zeile `ab` läuft das Bild in
  den leeren Seitenhintergrund aus, dessen Farben aus der Bildzeile `zeile` stammen (eine
  Zeile ohne Inhalt wählen).
- Das Werkzeug gibt `width`, `height` und `data-focus` fürs `<img>` aus.
- Die Bilder werden nicht verkleinert (JPEG-Qualität 78).

## Tafelansicht, Druck und PDF

Alles entsteht von selbst aus der Anleitung (`assets/tafel.js`): bis zu acht Karten auf einem
A4-Blatt, in der Tafelansicht so viele, wie mit + und − eingestellt sind. Nötig sind:

- `data-tafel="4:3"` am `#slides` (Breite:Höhe der Ausschnitte, passend zu den meisten Fokussen;
  bisher 4:3, 3:2 und 16:9), der Link auf `tafel.css` und vor `menue.js` die Skripte
  `tafel-bilder.js` und `tafel.js`.
- **Teilschritte nur trennen, wenn sie nicht auf ein Bild passen.** Liegen die Markierungen
  mehrerer Teilschritte auf derselben Ansicht, ein gemeinsames Bild mit allen Markierungen
  anlegen: in `schrittbilder/<name>.json` ein Eintrag mit `"tafel": true` (landet in
  `werkzeuge/tafelbilder/`). Dann am `<img>` des ersten dieser Teilschritte:
  - `data-tafel-teile="a b"` und `data-tafel-bild="leg-6ab"`
  - `data-tafel-buchstaben="a x y b x y"`: linke obere Ecke der Markierungen in Pixeln
- Verdeckt eine Hinweiskarte eine Markierung: `data-tafel-hinweis="oben"`, `data-tafel-oben="200"`
  (leerer Streifen über dem Bild, in Pixeln) oder mit `data-tafel-focus="x y b h"` einen anderen
  Ausschnitt nur für Tafel und Druck.
- **Nach jeder Änderung an Text, Bildern oder Fokus neu erzeugen**, sonst sind die PDFs veraltet:

```bash
python3 werkzeuge/ausschnitte.py
```

```bash
python3 werkzeuge/pdfs.py
```

`pdfs.py` schreibt auch die QR-Codes (`pdf/qr/`). Danach die PDFs ansehen.

## Prüfen, bevor es online geht

- Lokal: `python3 -m http.server 8765`. Danach iPhone mini (375 × 629) und iPad (834 × 1194)
  Teilschritt für Teilschritt vorwärts und rückwärts durchgehen, auch durch Antippen der
  Buchstaben.
- Speicher: Safari auf dem iPhone bricht bei zu vielen großen Bildern ab. `pager.js` hält nur
  das aktuelle Bild und seine Nachbarn in der Darstellung (Klasse `fern` für alle anderen).
  Entpackt braucht ein Bild Breite × Höhe × 4 Byte; einzelne Bilder unter etwa 35 MB halten.
- Tafelansicht (`?tafel`) im iPad- und Beamer-Format und der Druck hoch und quer: Ist jede Karte
  vollständig, nichts unten abgeschnitten, keine Markierung verdeckt? Safari auf dem iPhone druckt
  mit breiteren Rändern als der Mac.
- Keine Konsolenfehler, alle Bilder geladen. Der lokale Server bricht bei vielen
  gleichzeitigen Anfragen manchmal ab; dann einfach neu laden.
- Fokus: Sind alle Markierungen ganz zu sehen? Nichts verdeckt? Kein Springen beim Wechsel?
- Füllt jedes Bild die Fläche bis zum Rand, auch bei Schritten mit wenig Text?
- Leiste unten: Punkte berühren sich nicht (lange `data-next-label` kosten Platz), die Vorschau
  über den Punkten zeigt Nummer und Phase. Phasen deshalb kurz halten.
- Andere Anleitungen kurz gegenprüfen, wenn `pager.js`, `focus-img.js` oder `style.css`
  geändert wurden.
