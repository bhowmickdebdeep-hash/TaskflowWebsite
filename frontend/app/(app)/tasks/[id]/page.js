'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import Pill from '@/components/Pill';
import { api } from '@/lib/api';
import { TASK_STATUSES, fmtDate, label } from '@/lib/format';

export default function TaskDetails() {
  const { id } = useParams();
  const [t, setT] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/api/tasks/${id}`).then((d) => { setT(d); setStatus(d.status); }).catch((e) => setError(e.message));
  }, [id]);

  async function save() {
    setError(''); setOk(''); setBusy(true);
    try {
      const d = await api(`/api/tasks/${id}/status`, { method: 'PATCH', body: { status } });
      setT(d); setOk('Status updated');
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  return (
    <Shell title="Task Details" subtitle="View assigned work and update progress.">
      {error && <div className="error">{error}</div>}
      {t && (
        <div className="row">
          <div className="card col">
            <div className="toolbar" style={{ alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: 26, marginBottom: 12 }}>{t.title}</h2>
                <div style={{ display: 'flex', gap: 10 }}><Pill value={t.priority} /><Pill value={t.status} /></div>
              </div>
              {t.canEditAll && <Link href={`/tasks/${t.id}/edit`} className="btn light sm">Edit Task</Link>}
            </div>
            <dl className="detail-grid">
              <dt>Project</dt><dd><Link href={`/projects/${t.projectId}`}>{t.projectName}</Link></dd>
              <dt>Assigned to</dt><dd>{t.assignedToName}</dd>
              <dt>Created by</dt><dd>{t.createdByName}</dd>
              <dt>Due date</dt><dd>{fmtDate(t.dueDate, true)}</dd>
              {t.description && (<><dt>Description</dt><dd style={{ fontWeight: 400 }}>{t.description}</dd></>)}
            </dl>
          </div>

          <div style={{ width: 300 }} className="stack">
            <div className="card">
              <h3>Update My Task</h3>
              <p className="muted">You can update status of tasks assigned to you.</p>
              {ok && <div className="success">{ok}</div>}
              <div className="field"><label>Task Status *</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={!t.canUpdateStatus}>
                  {TASK_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                </select>
              </div>
              <button className="btn full" onClick={save} disabled={busy || !t.canUpdateStatus}>
                {busy ? 'Saving...' : 'Save Status'}
              </button>
            </div>
            <div className="info warn">
              <b>PERMISSION RULE</b>
              <p style={{ margin: '8px 0 0' }}>Assignees cannot change title, priority, project or due date. Owner can edit all permitted fields.</p>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
