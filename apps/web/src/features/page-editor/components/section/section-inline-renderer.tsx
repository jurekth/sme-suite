import {
    getRepeatableTextValue,
    isRepeatableTextField,
    patchRepeatableTextValue,
    type RepeatableFields,
    type RepeatableImageValue,
    type RepeatableItem,
    type RepeatableRenderField,
    type RepeatableTextFieldId,
    type TextAtomProps,
    type TextAlign,
} from "@sme-suite/editor-content";

import { InlineTextEditable } from "../inline-editing/inline-text-editable";
import { RepeatableImageWithPresignedUrl } from "../atom/atom-renderer";
import { useBuilderStore } from "../../lib/store";

type UpdateProps = ReturnType<typeof useBuilderStore.getState>["updateProps"];

export function createSectionContentRepeatableFieldRenderer<TFields extends RepeatableFields>({
    sectionId,
    projectId,
    fields,
    items,
    textFallbackAlign,
    selectNode,
    updateProps,
}: {
    sectionId: string;
    projectId?: string;
    fields: TFields;
    items: RepeatableItem<TFields>[];
    textFallbackAlign?: TextAlign;
    selectNode: (nodeId: string | null) => void;
    updateProps: UpdateProps;
}): RepeatableRenderField<TFields> {
    return ({ item, fieldId, field, value }) => {
        if (isRepeatableTextField(field)) {
            const textFieldId = fieldId as RepeatableTextFieldId<TFields>;
            const textValue = getRepeatableTextValue(item, textFieldId);
            const textProps = {
                ...field.sharedProps,
                align: field.sharedProps.align ?? textFallbackAlign,
                content: textValue?.content ?? "",
            } as TextAtomProps;

            return (
                <InlineTextEditable
                    target={{
                        type: "repeatableText",
                        nodeId: sectionId,
                        itemId: item.id,
                        fieldId: textFieldId,
                    }}
                    value={textValue?.content ?? ""}
                    textProps={textProps}
                    placeholder={field.label}
                    onTargetFocus={() => selectNode(sectionId)}
                    onCommit={(content) => {
                        updateProps(sectionId, {
                            content: {
                                fields,
                                items: patchRepeatableTextValue(
                                    items,
                                    item.id,
                                    textFieldId,
                                    content,
                                ),
                            },
                        } as Parameters<UpdateProps>[1]);
                    }}
                />
            );
        }

        if (field.atomType !== "image") {
            return undefined;
        }

        return (
            <RepeatableImageWithPresignedUrl
                projectId={projectId}
                field={field}
                value={value as RepeatableImageValue | undefined}
            />
        );
    };
}