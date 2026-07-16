import { BADGE_SIZE_OPTIONS, BADGE_VARIANT_OPTIONS } from "@sme-suite/editor-content";
import { useLingui } from "@lingui/react/macro";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function BadgeAtomEditor(props: AtomEditorProps<"badge">) {
    const { t } = useLingui();
    return (
        <>
            <AtomEditorSection title={t`Content`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "label",
                            label: t`Label`,
                            type: "text",
                            placeholder: t`New`,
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
                            options: BADGE_VARIANT_OPTIONS,
                        },
                        {
                            key: "size",
                            label: t`Size`,
                            type: "select",
                            options: BADGE_SIZE_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}