/*
 * IT-Buddy GOA – Ablauf der Hilfe „Technische Probleme?“.
 * Inhalte: assets/probleme-daten.js. Die Adresse merkt sich den Stand, damit „Zurück“ funktioniert:
 *   #wlan  #wlan/2  #wlan/meldung  #wlan/meldung:raum  #wlan/geschafft  #anmeldung/ende:konto
 *
 * IServ lässt sich nicht per Link vorausfüllen (getestet 02.01.2027). Deshalb entstehen hier
 * fertige Texte zum Kopieren.
 */
(function () {
  var D = window.PROBLEME;
  var buehne = document.getElementById("content");
  var kopf = { kicker: document.getElementById("kicker"), h1: document.querySelector("h1"), lead: document.getElementById("lead"), zurueck: document.getElementById("zurueck") };
  var start = { kicker: kopf.kicker.textContent, h1: kopf.h1.textContent, lead: kopf.lead.textContent, titel: document.title };
  var alleKoffer = window.PORTAL.koffer;
  var kofferIds = Object.keys(alleKoffer);
  var eingabe = { koffer: window.GOA_KOFFER_ID || (kofferIds.length === 1 ? kofferIds[0] : ""), ipad: "", raum: "", text: "" };
  var versucht = {};   // Problem → { Schrittnummer: Text }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  /* iPad mit Home-Button; die zu drückenden Tasten sind rot markiert */
  function tasten(art) {
    var oben = art === "neustart";
    var ring = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="17" fill="none" stroke="#ff3b30" stroke-width="5"/>'; };
    var text = oben ? "Home-Button unten und Taste oben rechts am iPad sind markiert" : "Der Home-Button unter dem Bildschirm ist markiert";
    return '<div class="hilfe-bild" role="img" aria-label="' + text + '"><svg viewBox="0 0 190 236" aria-hidden="true">' +
      '<rect x="121" y="21" width="26" height="8" rx="3" fill="' + (oben ? "#ff3b30" : "#94a3b8") + '"/>' +
      '<rect x="27" y="26" width="136" height="190" rx="14" fill="#1d2433" stroke="#94a3b8" stroke-width="2"/>' +
      '<rect x="37" y="46" width="116" height="146" rx="2" fill="#dbe7fb"/>' +
      '<circle cx="95" cy="204" r="8" fill="#1d2433" stroke="#cbd5e1" stroke-width="2"/>' +
      ring(95, 204) + (oben ? ring(134, 24) : "") +
      (oben ? '<path d="M95 84c6 0 7-4 13-4 6 0 11 4 13 8-10 6-8 20 3 24-4 11-10 19-16 19-5 0-7-3-13-3s-8 3-13 3c-9 0-19-18-19-31 0-13 9-20 18-20 6 0 10 4 14 4z" transform="translate(1 8)" fill="#1d2433"/><path d="M95 84c0-9 6-15 14-16 1 9-6 16-14 16z" fill="#1d2433"/>'
            : '<text x="95" y="134" text-anchor="middle" font-size="46" font-weight="800" fill="#1d2433" font-family="-apple-system, Helvetica, Arial, sans-serif">3×</text>') +
      "</svg></div>";
  }

  function karte(inhalt, klasse) { return '<section class="card hilfe-karte ' + (klasse || "") + '">' + inhalt + "</section>"; }
  function hinweis(html) { return html ? '<div class="callout warn"><p>' + html + "</p></div>" : ""; }
  function knopf(text, ziel, art) { return '<a class="hilfe-knopf ' + (art || "") + '" href="#' + ziel + '">' + text + "</a>"; }

  /* ---------- Ansichten ---------- */

  function uebersicht() {
    return D.gruppen.map(function (g) {
      return '<section class="section"><h2 class="section-title">' + g.titel + '</h2><ul class="tiles">' +
        g.liste.map(function (id) {
          var p = D.liste[id];
          return '<li><a class="tile tone-' + p.tone + '" href="#' + id + '"><span class="tile-art">' + window.ICONS[p.icon]() +
            '</span><span class="tile-label">' + p.titel + "</span></a></li>";
        }).join("") + "</ul></section>";
    }).join("");
  }

  /* Ziel aus den Daten → Adresse */
  function adresse(id, nr, ziel) {
    var p = D.liste[id];
    if (/^problem:/.test(ziel)) return ziel.slice(8);
    if (ziel === "weiter") {
      var s = p.schritte[nr];
      if (s && s.weiter) return adresse(id, nr, s.weiter);
      var folgt = p.schritte[nr + 1];
      if (!folgt) return id + "/meldung";
      return folgt.sprung ? id + "/" + folgt.sprung : id + "/" + (nr + 2);
    }
    for (var i = 0; i < p.schritte.length; i++) if (p.schritte[i].id === ziel) return id + "/" + (i + 1);
    return id + "/" + ziel;
  }

  function schritt(id, nr) {
    var s = D.liste[id].schritte[nr];
    var punkte = s.punkte ? '<ol class="hilfe-punkte">' + s.punkte.map(function (t) { return "<li><span>" + t + "</span></li>"; }).join("") + "</ol>" : "";
    var link = s.link ? '<p class="hilfe-link"><a href="' + (s.link[1][0] === "#" ? "" : document.body.getAttribute("data-root")) + s.link[1] + '">' + s.link[0] + "</a></p>" : "";
    var antworten = (s.antworten || [[s.ja || "Hat geholfen", "geschafft"], [s.nein || "Hilft nicht", "weiter"]]).map(function (a) {
      return knopf(a[0], adresse(id, nr, a[1]), a[1] === "geschafft" ? "gut" : "");
    }).join("");
    return karte("<h2>" + s.titel + "</h2>" + hinweis(s.achtung) +
      (s.bild ? '<div class="hilfe-mit-bild">' + tasten(s.bild) + punkte + "</div>" : punkte) +
      link + '<div class="hilfe-knoepfe">' + antworten + "</div>");
  }

  function geschafft(id) {
    var p = D.liste[id];
    return karte('<div class="hilfe-logo" aria-hidden="true"></div><h2>Super!</h2><p>' + (p.geschafft || "Weiter geht’s mit dem Unterricht.") + "</p>" +
      '<div class="hilfe-knoepfe">' + knopf("Alle Probleme", "") + "</div>", "mitte");
  }

  function ende(name) {
    var e = D.enden[name];
    return karte("<h2>" + e.titel + "</h2><p>" + e.text + '</p><div class="hilfe-knoepfe">' + knopf("Alle Probleme", "") + "</div>");
  }

  /* ---------- Störungsmeldung ---------- */

  function feld(name, label, extra) {
    return '<label class="hilfe-feld"><span>' + label + '</span><input name="' + name + '" value="' + esc(eingabe[name]) + '" autocomplete="off" ' + (extra || "") + "></label>";
  }

  function meldung(id, art) {
    var p = D.liste[id], m = D.meldungen[art];
    var felder = "";
    if (art === "raum") felder += feld("raum", "Raum", 'placeholder="z. B. 204"');
    else if (kofferIds.length > 1) {
      felder += '<label class="hilfe-feld"><span>Koffer</span><select name="koffer"><option value="">Bitte wählen</option>' + kofferIds.map(function (k) {
        return '<option value="' + k + '"' + (k === eingabe.koffer ? " selected" : "") + ">" + alleKoffer[k].name + "</option>";
      }).join("") + "</select></label>";
    }
    if (art === "ipad") felder += feld("ipad", "iPad-Nummer", 'inputmode="numeric" placeholder="z. B. 101"');
    felder += '<label class="hilfe-feld"><span>' + (p.ergaenzung || "Ergänzung (freiwillig)") + '</span><textarea name="text" rows="2">' + esc(eingabe.text) + "</textarea></label>";

    return hinweis(p.vorab) +
      karte("<h2>Störung melden</h2><p>Trage die Angaben ein. Daraus entsteht der fertige Text.</p>" + felder) +
      karte("<h2>In IServ übertragen</h2>" +
        '<ol class="hilfe-punkte"><li><span>Störungsmeldung öffnen und <strong>zuerst die Kategorie</strong> wählen: <strong>„' + m.kategorie + '“</strong>. Sonst löscht IServ den Titel wieder.</span></li>' +
        "<li><span>Titel und Beschreibung kopieren, einfügen und speichern.</span></li></ol>" +
        textfeld("titel", "Titel") + textfeld("text", "Beschreibung") +
        '<p class="hilfe-meldung" role="status"></p>' +
        '<div class="hilfe-knoepfe"><a class="hilfe-knopf haupt" href="' + D.formular + '" target="_blank" rel="noopener">Störungsmeldung öffnen</a></div>') +
      (m.seitenfach ? karte("<h2>iPad weglegen</h2><p>Lege das iPad in das <strong>Seitenfach des Koffers</strong>. So nimmt es niemand versehentlich wieder mit.</p>") : "");
  }

  function textfeld(name, label) {
    return '<div class="hilfe-text"><b>' + label + '</b>' +
      '<button type="button" data-kopieren="' + name + '">Kopieren<span class="visually-hidden"> ' + label + '</span></button>' +
      '<p data-text="' + name + '"></p></div>';
  }

  function texte(id, art) {
    var p = D.liste[id], k = alleKoffer[eingabe.koffer];
    var wert = function (n) { return eingabe[n].trim(); };
    var wo = art === "raum" ? "Raum " + (wert("raum") || "…")
      : (k ? k.name : "Koffer …") + (art === "ipad" ? ", iPad " + (wert("ipad") || "…") : ", alle iPads");
    var kurz = p.kurz || wert("text").split("\n")[0].slice(0, 60) || "…";
    var getan = Object.keys(versucht[id] || {}).map(function (n) { return versucht[id][n]; }).filter(function (t, i, l) { return l.indexOf(t) === i; });
    var zeilen = [wo];
    if (p.satz) zeilen.push("Problem: " + (art === "raum" ? "Kein iPad im Raum kommt ins Internet." : p.satz));
    if (wert("text")) zeilen.push((p.satz ? "Ergänzung: " : "Problem: ") + wert("text"));
    if (getan.length) zeilen.push("Bereits versucht: " + getan.join(", "));
    if (D.meldungen[art].seitenfach) zeilen.push("Das iPad liegt im Seitenfach des Koffers.");
    return { titel: wo + ": " + kurz, text: zeilen.join("\n") };
  }

  function fehlt(id, art) {
    if (art === "raum" && !eingabe.raum.trim()) return ["raum", "Bitte erst den Raum eintragen."];
    if (art !== "raum" && !eingabe.koffer) return ["koffer", "Bitte erst den Koffer wählen."];
    if (art === "ipad" && !eingabe.ipad.trim()) return ["ipad", "Bitte erst die iPad-Nummer eintragen."];
    if (D.liste[id].ergaenzungPflicht && !eingabe.text.trim()) return ["text", "Bitte erst das Problem beschreiben."];
    return null;
  }

  function kopiere(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return Promise.reject();
  }

  function meldungVerbinden(id, art) {
    var status = buehne.querySelector(".hilfe-meldung");
    function zeige() {
      var t = texte(id, art);
      buehne.querySelectorAll("[data-text]").forEach(function (e) { e.textContent = t[e.getAttribute("data-text")]; });
    }
    buehne.querySelectorAll("[name]").forEach(function (e) {
      e.addEventListener("input", function () {
        eingabe[e.name] = e.value;
        status.textContent = "";
        buehne.querySelectorAll("[data-kopieren]").forEach(function (b) { b.firstChild.data = "Kopieren"; b.classList.remove("fertig"); });
        zeige();
      });
    });
    buehne.querySelectorAll("[data-kopieren]").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = fehlt(id, art);
        if (f) {
          status.textContent = f[1];
          buehne.querySelector('[name="' + f[0] + '"]').focus();
          return;
        }
        var name = b.getAttribute("data-kopieren");
        kopiere(texte(id, art)[name]).then(function () {
          buehne.querySelectorAll("[data-kopieren]").forEach(function (x) { x.firstChild.data = "Kopieren"; x.classList.remove("fertig"); });
          b.firstChild.data = "Kopiert";
          b.classList.add("fertig");
          status.textContent = "";
        }, function () {
          getSelection().selectAllChildren(buehne.querySelector('[data-text="' + name + '"]'));
          status.textContent = "Der Text ist markiert. Bitte von Hand kopieren.";
        });
      });
    });
    zeige();
  }

  /* ---------- Steuerung ---------- */

  function zeige(erstes) {
    var teile = decodeURIComponent(location.hash.slice(1)).split("/");
    var id = teile[0], p = D.liste[id], wohin = teile[1] || "";
    if (!Object.prototype.hasOwnProperty.call(D.liste, id)) p = null;
    kopf.zurueck.hidden = !p;
    kopf.lead.hidden = !!p;
    document.body.classList.toggle("im-problem", !!p);
    kopf.kicker.textContent = p ? start.h1 : start.kicker;
    kopf.h1.textContent = p ? p.titel : start.h1;
    document.title = p ? p.titel + " · IT-Buddy GOA" : start.titel;

    if (!p) {
      versucht = {};
      buehne.innerHTML = uebersicht();
    } else if (wohin === "geschafft") {
      buehne.innerHTML = geschafft(id);
      var figur = window.GOA_HIGHFIVE.bauen(buehne.querySelector(".hilfe-logo"));
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) figur.spiele();
    } else if (/^ende:/.test(wohin) && D.enden[wohin.slice(5)]) {
      buehne.innerHTML = ende(wohin.slice(5));
    } else if (/^meldung/.test(wohin) || !p.schritte.length) {
      var art = D.meldungen[wohin.split(":")[1]] ? wohin.split(":")[1] : "ipad";
      buehne.innerHTML = meldung(id, art);
      meldungVerbinden(id, art);
    } else {
      var nr = Math.min(Math.max(parseInt(wohin, 10) || 1, 1), p.schritte.length) - 1;
      if (p.schritte[nr].sprung) nr = 0;
      // Wer zurückgeht, hat diesen und spätere Schritte noch nicht versucht
      var getan = versucht[id] = versucht[id] || {};
      Object.keys(getan).forEach(function (n) { if (+n >= nr) delete getan[n]; });
      buehne.innerHTML = schritt(id, nr);
      buehne.querySelectorAll(".hilfe-knoepfe a").forEach(function (a) {
        a.addEventListener("click", function () { if (p.schritte[nr].versucht) getan[nr] = p.schritte[nr].versucht; });
      });
    }
    if (!erstes) {
      scrollTo(0, 0);
      kopf.h1.focus({ preventScroll: true });
    }
  }

  addEventListener("hashchange", function () { zeige(false); });
  zeige(true);
})();
