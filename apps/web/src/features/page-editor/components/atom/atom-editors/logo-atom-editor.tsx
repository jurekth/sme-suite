import { LOGO_SIZE_OPTIONS } from "@sme-suite/editor-content";

import { BooleanInput } from "../../prop-editor/boolean-input";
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
                <BooleanInput
                    label="Show mark"
                    value={props.node.props.showMark ?? true}
                    onChange={(value) => props.updateProp("showMark", value)}
                    description="Show the circular initial before the logo text."
                />
            </AtomEditorSection>
        </>
    );
}
