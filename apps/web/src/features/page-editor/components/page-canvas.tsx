/**
 * PageCanvas - Themed Container for the Builder Preview
 * 
 * This component serves as the isolation boundary between the builder UI
 * and the user's themed content. It uses the useThemeRef hook to apply
 * CSS custom properties from the Branding state, ensuring that:
 * 
 * 1. All child components (sections/atoms) automatically inherit theme colors
 * 2. Theme changes are reflected instantly via CSS variables
 * 3. The builder UI (sidebars, toolbars) remains unaffected by user themes
 * 
 * Architecture:
 * - Wraps the PageRenderer
 * - Uses useThemeRef callback ref to apply CSS variables
 * - Children use Tailwind theme-* classes (bg-theme-primary, text-theme-foreground, etc.)
 */

import React, { type ReactNode } from 'react';
import { useThemeRef, THEME_VARS } from '@f/page-editor/hooks/use-theme-ref';
import { cn } from '@/lib/utils';

interface PageCanvasProps {
  children: ReactNode;
  className?: string;
  /** Enable responsive preview mode (desktop/tablet/mobile) */
  viewportMode?: 'desktop' | 'tablet' | 'mobile';
}

/**
 * Viewport width mappings for responsive preview
 */
const VIEWPORT_WIDTHS = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
} as const;

/**
 * PageCanvas: The root container for themed page content.
 * 
 * All sections and atoms rendered within this container will inherit
 * the brand CSS variables via the useThemeRef hook, ensuring consistent theming.
 */
export const PageCanvas: React.FC<PageCanvasProps> = ({
  children,
  className,
  viewportMode = 'desktop',
}) => {
  // Callback ref that applies branding CSS variables to the element
  const themeRef = useThemeRef();

  return (
    <div
      ref={themeRef}
      className={cn(
        // Base container styling
        'page-canvas-root',
        // Theme colors via Tailwind theme-* classes
        'bg-theme-background text-theme-foreground',
        // Font styling via CSS variable
        'font-[var(--font-theme-body)]',
        // Transition for smooth theme changes
        'transition-colors duration-200',
        // Allow positioned children to overflow (for section toolbars)
        'overflow-visible',
        // Viewport sizing for responsive preview
        viewportMode !== 'desktop' && 'mx-auto',
        className
      )}
      style={{
        // Font size from theme
        fontSize: `var(${THEME_VARS.textBase})`,
        // Viewport sizing for responsive preview
        width: VIEWPORT_WIDTHS[viewportMode],
        maxWidth: '100%',
        // Ensure proper box model
        minHeight: '100%',
      }}
      // Data attributes for debugging and potential CSS targeting
      data-canvas-root="true"
      data-viewport={viewportMode}
    >
      {children}
    </div>
  );
};

/**
 * PageCanvasFrame: A styled frame that wraps PageCanvas for the editor view.
 * 
 * Provides the visual "page frame" appearance with shadow and border,
 * while keeping the theme isolated inside.
 */
interface PageCanvasFrameProps extends PageCanvasProps {
  /** Show page dimensions indicator */
  showDimensions?: boolean;
}

export const PageCanvasFrame: React.FC<PageCanvasFrameProps> = ({
  children,
  viewportMode = 'desktop',
  showDimensions = false,
  className,
}) => {
  return (
    <div className="relative">
      {/* Dimensions indicator */}
      {showDimensions && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-muted-foreground bg-background/80 px-2 py-0.5 rounded-sm border">
          {VIEWPORT_WIDTHS[viewportMode]}
        </div>
      )}

      {/* The frame wrapper - uses builder UI styling */}
      <div
        className={cn(
          'bg-background shadow-sm border rounded-sm',
          'ring-1 ring-border/50',
          'transition-[width] duration-300',
          viewportMode !== 'desktop' && 'mx-auto',
          className
        )}
        style={{
          width: VIEWPORT_WIDTHS[viewportMode],
          maxWidth: '100%',
          minHeight: '600px',
        }}
      >
        {/* The themed canvas inside the frame */}
        <PageCanvas viewportMode={viewportMode}>
          {children}
        </PageCanvas>
      </div>
    </div>
  );
};

export default PageCanvas;
