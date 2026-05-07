import {
  TEXT_ALIGN_OPTIONS,
  TEXT_SIZE_OPTIONS_BY_ROLE,
  getDefaultTextSize,
} from "@sme-suite/editor-content";
import { BooleanInput } from "../../prop-editor/boolean-input";
import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { SelectInput } from "../../prop-editor/select-input";
import { AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function TextAtomEditor({
  node,
  updateProp,
}: AtomEditorProps<"text">) {
  const textType = node.props.as ?? "paragraph";
  const sizeOptions = TEXT_SIZE_OPTIONS_BY_ROLE[textType];

  return (
    <>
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
            label={
              textType === "heading" ? "Balance wrapping" : "Pretty wrapping"
            }
            value={node.props.pretty ?? false}
            onChange={(value) => updateProp("pretty", value)}
          />
        ) : null}
      </AtomEditorSection>
    </>
  );
}
