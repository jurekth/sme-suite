import { sectionRegistry } from "../definitions/section-registry";
import type { Section, SectionBase } from "../definitions/section-registry";
import type { ComponentType } from "react";

export function SectionRenderer({ section }: { section: Section }) {
  const Component = sectionRegistry[section.type][section.variant] as ComponentType<Section>;
  return <Component {...section} />;
}

export function PageRenderer({ sections }: { sections: Section[] }) {
  return (
    <>
      {[...sections]
        .filter(s => s.visible)
        .sort((a, b) => a.order - b.order)
        .map(s => <SectionRenderer key={s.id} section={s} />)}
    </>
  );
}