'use client';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import ProjectForm from '@/components/ProjectForm';
import { api } from '@/lib/api';

export default function NewProject() {
  const router = useRouter();
  return (
    <Shell title="Create Project" subtitle="Add a project and define its timeline.">
      <ProjectForm
        submitLabel="Save Project"
        onSubmit={async (body) => {
          const p = await api('/api/projects', { method: 'POST', body });
          router.push(`/projects/${p.id}`);
        }}
      />
    </Shell>
  );
}
