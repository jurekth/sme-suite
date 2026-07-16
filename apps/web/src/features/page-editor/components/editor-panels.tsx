import React from 'react';
import { useSelectedNode } from '@f/page-editor/lib/store';
import { Trans } from '@lingui/react/macro';

export const PropertiesPanel: React.FC = () => {
  const selectedNode = useSelectedNode();

  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
        <p className="text-xs"><Trans>Select an element to edit properties</Trans></p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b">
        <h3 className="font-semibold text-sm">
          {selectedNode.type === 'section' ? <Trans>Section</Trans> : <Trans>Component</Trans>}
          <span className="text-xs font-normal text-muted-foreground ml-1">
            <Trans>Properties</Trans>
          </span>
        </h3>
        <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-mono">
          #{selectedNode.id.slice(0, 8)}
        </span>
      </div>
    </div>
  );
}