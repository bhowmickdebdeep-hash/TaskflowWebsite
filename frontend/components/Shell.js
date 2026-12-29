'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth';

const LINKS = [
  { href: '/dashboard', text: 'Dashboard' },
  { href: '/projects', text: 'Projects' },
  { href: '/tasks', text: 'Tasks' },
];

export default function Shell({ title, subtitle, children }) {
  const { user, ready, token, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (ready && !token) router.replace('/login');
  }, [ready, token, router]);

  if (!ready || !token) return <div className="content muted">Loading...</div>;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">TASKFLOW<small>PROJECT &amp; TASK MANAGER</small></div>
        <nav className="nav">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? 'active' : ''}>
              {l.text}
            </Link>
          ))}
        </nav>
        <div className="spacer" />
        <div className="userbox">
          USER ACCOUNT
          <b>{user?.fullName}</b>
          <span>{user?.email}</span>
        </div>
        <button className="logout" onClick={() => { logout(); router.replace('/login'); }}>Logout</button>
      </aside>
      <main className="main">
        <div className="topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="chip-user">{user?.fullName}</div>
        </div>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
