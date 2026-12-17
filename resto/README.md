# Resto Board

Web-App, die die Speisepläne mehrerer Restopolis-Restaurants gleichzeitig anzeigt.

## Datenquelle

Restopolis selbst stellt keine dokumentierte JSON-API für Speisepläne bereit. Die offizielle Website verlinkt im Menü auf das eRestauration-Portal:

`https://ssl.education.lu/eRestauration/CustomerServices/Menu/`

Dieses Portal liefert sessionbasierte HTML-Seiten. Der Express-Server in `server/index.js` parst diese Seiten und stellt sie dem Frontend als JSON zur Verfügung:

- Restaurantliste, Wochentage, Gänge, Gerichte, Allergene und Ernährungs-Flags
- Service-Zeiten inklusive Umschaltung zwischen mehreren Services
- Theme-Day-Hinweise und Reservierungslinks, sofern die Quelle sie liefert
- Erkennung geschlossener Tage inklusive Grund

Koordinaten und Ortsdaten stammen aus dem Community-Registry `cvzi/mensa` und liegen als lokaler Snapshot unter `server/data/canteenDict.json`. Es gibt außerdem maschinenlesbare OpenMensa-Feeds (`https://cvzi.github.io/mensa/feed/luxembourg_Agora.xml`, Index: `https://cvzi.github.io/mensa/luxembourg.json`). Diese App nutzt bewusst die offizielle Quelle direkt, um aktuell zu bleiben.

## Ersteinrichtung

Beim ersten Öffnen erscheint ein zweistufiger Einrichtungs-Dialog:

1. Restaurants auswählen, mindestens 1 und maximal 8. Es gibt einen „Vorschlag übernehmen"-Button.
2. Optionale Einstellungen: Standort, Ernährungsfilter und auszuschließende Allergene.

Erst nach „Fertig · App öffnen" wird das Board angezeigt. Über das Zahnrad oben rechts kann die Einrichtung jederzeit erneut gestartet werden.

## Funktionen

- Mehrere Restaurants gleichzeitig, maximal 8
- Restaurantsuche, Ort-Filter, Favoriten und Sortierung nach Nähe
- Standortbestimmung im Browser für Entfernungsangaben
- Filter: Alle / Vegetarisch / Vegan
- Allergenen-Filter für alle 14 EU-Allergene; Gerichte mit ausgeschlossenen Allergenen werden ausgeblendet
- Tages- und Wochennavigation
- Service-Umschaltung direkt in der Menükarte
- Reservierungs-Link und Theme-Day-Hinweise
- API-Status in der Oberfläche

## Start

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001

Für Produktion:

```bash
npm run build
npm start
```

Danach ist die komplette App unter http://localhost:3001 erreichbar.

## Test / Monitor

```bash
npm run test:smoke
```

Der Smoke-Test startet die API auf einem temporären Port und prüft Health, Statusschnittstelle, Restaurantliste, Koordinaten, Metadaten und mehrere Menüs inklusive Allergenen- und Service-Daten.

Unter `/api/status` gibt es außerdem einen laufenden Status mit Restaurantanzahl, Metadatenanzahl, Anzahl abgerufener Menüs, letztem Fehler und letzter erfolgreicher Abfrage.

## Hinweise

- Es werden maximal 8 Restaurants gleichzeitig abgefragt.
- Die Antworten werden 10 Minuten im Server gecacht.
- Die Quelle ist ein offizielles, aber undokumentiertes Web-Frontend. Bei Änderungen des HTML-Markups muss der Parser angepasst werden.
