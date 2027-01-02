/*
 * IT-Portal GOA – zentrale Datendatei
 * ------------------------------------
 * Hier werden alle Kacheln (resources) und Seiten (pages) gepflegt.
 *
 * Neue Ressource:            unter "resources" einen Eintrag ergänzen.
 * Neuer Koffer, neue Tasche: in der Übersicht (ODS) eintragen, dann
 *                            python3 werkzeuge/geraete.py
 * Buchungslink:              unter "buchung" eintragen.
 * Kacheln, Startseite und Seiten der Geräte entstehen ganz unten aus der Geräteliste.
 *
 * Felder einer Ressource:
 *   title     Bildunterschrift der Kachel
 *   icon      Name der Illustration aus assets/icons.js
 *   tone      Hintergrundfarbe der Kachel: blue | green | orange | purple | red | slate
 *   href      Ziel. Interne Pfade relativ zum Portal-Hauptordner (ohne "/" am Anfang)
 *   external  true = öffnet in neuem Tab (z. B. IServ)
 *   disabled  true = ausgegraut, nicht klickbar (z. B. "bald verfügbar")
 *   badge     kleiner Hinweis oben rechts auf der Kachel
 */
window.PORTAL = {
  /*
   * Alle Koffer und Taschen. farbe und farbname bestimmen auch den Sperrbildschirm in den
   * Anleitungen; home: false = iPads ohne Home-Button.
   */
  geraete: [
    // GERAETE ANFANG – erzeugt von werkzeuge/geraete.py, nicht von Hand ändern
    {id: "1", art: "Koffer", nr: "1", name: "Koffer 1", seite: "ipads/koffer1.html", farbe: "#c70000", farbname: "rot", anzahl: 15, tastatur: false, home: true},
    {id: "2", art: "Koffer", nr: "2", name: "Koffer 2", seite: "ipads/koffer2.html", farbe: "#ffe42b", farbname: "gelb", anzahl: 15, tastatur: false, home: true},
    {id: "3", art: "Koffer", nr: "3", name: "Koffer 3", seite: "ipads/koffer3.html", farbe: "#3f9918", farbname: "grün", anzahl: 15, tastatur: false, home: true},
    {id: "4", art: "Koffer", nr: "4", name: "Koffer 4", seite: "ipads/koffer4.html", farbe: "#b300df", farbname: "lila", anzahl: 15, tastatur: true, home: true},
    {id: "5", art: "Koffer", nr: "5", name: "Koffer 5", seite: "ipads/koffer5.html", farbe: "#b29146", farbname: "gold", anzahl: 15, tastatur: true, home: true},
    {id: "6", art: "Koffer", nr: "6", name: "Koffer 6", seite: "ipads/koffer6.html", farbe: "#ff6d84", farbname: "rosa", anzahl: 15, tastatur: true, home: true},
    {id: "8", art: "Koffer", nr: "8", name: "Koffer 8", seite: "ipads/koffer8.html", farbe: "#c0c0c0", farbname: "silber", anzahl: 15, tastatur: false, home: true},
    {id: "9", art: "Koffer", nr: "9", name: "Koffer 9", seite: "ipads/koffer9.html", farbe: "#0d80a2", farbname: "hellblau", anzahl: 15, tastatur: true, home: false},
    {id: "kunst", art: "Tasche", nr: "Kunst", name: "Kunst-Tasche", seite: "ipads/kunst-tasche.html", farbe: "#000380", farbname: "dunkelblau", anzahl: 5, tastatur: true, home: false},
    {id: "a", art: "Tasche", nr: "A", name: "Tasche A", seite: "ipads/tasche-a.html", farbe: "#ff7f03", farbname: "orange", anzahl: 5, tastatur: false, home: true},
    {id: "b", art: "Tasche", nr: "B", name: "Tasche B", seite: "ipads/tasche-b.html", farbe: "#220aed", farbname: "blau", anzahl: 5, tastatur: false, home: true},
    {id: "c", art: "Tasche", nr: "C", name: "Tasche C", seite: "ipads/tasche-c.html", farbe: "#417253", farbname: "dunkelgrün", anzahl: 5, tastatur: true, home: false},
    {id: "d", art: "Tasche", nr: "D", name: "Tasche D", seite: "ipads/tasche-d.html", farbe: "#f7ef02", farbname: "gelb", anzahl: 5, tastatur: true, home: false},
    {id: "e", art: "Tasche", nr: "E", name: "Tasche E", seite: "ipads/tasche-e.html", farbe: "#0c0d0c", farbname: "schwarz", anzahl: 5, tastatur: true, home: false},
    {id: "f", art: "Tasche", nr: "F", name: "Tasche F", seite: "ipads/tasche-f.html", farbe: "#ffffff", farbname: "weiß", anzahl: 5, tastatur: true, home: false}
    // GERAETE ENDE
  ],

  /* Nummer der Buchung in IServ (…/booking/show/item/7). Ohne Eintrag ist „Buchen“ ausgegraut. */
  buchung: {
    "1": 7
  },

  /* Koffer mit eigenen PDFs (werkzeuge/pdfs.py). Alle anderen bekommen die allgemeine Fassung. */
  pdfKoffer: ["1"],

  resources: {
    "self-help": {
      title: "Technische Probleme?",
      icon: "help",
      tone: "red",
      href: "ipads/probleme.html",   // Inhalte: assets/probleme-daten.js
      badge: "Beta",
      perKoffer: true
    },
    "fernsteuern": {
      title: "iPads fernsteuern",
      icon: "remote",
      tone: "blue",
      href: "ipads/steuern.html",
      perKoffer: true
    },
    "mdm-iserv": {
      title: "Mobilgerätesteuerung",
      icon: "remote",
      tone: "blue",
      href: "https://open.iserv.app/#goa-hh.de/iserv/mdm/hosts/mdm/device",
      external: true
    },
    "anleitung-steuern": {
      title: "Anleitung",
      icon: "steps",
      tone: "purple",
      href: "anleitungen/ipads-steuern.html",
      perKoffer: true
    },
    "stoerung": {
      title: "Störungsmeldung",
      icon: "report",
      tone: "orange",
      href: "https://open.iserv.app/#goa-hh.de/iserv/report/add",
      external: true
    },
    "anleitung-anmelden": {
      title: "An- und Abmelden",
      icon: "login",
      tone: "purple",
      href: "anleitungen/an-und-abmelden.html",
      perKoffer: true   // bekommt auf Koffer-Seiten ?koffer=… angehängt
    },
    "anleitung-anmelden-ohne-home": {   // Anleitung zeigt bisher nur iPads mit Home-Button
      title: "An- und Abmelden",
      icon: "login",
      disabled: true,
      badge: "Bald"
    },
    "anleitung-fehlzeiten": {
      title: "Fehlzeiten exportieren",
      icon: "export",
      tone: "green",
      href: "anleitungen/fehlzeiten-exportieren.html"
    },
    "anleitung-leg": {
      title: "LEG-Termine anbieten",
      icon: "termine",
      tone: "blue",
      href: "anleitungen/elternsprechtage.html"
    },
    "anleitung-laden": {
      title: "Richtig laden",
      icon: "charge",
      tone: "green",
      href: "anleitungen/laden.html",
      perKoffer: true
    }
  },

  pages: {
    "start": {
      sections: [
        { title: "Hilfe & Service", tiles: ["self-help", "stoerung", "fernsteuern"] },
        { title: "Anleitungen", tiles: ["anleitung-anmelden", "anleitung-laden"] },
        { title: "IServ", tiles: ["anleitung-fehlzeiten", "anleitung-leg"] }
      ]
    },

    "ipads-steuern": {
      sections: [
        { tiles: ["mdm-iserv", "anleitung-steuern"] }
      ]
    }
  }
};

