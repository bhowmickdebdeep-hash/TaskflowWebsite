'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import TaskForm from '@/components/TaskForm';
import { api } from '@/lib/api';

export default function NewTask() {
  const router = useRouter();
  const [preset, setPreset] = useState(null);

  useEffect(() => {
    setPreset(new URLSearchParams(window.location.search).get('projectId') || '');
  }, []);

  return (
    <Shell title="Create Task" subtitle="Assign a task under a project you own.">
      {preset !== null && (
        <TaskForm
          presetProjectId={preset}
          submitLabel="Save Task"
          onSubmit={async (body) => {
            const t = await api('/api/tasks', { method: 'POST', body });
            router.push(`/tasks/${t.id}`);
          }}
        />
      )}
    </Shell>
  );
}
