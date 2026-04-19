// src/api/mockApi.ts
// Lightweight mock API layer — simulates GET /automations and POST /simulate

import type { AutomationAction, SimulationResult, ValidationError } from '../types';
import type { Node, Edge } from '@xyflow/react';

const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'create_jira', label: 'Create Jira Ticket', params: ['project', 'summary', 'assignee'] },
  { id: 'notify_slack', label: 'Notify Slack', params: ['channel', 'message'] },
  { id: 'send_sms', label: 'Send SMS', params: ['to', 'message'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
];

// Simulates network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return MOCK_AUTOMATIONS;
}

export function validateWorkflow(nodes: Node[], edges: Edge[]): ValidationError[] {
  const errors: ValidationError[] = [];

  const startNodes = nodes.filter(n => n.type === 'start');
  const endNodes = nodes.filter(n => n.type === 'end');

  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start node.', type: 'error' });
  }
  if (startNodes.length > 1) {
    errors.push({ message: 'Workflow can only have one Start node.', type: 'error' });
  }
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have an End node.', type: 'error' });
  }

  // Check for disconnected nodes (excluding start and end which may only have one edge)
  nodes.forEach(node => {
    const hasIncoming = edges.some(e => e.target === node.id);
    const hasOutgoing = edges.some(e => e.source === node.id);
    if (node.type !== 'start' && !hasIncoming) {
      errors.push({ nodeId: node.id, message: `Node "${(node.data as any).label || node.type}" has no incoming connection.`, type: 'warning' });
    }
    if (node.type !== 'end' && !hasOutgoing) {
      errors.push({ nodeId: node.id, message: `Node "${(node.data as any).label || node.type}" has no outgoing connection.`, type: 'warning' });
    }
  });

  // Detect cycles using DFS
  const adjList: Record<string, string[]> = {};
  nodes.forEach(n => { adjList[n.id] = []; });
  edges.forEach(e => { if (adjList[e.source]) adjList[e.source].push(e.target); });

  const visited = new Set<string>();
  const stack = new Set<string>();
  let hasCycle = false;

  const dfs = (nodeId: string) => {
    if (stack.has(nodeId)) { hasCycle = true; return; }
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    stack.add(nodeId);
    (adjList[nodeId] || []).forEach(dfs);
    stack.delete(nodeId);
  };

  nodes.forEach(n => dfs(n.id));
  if (hasCycle) {
    errors.push({ message: 'Workflow contains a cycle. Please remove circular connections.', type: 'error' });
  }

  return errors;
}

export async function simulateWorkflow(nodes: Node[], edges: Edge[]): Promise<SimulationResult> {
  await delay(800);

  const errors = validateWorkflow(nodes, edges);
  const hardErrors = errors.filter(e => e.type === 'error');
  if (hardErrors.length > 0) {
    return { success: false, steps: [], errors: hardErrors.map(e => e.message), totalDuration: 0 };
  }

  // Topological sort to get execution order
  const adjList: Record<string, string[]> = {};
  const inDegree: Record<string, number> = {};
  nodes.forEach(n => { adjList[n.id] = []; inDegree[n.id] = 0; });
  edges.forEach(e => { adjList[e.source].push(e.target); inDegree[e.target]++; });

  const queue = nodes.filter(n => inDegree[n.id] === 0).map(n => n.id);
  const order: string[] = [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    order.push(curr);
    adjList[curr].forEach(next => {
      inDegree[next]--;
      if (inDegree[next] === 0) queue.push(next);
    });
  }

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
  let totalDuration = 0;

  const steps = order.map(nodeId => {
    const node = nodeMap[nodeId];
    const data = node.data as any;
    const duration = Math.floor(Math.random() * 800) + 200;
    totalDuration += duration;

    const messages: Record<string, string> = {
      start: `Workflow initiated: "${data.title || 'Start'}"`,
      task: `Task assigned to ${data.assignee || 'unassigned'}: "${data.title || 'Task'}"`,
      approval: `Approval request sent to ${data.approverRole || 'Manager'}: "${data.title || 'Approval'}"`,
      automated: `Executed action "${data.actionId || 'action'}" successfully`,
      end: `Workflow completed: "${data.endMessage || 'Done'}"`,
    };

    return {
      nodeId,
      nodeType: node.type || 'unknown',
      label: data.label || data.title || node.type || 'node',
      status: 'success' as const,
      message: messages[node.type || ''] || `Processed node: ${node.type}`,
      duration,
    };
  });

  return { success: true, steps, errors: [], totalDuration };
}
