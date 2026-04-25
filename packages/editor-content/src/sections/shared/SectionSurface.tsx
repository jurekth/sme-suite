import React from 'react';
import { cn } from '../../utils/cn';
import {
  getSectionSpacingStyle,
  type SectionSpacingPreset,
} from './section-spacing';

type SectionSurfaceElement = 'article' | 'div' | 'footer' | 'header' | 'main' | 'section';
type SectionSurfaceContentElement = 'article' | 'div' | 'main' | 'nav' | 'section';

export const SECTION_CONTENT_WIDTHS = {
  none: '',
  full: 'max-w-none',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
} as const;

export type SectionContentWidth = keyof typeof SECTION_CONTENT_WIDTHS;

export interface SectionSurfaceBaseProps {
  fullHeight?: boolean;
  backgroundImage?: string;
  sectionSpacing?: SectionSpacingPreset;
  paddingTop?: number;
  paddingBottom?: number;
}

export interface SectionSurfaceProps
  extends React.HTMLAttributes<HTMLElement>,
  SectionSurfaceBaseProps {
  as?: SectionSurfaceElement;
  contentAs?: SectionSurfaceContentElement;
  contentWidth?: SectionContentWidth;
  contentClassName?: string;
  contentProps?: React.HTMLAttributes<HTMLElement>;
  backgroundImageOverlay?: string;
  horizontalPadding?: boolean;
}

export const SectionSurface: React.FC<SectionSurfaceProps> = ({
  as = 'section',
  contentAs = 'div',
  contentWidth = '7xl',
  contentClassName,
  contentProps,
  fullHeight,
  backgroundImage,
  backgroundImageOverlay,
  sectionSpacing,
  paddingTop,
  paddingBottom,
  horizontalPadding = true,
  className,
  style,
  children,
  ...props
}) => {
  const backgroundStyle = backgroundImage
    ? {
      backgroundImage: backgroundImageOverlay
        ? `${backgroundImageOverlay}, url(${backgroundImage})`
        : `url(${backgroundImage})`,
      backgroundPosition: 'center',
      backgroundSize: 'cover',
    }
    : undefined;

  const paddingStyle = {
    ...(paddingTop !== undefined ? { paddingTop } : {}),
    ...(paddingBottom !== undefined ? { paddingBottom } : {}),
  };

  const root = React.createElement(
    as,
    {
      ...props,
      className: cn(
        'relative isolate w-full',
        horizontalPadding && 'px-6 lg:px-8',
        fullHeight && 'min-h-screen',
        className,
      ),
      style: {
        ...getSectionSpacingStyle(sectionSpacing),
        ...backgroundStyle,
        ...paddingStyle,
        ...style,
      },
    },
    contentWidth === 'none'
      ? children
      : React.createElement(
        contentAs,
        {
          ...contentProps,
          className: cn(
            'mx-auto w-full',
            SECTION_CONTENT_WIDTHS[contentWidth],
            contentClassName,
            contentProps?.className,
          ),
        },
        children,
      ),
  );

  return root;
};

export default SectionSurface;
