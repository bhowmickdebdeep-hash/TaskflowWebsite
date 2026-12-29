'use client';
import Link from 'next/link';
import { useState } from 'react';
import { PROJECT_STATUSES, label } from '@/lib/format';

export default function ProjectForm({ initial, submitLabel, onSubmit }) {
  const [f, setF] = useState({
    name: '', description: '', startDate: '', endDate: '', status: 'ACTIVE', ...(initial || {}),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!f.name.trim()) return setError('Project name is required');
    if (f.startDate && f.endDate && f.endDate < f.startDate) return setError('End date must be on or after start date');
    setBusy(true);
    try {
      await onSubmit({ name: f.name, description: f.description, startDate: f.startDate, endDate: f.endDate, status: f.status });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="row">
      <div className="card col">
        <h2 style={{ marginBottom: 20 }}>Project information</h2>
        {error && <div className="error">{error}</div>}
        <div className="field"><label>Project Name *</label><input value={f.name} onChange={set('name')} /></div>
        <div className="field"><label>Description</label><textarea value={f.description || ''} onChange={set('description')} /></div>
        <div className="two">
          <div className="field"><label>Start Date *</label><input type="date" required value={f.startDate} onChange={set('startDate')} /></div>
          <div className="field"><label>End Date *</label><input type="date" required value={f.endDate} onChange={set('endDate')} /></div>
        </div>
        <div className="field"><label>Status *</label>
          <select value={f.status} onChange={set('status')}>
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
        <div className="actions">
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : submitLabel}</button>
          <Link href="/projects" className="btn light">Cancel</Link>
        </div>
      </div>
      <div className="card" style={{ width: 260, background: '#e8f0ff' }}>
        <b style={{ color: '#2563eb', fontSize: 12 }}>BEFORE SAVING</b>
        <p style={{ fontSize: 13 }}>Project name is required. End date must be on or after start date.</p>
        <hr style={{ border: 0, borderTop: '1px solid #c9d8f8' }} />
        <p className="muted">Owner is automatically selected from your login session.</p>
      </div>
    </form>
  );
}
