'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import TaskForm from '@/components/TaskForm';
import { api } from '@/lib/api';

export default function EditTask() {
  const { id } = useParams();
  const router = useRouter();
  const [t, setT] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/api/tasks/${id}`).then(setT).catch((e) => setError(e.message)); }, [id]);

  return (
    <Shell title="Edit Task" subtitle="Update task details.">
      {error && <div className="error">{error}</div>}
      {t && (
        <TaskForm
          submitLabel="Save Task"
          initial={{
            title: t.title, projectId: String(t.projectId), assignedUserId: String(t.assignedToId),
            priority: t.priority, status: t.status, dueDate: t.dueDate, description: t.description || '',
          }}
          onSubmit={async (body) => {
            await api(`/api/tasks/${id}`, { method: 'PUT', body });
            router.push(`/tasks/${id}`);
          }}
        />
      )}
    </Shell>
  );
}
