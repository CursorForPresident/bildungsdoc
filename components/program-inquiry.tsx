import { ContactForm } from "@/components/contact-form";
import { EditableText } from "@/components/cms/editable-text";

export function ProgramInquiry() {
  return (
    <section id="beratung" className="mt-12 scroll-mt-28 rounded-3xl border border-border p-4 text-foreground shadow-sm sm:p-6">
      <EditableText cmsKey="program.inquiry.title" value="Kostenfreies Beratungsgespräch anfragen – in Dresden oder online." label="Programm Anfrage Titel" as="h2" multiline className="text-lg font-medium leading-snug" />
      <div className="mt-4">
        <ContactForm defaultTopic="Ausland" notice="" />
      </div>
    </section>
  );
}
