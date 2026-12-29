'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Pill from '@/components/Pill';
import { api } from '@/lib/api';
import { fmtDate } from '@/lib/format';

export default function ProjectDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/api/projects/${id}`).then(setData).catch((e) => setError(e.message)); }, [id]);

  async function remove() {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try { await api(`/api/projects/${id}`, { method: 'DELETE' }); router.push('/projects'); } catch (e) { setError(e.message); }
  }

  const p = data?.project;
  return (
    <Shell title="Project Details" subtitle={p ? `${p.name} / Task overview` : ''}>
      {error && <div className="error">{error}</div>}
      {p && (
        <div className="stack">
          <div className="card toolbar" style={{ alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <h2 style={{ fontSize: 26 }}>{p.name}</h2><Pill value={p.status} />
              </div>
              <p className="muted">Owner: {p.ownerName} &nbsp;&nbsp; Timeline: {fmtDate(p.startDate, true)} - {fmtDate(p.endDate, true)}</p>
              <p style={{ fontSize: 14 }}>{p.description}</p>
            </div>
            {p.canEdit && (
              <div className="actions" style={{ margin: 0 }}>
                <Link href={`/projects/${p.id}/edit`} className="btn light sm">Edit</Link>
                <button className="btn light sm" onClick={remove}>Delete</button>
              </div>
            )}
          </div>

          <div className="toolbar">
            <h3>Tasks in this project</h3>
            {p.canEdit && <Link href={`/tasks/new?projectId=${p.id}`} className="btn">+ Add Task</Link>}
          </div>
          <div className="card table-wrap" style={{ padding: 8 }}>
            <table>
              <thead><tr><th>Task</th><th>Assigned to</th><th>Priority</th><th>Status</th><th>Due</th></tr></thead>
              <tbody>
                {data.tasks.length === 0 && <tr><td colSpan="5" className="muted">No tasks in this project yet.</td></tr>}
                {data.tasks.map((t) => (
                  <tr key={t.id}>
                    <td><Link href={`/tasks/${t.id}`}>{t.title}</Link></td>
                    <td>{t.assignedToName}</td>
                    <td><Pill value={t.priority} /></td>
                    <td><Pill value={t.status} /></td>
                    <td>{fmtDate(t.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Shell>
  );
}
