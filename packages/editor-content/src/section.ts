import { ComponentType } from "react";
import { HeroCentered } from "./sections";

export type SectionCategory =
    | 'hero'
    | 'features';

export interface SlotDefinition {
    name: string;
    label: string;
    accepts: 'all';
}

type SectionEntry<P> = {
    component: ComponentType<P>;
    category: SectionCategory;
    defaultProps: Partial<P>;
    slots: SlotDefinition[];
};

export const sectionRegistry = {
    hero: {
        centered: {
            component: HeroCentered,
            category: "hero",
            slots: [],
            defaultProps: {}
        },
    },
    navbar: {},
} satisfies Record<string, Record<string, SectionEntry<any>>>;

type Registry = typeof sectionRegistry;

export type SectionType = keyof Registry;
export type VariantsOf<T extends SectionType> = keyof Registry[T];

type EntryOf<T extends SectionType, V extends VariantsOf<T>> = Registry[T][V];
type PropsOf<T extends SectionType, V extends VariantsOf<T>> =
    EntryOf<T, V> extends SectionEntry<infer P> ? P : never;

// FIX 1 & 3: Renamed 'type' to 'sectionType' to avoid conflict with SectionBase.
// Mapped props into a 'settings' object to match the runtime return shape.
type SectionVariantShape<T extends SectionType, V extends VariantsOf<T>> = {
    sectionType: T;
    variant: V;
    settings: PropsOf<T, V>;
    slots: Record<string, any[]>;
};

type SectionUnion<T extends SectionType> = {
    [V in VariantsOf<T>]: SectionVariantShape<T, V>;
}[VariantsOf<T>];

export type SectionBase = {
    id: string;
    type: "SECTION"; // Now safely coexists with 'sectionType'
    parentId: string | null;
    slotName: string | null;
    templateKey: string | null;
};

export type AnySection = { [T in SectionType]: SectionUnion<T> }[SectionType];
export type Section = SectionBase & AnySection;

const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substring(2, 9)}`;

export function createSection<T extends SectionType, V extends VariantsOf<T>>(
    sectionType: T,
    variant: V,
    base?: Partial<SectionBase>
): Section | null {
    const entry = (sectionRegistry as any)[sectionType]?.[variant] as SectionEntry<any>;

    if (!entry) return null;

    return {
        id: generateId(entry.category),
        type: "section",
        parentId: null,
        slotName: null,
        templateKey: null,
        ...base,
        sectionType,
        variant,
        settings: { ...entry.defaultProps },
        slots: Object.fromEntries(entry.slots.map(s => [s.name, []])),
    } as unknown as Section;
}