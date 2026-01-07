import React, { useState, useEffect } from 'react';
import { useEditorStore } from '@f/page-editor/lib/store'
import { type CNode, type ComponentType } from '@f/page-editor/lib/types';
import { temporal } from 'zundo';

// Helper Props
interface DebouncedInputProps {
  value: any;
  onChange: (val: any) => void;
  label: string;
}

const DebouncedInput: React.FC<DebouncedInputProps> = ({ value, onChange, label }) => {
  const [localValue, setLocalValue] = useState(value || '');

  useEffect(() => { setLocalValue(value || ''); }, [value]);

  const handleBlur = () => {
    if (localValue !== value) onChange(localValue);
  };

  return (
    <div style={{ marginBottom: '10px' }}>
      <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>{label}</label>
      <input
        style={{ width: '100%', padding: '4px' }}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
      />
    </div>
  );
};

export const PropertiesPanel: React.FC = () => {
  const { selectedNodeId, pageTree, updateNodeProps, addNode } = useEditorStore();

  if (!pageTree) return <p>no pageTree</p>

  // Recursive search to get the Node Object for display
  const getSelectedNode = (nodes: CNode[] | undefined): CNode | null => {
    if (!nodes) return null;
    for (const node of nodes) {
      if (node.id === selectedNodeId) return node;
      if (node.children) {
        const found = getSelectedNode(node.children);
        if (found) return found;
      }
    }
    return null;
  };

  let selectedNode = selectedNodeId === pageTree.id ? pageTree : getSelectedNode(pageTree.children);

  if (!selectedNode) return <div style={{ padding: '20px' }}>Select an element</div>;

  return (
    <div style={{ padding: '20px', width: '250px', borderLeft: '1px solid #ddd', background: '#fff' }}>
      <h3>Edit {selectedNode.type}</h3>

      {Object.keys(selectedNode.props).map((key) => {
        const propValue = selectedNode!.props[key];
        // Skip complex objects or children
        if (typeof propValue === 'object') return null;

        return (
          <DebouncedInput
            key={key}
            label={key}
            value={propValue}
            onChange={(val) => updateNodeProps(selectedNode!.id, { [key]: val })}
          />
        );
      })}

      <hr style={{ margin: '20px 0' }} />

      <h4>Add Child</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {(['Button', 'TextBlock', 'Container'] as ComponentType[]).map((type) => (
          <button key={type} onClick={() => { const newNode: CNode = { props: [], type: "TextBlock", id: "randomuuid323", children: [] }; addNode(selectedNode!.id, newNode)}}>
            + {type}
          </button>
        ))}
      </div>
    </div>
  );
};

/*export const Toolbar: React.FC = () => {
  // Use the typed temporal store helper
  const temp = temporal((state) => state);


  const { undo, redo, pastStates, futureStates } = temp;

  return (
    <div style={{ padding: '10px', borderBottom: '1px solid #ddd', background: '#f8f9fa', display: 'flex', gap: '10px' }}>
      <button disabled={pastStates.length === 0} onClick={() => undo()}>Undo</button>
      <button disabled={futureStates.length === 0} onClick={() => redo()}>Redo</button>
    </div>
  );
};*/