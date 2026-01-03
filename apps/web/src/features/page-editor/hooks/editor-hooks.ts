import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { findAndMutateNode, type CNode, type EditorState } from '@/features/page-editor/lib/types';

export const useEditorStore = create<EditorState>()(
  immer((set) => ({
    pageTree: null,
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