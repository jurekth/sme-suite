import { BADGE_SIZE_OPTIONS, BADGE_VARIANT_OPTIONS } from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function BadgeAtomEditor(props: AtomEditorProps<"badge">) {
    return (
        <>
            <AtomEditorSection title="Content">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "label",
                            label: "Label",
                            type: "text",
                            placeholder: "New",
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
                            options: BADGE_VARIANT_OPTIONS,
                        },
                        {
                            key: "size",
                            label: "Size",
                            type: "select",
                            options: BADGE_SIZE_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}
