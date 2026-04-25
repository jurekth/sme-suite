import { LOGO_SIZE_OPTIONS } from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function LogoAtomEditor(props: AtomEditorProps<"logo">) {
    return (
        <>
            <AtomEditorSection title="Branding">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "text",
                            label: "Text",
                            type: "text",
                            placeholder: "Studio North",
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection title="Appearance">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "size",
                            label: "Size",
                            type: "select",
                            options: LOGO_SIZE_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}
