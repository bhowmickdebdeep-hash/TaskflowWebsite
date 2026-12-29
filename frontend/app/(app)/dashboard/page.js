'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Pill from '@/components/Pill';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { fmtDate, label } from '@/lib/format';

const BOX = {
  TODO: { bg: '#eceff5', fg: '#5a6784' }, IN_PROGRESS: { bg: '#e2ebff', fg: '#2152c9' },
  COMPLETED: { bg: '#e0f6ea', fg: '#138a4d' }, BLOCKED: { bg: '#fde4e6', fg: '#c22a3a' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/api/dashboard').then(setD).catch((e) => setError(e.message)); }, []);

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <Shell title="Dashboard" subtitle={`Welcome back, ${user?.firstName || ''}. Here is your project overview.`}>
      {error && <div className="error">{error}</div>}
      {!d && !error && <p className="muted">Loading...</p>}
      {d && (
        <div className="stack">
          <div className="grid4">
            {[['My Projects', d.myProjects, '#e2ebff'], ['Tasks in My Projects', d.tasksInMyProjects, '#ece5fb'],
              ['Assigned to Me', d.assignedToMe, '#e0f6ea'], ['Overdue Tasks', d.overdueTasks, '#fde4e6']].map(([t, v, c]) => (
              <div className="card stat" key={t}>
                <div className="ico" style={{ background: c }} />
                <div><small>{t}</small><strong>{pad(v)}</strong></div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14 }}>My Assigned Tasks by Status</h3>
            <div className="status-boxes">
              {Object.entries(d.assignedByStatus).map(([s, n]) => (
                <div key={s} className="sbox" style={{ background: BOX[s].bg, color: BOX[s].fg }}>
                  {label(s)} <b>{n}</b>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ margin: '8px 0 12px' }}>Recent Tasks</h3>
            <div className="card table-wrap" style={{ padding: 8 }}>
              <table>
                <thead><tr><th>Task</th><th>Project</th><th>Status</th><th>Due date</th></tr></thead>
                <tbody>
                  {d.recentTasks.length === 0 && <tr><td colSpan="4" className="muted">No tasks yet.</td></tr>}
                  {d.recentTasks.map((t) => (
                    <tr key={t.id}>
                      <td><Link href={`/tasks/${t.id}`}>{t.title}</Link></td>
                      <td>{t.projectName}</td>
                      <td><Pill value={t.status} /></td>
                      <td>{fmtDate(t.dueDate, true)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
