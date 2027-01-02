/*
 * IT-Portal GOA – Illustrationen (SVG, viewBox 0 0 120 120)
 * Jede Illustration ist eine Funktion, die optional Einstellungen erhält.
 * Kacheln, die zu einem IServ-Modul gehören, greifen dessen Farben und Motiv auf
 * (Klassenbuch grün, Elternsprechtage gelb-blau …), aber in unserem Stil mit dunkler Kontur.
 */
(function () {
  var INK = "#1d2433";
  var S = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';

  function svg(inner) {
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }

  /* runde Plakette unten rechts, darin ein weißes Zeichen */
  function badge(x, y, color, path) {
    return '<circle cx="' + x + '" cy="' + y + '" r="18" fill="' + color + '" ' + S + "/>" +
      '<path d="' + path + '" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  /* Griff oder Bein: heller Kern in dunkler Kontur, damit es auch im Dunkelmodus zu sehen ist */
  function rod(d) {
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function person(x, y, color, w, r) {
    return '<path d="M' + (x - w) + " " + (y + r + w + 2) + "v-2a" + w + " " + w + " 0 0 1 " + 2 * w + ' 0v2z" fill="' + color + '" ' + S + "/>" +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" ' + S + "/>";
  }

  /* iPad mit Home-Button, Bildschirm von (28|20) bis (92|94) */
  function tablet(farbe, inhalt) {
    return svg(
      '<rect x="22" y="12" width="76" height="96" rx="11" fill="' + INK + '"/>' +
      '<rect x="28" y="20" width="64" height="76" rx="3" fill="' + farbe + '"/>' +
      '<circle cx="60" cy="102" r="3" fill="#94a3b8"/>' + inhalt
    );
  }

  /* Farbpunkt mit Nummer oder Buchstabe; auf hellen Farben dunkle Schrift */
  function plakette(x, y, color, label) {
    var c = parseInt(color.slice(1), 16);
    var hell = 0.299 * (c >> 16) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255) > 150;
    return '<circle cx="' + x + '" cy="' + y + '" r="18.5" fill="' + color + '" ' + S + "/>" +
      (label
        ? '<text x="' + x + '" y="' + (y + 7.5) + '" text-anchor="middle" font-size="21" font-weight="800" fill="' + (hell ? INK : "#fff") +
          '" font-family="-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif">' + label + "</text>"
        : "");
  }

  window.ICONS = {
    /* Kalender mit Haken – Buchen (Gelb wie „Buchungen“ in IServ) */
    booking: function () {
      var cells = "";
      [54, 67, 80].forEach(function (y, r) {
        [31, 45, 59, 73].forEach(function (x, c) {
          if (r === 2 && c > 1) return; // Platz für den Haken
          cells += '<rect x="' + x + '" y="' + y + '" width="9" height="8" rx="2" fill="#cbd5e1"/>';
        });
      });
      return svg(
        '<rect x="20" y="26" width="76" height="74" rx="10" fill="#fff" ' + S + "/>" +
        '<path d="M20 36a10 10 0 0 1 10-10h56a10 10 0 0 1 10 10v9H20z" fill="#facc15" ' + S + "/>" +
        '<rect x="35" y="17" width="7" height="17" rx="3.5" fill="' + INK + '"/>' +
        '<rect x="74" y="17" width="7" height="17" rx="3.5" fill="' + INK + '"/>' +
        cells +
        badge(90, 88, "#22c55e", "M82 88.5l5.5 5.5 11-11.5")
      );
    },

    /* Rettungsring – Self-Help-Desk */
    help: function () {
      return svg(
        '<circle cx="60" cy="60" r="38" fill="#fff"/>' +
        '<circle cx="60" cy="60" r="28.5" fill="none" stroke="#ef4444" stroke-width="19" stroke-dasharray="22.4 22.4" stroke-dashoffset="11.2"/>' +
        '<circle cx="60" cy="60" r="38" fill="none" ' + S + "/>" +
        '<circle cx="60" cy="60" r="19" fill="#bfdbfe" ' + S + "/>" +
        '<path d="M54.5 55.5a5.5 5.5 0 1 1 7.6 5.1c-1.4.6-2.1 1.6-2.1 3v1" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="60" cy="70.5" r="2.3" fill="' + INK + '"/>'
      );
    },

    /* Leitkegel mit Ausrufezeichen – Störungsmeldung */
    report: function () {
      return svg(
        '<path d="M45 16h14l21 76H24z" fill="#f97316" ' + S + "/>" +
        '<path d="M39.5 36h25l5 18h-35zM29.3 73h45.4l4 14H25.3z" fill="#fff" ' + S + "/>" +
        '<rect x="10" y="89" width="84" height="13" rx="5" fill="#f97316" ' + S + "/>" +
        badge(89, 47, "#ef4444", "M89 37v11") +
        '<circle cx="89" cy="56" r="2.9" fill="#fff"/>'
      );
    },

    /* iPad mit Person und Pfeilen – An- und Abmelden */
    login: function () {
      return svg(
        '<rect x="22" y="16" width="64" height="88" rx="10" fill="' + INK + '"/>' +
        '<rect x="28" y="23" width="52" height="74" rx="4" fill="#c026d3"/>' +
        '<circle cx="54" cy="50" r="10" fill="#fff"/>' +
        '<path d="M36 79a18 15 0 0 1 36 0z" fill="#fff"/>' +
        '<circle cx="88" cy="86" r="19" fill="#22c55e" ' + S + "/>" +
        '<path d="M79 81h17M91 76l5 5-5 5M97 92H80M85 87l-5 5 5 5" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
      );
    },

    /* Großes iPad mit Funkwellen, kleines davor – iPads fernsteuern (Farben der Mobilgerätesteuerung) */
    remote: function () {
      var apps = "";
      [42, 58].forEach(function (y, r) {
        [24, 40, 56].forEach(function (x, c) {
          apps += '<rect x="' + x + '" y="' + y + '" width="11" height="11" rx="3" fill="' + (r === 0 && c === 2 ? "#facc15" : "#fff") + '"/>';
        });
      });
      return svg(
        '<rect x="10" y="28" width="82" height="60" rx="9" fill="' + INK + '"/>' +
        '<rect x="16" y="34" width="70" height="48" rx="4" fill="#3b82f6"/>' +
        apps +
        '<rect x="70" y="50" width="36" height="52" rx="7" fill="' + INK + '"/>' +
        '<rect x="75" y="56" width="26" height="40" rx="3" fill="#56bdb6"/>' +
        '<rect x="82" y="69" width="12" height="12" rx="3" fill="#facc15"/>' +
        '<path d="M95 40a10 10 0 0 1 8 8M95 30a20 20 0 0 1 17 17" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>'
      );
    },

    /* Blatt mit nummerierten Schritten – Anleitung */
    steps: function () {
      return svg(
        '<rect x="24" y="14" width="72" height="92" rx="10" fill="#fff" ' + S + "/>" +
        '<circle cx="42" cy="38" r="8" fill="#22c55e"/><circle cx="42" cy="60" r="8" fill="#3b82f6"/><circle cx="42" cy="82" r="8" fill="#f59e0b"/>' +
        '<path d="M56 38h26M56 60h26M56 82h18" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>'
      );
    },

    /* Klassenbuch mit Download-Pfeil – Fehlzeiten exportieren */
    export: function () {
      return svg(
        '<path d="M24 26a10 10 0 0 1 10-10h50a6 6 0 0 1 6 6v76a6 6 0 0 1-6 6H34a10 10 0 0 1-10-10z" fill="#15803d" ' + S + "/>" +
        '<path d="M38 16h46a6 6 0 0 1 6 6v62H38z" fill="#4ade80" ' + S + "/>" +
        '<path d="M36 84h54v11H36a5.5 5.5 0 0 1 0-11z" fill="#fff" ' + S + "/>" +
        '<circle cx="64" cy="41" r="8.5" fill="' + INK + '"/><path d="M48 68a16 14 0 0 1 32 0z" fill="' + INK + '"/>' +
        '<path d="M46 95v14l6-5 6 5V95z" fill="#8b5cf6" ' + S + "/>" +
        badge(90, 88, "#3b82f6", "M90 78v19M82 90l8 8 8-8")
      );
    },

    /* Gespräch am Tisch mit Uhr – LEG-Termine anbieten (Motiv der Elternsprechtage) */
    termine: function () {
      return svg(
        person(60, 26, "#facc15", 18, 10.5) + person(28, 46, "#3b82f6", 15, 9.5) + person(92, 46, "#3b82f6", 15, 9.5) +
        rod("M34 80l-5 22M60 80v22") +
        '<rect x="8" y="69" width="104" height="13" rx="6.5" fill="#fff" ' + S + "/>" +
        '<circle cx="92" cy="93" r="17" fill="#fff" ' + S + "/>" +
        '<path d="M92 84v9l6.5 4.5" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
      );
    },

    /* Akku mit Blitz – Richtig laden */
    charge: function () {
      return svg(
        '<rect x="16" y="38" width="76" height="46" rx="10" fill="#fff" ' + S + "/>" +
        '<rect x="92" y="51" width="9" height="20" rx="3" fill="' + INK + '"/>' +
        '<rect x="23" y="45" width="48" height="32" rx="5" fill="#22c55e"/>' +
        '<path d="M62 22L40 64h16l-6 34 28-44H62l8-32z" fill="#facc15" ' + S + "/>"
      );
    },

    /* ---------- Technische Probleme? ---------- */

    /* Schneeflocke auf dem iPad – eingefroren */
    frozen: function () {
      var arm = "";
      for (var w = 0; w < 360; w += 60) arm += '<path d="M60 60V36M53 41l7 6 7-6" transform="rotate(' + w + ' 60 60)"/>';
      return tablet("#bfe3ff", '<g fill="none" stroke="#2563eb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + arm + "</g>");
    },

    /* iPad mit Sprechblase – VoiceOver */
    voice: function () {
      return svg(
        '<rect x="14" y="20" width="60" height="84" rx="9" fill="' + INK + '"/><rect x="20" y="27" width="48" height="66" rx="3" fill="#a78bfa"/>' +
        '<circle cx="44" cy="98.5" r="2.5" fill="#94a3b8"/>' +
        '<path d="M56 26h42a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H70L56 82V70a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10z" fill="#fff" ' + S + "/>" +
        '<path d="M60 44v8M69 37v22M78 42v12M87 35v26M96 44v8" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/>'
      );
    },

    /* Ordner mit Pfeil nach oben – Ergebnisse sichern */
    save: function () {
      return svg(
        '<path d="M14 34a8 8 0 0 1 8-8h22l10 11h42a8 8 0 0 1 8 8v8H14z" fill="#f59e0b" ' + S + "/>" +
        '<rect x="28" y="33" width="58" height="40" rx="4" fill="#fff" ' + S + "/>" +
        '<path d="M14 50h90v42a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#facc15" ' + S + "/>" +
        badge(90, 88, "#22c55e", "M90 97V79M82 86l8-8 8 8")
      );
    },

    /* randvoller Speicher */
    full: function () {
      return svg(
        '<path d="M22 30v58c0 8 15 14 34 14s34-6 34-14V30z" fill="#f97316" ' + S + "/>" +
        '<path d="M22 50c0 8 15 14 34 14s34-6 34-14M22 69c0 8 15 14 34 14s34-6 34-14" fill="none" ' + S + "/>" +
        '<ellipse cx="56" cy="30" rx="34" ry="13" fill="#fdba74" ' + S + "/>" +
        badge(90, 86, "#ef4444", "M90 76v11") + '<circle cx="90" cy="95" r="2.9" fill="#fff"/>'
      );
    },

    /* Funkwellen mit Kreuz – kein Internet */
    wifi: function () {
      var w = "M16 50a62 62 0 0 1 88 0M31 66a41 41 0 0 1 58 0M46 81a20 20 0 0 1 28 0";
      return svg(
        '<path d="' + w + '" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="' + w + '" fill="none" stroke="#3b82f6" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="60" cy="96" r="7.5" fill="#3b82f6" ' + S + "/>" +
        badge(92, 88, "#ef4444", "M85 81l14 14M99 81L85 95")
      );
    },

    /* App-Symbole mit Lücke – App fehlt */
    app: function () {
      return svg(
        '<rect x="18" y="18" width="38" height="38" rx="10" fill="#3b82f6" ' + S + "/>" +
        '<rect x="64" y="18" width="38" height="38" rx="10" fill="#facc15" ' + S + "/>" +
        '<rect x="18" y="64" width="38" height="38" rx="10" fill="#22c55e" ' + S + "/>" +
        '<rect x="64" y="64" width="38" height="38" rx="10" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-dasharray="7 5.5"/>' +
        '<path d="M77.5 78a5.5 5.5 0 1 1 7.6 5.1c-1.400.6-2.1 1.6-2.1 3v1" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="83" cy="93.5" r="2.5" fill="#ef4444"/>'
      );
    },

    /* iPad mit Sprung im Glas */
    cracked: function () {
      return tablet("#e2e8f0", '<path d="M84 23L66 44l7 9-17 12 4 13-13 19M66 44L46 39 35 48M56 65l-20 4M73 53l12 7M60 78l16 8" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');
    },

    /* Drei Punkte auf dem iPad – anderes Problem */
    other: function () {
      return tablet("#fff", '<circle cx="42" cy="60" r="6" fill="#3b82f6"/><circle cx="60" cy="60" r="6" fill="#f59e0b"/><circle cx="78" cy="60" r="6" fill="#ef4444"/>');
    },

    /* Koffer mit Rollen und Farbmarkierung – iPad-Koffer */
    "case": function (o) {
      o = o || {};
      var color = o.color || "#3b82f6";
      var label = o.label || "";
      var wheel = function (x) {
        return '<circle cx="' + x + '" cy="97" r="9" fill="#94a3b8" ' + S + '/><circle cx="' + x + '" cy="97" r="2.4" fill="' + INK + '"/>';
      };
      var lock = function (x) {
        return '<rect x="' + x + '" y="41" width="11" height="15" rx="3" fill="#94a3b8" stroke="' + INK + '" stroke-width="2.5"/>';
      };
      return svg(
        rod("M44 29v-6a7 7 0 0 1 7-7h18a7 7 0 0 1 7 7v6") + wheel(30) + wheel(90) +
        '<rect x="12" y="30" width="96" height="62" rx="10" fill="#475569" ' + S + "/>" +
        '<path d="M12 48h96" stroke="' + INK + '" stroke-width="10"/><path d="M13.5 48h93" stroke="#dbe2ea" stroke-width="5"/>' +
        lock(26) + lock(83) +
        plakette(60, 71, color, label)
      );
    },

    /* Umhängetasche mit Farbmarkierung – iPad-Tasche */
    bag: function (o) {
      o = o || {};
      return svg(
        rod("M40 40V28a10 10 0 0 1 10-10h20a10 10 0 0 1 10 10v12") +
        '<rect x="14" y="36" width="92" height="66" rx="12" fill="#475569" ' + S + "/>" +
        '<path d="M14 48a12 12 0 0 1 12-12h68a12 12 0 0 1 12 12v8q-46 16-92 0z" fill="#64748b" ' + S + "/>" +
        plakette(60, 78, o.color || "#3b82f6", o.label || "")
      );
    }
  };

  /* kleine UI-Symbole */
  window.UI_ICONS = {
    external: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2h6v6M10 2L2 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.5l2.6 2.6L11 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
})();
