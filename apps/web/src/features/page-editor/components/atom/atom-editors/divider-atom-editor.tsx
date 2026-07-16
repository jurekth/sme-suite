import {
    DIVIDER_COLOR_OPTIONS,
    DIVIDER_LENGTH_OPTIONS,
    DIVIDER_ORIENTATION_OPTIONS,
    DIVIDER_SPACING_OPTIONS,
    DIVIDER_THICKNESS_OPTIONS,
    DIVIDER_VARIANT_OPTIONS,
} from "@sme-suite/editor-content";
import { useLingui } from "@lingui/react/macro";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function DividerAtomEditor(props: AtomEditorProps<"divider">) {
    const { t } = useLingui();
    return (
        <>
            <AtomEditorSection title={t`Structure`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "orientation",
                            label: t`Orientation`,
                            type: "select",
                            options: DIVIDER_ORIENTATION_OPTIONS,
                        },
                        {
                            key: "length",
                            label: t`Length`,
                            type: "select",
                            options: DIVIDER_LENGTH_OPTIONS,
                        },
                        {
                            key: "spacing",
                            label: t`Spacing`,
                            type: "select",
                            options: DIVIDER_SPACING_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection title={t`Appearance`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "variant",
                            label: t`Style`,
                            type: "select",
                            options: DIVIDER_VARIANT_OPTIONS,
                        },
                        {
                            key: "thickness",
                            label: t`Thickness`,
                            type: "select",
                            options: DIVIDER_THICKNESS_OPTIONS,
                        },
                        {
                            key: "color",
                            label: t`Color`,
                            type: "select",
                            options: DIVIDER_COLOR_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}