import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { privacyPolicy, privacyPreface, privacySourceUrl, privacyUpdated } from "@/lib/legal-text";

export const metadata: Metadata = {
  title: "Datenschutz",
  description: "Datenschutzhinweise der bildungsdoc academy.",
};

export default function DatenschutzPage() {
  return (
    <PageFrame>
      <article className="section-wrap max-w-3xl py-12 md:py-16">
        <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] tracking-[-0.03em]">Datenschutz</h1>
        <p className="mt-6 leading-relaxed">{privacyPreface}</p>
        <p className="mt-4 text-sm text-muted-foreground">Letzte Aktualisierung laut Quellseite: {privacyUpdated}</p>
        <div className="mt-8 space-y-4 whitespace-pre-wrap text-base leading-relaxed text-foreground/85">{privacyPolicy}</div>
        <p className="mt-8 text-sm">
          Quelle:{" "}
          <a href={privacySourceUrl} className="underline">
            {privacySourceUrl}
          </a>
        </p>
      </article>
    </PageFrame>
  );
}
