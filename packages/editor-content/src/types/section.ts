import type { ComponentType } from "react";
import { HeroCentered, HeroSplit, NavbarCentered, TestimonialsGrid } from "./../sections";

export type SectionBaseProps = {
    fullHeight?: boolean;
    backgroundImage?: string;
};

export type SectionBasePropKey = keyof SectionBaseProps;

type SlotDefinition = {
    name: string;
    label?: string;
};

type PropsOfComponent<T extends ComponentType<any>> =
    T extends ComponentType<infer P> ? P : never;

type SupportedBaseKeys<T extends ComponentType<any>> =
    readonly Extract<keyof PropsOfComponent<T>, SectionBasePropKey>[];

export type SectionEntry<
    TComponent extends ComponentType<any>,
    BaseKeys extends readonly SectionBasePropKey[] = [],
> = {
    component: TComponent;
    defaultProps: Partial<PropsOfComponent<TComponent>>;
    baseProps?: BaseKeys;
    label: string;
    slots?: SlotDefinition[];
};

type AnySectionEntry = SectionEntry<ComponentType<any>, readonly SectionBasePropKey[]>;
type SectionRegistryShape = Record<string, Record<string, AnySectionEntry>>;

export function defineSectionEntry<
    TComponent extends ComponentType<any>,
    const BaseKeys extends SupportedBaseKeys<TComponent> = [],
>(entry: SectionEntry<TComponent, BaseKeys>) {
    return entry;
}

export const sectionRegistry = {
    hero: {
        centered: defineSectionEntry({
            component: HeroCentered,
            defaultProps: {
                fullHeight: true,
            },
            baseProps: ["fullHeight"] as const,
            label: "Hero",
        }),
        split: defineSectionEntry({
            component: HeroSplit,
            defaultProps: {
                fullHeight: false,
            },
            baseProps: ["fullHeight"] as const,
            label: "Hero Split",
        }),
    },
    navbar: {
        centered: defineSectionEntry({
            component: NavbarCentered,
            defaultProps: {},
            label: "Navbar",
        }),
    },
    testimonials: {
        grid: defineSectionEntry({
            component: TestimonialsGrid,
            defaultProps: {},
            label: "Testimonials",
        }),
    },
} as const satisfies SectionRegistryShape;

type Registry = typeof sectionRegistry;

export type SectionType = keyof Registry;
export type VariantsOf<T extends SectionType> = Extract<keyof Registry[T], string>;

type EntryOf<T extends SectionType, V extends VariantsOf<T>> = Registry[T][V];
type EntryForVariantId<TVariantId extends SectionVariantId> =
    TVariantId extends `${infer TType}-${infer TVariant}`
    ? TType extends SectionType
    ? TVariant extends VariantsOf<TType>
    ? EntryOf<TType, TVariant>
    : never
    : never
    : never;

type PropsOfEntry<TEntry> =
    TEntry extends SectionEntry<infer TComponent, any>
    ? PropsOfComponent<TComponent>
    : never;

export type PropsOf<T extends SectionType, V extends VariantsOf<T>> =
    PropsOfEntry<EntryOf<T, V>>;

type RegistryEntry = {
    [T in SectionType]: Registry[T][VariantsOf<T>];
}[SectionType];

export type SectionProps = PropsOfEntry<RegistryEntry>;

export type SectionVariantId = {
    [T in SectionType]: `${T}-${VariantsOf<T>}`;
}[SectionType];

export type SectionPropsOfVariantId<TVariantId extends SectionVariantId> =
    PropsOfEntry<EntryForVariantId<TVariantId>>;

export type Section = {
    id: string;
    type: "section";
    variantId: SectionVariantId;
    parentId: string | null;
    slotName: string | null;
    props: SectionProps;
    slots: Record<string, any[]>;
};

export function toVariantId<T extends SectionType>(
    type: T,
    variant: VariantsOf<T>,
): SectionVariantId {
    return `${type}-${variant}` as SectionVariantId;
}

export function fromVariantId(variantId: SectionVariantId): {
    type: SectionType;
    variant: string;
} {
    const [type, ...rest] = variantId.split("-");
    return { type: type as SectionType, variant: rest.join("-") };
}

export function getRegistryEntry<TVariantId extends SectionVariantId>(
    variantId: TVariantId,
): EntryForVariantId<TVariantId> | null {
    const { type, variant } = fromVariantId(variantId);
    const entry = (sectionRegistry as SectionRegistryShape)[type]?.[variant];
    return (entry ?? null) as EntryForVariantId<TVariantId> | null;
}

export function getSectionBaseProps(
    variantId: SectionVariantId,
): readonly SectionBasePropKey[] {
    return getRegistryEntry(variantId)?.baseProps ?? [];
}

const generateId = (prefix: string) =>
    `${prefix}-${Math.random().toString(36).substring(2, 9)}`;

export function createSection<TVariantId extends SectionVariantId>(
    variantId: TVariantId,
    props?: Partial<SectionPropsOfVariantId<TVariantId>>,
): Section | null {
    const entry = getRegistryEntry(variantId);

    if (!entry) return null;

    return {
        id: generateId(variantId),
        type: "section",
        parentId: null,
        slotName: null,
        variantId,
        props: {
            ...entry.defaultProps,
            ...props,
        } as SectionProps,
        slots: Object.fromEntries((entry.slots ?? []).map((slot) => [slot.name, []])),
    };
}
