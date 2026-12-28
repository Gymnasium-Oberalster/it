/*
 * IT-Portal GOA – Blättern durch Anleitungsschritte.
 * Erwartet: #slides mit .slide-Abschnitten (id="schritt-N"), #pager-prev, #pager-next, #pager-dots.
 * Die Adresse merkt sich den Schritt (#schritt-2), bei Bildfolgen auch den Teilschritt
 * (#schritt-8b), so lässt sich beides direkt verlinken und übersteht ein Neuladen.
 *
 * Zwei Arten des Wechsels:
 *   Blättern (Standard)  Die Schritte liegen nebeneinander; Wischen über Scroll-Snap.
 *   Zoom-Wechsel         <div id="slides" data-zoom-wechsel> – für Screenshot-Anleitungen
 *                        mit focus-img.js. Die Schritte liegen übereinander, das Bild bewegt
 *                        sich nicht seitlich: herauszoomen → in der Übersicht überblenden →
 *                        auf den neuen Fokus hineinzoomen. Wischen löst denselben Wechsel aus.
 *
 * Bildfolge (nur Zoom-Wechsel): <div class="slide-media shot" data-folge> mit mehreren
 * <img data-focus data-teil="a|b|…">, dazu Teilschritte <li data-teil="a|b|…">. Weiter, Zurück,
 * Wischen und Pfeiltasten gehen Teilschritt für Teilschritt; rückwärts landet man im vorigen
 * Schritt beim letzten Teilschritt. Tippen auf einen Teilschritt springt direkt dorthin.
 * Gleiche Seite, anderer Fokus: es wird hingescrollt; data-neue-seite am Bild: herauszoomen,
 * überblenden, hineinzoomen. <div class="media-notes" data-teil="b"> erscheint nur bei Bild b.
 *
 * Textbereich (Zoom-Wechsel): so hoch wie der Text des Schritts, die Kante gleitet mit.
 * Punkte: Darüberfahren oder mit dem Daumen ziehen zeigt Nummer und Überschrift (.phase).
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
  var startAdresse = location.hash;   // vor dem Aufbau merken, der die Adresse schon setzt

  if (zoomModus) {
    box.classList.add("zoom-modus");
    slides.forEach(function (s) { s.classList.add("text-aus"); });
    // alle Bilder sofort laden – sonst erscheint ein Bild erst mitten im Wechsel
    box.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
  }

  // Speicher: Ein Screenshot belegt entpackt bis zu 33 MB, alle zusammen brachten Safari auf
  // dem iPhone zum Absturz. In der Darstellung bleiben deshalb nur das aktuelle Bild, seine
  // Nachbarn und was beim Wechsel noch zu sehen ist; der Rest ist "fern" (display: none).
  // Geladen (als kleine JPEG-Datei) sind trotzdem alle, damit kein Wechsel aufs Netz wartet.
  var alleBilder = zoomModus ? Array.prototype.slice.call(box.querySelectorAll("img[data-focus]")) : [];
  var naheTimer = 0;
  function naheBilder(aufraeumen) {
    if (!zoomModus) return;
    var slide = slides[index], f = folgeVon(slide);
    var pos = alleBilder.indexOf(f ? f.bilder[slide._teil || 0] : window.GOA_FOCUS.hauptbild(slide));
    alleBilder.forEach(function (img, k) {
      var s = img.closest(".slide");
      var zuSehen = (s.classList.contains("active") || s.classList.contains("geht")) &&
        (!img.hasAttribute("data-teil") || img.classList.contains("aktiv") || img.classList.contains("war"));
      img.classList.toggle("fern", Math.abs(k - pos) > 1 && !zuSehen);
    });
    clearTimeout(naheTimer);   // nach dem Wechsel auch das verlassene Bild freigeben
    if (!aufraeumen) naheTimer = setTimeout(function () { naheBilder(true); }, 2500);
  }

  // Zoom-Wechsel: Der Textbereich ist so hoch wie der Text des aktuellen Schritts; seine
  // Oberkante gleitet beim Hineinzoomen an die neue Stelle. Alle Schritte teilen dieselbe
  // Höhe (--text-h), damit beim Überblenden nichts springt. Bei Bildfolgen zählt der höchste
  // Teilschritt: Innerhalb eines Schritts bleibt die Kante ruhig.
  function textHoehe(slide) {
    // am Inhalt messen, nicht an .slide-text: dessen Höhe ist vielleicht gerade in Bewegung
    var inhalt = slide.querySelector(".step-text");
    var stil = getComputedStyle(inhalt.parentElement);
    var teile = Array.prototype.slice.call(slide.querySelectorAll("li[data-teil]"));
    var jetzt = teile.filter(function (li) { return li.classList.contains("jetzt"); })[0];
    function markiere(li) { teile.forEach(function (x) { x.classList.toggle("jetzt", x === li); }); }
    var h = 0;
    (teile.length ? teile : [null]).forEach(function (li) {
      if (li) markiere(li);
      h = Math.max(h, inhalt.offsetHeight);
    });
    if (teile.length) markiere(jetzt);
    return h + parseFloat(stil.paddingTop) + parseFloat(stil.paddingBottom);
  }
  function kante(i, animiert) {
    var h = textHoehe(slides[i]);
    if (!animiert) box.classList.add("kante-sofort");
    box.style.setProperty("--text-h", h + "px");
    slides.forEach(function (s) {
      var media = s.querySelector(".slide-media");
      // 170: Mindesthöhe der Bildfläche aus der CSS
      media._zielH = Math.max(170, s.querySelector(".slide-card").clientHeight - h);
    });
    if (!animiert) {
      window.GOA_FOCUS.neu();
      void box.offsetHeight;
      box.classList.remove("kante-sofort");
    }
  }
  if (zoomModus) {
    window.addEventListener("resize", function () { kante(index, false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { kante(index, false); });
  }

  // Punkte (bei vielen Schritten schmaler, damit die Leiste auf kleine iPhones passt)
  if (slides.length > 8) dotsBox.classList.add("viele");
  var titel = slides.map(function (s) {
    var p = s.querySelector(".phase");
    return p ? p.textContent.trim() : "";
  });
  var gewischt = 0;   // Zeitpunkt der letzten Fingerauswahl (der Klick danach zählt nicht doppelt)
  var dots = slides.map(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pager-dot";
    b.setAttribute("aria-label", "Schritt " + (i + 1) + (titel[i] ? ": " + titel[i] : ""));
    b.addEventListener("click", function () { if (Date.now() - gewischt > 500) gehe(i); });
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) vorschau(i); });
    b.addEventListener("blur", function () { vorschau(-1); });
    dotsBox.appendChild(b);
    return b;
  });

  // Vorschau über den Punkten: Mit der Maus darüberfahren oder den Daumen über die Leiste
  // ziehen zeigt Nummer und Überschrift; Loslassen öffnet den Schritt. Wer den Daumen weit
  // nach oben wegzieht, bricht ab.
  var blase = document.createElement("div");
  blase.className = "pager-blase";
  blase.setAttribute("aria-hidden", "true");
  blase.innerHTML = '<span class="nr"></span><span class="titel"></span>';
  dotsBox.appendChild(blase);
  var gezeigt = -1;
  function vorschau(i) {
    if (i === gezeigt) return;
    gezeigt = i;
    dots.forEach(function (d, k) { d.classList.toggle("nah", k === i); });
    blase.classList.toggle("sichtbar", i >= 0);
    if (i < 0) return;
    blase.firstChild.textContent = i + 1;
    blase.lastChild.textContent = titel[i];
    // mittig über dem Punkt, aber nie über den Bildschirmrand hinaus
    var leiste = dotsBox.getBoundingClientRect(), punkt = dots[i].getBoundingClientRect();
    var halb = blase.offsetWidth / 2, mitte = punkt.left + punkt.width / 2;
    mitte = Math.max(10 + halb, Math.min(document.documentElement.clientWidth - 10 - halb, mitte));
    blase.style.left = mitte - halb - leiste.left + "px";
  }
  function punktBei(x) {
    var best = 0, abstand = Infinity;
    dots.forEach(function (d, k) {
      var r = d.getBoundingClientRect(), a = Math.abs(x - (r.left + r.width / 2));
      if (a < abstand) { abstand = a; best = k; }
    });
    return best;
  }
  var finger = null;
  dotsBox.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    finger = e.pointerId;
    try { dotsBox.setPointerCapture(finger); } catch (err) {}
    vorschau(punktBei(e.clientX));
  });
  dotsBox.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" && e.pointerId !== finger) return;
    var weg = dotsBox.getBoundingClientRect().top - e.clientY > 90;
    var i = weg ? -1 : punktBei(e.clientX);
    // kurzes Ticken bei jedem neuen Punkt – Android; Safari auf iOS bietet das nicht an
    if (i !== gezeigt && i >= 0 && finger !== null && navigator.vibrate) navigator.vibrate(8);
    vorschau(i);
  });
  dotsBox.addEventListener("pointerup", function (e) {
    if (e.pointerId !== finger) return;
    var i = gezeigt;
    finger = null;
    gewischt = Date.now();
    if (i >= 0 && i !== index) gehe(i);
    setTimeout(function () { if (finger === null) vorschau(-1); }, 350);
  });
  dotsBox.addEventListener("pointercancel", function () { finger = null; vorschau(-1); });
  dotsBox.addEventListener("pointerleave", function () { if (finger === null) vorschau(-1); });

  // Knöpfe, Punkte, Adresse – sofort, damit die Bedienung ohne Verzögerung reagiert
  function setze(i) {
    index = i;
    knoepfe();
    naheBilder();
    dots.forEach(function (d, k) {
      d.classList.toggle("active", k === i);
      if (k === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
    slides.forEach(function (s, k) { s.setAttribute("aria-hidden", k === i ? "false" : "true"); });
  }

  // Adresse eines Schritts, bei Bildfolgen mit Buchstabe des Teilschritts (#schritt-8b)
  function adresse(slide, k) {
    var f = zoomModus && folgeVon(slide);
    return "#" + slide.id + (f ? f.bilder[k].getAttribute("data-teil") : "");
  }

  // Zurück/Weiter: Teilschritte einer Bildfolge zählen mit; „Fertig“ erst ganz am Ende
  function teilVon(slide) {
    var f = zoomModus && folgeVon(slide);
    return f ? { k: slide._teil || 0, n: f.bilder.length } : { k: 0, n: 1 };
  }
  function ganzAmEnde() {
    var t = teilVon(slides[index]);
    return index === slides.length - 1 && t.k === t.n - 1;
  }
  function knoepfe() {
    var i = index, t = teilVon(slides[i]);
    var ende = ganzAmEnde(), letzterTeil = t.k === t.n - 1;
    prev.disabled = i === 0 && t.k === 0;
    nextLabel.textContent = ende ? fertigLabel
      : (letzterTeil && slides[i].getAttribute("data-next-label")) || "Weiter";
    next.setAttribute("href", ende ? fertigHref || root
      : letzterTeil ? adresse(slides[i + 1], 0) : adresse(slides[i], t.k + 1));
    next.classList.toggle("done", ende);
    // Adresse ersetzen (kein neuer Verlaufseintrag)
    var hier = adresse(slides[i], t.k);
    if (location.hash !== hier) {
      try { history.replaceState(null, "", hier); } catch (e) {}
    }
  }

  // ---------- Bildfolge ----------
  var FOLGE_BLENDE_MS = 450; // Überblenden der Bilder (opacity in focus-img.js)

  function folgeVon(slide) {
    var media = slide.querySelector("[data-folge]");
    if (!media) return null;
    return {
      media: media,
      bilder: Array.prototype.slice.call(media.querySelectorAll("img[data-teil]")),
      teile: Array.prototype.slice.call(slide.querySelectorAll("li[data-teil]")),
    };
  }

  // Wechsel auf eine andere Seite (data-neue-seite an einem der beiden Bilder)
  function seitenwechsel(a, b) { return a.hasAttribute("data-neue-seite") || b.hasAttribute("data-neue-seite"); }

  // Der aktuelle Teilschritt steht größer da als die anderen. Buchstaben und Texte gleiten
  // von ihrer alten Lage und Größe in die neue, statt umzuspringen.
  function weich(teile, animiert, aendere) {
    var stuecke = [];
    if (animiert && !ruhig) teile.forEach(function (li) {
      Array.prototype.forEach.call(li.children, function (el) {
        stuecke.push({ el: el, r: el.getBoundingClientRect(), g: parseFloat(getComputedStyle(el).fontSize) });
      });
    });
    aendere();
    stuecke.forEach(function (st) {
      if (!st.el.animate) return;
      if (st.el._lauf) st.el._lauf.cancel();
      var r = st.el.getBoundingClientRect(), g = parseFloat(getComputedStyle(st.el).fontSize);
      var dx = st.r.left - r.left, dy = st.r.top - r.top;
      if (g === st.g && Math.abs(dy) < 0.5 && Math.abs(dx) < 0.5) return;
      st.el._lauf = st.el.animate([
        { transformOrigin: "0 0", transform: "translate(" + dx + "px, " + dy + "px) scale(" + st.g / g + ")" },
        { transformOrigin: "0 0", transform: "none" }
      ], { duration: 450, easing: "cubic-bezier(0.45, 0, 0.2, 1)" });
    });
  }

  // Zeigt Bild k der Folge (k < 0: letztes Bild)
  function folgeZeige(slide, k) {
    var f = folgeVon(slide);
    if (!f) return;
    if (k < 0) k = f.bilder.length - 1;
    slide._teil = k;
    var warFern = f.bilder[k].classList.contains("fern");
    if (slide === slides[index]) { knoepfe(); naheBilder(); }
    var neu = f.bilder[k], teil = neu.getAttribute("data-teil");
    var vorher = f.bilder.filter(function (b) { return b.classList.contains("aktiv"); })[0];
    var bereit = slide.classList.contains("bereit");
    var nr = slide._folgeNr = (slide._folgeNr || 0) + 1;   // neuer Wechsel bricht alten ab
    weich(f.teile, bereit && vorher !== neu, function () {
      f.teile.forEach(function (li) { li.classList.toggle("jetzt", li.getAttribute("data-teil") === teil); });
    });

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
      return;
    }

    // gleiche Seite, anderer Ausschnitt: hinscrollen statt nur überblenden
    function hin() {
      if (slide._folgeNr !== nr) return;
      if (vorher && bereit) window.GOA_FOCUS.gleite(vorher, neu);
      umschalten();
    }
    // Sprung über Teilschritte hinweg: das Bild erst entpacken, sonst blitzt es leer auf
    if (warFern && vorher && bereit && neu.decode) neu.decode().then(hin, hin);
    else hin();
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
          var k = f.bilder.findIndex(function (b) { return b.getAttribute("data-teil") === li.getAttribute("data-teil"); });
          if (k >= 0) folgeZeige(slide, k);
        }
        li.addEventListener("click", waehle);
        li.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); waehle(); }
        });
      });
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
    slides[i].classList.remove("text-aus");          // Text blendet während des Zooms ein,
    kante(i, true);                                  // seine Oberkante gleitet mit
    F.setze(slides[i], "fokus", true);
    setTimeout(function () { if (t === lauf) slides[i].classList.add("bereit"); }, ZOOM_MS * 0.7);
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

  function zoomWechsel(i, sofort, teil) {
    var alt = index, t = ++lauf;
    // Teilschritt vor dem Wechsel setzen: das Bild zoomt gleich richtig hinein
    if (alt !== i && folgeVon(slides[i])) { index = i; folgeZeige(slides[i], teil || 0); }
    setze(i);
    var F = window.GOA_FOCUS;
    if (sofort || alt === i) {
      if (sofort) kante(i, false);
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
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? vor : zurueck)();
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
  function gehe(i, sofort, teil) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (zoomModus) zoomWechsel(i, sofort, teil);
    else blaettern(i, sofort);
  }

  // ein Teilschritt bzw. Schritt weiter oder zurück
  function vor() {
    var t = teilVon(slides[index]);
    if (t.k < t.n - 1) folgeZeige(slides[index], t.k + 1);
    else if (index < slides.length - 1) gehe(index + 1);
  }
  function zurueck() {
    var t = teilVon(slides[index]);
    if (t.k > 0) folgeZeige(slides[index], t.k - 1);
    else if (index > 0) gehe(index - 1, false, -1);
  }

  prev.addEventListener("click", zurueck);
  next.addEventListener("click", function (e) {
    if (!ganzAmEnde()) { e.preventDefault(); vor(); }
  });

  document.addEventListener("keydown", function (e) {
    if (document.documentElement.classList.contains("tafel")) return;   // alle Schritte sichtbar
    if (e.key === "ArrowRight") vor();
    if (e.key === "ArrowLeft") zurueck();
  });

  // nach Drehen / Größenänderung auf dem aktuellen Schritt bleiben
  window.addEventListener("resize", function () { if (!zoomModus) gehe(index, true); });

  // Start: Schritt (und Teilschritt) aus der Adresse, z. B. #schritt-8b
  var m = /^#(.+?)([a-z])?$/.exec(startAdresse) || [];
  var start = slides.findIndex(function (s) { return s.id === m[1] + (m[2] || ""); });
  var teil = 0;
  if (start < 0) {
    start = slides.findIndex(function (s) { return s.id === m[1]; });
    var f = start >= 0 && zoomModus && folgeVon(slides[start]);
    teil = f ? Math.max(0, f.bilder.findIndex(function (b) { return b.getAttribute("data-teil") === m[2]; })) : 0;
  }
  if (start < 0) start = 0;
  if (teil) { index = start; folgeZeige(slides[start], teil); }
  gehe(start, true, teil);
})();
