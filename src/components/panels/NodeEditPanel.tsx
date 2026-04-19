// src/components/panels/NodeEditPanel.tsx
import type { Node } from '@xyflow/react';
import type { AutomationAction } from '../../types';
import { StartForm, TaskForm, ApprovalForm, AutomatedForm, EndForm } from './forms/NodeForms';

interface Props {
  node: Node;
  automations: AutomationAction[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onChange: (id: string, field: string, value: any) => void;
}

const nodeConfig = {
  start:     { label: 'Start node',     color: '#22c55e', bg: '#f0fdf4' },
  task:      { label: 'Task node',      color: '#3b82f6', bg: '#eff6ff' },
  approval:  { label: 'Approval node',  color: '#f59e0b', bg: '#fffbeb' },
  automated: { label: 'Automated step', color: '#8b5cf6', bg: '#f5f3ff' },
  end:       { label: 'End node',       color: '#6b7280', bg: '#f9fafb' },
};

export default function NodeEditPanel({ node, automations, onClose, onDelete, onChange }: Props) {
  const cfg = nodeConfig[node.type as keyof typeof nodeConfig] || nodeConfig.task;
  const handleChange = (field: string, value: any) => onChange(node.id, field, value);

  const renderForm = () => {
    const data = node.data as any;
    switch (node.type) {
      case 'start':     return <StartForm data={data} onChange={handleChange} />;
      case 'task':      return <TaskForm data={data} onChange={handleChange} />;
      case 'approval':  return <ApprovalForm data={data} onChange={handleChange} />;
      case 'automated': return <AutomatedForm data={data} onChange={handleChange} automations={automations} />;
      case 'end':       return <EndForm data={data} onChange={handleChange} />;
      default:          return <p style={{ color: '#6b7280', fontSize: 13 }}>Unknown node type.</p>;
    }
  };

  return (
    <aside style={{
      width: 280,
      flexShrink: 0,
      borderLeft: '1px solid #e5e7eb',
      display: 'flex',
      flexDirection: 'column',
      background: '#fff',
      fontFamily: "'DM Sans', sans-serif",
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px',
        borderBottom: '1px solid #e5e7eb',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: cfg.bg,
      }}>
        <span style={{
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
          color: cfg.color,
          background: `${cfg.color}20`,
          padding: '3px 9px',
          borderRadius: 20,
        }}>
          {cfg.label}
        </span>
        <span style={{ flex: 1, fontSize: 12, color: '#9ca3af', fontFamily: "'DM Mono', monospace" }}>
          {node.id}
        </span>
        <button onClick={onClose} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 18, color: '#9ca3af', lineHeight: 1, padding: 2,
        }}>×</button>
      </div>

      {/* Form body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {renderForm()}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: 8 }}>
        <button
          onClick={() => onDelete(node.id)}
          style={{
            flex: 1,
            padding: '8px 0',
            background: 'none',
            border: '1.5px solid #fca5a5',
            borderRadius: 8,
            color: '#ef4444',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          Delete node
        </button>
      </div>
    </aside>
  );
}
