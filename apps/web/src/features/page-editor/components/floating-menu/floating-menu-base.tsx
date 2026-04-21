import { cn } from "@sme-suite/editor-content";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface MenuPosition {
    top: number;
    left: number;
}

interface DragState {
    isDragging: boolean;
    startX: number;
    startY: number;
    startTop: number;
    startLeft: number;
}

export interface FloatingMenuProps {
    open: boolean;
    getAnchorElement: () => Element | null;
    title?: React.ReactNode;
    actions?: React.ReactNode;
    children: React.ReactNode;
    width?: number;
    className?: string;
    contentClassName?: string;
    resetKey?: string | number | null;
}

export const FloatingMenu: React.FC<FloatingMenuProps> = ({
    open,
    getAnchorElement,
    title,
    actions,
    children,
    width = 240,
    className,
    contentClassName,
    resetKey,
}) => {
    const [position, setPosition] = useState<MenuPosition | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [hasBeenDragged, setHasBeenDragged] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<DragState>({
        isDragging: false,
        startX: 0,
        startY: 0,
        startTop: 0,
        startLeft: 0,
    });
    const positionRef = useRef<{ top: number; left: number }>({ top: 0, left: 0 });

    const calculateInitialPosition = useCallback(() => {
        if (!open || !menuRef.current) {
            setIsVisible(false);
            // DO NOT setPosition(null) here anymore. 
            // We want it to remember its last position so it can animate back out 
            // or glide to the next one seamlessly.
            return;
        }

        const anchorElement = getAnchorElement();
        if (!anchorElement) {
            setIsVisible(false);
            return;
        }

        const rect = anchorElement.getBoundingClientRect();
        const menuRect = menuRef.current.getBoundingClientRect();
        const menuWidth = menuRect.width || width;
        const menuHeight = menuRect.height || 240;
        const gap = 12;

        let top = rect.top;
        let left = rect.right + gap;

        if (left + menuWidth > window.innerWidth - gap) {
            left = rect.left - menuWidth - gap;
        }

        if (top + menuHeight > window.innerHeight - gap) {
            top = window.innerHeight - menuHeight - gap;
        }

        left = Math.max(gap, Math.min(left, window.innerWidth - menuWidth - gap));
        top = Math.max(gap, top);

        positionRef.current = { top, left };
        setPosition({ top, left });
        setIsVisible(true);

        // Restore transition if it was removed by dragging
        if (menuRef.current && !dragRef.current.isDragging) {
            menuRef.current.style.transition = 'top 0.3s ease, left 0.3s ease, opacity 0.2s ease, transform 0.2s ease';
        }
    }, [getAnchorElement, open, width]);

    useEffect(() => {
        dragRef.current.isDragging = false;
        setHasBeenDragged(false);
        // Force recalculation when a new element is selected
        if (open) calculateInitialPosition();
    }, [resetKey, open, calculateInitialPosition]);

    useLayoutEffect(() => {
        if (!open) {
            setIsVisible(false);
            return;
        }
        const frameId = window.requestAnimationFrame(calculateInitialPosition);
        return () => window.cancelAnimationFrame(frameId);
    }, [calculateInitialPosition, open, resetKey]);

    useEffect(() => {
        if (!open || hasBeenDragged) return;
        const handleUpdate = () => window.requestAnimationFrame(calculateInitialPosition);
        window.addEventListener('scroll', handleUpdate, true);
        window.addEventListener('resize', handleUpdate);

        return () => {
            window.removeEventListener('scroll', handleUpdate, true);
            window.removeEventListener('resize', handleUpdate);
        };
    }, [calculateInitialPosition, hasBeenDragged, open]);

    const handleDragMove = useCallback((e: MouseEvent) => {
        if (!dragRef.current.isDragging || !menuRef.current) return;

        const deltaX = e.clientX - dragRef.current.startX;
        const deltaY = e.clientY - dragRef.current.startY;
        const menuWidth = menuRef.current.offsetWidth || width;
        const gap = 8;

        let newLeft = dragRef.current.startLeft + deltaX;
        let newTop = dragRef.current.startTop + deltaY;

        newLeft = Math.max(gap, Math.min(newLeft, window.innerWidth - menuWidth - gap));
        newTop = Math.max(gap, newTop);

        positionRef.current = { top: newTop, left: newLeft };
        menuRef.current.style.top = `${newTop}px`;
        menuRef.current.style.left = `${newLeft}px`;
    }, [width]);

    const handleDragEnd = useCallback(() => {
        if (!menuRef.current) return;

        dragRef.current.isDragging = false;
        menuRef.current.style.willChange = 'auto';

        // Restore transitions after dragging finishes
        menuRef.current.style.transition = 'top 0.3s ease, left 0.3s ease, opacity 0.2s ease, transform 0.2s ease';

        setPosition({
            top: positionRef.current.top,
            left: positionRef.current.left,
        });
        setHasBeenDragged(true);

        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
    }, [handleDragMove]);

    const handleDragStart = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        if (!menuRef.current) return;

        const rect = menuRef.current.getBoundingClientRect();
        positionRef.current = { top: rect.top, left: rect.left };

        dragRef.current = {
            isDragging: true,
            startX: e.clientX,
            startY: e.clientY,
            startTop: rect.top,
            startLeft: rect.left,
        };

        menuRef.current.style.willChange = 'transform';
        menuRef.current.style.transition = 'none'; // Pause transition for 1:1 dragging

        document.addEventListener('mousemove', handleDragMove);
        document.addEventListener('mouseup', handleDragEnd);
    }, [handleDragEnd, handleDragMove]);

    // KEY CHANGE: Never return null. 
    // If it's not mounted yet, render it hidden.
    const menuContent = (
        <div
            ref={menuRef}
            className={cn(
                'fixed z-[100] bg-popover border rounded-xl shadow-lg',
                // Add a default transition class just in case inline styles reset
                'transition-all duration-300 ease-out',
                className,
            )}
            style={{
                top: position?.top ?? -1000, // Spawn offscreen initially
                left: position?.left ?? -1000,
                width,
                // Control visibility with opacity and pointer events instead of unmounting
                opacity: isVisible && open ? 1 : 0,
                pointerEvents: isVisible && open ? 'auto' : 'none',
                transform: isVisible && open ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(10px)',
            }}
            onClick={(e) => e.stopPropagation()}
        >
            {(title || actions) && (
                <>
                    <div
                        className="flex items-center justify-between px-3 py-2.5 cursor-grab active:cursor-grabbing select-none"
                        onMouseDown={handleDragStart}
                    >
                        <div className="min-w-0 flex-1">
                            {title}
                        </div>
                        {actions ? (
                            <div className="ml-2 flex items-center gap-0.5">
                                {actions}
                            </div>
                        ) : null}
                    </div>

                    <div className="mx-3 h-px bg-border" />
                </>
            )}

            <div className={cn('p-3 space-y-4', contentClassName)}>
                {children}
            </div>
        </div>
    );

    return createPortal(menuContent, document.body);
};