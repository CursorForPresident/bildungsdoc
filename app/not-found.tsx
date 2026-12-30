import type { Metadata } from "next";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
  description: "Diese Seite gibt es bei bildungsdoc nicht.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Seite nicht gefunden",
    description: "Diese Seite gibt es bei bildungsdoc nicht.",
  },
};

export default function NotFound() {
  return (
    <PageFrame>
      <div className="section-wrap py-20">
        <EditableText cmsKey="notFound.title" value="Seite nicht gefunden" label="404 Titel" as="h1" className="w-full font-display text-5xl tracking-[-0.03em]" />
        <EditableCta cmsKey="notFound.cta" href="/" label="Zur Startseite" className="btn btn-solid mt-8 inline-flex" />
      </div>
    </PageFrame>
  );
}
