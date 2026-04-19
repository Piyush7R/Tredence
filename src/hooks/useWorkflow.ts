// src/hooks/useWorkflow.ts
import { useState, useCallback } from 'react';
import { addEdge, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import type { Node, Edge, OnNodesChange, OnEdgesChange, OnConnect } from '@xyflow/react';
import type { NodeType, WorkflowNodeData } from '../types';

let nodeIdCounter = 10;
const generateId = () => `node_${++nodeIdCounter}`;

const defaultData: Record<NodeType, WorkflowNodeData> = {
  start: { label: 'Start', title: 'Workflow Start', metadata: [] },
  task: { label: 'Task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
  approval: { label: 'Approval', title: 'Approval Required', approverRole: 'Manager', autoApproveThreshold: 5 },
  automated: { label: 'Automated', title: 'Automated Step', actionId: 'send_email', params: {} },
  end: { label: 'End', endMessage: 'Workflow complete', showSummary: true },
};

const initialNodes: Node[] = [
  { id: 'node_1', type: 'start', position: { x: 300, y: 60 }, data: { label: 'Start', title: 'Begin Onboarding', metadata: [] } },
  { id: 'node_2', type: 'task', position: { x: 300, y: 200 }, data: { label: 'Collect Documents', title: 'Collect Documents', description: 'Gather all required onboarding docs', assignee: 'HR Manager', dueDate: '3 days', customFields: [] } },
  { id: 'node_3', type: 'approval', position: { x: 300, y: 340 }, data: { label: 'Manager Approval', title: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 5 } },
  { id: 'node_4', type: 'automated', position: { x: 300, y: 480 }, data: { label: 'Send Welcome Email', title: 'Send Welcome Email', actionId: 'send_email', params: { to: 'employee@company.com', subject: 'Welcome to the team!' } } },
  { id: 'node_5', type: 'end', position: { x: 300, y: 620 }, data: { label: 'End', endMessage: 'Onboarding complete!', showSummary: true } },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: 'node_1', target: 'node_2', animated: true },
  { id: 'e2-3', source: 'node_2', target: 'node_3', animated: true },
  { id: 'e3-4', source: 'node_3', target: 'node_4', animated: true },
  { id: 'e4-5', source: 'node_4', target: 'node_5', animated: true },
];

export function useWorkflow() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const onNodesChange: OnNodesChange = useCallback(
    changes => setNodes(nds => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    changes => setEdges(eds => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect: OnConnect = useCallback(
    connection => setEdges(eds => addEdge({ ...connection, animated: true }, eds)),
    []
  );

  const addNode = useCallback((type: NodeType, position = { x: 300, y: 300 }) => {
    const id = generateId();
    const newNode: Node = {
      id,
      type,
      position,
      data: { ...defaultData[type] },
    };
    setNodes(nds => [...nds, newNode]);
    setSelectedNode(newNode);
  }, []);

  const updateNodeData = useCallback((id: string, newData: Partial<WorkflowNodeData>) => {
    setNodes(nds =>
      nds.map(n => n.id === id ? { ...n, data: { ...n.data, ...newData } } : n)
    );
    setSelectedNode(prev => prev?.id === id ? { ...prev, data: { ...prev.data, ...newData } } : prev);
  }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes(nds => nds.filter(n => n.id !== id));
    setEdges(eds => eds.filter(e => e.source !== id && e.target !== id));
    setSelectedNode(prev => prev?.id === id ? null : prev);
  }, []);

  const selectNode = useCallback((node: Node | null) => {
    setSelectedNode(node);
  }, []);

  const exportWorkflow = useCallback(() => {
    return { nodes, edges, exportedAt: new Date().toISOString() };
  }, [nodes, edges]);

  const importWorkflow = useCallback((data: { nodes: Node[]; edges: Edge[] }) => {
    setNodes(data.nodes);
    setEdges(data.edges);
    setSelectedNode(null);
  }, []);

  return {
    nodes, edges, selectedNode,
    onNodesChange, onEdgesChange, onConnect,
    addNode, updateNodeData, deleteNode, selectNode,
    exportWorkflow, importWorkflow,
  };
}
