import { RolePortalLogin } from '@/components/RolePortalLogin';

export default function AdminPortalPage() {
  return (
    <RolePortalLogin
      portalTitle="Admin Portal"
      portalSubtitle="Branch operations, employees, departments, announcements & reports"
      expectedRoles={['SUPER_ADMIN', 'ADMIN']}
    />
  );
}
