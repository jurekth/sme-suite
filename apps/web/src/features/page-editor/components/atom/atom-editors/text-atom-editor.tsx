import {
  TEXT_ALIGN_OPTIONS,
  TEXT_SIZE_OPTIONS_BY_ROLE,
  getDefaultTextSize,
} from "@sme-suite/editor-content";
import { useLingui } from "@lingui/react/macro";
import { BooleanInput } from "../../prop-editor/boolean-input";
import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { SelectInput } from "../../prop-editor/select-input";
import { AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function TextAtomEditor({
  node,
  updateProp,
}: AtomEditorProps<"text">) {
  const { t } = useLingui();
  const textType = node.props.as ?? "paragraph";
  const sizeOptions = TEXT_SIZE_OPTIONS_BY_ROLE[textType];

  return (
    <>
      <AtomEditorSection title={t`Appearance`}>
        <SelectInput
          label={t`Size`}
          value={node.props.size ?? getDefaultTextSize(textType)}
          onChange={(value) => updateProp("size", value)}
          options={sizeOptions}
        />
        <ButtonGroupInput
          label={t`Align`}
          value={node.props.align ?? "left"}
          onChange={(value) => updateProp("align", value)}
          options={TEXT_ALIGN_OPTIONS}
        />
        {textType !== "eyebrow" ? (
          <BooleanInput
            label={
              textType === "heading" ? t`Balance wrapping` : t`Pretty wrapping`
            }
            value={node.props.pretty ?? false}
            onChange={(value) => updateProp("pretty", value)}
          />
        ) : null}
      </AtomEditorSection>
    </>
  );
}