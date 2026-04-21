import { sectionRegistry } from "../definitions/section-registry";
import type { SectionType, VariantsOf, VariantProps, SectionOfVariant, SectionBase } from "../definitions/section-registry";

let counter = 0;

export function createSection<T extends SectionType, V extends VariantsOf<T>>(
    type: T,
    variant: V,
    props: VariantProps<T, V>,
    base?: Partial<SectionBase>
): SectionOfVariant<T, V> {
    return {
        id: `section-${++counter}`,
        order: 0,
        visible: true,
        ...base,
        type,
        variant,
        ...props,
    } as SectionOfVariant<T, V>;
}