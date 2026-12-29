'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import ProjectForm from '@/components/ProjectForm';
import { api } from '@/lib/api';

export default function EditProject() {
  const { id } = useParams();
  const router = useRouter();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/api/projects/${id}`).then((d) => setP(d.project)).catch((e) => setError(e.message));
  }, [id]);

  return (
    <Shell title="Edit Project" subtitle="Update project details and timeline.">
      {error && <div className="error">{error}</div>}
      {p && (
        <ProjectForm
          initial={p}
          submitLabel="Save Project"
          onSubmit={async (body) => {
            await api(`/api/projects/${id}`, { method: 'PUT', body });
            router.push(`/projects/${id}`);
          }}
        />
      )}
    </Shell>
  );
}
