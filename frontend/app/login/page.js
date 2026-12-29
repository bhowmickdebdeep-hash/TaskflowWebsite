'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [usernameOrEmail, setU] = useState('');
  const [password, setP] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: { usernameOrEmail, password } });
      login(data);
      router.replace('/dashboard');
    } catch (err) {
      setError(err.message); setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="form-side">
        <div className="logo">TASKFLOW</div>
        <h1 style={{ fontSize: 34 }}>Welcome back</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Sign in to manage your projects and tasks.</p>
        <form onSubmit={submit} style={{ maxWidth: 380 }}>
          {error && <div className="error">{error}</div>}
          <div className="field"><label>Username or Email *</label>
            <input value={usernameOrEmail} onChange={(e) => setU(e.target.value)} required /></div>
          <div className="field"><label>Password *</label>
            <input type="password" value={password} onChange={(e) => setP(e.target.value)} required /></div>
          <button className="btn full" disabled={busy}>{busy ? 'Signing in...' : 'Login'}</button>
          {busy && <p className="muted">First request after idle can take up to a minute while the server wakes up.</p>}
          <p className="muted" style={{ textAlign: 'center', marginTop: 20 }}>
            New to TaskFlow? <Link href="/register">Create an account</Link>
          </p>
        </form>
      </div>
      <div className="hero-side">
        <h2>Everything your team needs<br />in one organized workspace.</h2>
        <p>Plan projects, assign tasks, track progress and collaborate securely with your team.</p>
        <div className="feat"><small>PROJECTS</small>Own and manage your projects</div>
        <div className="feat"><small>TASKS</small>Assign priorities and due dates</div>
        <div className="feat"><small>PROGRESS</small>Track the team workload</div>
      </div>
    </div>
  );
}
