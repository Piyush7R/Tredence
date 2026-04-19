// src/components/nodes/CustomNodes.tsx
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';

const nodeStyles = {
  start: { accent: '#22c55e', bg: '#f0fdf4', border: '#86efac', text: '#15803d', icon: '▶' },
  task: { accent: '#3b82f6', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8', icon: '☑' },
  approval: { accent: '#f59e0b', bg: '#fffbeb', border: '#fcd34d', text: '#b45309', icon: '✓' },
  automated: { accent: '#8b5cf6', bg: '#f5f3ff', border: '#c4b5fd', text: '#6d28d9', icon: '⚡' },
  end: { accent: '#6b7280', bg: '#f9fafb', border: '#d1d5db', text: '#374151', icon: '■' },
};

interface BaseNodeProps extends NodeProps {
  type: keyof typeof nodeStyles;
}

function BaseNode({ data, type, selected }: BaseNodeProps & { selected?: boolean }) {
  const style = nodeStyles[type];
  const d = data as any;

  return (
    <div style={{
      background: style.bg,
      border: `2px solid ${selected ? style.accent : style.border}`,
      borderRadius: 10,
      padding: '10px 14px',
      minWidth: 180,
      maxWidth: 220,
      boxShadow: selected ? `0 0 0 3px ${style.accent}33` : '0 1px 4px rgba(0,0,0,0.08)',
      transition: 'box-shadow 0.15s, border-color 0.15s',
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
        <span style={{
          background: style.accent,
          color: '#fff',
          borderRadius: 5,
          width: 22,
          height: 22,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          flexShrink: 0,
        }}>{style.icon}</span>
        <span style={{ fontSize: 10, fontWeight: 600, color: style.accent, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {type}
        </span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', lineHeight: 1.3 }}>
        {d.label || d.title || type}
      </div>
      {d.assignee && (
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 3 }}>👤 {d.assignee}</div>
      )}
      {d.approverRole && (
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 3 }}>🔑 {d.approverRole}</div>
      )}
      {d.actionId && (
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 3 }}>⚙ {d.actionId}</div>
      )}
    </div>
  );
}

export function StartNode(props: NodeProps) {
  return (
    <>
      <BaseNode {...props} type="start" />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

export function TaskNode(props: NodeProps) {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode {...props} type="task" />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

export function ApprovalNode(props: NodeProps) {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode {...props} type="approval" />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

export function AutomatedNode(props: NodeProps) {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode {...props} type="automated" />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

export function EndNode(props: NodeProps) {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode {...props} type="end" />
    </>
  );
}

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};
