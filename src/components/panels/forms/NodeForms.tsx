// src/components/panels/forms/NodeForms.tsx
import { useState } from 'react';
import type { KVPair, AutomationAction } from '../../../types';

interface FieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}

function Field({ label, required, children }: FieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '8px 10px',
  fontSize: 13,
  border: '1.5px solid #e5e7eb',
  borderRadius: 7,
  background: '#fff',
  color: '#111827',
  outline: 'none',
  fontFamily: "'DM Sans', sans-serif",
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      style={{ ...inputStyle, borderColor: focused ? '#3b82f6' : '#e5e7eb', ...props.style }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

function StyledTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      {...props}
      style={{ ...inputStyle, height: 72, resize: 'none', lineHeight: 1.5, borderColor: focused ? '#3b82f6' : '#e5e7eb' }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

function StyledSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} style={{ ...inputStyle, cursor: 'pointer', appearance: 'auto' }} />
  );
}

function KVEditor({ pairs, onChange }: { pairs: KVPair[]; onChange: (pairs: KVPair[]) => void }) {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const update = (i: number, field: 'key' | 'value', val: string) => {
    const next = pairs.map((p, idx) => idx === i ? { ...p, [field]: val } : p);
    onChange(next);
  };
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {pairs.map((pair, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <StyledInput value={pair.key} placeholder="key" onChange={e => update(i, 'key', e.target.value)} style={{ flex: 1 }} />
          <StyledInput value={pair.value} placeholder="value" onChange={e => update(i, 'value', e.target.value)} style={{ flex: 1 }} />
          <button onClick={() => remove(i)} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: 16, padding: '0 2px', lineHeight: 1 }}>×</button>
        </div>
      ))}
      <button onClick={add} style={{ fontSize: 12, color: '#3b82f6', background: 'none', border: '1px dashed #bfdbfe', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', textAlign: 'left' }}>
        + Add field
      </button>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 13, color: '#374151' }}>{label}</span>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 38, height: 22, borderRadius: 11, background: checked ? '#3b82f6' : '#d1d5db',
          position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
        }}
      >
        <div style={{
          position: 'absolute', top: 3, left: checked ? 19 : 3,
          width: 16, height: 16, borderRadius: '50%', background: '#fff',
          transition: 'left 0.2s',
        }} />
      </div>
    </div>
  );
}

// ─── Start Node Form ───────────────────────────────────────────────────────────
export function StartForm({ data, onChange }: { data: any; onChange: (f: string, v: any) => void }) {
  return (
    <>
      <Field label="Start title" required>
        <StyledInput value={data.title || ''} placeholder="e.g. Begin onboarding" onChange={e => { onChange('title', e.target.value); onChange('label', e.target.value || 'Start'); }} />
      </Field>
      <Field label="Metadata key-value pairs">
        <KVEditor pairs={data.metadata || []} onChange={pairs => onChange('metadata', pairs)} />
      </Field>
    </>
  );
}

// ─── Task Node Form ────────────────────────────────────────────────────────────
export function TaskForm({ data, onChange }: { data: any; onChange: (f: string, v: any) => void }) {
  return (
    <>
      <Field label="Title" required>
        <StyledInput value={data.title || ''} placeholder="e.g. Collect documents" onChange={e => { onChange('title', e.target.value); onChange('label', e.target.value || 'Task'); }} />
      </Field>
      <Field label="Description">
        <StyledTextarea value={data.description || ''} placeholder="What does this task involve?" onChange={e => onChange('description', e.target.value)} />
      </Field>
      <Field label="Assignee">
        <StyledInput value={data.assignee || ''} placeholder="e.g. HR Manager" onChange={e => onChange('assignee', e.target.value)} />
      </Field>
      <Field label="Due date">
        <StyledInput value={data.dueDate || ''} placeholder="e.g. 3 days after start" onChange={e => onChange('dueDate', e.target.value)} />
      </Field>
      <Field label="Custom fields">
        <KVEditor pairs={data.customFields || []} onChange={pairs => onChange('customFields', pairs)} />
      </Field>
    </>
  );
}

// ─── Approval Node Form ────────────────────────────────────────────────────────
export function ApprovalForm({ data, onChange }: { data: any; onChange: (f: string, v: any) => void }) {
  return (
    <>
      <Field label="Title" required>
        <StyledInput value={data.title || ''} placeholder="e.g. Manager approval" onChange={e => { onChange('title', e.target.value); onChange('label', e.target.value || 'Approval'); }} />
      </Field>
      <Field label="Approver role">
        <StyledSelect value={data.approverRole || 'Manager'} onChange={e => onChange('approverRole', e.target.value)}>
          <option>Manager</option>
          <option>HRBP</option>
          <option>Director</option>
          <option>VP</option>
          <option>C-Suite</option>
        </StyledSelect>
      </Field>
      <Field label="Auto-approve threshold (days)">
        <StyledInput type="number" value={data.autoApproveThreshold || ''} placeholder="e.g. 5" min={1} max={90} onChange={e => onChange('autoApproveThreshold', Number(e.target.value))} />
      </Field>
    </>
  );
}

// ─── Automated Step Node Form ──────────────────────────────────────────────────
export function AutomatedForm({ data, onChange, automations }: { data: any; onChange: (f: string, v: any) => void; automations: AutomationAction[] }) {
  const selectedAction = automations.find(a => a.id === data.actionId) || automations[0];

  const handleActionChange = (actionId: string) => {
    onChange('actionId', actionId);
    const action = automations.find(a => a.id === actionId);
    const label = action?.label || 'Automated';
    onChange('label', label);
    onChange('title', label);
    onChange('params', {});
  };

  return (
    <>
      <Field label="Title" required>
        <StyledInput value={data.title || ''} placeholder="e.g. Send welcome email" onChange={e => { onChange('title', e.target.value); onChange('label', e.target.value || 'Automated'); }} />
      </Field>
      <Field label="Action">
        <StyledSelect value={data.actionId || ''} onChange={e => handleActionChange(e.target.value)}>
          {automations.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
        </StyledSelect>
      </Field>
      {selectedAction?.params.map(param => (
        <Field key={param} label={`Param: ${param}`}>
          <StyledInput
            value={(data.params || {})[param] || ''}
            placeholder={`Enter ${param}...`}
            onChange={e => onChange('params', { ...(data.params || {}), [param]: e.target.value })}
          />
        </Field>
      ))}
    </>
  );
}

// ─── End Node Form ─────────────────────────────────────────────────────────────
export function EndForm({ data, onChange }: { data: any; onChange: (f: string, v: any) => void }) {
  return (
    <>
      <Field label="End message">
        <StyledInput value={data.endMessage || ''} placeholder="e.g. Onboarding complete" onChange={e => onChange('endMessage', e.target.value)} />
      </Field>
      <Field label="">
        <Toggle checked={!!data.showSummary} onChange={v => onChange('showSummary', v)} label="Show summary on completion" />
      </Field>
    </>
  );
}
