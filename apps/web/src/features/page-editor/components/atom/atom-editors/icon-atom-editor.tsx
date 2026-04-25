import { ICON_COLOR_OPTIONS, ICON_SIZE_OPTIONS } from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function IconAtomEditor(props: AtomEditorProps<"icon">) {
    return (
        <>
            <AtomEditorSection title="Icon">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "name",
                            label: "Icon",
                            type: "icon-search",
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
                            options: ICON_SIZE_OPTIONS,
                        },
                        {
                            key: "color",
                            label: "Color",
                            type: "select",
                            options: ICON_COLOR_OPTIONS,
                        },
                        {
                            key: "strokeWidth",
                            label: "Stroke Width",
                            type: "number",
                            min: 1,
                            max: 4,
                            step: 0.5,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}
