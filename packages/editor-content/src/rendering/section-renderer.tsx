import type { ComponentType } from "react";
import { getRegistryEntry, type Section } from "../types/section";

export function SectionRenderer({ section }: { section: Section }) {
  const entry = getRegistryEntry(section.variantId);

  if (!entry) return null;

  const Component = entry.component as ComponentType<Record<string, unknown>>;
  return <Component {...section.props} />;
}

export function PageRenderer({ sections }: { sections: Section[] }) {
  return (
    <>
      {[...sections]
        //.filter(s => s.visible)
        //.sort((a, b) => a.order - b.order)
        .map(s => <SectionRenderer key={s.id} section={s} />)}
    </>
  );
}