/* Kacheln und Seiten für alle Koffer und Taschen */
(function (P) {
  P.koffer = {};
  var gruppen = { Koffer: [], Tasche: [] };

  P.geraete.forEach(function (g) {
    var istKoffer = g.art === "Koffer";
    P.koffer[g.id] = {
      name: g.name, farbe: g.farbe, farbname: g.farbname, seite: g.seite, home: g.home,
      ipad: istKoffer ? g.nr + "01" : "",           // Beispiel-iPad auf dem Sperrbildschirm
      tag: istKoffer ? "iPad-" + g.name : ""
    };
    P.resources["geraet-" + g.id] = {
      title: istKoffer || g.nr.length === 1 ? g.name : g.nr,
      icon: istKoffer ? "case" : "bag",
      iconOptions: { color: g.farbe, label: g.nr.charAt(0) },
      tone: "slate",
      href: g.seite
    };
    gruppen[g.art].push("geraet-" + g.id);

    var nr = P.buchung[g.id];
    P.resources["buchen-" + g.id] = nr
      ? { title: "Buchen", icon: "booking", tone: "orange", external: true,
          href: "https://open.iserv.app/#goa-hh.de/iserv/booking/show/item/" + nr }
      : { title: "Buchen", icon: "booking", disabled: true, badge: "Bald" };

    P.pages[istKoffer ? "ipad-koffer-" + g.id : "ipad-" + g.seite.replace(/^ipads\/|\.html$/g, "")] = {
      koffer: g.id,
      sections: [{
        tiles: ["buchen-" + g.id, "self-help", "stoerung", "fernsteuern",
          g.home ? "anleitung-anmelden" : "anleitung-anmelden-ohne-home"].concat(istKoffer ? ["anleitung-laden"] : [])
      }],
      checklist: {
        title: "Vor der Rückgabe",
        items: ["Alle Schüler:innen haben sich vom iPad abgemeldet"].concat(istKoffer
          ? ["Alle iPads im Koffer mit der richtigen Farbe", "Alle iPads am Ladekabel angeschlossen", "Koffer am Strom und Ladevorgang gestartet"]
          : ["Alle iPads in der Tasche mit der richtigen Farbe"])
      }
    };
  });

  P.pages.start.sections.unshift(
    { title: "iPad-Koffer", tiles: gruppen.Koffer, klein: true },
    { title: "iPad-Taschen", tiles: gruppen.Tasche, klein: true }
  );
})(window.PORTAL);
