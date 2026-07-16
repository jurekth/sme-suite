import { ICON_COLOR_OPTIONS, ICON_SIZE_OPTIONS } from "@sme-suite/editor-content";
import { useLingui } from "@lingui/react/macro";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function IconAtomEditor(props: AtomEditorProps<"icon">) {
    const { t } = useLingui();
    return (
        <>
            <AtomEditorSection title={t`Icon`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "name",
                            label: t`Icon`,
                            type: "icon-search",
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection title={t`Appearance`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "size",
                            label: t`Size`,
                            type: "select",
                            options: ICON_SIZE_OPTIONS,
                        },
                        {
                            key: "color",
                            label: t`Color`,
                            type: "select",
                            options: ICON_COLOR_OPTIONS,
                        },
                        {
                            key: "strokeWidth",
                            label: t`Stroke Width`,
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