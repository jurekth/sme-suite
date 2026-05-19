import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { useFloatingWindowController } from "@f/page-editor/hooks/use-floating-window";
import {
    TEXT_ROLE_OPTIONS,
    type AtomNode,
    type AtomType,
    type TextRole,
    getDefaultTextSize,
    getAtomEntry,
    isTextSizeForRole,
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
    updateAtomProps: (nodeId: string, props: Record<string, unknown>) => void,
) {
    const updateProp = <TKey extends AtomPropKey<TAtomType>>(key: TKey, value: AtomPropsPatch<TAtomType>[TKey]) => {
        updateAtomProps(node.id, createAtomPropPatch(key, value));
    };

    const updateProps = (propsPatch: AtomPropsPatch<TAtomType>) => {
        updateAtomProps(node.id, propsPatch);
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
    updateAtomProps: (nodeId: string, props: Record<string, unknown>) => void,
) {
    switch (node.atomType) {
        case "badge":
            return renderTypedAtomEditor(node, atomEditorRegistry.badge, updateAtomProps);
        case "button":
            return renderTypedAtomEditor(node, atomEditorRegistry.button, updateAtomProps);
        case "cards":
            return renderTypedAtomEditor(node, atomEditorRegistry.cards, updateAtomProps);
        case "divider":
            return renderTypedAtomEditor(node, atomEditorRegistry.divider, updateAtomProps);
        case "gallery":
            return renderTypedAtomEditor(node, atomEditorRegistry.gallery, updateAtomProps);
        case "icon":
            return renderTypedAtomEditor(node, atomEditorRegistry.icon, updateAtomProps);
        case "image":
            return renderTypedAtomEditor(node, atomEditorRegistry.image, updateAtomProps);
        case "link":
            return renderTypedAtomEditor(node, atomEditorRegistry.link, updateAtomProps);
        case "logo":
            return renderTypedAtomEditor(node, atomEditorRegistry.logo, updateAtomProps);
        case "testimonials":
            return renderTypedAtomEditor(node, atomEditorRegistry.testimonials, updateAtomProps);
        case "text":
            return renderTypedAtomEditor(node, atomEditorRegistry.text, updateAtomProps);
        case "video":
            return renderTypedAtomEditor(node, atomEditorRegistry.video, updateAtomProps);
        default:
            return null;
    }
}

const MAX_HEIGHT_CSS = "min(74vh, 760px)";

function DynamicScrollArea({ children }: { children: React.ReactNode }) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [contentHeight, setContentHeight] = useState<number | null>(null);

    useEffect(() => {
        const el = contentRef.current;
        if (!el) return;

        const observer = new ResizeObserver((entries) => {
            setContentHeight(entries[0]?.contentRect.height ?? 0);
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <ScrollArea
            style={contentHeight !== null ? { height: contentHeight, maxHeight: MAX_HEIGHT_CSS } : undefined}
            className="w-full"
            viewportClassName="[&>div]:!block [&>div]:w-full"
        >
            <div ref={contentRef} className="min-w-0 w-full">
                {children}
            </div>
        </ScrollArea>
    );
}

export function PageEditorAtomEditorWindow() {
    const selectedNode = useSelectedNode();
    const removeNode = useBuilderStore((state) => state.removeNode);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateAtomProps = useBuilderStore((state) => state.updateProps);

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

        if (selectedAtom.atomType === "text") {
            const textType = selectedAtom.props.as ?? "paragraph";

            return (
                <div
                    className="min-w-0"
                    onMouseDown={(event) => event.stopPropagation()}
                >
                    <Select
                        value={textType}
                        onValueChange={(nextRole) => {
                            const role = nextRole as TextRole;
                            const nextSize = isTextSizeForRole(role, selectedAtom.props.size)
                                ? selectedAtom.props.size
                                : getDefaultTextSize(role);

                            updateAtomProps(selectedAtom.id, {
                                as: role,
                                size: nextSize,
                            });
                        }}
                    >
                        <SelectTrigger
                            aria-label="Text role"
                            size="sm"
                            className="h-8 w-36 bg-neutral-100 text-xs font-semibold"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="start">
                            {TEXT_ROLE_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value} className="text-xs">
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            );
        }

        const entry = getAtomEntry(selectedAtom.atomType);

        return (
            <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-neutral-950">{entry?.label}</p>
                <p className="truncate text-[11px] text-neutral-500">{selectedAtom.atomType}</p>
            </div>
        );
    }, [selectedAtom, updateAtomProps]);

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

        return <DynamicScrollArea>
            {renderAtomEditor(selectedAtom, updateAtomProps)}
        </DynamicScrollArea>;
    }, [selectedAtom, updateAtomProps]);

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
        contentClassName: "space-y-0 overflow-hidden p-0",
    });

    return null;
}

export default PageEditorAtomEditorWindow;
