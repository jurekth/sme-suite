import { DraggableBlockPlugin_EXPERIMENTAL } from "@lexical/react/LexicalDraggableBlockPlugin";
import { GripVertical } from "lucide-react";
import { useCallback, useRef } from "react";

interface RichTextEditorDraggableBlocksProps {
  anchorElem: HTMLElement;
}

export function RichTextEditorDraggableBlocks({
  anchorElem,
}: RichTextEditorDraggableBlocksProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const targetLineRef = useRef<HTMLDivElement>(null);
  const isOnMenu = useCallback(
    (element: HTMLElement) => Boolean(menuRef.current?.contains(element)),
    [],
  );

  return (
    <DraggableBlockPlugin_EXPERIMENTAL
      anchorElem={anchorElem}
      menuRef={menuRef}
      targetLineRef={targetLineRef}
      menuComponent={
        <div
          ref={menuRef}
          className="absolute left-0 top-0 z-20 hidden size-8 cursor-grab items-center justify-center rounded-md border bg-background text-muted-foreground opacity-0 shadow-sm transition-colors hover:bg-accent hover:text-foreground active:cursor-grabbing"
          title="Drag block"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </div>
      }
      targetLineComponent={
        <div
          ref={targetLineRef}
          className="pointer-events-none absolute left-0 top-0 z-10 h-1 rounded-full bg-primary opacity-0"
        />
      }
      isOnMenu={isOnMenu}
    />
  );
}
