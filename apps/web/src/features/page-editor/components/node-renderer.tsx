import React from 'react';
import { useEditorStore } from '@f/page-editor/lib/store';
import { ComponentRegistry } from '@f/page-editor/lib/registry';
import { type CNode } from '@f/page-editor/lib/types';

interface NodeRendererProps {
  node: CNode;
}

export const NodeRenderer: React.FC<NodeRendererProps> = ({ node }) => {
  const selectNode = useEditorStore((state) => state.selectNode);
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  
  // 1. Resolve Component
  const Component = ComponentRegistry[node.type];

  if (!Component) {
    return <div style={{ color: 'red' }}>Unknown Component: {node.type}</div>;
  }

  // 2. Interaction Logic
  const isSelected = selectedNodeId === node.id;
  
  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    selectNode(node.id);
  };

  // 3. Render
  return (
    <div 
      onClick={handleSelect}
      style={{ 
        border: isSelected ? '2px solid #3b82f6' : '2px dashed transparent',
        position: 'relative',
        transition: 'border 0.2s'
      }}
    >
      {isSelected && (
        <div style={{
          position: 'absolute', top: -20, left: 0, 
          background: '#3b82f6', color: 'white', fontSize: '10px', padding: '2px 4px',
          zIndex: 10
        }}>
          {node.type}
        </div>
      )}

      <Component {...node.props} id={node.id}>
        {node.children?.map((child) => (
          <NodeRenderer key={child.id} node={child} />
        ))}
      </Component>
    </div>
  );
};