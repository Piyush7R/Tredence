// src/components/Toolbar.tsx
interface Props {
  onOpenSandbox: () => void;
  onExport: () => void;
  onImportClick: () => void;
  nodeCount: number;
  edgeCount: number;
}

export default function Toolbar({ onOpenSandbox, onExport, onImportClick, nodeCount, edgeCount }: Props) {
  return (
    <div style={{
      height: 52,
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      padding: '0 16px',
      gap: 12,
      background: '#fff',
      flexShrink: 0,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <span style={{ fontSize: 13, color: '#9ca3af' }}>
        {nodeCount} nodes · {edgeCount} edges
      </span>
      <div style={{ flex: 1 }} />
      <button onClick={onImportClick} style={ghostBtn}>Import JSON</button>
      <button onClick={onExport} style={ghostBtn}>Export JSON</button>
      <button onClick={onOpenSandbox} style={{
        ...ghostBtn,
        background: '#111827',
        color: '#fff',
        border: '1.5px solid #111827',
        padding: '7px 16px',
      }}>
        ▷ Run sandbox
      </button>
    </div>
  );
}

const ghostBtn: React.CSSProperties = {
  padding: '7px 14px',
  background: 'none',
  border: '1.5px solid #e5e7eb',
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  color: '#374151',
  fontFamily: "'DM Sans', sans-serif",
};
