/*
 * IT-Portal GOA – Screenshots randlos mit Fokus anzeigen, mit Zoom beim Blättern.
 *
 * <img data-focus="x y b h" …> innerhalb eines positionierten Rahmens. Zwei Zustände:
 *   "fokus"      Der Fokusbereich (Pixel im Bild) ist möglichst groß und ganz sichtbar,
 *                der Rahmen bleibt trotzdem gefüllt.
 *   "uebersicht" Der ganze Screenshot, mittig (Ränder in der Hintergrundfarbe) –
 *                zur Orientierung, wo auf der Seite man ist.
 *   "bereich"    Ein frei gewählter Ausschnitt (data-bereich), z. B. alter und neuer Fokus
 *                zusammen – so wird beim Wechsel nur so weit wie nötig herausgezoomt.
 * Bilder mit gleichem data-basis teilen ein Koordinatensystem (gleicher Maßstab, gleicher
 * Ursprung oben links; data-offset="dx dy" für weiter unten aufgenommene Bilder). Im Zustand
 * "bereich" liegen sie dann deckungsgleich übereinander: Seitenleiste und Kopfzeile springen
 * beim Überblenden nicht.
 * Das Blätter-Skript (pager.js) wechselt über window.GOA_FOCUS zwischen beiden: Das
 * verlassene Bild zoomt heraus, das neue zoomt hinein, sobald es angekommen ist.
 * Ohne Blätter-Seite steht jedes Bild gleich im Fokus. Ohne JavaScript greift
 * object-fit: cover aus der CSS. Wer reduzierte Bewegung eingestellt hat, sieht keinen Zoom.
 */
