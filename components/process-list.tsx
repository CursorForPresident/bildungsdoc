import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { processSteps } from "@/lib/site-content";

export function ProcessList() {
  return (
    <RevealGroup className="mt-10 grid gap-4">
      {processSteps.map((step, index) => (
        <RevealItem key={step.index} index={index}>
          <div className="rounded-3xl bg-secondary px-5 md:px-6">
            <Fold
              title={
                <span className="flex items-baseline gap-4">
                  <EditableText cmsKey={`ablauf.${step.index}.index`} value={step.index} label={`Ablauf ${step.index} Nummer`} as="span" className="font-display text-3xl tracking-[-0.04em] text-foreground/35" />
                  <EditableText cmsKey={`ablauf.${step.index}.title`} value={step.title} label={`Ablauf ${step.index} Titel`} as="span" className="text-lg" />
                </span>
              }
            >
              <EditableText cmsKey={`ablauf.${step.index}.text`} value={step.text} label={`Ablauf ${step.index} Text`} as="p" multiline className="max-w-3xl leading-relaxed text-foreground/75" />
            </Fold>
          </div>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
