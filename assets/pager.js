/*
 * IT-Portal GOA – Blättern durch Anleitungsschritte.
 * Erwartet: #slides mit .slide-Abschnitten (id="schritt-N"), #pager-prev, #pager-next, #pager-dots.
 * Die Adresse merkt sich den Schritt (#schritt-2), so lässt sich ein Schritt direkt verlinken.
 *
 * Zwei Arten des Wechsels:
 *   Blättern (Standard)  Die Schritte liegen nebeneinander; Wischen über Scroll-Snap.
 *   Zoom-Wechsel         <div id="slides" data-zoom-wechsel> – für Screenshot-Anleitungen
 *                        mit focus-img.js. Die Schritte liegen übereinander, das Bild bewegt
 *                        sich nicht seitlich: herauszoomen → in der Übersicht überblenden →
 *                        auf den neuen Fokus hineinzoomen. Wischen löst denselben Wechsel aus.
 *
 * Optional: data-done-href / data-done-label am #slides für Ziel und Text des letzten Knopfs,
 * data-next-label an einer .slide für einen eigenen Text des Weiter-Knopfs.
 */
(function () {
  var box = document.getElementById("slides");
  if (!box) return;
  var slides = Array.prototype.slice.call(box.querySelectorAll(".slide"));
  var prev = document.getElementById("pager-prev");
  var next = document.getElementById("pager-next");
  var nextLabel = next.querySelector("span");
  var dotsBox = document.getElementById("pager-dots");
  var root = document.body.getAttribute("data-root") || "";
  var koffer = window.GOA_KOFFER;
  var fertigHref = box.getAttribute("data-done-href") || root + (koffer && koffer.seite ? koffer.seite : "");
  var fertigLabel = box.getAttribute("data-done-label") || "Fertig";
  var zoomModus = box.hasAttribute("data-zoom-wechsel") && !!window.GOA_FOCUS;
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ZOOM_MS = ruhig ? 0 : 600;  // muss zur Übergangszeit in focus-img.js passen
  var BLENDE_MS = ruhig ? 0 : 280;
  var index = 0;

  if (zoomModus) {
    box.classList.add("zoom-modus");
    slides.forEach(function (s) { s.classList.add("text-aus"); });
    // alle Bilder sofort laden – sonst erscheint ein Bild erst mitten im Wechsel
    box.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
  }

  // <div id="slides" data-gleiche-hoehe>: alle Textfelder so hoch wie das höchste,
  // damit die Bildfläche bei jedem Schritt gleich groß ist (ruhiger Wechsel, wenn alle
  // Schritte denselben Screenshot zeigen)
  function hoehenAngleichen() {
    if (!box.hasAttribute("data-gleiche-hoehe")) return;
    var texte = Array.prototype.slice.call(box.querySelectorAll(".slide-text"));
    texte.forEach(function (t) { t.style.minHeight = ""; });
    var max = 0;
    texte.forEach(function (t) { max = Math.max(max, t.offsetHeight); });
    texte.forEach(function (t) { t.style.minHeight = max + "px"; });
    window.dispatchEvent(new Event("resize")); // focus-img.js rechnet die Bildlage neu
  }
  if (box.hasAttribute("data-gleiche-hoehe")) {
    hoehenAngleichen();
    var hoehePlan = 0;
    window.addEventListener("resize", function (e) {
      if (!e.isTrusted) return;
      clearTimeout(hoehePlan);
      hoehePlan = setTimeout(hoehenAngleichen, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(hoehenAngleichen);
  }

  // Punkte
  var dots = slides.map(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pager-dot";
    b.setAttribute("aria-label", "Schritt " + (i + 1));
    b.addEventListener("click", function () { gehe(i); });
    dotsBox.appendChild(b);
    return b;
  });

  // Knöpfe, Punkte, Adresse – sofort, damit die Bedienung ohne Verzögerung reagiert
  function setze(i) {
    index = i;
    var letzter = i === slides.length - 1;
    prev.disabled = i === 0;
    nextLabel.textContent = letzter ? fertigLabel : slides[i].getAttribute("data-next-label") || "Weiter";
    next.setAttribute("href", letzter ? fertigHref || root : "#" + slides[i + 1].id);
    next.classList.toggle("done", letzter);
    dots.forEach(function (d, k) {
      d.classList.toggle("active", k === i);
      if (k === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
    slides.forEach(function (s, k) { s.setAttribute("aria-hidden", k === i ? "false" : "true"); });
    if (location.hash !== "#" + slides[i].id) {
      try { history.replaceState(null, "", "#" + slides[i].id); } catch (e) {}
    }
  }

  // ---------- Zoom-Wechsel ----------
  var lauf = 0; // jeder neue Wechsel bricht die geplanten Schritte des vorigen ab

  // Das neue Bild blendet über dem alten ein; das alte bleibt so lange voll sichtbar
  // darunter liegen ("geht"), damit nichts durchscheint
  var gehtTimer = 0;
  function sichtbar(i) {
    clearTimeout(gehtTimer);
    slides.forEach(function (s, k) {
      if (k === i) { s.classList.remove("geht"); return; }
      if (s.classList.contains("active")) s.classList.add("geht");
      else s.classList.remove("geht");
      s.classList.remove("active");
    });
    slides[i].classList.add("active");
    gehtTimer = setTimeout(function () {
      slides.forEach(function (s) { s.classList.remove("geht"); });
    }, BLENDE_MS + 60);
  }

  // Bild vor dem Überblenden fertig dekodieren (höchstens 600 ms warten)
  function bildBereit(slide, weiter) {
    var img = slide.querySelector("img[data-focus]");
    if (!img || !img.decode) return weiter();
    var fertig = false;
    function los() { if (!fertig) { fertig = true; weiter(); } }
    setTimeout(los, 600);
    img.decode().then(los, los);
  }

  // Klassen am Schritt: "text-aus" blendet den Beschreibungstext aus,
  // "bereit" zeigt die Hinweisboxen (erst, wenn der Zoom angekommen ist)
  function hineinzoomen(i, t) {
    var F = window.GOA_FOCUS;
    slides[i].classList.remove("text-aus");          // Text blendet während des Zooms ein
    F.setze(slides[i], "fokus", true);
    setTimeout(function () { if (t === lauf) slides[i].classList.add("bereit"); }, ZOOM_MS * 0.7);
  }

  function zoomWechsel(i, sofort) {
    var alt = index, t = ++lauf;
    setze(i);
    var F = window.GOA_FOCUS;
    if (sofort || alt === i) {
      sichtbar(i);
      setTimeout(function () { if (t === lauf) hineinzoomen(i, t); }, sofort ? 350 : 0);
      return;
    }
    var altBild = slides[alt].querySelector("img[data-focus]");
    var neuBild = slides[i].querySelector("img[data-focus]");
    slides.forEach(function (s, k) { if (k !== i) s.classList.remove("bereit"); });
    slides[alt].classList.add("text-aus");          // 1. Text und Hinweise blenden aus,
    slides[i].classList.add("text-aus");            //    das Bild zoomt heraus …
    slides[i].classList.remove("bereit");
    var mussRaus;
    var basis = altBild && neuBild && altBild.getAttribute("data-basis");
    if (basis && basis === neuBild.getAttribute("data-basis")) {
      // … bei gleichem Screenshot nur so weit, dass alter und neuer Fokus zusammen passen
      var a = F.fokusVon(slides[alt]), b = F.fokusVon(slides[i]);
      var x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]);
      var x1 = Math.max(a[0] + a[2], b[0] + b[2]), y1 = Math.max(a[1] + a[3], b[1] + b[3]);
      var rand = 0.06 * Math.max(x1 - x0, y1 - y0);
      var box = [x0 - rand, y0 - rand, x1 - x0 + 2 * rand, y1 - y0 + 2 * rand];
      F.bereich(slides[alt], box, true);
      F.bereich(slides[i], box, false);
      mussRaus = true;
    } else {
      // … sonst auf den ganzen Screenshot
      mussRaus = altBild && altBild.getAttribute("data-zustand") !== "uebersicht";
      F.setze(slides[alt], "uebersicht", true);
      F.setze(slides[i], "uebersicht", false);      //    (neues Bild wartet in der Übersicht)
    }
    setTimeout(function () {
      bildBereit(slides[i], function () {
        if (t !== lauf) return;
        sichtbar(i);                                // 2. Bild überblenden
        setTimeout(function () {
          if (t === lauf) hineinzoomen(i, t);       // 3. hineinzoomen, Text blendet ein
        }, BLENDE_MS);
      });
    }, mussRaus ? ZOOM_MS : 0);
  }

  // Wischen ohne Scrollen: waagerechte Geste genügt
  if (zoomModus) {
    var x0 = null, y0 = null;
    box.addEventListener("touchstart", function (e) {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) gehe(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  // ---------- Blättern ----------
  // Während eines gezielten Sprungs (Knopf, Punkt, Taste) melden die Zwischenstände der
  // Scroll-Animation alte Schritte – die werden ignoriert, bis das Ziel erreicht ist.
  var ziel = null, zielTimer = 0;

  function blaettern(i, sofort) {
    ziel = i;
    clearTimeout(zielTimer);
    zielTimer = setTimeout(function () { ziel = null; }, 900);
    box.scrollTo({ left: i * box.clientWidth, behavior: sofort ? "auto" : "smooth" });
    setze(i);
  }

  if (!zoomModus) {
    var plan = 0;
    box.addEventListener("scroll", function () {
      cancelAnimationFrame(plan);
      plan = requestAnimationFrame(function () {
        var i = Math.round(box.scrollLeft / box.clientWidth);
        if (ziel !== null) {
          if (i === ziel) { ziel = null; clearTimeout(zielTimer); }
          return;
        }
        if (i !== index) setze(i);
      });
    }, { passive: true });
    // eigenes Wischen hat Vorrang vor einem laufenden Sprung
    box.addEventListener("touchstart", function () { ziel = null; }, { passive: true });
  }

  // ---------- gemeinsam ----------
  function gehe(i, sofort) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (zoomModus) zoomWechsel(i, sofort);
    else blaettern(i, sofort);
  }

  prev.addEventListener("click", function () { gehe(index - 1); });
  next.addEventListener("click", function (e) {
    if (index < slides.length - 1) { e.preventDefault(); gehe(index + 1); }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") gehe(index + 1);
    if (e.key === "ArrowLeft") gehe(index - 1);
  });

  // nach Drehen / Größenänderung auf dem aktuellen Schritt bleiben
  window.addEventListener("resize", function () { if (!zoomModus) gehe(index, true); });

  // Start: Schritt aus der Adresse
  var start = slides.findIndex(function (s) { return "#" + s.id === location.hash; });
  gehe(start < 0 ? 0 : start, true);
})();
