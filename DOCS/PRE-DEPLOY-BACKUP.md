# Backup vor Push und Deploy

Vor jedem Push oder Deploy muss ein CMS-Snapshot gesichert sein.

## Pflicht

1. `npm run backup:cms` ausführen.
2. Das Skript schreibt `backups/pre-deploy-<zeit>/` mit `data/overrides.json`, `data/faqs-extra.json`, optional `Saves/` und – falls `BLOB_READ_WRITE_TOKEN` gesetzt ist – den öffentlichen Blob-Ständen.
3. Es legt ein Git-Tag `backup/pre-deploy-<zeit>` auf den aktuellen Commit.
4. Ist der lokale `updatedAt` älter als der Blob-Stand, warnt das Skript. Mit `--strict` bricht es ab. Neuere Live-Inhalte dürfen nicht durch ältere `data/`-Dateien ersetzt werden.

`npm run predeploy` startet denselben Schutz.

## Abgleich

- `data/` im Git ist oft leer oder alt. Maßgeblich ist der Blob-Stand bzw. der versiegelte CMS-Snapshot mit dem neueren `updatedAt`.
- Bei PRs und Merges `data/` und Blob-Snapshots gegen den Live-Stand prüfen.
- Keine Secrets in Backup-Ordner, Git oder Logs schreiben.
- `--dry-run` schreibt den Snapshot, ohne ein Tag zu setzen.

## Notfall 27.12.2026

Der Stand vor dem Rollback liegt unter `backups/before-rollback-2026-12-27/` und im Tag `backup/before-rollback-2026-12-27`.
