/**
 * TextAtom - Themed Text Component
 *
 * Modern, elegant typography with explicit size control.
 * Text sizes are computed from the type scale CSS variables.
 * NO inline styles for colors - everything via CSS variables.
 * 
 * Architecture:
 * - `as` determines semantic element type (heading or paragraph)
 * - `size` controls the visual size independently
 * - Headings: L, XL, 2XL, 3XL (maps to 3xl, 5xl, 6xl, 7xl type scale)
 * - Paragraphs: SM, Base, LG (maps to sm, base, lg type scale)
 * - Eyebrow: Special style for labels (sm uppercase)
 */

import { cn } from '../utils/cn';

export type LogoSize = 'SM' | 'Base' | 'LG';

export type LogoType = 'Text';

export interface LogoAtomProps {
    text?: string;
    type: LogoType;
    size?: LogoSize;
}

const LOGO_TEXT_STYLES = {
    SM: "text-theme-sm font-theme-heading font-medium tracking-tight leading-[1.15] text-theme-foreground",
    Base: "text-theme-base font-theme-heading font-medium tracking-tight leading-[1.15] text-theme-foreground",
    LG: "text-theme-lg font-theme-heading font-medium tracking-tight leading-[1.15] text-theme-foreground",
}

export const LogoAtom: React.FC<LogoAtomProps> = ({
    text,
    type = 'Text',
    size = 'Base',
}) => {
    const typeStyles = LOGO_TEXT_STYLES[size];

    return (
        <span
            className={cn(
                typeStyles
            )}
            style={{
                fontFamily: 'var(--font-theme-heading)',
            }}
            data-atom="logo"
            data-logo-type={type}
            data-logo-size={size}
        >
            {text}
        </span>
    );
};

export default LogoAtom;
