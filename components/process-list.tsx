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
                  <span className="font-display text-3xl tracking-[-0.04em] text-foreground/35">{step.index}</span>
                  <span className="text-lg">{step.title}</span>
                </span>
              }
            >
              <p className="max-w-3xl leading-relaxed text-foreground/75">{step.text}</p>
            </Fold>
          </div>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
