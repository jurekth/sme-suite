import { useCallback, useMemo, useState, type ReactNode } from "react";
import { FloatingMenu, type FloatingMenuProps } from "./floating-menu-base";

export interface Screen<P = Record<string, unknown>> {
    id: string;
    title: string;
    props?: P;
}

export interface Nav {
    current: Screen;
    canGoBack: boolean;
    push: (screen: Screen) => void;
    pop: () => void;
    reset: (screen: Screen) => void;
}

export function useNav(initialScreen: Screen): Nav {
    const [stack, setStack] = useState<Screen[]>([initialScreen]);
    const push = useCallback((screen: Screen) => {
        setStack((s) => [...s, screen]);
    }, []);
    const pop = useCallback(() => {
        setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
    }, []);
    const reset = useCallback((screen: Screen) => {
        setStack([screen]);
    }, []);

    return useMemo(() => ({
        current: stack[stack.length - 1] ?? initialScreen,
        canGoBack: stack.length > 1,
        push,
        pop,
        reset,
    }), [initialScreen, pop, push, reset, stack]);
}

// ---------------------------------------------------------------------------
// Navigator
// ---------------------------------------------------------------------------

interface NavigatorProps extends Omit<FloatingMenuProps, "title" | "children"> {
    nav: Nav;
    renderScreen: (screen: Screen) => ReactNode;
}

export function Navigator({ nav, renderScreen, ...panelProps }: NavigatorProps) {
    const title = (
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {nav.canGoBack && (
                <button
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={nav.pop}
                    style={{ border: "none", background: "none", cursor: "pointer", fontSize: 16, padding: 0, lineHeight: 1 }}
                >
                    ←
                </button>
            )}
            {nav.current.title}
        </span>
    );

    return (
        <FloatingMenu title={title} {...panelProps}>
            {renderScreen(nav.current)}
        </FloatingMenu>
    );
}

export function FloatingNavMenu({ nav, renderScreen, ...panelProps }: NavigatorProps) {
    return (
        <Navigator
            nav={nav}
            renderScreen={renderScreen}
            {...panelProps}
        />
    );
}
