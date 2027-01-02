/*
 * IT-Buddy GOA – Tafelansicht: mehrere Schritte einer Anleitung auf einmal, für Beamer und Tafel.
 * Beim Drucken gilt dieselbe Anordnung (assets/tafel.css).
 *
 * Gezeichnete Anleitungen: <div id="slides" data-tafel>. Die Schritte bleiben dieselben,
 * nur neu angeordnet.
 * Screenshot-Anleitungen: <div id="slides" data-zoom-wechsel data-tafel="3:2">. Hier entsteht
 * ein eigener Bogen (.bogen) mit einer Karte je Bild: Ausschnitt, Nummer, Text und Hinweise.
 * Teilschritte einer Bildfolge stehen zusammen, wenn ein gemeinsames Bild sie zeigen kann
 * (data-tafel-teile). Ausschnitte und ihre Lage kommen aus werkzeuge/ausschnitte.py
 * (assets/tafel-bilder.js). Auf ein Blatt kommen höchstens acht Karten; ein Schritt wird nicht
 * auf zwei Blätter verteilt.
 *
 * Tafelansicht: so viele Karten, wie gewählt (+ und −), füllen den Bildschirm; der Rest folgt
 * beim Blättern (Knöpfe, Pfeiltasten, Presenter, Wischen). Spalten und Schriftgröße richten
 * sich nach dem Platz. Die Adresse merkt sich das (?tafel bzw. ?tafel=4) und lässt sich so
 * verlinken. Ein- und ausschalten über die Seitenleiste (assets/menue.js). Auf Handys (unter
 * 700 px) bleibt es bei der normalen Ansicht.
 */
