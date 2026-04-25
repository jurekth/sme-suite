import {
    DIVIDER_COLOR_OPTIONS,
    DIVIDER_LENGTH_OPTIONS,
    DIVIDER_ORIENTATION_OPTIONS,
    DIVIDER_SPACING_OPTIONS,
    DIVIDER_THICKNESS_OPTIONS,
    DIVIDER_VARIANT_OPTIONS,
} from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function DividerAtomEditor(props: AtomEditorProps<"divider">) {
    return (
        <>
            <AtomEditorSection title="Structure">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "orientation",
                            label: "Orientation",
                            type: "select",
                            options: DIVIDER_ORIENTATION_OPTIONS,
                        },
                        {
                            key: "length",
                            label: "Length",
                            type: "select",
                            options: DIVIDER_LENGTH_OPTIONS,
                        },
                        {
                            key: "spacing",
                            label: "Spacing",
                            type: "select",
                            options: DIVIDER_SPACING_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection title="Appearance">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "variant",
                            label: "Style",
                            type: "select",
                            options: DIVIDER_VARIANT_OPTIONS,
                        },
                        {
                            key: "thickness",
                            label: "Thickness",
                            type: "select",
                            options: DIVIDER_THICKNESS_OPTIONS,
                        },
                        {
                            key: "color",
                            label: "Color",
                            type: "select",
                            options: DIVIDER_COLOR_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}
