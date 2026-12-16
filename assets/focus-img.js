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

  function lage(img, zustand) {
    var rahmen = img.parentElement;
    var W = rahmen.clientWidth, H = rahmen.clientHeight;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!W || !H || !iw || !ih) return null;
    // "bereich": frei gewählter Ausschnitt (data-bereich), sonst der Fokus des Bildes
    var quelle = zustand === "bereich" && img.getAttribute("data-bereich") ? "data-bereich" : "data-focus";
    var f = img.getAttribute(quelle).split(/\s+/).map(Number);
    var fx = f[0], fy = f[1], fw = f[2], fh = f[3];

    if (zustand === "uebersicht") {
      // ganzer Screenshot, mittig – bei jedem Schritt gleich, damit das Überblenden ruhig ist
      var u = Math.min(W / iw, H / ih);
      return { s: u, x: (W - iw * u) / 2, y: (H - ih * u) / 2 };
    }
    var fuellen = Math.max(W / iw, H / ih);            // kleinster Zoom ohne leere Ränder
    var s = Math.max(Math.min(W / fw, H / fh), fuellen);
    // Fokus mittig, ohne dass ein Bildrand ins Sichtfeld rutscht
    var x = Math.min(0, Math.max(W - iw * s, W / 2 - (fx + fw / 2) * s));
    var y = Math.min(0, Math.max(H - ih * s, H / 2 - (fy + fh / 2) * s));
    return { s: s, x: x, y: y };
  }

  function zeige(img, zustand, animiert) {
    var l = lage(img, zustand);
    if (!l) return;
    img.style.transition = animiert && !ruhig ? "transform 0.6s cubic-bezier(0.45, 0, 0.2, 1)" : "none";
    img.style.transform = "translate(" + l.x + "px, " + l.y + "px) scale(" + l.s + ")";
    img.setAttribute("data-zustand", zustand);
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

  var plan = 0;
  window.addEventListener("resize", function () {
    cancelAnimationFrame(plan);
    plan = requestAnimationFrame(function () {
      bilder.forEach(function (img) {
        if (img.naturalWidth) zeige(img, img.getAttribute("data-zustand") || "fokus", false);
      });
    });
  });

  // Schnittstelle für pager.js
  window.GOA_FOCUS = {
    // Fokus eines Schritts als [x, y, b, h] (oder null)
    fokusVon: function (bereich) {
      var img = bereich.querySelector("img[data-focus]");
      return img ? img.getAttribute("data-focus").split(/\s+/).map(Number) : null;
    },
    // Bilder eines Schritts auf einen Ausschnitt [x, y, b, h] zoomen
    bereich: function (bereich, box, animiert) {
      var imgs = bereich.querySelectorAll("img[data-focus]");
      for (var i = 0; i < imgs.length; i++) {
        imgs[i].setAttribute("data-bereich", box.map(Math.round).join(" "));
        if (imgs[i].naturalWidth) zeige(imgs[i], "bereich", animiert);
        else imgs[i].setAttribute("data-zustand", "bereich");
      }
    },
    // alle Fokus-Bilder eines Schritts umschalten
    setze: function (bereich, zustand, animiert) {
      var imgs = bereich.querySelectorAll("img[data-focus]");
      for (var i = 0; i < imgs.length; i++) {
        var img = imgs[i];
        if (img.getAttribute("data-zustand") === zustand && zustand !== "bereich") continue;
        if (img.naturalWidth) zeige(img, zustand, animiert);
        else img.setAttribute("data-zustand", zustand);
      }
    }
  };
})();
