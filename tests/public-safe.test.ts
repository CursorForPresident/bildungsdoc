import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { displayCmsText, publicTextForKey } from "../lib/cms/public-safe";

describe("public CMS display patches", () => {
  it("shows 350 € for the USA Classic visa line even when blob still has 450€", () => {
    const shown = publicTextForKey("usaClassic.individual.0", "Kosten fürs Visum: ca. 450€", "fallback");
    assert.equal(shown, "Kosten fürs Visum: ca. 350 €");
  });

  it("normalizes the USA Classic safety heading to Gastfamilie und Sicherheit", () => {
    assert.equal(publicTextForKey("classic.safety.title", "Gastfamilie &amp;amp; Sicherheit", "Sicherheit"), "Gastfamilie und Sicherheit");
    assert.equal(
      publicTextForKey("classic.safety.title", "Sicherheit – rundum gut betreut", "Gastfamilie und Sicherheit"),
      "Gastfamilie und Sicherheit",
    );
  });

  it("shows the corrected mentor sentence without requiring a blob rewrite", () => {
    assert.equal(
      publicTextForKey(
        "detail.schueleraustausch.phase.3.text",
        "Hier beginnt dein Persönlichkeitstraining - täglich!Deine Mentorin unterstützt dich.",
        "fallback",
      ),
      "Hier beginnt dein Persönlichkeitstraining - täglich! Deine Mentorin unterstützt dich.",
    );
    assert.match(publicTextForKey("detail.schueleraustausch.phases.3.text", "Training - tägöich! Deine Mentorin", "fallback"), /täglich! Deine/);
  });
});

describe("CMS display line breaks", () => {
  it("keeps manual paragraph breaks in text boxes", () => {
    assert.equal(displayCmsText("detail.schueleraustausch.lead", "Absatz eins.\n\nAbsatz zwei.", { multiline: true }), "Absatz eins.\n\nAbsatz zwei.");
  });

  it("collapses hard wraps in FAQ questions and answers", () => {
    assert.equal(displayCmsText("faq.item.seed-1.q", "Kann ich meine Gastfamilie\nwechseln?", { multiline: false }), "Kann ich meine Gastfamilie wechseln?");
    assert.equal(displayCmsText("faq.item.seed-1.a", "Ja.\nUnterschiedliche Erwartungen.", { multiline: true }), "Ja. Unterschiedliche Erwartungen.");
  });

  it("does not turn heading wraps into stored hard breaks", () => {
    assert.equal(displayCmsText("program.schueleraustausch.title", "Schüleraustausch,\nHigh School", { multiline: true, heading: true }), "Schüleraustausch, High School");
  });
});