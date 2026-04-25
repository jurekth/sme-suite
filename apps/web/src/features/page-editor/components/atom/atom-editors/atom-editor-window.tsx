import { useCallback, useMemo } from "react";

import { Button } from "@/components/ui/button";
import { useFloatingWindowController } from "@f/page-editor/hooks/use-floating-window";
import {
    type AtomNode,
    type AtomType,
    getAtomEntry,
    isAtomNode,
} from "@sme-suite/editor-content";
import { Trash2, X } from "lucide-react";

import { useBuilderStore, useSelectedNode } from "../../../lib/store";
import { atomEditorRegistry } from "./registry";
import type { AtomEditorComponent, AtomPropKey, AtomPropsPatch } from "./types";

const OWNER = "page-editor:atom-editor";
type AnyTypedAtomNode = {
    [TAtomType in AtomType]: AtomNode<TAtomType>;
}[AtomType];

function createAtomPropPatch<TAtomType extends AtomType, TKey extends AtomPropKey<TAtomType>>(
    key: TKey,
    value: AtomPropsPatch<TAtomType>[TKey],
): AtomPropsPatch<TAtomType> {
    return { [key]: value } as AtomPropsPatch<TAtomType>;
}

function renderTypedAtomEditor<TAtomType extends AtomType>(
    node: AtomNode<TAtomType>,
    Editor: AtomEditorComponent<TAtomType>,
    updateSettings: (nodeId: string, data: Record<string, unknown>) => void,
) {
    const updateProp = <TKey extends AtomPropKey<TAtomType>>(key: TKey, value: AtomPropsPatch<TAtomType>[TKey]) => {
        updateSettings(node.id, createAtomPropPatch(key, value));
    };

    const updateProps = (patch: AtomPropsPatch<TAtomType>) => {
        updateSettings(node.id, patch);
    };

    return (
        <Editor
            node={node}
            updateProp={updateProp}
            updateProps={updateProps}
        />
    );
}

function renderAtomEditor(
    node: AnyTypedAtomNode,
    updateSettings: (nodeId: string, data: Record<string, unknown>) => void,
) {
    switch (node.atomType) {
        case "badge":
            return renderTypedAtomEditor(node, atomEditorRegistry.badge, updateSettings);
        case "button":
            return renderTypedAtomEditor(node, atomEditorRegistry.button, updateSettings);
        case "cards":
            return renderTypedAtomEditor(node, atomEditorRegistry.cards, updateSettings);
        case "divider":
            return renderTypedAtomEditor(node, atomEditorRegistry.divider, updateSettings);
        case "icon":
            return renderTypedAtomEditor(node, atomEditorRegistry.icon, updateSettings);
        case "image":
            return renderTypedAtomEditor(node, atomEditorRegistry.image, updateSettings);
        case "link":
            return renderTypedAtomEditor(node, atomEditorRegistry.link, updateSettings);
        case "logo":
            return renderTypedAtomEditor(node, atomEditorRegistry.logo, updateSettings);
        case "testimonials":
            return renderTypedAtomEditor(node, atomEditorRegistry.testimonials, updateSettings);
        case "text":
            return renderTypedAtomEditor(node, atomEditorRegistry.text, updateSettings);
        case "video":
            return renderTypedAtomEditor(node, atomEditorRegistry.video, updateSettings);
        default:
            return null;
    }
}

export function PageEditorAtomEditorWindow() {
    const selectedNode = useSelectedNode();
    const removeNode = useBuilderStore((state) => state.removeNode);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateSettings = useBuilderStore((state) => state.updateSettings);

    const selectedAtom = selectedNode && isAtomNode(selectedNode) ? (selectedNode as AnyTypedAtomNode) : null;

    const getAnchorElement = useCallback(() => {
        if (!selectedAtom) {
            return null;
        }

        return document.querySelector(`[data-node-id="${selectedAtom.id}"]`);
    }, [selectedAtom]);

    const title = useMemo(() => {
        if (!selectedAtom) {
            return null;
        }

        const entry = getAtomEntry(selectedAtom.atomType);

        return (
            <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-neutral-950">{entry.label}</p>
                <p className="truncate text-[11px] text-neutral-500">{selectedAtom.atomType}</p>
            </div>
        );
    }, [selectedAtom]);

    const actions = useMemo(() => {
        if (!selectedAtom) {
            return null;
        }

        return (
            <>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-neutral-500 hover:text-neutral-950"
                    onClick={(event) => {
                        event.stopPropagation();
                        selectNode(null);
                    }}
                >
                    <X className="h-4 w-4" />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-neutral-500 hover:text-destructive"
                    onClick={(event) => {
                        event.stopPropagation();
                        removeNode(selectedAtom.id);
                    }}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </>
        );
    }, [removeNode, selectNode, selectedAtom]);

    const body = useMemo(() => {
        if (!selectedAtom) {
            return null;
        }

        return <div className="max-h-[min(74vh,760px)] overflow-y-auto">{renderAtomEditor(selectedAtom, updateSettings)}</div>;
    }, [selectedAtom, updateSettings]);

    useFloatingWindowController({
        owner: OWNER,
        isOpen: Boolean(selectedAtom),
        getAnchorElement,
        title,
        actions,
        body,
        width: 360,
        estimatedHeight: 560,
        className: "overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl",
        contentClassName: "space-y-0 p-0",
    });

    return null;
}

export default PageEditorAtomEditorWindow;
