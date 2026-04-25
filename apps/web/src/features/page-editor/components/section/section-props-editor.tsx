import { BooleanInput } from "../prop-editor/boolean-input";
import { DebouncedInput } from "../prop-editor/debounced-input";
import { SelectInput } from "../prop-editor/select-input";
import {
    getSectionBaseProps,
    isSectionNode,
    SECTION_SPACING_PRESET_OPTIONS,
    type SectionBasePropKey,
    type SectionBaseProps,
    type SectionNode,
    type SectionSpacingPreset,
} from "@sme-suite/editor-content";
import { useBuilderStore, useNode } from "../../lib/store";
import { NumberInput } from "../prop-editor/number-input";

const SectionBasePropsEditor = ({ section }: { section: SectionNode }) => {
    const updateSettings = useBuilderStore((state) => state.updateSettings);
    const basePropKeys = getSectionBaseProps(section.variantId);
    const baseProps = section.props as Partial<SectionBaseProps>;

    const updateBaseProp = <TKey extends SectionBasePropKey>(
        key: TKey,
        value: SectionBaseProps[TKey],
    ) => {
        updateSettings(section.id, { [key]: value } as Partial<SectionBaseProps>);
    };

    if (basePropKeys.length === 0) {
        return (
            <p className="text-xs text-muted-foreground">
                This layout does not expose shared section props.
            </p>
        );
    }

    return (
        <div className="space-y-3">


            <div>
                {basePropKeys.map((key) => {
                    switch (key) {
                        case "fullHeight":
                            return (
                                <BooleanInput
                                    key={key}
                                    label="Full height"
                                    value={baseProps.fullHeight ?? false}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        case "backgroundImage":
                            return (
                                <DebouncedInput
                                    key={key}
                                    label="Background image"
                                    value={baseProps.backgroundImage ?? ""}
                                    placeholder="https://example.com/hero.jpg"
                                    onChange={(value) =>
                                        updateBaseProp(key, value.trim() ? value.trim() : undefined)
                                    }
                                />
                            );

                        case "sectionSpacing":
                            return (
                                <SelectInput<SectionSpacingPreset>
                                    key={key}
                                    label="Section spacing"
                                    value={baseProps.sectionSpacing ?? ""}
                                    options={SECTION_SPACING_PRESET_OPTIONS}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        case "paddingBottom":
                            return (
                                <NumberInput
                                    key={key}
                                    label="Padding bottom"
                                    value={baseProps.paddingBottom ?? 0}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );
                        case "paddingTop":
                            return (
                                <NumberInput
                                    key={key}
                                    label="Padding top"
                                    value={baseProps.paddingTop ?? 0}
                                    onChange={(value) => updateBaseProp(key, value)}
                                />
                            );

                        default:
                            return null;
                    }
                })}
            </div>
        </div>
    );
};

export const SectionPropsEditor = () => {
    const nodeId = useBuilderStore((state) => state.page.selectedNodeId);
    const node = useNode(nodeId);

    if (!node || !isSectionNode(node)) return null;

    return (
        <div className="space-y-4">
            <SectionBasePropsEditor section={node} />
        </div>
    );
};