(function () {
  var box = document.getElementById("slides");
  if (!box || !box.hasAttribute("data-tafel")) return;
  var wurzel = document.documentElement;
  var breit = matchMedia("(min-width: 700px)");
  var parameter = new URLSearchParams(location.search);
  var an = parameter.has("tafel");
  var kopf = document.querySelector(".pager-head");
  var seite = location.pathname.split("/").pop().replace(/\.html$/, "");
  var kofferTeil = document.getElementById("koffer-chip") && window.PORTAL.pdfKoffer.indexOf(window.GOA_KOFFER_ID) >= 0 ? "-koffer-" + window.GOA_KOFFER_ID : "";
  var root = document.body.getAttribute("data-root") || "";

  var gezeichnet = !box.getAttribute("data-tafel");

  function neu(tag, klasse, inhalt) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    (inhalt || []).forEach(function (k) { if (k) e.appendChild(k); });
    return e;
  }
  function kopie(el) { return el ? el.cloneNode(true) : null; }
  function zeichen(name, werte, inhalt) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(werte).forEach(function (k) { e.setAttribute(k, werte[k]); });
    (inhalt || []).forEach(function (k) { e.appendChild(k); });
    return e;
  }

  // QR-Code zur digitalen Anleitung, nur auf Papier und im PDF (erzeugt von werkzeuge/pdfs.py)
  var qr = neu("img", "druck-qr");
  qr.alt = "QR-Code zur digitalen Anleitung";
  qr.src = root + "pdf/qr/" + seite + kofferTeil + ".svg";
  kopf.insertBefore(qr, kopf.querySelector(".logo"));

  // ---------- Anordnung ----------
  // n Karten in höchstens c Spalten: Zeilen füllen die Breite immer ganz (5 = 3 + 2).
  // 48 gemeinsame Spalten, aufgeteilt auf die Karten einer Zeile. Eine Karte mit viel mehr Text
  // als ihre Nachbarn wird etwa ein Drittel breiter, sonst bliebe unter deren Text viel Platz leer.
  function anteile(liste, c) {
    var zeilen = Math.ceil(liste.length / c), a = [];
    for (var z = 0; z < zeilen; z++) {
      var k = Math.ceil((liste.length - a.length) / (zeilen - z));
      var laengen = liste.slice(a.length, a.length + k).map(function (x) {
        return gezeichnet ? 1 : x.lastChild.textContent.replace(/\s+/g, " ").length;
      });
      var mitte = laengen.slice().sort(function (x, y) { return x - y; })[Math.floor((k - 1) / 2)];
      var viel = laengen.map(function (l) { return k > 2 && l > 1.7 * mitte && l > 90; });
      var j = viel.filter(Boolean).length, u = Math.round(48 / (k + 0.35 * j));
      while (j && (48 - u * (k - j)) % j) u--;
      viel.forEach(function (v) { a.push(v ? (48 - u * (k - j)) / j : u); });
    }
    return { zeilen: zeilen, anteile: a };
  }

  // ---------- Bogen für Screenshot-Anleitungen ----------
  // Der Fokus (viewBox) ist immer ganz zu sehen, die Umgebung füllt den Rest der Fläche.
  function ausschnitt(name, alt) {
    var d = window.GOA_AUSSCHNITTE[name], f = d.fokus, r = Math.max(f[2], f[3] * 1.3) / 28;
    var url = root + "assets/img/anleitungen/tafel/" + name + ".jpg";
    var teile = [zeichen("image", { href: url, width: d.bild[0], height: d.bild[1] })];
    (d.buchstaben || []).forEach(function (b) {
      var x = b[1] - r * 0.55, y = b[2] - r * 0.55;   // auf die Ecke der Markierung, etwas nach außen
      var text = zeichen("text", { x: x, y: y, dy: "0.36em", "text-anchor": "middle", "font-size": r * 1.25 });
      text.textContent = b[0];
      teile.push(zeichen("g", { "class": "karte-buchstabe" }, [zeichen("circle", { cx: x, cy: y, r: r, "stroke-width": r / 6 }), text]));
    });
    var lader = new Image();   // meldet, wann das Bild da ist (siehe drucken)
    lader.src = url;
    laden.push(lader);
    return zeichen("svg", { viewBox: f.join(" "), preserveAspectRatio: d.lage + " meet", role: "img", "aria-label": alt }, teile);
  }

  function karten(slide) {
    var text = slide.querySelector(".step-text"), erledigt = [], erste = true;
    return Array.prototype.map.call(slide.querySelectorAll("img[data-focus]"), function (img) {
      var teil = img.getAttribute("data-teil");
      if (teil && erledigt.indexOf(teil) >= 0) return null;
      var teile = (img.getAttribute("data-tafel-teile") || teil || "").split(" ");
      erledigt = erledigt.concat(teile);
      var inhalt = kopie(text);
      Array.prototype.forEach.call(inhalt.querySelectorAll("li[data-teil]"), function (li) {
        if (teile.indexOf(li.getAttribute("data-teil")) < 0) li.remove();
        else ["class", "role", "tabindex", "data-teil"].forEach(function (a) { li.removeAttribute(a); });
      });
      // Hinweise ohne data-teil gelten für den ganzen Schritt: einmal, beim ersten Bild
      var hinweise = Array.prototype.filter.call(slide.querySelectorAll(".media-notes"), function (n) {
        return n.hasAttribute("data-teil") ? teile.indexOf(n.getAttribute("data-teil")) >= 0 : erste;
      }).map(function (n) {
        var c = kopie(n);
        c.removeAttribute("data-teil");
        if (img.getAttribute("data-tafel-hinweis") === "oben") c.classList.add("top");
        return c;
      });
      erste = false;
      var name = img.getAttribute("data-tafel-bild") || img.getAttribute("src").split("/").pop().replace(/\.\w+$/, "");
      return neu("li", "karte", [
        neu("div", "karte-bild", [ausschnitt(name, img.alt)].concat(hinweise)),
        neu("div", "karte-text", [kopie(slide.querySelector(".step-num")), inhalt])
      ]);
    }).filter(Boolean);
  }

  function bogenBauen() {
    var schritte = Array.prototype.map.call(box.querySelectorAll(".slide"), karten);
    var blaetter = [[]];
    schritte.forEach(function (k) {
      var letztes = blaetter[blaetter.length - 1];
      if (letztes.length && letztes.length + k.length > 8) blaetter.push(letztes = []);
      letztes.push.apply(letztes, k);
    });
    var bogen = neu("div", "bogen");
    bogen.hidden = true;   // in der normalen Ansicht; tafel.css blendet ihn ein
    blaetter.forEach(function (k, i) {
      var oben = kopie(kopf);      // gedruckt trägt jedes Blatt die Überschrift
      Array.prototype.forEach.call(oben.querySelectorAll("[id]"), function (e) { e.removeAttribute("id"); });
      if (blaetter.length > 1) {
        var nr = neu("span", "blatt-nr");
        nr.textContent = "Blatt " + (i + 1) + " von " + blaetter.length;
        oben.insertBefore(nr, oben.querySelector(".druck-qr"));
      }
      // Papier: quer höchstens vier Spalten, hoch zwei (ab sieben Karten drei)
      var quer = anteile(k, k.length > 6 ? 4 : 3), hoch = anteile(k, k.length > 6 ? 3 : 2);
      var liste = neu("ol", "karten" + (k.length > 6 ? " acht" : ""), k);
      liste.style.setProperty("--zeilen-quer", quer.zeilen);
      liste.style.setProperty("--zeilen-hoch", hoch.zeilen);
      k.forEach(function (karte, j) {
        karte.style.setProperty("--quer", quer.anteile[j]);
        karte.style.setProperty("--hoch", hoch.anteile[j]);
      });
      bogen.appendChild(neu("section", "blatt", [oben, liste]));
    });
    box.parentNode.insertBefore(bogen, box.nextSibling);
    wurzel.classList.add("mit-bogen");
    return { bogen: bogen, blaetter: blaetter.length };
  }

  var laden = [qr];
  var gebaut = gezeichnet ? null : bogenBauen();
  var raster = gebaut ? gebaut.bogen : box;
  var alle = Array.prototype.slice.call(raster.querySelectorAll(gebaut ? ".karte" : ".slide"));

  // Drucken, sobald alle Bilder geladen sind (meist sind sie es längst). Sind sie da,
  // direkt im Tippen aufrufen, sonst fragt Safari nach.
  function drucken() {
    var offen = laden.filter(function (b) { return !b.complete; });
    if (!offen.length) return window.print();
    Promise.all(offen.map(function (b) {
      return new Promise(function (ok) { b.addEventListener("load", ok); b.addEventListener("error", ok); });
    })).then(function () { window.print(); });
  }

  // ---------- Tafelansicht ----------
  var STUFEN = [1, 2, 3, 4, 6, 8, 12].filter(function (n) { return n < alle.length; }).concat(alle.length);
  if (alle.length > 12) STUFEN.pop();
  var gewaehlt = STUFEN.indexOf(+parameter.get("tafel")) >= 0 ? +parameter.get("tafel") : 0;   // 0: passend
  var erste = 0;      // erste sichtbare Karte

  function knopf(text, name, tun) {
    var b = neu("button");
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-label", name);
    b.addEventListener("click", tun);
    return b;
  }
  var weniger = knopf("−", "Weniger Karten gleichzeitig", function () { stufe(-1); });
  var mehr = knopf("+", "Mehr Karten gleichzeitig", function () { stufe(1); });
  var anzahl = neu("span"), stand = neu("span");
  var zurueck = knopf("‹", "Vorherige Karten", function () { blaettern(-1); });
  var vor = knopf("›", "Nächste Karten", function () { blaettern(1); });
  var blaetterer = neu("div", "tafel-gruppe", [zurueck, stand, vor]);
  var leiste = neu("div", "tafel-leiste", [
    blaetterer,
    alle.length > 1 ? neu("div", "tafel-gruppe", [weniger, anzahl, mehr]) : null
  ]);
  stand.setAttribute("aria-live", "polite");
  var schluss = knopf("Schritt für Schritt", "Schritt für Schritt", function () { setze(false); });
  schluss.className = "tafel-zurueck";
  kopf.insertBefore(leiste, kopf.querySelector(".logo"));
  kopf.insertBefore(schluss, kopf.querySelector(".logo"));

  // Beste Spaltenzahl für diese Karten auf der Fläche B × H: größtes Bild nach Abzug des Textes
  function plan(liste, B, H) {
    var bester = null, verh = gebaut ? 1.45 : 0.75, n = liste.length;
    for (var c = 1; c <= Math.min(4, n); c++) {
      var a = anteile(liste, c), b = B / c, h = H / a.zeilen;
      var t = Math.min(b / 17, h / 24, 40);
      var wert = Math.min(b, (h - 7 * t) * verh);
      if (!bester || wert > bester.wert * 1.02) bester = { wert: wert, t: t, a: a, h: h };
    }
    return bester;
  }
  function flaeche() {
    var s = getComputedStyle(raster);
    return [raster.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight),
      raster.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)];
  }
  // Voreinstellung: so viele Karten (höchstens acht), dass der Text noch gut lesbar ist
  function passend(f) {
    for (var i = STUFEN.length - 1; i > 0; i--) {
      if (STUFEN[i] <= 8 && plan(alle.slice(0, STUFEN[i]), f[0], f[1]).t >= 13) return STUFEN[i];
    }
    return STUFEN[0];
  }
  function wieViele() { return gewaehlt || passend(flaeche()); }

  function ordne() {
    if (!an || !breit.matches) return;
    var f = flaeche(), n = wieViele();
    erste = Math.floor(Math.min(erste, alle.length - 1) / n) * n;
    var da = alle.slice(erste, erste + n), p = plan(da, f[0], f[1]), t = p.t;
    alle.forEach(function (k) { k.classList.toggle("weg", da.indexOf(k) < 0); });
    da.forEach(function (k, i) { k.style.setProperty("--anteil", p.a.anteile[i]); });
    raster.style.setProperty("--zeilen", p.a.zeilen);
    raster.style.setProperty("--tafel-t", t + "px");
    // viel Text: Schrift verkleinern, bis den Bildern gut die Hälfte der Höhe bleibt
    var texte = da.map(function (k) { return gebaut ? k.lastChild : k.querySelector(".slide-text"); });
    while (t > 11 && Math.max.apply(null, texte.map(function (x) { return x.offsetHeight; })) > p.h * 0.45) {
      t *= 0.95;
      raster.style.setProperty("--tafel-t", t + "px");
    }
    var s = STUFEN.indexOf(n);
    weniger.disabled = s <= 0;
    mehr.disabled = s === STUFEN.length - 1;
    anzahl.textContent = n;
    anzahl.title = n + " Karten gleichzeitig";
    blaetterer.hidden = n >= alle.length;
    zurueck.disabled = erste === 0;
    vor.disabled = erste + n >= alle.length;
    stand.textContent = (da.length > 1 ? erste + 1 + "–" : "") + (erste + da.length) + " / " + alle.length;
  }

  function blaettern(r) {
    var n = wieViele(), ziel = erste + r * n;
    if (ziel < 0 || ziel >= alle.length) return;
    erste = ziel;
    ordne();
  }
  function stufe(r) {
    var n = STUFEN[STUFEN.indexOf(wieViele()) + r];
    if (!n) return;
    gewaehlt = n;
    adresse();
    ordne();
  }

  document.addEventListener("keydown", function (e) {
    if (!wurzel.classList.contains("tafel") || e.metaKey || e.ctrlKey || e.altKey) return;
    var r = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (r) { e.preventDefault(); blaettern(r); }
    else if (e.key === "+") stufe(1);
    else if (e.key === "-") stufe(-1);
  });
  var x0 = null, y0 = 0;
  raster.addEventListener("touchstart", function (e) {
    x0 = e.touches.length === 1 ? e.touches[0].clientX : null;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  raster.addEventListener("touchend", function (e) {
    if (x0 === null || !wurzel.classList.contains("tafel")) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) blaettern(dx < 0 ? 1 : -1);
  }, { passive: true });

  function anwenden() {
    var aktiv = an && breit.matches;
    wurzel.classList.toggle("tafel", aktiv);
    document.getElementById("tafel-css").media = aktiv ? "all" : "print";
    window.dispatchEvent(new Event("resize"));   // pager.js springt auf den aktuellen Schritt
  }
  window.addEventListener("resize", ordne);
  document.getElementById("tafel-css").addEventListener("load", ordne);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ordne);

  function adresse() {
    var u = new URL(location.href);
    u.searchParams.delete("tafel");
    var suche = u.searchParams.toString();
    if (an) suche += (suche ? "&" : "") + "tafel" + (gewaehlt ? "=" + gewaehlt : "");
    history.replaceState(null, "", u.pathname + (suche ? "?" + suche : "") + location.hash);
  }
  function setze(wert) {
    an = wert;
    adresse();
    anwenden();
  }

  window.GOA_TAFEL = {
    moeglich: function () { return breit.matches; },
    an: function () { return an && breit.matches; },
    setze: setze,
    drucken: drucken,
    blaetter: gebaut ? gebaut.blaetter : 1,
    pdf: root + "pdf/" + seite + kofferTeil + ".pdf"
  };
  breit.addEventListener("change", anwenden);

  // ?pdf: nur für werkzeuge/pdfs.py. Ränder und Maßstab sind dort bekannt, das Blatt wird ganz genutzt.
  if (parameter.has("pdf")) {
    wurzel.classList.add("pdf");
    document.head.appendChild(neu("style")).textContent = "@page { margin: 7mm; }";
  }
  if (an) anwenden();
})();
