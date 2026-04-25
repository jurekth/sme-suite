import {
    TEXT_ALIGN_OPTIONS,
    TEXT_ROLE_OPTIONS,
    TEXT_SIZE_OPTIONS_BY_ROLE,
    getDefaultTextSize,
    isTextSizeForRole,
} from "@sme-suite/editor-content";
import { BooleanInput } from "../../prop-editor/boolean-input";
import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { DebouncedInput } from "../../prop-editor/debounced-input";
import { SelectInput } from "../../prop-editor/select-input";
import { AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function TextAtomEditor({ node, updateProp, updateProps }: AtomEditorProps<"text">) {
    const textType = node.props.as ?? "paragraph";
    const sizeOptions = TEXT_SIZE_OPTIONS_BY_ROLE[textType];

    const handleTextTypeChange = (value: typeof textType) => {
        const nextSize = isTextSizeForRole(value, node.props.size)
            ? node.props.size
            : getDefaultTextSize(value);

        updateProps({
            as: value,
            size: nextSize,
        });
    };

    return (
        <>
            <AtomEditorSection title="Content">
                <DebouncedInput
                    label="Text"
                    value={node.props.content}
                    onChange={(value) => updateProp("content", value)}
                    placeholder="Write text..."
                />
                <SelectInput
                    label="Role"
                    value={textType}
                    onChange={handleTextTypeChange}
                    options={TEXT_ROLE_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection title="Appearance">
                <SelectInput
                    label="Size"
                    value={node.props.size ?? getDefaultTextSize(textType)}
                    onChange={(value) => updateProp("size", value)}
                    options={sizeOptions}
                />
                <ButtonGroupInput
                    label="Align"
                    value={node.props.align ?? "left"}
                    onChange={(value) => updateProp("align", value)}
                    options={TEXT_ALIGN_OPTIONS}
                />
                {textType !== "eyebrow" ? (
                    <BooleanInput
                        label={textType === "heading" ? "Balance wrapping" : "Pretty wrapping"}
                        value={node.props.pretty ?? false}
                        onChange={(value) => updateProp("pretty", value)}
                    />
                ) : null}
            </AtomEditorSection>
        </>
    );
}
