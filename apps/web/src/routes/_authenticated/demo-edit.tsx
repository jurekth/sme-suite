import type { CNode } from '@f/page-editor/lib/types';
import { NodeRenderer } from '@f/page-editor/components/node-renderer';
import { useEditorStore } from '@f/page-editor/lib/store'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react';
import { PropertiesPanel } from '@/features/page-editor/components/editor-panels';
import { DevPanel } from '@/features/page-editor/components/dev-panel';

export const Route = createFileRoute('/_authenticated/demo-edit')({
  component: RouteComponent,
})

export const initialTree: CNode = {
  // 1. The Root Container (The "Page")

  id: 'rootNode',
  type: 'RootNode',
  props: {},
  children: [{
    id: "text-node-434832",
    type: "TextBlock",
    props: {
      content: "My text block",
    }
  }]
};

function RouteComponent() {
  const pageTree = useEditorStore((state) => state.pageTree);
  const setPageTree = useEditorStore((state) => state.setPageTree)

  // 2. Select the action to deselect nodes when clicking the background
  const selectNode = useEditorStore((state) => state.selectNode);

  useEffect(() => setPageTree(initialTree), [])

  return (
    <div className='flex flex-col'>
      <div className='flex '>
        <div><DevPanel /></div>
        <div
          className="canvas-background"
          onClick={() => selectNode(null)} // Deselect on background click
          style={{ padding: '50px', background: '#f0f0f0', minHeight: '100vh' }}
        >
          {pageTree ? <NodeRenderer node={pageTree} /> : <p>Nothing to render</p>}

        </div>
      </div>
    </div>
  );

}
