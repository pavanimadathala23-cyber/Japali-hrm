import { RolePortalLogin } from '@/components/RolePortalLogin';

export default function SuperAdminPortalPage() {
  return (
    <RolePortalLogin
      portalTitle="Super Admin Portal"
      portalSubtitle="Company governance, branches, office IPs, policies & audit logs"
      expectedRoles={['SUPER_ADMIN']}
    />
  );
}
