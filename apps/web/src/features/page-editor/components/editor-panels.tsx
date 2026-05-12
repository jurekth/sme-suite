import React from 'react';
import { useSelectedNode } from '@f/page-editor/lib/store';

export const PropertiesPanel: React.FC = () => {
  const selectedNode = useSelectedNode();

  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
        <p className="text-xs">Select an element to edit properties</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b">
        <h3 className="font-semibold text-sm">
          {selectedNode.type === 'section' ? 'Section' : 'Component'}
          <span className="text-xs font-normal text-muted-foreground ml-1">
            Properties
          </span>
        </h3>
        <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-mono">
          #{selectedNode.id.slice(0, 8)}
        </span>
      </div>
    </div>
  );
}