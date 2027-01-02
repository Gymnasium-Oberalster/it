/*
 * IT-Buddy GOA – Tafelansicht: alle Schritte einer Anleitung auf einmal, für Beamer und Tafel.
 * Beim Drucken gilt dieselbe Anordnung (assets/tafel.css).
 *
 * Gezeichnete Anleitungen: <div id="slides" data-tafel>. Die Schritte bleiben dieselben,
 * tafel.css ordnet sie neu an: vier nebeneinander, im Hochformat zwei mal zwei.
 *
 * Screenshot-Anleitungen: <div id="slides" data-zoom-wechsel data-tafel="3:2">. Hier entsteht
 * ein eigener Bogen (.bogen) mit einer Karte je Bild, bei Bildfolgen also je Teilschritt:
 * Ausschnitt, Nummer, der zugehörige Text und die Hinweise. Die Ausschnitte erzeugt
 * werkzeuge/ausschnitte.py, das Verhältnis Breite:Höhe steht in data-tafel. Auf ein Blatt
 * kommen höchstens acht Karten; ein Schritt wird nicht auf zwei Blätter verteilt.
 *
 * Ein- und ausschalten über die Seitenleiste (assets/menue.js). Steht als ?tafel in der Adresse
 * und lässt sich so verlinken. Auf Handys (unter 700 px) bleibt es bei der normalen Ansicht.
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

  // ---------- Bogen für Screenshot-Anleitungen ----------
  function neu(tag, klasse, inhalt) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    (inhalt || []).forEach(function (k) { if (k) e.appendChild(k); });
    return e;
  }
  function kopie(el) { return el ? el.cloneNode(true) : null; }

  // Karten eines Schritts: eine je Bild
  function karten(slide) {
    var text = slide.querySelector(".step-text");
    return Array.prototype.map.call(slide.querySelectorAll("img[data-focus]"), function (img, k) {
      var teil = img.getAttribute("data-teil");
      var bild = neu("img");
      bild.src = img.getAttribute("src").replace(/([^/]+)$/, "tafel/$1");
      bild.alt = img.alt;
      var inhalt = kopie(text);
      Array.prototype.forEach.call(inhalt.querySelectorAll("li[data-teil]"), function (li) {
        if (li.getAttribute("data-teil") !== teil) li.remove();
        else ["class", "role", "tabindex", "data-teil"].forEach(function (a) { li.removeAttribute(a); });
      });
      // Hinweise ohne data-teil gelten für den ganzen Schritt: einmal, beim ersten Bild
      var hinweise = Array.prototype.filter.call(slide.querySelectorAll(".media-notes"), function (n) {
        return n.hasAttribute("data-teil") ? n.getAttribute("data-teil") === teil : k === 0;
      }).map(function (n) { var c = kopie(n); c.removeAttribute("data-teil"); return c; });
      return neu("li", "karte", [
        neu("div", "karte-bild", [bild].concat(hinweise)),
        neu("div", "karte-text", [kopie(slide.querySelector(".step-num")), inhalt])
      ]);
    });
  }

  function bogenBauen() {
    var schritte = Array.prototype.map.call(box.querySelectorAll(".slide"), karten);
    var anzahl = schritte.reduce(function (n, k) { return n + k.length; }, 0);
    var platz = anzahl > 6 ? 8 : 6;
    var blaetter = [[]];
    schritte.forEach(function (k) {
      var letztes = blaetter[blaetter.length - 1];
      if (letztes.length && letztes.length + k.length > platz) blaetter.push(letztes = []);
      letztes.push.apply(letztes, k);
    });
    var bogen = neu("div", "bogen" + (platz === 8 ? " acht" : ""));
    bogen.hidden = true;   // in der normalen Ansicht; tafel.css blendet ihn ein
    bogen.style.setProperty("--verh", box.getAttribute("data-tafel").replace(":", " / "));
    blaetter.forEach(function (k, i) {
      var oben = kopie(kopf);      // gedruckt trägt jedes Blatt die Überschrift
      Array.prototype.forEach.call(oben.querySelectorAll("[id]"), function (e) { e.removeAttribute("id"); });
      if (blaetter.length > 1) {
        var nr = neu("span", "blatt-nr");
        nr.textContent = "Blatt " + (i + 1) + " von " + blaetter.length;
        oben.insertBefore(nr, oben.querySelector(".logo"));
      }
      bogen.appendChild(neu("section", "blatt", [oben, neu("ol", "karten", k)]));
    });
    box.parentNode.insertBefore(bogen, box.nextSibling);
    document.documentElement.classList.add("mit-bogen");
    return { bogen: bogen, blaetter: blaetter.length };
  }

  var gebaut = box.getAttribute("data-tafel") ? bogenBauen() : null;

  // Drucken, sobald alle Ausschnitte geladen sind (meist sind sie es längst). Sind sie da,
  // direkt im Tippen aufrufen, sonst fragt Safari nach.
  function drucken() {
    var offen = gebaut ? Array.prototype.filter.call(gebaut.bogen.querySelectorAll(".karte-bild img"),
      function (b) { return !b.complete; }) : [];
    if (!offen.length) return window.print();
    Promise.all(offen.map(function (b) {
      return new Promise(function (ok) { b.addEventListener("load", ok); b.addEventListener("error", ok); });
    })).then(function () { window.print(); });
  }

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
    setze: setze,
    drucken: drucken,
    blaetter: gebaut ? gebaut.blaetter : 1
  };
  breit.addEventListener("change", anwenden);
  if (an) anwenden();
})();
