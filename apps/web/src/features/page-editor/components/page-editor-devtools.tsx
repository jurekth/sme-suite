import React, { useState, useEffect } from 'react';
import { useBuilderStore, useTemporalStore } from '../lib/store';
import { 
  type BuilderNode,
  type SectionNode,
  isSectionNode,
  isComponentNode 
} from '../lib/types';
import { cn } from '@/lib/utils';
import { 
  ChevronRight, 
  ChevronDown, 
  Activity, 
  Layers, 
  Settings, 
  History, 
  Trash2, 
  RotateCcw, 
  RotateCw,
  X,
  Bug,
  Box,
  Component
} from 'lucide-react';
import { PropertiesPanel } from './editor-panels';

// =============================================================================
// STYLED PRIMITIVES
// =============================================================================

const ToolButton = ({ 
  children, 
  onClick, 
  active, 
  disabled, 
  className,
  title
}: React.HTMLAttributes<HTMLButtonElement> & { active?: boolean, disabled?: boolean }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={cn(
      "flex items-center justify-center rounded px-1.5 py-1 text-xs font-medium transition-colors",
      "hover:bg-white/10 text-neutral-400 hover:text-neutral-100",
      active && "bg-white/10 text-white shadow-sm",
      disabled && "opacity-40 cursor-not-allowed hover:bg-transparent hover:text-neutral-400",
      className
    )}
  >
    {children}
  </button>
);

const SectionHeader = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={cn("px-2 py-1.5 bg-neutral-900 border-b border-white/5 text-[10px] uppercase tracking-wider font-bold text-neutral-500", className)}>
    {children}
  </div>
);

// =============================================================================
// TREE NODE COMPONENT (for normalized state)
// =============================================================================

interface DevTreeNodeProps {
  nodeId: string;
  level?: number;
}

