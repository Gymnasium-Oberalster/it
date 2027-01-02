/*
 * IT-Buddy GOA – Seitenleiste, öffnet sich per Tippen auf das Logo rechts oben.
 *
 * Braucht assets/ansicht.js (im <head>) und assets/logo-highfive.js.
 * Ohne JavaScript bleibt das Logo ein Link zur Startseite.
 */
(function () {
  var logo = document.querySelector("a.logo");
  if (!logo || !window.HTMLDialogElement) return;
  var root = document.body.getAttribute("data-root") || "";
  var istStart = document.body.getAttribute("data-page") === "start";
  var ruhig = matchMedia("(prefers-reduced-motion: reduce)");

  function bild(inhalt) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + inhalt + "</svg>";
  }
  var HAUS = bild('<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5H15V15H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>');
  var TAFEL = bild('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 4v13M15 4v13M8 21l1.5-4M16 21l-1.5-4"/>');
  var DRUCKER = bild('<path d="M7 9V3.5h10V9"/><path d="M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17"/><path d="M7 14h10v6.5H7z"/>');
  var BLATT = bild('<path d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5z"/><path d="M14 3v4.5h4.5M12 11v6M9.5 14.7L12 17.2l2.5-2.5"/>');
  var KREUZ = bild('<path d="M6 6l12 12M18 6L6 18"/>');
  var ANSICHTEN = [
    ["auto", "Automatisch", bild('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>')],
    ["hell", "Hell", bild('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>')],
    ["dunkel", "Dunkel", bild('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>')]
  ];

  var menue = document.createElement("dialog");
  menue.className = "menue";
  menue.setAttribute("aria-labelledby", "menue-titel");
  menue.innerHTML =
    '<div class="menue-flaeche">' +
      '<div class="menue-kopf"><span class="menue-logo"></span>' +
        '<h2 id="menue-titel" tabindex="-1" autofocus>IT-Buddy</h2>' +
        '<button type="button" class="menue-zu" aria-label="Menü schließen">' + KREUZ + "</button></div>" +
      '<a class="menue-punkt" href="' + (root || "./") + '"' + (istStart ? ' aria-current="page"' : "") + ">" + HAUS + "Startseite</a>" +
      '<button type="button" class="menue-punkt" id="menue-tafel" hidden>' + TAFEL +
        "<span><b></b><small></small></span></button>" +
      '<button type="button" class="menue-punkt" id="menue-druck" hidden>' + DRUCKER +
        "<span><b>Drucken</b><small>Alle Schritte auf einem A4-Blatt</small></span></button>" +
      '<a class="menue-punkt" id="menue-pdf" target="_blank" rel="noopener" hidden>' + BLATT +
        "<span><b>PDF öffnen</b><small>Zum Sichern und Verschicken</small></span></a>" +
      '<fieldset class="menue-gruppe"><legend>Darstellung</legend><div class="menue-wahl">' +
        ANSICHTEN.map(function (a) {
          return '<label><input type="radio" name="ansicht" value="' + a[0] + '"><span>' + a[2] + a[1] + "</span></label>";
        }).join("") +
      "</div></fieldset>" +
    "</div>";
  document.body.appendChild(menue);
  var figur = window.GOA_HIGHFIVE.bauen(menue.querySelector(".menue-logo"));

  logo.setAttribute("role", "button");
  logo.setAttribute("aria-haspopup", "dialog");
  logo.setAttribute("aria-label", "Menü öffnen");

  var zuTimer = 0;
  function auf() {
    clearTimeout(zuTimer);
    menue.querySelector('input[value="' + window.GOA_ANSICHT.wahl() + '"]').checked = true;
    tafelPunkt();
    if (!menue.open) {
      // Beim Öffnen liegt die Leiste schon an ihrem Platz: Der Browser scrollt das fokussierte
      // Element ins Bild und würde sie sonst zusätzlich verschieben. Erst danach nach außen.
      menue.classList.add("bereit");
      menue.showModal();
      menue.scrollLeft = 0;
      menue.classList.replace("bereit", "draussen");
      menue.offsetWidth;   // Ausgangslage festhalten, damit die Leiste hereingleitet
      menue.classList.remove("draussen");
    }
    document.documentElement.classList.add("menue-offen");
    menue.classList.add("auf");
    if (!ruhig.matches) figur.spiele();
  }
  function zu() {
    menue.classList.remove("auf");
    clearTimeout(zuTimer);
    zuTimer = setTimeout(function () { menue.close(); }, ruhig.matches ? 0 : 260);
  }

  // Tafelansicht (assets/tafel.js), nur wo die Anleitung sie anbietet und der Bildschirm reicht
  var tafelKnopf = menue.querySelector("#menue-tafel");
  function tafelPunkt() {
    var t = window.GOA_TAFEL;
    tafelKnopf.hidden = !t || !t.moeglich();
    if (tafelKnopf.hidden) return;
    tafelKnopf.querySelector("b").textContent = t.an() ? "Schritt für Schritt" : "Tafelansicht";
    tafelKnopf.querySelector("small").textContent = t.an() ? "Einen Schritt nach dem anderen" : "Mehrere Schritte auf einmal";
  }
  tafelKnopf.addEventListener("click", function () { window.GOA_TAFEL.setze(!window.GOA_TAFEL.an()); zu(); });

  // Drucken geht auf jedem Gerät, auch am Handy (assets/tafel.css). Direkt im Tippen aufrufen,
  // sonst fragt Safari nach; die Leiste selbst wird nicht mitgedruckt.
  var druckKnopf = menue.querySelector("#menue-druck");
  druckKnopf.hidden = !window.GOA_TAFEL;
  if (window.GOA_TAFEL && window.GOA_TAFEL.blaetter > 1) {
    druckKnopf.querySelector("small").textContent = "Alle Schritte auf " + window.GOA_TAFEL.blaetter + " A4-Seiten";
  }
  druckKnopf.addEventListener("click", function () { zu(); window.GOA_TAFEL.drucken(); });

  // fertiges PDF aus dem Ordner pdf/ (werkzeuge/pdfs.py)
  var pdfKnopf = menue.querySelector("#menue-pdf");
  pdfKnopf.hidden = !window.GOA_TAFEL;
  if (window.GOA_TAFEL) pdfKnopf.href = window.GOA_TAFEL.pdf;
  pdfKnopf.addEventListener("click", zu);

  logo.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    auf();
  });
  logo.addEventListener("keydown", function (e) {
    if (e.key === " ") { e.preventDefault(); auf(); }
  });
  menue.querySelector(".menue-zu").addEventListener("click", zu);
  menue.addEventListener("click", function (e) { if (e.target === menue) zu(); });   // neben die Leiste getippt
  menue.addEventListener("cancel", function (e) { e.preventDefault(); zu(); });      // Escape
  menue.addEventListener("close", function () {
    menue.classList.remove("auf");
    document.documentElement.classList.remove("menue-offen");
  });
  menue.addEventListener("keydown", function (e) { e.stopPropagation(); });   // Pfeiltasten blättern sonst die Anleitung
  menue.addEventListener("change", function (e) { window.GOA_ANSICHT.setze(e.target.value); });
  menue.querySelector(".menue-punkt").addEventListener("click", function (e) {
    if (istStart && !e.metaKey && !e.ctrlKey) { e.preventDefault(); zu(); scrollTo(0, 0); }
  });
  // „Zurück“ im Browser soll keine offene Leiste zeigen
  window.addEventListener("pagehide", function () { if (menue.open) menue.close(); });
})();
