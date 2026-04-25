import type { ComponentType } from "react";

import type {
    AtomNode,
    AtomPropsOf,
    AtomType,
} from "@sme-suite/editor-content";

export type AtomPropKey<TAtomType extends AtomType> = Extract<keyof AtomPropsOf<TAtomType>, string>;
export type AtomPropValue<TAtomType extends AtomType, TKey extends AtomPropKey<TAtomType>> =
    AtomPropsOf<TAtomType> extends infer TProps
        ? TProps extends { [P in TKey]?: infer TValue }
            ? TValue
            : never
        : never;
export type AtomPropsPatch<TAtomType extends AtomType> = {
    [TKey in AtomPropKey<TAtomType>]?: AtomPropValue<TAtomType, TKey>;
};

export interface AtomEditorProps<TAtomType extends AtomType = AtomType> {
    node: AtomNode<TAtomType>;
    updateProp: <TKey extends AtomPropKey<TAtomType>>(key: TKey, value: AtomPropValue<TAtomType, TKey>) => void;
    updateProps: (patch: AtomPropsPatch<TAtomType>) => void;
}

export type AtomEditorComponent<TAtomType extends AtomType = AtomType> = ComponentType<AtomEditorProps<TAtomType>>;
export type AtomEditorRegistry = {
    [TAtomType in AtomType]: AtomEditorComponent<TAtomType>;
};
