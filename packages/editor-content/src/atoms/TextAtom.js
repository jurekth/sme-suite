import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../utils/cn';
import { getDefaultTextSize, } from './options';
const HEADING_SIZE_CLASSES = {
    lg: 'text-theme-heading-3 tracking-tight leading-[1.2] font-medium font-theme-body',
    xl: 'text-theme-heading-2 tracking-tight leading-[1.05] font-medium font-theme-body',
    '2xl': 'text-theme-heading-1 tracking-tight leading-[1.05] font-medium font-theme-display',
};
const PARAGRAPH_SIZE_CLASSES = {
    SM: 'text-[length:var(--text-theme-sm)]',
    Base: 'text-[length:var(--text-theme-base)]',
    LG: 'text-[length:var(--text-theme-lg)]',
};
const EYEBROW_SIZE_CLASSES = {
    SM: 'text-sm',
    Base: 'text-md',
};
const ALIGN_CLASSES = {
    left: 'text-left',
    center: 'text-center w-full',
    right: 'text-right w-full',
};
export function getTextAtomRenderSpec(props) {
    const { align, pretty = false, className } = props;
    if (props.as === 'heading') {
        const resolvedSize = props.size ?? getDefaultTextSize('heading');
        return {
            element: 'h2',
            className: cn(HEADING_SIZE_CLASSES[resolvedSize], align && ALIGN_CLASSES[align], pretty && 'text-balance', className),
            textType: 'heading',
            textSize: resolvedSize,
        };
    }
    if (props.as === 'eyebrow') {
        const resolvedSize = props.size ?? getDefaultTextSize('eyebrow');
        return {
            element: 'p',
            className: cn('m-0 font-medium', EYEBROW_SIZE_CLASSES[resolvedSize], align && ALIGN_CLASSES[align], className),
            textType: 'eyebrow',
            textSize: resolvedSize,
        };
    }
    const resolvedSize = props.size ?? getDefaultTextSize('paragraph');
    return {
        element: 'p',
        className: cn('m-0 text-theme-muted-foreground', PARAGRAPH_SIZE_CLASSES[resolvedSize], align && ALIGN_CLASSES[align], pretty && 'text-pretty', className),
        textType: 'paragraph',
        textSize: resolvedSize,
    };
}
export const TextAtom = (props) => {
    const spec = getTextAtomRenderSpec(props);
    const Element = spec.element;
    return (_jsx(Element, { className: spec.className, "data-atom": "text", "data-text-type": spec.textType, "data-text-size": spec.textSize, children: props.content }));
};
export default TextAtom;