const DevTreeNode: React.FC<DevTreeNodeProps> = ({ nodeId, level = 0 }) => {
  const node = useBuilderStore((state) => state.page.nodes[nodeId]);
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const [expanded, setExpanded] = useState(true);

  if (!node) {
    return (
      <div className="text-red-400 text-xs px-2">
        Missing node: {nodeId}
      </div>
    );
  }

  const isSelected = selectedNodeId === nodeId;
  const isSection = isSectionNode(node);
  const isComponent = isComponentNode(node);

  // Get children for sections
  const childIds: string[] = isSection 
    ? Object.values((node as SectionNode).slots).flat() 
    : [];
  const hasChildren = childIds.length > 0;

  return (
    <div className="font-mono text-[11px] leading-relaxed">
      <div 
        className={cn(
          "flex items-center py-0.5 px-2 cursor-pointer transition-colors border-l-2 border-transparent group",
          isSelected 
            ? "bg-[#003d7a]/60 border-blue-500" 
            : "hover:bg-white/5"
        )}
        style={{ paddingLeft: `${level * 12 + 4}px` }}
        onClick={(e) => {
          e.stopPropagation();
          selectNode(nodeId);
        }}
      >
        {/* Expander Arrow */}
        <div 
          className={cn(
            "mr-1 flex items-center justify-center w-3 h-3 text-neutral-500 hover:text-white transition-colors", 
            !hasChildren && "invisible"
          )}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
        >
          {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </div>

        {/* Icon */}
        <div className="mr-1.5">
          {isSection ? (
            <Box className="h-3 w-3 text-purple-400" />
          ) : (
            <Component className="h-3 w-3 text-green-400" />
          )}
        </div>

        {/* Tag Representation */}
        <div className="flex-1 truncate select-none">
          <span className="text-purple-400 opacity-90">{'<'}</span>
          <span className={cn("font-semibold", isSelected ? "text-blue-200" : isSection ? "text-purple-300" : "text-green-300")}>
            {isSection ? (node as SectionNode).sectionType : isComponent ? node.componentType : 'unknown'}
          </span>
          {isSection && (
            <span className="text-neutral-500 ml-1.5 text-[10px]">
              variant="<span className="text-yellow-400/80">{(node as SectionNode).variantId}</span>"
            </span>
          )}
          <span className="text-neutral-500 ml-1.5 text-[10px]">
            id="<span className="text-cyan-400/80">{nodeId.slice(0, 8)}</span>"
          </span>
          <span className="text-purple-400 opacity-90">{hasChildren ? '>' : ' />'}</span>
        </div>
      </div>
      
      {/* Render children grouped by slot */}
      {expanded && isSection && (
        <div>
          {Object.entries((node as SectionNode).slots).map(([slotName, slotChildIds]) => (
            <div key={slotName}>
              {/* Slot label */}
              <div 
                className="text-[9px] text-neutral-600 uppercase tracking-wider px-2 py-0.5"
                style={{ paddingLeft: `${(level + 1) * 12 + 8}px` }}
              >
                {slotName} ({slotChildIds.length})
              </div>
              {/* Slot children */}
              {slotChildIds.map((childId) => (
                <DevTreeNode key={childId} nodeId={childId} level={level + 1} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// HISTORY TAB
// =============================================================================

const HistoryTab = () => {
  const { pastStates, futureStates, undo, redo, clear } = useTemporalStore((state) => state);

  return (
    <div className="flex flex-col h-full bg-neutral-950">
      <div className="flex items-center justify-between p-1.5 border-b border-white/10 bg-neutral-900/50">
        <div className="flex gap-0.5">
          <ToolButton onClick={() => undo()} disabled={pastStates.length === 0} title="Undo">
            <RotateCcw className="h-3 w-3" />
          </ToolButton>
          <ToolButton onClick={() => redo()} disabled={futureStates.length === 0} title="Redo">
            <RotateCw className="h-3 w-3" />
          </ToolButton>
        </div>
        <ToolButton onClick={() => clear()} className="text-red-400 hover:text-red-300 hover:bg-red-950/30">
          <Trash2 className="h-3 w-3 mr-1" /> Clear
        </ToolButton>
      </div>

      <div className="flex-1 overflow-y-auto p-0 scrollbar-thin scrollbar-thumb-neutral-700">
        {/* Future */}
        {futureStates.length > 0 && (
          <div className="opacity-50">
            {[...futureStates].reverse().map((entry, i) => (
              <div 
                key={`future-${i}`} 
                onClick={() => redo()} 
                className="px-3 py-1.5 border-b border-white/5 hover:bg-white/5 cursor-pointer flex items-center gap-2 text-xs text-neutral-400 font-mono"
              >
                <RotateCw className="h-3 w-3" />
                <span>Redo: {entry.page?.rootOrder?.length ?? 0} sections</span>
              </div>
            ))}
            <div className="h-px bg-yellow-500/20 w-full my-1" />
          </div>
        )}

        {/* Current Head Indicator */}
        <div className="px-3 py-1 bg-yellow-900/20 text-yellow-500 text-[10px] font-bold uppercase tracking-wider border-y border-yellow-900/30 flex items-center gap-2">
          <Activity className="h-3 w-3" /> Current State
        </div>

        {/* Past */}
        {[...pastStates].reverse().map((entry, index) => {
          const stepNumber = pastStates.length - index;
          const nodeCount = entry.page?.nodes ? Object.keys(entry.page.nodes).length : 0;
          return (
            <div 
              key={`past-${index}`}
              onClick={() => undo(index + 1)}
              className="group px-3 py-2 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors flex flex-col gap-1"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] bg-white/10 text-neutral-300 px-1 rounded font-mono">#{stepNumber}</span>
                <span className="text-[10px] text-neutral-600 font-mono">{nodeCount} nodes</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-neutral-300 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                {entry.page?.rootOrder?.length ?? 0} root sections
              </div>
            </div>
          )
        })}

        {pastStates.length === 0 && futureStates.length === 0 && (
          <div className="p-8 text-center text-neutral-600 italic text-xs">
            No history recorded
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// MAIN DEVTOOLS COMPONENT
// =============================================================================

export const PageEditorDevTools = () => {
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"inspector" | "properties" | "history">("inspector");

  // Persist open state
  useEffect(() => {
    const saved = localStorage.getItem('devtools-open');
    if (saved) setIsOpen(JSON.parse(saved));
  }, []);

  const toggleOpen = (val: boolean) => {
    setIsOpen(val);
    localStorage.setItem('devtools-open', JSON.stringify(val));
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => toggleOpen(true)}
        className="fixed top-4 right-4 h-10 w-10 bg-neutral-900 border border-white/10 rounded-full shadow-xl flex items-center justify-center text-white hover:scale-110 transition-transform z-50 group hover:border-yellow-500/50"
        title="Open DevTools"
      >
        <Bug className="h-5 w-5 text-neutral-400 group-hover:text-yellow-500 transition-colors" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
        </span>
      </button>
    );
  }

  return (
    <div className="fixed top-4 right-4 w-[340px] shadow-2xl z-[100] flex flex-col max-h-[calc(100vh-2rem)] rounded-lg overflow-hidden border border-neutral-800 bg-[#0A0A0A] font-sans text-neutral-200 ring-1 ring-black/50">
      
      {/* Header */}
      <div className="h-9 bg-neutral-900 border-b border-black flex items-center justify-between px-3 select-none">
        <div className="flex items-center gap-2">
          <div className="bg-yellow-600/20 p-1 rounded">
            <Bug className="h-3.5 w-3.5 text-yellow-500" />
          </div>
          <span className="text-xs font-bold text-neutral-300 tracking-tight">DevTools</span>
          <span className="text-[10px] text-neutral-600">Normalized State</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-neutral-950 rounded border border-white/5 mr-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
            <span className="text-[10px] text-neutral-500 font-mono">Connected</span>
          </div>
          <button 
            onClick={() => toggleOpen(false)}
            className="p-1 hover:bg-white/10 rounded text-neutral-500 hover:text-white transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex border-b border-white/5 bg-neutral-900/50">
        {[
          { id: 'inspector', icon: Layers, label: 'Tree' },
          { id: 'properties', icon: Settings, label: 'Props' },
          { id: 'history', icon: History, label: 'History' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium border-b-2 transition-all",
              activeTab === tab.id 
                ? "border-yellow-600 text-yellow-500 bg-yellow-500/5" 
                : "border-transparent text-neutral-500 hover:text-neutral-300 hover:bg-white/5"
            )}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative bg-[#0F0F0F]">
        
        {/* INSPECTOR - Tree View */}
        {activeTab === 'inspector' && (
          <div className="h-full flex flex-col">
            <SectionHeader>
              Normalized Node Tree ({rootOrder.length} root sections)
            </SectionHeader>
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 scrollbar-thin scrollbar-thumb-neutral-800 hover:scrollbar-thumb-neutral-700">
              {rootOrder.length > 0 ? (
                rootOrder.map((nodeId) => (
                  <DevTreeNode key={nodeId} nodeId={nodeId} />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-neutral-600 gap-2">
                  <Layers className="h-8 w-8 opacity-20" />
                  <span className="text-xs">No sections</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROPERTIES */}
        {activeTab === 'properties' && (
          <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-800">
            <div className="p-3 [&_label]:text-neutral-400 [&_input]:bg-neutral-900 [&_input]:border-neutral-700 [&_input]:text-neutral-200">
              <PropertiesPanel />
            </div>
          </div>
        )}

        {/* HISTORY */}
        {activeTab === 'history' && (
          <HistoryTab />
        )}
      </div>

      {/* Footer / Status Bar */}
      <div className="h-6 bg-neutral-900 border-t border-black flex items-center px-2 text-[10px] text-neutral-600 font-mono gap-4">
        <span className="truncate">Selected: {selectedNodeId?.slice(0, 12) || 'None'}</span>
        <div className="flex-1" />
        <span className="hover:text-neutral-400 cursor-pointer">v2.0.0</span>
      </div>
    </div>
  );
};
