/*
 * IT-Buddy GOA – Darstellung hell, dunkel oder automatisch.
 *
 * Steht im <head> vor dem Stylesheet, damit die Seite gleich in der richtigen Farbe erscheint.
 * Setzt die Klasse "dunkel" am <html>; die Farben dazu stehen in assets/style.css.
 * Die Wahl liegt unter "goa-ansicht" im localStorage (ohne Eintrag: automatisch wie das Gerät).
 *
 * GOA_ANSICHT.wahl() liefert "auto" | "hell" | "dunkel", GOA_ANSICHT.setze(wahl) ändert sie.
 */
(function () {
  var geraet = matchMedia("(prefers-color-scheme: dark)");
  var aktuell = "auto";

  function lesen() {
    try { aktuell = localStorage.getItem("goa-ansicht") || "auto"; } catch (e) {}
    if (aktuell !== "hell" && aktuell !== "dunkel") aktuell = "auto";
  }

  function anwenden() {
    var dunkel = aktuell === "dunkel" || (aktuell === "auto" && geraet.matches);
    document.documentElement.classList.toggle("dunkel", dunkel);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dunkel ? "#000000" : "#f2f2f7";
  }

  function neu() { lesen(); anwenden(); }

  window.GOA_ANSICHT = {
    wahl: function () { return aktuell; },
    setze: function (wahl) {
      aktuell = wahl;
      try {
        if (wahl === "auto") localStorage.removeItem("goa-ansicht");
        else localStorage.setItem("goa-ansicht", wahl);
      } catch (e) {}
      anwenden();
    }
  };

  neu();
  if (geraet.addEventListener) geraet.addEventListener("change", anwenden);
  window.addEventListener("storage", neu);    // in einem anderen Tab geändert
  window.addEventListener("pageshow", function (e) { if (e.persisted) neu(); });   // „Zurück“ im Browser
})();
