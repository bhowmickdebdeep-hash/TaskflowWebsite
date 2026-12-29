import './globals.css';
import { AuthProvider } from '@/lib/auth';

export const metadata = { title: 'TaskFlow', description: 'Project & task management' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><AuthProvider>{children}</AuthProvider></body>
    </html>
  );
}
