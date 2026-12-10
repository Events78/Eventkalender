# Event-Guide

Statische Webseite mit Veranstaltungen für Osnabrück, Münsterland, Minden und Diepholz. Die Seite lädt alle Inhalte aus `data/events.json`. Zum Aktualisieren genügt es, diese Datei zu ändern.

## Veröffentlichen mit GitHub Pages

1. Auf github.com ein neues Repository anlegen, zum Beispiel `event-guide`. Mit dem kostenlosen Konto muss es öffentlich sein.
2. Alle Dateien dieses Ordners hochladen (oder per `git push`).
3. Im Repository unter Settings, Pages als Quelle den Branch `main` und den Ordner `/ (root)` wählen und speichern.
4. Nach etwa einer Minute ist die Seite erreichbar unter `https://DEIN-NAME.github.io/event-guide/`. Diesen Link kannst du im Forum posten.

## Aktualisieren

1. Auf GitHub die Datei `data/events.json` öffnen und mit dem Stift-Symbol bearbeiten.
2. Neue Termine nach dem Muster der vorhandenen Einträge ergänzen oder alte löschen.
3. Mit Commit speichern. Die Seite ist nach ein bis zwei Minuten aktuell.

Für einen neuen Monat tauschst du `meta`, `maerkte`, `wochen` und `tipps` aus. Du kannst Claude bitten, die Datei mit frischen Recherchedaten neu zu erzeugen.

## Aufbau von events.json

- `meta`: Titel, Untertitel, Zeitraum, Stand, Hinweis
- `regionen`: Schlüssel mit Name und Farbe
- `maerkte`: icon, titel, zeitraum, ort, region
- `wochen`: kw, von, bis, optional titel, und `termine` mit tag, datum, icon, titel, ort, region, optional `"silvester": true`
- `tipps`: `paerchen` und `gruppen` mit icon, titel, text
- `paarclubs`: eigene Kategorie Pärchenclubs. `clubs` enthält je Club name, ort, region und url. `termine` enthält d (Datum als 2026-12-24), club (Schlüssel aus `clubs`), zeit, titel, info und tags. Mögliche tags: einzel, alter, voll, pruefen, silvester. Vergangene Termine blendet die Seite selbst aus.

Verfügbare Icons: tree, note, star, ticket, dinner, tent, glass, lantern.

## Lokal testen

```
python3 -m http.server 8000
```

Danach `http://localhost:8000` im Browser öffnen.
