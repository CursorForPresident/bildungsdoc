import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import {
  BLOB_JSON_CACHE_SECONDS,
  blobJsonPutOptions,
  bustBlobUrl,
  blobReadUrls,
  classicFitSectionHidden,
  pickNewestCmsValue,
  saveBaseUpdatedAt,
  shouldAcceptIncomingSave,
  shouldApplyIncomingOverrides,
  shouldDeletePublicCmsCopy,
  shouldMirrorCmsWriteToSealed,
  stampCmsValue,
  unwrapCmsList,
} from "../lib/cms/cms-persist";
import { mergeFaqRecords } from "../lib/faq-merge";
import { sanitizeStudio } from "../lib/cms/studio";
import { sanitizeBlockList } from "../lib/cms/page-blocks";

describe("CMS blob cache contract", () => {
  it("writes JSON blobs with overwrite enabled and the minimum cache age", () => {
    const options = blobJsonPutOptions("token-value");
    assert.equal(options.addRandomSuffix, false);
    assert.equal(options.allowOverwrite, true);
    assert.equal(options.cacheControlMaxAge, BLOB_JSON_CACHE_SECONDS);
    assert.equal(BLOB_JSON_CACHE_SECONDS, 60);
    assert.equal(options.contentType, "application/json");
  });

  it("cache-busts blob reads so a CDN cannot replay the previous JSON", () => {
    const url = bustBlobUrl("https://example.public.blob.vercel-storage.com/bildungsdoc/overrides.json", 1700000000000);
    assert.match(url, /[?&]t=1700000000000/);
    assert.match(url, /[?&]cache=0/);
  });

  it("reads the plain blob URL before a cache-busting URL because query strings can 400", () => {
    const urls = blobReadUrls("https://example.public.blob.vercel-storage.com/bildungsdoc/overrides.json", 1700000000000);
    assert.equal(urls[0], "https://example.public.blob.vercel-storage.com/bildungsdoc/overrides.json");
    assert.match(urls[1] ?? "", /[?&]t=1700000000000/);
  });
});

describe("CMS newest snapshot selection", () => {
  it("keeps the snapshot with the newer updatedAt instead of a stale private copy", () => {
    const stalePrivate = { updatedAt: "2026-12-20T10:00:00.000Z", texts: { "classic.safety.title": "Gastfamilie und Sicherheit" } };
    const freshSealed = { updatedAt: "2026-12-27T10:00:00.000Z", texts: { "classic.safety.title": "Sicherheit – rundum gut betreut" } };
    const picked = pickNewestCmsValue([stalePrivate, freshSealed, null]);
    assert.equal(picked?.texts["classic.safety.title"], "Sicherheit – rundum gut betreut");
  });

  it("does not let an older snapshot replace a newer one", () => {
    const current = { updatedAt: "2026-12-27T12:00:00.000Z", texts: { price: "350 €" } };
    const stale = { updatedAt: "2026-12-27T11:00:00.000Z", texts: { price: "450 €" } };
    const picked = pickNewestCmsValue([stale, current]);
    assert.equal(picked?.texts.price, "350 €");
  });

  it("does not let an unstamped older copy hide a stamped newer snapshot", () => {
    const unstamped = { texts: { title: "alt" } };
    const stamped = { updatedAt: "2026-12-27T10:42:00.000Z", texts: { title: "mittag" } };
    const picked = pickNewestCmsValue([unstamped, stamped]);
    assert.equal(picked?.texts.title, "mittag");
  });
});

describe("CMS stale save protection", () => {
  it("rejects a save whose base timestamp is older than the stored snapshot", () => {
    assert.equal(shouldAcceptIncomingSave("2026-12-27T12:00:00.000Z", "2026-12-27T11:00:00.000Z"), false);
  });

  it("accepts a save that is based on the current stored snapshot", () => {
    assert.equal(shouldAcceptIncomingSave("2026-12-27T12:00:00.000Z", "2026-12-27T12:00:00.000Z"), true);
  });

  it("accepts the first save when nothing is stored yet", () => {
    assert.equal(shouldAcceptIncomingSave(undefined, undefined), true);
  });
});

describe("CMS delete tombstones", () => {
  it("keeps hiddenFields through studio sanitizing so deleted keys stay deleted", () => {
    const studio = sanitizeStudio(
      { hiddenFields: ["classic.fit.title", "classic.fit.8-9", "classic.safety.title"] },
      sanitizeBlockList,
    );
    assert.deepEqual(studio.hiddenFields, ["classic.fit.title", "classic.fit.8-9", "classic.safety.title"]);
  });

  it("hides the Drei Schritte section when its title tombstone is stored", () => {
    assert.equal(classicFitSectionHidden(["classic.fit.title"]), true);
    assert.equal(classicFitSectionHidden(["classic.fit.8-9"]), false);
    assert.equal(classicFitSectionHidden([]), false);
  });

  it("hides the Drei Schritte section when every fit field was deleted", () => {
    assert.equal(
      classicFitSectionHidden([
        "classic.fit.title",
        "classic.fit.lead",
        "classic.fit.gradeLegend",
        "classic.fit.durationLegend",
        "classic.fit.focusLegend",
        "classic.fit.8-9",
        "classic.fit.10",
        "classic.fit.11",
        "classic.fit.kurz",
        "classic.fit.term",
        "classic.fit.semester",
        "classic.fit.jahr",
        "classic.fit.sprache",
        "classic.fit.persoenlichkeit",
        "classic.fit.sport",
        "classic.fit.empty",
      ]),
      true,
    );
  });
});

