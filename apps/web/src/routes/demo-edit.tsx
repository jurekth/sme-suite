import type { CNode } from '@f/page-editor/lib/types';
import { NodeRenderer } from '@f/page-editor/components/node-renderer';
import { useEditorStore } from '@f/page-editor/lib/store'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react';

export const Route = createFileRoute('/demo-edit')({
  component: RouteComponent,
})

export const initialTree: CNode = {
  // 1. The Root Container (The "Page")

  id: 'uuid-text-1',
  type: 'TextBlock',
  props: {
    content: 'Start building your page here...',
    fontSize: 18,
    style: { color: '#333333' }
  },
  // Leaf nodes (like Text) usually have empty children arrays
  children: []


};

function RouteComponent() {
  const pageTree = useEditorStore((state) => state.pageTree);
  const setPageTree = useEditorStore((state) => state.setPageTree)



  // 2. Select the action to deselect nodes when clicking the background
  const selectNode = useEditorStore((state) => state.selectNode);

  useEffect(() => setPageTree(initialTree), [])

  return (
    <div
      className="canvas-background"
      onClick={() => selectNode(null)} // Deselect on background click
      style={{ padding: '50px', background: '#f0f0f0', minHeight: '100vh' }}
    >
      {pageTree ? <NodeRenderer node={pageTree} /> : <p>Nothing to render</p>}

    </div>
  );

}