(function () {
  var bilder = Array.prototype.slice.call(document.querySelectorAll("img[data-focus]"));
  if (!bilder.length) return;
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mitBlaettern = !!document.getElementById("slides");
  // data-fokus-ganz (am Schritte-Container): Fokus nie abschneiden, notfalls mit Rand
  var ganz = !!document.querySelector("[data-fokus-ganz]");

  function zahlen(img, attr) {
    var v = img.getAttribute(attr);
    return v ? v.split(/\s+/).map(Number) : null;
  }
  function versatz(img) { return zahlen(img, "data-offset") || [0, 0]; }

  // Höhe der Bildfläche. pager.js verschiebt die Kante zum Text animiert und nennt vorab die
  // Zielhöhe (_zielH): Bild und Kante kommen dann mit derselben Kurve gleichzeitig an.
  function hoeheVon(rahmen) { return rahmen._zielH || rahmen.clientHeight; }

  function lage(img, zustand) {
    var rahmen = img.parentElement;
    var W = rahmen.clientWidth, H = hoeheVon(rahmen);
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!W || !H || !iw || !ih) return null;
    if (zustand === "bereich" && img.getAttribute("data-bereich")) {
      // gemeinsame Koordinaten: Ausschnitt b, Bildfläche k (beide Bilder gleich behandelt)
      var b = zahlen(img, "data-bereich"), k = zahlen(img, "data-klammer") || [0, 0, iw, ih];
      var o = versatz(img);
      var sb = Math.min(W / b[2], H / b[3]);
      if (!ganz) sb = Math.max(sb, Math.max(W / k[2], H / k[3]));
      function lageIn(R, k0, kl, b0, bl) {
        if (kl * sb <= R) return (R - kl * sb) / 2 - k0 * sb;
        return Math.min(-k0 * sb, Math.max(R - (k0 + kl) * sb, R / 2 - (b0 + bl / 2) * sb));
      }
      var xs = lageIn(W, k[0], k[2], b[0], b[2]), ys = lageIn(H, k[1], k[3], b[1], b[3]);
      return { s: sb, x: xs + o[0] * sb, y: ys + o[1] * sb };
    }
    if (zustand === "uebersicht") {
      // ganzer Screenshot, mittig – bei jedem Schritt gleich, damit das Überblenden ruhig ist
      var u = Math.min(W / iw, H / ih);
      return { s: u, x: (W - iw * u) / 2, y: (H - ih * u) / 2 };
    }
    return fokusLage(img, zahlen(img, "data-focus"));
  }

  // Lage für einen Fokus f = [x, y, b, h] (Pixel dieses Bildes)
  function fokusLage(img, f) {
    var rahmen = img.parentElement;
    var W = rahmen.clientWidth, H = hoeheVon(rahmen);
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!W || !H || !iw || !ih) return null;
    var fx = f[0], fy = f[1], fw = f[2], fh = f[3];
    var fuellen = Math.max(W / iw, H / ih);            // kleinster Zoom ohne leere Ränder
    var s = Math.min(W / fw, H / fh);                  // größter Zoom mit ganzem Fokus
    if (!ganz) s = Math.max(s, fuellen);               // randlos, Fokus notfalls beschnitten
    // Fokus mittig, ohne dass ein Bildrand ins Sichtfeld rutscht (kleineres Bild: mittig)
    function achse(R, n, f0, fl) {
      if (n * s <= R) return (R - n * s) / 2;
      return Math.min(0, Math.max(R - n * s, R / 2 - (f0 + fl / 2) * s));
    }
    return { s: s, x: achse(W, iw, fx, fw), y: achse(H, ih, fy, fh) };
  }

  function transform(l) { return "translate(" + l.x + "px, " + l.y + "px) scale(" + l.s + ")"; }

  function zeige(img, zustand, animiert) {
    var l = lage(img, zustand);
    if (!l) return;
    // opacity: Überblenden zwischen den Bildern einer Bildfolge (pager.js, data-folge)
    var blende = ruhig ? "" : ", opacity 0.45s ease";
    img.style.transition = animiert && !ruhig
      ? "transform 0.6s cubic-bezier(0.45, 0, 0.2, 1)" + blende
      : (ruhig ? "none" : "opacity 0.45s ease");
    img.style.transform = transform(l);
    img.setAttribute("data-zustand", zustand);
    img._fuerH = hoeheVon(img.parentElement);
  }

  function vorbereiten(img) {
    img.style.objectFit = "fill";
    img.style.width = img.naturalWidth + "px";
    img.style.height = img.naturalHeight + "px";
    img.style.transformOrigin = "0 0";
    img.style.willChange = "transform";
    zeige(img, img.getAttribute("data-zustand") || (mitBlaettern ? "uebersicht" : "fokus"), false);
  }

  bilder.forEach(function (img) {
    if (img.complete && img.naturalWidth) vorbereiten(img);
    img.addEventListener("load", function () { vorbereiten(img); });
  });

  // alle Bilder ohne Bewegung neu einpassen (Drehen, andere Fenstergröße)
  function neu() {
    bilder.forEach(function (img) {
      if (img.naturalWidth) zeige(img, img.getAttribute("data-zustand") || "fokus", false);
    });
  }
  var plan = 0;
  window.addEventListener("resize", function () {
    cancelAnimationFrame(plan);
    plan = requestAnimationFrame(neu);
  });

  // Bild, das ein Schritt gerade zeigt (bei einer Bildfolge das aktive)
  function hauptbild(bereich) {
    return bereich.querySelector("img[data-focus].aktiv") || bereich.querySelector("img[data-focus]");
  }

  // Schnittstelle für pager.js
  window.GOA_FOCUS = {
    hauptbild: hauptbild,
    neu: neu,
    // Fokus eines Schritts als [x, y, b, h] in gemeinsamen Koordinaten (oder null)
    fokusVon: function (bereich) {
      var img = hauptbild(bereich);
      if (!img) return null;
      var f = zahlen(img, "data-focus"), o = versatz(img);
      return [f[0] + o[0], f[1] + o[1], f[2], f[3]];
    },
    // Bildfläche eines Schritts als [x, y, b, h] in gemeinsamen Koordinaten
    flaecheVon: function (bereich) {
      var img = hauptbild(bereich);
      if (!img) return null;
      var o = versatz(img);
      return [o[0], o[1], img.naturalWidth || +img.getAttribute("width"),
        img.naturalHeight || +img.getAttribute("height")];
    },
    // Bilder eines Schritts auf einen Ausschnitt [x, y, b, h] zoomen; klammer: Fläche,
    // aus der der Ausschnitt nicht herausragen darf (gemeinsame Koordinaten)
    bereich: function (bereich, box, klammer, animiert) {
      var imgs = bereich.querySelectorAll("img[data-focus]");
      for (var i = 0; i < imgs.length; i++) {
        imgs[i].setAttribute("data-bereich", box.map(Math.round).join(" "));
        imgs[i].setAttribute("data-klammer", klammer.map(Math.round).join(" "));
        if (imgs[i].naturalWidth) zeige(imgs[i], "bereich", animiert);
        else imgs[i].setAttribute("data-zustand", "bereich");
      }
    },
    // Bildfolge: vom Fokus des alten zum Fokus des neuen Bildes „scrollen“, wenn beide
    // dieselbe Seite zeigen (gleiches data-basis, kein data-neue-seite). Das neue Bild startet deckungsgleich an
    // der alten Stelle, beide gleiten gemeinsam weiter. Vor dem Umschalten der Sichtbarkeit
    // aufrufen. Gibt false zurück, wenn nicht geglitten wird.
    gleite: function (alt, neu) {
      if (ruhig || !alt || !neu || alt === neu || !alt.naturalWidth || !neu.naturalWidth) return false;
      if (alt.getAttribute("data-basis") !== neu.getAttribute("data-basis")) return false;
      if (neu.hasAttribute("data-neue-seite") || alt.hasAttribute("data-neue-seite")) return false;
      var fa = zahlen(alt, "data-focus"), fn = zahlen(neu, "data-focus");
      if (fa.join() === fn.join() && versatz(alt).join() === versatz(neu).join()) return false;
      var oa = versatz(alt), on = versatz(neu);
      function umrechnen(f, von, nach) { return [f[0] + von[0] - nach[0], f[1] + von[1] - nach[1], f[2], f[3]]; }
      var start = fokusLage(neu, umrechnen(fa, oa, on));
      var zielNeu = fokusLage(neu, fn), zielAlt = fokusLage(alt, umrechnen(fn, on, oa));
      if (!start || !zielNeu || !zielAlt) return false;
      neu.style.transition = "none";
      neu.style.transform = transform(start);
      void neu.offsetWidth;
      var t = "transform 0.8s cubic-bezier(0.45, 0, 0.2, 1), opacity 0.45s ease";
      neu.style.transition = t;
      alt.style.transition = t;
      neu.style.transform = transform(zielNeu);
      alt.style.transform = transform(zielAlt);
      neu.setAttribute("data-zustand", "fokus");
      // das alte Bild danach unsichtbar wieder an seinen eigenen Fokus setzen
      setTimeout(function () { if (!alt.classList.contains("aktiv")) zeige(alt, "fokus", false); }, 900);
      return true;
    },
    // alle Fokus-Bilder eines Schritts umschalten
    // ein einzelnes Bild in einen Zustand bringen (Bildfolge mit Seitenwechsel)
    zeigeBild: function (img, zustand, animiert) {
      if (img.naturalWidth) zeige(img, zustand, animiert);
      else img.setAttribute("data-zustand", zustand);
    },
    setze: function (bereich, zustand, animiert) {
      var imgs = bereich.querySelectorAll("img[data-focus]");
      for (var i = 0; i < imgs.length; i++) {
        var img = imgs[i];
        if (img.getAttribute("data-zustand") === zustand && zustand !== "bereich" &&
            img._fuerH === hoeheVon(img.parentElement)) continue;
        if (img.naturalWidth) zeige(img, zustand, animiert);
        else img.setAttribute("data-zustand", zustand);
      }
    }
  };
})();