describe("CMS client stale overwrite protection", () => {
  it("rejects a refresh payload that is older than the last successful save", () => {
    assert.equal(shouldApplyIncomingOverrides("2026-12-28T10:00:01.000Z", "2026-12-28T10:00:00.000Z"), false);
  });

  it("rejects an unstamped refresh payload after a successful save", () => {
    assert.equal(shouldApplyIncomingOverrides("2026-12-28T10:00:01.000Z", ""), false);
  });

  it("accepts the snapshot that was just saved", () => {
    assert.equal(shouldApplyIncomingOverrides("2026-12-28T10:00:01.000Z", "2026-12-28T10:00:01.000Z"), true);
  });
});

describe("CMS durable write mirroring", () => {
  it("mirrors writes to the sealed copy when private blob reads fail", () => {
    assert.equal(shouldMirrorCmsWriteToSealed(false), true);
    assert.equal(shouldMirrorCmsWriteToSealed(true), true);
  });

  it("deletes the public fallback copy after a durable CMS write", () => {
    assert.equal(shouldDeletePublicCmsCopy(true), true);
    assert.equal(shouldDeletePublicCmsCopy(false), true);
  });
});

describe("FAQ delete tombstones", () => {
  it("keeps a deleted extra FAQ gone even if a stale extras list still contains it", () => {
    const merged = mergeFaqRecords({
      seeded: [{ id: "seed-1", question: "Seed Frage eins?", answer: "Antwort lang genug.", category: "allgemein", topic: "organisation", source: "redaktion" }],
      extra: [{ id: "faq-aaaaaaaaaaaa", question: "Zusatzfrage zum Programm?", answer: "Antwort lang genug.", category: "allgemein" }],
      hiddenQuestions: [],
      hiddenPraxis: [],
      deletedExtraIds: ["faq-aaaaaaaaaaaa"],
    });
    assert.deepEqual(
      merged.map((item) => item.id),
      ["seed-1"],
    );
  });

  it("keeps a hidden seed FAQ gone after merge", () => {
    const merged = mergeFaqRecords({
      seeded: [
        { id: "seed-1", question: "Seed Frage eins?", answer: "Antwort lang genug.", category: "allgemein", topic: "organisation", source: "redaktion" },
        { id: "seed-2", question: "Seed Frage zwei?", answer: "Antwort lang genug.", category: "allgemein", topic: "organisation", source: "redaktion" },
      ],
      extra: [],
      hiddenQuestions: ["seed-1"],
      hiddenPraxis: [],
      deletedExtraIds: [],
    });
    assert.deepEqual(
      merged.map((item) => item.id),
      ["seed-2"],
    );
  });
});

describe("CMS stamped snapshots", () => {
  it("stamps array stores so a newer FAQ list beats a stale private copy", () => {
    const stalePrivate = [{ id: "faq-aaaaaaaaaaaa", question: "alt" }];
    const fresh = stampCmsValue([{ id: "faq-bbbbbbbbbbbb", question: "neu" }], "2026-12-27T12:00:00.000Z");
    const picked = pickNewestCmsValue([stalePrivate, fresh]);
    assert.deepEqual(unwrapCmsList(picked), [{ id: "faq-bbbbbbbbbbbb", question: "neu" }]);
  });

  it("reads both legacy FAQ arrays and stamped envelopes", () => {
    assert.deepEqual(unwrapCmsList([{ id: "faq-aaaaaaaaaaaa" }]), [{ id: "faq-aaaaaaaaaaaa" }]);
    assert.deepEqual(unwrapCmsList({ updatedAt: "2026-12-27T12:00:00.000Z", items: [{ id: "faq-bbbbbbbbbbbb" }] }), [
      { id: "faq-bbbbbbbbbbbb" },
    ]);
  });

  it("uses the latest saved timestamp when a queued save still carries an older base", () => {
    assert.equal(saveBaseUpdatedAt("2026-12-27T12:00:01.000Z", "2026-12-27T12:00:00.000Z"), "2026-12-27T12:00:01.000Z");
    assert.equal(saveBaseUpdatedAt("2026-12-27T12:00:01.000Z", "2026-12-27T12:00:01.000Z"), "2026-12-27T12:00:01.000Z");
  });
});

describe("CMS file store roundtrip", () => {
  it("persists a changed value and a deletion across reload", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "cms-store-"));
    const file = path.join(dir, "overrides.json");
    const first = {
      updatedAt: "2026-12-27T12:00:00.000Z",
      texts: { "usaClassic.individual.0": "Kosten fürs Visum: ca. 350€" },
      studio: { hiddenFields: ["classic.fit.title"] },
    };
    const { writeFile } = await import("node:fs/promises");
    await writeFile(file, JSON.stringify(first), "utf8");
    const loaded = JSON.parse(await readFile(file, "utf8")) as typeof first;
    assert.equal(loaded.texts["usaClassic.individual.0"], "Kosten fürs Visum: ca. 350€");
    assert.equal(classicFitSectionHidden(loaded.studio.hiddenFields), true);

    const second = {
      ...loaded,
      updatedAt: "2026-12-27T12:00:01.000Z",
      texts: { "usaClassic.individual.0": "Kosten fürs Visum: ca. 350€", "classic.safety.title": "Sicherheit – rundum gut betreut" },
    };
    await writeFile(file, JSON.stringify(second), "utf8");
    const reloaded = JSON.parse(await readFile(file, "utf8")) as typeof second;
    assert.equal(reloaded.texts["classic.safety.title"], "Sicherheit – rundum gut betreut");
    assert.equal(pickNewestCmsValue([loaded, reloaded])?.updatedAt, second.updatedAt);
    await rm(dir, { recursive: true, force: true });
  });
});
