'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PRIORITIES, TASK_STATUSES, label } from '@/lib/format';

export default function TaskForm({ initial, submitLabel, onSubmit, presetProjectId }) {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    title: '', projectId: '', assignedUserId: '', priority: 'MEDIUM', status: 'TODO',
    dueDate: '', description: '', ...(initial || {}),
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    Promise.all([api('/api/projects'), api('/api/users')])
      .then(([p, u]) => {
        const mine = p.filter((x) => x.canEdit); // only projects I own
        setProjects(mine);
        setUsers(u);
        if (!initial && presetProjectId && mine.some((x) => String(x.id) === String(presetProjectId))) {
          setF((old) => ({ ...old, projectId: String(presetProjectId) }));
        }
      })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const project = projects.find((p) => String(p.id) === String(f.projectId));

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!f.title.trim() || !f.projectId || !f.assignedUserId || !f.dueDate) {
      return setError('Please fill all required (*) fields');
    }
    if (project && (f.dueDate < project.startDate || f.dueDate > project.endDate)) {
      return setError(`Due date must be within the project range (${project.startDate} to ${project.endDate})`);
    }
    setBusy(true);
    try {
      await onSubmit({
        title: f.title, projectId: Number(f.projectId), assignedUserId: Number(f.assignedUserId),
        priority: f.priority, status: f.status, dueDate: f.dueDate, description: f.description,
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <h2 style={{ marginBottom: 20 }}>Task details</h2>
      {error && <div className="error">{error}</div>}
      <div className="two">
        <div className="field"><label>Task Title *</label><input value={f.title} onChange={set('title')} /></div>
        <div className="field"><label>Project *</label>
          <select value={f.projectId} onChange={set('projectId')}>
            <option value="">Select project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>
      <div className="two">
        <div className="field"><label>Assigned User *</label>
          <select value={f.assignedUserId} onChange={set('assignedUserId')}>
            <option value="">Select user</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.fullName} ({u.username})</option>)}
          </select>
        </div>
        <div className="two">
          <div className="field"><label>Priority *</label>
            <select value={f.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{label(p)}</option>)}
            </select>
          </div>
          <div className="field"><label>Status *</label>
            <select value={f.status} onChange={set('status')}>
              {TASK_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="two">
        <div className="field"><label>Due Date *</label><input type="date" value={f.dueDate} onChange={set('dueDate')} /></div>
        <div className="field"><label>Description</label><textarea value={f.description || ''} onChange={set('description')} /></div>
      </div>
      <div className="info">
        Due date must be within the selected project date range.
        {project && <> ({project.startDate} to {project.endDate})</>}
      </div>
      <div className="actions">
        <button className="btn" disabled={busy}>{busy ? 'Saving...' : submitLabel}</button>
        <Link href="/tasks" className="btn light">Cancel</Link>
      </div>
    </form>
  );
}
