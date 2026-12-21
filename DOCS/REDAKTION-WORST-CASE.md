# Redaktion ohne Technik

Kurze Schritte für Horst und Sarah. Nichts am Gerüst umbauen.

## Anmelden

1. `/admin` öffnen.
2. Den 24-stelligen Admin-Schlüssel eingeben.
3. „Website bearbeiten“ öffnet die Seite mit Stiften.

## Text ändern

1. Stift am Text antippen oder das Feld doppelklicken.
2. Wortlaut ändern.
3. Unten „Speichern“. Erst dann ist der Text öffentlich.

Neue Abschnitte fügst du im Stift-Modus unten auf jeder Seite ein: Text, Überschrift + Text, Hinweis, Bild + Text oder FAQ-/Link-Zeile. Hoch, Runter und Löschen sitzen am Abschnitt. Speichern nicht vergessen. Im Admin geht dasselbe unter „Blöcke“.

Eine ganz neue Seite mit Titel, Text und Bild legst du ebenfalls unten im Stift-Modus an oder im Admin unter „Neue Seiten“. Danach öffnest du die Seite, ergänzt Bild und Abschnitte und speicherst.

## Bild tauschen

1. Stift am Bild.
2. JPG, PNG oder WebP wählen. Die Datei wird verkleinert.
3. Ausschnitt prüfen. Bei Personen oben ausrichten, damit Gesichter nicht abgeschnitten werden.
4. Speichern.

Erlaubt sind Pexels-Adressen, eigene Uploads und die freigegebenen Markenbilder. Fremde Bild-Adressen werden verworfen.

## FAQ und „Praxis.“

1. Im Admin den Bereich FAQ öffnen.
2. Neue Frage mit Kategorie, Frage und Antwort speichern.
3. Bei den 100 Katalogfragen: „Praxis löschen“ entfernt nur den Praxis-Satz. „Frage löschen“ blendet die ganze Frage aus.
4. Ergänzte Fragen lassen sich vollständig löschen.

Beträge mit Euro-Zeichen erscheinen öffentlich nicht.

## Kontaktanfragen

Neue Formulare stehen im Admin unter „Anfragen“. Wenn ein Mail-Dienst verbunden ist, geht zusätzlich eine E-Mail an das Büro.

## Rollback

1. Im Stift-Modus „Zurücknehmen“, solange noch nicht gespeichert ist.
2. Nach dem Speichern den vorherigen Text oder das vorherige Bild erneut einsetzen und speichern.
3. Wenn die Live-Seite kaputt wirkt: die letzte funktionierende Vercel-Produktion wiederherstellen lassen. DNS von `www.bildungsdoc.de` nicht selbst umstellen.

## Sicherheitshinweis zum Stand

Next.js wird geplant auf ein geprüftes 16.5-Release gehoben. Nach dem Update laufen Typecheck, Lint, Build und eine kurze Admin-Prüfung.

`.env`-Dateien und Schlüssel gehören nicht ins Repository und nicht in den Chat.
