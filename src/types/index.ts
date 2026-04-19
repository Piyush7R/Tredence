// src/types/index.ts

export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface KVPair {
  key: string;
  value: string;
}

export interface StartNodeData {
  label: string;
  title: string;
  metadata: KVPair[];
}

export interface TaskNodeData {
  label: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KVPair[];
}

export interface ApprovalNodeData {
  label: string;
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
}

export interface AutomatedNodeData {
  label: string;
  title: string;
  actionId: string;
  params: Record<string, string>;
}

export interface EndNodeData {
  label: string;
  endMessage: string;
  showSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeType: string;
  label: string;
  status: 'success' | 'skipped' | 'error';
  message: string;
  duration: number;
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  errors: string[];
  totalDuration: number;
}

export interface ValidationError {
  nodeId?: string;
  message: string;
  type: 'error' | 'warning';
}
