import { Button } from "@/components/ui/button";
import { BooleanInput } from "../prop-editor/boolean-input";
import { DebouncedInput } from "../prop-editor/debounced-input";
import {
    getRegistryEntry,
    getSectionBaseProps,
    isSectionNode,
    type SectionBasePropKey,
    type SectionBaseProps,
    type SectionNode,
} from "@sme-suite/editor-content";
import { useBuilderStore, useNode } from "../../lib/store";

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
    const removeNode = useBuilderStore((state) => state.removeNode);
    const node = useNode(nodeId);

    if (!node || !isSectionNode(node)) return null;

    const entry = getRegistryEntry(node.variantId);

    return (
        <div className="space-y-4">
            <SectionBasePropsEditor section={node} />
        </div>
    );
};
