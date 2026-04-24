import { cn } from '../utils/cn';

export type LogoSize = 'SM' | 'Base' | 'LG';
export type LogoType = 'Text';

export interface LogoAtomProps {
  text?: string;
  type: LogoType;
  size?: LogoSize;
}

const SIZE_CLASSES = {
  SM: 'text-sm',
  Base: 'text-base',
  LG: 'text-lg',
} as const;

export const LogoAtom: React.FC<LogoAtomProps> = ({
  text = 'Studio North',
  type = 'Text',
  size = 'Base',
}) => {
  return (
    <span
      className={cn(
        'inline-flex font-semibold tracking-tight text-gray-900',
        SIZE_CLASSES[size]
      )}
      data-atom="logo"
      data-logo-type={type}
      data-logo-size={size}
    >
      {text}
    </span>
  );
};

export default LogoAtom;
