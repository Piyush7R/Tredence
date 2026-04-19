// src/components/Sidebar.tsx
import type { NodeType } from '../types';

interface Props {
  onAddNode: (type: NodeType) => void;
}

const nodeItems: { type: NodeType; label: string; desc: string; color: string; bg: string }[] = [
  { type: 'start',     label: 'Start',          desc: 'Workflow entry point',     color: '#22c55e', bg: '#f0fdf4' },
  { type: 'task',      label: 'Task',            desc: 'Human task step',          color: '#3b82f6', bg: '#eff6ff' },
  { type: 'approval',  label: 'Approval',        desc: 'Manager or HR approval',   color: '#f59e0b', bg: '#fffbeb' },
  { type: 'automated', label: 'Automated step',  desc: 'System-triggered action',  color: '#8b5cf6', bg: '#f5f3ff' },
  { type: 'end',       label: 'End',             desc: 'Workflow completion',       color: '#6b7280', bg: '#f9fafb' },
];

export default function Sidebar({ onAddNode }: Props) {
  return (
    <aside style={{
      width: 210,
      flexShrink: 0,
      borderRight: '1px solid #e5e7eb',
      background: '#fff',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'DM Sans', sans-serif",
      overflow: 'hidden',
    }}>
      {/* Logo area */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontSize: 14 }}>⬡</span>
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, margin: 0, color: '#111827' }}>HR Flow</p>
            <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>Workflow Designer</p>
          </div>
        </div>
      </div>

      {/* Node palette */}
      <div style={{ padding: '14px 12px', flex: 1, overflowY: 'auto' }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', margin: '0 0 10px 4px' }}>
          Node types
        </p>
        <p style={{ fontSize: 11, color: '#9ca3af', margin: '0 4px 12px', lineHeight: 1.5 }}>
          Click to add a node to the canvas
        </p>
        {nodeItems.map(item => (
          <button
            key={item.type}
            onClick={() => onAddNode(item.type)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '9px 10px', marginBottom: 6,
              background: item.bg, border: `1.5px solid ${item.color}30`,
              borderRadius: 9, cursor: 'pointer', textAlign: 'left',
              transition: 'border-color 0.15s, transform 0.1s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = item.color; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = `${item.color}30`; }}
          >
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: item.color, flexShrink: 0,
            }} />
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, margin: 0, color: '#111827' }}>{item.label}</p>
              <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{item.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Tips */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid #f3f4f6', background: '#f9fafb' }}>
        <p style={{ fontSize: 11, color: '#9ca3af', margin: 0, lineHeight: 1.6 }}>
          <strong style={{ color: '#6b7280' }}>Tips:</strong><br />
          Click node to configure<br />
          Drag to reposition<br />
          Connect handles to link<br />
          Delete key to remove
        </p>
      </div>
    </aside>
  );
}
