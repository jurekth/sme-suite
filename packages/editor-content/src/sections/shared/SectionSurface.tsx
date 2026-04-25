import React from 'react';
import { cn } from '../../utils/cn';
import {
  getSectionSpacingStyle,
  type SectionSpacingPreset,
} from './section-spacing';

type SectionSurfaceElement = 'article' | 'div' | 'header' | 'main' | 'section';

export interface SectionSurfaceProps
  extends React.HTMLAttributes<HTMLElement> {
  as?: SectionSurfaceElement;
  sectionSpacing?: SectionSpacingPreset;
}

export const SectionSurface: React.FC<SectionSurfaceProps> = ({
  as = 'section',
  sectionSpacing,
  className,
  style,
  children,
  ...props
}) => {
  return React.createElement(
    as,
    {
      ...props,
      className: cn(className),
      style: {
        ...getSectionSpacingStyle(sectionSpacing),
        ...style,
      },
    },
    children,
  );
};

export default SectionSurface;
