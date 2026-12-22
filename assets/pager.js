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
 * Bildfolge (nur Zoom-Wechsel): <div class="slide-media shot" data-folge> mit mehreren
 * <img data-focus data-teil="a|b|…">, dazu Teilschritte <li data-teil="a|b|…">. Beim Ankommen
 * läuft die Folge einmal durch und bleibt beim letzten Bild stehen; der passende Teilschritt
 * ist hervorgehoben. Tippen auf einen Teilschritt zeigt dessen Bild, ↻ spielt erneut ab.
 * Gleiche Seite, anderer Fokus: es wird hingescrollt; data-neue-seite am Bild: nur überblenden.
 * <div class="media-notes" data-teil="b"> erscheint nur bei Bild b. Ein Balken am unteren
 * Bildrand zeigt, wie lange das aktuelle Bild noch stehen bleibt. Bei reduzierter Bewegung
 * kein Abspielen.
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

  // Punkte (bei vielen Schritten schmaler, damit die Leiste auf kleine iPhones passt)
  if (slides.length > 8) dotsBox.classList.add("viele");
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

  // ---------- Bildfolge ----------
  var FOLGE_MS = 2200;   // Standzeit je Bild
  var FOLGE_BLENDE_MS = 450; // Überblenden der Bilder (opacity in focus-img.js)
  var folgeTimer = 0;

  function folgeVon(slide) {
    var media = slide.querySelector("[data-folge]");
    if (!media) return null;
    return {
      media: media,
      bilder: Array.prototype.slice.call(media.querySelectorAll("img[data-teil]")),
      teile: Array.prototype.slice.call(slide.querySelectorAll("li[data-teil]")),
      knopf: media.querySelector(".folge-nochmal"),
      balken: media.querySelector(".folge-zeit")
    };
  }

  // Wechsel auf eine andere Seite (data-neue-seite an einem der beiden Bilder)
  function seitenwechsel(a, b) { return a.hasAttribute("data-neue-seite") || b.hasAttribute("data-neue-seite"); }

  // Zeigt Bild k der Folge. Gibt zurück, wie lange der Übergang dauert (ms).
  function folgeZeige(slide, k) {
    var f = folgeVon(slide);
    if (!f) return 0;
    var neu = f.bilder[k], teil = neu.getAttribute("data-teil");
    var vorher = f.bilder.filter(function (b) { return b.classList.contains("aktiv"); })[0];
    var bereit = slide.classList.contains("bereit");
    var nr = slide._folgeNr = (slide._folgeNr || 0) + 1;   // neuer Wechsel bricht alten ab
    f.teile.forEach(function (li) { li.classList.toggle("jetzt", li.getAttribute("data-teil") === teil); });
    f.media.classList.toggle("am-ende", k === f.bilder.length - 1);

    function umschalten() {
      // das neue Bild blendet über dem bisherigen ein; das bleibt so lange darunter stehen
      f.bilder.forEach(function (b, j) {
        if (j === k) { b.classList.remove("war"); b.classList.add("aktiv"); return; }
        if (b.classList.contains("aktiv")) {
          b.classList.add("war");
          setTimeout(function () { b.classList.remove("war"); }, 500);
        }
        b.classList.remove("aktiv");
      });
      // Hinweise mit data-teil nur beim passenden Bild zeigen
      Array.prototype.forEach.call(f.media.querySelectorAll(".media-notes[data-teil]"), function (n) {
        n.classList.toggle("sichtbar", n.getAttribute("data-teil") === teil);
      });
    }

    // andere Seite: wie beim Blättern herauszoomen, überblenden, hineinzoomen
    if (vorher && vorher !== neu && bereit && !ruhig && seitenwechsel(vorher, neu)) {
      var F = window.GOA_FOCUS;
      var a = gemeinsamBilder(vorher, neu);
      if (a) F.bereich(f.media, a.box, a.klammer, true);
      else F.setze(f.media, "uebersicht", true);
      setTimeout(function () {
        if (slide._folgeNr !== nr) return;
        umschalten();
        setTimeout(function () {
          if (slide._folgeNr === nr) F.zeigeBild(neu, "fokus", true);
        }, FOLGE_BLENDE_MS);
      }, ZOOM_MS);
      return ZOOM_MS + FOLGE_BLENDE_MS + ZOOM_MS;
    }

    // gleiche Seite, anderer Ausschnitt: hinscrollen statt nur überblenden
    if (vorher && bereit) window.GOA_FOCUS.gleite(vorher, neu);
    umschalten();
    return 0;
  }

  // Zeitbalken am unteren Bildrand: läuft in ms voll, solange das Bild stehen bleibt
  function balkenStart(f, ms) {
    if (!f.balken) return;
    var b = f.balken.firstChild;
    b.style.transition = "none";
    b.style.transform = "scaleX(0)";
    void b.offsetWidth;
    b.style.transition = "transform " + ms + "ms linear";
    b.style.transform = "scaleX(1)";
    f.balken.classList.add("laeuft");
  }
  function balkenAus() {
    Array.prototype.forEach.call(document.querySelectorAll(".folge-zeit.laeuft"), function (z) {
      z.classList.remove("laeuft");
    });
  }

  function folgeStopp() { clearTimeout(folgeTimer); balkenAus(); }

  // von vorn: erstes Bild sofort, dann die übrigen nacheinander
  function folgeAbspielen(slide, t) {
    var f = folgeVon(slide);
    if (!f) return;
    folgeStopp();
    folgeZeige(slide, 0);
    if (ruhig) return;
    var k = 0;
    (function weiter(dauer) {
      if (k >= f.bilder.length - 1) { balkenAus(); return; }
      // nach einem Zoom-Übergang etwas länger stehen lassen
      var ms = FOLGE_MS + Math.max(0, dauer - ZOOM_MS);
      balkenStart(f, ms);
      folgeTimer = setTimeout(function () {
        if (t !== lauf) return;
        weiter(folgeZeige(slide, ++k));
      }, ms);
    })(0);
  }

  if (zoomModus) {
    slides.forEach(function (slide, i) {
      var f = folgeVon(slide);
      if (!f) return;
      slide.classList.add("mit-folge");
      folgeZeige(slide, 0);
      f.teile.forEach(function (li) {
        li.setAttribute("role", "button");
        li.setAttribute("tabindex", "0");
        function waehle() {
          folgeStopp();
          var k = f.bilder.findIndex(function (b) { return b.getAttribute("data-teil") === li.getAttribute("data-teil"); });
          if (k >= 0) folgeZeige(slide, k);
        }
        li.addEventListener("click", waehle);
        li.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); waehle(); }
        });
      });
      if (!f.knopf) {
        f.knopf = document.createElement("button");
        f.knopf.type = "button";
        f.knopf.className = "folge-nochmal";
        f.knopf.setAttribute("aria-label", "Ablauf noch einmal zeigen");
        f.knopf.textContent = "↻";
        f.media.appendChild(f.knopf);
      }
      if (!f.balken && !ruhig) {
        f.balken = document.createElement("div");
        f.balken.className = "folge-zeit";
        f.balken.setAttribute("aria-hidden", "true");
        f.balken.appendChild(document.createElement("i"));
        f.media.appendChild(f.balken);
      }
      f.knopf.addEventListener("click", function () { if (index === i) folgeAbspielen(slide, lauf); });
    });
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
    var img = window.GOA_FOCUS.hauptbild(slide);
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
    setTimeout(function () { if (t === lauf) folgeAbspielen(slides[i], t); }, ZOOM_MS);
  }

  // Gleicher Screenshot oder gleiche Oberfläche (data-basis): nur so weit herauszoomen,
  // dass alter und neuer Fokus zusammen passen – innerhalb der Fläche, die beide Bilder
  // abdecken. Überlappen die Bilder kaum, gibt es keinen gemeinsamen Ausschnitt (null).
  function gemeinsam(alt, neu) {
    var F = window.GOA_FOCUS;
    return gemeinsamBilder(F.hauptbild(slides[alt]), F.hauptbild(slides[neu]));
  }
  function gemeinsamBilder(bildA, bildB) {
    if (!bildA || !bildB) return null;
    function zahlen(img, attr) { var v = img.getAttribute(attr); return v ? v.split(/\s+/).map(Number) : null; }
    function versatz(img) { return zahlen(img, "data-offset") || [0, 0]; }
    function fokus(img) {
      var f = zahlen(img, "data-focus"), o = versatz(img);
      return f && [f[0] + o[0], f[1] + o[1], f[2], f[3]];
    }
    function flaeche(img) {
      var o = versatz(img);
      return [o[0], o[1], img.naturalWidth || +img.getAttribute("width"),
        img.naturalHeight || +img.getAttribute("height")];
    }
    var a = fokus(bildA), b = fokus(bildB), fa = flaeche(bildA), fb = flaeche(bildB);
    if (!a || !b || !fa[2] || !fb[2]) return null;
    var kx = Math.max(fa[0], fb[0]), ky = Math.max(fa[1], fb[1]);
    var kw = Math.min(fa[0] + fa[2], fb[0] + fb[2]) - kx;
    var kh = Math.min(fa[1] + fa[3], fb[1] + fb[3]) - ky;
    if (kw < 0.5 * Math.min(fa[2], fb[2]) || kh < 0.5 * Math.min(fa[3], fb[3])) return null;
    var x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]);
    var x1 = Math.max(a[0] + a[2], b[0] + b[2]), y1 = Math.max(a[1] + a[3], b[1] + b[3]);
    var rand = 0.06 * Math.max(x1 - x0, y1 - y0);
    x0 = Math.max(kx, x0 - rand); y0 = Math.max(ky, y0 - rand);
    x1 = Math.min(kx + kw, x1 + rand); y1 = Math.min(ky + kh, y1 + rand);
    return { box: [x0, y0, x1 - x0, y1 - y0], klammer: [kx, ky, kw, kh] };
  }

  function zoomWechsel(i, sofort) {
    var alt = index, t = ++lauf;
    setze(i);
    var F = window.GOA_FOCUS;
    folgeStopp();
    if (alt !== i && folgeVon(slides[i])) folgeZeige(slides[i], 0);
    if (sofort || alt === i) {
      sichtbar(i);
      setTimeout(function () { if (t === lauf) hineinzoomen(i, t); }, sofort ? 350 : 0);
      return;
    }
    var altBild = F.hauptbild(slides[alt]);
    var neuBild = F.hauptbild(slides[i]);
    slides.forEach(function (s, k) { if (k !== i) s.classList.remove("bereit"); });
    slides[alt].classList.add("text-aus");          // 1. Text und Hinweise blenden aus,
    slides[i].classList.add("text-aus");            //    das Bild zoomt heraus …
    slides[i].classList.remove("bereit");
    var mussRaus, ausschnitt = null;
    var basis = altBild && neuBild && altBild.getAttribute("data-basis");
    if (basis && basis === neuBild.getAttribute("data-basis")) ausschnitt = gemeinsam(alt, i);
    if (ausschnitt) {
      F.bereich(slides[alt], ausschnitt.box, ausschnitt.klammer, true);
      F.bereich(slides[i], ausschnitt.box, ausschnitt.klammer, false);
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
