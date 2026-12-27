import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publicTextForKey } from "../lib/cms/public-safe";

describe("public CMS display patches", () => {
  it("shows 350 € for the USA Classic visa line even when blob still has 450€", () => {
    const shown = publicTextForKey("usaClassic.individual.0", "Kosten fürs Visum: ca. 450€", "fallback");
    assert.equal(shown, "Kosten fürs Visum: ca. 350€");
  });

  it("normalizes the USA Classic safety heading to Gastfamilie und Sicherheit", () => {
    assert.equal(publicTextForKey("classic.safety.title", "Gastfamilie &amp;amp; Sicherheit", "Sicherheit"), "Gastfamilie und Sicherheit");
    assert.equal(
      publicTextForKey("classic.safety.title", "Sicherheit – rundum gut betreut", "Gastfamilie und Sicherheit"),
      "Gastfamilie und Sicherheit",
    );
  });
});