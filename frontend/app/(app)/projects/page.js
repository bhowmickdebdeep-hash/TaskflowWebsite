'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Pill from '@/components/Pill';
import { api } from '@/lib/api';
import { PROJECT_STATUSES, fmtRange, label } from '@/lib/format';

export default function ProjectsPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (search) q.set('search', search);
    if (status) q.set('status', status);
    setLoading(true);
    api(`/api/projects?${q}`).then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [search, status]);

  useEffect(() => {
    const t = setTimeout(load, 300); // debounce typing
    return () => clearTimeout(t);
  }, [load]);

  async function remove(id) {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try { await api(`/api/projects/${id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  }

  return (
    <Shell title="Projects" subtitle="Manage project timelines, status and tasks.">
      {error && <div className="error">{error}</div>}
      <div className="toolbar">
        <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 260 }}>
          <input placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ maxWidth: 200 }}>
            <option value="">All Statuses</option>
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
        <Link href="/projects/new" className="btn">+ Create Project</Link>
      </div>
      <h3 style={{ marginBottom: 12 }}>All Projects <span className="pill p-IN_PROGRESS">{items.length} total</span></h3>
      <div className="card table-wrap" style={{ padding: 8 }}>
        <table>
          <thead><tr><th>Project Name</th><th>Owner</th><th>Start - End</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan="5" className="muted">Loading...</td></tr>}
            {!loading && items.length === 0 && <tr><td colSpan="5" className="muted">No projects found.</td></tr>}
            {items.map((p) => (
              <tr key={p.id}>
                <td><Link href={`/projects/${p.id}`}>{p.name}</Link></td>
                <td>{p.ownerName}</td>
                <td>{fmtRange(p.startDate, p.endDate)}</td>
                <td><Pill value={p.status} /></td>
                <td style={{ display: 'flex', gap: 12 }}>
                  <Link href={`/projects/${p.id}`}>View</Link>
                  {p.canEdit && <Link href={`/projects/${p.id}/edit`}>Edit</Link>}
                  {p.canEdit && <a href="#" onClick={(e) => { e.preventDefault(); remove(p.id); }}>Delete</a>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
