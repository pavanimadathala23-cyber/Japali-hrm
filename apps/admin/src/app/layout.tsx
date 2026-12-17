import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Smart HRMS — Japali Admin Panel',
  description: 'Employee & Workforce Management System',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
