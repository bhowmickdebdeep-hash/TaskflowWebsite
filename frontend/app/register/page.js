'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [f, setF] = useState({ firstName: '', lastName: '', username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (f.password.length < 8) return setError('Password must be at least 8 characters');
    if (f.password !== f.confirmPassword) return setError('Passwords do not match');
    setBusy(true);
    try {
      const data = await api('/api/auth/register', { method: 'POST', body: f });
      login(data);
      router.replace('/dashboard');
    } catch (err) {
      setError(err.message); setBusy(false);
    }
  }

  return (
    <div className="reg">
      <div className="hero-side">
        <div className="logo">TASKFLOW</div>
        <h2>Create your account and start organizing your work.</h2>
        <p>Secure credentials, clear validation and a seamless onboarding experience.</p>
      </div>
      <div className="form-side">
        <form onSubmit={submit} className="card">
          <h2>Create your account</h2>
          <p className="muted" style={{ marginBottom: 20 }}>Fields marked * are required.</p>
          {error && <div className="error">{error}</div>}
          <div className="two">
            <div className="field"><label>First Name *</label><input value={f.firstName} onChange={set('firstName')} required /></div>
            <div className="field"><label>Last Name *</label><input value={f.lastName} onChange={set('lastName')} required /></div>
          </div>
          <div className="two">
            <div className="field"><label>Username *</label><input value={f.username} onChange={set('username')} required minLength={3} /></div>
            <div className="field"><label>Email Address *</label><input type="email" value={f.email} onChange={set('email')} required /></div>
          </div>
          <div className="two">
            <div className="field"><label>Password *</label><input type="password" value={f.password} onChange={set('password')} required /></div>
            <div className="field"><label>Confirm Password *</label><input type="password" value={f.confirmPassword} onChange={set('confirmPassword')} required /></div>
          </div>
          <div className="actions" style={{ alignItems: 'center' }}>
            <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
            <span className="muted">Already registered? <Link href="/login">Login</Link></span>
          </div>
        </form>
      </div>
    </div>
  );
}
