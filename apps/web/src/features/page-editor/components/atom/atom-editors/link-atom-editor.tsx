import { LINK_SIZE_OPTIONS, LINK_VARIANT_OPTIONS } from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function LinkAtomEditor(props: AtomEditorProps<"link">) {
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
                            placeholder: "Learn more",
                        },
                        {
                            key: "href",
                            label: "URL",
                            type: "text",
                            placeholder: "https://example.com",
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
                            options: LINK_VARIANT_OPTIONS,
                        },
                        {
                            key: "size",
                            label: "Size",
                            type: "select",
                            options: LINK_SIZE_OPTIONS,
                        },
                        {
                            key: "openInNewTab",
                            label: "Open in new tab",
                            type: "boolean",
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}
