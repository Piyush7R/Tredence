// src/App.tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflow } from './hooks/useWorkflow';
import { nodeTypes } from './components/nodes/CustomNodes';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import NodeEditPanel from './components/panels/NodeEditPanel';
import SandboxPanel from './components/panels/SandboxPanel';
import { getAutomations } from './api/mockApi';
import type { AutomationAction, NodeType } from './types';

function AppInner() {
  const {
    nodes, edges, selectedNode,
    onNodesChange, onEdgesChange, onConnect,
    addNode, updateNodeData, deleteNode, selectNode,
    exportWorkflow, importWorkflow,
  } = useWorkflow();

  const [showSandbox, setShowSandbox] = useState(false);
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const importRef = useRef<HTMLInputElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  useEffect(() => {
    getAutomations().then(setAutomations);
  }, []);

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    selectNode(node);
  }, [selectNode]);

  const handlePaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleNodeChange = useCallback((id: string, field: string, value: any) => {
    updateNodeData(id, { [field]: value });
  }, [updateNodeData]);

  const handleAddNode = useCallback((type: NodeType) => {
    const position = screenToFlowPosition({ x: window.innerWidth / 2 - 90, y: window.innerHeight / 2 });
    addNode(type, position);
  }, [addNode, screenToFlowPosition]);

  const handleExport = useCallback(() => {
    const data = exportWorkflow();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportWorkflow]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.nodes && data.edges) importWorkflow(data);
        else alert('Invalid workflow JSON. Must contain "nodes" and "edges".');
      } catch {
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [importWorkflow]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNode) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) return;
      deleteNode(selectedNode.id);
    }
  }, [selectedNode, deleteNode]);

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#fff' }}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <Toolbar
        onOpenSandbox={() => setShowSandbox(true)}
        onExport={handleExport}
        onImportClick={() => importRef.current?.click()}
        nodeCount={nodes.length}
        edgeCount={edges.length}
      />

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <Sidebar onAddNode={handleAddNode} />

        <div style={{ flex: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode={null}
            style={{ background: '#fafafa' }}
          >
            <Background color="#e5e7eb" gap={20} size={1} />
            <Controls />
            <MiniMap
              nodeColor={(n) => {
                const colors: Record<string, string> = {
                  start: '#22c55e', task: '#3b82f6',
                  approval: '#f59e0b', automated: '#8b5cf6', end: '#9ca3af',
                };
                return colors[n.type || ''] || '#9ca3af';
              }}
              style={{ border: '1px solid #e5e7eb', borderRadius: 8 }}
            />
          </ReactFlow>
        </div>

        {selectedNode && (
          <NodeEditPanel
            node={selectedNode}
            automations={automations}
            onClose={() => selectNode(null)}
            onDelete={deleteNode}
            onChange={handleNodeChange}
          />
        )}
      </div>

      {showSandbox && (
        <SandboxPanel
          nodes={nodes}
          edges={edges}
          onClose={() => setShowSandbox(false)}
          onExport={handleExport}
          onImportClick={() => importRef.current?.click()}
        />
      )}

      <input
        ref={importRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleImport}
      />
    </div>
  );
}

import { ReactFlowProvider } from '@xyflow/react';

export default function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  );
}
