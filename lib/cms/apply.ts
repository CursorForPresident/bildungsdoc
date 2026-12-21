import type { ProgramDetail } from "@/lib/program-detail";
import { applyImage, applyText, type CmsOverrides } from "@/lib/cms/store";
import type { Program } from "@/lib/site-content";
import type { Photo } from "@/lib/photos";

export function applyProgram(overrides: CmsOverrides, program: Program): Program {
  const slug = program.slug;
  return {
    ...program,
    title: applyText(overrides, `program.${slug}.title`, program.title),
    summary: applyText(overrides, `program.${slug}.summary`, program.summary),
    kicker: applyText(overrides, `program.${slug}.kicker`, program.kicker),
    paragraphs: program.paragraphs.map((paragraph, index) =>
      applyText(overrides, `program.${slug}.paragraphs.${index}`, paragraph),
    ),
    image: {
      ...program.image,
      src: applyImage(overrides, `program.${slug}.image`, program.image.src),
    },
  };
}

export function applyDetail(overrides: CmsOverrides, slug: string, detail: ProgramDetail): ProgramDetail {
  return {
    ...detail,
    lead: applyText(overrides, `detail.${slug}.lead`, detail.lead),
    daily: applyText(overrides, `detail.${slug}.daily`, detail.daily),
    care: applyText(overrides, `detail.${slug}.care`, detail.care),
    highlights: detail.highlights.map((item, index) =>
      applyText(overrides, `detail.${slug}.highlights.${index}`, item),
    ),
    requirements: detail.requirements.map((item, index) => ({
      label: applyText(overrides, `detail.${slug}.requirements.${index}.label`, item.label),
      text: applyText(overrides, `detail.${slug}.requirements.${index}.text`, item.text),
    })),
    phases: detail.phases.map((item, index) => ({
      when: applyText(overrides, `detail.${slug}.phases.${index}.when`, item.when),
      title: applyText(overrides, `detail.${slug}.phases.${index}.title`, item.title),
      text: applyText(overrides, `detail.${slug}.phases.${index}.text`, item.text),
    })),
  };
}

export function applyPhoto(overrides: CmsOverrides, key: string, photo: Photo): Photo {
  return { ...photo, src: applyImage(overrides, key, photo.src) };
}
