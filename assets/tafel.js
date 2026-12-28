/*
 * IT-Buddy GOA – Tafelansicht: alle Schritte einer Anleitung nebeneinander, für Beamer und Tafel.
 *
 * Nur für Anleitungen mit <div id="slides" data-tafel>. Die Schritte bleiben dieselben,
 * assets/tafel.css ordnet sie neu an: vier nebeneinander, im Hochformat zwei mal zwei. Beim
 * Drucken gilt tafel.css ohnehin, hier wird es für den Bildschirm dazugeschaltet. Ein- und ausschalten über die Seitenleiste (assets/menue.js).
 * Steht als ?tafel in der Adresse und lässt sich so verlinken. Auf Handys (unter 700 px)
 * bleibt es bei der normalen Ansicht.
 */
(function () {
  var box = document.getElementById("slides");
  if (!box || !box.hasAttribute("data-tafel")) return;
  var breit = matchMedia("(min-width: 700px)");
  var an = new URLSearchParams(location.search).has("tafel");

  var zurueck = document.createElement("button");
  zurueck.type = "button";
  zurueck.className = "tafel-zurueck";
  zurueck.textContent = "Schritt für Schritt";
  zurueck.addEventListener("click", function () { setze(false); });
  var kopf = document.querySelector(".pager-head");
  kopf.insertBefore(zurueck, kopf.querySelector(".logo"));

  function anwenden() {
    document.documentElement.classList.toggle("tafel", an && breit.matches);
    document.getElementById("tafel-css").media = an && breit.matches ? "all" : "print";
    window.dispatchEvent(new Event("resize"));   // pager.js springt auf den aktuellen Schritt
  }

  function setze(neu) {
    an = neu;
    var u = new URL(location.href);
    u.searchParams.delete("tafel");
    var suche = u.searchParams.toString();
    if (an) suche += (suche ? "&" : "") + "tafel";
    history.replaceState(null, "", u.pathname + (suche ? "?" + suche : "") + location.hash);
    anwenden();
  }

  window.GOA_TAFEL = {
    moeglich: function () { return breit.matches; },
    an: function () { return an && breit.matches; },
    setze: setze
  };
  breit.addEventListener("change", anwenden);
  if (an) anwenden();
})();
