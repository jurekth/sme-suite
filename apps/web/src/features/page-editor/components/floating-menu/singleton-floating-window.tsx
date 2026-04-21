import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import {
  floatingWindowDefaultWidth,
  floatingWindowHiddenPosition,
  useFloatingWindowStore,
} from "@f/page-editor/hooks/use-floating-window";

const WINDOW_GAP = 12;
const WINDOW_TRANSITION =
  "top 280ms cubic-bezier(0.22, 1, 0.36, 1), left 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease, transform 180ms ease";

interface DragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  startTop: number;
  startLeft: number;
}

export function SingletonFloatingWindow() {
  const owner = useFloatingWindowStore((state) => state.owner);
  const isOpen = useFloatingWindowStore((state) => state.isOpen);
  const isPinned = useFloatingWindowStore((state) => state.isPinned);
  const top = useFloatingWindowStore((state) => state.top);
  const left = useFloatingWindowStore((state) => state.left);
  const width = useFloatingWindowStore((state) => state.width);
  const title = useFloatingWindowStore((state) => state.title);
  const body = useFloatingWindowStore((state) => state.body);
  const actions = useFloatingWindowStore((state) => state.actions);
  const className = useFloatingWindowStore((state) => state.className);
  const contentClassName = useFloatingWindowStore((state) => state.contentClassName);
  const setCoordinates = useFloatingWindowStore((state) => state.setCoordinates);
  const setPinned = useFloatingWindowStore((state) => state.setPinned);

  const windowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    startTop: 0,
    startLeft: 0,
  });
  const positionRef = useRef({ top, left });

  useEffect(() => {
    positionRef.current = { top, left };
  }, [top, left]);

  useLayoutEffect(() => {
    if (!owner || !isOpen || !windowRef.current || dragRef.current.isDragging || isPinned) {
      return;
    }

    const rect = windowRef.current.getBoundingClientRect();
    const nextTop = Math.max(
      WINDOW_GAP,
      Math.min(top, window.innerHeight - rect.height - WINDOW_GAP),
    );
    const nextLeft = Math.max(
      WINDOW_GAP,
      Math.min(left, window.innerWidth - rect.width - WINDOW_GAP),
    );

    if (nextTop !== top || nextLeft !== left) {
      setCoordinates(owner, { top: nextTop, left: nextLeft });
    }
  }, [owner, isOpen, isPinned, top, left, title, body, actions, setCoordinates]);

  const handleDragMove = useCallback(
    (event: MouseEvent) => {
      if (!dragRef.current.isDragging || !windowRef.current) {
        return;
      }

      const deltaX = event.clientX - dragRef.current.startX;
      const deltaY = event.clientY - dragRef.current.startY;
      const nodeWidth = windowRef.current.offsetWidth || width || floatingWindowDefaultWidth;

      const nextLeft = Math.max(
        WINDOW_GAP,
        Math.min(
          dragRef.current.startLeft + deltaX,
          window.innerWidth - nodeWidth - WINDOW_GAP,
        ),
      );
      const nextTop = Math.max(WINDOW_GAP, dragRef.current.startTop + deltaY);

      positionRef.current = { top: nextTop, left: nextLeft };
      windowRef.current.style.top = `${nextTop}px`;
      windowRef.current.style.left = `${nextLeft}px`;
    },
    [width],
  );

  const handleDragEnd = useCallback(() => {
    if (!windowRef.current) {
      return;
    }

    dragRef.current.isDragging = false;
    windowRef.current.style.willChange = "auto";
    //windowRef.current.style.transition = WINDOW_TRANSITION;

    if (owner) {
      setCoordinates(owner, positionRef.current);
      setPinned(owner, true);
    }

    document.removeEventListener("mousemove", handleDragMove);
    document.removeEventListener("mouseup", handleDragEnd);
  }, [handleDragMove, owner, setCoordinates, setPinned]);

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleDragMove);
      document.removeEventListener("mouseup", handleDragEnd);
    };
  }, [handleDragMove, handleDragEnd]);

  const handleDragStart = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();

      if (!windowRef.current) {
        return;
      }

      const rect = windowRef.current.getBoundingClientRect();
      positionRef.current = { top: rect.top, left: rect.left };
      dragRef.current = {
        isDragging: true,
        startX: event.clientX,
        startY: event.clientY,
        startTop: rect.top,
        startLeft: rect.left,
      };

      windowRef.current.style.willChange = "top, left";
      windowRef.current.style.transition = "none";

      document.addEventListener("mousemove", handleDragMove);
      document.addEventListener("mouseup", handleDragEnd);
    },
    [handleDragEnd, handleDragMove],
  );

  return createPortal(
    <div
      ref={windowRef}
      className={cn(
        "fixed z-300 rounded-xl border bg-popover shadow-lg",
        className,
      )}
      style={{
        top: top ?? floatingWindowHiddenPosition,
        left: left ?? floatingWindowHiddenPosition,
        width: width ?? floatingWindowDefaultWidth,
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? "auto" : "none",
        transform: isOpen ? "scale(1) translateY(0)" : "scale(0.95) translateY(10px)",
        transition: "none"
      }}
      onClick={(event) => event.stopPropagation()}
    >
      {(title || actions) && (
        <>
          <div
            className="flex cursor-grab items-center justify-between px-3 py-2.5 active:cursor-grabbing select-none"
            onMouseDown={handleDragStart}
          >
            <div className="min-w-0 flex-1">{title}</div>
            {actions ? <div className="ml-2 flex items-center gap-0.5">{actions}</div> : null}
          </div>
          <div className="mx-3 h-px bg-border" />
        </>
      )}

      <div className={cn("space-y-4 p-3", contentClassName)}>{body}</div>
    </div>,
    document.body,
  );
}
