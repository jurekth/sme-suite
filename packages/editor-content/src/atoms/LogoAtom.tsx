import { cn } from '../utils/cn';
import type { LogoSize, LogoType } from './options';

export interface LogoAtomProps {
  text?: string;
  type: LogoType;
  size?: LogoSize;
  showMark?: boolean;
}

const MARK_SIZE_CLASSES = {
  SM: 'size-8 text-xs',
  Base: 'size-9 text-sm',
  LG: 'size-10 text-base',
} satisfies Record<LogoSize, string>;

const TEXT_SIZE_CLASSES = {
  SM: 'text-sm',
  Base: 'text-base',
  LG: 'text-lg',
} satisfies Record<LogoSize, string>;

export const LogoAtom: React.FC<LogoAtomProps> = ({
  text = 'Studio North',
  type = 'Text',
  size = 'Base',
  showMark = true,
}) => {
  const mark = text.trim().charAt(0).toUpperCase() || 'S';

  return (
    <span
      className="inline-flex items-center gap-3"
      data-atom="logo"
      data-logo-type={type}
      data-logo-size={size}
      data-logo-show-mark={showMark}
    >
      {showMark ? (
        <span
          className={cn(
            'flex items-center justify-center rounded-2xl bg-theme-foreground font-semibold text-theme-background',
            MARK_SIZE_CLASSES[size]
          )}
        >
          {mark}
        </span>
      ) : null}
      <span
        className={cn(
          'font-semibold tracking-tight text-theme-foreground',
          TEXT_SIZE_CLASSES[size]
        )}
      >
        {text}
      </span>
    </span>
  );
};

export default LogoAtom;
