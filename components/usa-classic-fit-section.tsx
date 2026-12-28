"use client";

import { RevealGroup, RevealItem } from "@/components/reveal";
import { UsaClassicFit } from "@/components/usa-classic-fit";
import { useCmsOptional } from "@/components/cms/content-provider";
import { classicFitSectionHidden } from "@/lib/cms/cms-persist";

export function UsaClassicFitSection() {
  const cms = useCmsOptional();
  const hidden = classicFitSectionHidden(cms?.overrides.studio.hiddenFields) || Boolean(cms?.isFieldHidden("classic.fit.title"));
  if (hidden && !cms?.editMode) return null;
  return (
    <RevealGroup>
      <RevealItem index={0}>
        <UsaClassicFit />
      </RevealItem>
    </RevealGroup>
  );
}
