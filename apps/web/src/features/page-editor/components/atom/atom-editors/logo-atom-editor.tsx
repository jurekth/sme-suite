import { LOGO_SIZE_OPTIONS } from "@sme-suite/editor-content";
import { useLingui } from "@lingui/react/macro";

import { BooleanInput } from "../../prop-editor/boolean-input";
import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function LogoAtomEditor(props: AtomEditorProps<"logo">) {
    const { t } = useLingui();
    return (
        <>
            <AtomEditorSection title={t`Branding`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "text",
                            label: t`Text`,
                            type: "text",
                            placeholder: t`Studio North`,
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
                            options: LOGO_SIZE_OPTIONS,
                        },
                    ]}
                />
                <BooleanInput
                    label={t`Show mark`}
                    value={props.node.props.showMark ?? true}
                    onChange={(value) => props.updateProp("showMark", value)}
                    description={t`Show the circular initial before the logo text.`}
                />
            </AtomEditorSection>
        </>
    );
}