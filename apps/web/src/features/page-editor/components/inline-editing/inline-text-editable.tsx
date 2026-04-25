import React, { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
    getTextAtomRenderSpec,
    type TextAtomProps,
} from "@sme-suite/editor-content";

export type InlineTextTarget =
    | {
        type: "atomText";
        nodeId: string;
    }
    | {
        type: "repeatableText";
        nodeId: string;
        itemId: string;
        fieldId: string;
    };

interface InlineTextEditableProps<TTarget extends InlineTextTarget = InlineTextTarget> {
    target: TTarget;
    value: string;
    textProps: TextAtomProps;
    placeholder?: string;
    className?: string;
    onTargetFocus?: (target: TTarget) => void;
    onCommit: (value: string, target: TTarget) => void;
}

function normalizeEditableText(value: string) {
    return value.replace(/\u00a0/g, " ").replace(/\s*\n\s*/g, " ");
}

export function InlineTextEditable<TTarget extends InlineTextTarget>({
    target,
    value,
    textProps,
    placeholder = "Write text...",
    className,
    onTargetFocus,
    onCommit,
}: InlineTextEditableProps<TTarget>) {
    const elementRef = useRef<HTMLElement | null>(null);
    const composingRef = useRef(false);
    const isEditingRef = useRef(false);
    const [isEmpty, setIsEmpty] = useState(value.length === 0);
    const spec = getTextAtomRenderSpec(textProps);

    useLayoutEffect(() => {
        if (isEditingRef.current) {
            return;
        }

        if (elementRef.current && elementRef.current.textContent !== value) {
            elementRef.current.textContent = value;
        }

        setIsEmpty(value.length === 0);
    }, [value]);

    const readCurrentText = () =>
        normalizeEditableText(elementRef.current?.textContent ?? value);

    const updateEmptyState = (nextValue: string) => {
        const nextIsEmpty = nextValue.length === 0;
        setIsEmpty((currentIsEmpty) =>
            currentIsEmpty === nextIsEmpty ? currentIsEmpty : nextIsEmpty,
        );
    };

    const commit = () => {
        const nextValue = readCurrentText();
        isEditingRef.current = false;
        updateEmptyState(nextValue);

        if (elementRef.current && elementRef.current.textContent !== nextValue) {
            elementRef.current.textContent = nextValue;
        }

        if (nextValue !== value) {
            onCommit(nextValue, target);
        }
    };

    const cancel = () => {
        isEditingRef.current = false;
        updateEmptyState(value);

        if (elementRef.current) {
            elementRef.current.textContent = value;
            elementRef.current.blur();
        }
    };

    return React.createElement(
        spec.element,
        {
            ref: elementRef,
            contentEditable: "plaintext-only",
            suppressContentEditableWarning: true,
            role: "textbox",
            spellCheck: true,
            tabIndex: 0,
            className: cn(
                spec.className,
                "cursor-text rounded-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-page-editor-accent",
                isEmpty && "before:pointer-events-none before:text-neutral-400 before:content-[attr(data-placeholder)]",
                className,
            ),
            "data-atom": "text",
            "data-text-type": spec.textType,
            "data-text-size": spec.textSize,
            "data-inline-edit-target": target.type,
            "data-placeholder": placeholder,
            onClick: (event: React.MouseEvent<HTMLElement>) => {
                event.stopPropagation();
                onTargetFocus?.(target);
            },
            onFocus: () => {
                isEditingRef.current = true;
                onTargetFocus?.(target);
            },
            onBlur: () => {
                if (isEditingRef.current && !composingRef.current) {
                    commit();
                }
            },
            onCompositionStart: () => {
                composingRef.current = true;
            },
            onCompositionEnd: () => {
                composingRef.current = false;
                updateEmptyState(readCurrentText());
            },
            onInput: (event: React.FormEvent<HTMLElement>) => {
                if (!composingRef.current) {
                    updateEmptyState(normalizeEditableText(event.currentTarget.textContent ?? ""));
                }
            },
            onPaste: (event: React.ClipboardEvent<HTMLElement>) => {
                event.preventDefault();
                const text = normalizeEditableText(event.clipboardData.getData("text/plain"));
                document.execCommand("insertText", false, text);
            },
            onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    cancel();
                    return;
                }

                if (event.key === "Enter") {
                    event.preventDefault();
                    event.stopPropagation();
                    commit();
                    elementRef.current?.blur();
                }
            },
        },
    );
}
