'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Pill from '@/components/Pill';
import { api } from '@/lib/api';
import { PRIORITIES, TASK_STATUSES, fmtDate, label } from '@/lib/format';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [f, setF] = useState({ search: '', projectId: '', status: '', priority: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { api('/api/projects').then(setProjects).catch(() => {}); }, []);

  const load = useCallback(() => {
    const q = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v && q.set(k, v));
    setLoading(true);
    api(`/api/tasks?${q}`).then(setTasks).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [f]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const active = [];
  if (f.status) active.push(`Status: ${label(f.status)}`);
  if (f.priority) active.push(`Priority: ${label(f.priority)}`);

  return (
    <Shell title="Tasks" subtitle="Find, filter and update work items.">
      {error && <div className="error">{error}</div>}
      <div className="toolbar" style={{ justifyContent: 'flex-end' }}>
        <Link href="/tasks/new" className="btn">+ Create Task</Link>
      </div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters">
          <input placeholder="Search title / description" value={f.search} onChange={set('search')} />
          <select value={f.projectId} onChange={set('projectId')}>
            <option value="">Project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={f.status} onChange={set('status')}>
            <option value="">Status</option>
            {TASK_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
          <select value={f.priority} onChange={set('priority')}>
            <option value="">Priority</option>
            {PRIORITIES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
          <button className="btn light" onClick={() => setF({ search: '', projectId: '', status: '', priority: '' })}>Clear All</button>
        </div>
        {active.length > 0 && <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>{active.map((a) => <span key={a} className="pill p-IN_PROGRESS">{a}</span>)}</div>}
      </div>

      <div className="toolbar">
        <h3>Matching tasks</h3><span className="muted">Showing {tasks.length} results</span>
      </div>
      <div className="card table-wrap" style={{ padding: 8 }}>
        <table>
          <thead><tr><th>Task</th><th>Project</th><th>Assigned</th><th>Priority</th><th>Status</th><th>Due</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan="6" className="muted">Loading...</td></tr>}
            {!loading && tasks.length === 0 && <tr><td colSpan="6" className="muted">No tasks match your filters.</td></tr>}
            {tasks.map((t) => (
              <tr key={t.id}>
                <td><Link href={`/tasks/${t.id}`}>{t.title}</Link></td>
                <td>{t.projectName}</td>
                <td>{t.assignedToName}</td>
                <td><Pill value={t.priority} /></td>
                <td><Pill value={t.status} /></td>
                <td>{fmtDate(t.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
