import { useEffect, useState, type ReactNode } from "react";

import type { AtomPropsOf, AtomType } from "@sme-suite/editor-content";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PropertyFieldRenderer } from "../property-field-renderer";
import type { PropField } from "../../../lib/types";
import type { AtomEditorProps, AtomPropValue, AtomPropsPatch } from "./types";

interface AtomEditorSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}

export function AtomEditorSection({
    title,
    description,
    children,
    className,
}: AtomEditorSectionProps) {
    return (
        <section className={cn("space-y-3 border-b border-neutral-200 px-4 py-4 last:border-b-0", className)}>
            <div className="space-y-1">
                <h3 className="text-sm font-semibold text-neutral-950">{title}</h3>
                {description ? (
                    <p className="text-xs leading-relaxed text-neutral-500">{description}</p>
                ) : null}
            </div>
            <div>{children}</div>
        </section>
    );
}

interface AtomEditorFieldListProps<TAtomType extends AtomType>
    extends Pick<AtomEditorProps<TAtomType>, "node" | "updateProp" | "updateProps"> {
    fields: ReadonlyArray<PropField<Extract<keyof AtomPropsOf<TAtomType>, string>>>;
}

export function AtomEditorFieldList<TAtomType extends AtomType>({
    node,
    fields,
    updateProp,
    updateProps,
}: AtomEditorFieldListProps<TAtomType>) {
    return (
        <div>
            {fields.map((field) => (
                <PropertyFieldRenderer
                    key={field.key}
                    field={field}
                    value={(node.props as Record<string, unknown>)[field.key]}
                    onChange={(value) => updateProp(field.key, value as AtomPropValue<TAtomType, typeof field.key>)}
                    onMultiChange={(patch) => updateProps(patch as AtomPropsPatch<TAtomType>)}
                />
            ))}
        </div>
    );
}

interface LabeledTextareaProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    rows?: number;
}

export function LabeledTextarea({
    label,
    value,
    onChange,
    placeholder,
    rows = 4,
}: LabeledTextareaProps) {
    const [localValue, setLocalValue] = useState(value);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    const commit = () => {
        if (localValue !== value) {
            onChange(localValue);
        }
    };

    return (
        <div className="mb-3 space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">{label}</label>
            <Textarea
                rows={rows}
                value={localValue}
                placeholder={placeholder}
                className="min-h-24 resize-y text-xs"
                onChange={(event) => setLocalValue(event.target.value)}
                onBlur={commit}
            />
        </div>
    );
}
