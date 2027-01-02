/*
 * IT-Buddy GOA – Inhalte der Hilfe „Technische Probleme?“ (ipads/probleme.html)
 * Hier werden alle Texte gepflegt, den Ablauf baut assets/probleme.js.
 *
 * Ein Problem:
 *   titel, icon, tone   Kachel (icon aus assets/icons.js)
 *   kurz                Kurzfassung für den Titel der Störungsmeldung
 *   satz                Problem als Satz für die Beschreibung
 *   schritte            Lösungswege der Reihe nach; nach dem letzten folgt die Störungsmeldung
 *
 * Ein Schritt:
 *   titel, punkte       Überschrift und Handgriffe (HTML erlaubt)
 *   bild                Zeichnung mit markierten Tasten: "neustart", "dreimal",
 *                       ohne Home-Button "neustart-ohne", "dreimal-ohne"
 *   ohneHome            Felder, die bei iPads ohne Home-Button anders sind (z. B. bild, punkte)
 *   achtung             gelber Hinweis
 *   link                [Text, Ziel] – Ziel relativ zum Portal-Hauptordner, oder #problem
 *   versucht            steht in der Störungsmeldung unter „Bereits versucht“
 *   id                  nötig, wenn eine Antwort hierher springt
 *   antworten           statt „Hat geholfen / Hilft nicht“: Liste aus [Text, Ziel]
 *   ja, nein            andere Beschriftung der beiden Schaltflächen
 *
 * Ziele: "geschafft", "weiter", id eines Schritts, "problem:<name>", "ende:<name>",
 *        "meldung" (ein iPad), "meldung:koffer" (alle iPads), "meldung:raum" (Netzwerk im Raum)
 */
