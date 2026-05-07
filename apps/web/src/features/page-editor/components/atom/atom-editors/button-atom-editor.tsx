import { BUTTON_SIZE_OPTIONS, BUTTON_VARIANT_OPTIONS } from "@sme-suite/editor-content";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function ButtonAtomEditor(props: AtomEditorProps<"button">) {
    const linkType = props.node.props.linkType === "page" ? "page" : "url";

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

            <AtomEditorSection title="Destination">
                <AtomEditorFieldList
                    {...props}
                    fields={[
                        {
                            key: "linkType",
                            label: "Link Type",
                            type: "link-type",
                        },
                        linkType === "page"
                            ? {
                                key: "pageId",
                                label: "Page",
                                type: "page-select",
                            }
                            : {
                                key: "href",
                                label: "URL",
                                type: "text",
                                placeholder: "https://example.com",
                            },
                        ...(linkType === "url"
                            ? [
                                {
                                    key: "openInNewTab",
                                    label: "Open in new tab",
                                    type: "boolean",
                                } as const,
                            ]
                            : []),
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
