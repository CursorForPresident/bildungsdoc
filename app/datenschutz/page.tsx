import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { privacyPolicy, privacyPreface, privacyUpdated } from "@/lib/legal-text";
import { resolvePageMetadata } from "@/lib/page-meta";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata("/datenschutz", "Datenschutz", "Datenschutzhinweise der bildungsdoc academy.");
}

export default function DatenschutzPage() {
  return (
    <PageFrame>
      <article className="section-wrap max-w-3xl py-12 md:py-16">
        <EditableText cmsKey="datenschutz.title" value="Datenschutz" label="Datenschutz Titel" as="h1" className="font-display text-[clamp(2.4rem,6vw,4rem)] tracking-[-0.03em]" />
        <EditableText cmsKey="datenschutz.preface" value={privacyPreface} label="Datenschutz Vorbemerkung" as="p" multiline className="mt-6 leading-relaxed" />
        <EditableText cmsKey="datenschutz.updated" value={`Stand: ${privacyUpdated}`} label="Datenschutz Stand" as="p" className="mt-4 text-sm text-muted-foreground" />
        <EditableText cmsKey="datenschutz.body" value={privacyPolicy} label="Datenschutz Text" as="div" multiline className="mt-8 space-y-4 whitespace-pre-wrap text-base leading-relaxed text-foreground/85" />
      </article>
    </PageFrame>
  );
}
