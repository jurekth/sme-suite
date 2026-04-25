import { type ReactNode, useEffect, useLayoutEffect } from "react";
import { create } from "zustand";

export interface FloatingWindowPayload {
  title?: ReactNode;
  body?: ReactNode;
  actions?: ReactNode;
  width?: number;
  className?: string;
  contentClassName?: string;
}

export interface FloatingWindowCoordinates {
  top: number;
  left: number;
}

interface FloatingWindowState extends FloatingWindowPayload, FloatingWindowCoordinates {
  owner: string | null;
  isOpen: boolean;
  isPinned: boolean;
  openWindow: (
    config: FloatingWindowPayload &
      Partial<FloatingWindowCoordinates> & {
        owner: string;
        resetPinned?: boolean;
      },
  ) => void;
  setCoordinates: (owner: string, coordinates: FloatingWindowCoordinates) => void;
  closeWindow: (owner: string) => void;
  setPinned: (owner: string, pinned: boolean) => void;
}

interface ResolveFloatingWindowPositionOptions {
  anchorRect: DOMRect;
  width?: number;
  estimatedHeight?: number;
  gap?: number;
}

export interface FloatingWindowControllerOptions extends FloatingWindowPayload {
  owner: string;
  isOpen: boolean;
  getAnchorElement: () => Element | null;
  estimatedHeight?: number;
}

const HIDDEN_POSITION = -9999;
const DEFAULT_WIDTH = 240;
const DEFAULT_ESTIMATED_HEIGHT = 280;
const DEFAULT_GAP = 12;

export const useFloatingWindowStore = create<FloatingWindowState>((set) => ({
  owner: null,
  isOpen: false,
  isPinned: false,
  top: HIDDEN_POSITION,
  left: HIDDEN_POSITION,
  title: null,
  body: null,
  actions: null,
  width: DEFAULT_WIDTH,
  className: "",
  contentClassName: "p-3",
  openWindow: ({ owner, resetPinned = false, ...nextState }) =>
    set((state) => ({
      ...state,
      ...nextState,
      owner,
      isOpen: true,
      isPinned: resetPinned ? false : state.owner === owner ? state.isPinned : false,
    })),
  setCoordinates: (owner, coordinates) =>
    set((state) => {
      if (state.owner !== owner) {
        return state;
      }

      return {
        ...state,
        ...coordinates,
      };
    }),
  closeWindow: (owner) =>
    set((state) => {
      if (state.owner !== owner) {
        return state;
      }

      return {
        ...state,
        isOpen: false,
        isPinned: false,
      };
    }),
  setPinned: (owner, pinned) =>
    set((state) => {
      if (state.owner !== owner) {
        return state;
      }

      return {
        ...state,
        isPinned: pinned,
      };
    }),
}));

export function resolveFloatingWindowPosition({
  anchorRect,
  width = DEFAULT_WIDTH,
  estimatedHeight = DEFAULT_ESTIMATED_HEIGHT,
  gap = DEFAULT_GAP,
}: ResolveFloatingWindowPositionOptions): FloatingWindowCoordinates {
  let left = anchorRect.right + gap;
  let top = anchorRect.top;

  if (left + width > window.innerWidth - gap) {
    left = anchorRect.left - width - gap;
  }

  if (top + estimatedHeight > window.innerHeight - gap) {
    top = window.innerHeight - estimatedHeight - gap;
  }

  return {
    top: Math.max(gap, top),
    left: Math.max(gap, Math.min(left, window.innerWidth - width - gap)),
  };
}

export function useFloatingWindowController({
  owner,
  isOpen,
  getAnchorElement,
  estimatedHeight,
  ...payload
}: FloatingWindowControllerOptions) {
  const isPinned = useFloatingWindowStore(
    (state) => state.owner === owner && state.isPinned,
  );

  useLayoutEffect(() => {
    if (!isOpen) {
      useFloatingWindowStore.getState().closeWindow(owner);
      return;
    }

    const state = useFloatingWindowStore.getState();

    // If already open and pinned for this owner, only update payload
    // so the window stays at the user-dragged position
    if (state.isOpen && state.owner === owner && state.isPinned) {
      state.openWindow({
        owner,
        resetPinned: false,
        ...payload,
      });
      return;
    }

    const anchorElement = getAnchorElement();
    if (!anchorElement) {
      state.closeWindow(owner);
      return;
    }

    const coordinates = resolveFloatingWindowPosition({
      anchorRect: anchorElement.getBoundingClientRect(),
      width: payload.width,
      estimatedHeight,
    });

    state.openWindow({
      owner,
      resetPinned: false,
      ...coordinates,
      ...payload,
    });
  }, [
    owner,
    isOpen,
    getAnchorElement,
    estimatedHeight,
    payload.title,
    payload.body,
    payload.actions,
    payload.width,
    payload.className,
    payload.contentClassName,
  ]);

  useEffect(() => {
    if (!isOpen || isPinned) {
      return;
    }

    let frameId = 0;

    const syncPosition = () => {
      const anchorElement = getAnchorElement();
      if (!anchorElement) {
        useFloatingWindowStore.getState().closeWindow(owner);
        return;
      }

      useFloatingWindowStore.getState().setCoordinates(
        owner,
        resolveFloatingWindowPosition({
          anchorRect: anchorElement.getBoundingClientRect(),
          width: payload.width,
          estimatedHeight,
        }),
      );
    };

    const requestSync = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(syncPosition);
    };

    window.addEventListener("scroll", requestSync, true);
    window.addEventListener("resize", requestSync);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", requestSync, true);
      window.removeEventListener("resize", requestSync);
    };
  }, [owner, isOpen, isPinned, getAnchorElement, estimatedHeight, payload.width]);

  useEffect(() => {
    return () => {
      useFloatingWindowStore.getState().closeWindow(owner);
    };
  }, [owner]);
}

export { DEFAULT_WIDTH as floatingWindowDefaultWidth, HIDDEN_POSITION as floatingWindowHiddenPosition };
