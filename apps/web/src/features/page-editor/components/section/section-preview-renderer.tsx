import React, { useRef, useState, useLayoutEffect } from 'react';
import { getRegistryEntry, type SectionVariantId } from '@sme-suite/editor-content';
import { useLingui } from '@lingui/react/macro';

const SCALE = 0.25;

interface SectionPreviewRendererProps {
    variantId: SectionVariantId;
    className?: string;
}

export const SectionPreviewRenderer: React.FC<SectionPreviewRendererProps> = ({
    variantId,
    className,
}) => {
    const { t } = useLingui();
    const entry = getRegistryEntry(variantId);
    const innerRef = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState<number | null>(null);

    useLayoutEffect(() => {
        const el = innerRef.current;
        if (el) {
            setHeight(el.scrollHeight * SCALE);
        }
    });

    if (!entry) {
        return (
            <div className={className}>
                <p className="text-sm text-muted-foreground">{t`Unknown section: ${variantId}`}</p>
            </div>
        );
    }

    const SectionComponent = entry.component;

    return (
        <div
            className={className ?? "w-full overflow-hidden"}
            style={height != null ? { height } : undefined}
        >
            <div
                ref={innerRef}
                className="origin-top-left"
                style={{ transform: `scale(${SCALE})`, width: `${1 / SCALE * 100}%`, height: 'fit-content' }}
            >
                <SectionComponent {...entry.defaultProps} />
            </div>
        </div>
    );
};