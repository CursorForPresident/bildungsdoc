import { ContactForm } from "@/components/contact-form";

export function ProgramInquiry() {
  return (
    <section id="beratung" className="mt-12 scroll-mt-28 rounded-3xl border border-border p-4 text-foreground shadow-sm sm:p-6">
      <h2 className="text-lg font-medium leading-snug">Kostenfreies Beratungsgespräch anfragen – in Dresden oder online.</h2>
      <div className="mt-4">
        <ContactForm defaultTopic="Ausland" notice="" />
      </div>
    </section>
  );
}
