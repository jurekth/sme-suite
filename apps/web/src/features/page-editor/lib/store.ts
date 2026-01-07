import { create, type StateCreator } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { temporal, type TemporalState } from 'zundo';
import { type CNode, type ComponentType } from './types';
import { defaultProps } from './registry';

type EditorState = {
    pageTree: CNode | null; // The root of your page
    selectedNodeId: string | null; // The ID of the node currently being edited

    setPageTree: (tree: CNode) => void;
    selectNode: (id: string | null) => void;
    updateNodeProps: (nodeId: string, newProps: Record<string, any>) => void;
    addNode: (parentId: string, newNode: CNode) => void;
};


const findAndMutateNode = (
    nodes: CNode[],
    targetId: string,
    callback: (node: CNode) => void
): boolean => {
    for (const node of nodes) {
        if (node.id === targetId) {
            callback(node);
            return true; // Found and processed
        }

        if (node.children) {
            const found = findAndMutateNode(node.children, targetId, callback);
            if (found) return true;
        }
    }

    return false;
};


export const useEditorStore = create<EditorState>()(
    immer((set) => ({
        pageTree: null, // Initial empty state
        selectedNodeId: null,
        setPageTree: (tree) =>
            set((state) => {
                state.pageTree = tree;
            }),
        selectNode: (id) =>
            set((state) => {
                state.selectedNodeId = id;
            }),
        updateNodeProps: (nodeId, newProps) =>
            set((state) => {
                if (!state.pageTree) return;
                // If the root is the target
                if (state.pageTree.id === nodeId) {
                    state.pageTree.props = { ...state.pageTree.props, ...newProps };
                    return;
                }

                // Otherwise traverse children
                if (state.pageTree.children) {
                    findAndMutateNode(state.pageTree.children, nodeId, (node) => {
                        // IMMER MAGIC: We just mutate 'node' directly here
                        node.props = { ...node.props, ...newProps };
                    });
                }
            }),
        addNode: (parentId, newNode) =>
            set((state) => {
                if (!state.pageTree) return;
                // Special case: adding to root (if root is a container)
                if (state.pageTree.id === parentId) {
                    state.pageTree.children = state.pageTree.children || [];
                    state.pageTree.children.push(newNode);
                    return;
                }

                if (state.pageTree.children) {
                    findAndMutateNode(state.pageTree.children, parentId, (parent) => {
                        parent.children = parent.children || [];
                        parent.children.push(newNode);
                    });
                }
            })
    }))
);

