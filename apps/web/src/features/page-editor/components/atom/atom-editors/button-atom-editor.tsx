import { BUTTON_SIZE_OPTIONS, BUTTON_VARIANT_OPTIONS } from "@sme-suite/editor-content";
import { useLingui } from "@lingui/react/macro";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function ButtonAtomEditor(props: AtomEditorProps<"button">) {
    const { t } = useLingui();
    const linkType = props.node.props.linkType === "page" ? "page" : "url";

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
                            placeholder: t`Get started`,
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection title={t`Destination`}>
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "linkType",
                            label: t`Link Type`,
                            type: "link-type",
                        },
                        linkType === "page"
                            ? {
                                key: "pageId",
                                label: t`Page`,
                                type: "page-select",
                            }
                            : {
                                key: "href",
                                label: t`URL`,
                                type: "text",
                                placeholder: "https://example.com",
                            },
                        ...(linkType === "url"
                            ? [
                                {
                                    key: "openInNewTab",
                                    label: t`Open in new tab`,
                                    type: "boolean",
                                } as const,
                            ]
                            : []),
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
                            options: BUTTON_VARIANT_OPTIONS,
                        },
                        {
                            key: "size",
                            label: t`Size`,
                            type: "select",
                            options: BUTTON_SIZE_OPTIONS,
                        },
                        {
                            key: "disabled",
                            label: t`Disabled`,
                            type: "boolean",
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}