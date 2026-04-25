import { BUTTON_SIZE_OPTIONS, BUTTON_VARIANT_OPTIONS } from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function ButtonAtomEditor(props: AtomEditorProps<"button">) {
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
                            placeholder: "Get started",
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
                            options: BUTTON_VARIANT_OPTIONS,
                        },
                        {
                            key: "size",
                            label: "Size",
                            type: "select",
                            options: BUTTON_SIZE_OPTIONS,
                        },
                        {
                            key: "disabled",
                            label: "Disabled",
                            type: "boolean",
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}