(function () {
  var VERLUST = "<strong>Ein Neustart beendet die Gast-Sitzung.</strong>Was noch nicht gesichert ist, geht dabei verloren.";

  function neustart(extra) {
    var s = {
      titel: "iPad neu starten",
      bild: "neustart",
      punkte: [
        "<strong>Home-Button und obere Taste</strong> gleichzeitig gedrückt halten.",
        "Erst loslassen, wenn das <strong>Apple-Logo</strong> erscheint. Das dauert etwa 10 Sekunden.",
        "Kurz warten und wieder als <strong>Gast</strong> anmelden."
      ],
      ohneHome: {
        bild: "neustart-ohne",
        punkte: [
          "Die Lautstärketaste, die <strong>näher an der oberen Taste</strong> liegt, kurz drücken.",
          "Die <strong>andere Lautstärketaste</strong> kurz drücken.",
          "Die <strong>obere Taste</strong> gedrückt halten, bis das <strong>Apple-Logo</strong> erscheint.",
          "Kurz warten und wieder als <strong>Gast</strong> anmelden."
        ]
      },
      achtung: VERLUST,
      versucht: "Neustart"
    };
    for (var k in extra || {}) s[k] = extra[k];
    return s;
  }

  window.PROBLEME = {
    gruppen: [
      { titel: "Am häufigsten", liste: ["eingefroren", "voiceover", "sichern", "speicher"] },
      { titel: "Weitere Probleme", liste: ["wlan", "anmeldung", "app", "display", "anderes"] }
    ],

    liste: {
      eingefroren: {
        titel: "iPad reagiert nicht", icon: "frozen", tone: "blue",
        kurz: "reagiert nicht", satz: "Das iPad reagiert nicht.",
        schritte: [
          {
            titel: "Ist VoiceOver an?",
            bild: "dreimal",
            punkte: [
              "Oft steckt die Sprachausgabe <strong>VoiceOver</strong> dahinter. Ist der Ton aus, hört man sie nicht.",
              "Zu erkennen: Beim Antippen erscheint nur ein <strong>Rahmen</strong>, sonst passiert nichts.",
              "Den <strong>Home-Button dreimal schnell</strong> drücken und das iPad noch einmal testen.",
              "Liest das iPad erst jetzt vor, war VoiceOver aus: noch einmal dreimal drücken."
            ],
            ohneHome: {
              bild: "dreimal-ohne",
              punkte: [
                "Oft steckt die Sprachausgabe <strong>VoiceOver</strong> dahinter. Ist der Ton aus, hört man sie nicht.",
                "Zu erkennen: Beim Antippen erscheint nur ein <strong>Rahmen</strong>, sonst passiert nichts.",
                "Die <strong>obere Taste dreimal schnell</strong> drücken und das iPad noch einmal testen.",
                "Liest das iPad erst jetzt vor, war VoiceOver aus: noch einmal dreimal drücken."
              ]
            },
            link: ["Rahmen bleibt? VoiceOver anders ausschalten", "#voiceover/2"],
            versucht: "VoiceOver geprüft"
          },
          neustart(),
          {
            titel: "iPad aufladen",
            punkte: [
              "Das iPad an ein <strong>Ladekabel</strong> anschließen. Ist der Akku ganz leer, bleibt der Bildschirm zunächst schwarz.",
              "Etwa <strong>15 Minuten</strong> warten, dann den Neustart wiederholen."
            ],
            versucht: "15 Minuten geladen"
          }
        ]
      },

      voiceover: {
        titel: "iPad redet", icon: "voice", tone: "purple",
        kurz: "VoiceOver lässt sich nicht ausschalten", satz: "Das iPad liest alles vor (VoiceOver) und lässt sich nicht normal bedienen.",
        schritte: [
          {
            titel: "Taste dreimal drücken",
            bild: "dreimal",
            punkte: [
              "Die Sprachausgabe <strong>VoiceOver</strong> ist eingeschaltet.",
              "Den <strong>Home-Button dreimal schnell</strong> hintereinander drücken."
            ],
            ohneHome: {
              bild: "dreimal-ohne",
              punkte: [
                "Die Sprachausgabe <strong>VoiceOver</strong> ist eingeschaltet.",
                "Die <strong>obere Taste dreimal schnell</strong> hintereinander drücken."
              ]
            },
            versucht: "Taste dreimal gedrückt"
          },
          {
            titel: "In den Einstellungen ausschalten",
            punkte: [
              "Mit VoiceOver gilt: <strong>einmal tippen</strong> wählt aus, <strong>doppelt tippen</strong> öffnet, mit <strong>drei Fingern</strong> wischen scrollt.",
              "<strong>Einstellungen</strong> → <strong>Bedienungshilfen</strong> → <strong>VoiceOver</strong> öffnen.",
              "Den Schalter antippen, dann <strong>doppelt tippen</strong>."
            ],
            versucht: "VoiceOver in den Einstellungen ausgeschaltet"
          },
          neustart()
        ]
      },

      sichern: {
        titel: "Ergebnisse sichern", icon: "save", tone: "green",
        kurz: "Ergebnisse lassen sich nicht sichern", satz: "Ergebnisse lassen sich nicht auf IServ sichern.",
        schritte: [
          {
            titel: "Auf IServ hochladen",
            punkte: [
              "In der App auf <strong>Teilen</strong> und <strong>„In Dateien sichern“</strong> tippen. Fotos und Videos sind schon in der Fotos-App.",
              "In <strong>Safari</strong> bei IServ anmelden und <strong>Dateien</strong> öffnen.",
              "<strong>„Hinzufügen“</strong> → <strong>„Datei hochladen“</strong> tippen und die Datei oder das Foto auswählen.",
              "<strong>Prüfen</strong>, ob die Datei bei IServ angekommen ist. Erst dann abmelden."
            ],
            achtung: "<strong>Beim Abmelden werden alle Daten gelöscht.</strong>Die iPads laufen nur im Gast-Modus.",
            ja: "Ist gesichert", nein: "Klappt nicht",
            versucht: "Über Safari bei IServ hochgeladen"
          },
          {
            titel: "Meldet das iPad, dass der Speicher voll ist?",
            antworten: [["Ja, Speicher voll", "problem:speicher"], ["Nein, etwas anderes", "weiter"]]
          },
          {
            titel: "Verbindung prüfen",
            punkte: [
              "In Safari eine <strong>andere Internetseite</strong> öffnen. Lädt sie nicht, liegt es am WLAN.",
              "IServ neu laden, <strong>noch einmal anmelden</strong> und das Hochladen wiederholen.",
              "Große Videos brauchen Zeit: Das iPad dabei <strong>nicht sperren</strong>."
            ],
            link: ["Zur Hilfe bei WLAN-Problemen", "#wlan"],
            versucht: "IServ neu geladen und neu angemeldet"
          }
        ]
      },

      speicher: {
        titel: "Speicher voll", icon: "full", tone: "orange",
        kurz: "Speicher voll", satz: "Auf dem iPad ist kein Speicherplatz mehr frei.",
        geschafft: "Jetzt abmelden: Dabei werden alle Daten der Sitzung gelöscht und der Platz wird wieder frei.",
        schritte: [
          {
            titel: "Direkt auf IServ hochladen",
            punkte: [
              "Fotos und Videos brauchen dafür <strong>keinen weiteren Platz</strong>.",
              "In <strong>Safari</strong> bei IServ anmelden und <strong>Dateien</strong> öffnen.",
              "<strong>„Hinzufügen“</strong> → <strong>„Datei hochladen“</strong> → <strong>„Fotomediathek“</strong> tippen und auswählen."
            ],
            ja: "Ist gesichert", nein: "Klappt nicht",
            versucht: "Direkt auf IServ hochgeladen"
          },
          {
            titel: "Platz schaffen",
            punkte: [
              "In der <strong>Fotos</strong>-App Videos und Fotos löschen, die niemand mehr braucht.",
              "Danach auch <strong>„Zuletzt gelöscht“</strong> leeren. Erst dann ist der Platz wirklich frei.",
              "Das Sichern noch einmal versuchen."
            ],
            achtung: "<strong>Vorher fragen, was weg darf.</strong>Aus „Zuletzt gelöscht“ lässt sich nichts zurückholen.",
            ja: "Ist gesichert", nein: "Klappt nicht",
            versucht: "Fotos und Videos gelöscht"
          },
          {
            titel: "Auf ein anderes Gerät retten",
            punkte: [
              "Wird beim <strong>Teilen</strong> <strong>AirDrop</strong> angeboten: an ein iPad mit freiem Platz schicken und von dort auf IServ hochladen.",
              "Sonst das Ergebnis mit einem anderen iPad <strong>abfotografieren</strong>."
            ],
            ja: "Ist gesichert", nein: "Klappt nicht",
            versucht: "Übertragung auf ein anderes Gerät"
          },
          neustart({
            titel: "Abmelden und neu starten",
            achtung: "<strong>Dabei geht verloren, was nicht gesichert ist.</strong>Dafür ist das iPad danach meist wieder frei.",
            antworten: [["Platz ist frei", "ende:frei"], ["Immer noch voll", "weiter"]]
          })
        ]
      },

      wlan: {
        titel: "Kein Internet", icon: "wifi", tone: "blue",
        kurz: "kein Internet", satz: "Das iPad kommt nicht ins Internet.",
        schritte: [
          {
            titel: "Welche iPads sind betroffen?",
            antworten: [["Nur einzelne iPads", "weiter"], ["Alle iPads im Raum", "raum"]]
          },
          {
            titel: "Verbindung prüfen",
            punkte: [
              "Eine <strong>andere Internetseite</strong> öffnen. Manchmal ist nur eine Seite gestört.",
              "In <strong>Einstellungen</strong> → <strong>WLAN</strong> nachsehen: Dort muss <strong>WLAN-SG</strong> mit einem Haken stehen.",
              "Steht dort nichts, eine Minute warten. Das iPad verbindet sich <strong>von selbst</strong>."
            ],
            versucht: "WLAN-Verbindung geprüft"
          },
          neustart({ nein: "Hilft nicht" }),
          { titel: "", id: "ende-einzeln", sprung: "meldung" },
          {
            id: "raum",
            titel: "Liegt es am Raum?",
            punkte: [
              "Wenige Minuten warten und es erneut versuchen. Wenn sich viele iPads gleichzeitig anmelden, dauert es länger.",
              "Mit einem iPad <strong>in den Flur oder Nachbarraum</strong> gehen und dort testen."
            ],
            ja: "Geht wieder", nein: "Geht nicht",
            versucht: "Gewartet und in einem anderen Raum getestet",
            weiter: "meldung:raum"
          }
        ]
      },

      anmeldung: {
        titel: "Anmeldung klappt nicht", icon: "login", tone: "purple",
        kurz: "Anmeldung nicht möglich", satz: "Die Anmeldung am iPad klappt nicht.",
        schritte: [
          {
            titel: "Wobei hakt es?",
            antworten: [["Am iPad als Gast", "weiter"], ["Bei IServ", "iserv"]]
          },
          {
            titel: "Als Gast anmelden",
            punkte: [
              "Auf dem Sperrbildschirm unten rechts auf <strong>„Gast“</strong> tippen.",
              "Steht dort <strong>„Abmelden“</strong>, ist noch jemand angemeldet: erst abmelden.",
              "Erscheint <strong>„Hallo“</strong>, den <strong>Home-Button</strong> drücken."
            ],
            ohneHome: {
              punkte: [
                "Auf dem Sperrbildschirm unten rechts auf <strong>„Gast“</strong> tippen.",
                "Steht dort <strong>„Abmelden“</strong>, ist noch jemand angemeldet: erst abmelden.",
                "Erscheint <strong>„Hallo“</strong>, vom <strong>unteren Rand nach oben wischen</strong>."
              ],
              link: null
            },
            link: ["Anleitung mit Bildern", "anleitungen/an-und-abmelden.html"],
            versucht: "Anmeldung als Gast nach Anleitung"
          },
          neustart(),
          { titel: "", id: "ende-gast", sprung: "meldung" },
          {
            id: "iserv",
            titel: "Zugangsdaten prüfen",
            punkte: [
              "Benutzernamen und Passwort <strong>in Ruhe neu eintippen</strong>, dabei auf Groß- und Kleinschreibung achten.",
              "Die Anmeldung an einem <strong>anderen iPad</strong> testen."
            ],
            antworten: [["Klappt jetzt", "geschafft"], ["Nur an diesem iPad nicht", "meldung"], ["An keinem Gerät", "ende:konto"]],
            versucht: "IServ-Zugangsdaten an einem anderen iPad getestet"
          }
        ]
      },

      app: {
        titel: "App fehlt", icon: "app", tone: "green",
        kurz: "App fehlt", satz: "Eine App fehlt oder lässt sich nicht öffnen.",
        ergaenzung: "Welche App?",
        schritte: [
          {
            titel: "App suchen",
            punkte: [
              "Auf dem Home-Bildschirm in der Mitte <strong>nach unten wischen</strong>.",
              "Den <strong>Namen der App</strong> eintippen."
            ],
            ja: "Gefunden", nein: "Nicht gefunden",
            versucht: "App über die Suche gesucht"
          },
          {
            titel: "Fernsteuerung prüfen",
            punkte: [
              "Sind die iPads gerade auf <strong>bestimmte Apps beschränkt</strong>, werden alle anderen ausgeblendet.",
              "Die Einschränkung in der <strong>Mobilgerätesteuerung</strong> beenden und kurz warten."
            ],
            link: ["iPads fernsteuern", "ipads/steuern.html"],
            versucht: "Einschränkungen in der Mobilgerätesteuerung geprüft"
          },
          {
            titel: "Fehlt die App auch auf den anderen iPads?",
            antworten: [["Nur auf diesem iPad", "meldung"], ["Auf allen iPads", "meldung:koffer"]]
          }
        ]
      },

      display: {
        titel: "Display gesprungen", icon: "cracked", tone: "red",
        kurz: "Display gesprungen", satz: "Das Display ist gesprungen.",
        vorab: "<strong>Das iPad nicht weiter benutzen.</strong>Vorsicht, an den Rissen kann man sich schneiden.",
        ergaenzung: "Wann und wie ist es passiert? (ohne Namen)",
        schritte: []
      },

      anderes: {
        titel: "Anderes Problem", icon: "other", tone: "slate",
        kurz: "", satz: "",
        ergaenzung: "Was funktioniert nicht?",
        ergaenzungPflicht: true,
        schritte: [neustart()]
      }
    },

    enden: {
      frei: {
        titel: "Platz ist wieder frei",
        text: "Das iPad kann wieder benutzt werden. Tipp: kurze Videos aufnehmen und Ergebnisse früh auf IServ sichern."
      },
      konto: {
        titel: "Es liegt am IServ-Konto",
        text: "Das iPad ist in Ordnung und kann weiter benutzt werden. Bitte wende dich wegen des Kontos an das IT-Admin-Team."
      }
    },

    /* Wohin mit dem defekten iPad? */
    weglegen: {
      Koffer: { html: "iPad aus einem Koffer: in das <strong>Seitenfach des Koffers</strong> legen.", meldung: "Das iPad liegt im Seitenfach des Koffers." },
      Tasche: { html: "iPad aus einer Tasche: ins <strong>Regal neben die iPad-Tasche</strong> legen.", meldung: "Das iPad liegt im Regal neben der iPad-Tasche." }
    },

    /* Kategorien heißen genau wie im IServ-Formular */
    meldungen: {
      ipad: { kategorie: "iPad-Koffer", weglegen: true },
      koffer: { kategorie: "iPad-Koffer" },
      raum: { kategorie: "Netzwerk / WLAN / Spiegeln / Apple TV" }
    },
    formular: "https://open.iserv.app/#goa-hh.de/iserv/report/add"
  };
})();
