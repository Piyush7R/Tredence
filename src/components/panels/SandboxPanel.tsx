// src/components/panels/SandboxPanel.tsx
import { useState } from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { SimulationResult, ValidationError } from '../../types';
import { simulateWorkflow, validateWorkflow } from '../../api/mockApi';

interface Props {
  nodes: Node[];
  edges: Edge[];
  onClose: () => void;
  onExport: () => void;
  onImportClick: () => void;
}

export default function SandboxPanel({ nodes, edges, onClose, onExport, onImportClick }: Props) {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [loading, setLoading] = useState(false);

  const handleValidate = () => {
    const errors = validateWorkflow(nodes, edges);
    setValidationErrors(errors);
    setResult(null);
  };

  const handleSimulate = async () => {
    setLoading(true);
    setValidationErrors([]);
    try {
      const res = await simulateWorkflow(nodes, edges);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = { success: '#22c55e', skipped: '#f59e0b', error: '#ef4444' };
  const statusLabel = { success: '✓', skipped: '⚠', error: '✗' };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{
        background: '#fff', borderRadius: 14, width: 520, maxHeight: '85vh',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        {/* Header */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: '#111827' }}>Workflow sandbox</h2>
            <p style={{ fontSize: 12, color: '#9ca3af', margin: '2px 0 0' }}>{nodes.length} nodes · {edges.length} edges</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onImportClick} style={btnStyle('#6b7280')}>Import</button>
            <button onClick={onExport} style={btnStyle('#6b7280')}>Export JSON</button>
            <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#9ca3af', lineHeight: 1 }}>×</button>
          </div>
        </div>

        {/* Actions */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 10 }}>
          <button onClick={handleValidate} style={btnStyle('#f59e0b', true)}>Validate structure</button>
          <button onClick={handleSimulate} disabled={loading} style={btnStyle('#3b82f6', true)}>
            {loading ? 'Simulating…' : 'Run simulation'}
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

          {/* Validation errors */}
          {validationErrors.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#9ca3af', marginBottom: 8 }}>Validation</p>
              {validationErrors.map((err, i) => (
                <div key={i} style={{
                  padding: '9px 12px', borderRadius: 8, marginBottom: 6,
                  background: err.type === 'error' ? '#fef2f2' : '#fffbeb',
                  border: `1px solid ${err.type === 'error' ? '#fca5a5' : '#fcd34d'}`,
                  fontSize: 13, color: err.type === 'error' ? '#b91c1c' : '#92400e',
                }}>
                  {err.type === 'error' ? '✗ ' : '⚠ '}{err.message}
                </div>
              ))}
              {validationErrors.filter(e => e.type === 'error').length === 0 && (
                <div style={{ padding: '9px 12px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #86efac', fontSize: 13, color: '#15803d' }}>
                  ✓ No critical errors — workflow is valid
                </div>
              )}
            </div>
          )}

          {/* Simulation result */}
          {result && (
            <div>
              <div style={{
                padding: '10px 14px', borderRadius: 8, marginBottom: 14,
                background: result.success ? '#f0fdf4' : '#fef2f2',
                border: `1px solid ${result.success ? '#86efac' : '#fca5a5'}`,
              }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: result.success ? '#15803d' : '#b91c1c', margin: 0 }}>
                  {result.success ? '✓ Simulation completed successfully' : '✗ Simulation failed'}
                </p>
                {result.success && (
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '3px 0 0' }}>
                    Total duration: {result.totalDuration}ms · {result.steps.length} steps executed
                  </p>
                )}
                {result.errors.map((e, i) => (
                  <p key={i} style={{ fontSize: 12, color: '#ef4444', margin: '3px 0 0' }}>{e}</p>
                ))}
              </div>

              <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#9ca3af', marginBottom: 10 }}>Execution log</p>
              {result.steps.map((step, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 12, padding: '10px 0',
                  borderBottom: i < result.steps.length - 1 ? '1px solid #f3f4f6' : 'none',
                }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    background: `${statusColor[step.status]}20`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, color: statusColor[step.status], fontWeight: 700,
                  }}>
                    {statusLabel[step.status]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{step.label}</span>
                      <span style={{ fontSize: 11, color: '#9ca3af', fontFamily: "'DM Mono', monospace" }}>{step.duration}ms</span>
                    </div>
                    <p style={{ fontSize: 12, color: '#6b7280', margin: '2px 0 0' }}>{step.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!result && validationErrors.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#9ca3af' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>▷</div>
              <p style={{ fontSize: 14, margin: 0 }}>Validate your workflow structure or run a simulation to see results here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function btnStyle(color: string, primary?: boolean): React.CSSProperties {
  return {
    padding: '8px 16px',
    background: primary ? `${color}15` : 'none',
    border: `1.5px solid ${color}50`,
    borderRadius: 8,
    color,
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'background 0.15s',
  };
}
