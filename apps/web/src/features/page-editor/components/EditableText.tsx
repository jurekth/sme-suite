/**
 * EditableText - Inline Content Editable Wrapper
 *
 * Wraps TextAtom to enable inline editing with contentEditable.
 * - Double-click to enter edit mode
 * - Escape to cancel, Enter (on single-line) or blur to save
 * - Preserves all TextAtom styling during edit
 */

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  type KeyboardEvent,
  type FocusEvent,
} from 'react';
import { cn } from '@/lib/utils';
import {
  TextAtom,
  setLocalizedValue,
  type LocalizedPropValue,
  type TextAtomProps,
} from '@sme-suite/editor-content';
import { useBuilderStore } from '@f/page-editor/lib/store';
import { useContentLocale } from '../lib/content-locale-context';

interface EditableTextProps extends TextAtomProps {
  /** Node ID for updating the store */
  nodeId: string;
  /** Whether this node is currently selected */
  isSelected: boolean;
  /** Callback when edit mode changes */
  onEditModeChange?: (isEditing: boolean) => void;
  /** Original store value, used to preserve localized wrappers */
  rawContent?: LocalizedPropValue;
}

export const EditableText: React.FC<EditableTextProps> = ({
  nodeId,
  isSelected,
  onEditModeChange,
  rawContent,
  content,
  as = 'paragraph',
  size,
  align,
  pretty,
  className,
}) => {
  const { currentLocale, defaultLocale } = useContentLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(content);
  const editableRef = useRef<HTMLDivElement>(null);
  const isInternalAction = useRef(false);

  // Sync editValue when content prop changes externally
  useEffect(() => {
    if (!isEditing) {
      setEditValue(content);
    }
  }, [content, isEditing]);

  // Focus and select all text when entering edit mode
  useEffect(() => {
    if (isEditing && editableRef.current) {
      // Set the text content directly to avoid React DOM conflicts
      editableRef.current.textContent = editValue;
      editableRef.current.focus();
      // Select all text
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editableRef.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [isEditing, editValue]);

  // Notify parent of edit mode changes
  useEffect(() => {
    onEditModeChange?.(isEditing);
  }, [isEditing, onEditModeChange]);

  const enterEditMode = useCallback(() => {
    setIsEditing(true);
    setEditValue(content);
  }, [content]);

  const saveAndExit = useCallback(() => {
    if (!editableRef.current) return;

    const newContent = editableRef.current.textContent || '';
    
    // Clear the DOM content before React re-renders to prevent orphaned text nodes
    editableRef.current.textContent = '';

    // Only update if content actually changed
    if (newContent !== content) {
      const shouldPromoteToLocalized =
        currentLocale !== defaultLocale ||
        (typeof rawContent !== 'string' && typeof rawContent !== 'undefined');

      useBuilderStore.getState().updateSettings(nodeId, {
        content: shouldPromoteToLocalized
          ? setLocalizedValue(rawContent, currentLocale, newContent, defaultLocale)
          : newContent,
      });
    }

    setIsEditing(false);
  }, [nodeId, content, currentLocale, defaultLocale, rawContent]);

  const cancelEdit = useCallback(() => {
    // Clear the DOM content before React re-renders to prevent orphaned text nodes
    if (editableRef.current) {
      editableRef.current.textContent = '';
    }
    setIsEditing(false);
  }, []);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      enterEditMode();
    },
    [enterEditMode]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      // Prevent event bubbling during edit
      e.stopPropagation();

      if (e.key === 'Escape') {
        e.preventDefault();
        cancelEdit();
        return;
      }

      // Enter key handling
      if (e.key === 'Enter') {
        // For headings and eyebrows, save on Enter (no newlines allowed)
        if (as === 'heading' || as === 'eyebrow') {
          e.preventDefault();
          saveAndExit();
          return;
        }
        
        // For paragraphs, allow newlines
        // Mark that this is an internal action so blur doesn't trigger save
        isInternalAction.current = true;
        // Reset the flag after a short delay
        setTimeout(() => {
          isInternalAction.current = false;
        }, 100);
      }
    },
    [as, cancelEdit, saveAndExit]
  );

  const handleBlur = useCallback(
    (e: FocusEvent<HTMLDivElement>) => {
      // If this blur was triggered by an internal action (like Enter for newline), ignore it
      if (isInternalAction.current) {
        // Refocus the element
        editableRef.current?.focus();
        return;
      }
      
      // Check if focus is moving to another element within the same editable
      const relatedTarget = e.relatedTarget as HTMLElement | null;
      
      // If focus is moving to an element inside the editable, don't save
      if (relatedTarget && editableRef.current?.contains(relatedTarget)) {
        return;
      }
      
      // Only save on blur if we're still in edit mode
      if (isEditing) {
        saveAndExit();
      }
    },
    [isEditing, saveAndExit]
  );

  // When editing, render contentEditable div styled like the TextAtom
  const isHeadingType = as === 'heading';
  const isEyebrow = as === 'eyebrow';
  const isParagraph = as === 'paragraph';

  // Determine size classes based on as type and size prop
  const getSizeClasses = () => {
    if (isHeadingType) {
      switch (size) {
        case '3XL': return 'leading-[1.15] tracking-tight font-medium';
        case '2XL': return 'leading-[1.15] tracking-tight font-medium';
        case 'XL': return 'leading-[1.15] tracking-tight font-medium';
        case 'L':
        default: return 'leading-[1.15] tracking-tight font-medium';
      }
    }
    if (isEyebrow) {
      return 'uppercase leading-normal tracking-widest font-medium';
    }
    // Paragraph
    return 'leading-relaxed tracking-normal font-normal';
  };

  // Use key on the Fragment to force React to completely unmount/remount
  // when switching between editing and display modes. This prevents DOM
  // contamination from contentEditable text manipulation.
  if (isEditing) {
    return (
      <div
        key="editing"
        ref={editableRef}
        contentEditable
        suppressContentEditableWarning
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        data-editing="true"
        data-atom="text"
        data-text-type={as}
        data-text-size={size}
        className={cn(
          // Match TextAtom styles
          'm-0',
          getSizeClasses(),
          // Alignment
          align === 'left' && 'text-left',
          align === 'center' && 'text-center',
          align === 'right' && 'text-right',
          // Color - determined by element type
          isHeadingType && 'text-theme-foreground',
          (isParagraph || isEyebrow) && 'text-theme-muted-foreground',
          // Text-pretty for balanced text wrapping
          pretty && 'text-pretty',
          // Edit mode styles
          'outline-none',
          'ring-2 ring-blue-500 ring-offset-2 ring-offset-background rounded-sm',
          // Cursor
          'cursor-text',
          className
        )}
        style={{
          fontFamily: (isHeadingType || isEyebrow)
            ? 'var(--font-theme-heading)'
            : 'var(--font-theme-body)',
          fontSize: getSizeCssVar(as, size),
          textTransform: isEyebrow ? 'uppercase' : undefined,
          // Ensure min-width for empty content
          minWidth: '1em',
          // Prevent word wrapping issues during editing
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      />
    );
  }

  // When not editing, render the normal TextAtom
  return (
    <div key="display" onDoubleClick={handleDoubleClick} className="cursor-text">
      <TextAtom
        content={content}
        as={as}
        size={size}
        align={align}
        pretty={pretty}
        className={className}
      />
    </div>
  );
};

/**
 * Get the CSS variable for font size based on type and size
 */
function getSizeCssVar(as: TextAtomProps['as'], size?: string): string {
  if (as === 'heading') {
    switch (size) {
      case '3XL': return 'var(--text-theme-7xl)';
      case '2XL': return 'var(--text-theme-6xl)';
      case 'XL': return 'var(--text-theme-5xl)';
      case 'L':
      default: return 'var(--text-theme-3xl)';
    }
  }
  if (as === 'eyebrow') {
    return size === 'Base' ? 'var(--text-theme-sm)' : 'var(--text-theme-xs)';
  }
  // Paragraph
  switch (size) {
    case 'LG': return 'var(--text-theme-lg)';
    case 'SM': return 'var(--text-theme-sm)';
    case 'Base':
    default: return 'var(--text-theme-base)';
  }
}

export default EditableText;
