/*
 * IT-Buddy GOA – das i und das t im Logo geben sich ein High-Five.
 *
 * Startseite: einmal je Besuch (sessionStorage) und beim Tippen auf das Logo.
 * Anfang und Ende sind genau das Logo aus assets/favicon.svg. Bei „Bewegung reduzieren“
 * bleibt das Logo still stehen.
 *
 * GOA_HIGHFIVE.bauen(element) setzt das Logo ein und liefert { zeige(ms), spiele(tempo) }.
 */
(function () {
  var DAUER = 1750;

  /* Stationen: ms, Neigung i, Neigung t (Grad), Hand i x/y, Hand t x/y, Armdicke t, Hüpfer.
     In Ruhe steckt die Hand des i unsichtbar im Stamm, die des t ist der Querbalken. */
  var RUHE = [0, 0, 31, 52, 48, 48, 14, 0];
  var STATIONEN = [
    [0].concat(RUHE),
    [250].concat(RUHE),
    [640, -12, 15, 35, 27, 57, 28, 8.5, 0],     // ausholen
    [760, -7, 10, 42, 21, 49.5, 21, 8.5, 3],   // abklatschen
    [960, -8, 11, 42, 21, 49.5, 21, 8.5, 0],   // kurz halten
    [1400, 2, -2, 31, 52, 47, 48, 14, 0],     // zurück, leicht darüber hinaus
    [1600].concat(RUHE)
  ];
  var KLATSCH = 750, FUNKEN = 420;

  function werte(ms) {
    var n = 1;
    while (n < STATIONEN.length - 1 && ms > STATIONEN[n][0]) n++;
    var a = STATIONEN[n - 1], b = STATIONEN[n];
    var p = Math.min(1, Math.max(0, (ms - a[0]) / (b[0] - a[0])));
    p = b[0] === 760 ? p * p : p * p * (3 - 2 * p);   // Abklatschen mit Schwung, sonst weich
    return a.slice(1).map(function (w, i) { return w + (b[i + 1] - w) * p; });
  }

  /* Punkt um den Fuß des Buchstabens drehen */
  function gedreht(x, y, fuss, grad) {
    var r = grad * Math.PI / 180, dx = x - fuss, dy = y - 82;
    return [fuss + dx * Math.cos(r) - dy * Math.sin(r), 82 + dx * Math.sin(r) + dy * Math.cos(r)];
  }

  function bauen(ziel) {
    var strahlen = [-62, -22, 22, 62];
    ziel.innerHTML =
      '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<rect width="100" height="100" rx="23" fill="#1d2433"/>' +
      '<g fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">' +
      '<path data-t="armI" stroke-width="8.5"/><path data-t="armT"/>' +
      '<path data-t="i" d="M31 48V75"/><path data-t="t" d="M60 26V64Q60 75 71 75M60 48H74"/></g>' +
      '<circle data-t="punkt" cx="31" cy="28" r="9.5" fill="#fbbf24"/>' +
      '<path data-t="funken" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/></svg>';
    var teil = {};
    ziel.querySelectorAll("[data-t]").forEach(function (e) { teil[e.getAttribute("data-t")] = e; });

    function arm(e, schulter, x, y) { e.setAttribute("d", "M" + schulter[0] + " " + schulter[1] + "L" + x + " " + y); }

    function zeige(ms) {
      var w = werte(ms), hoch = w[7];
      var dreh = function (grad, fuss) { return "translate(0 " + -hoch + ") rotate(" + grad + " " + fuss + " 82)"; };
      teil.i.setAttribute("transform", dreh(w[0], 31));
      teil.punkt.setAttribute("transform", dreh(w[0], 31));
      teil.t.setAttribute("transform", dreh(w[1], 60));
      var si = gedreht(31, 52, 31, w[0]), st = gedreht(60, 48, 60, w[1]);
      arm(teil.armI, [si[0], si[1] - hoch], w[2], w[3]);
      arm(teil.armT, [st[0], st[1] - hoch], w[4], w[5]);
      teil.armT.setAttribute("stroke-width", w[6]);

      var f = (ms - KLATSCH) / FUNKEN, d = "";
      if (f > 0 && f < 1) {
        var weit = 1 - (1 - f) * (1 - f);
        strahlen.forEach(function (grad) {
          var s = Math.sin(grad * Math.PI / 180), c = -Math.cos(grad * Math.PI / 180);
          var innen = 7 + 5 * weit, aussen = innen + 5 * (1 - f);
          d += "M" + (45.75 + s * innen) + " " + (18 + c * innen) + "L" + (45.75 + s * aussen) + " " + (18 + c * aussen);
        });
      }
      teil.funken.setAttribute("d", d);
      teil.funken.setAttribute("opacity", f > 0 && f < 1 ? Math.min(1, 2 * (1 - f)) : 0);
    }

    var lauf = 0;
    function spiele(tempo) {
      var nr = ++lauf, start = null;
      ziel.classList.add("spielt");
      requestAnimationFrame(function bild(jetzt) {
        if (nr !== lauf) return;
        if (start === null) start = jetzt;
        var ms = (jetzt - start) * (tempo || 1);
        zeige(Math.min(ms, DAUER));
        if (ms < DAUER) requestAnimationFrame(bild);
        else ziel.classList.remove("spielt");
      });
    }

    zeige(0);
    return { zeige: zeige, spiele: spiele };
  }

  window.GOA_HIGHFIVE = { bauen: bauen, dauer: DAUER };

  var logo = document.querySelector("[data-highfive]");
  if (!logo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var figur = bauen(logo);
  logo.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();   // man ist schon auf der Startseite
    figur.spiele();
  });
  var gesehen = null;
  try { gesehen = sessionStorage.getItem("goa-highfive"); } catch (e) {}
  if (gesehen) return;

  function los() {
    if (document.hidden) return;
    document.removeEventListener("visibilitychange", los);
    try { sessionStorage.setItem("goa-highfive", "1"); } catch (e) {}
    figur.spiele();
  }
  document.addEventListener("visibilitychange", los);
  los();
})();
