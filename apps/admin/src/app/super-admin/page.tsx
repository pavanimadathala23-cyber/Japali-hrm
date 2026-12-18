import { RolePortalLogin } from '@/components/RolePortalLogin';

export default function SuperAdminPortalPage() {
  return (
    <RolePortalLogin
      portalTitle="Super Admin Portal"
      portalSubtitle="Sign in to manage and control the entire Japali Smart HRMS platform"
      iconType="crown"
      badgeGradient="from-[#D96B27] to-[#9E0B0F]"
      features={[
        'Complete System Control',
        'User & Role Management',
        'Company & Branch Settings',
        'Security & Audit Logs',
        'System Configuration',
      ]}
      expectedRoles={['SUPER_ADMIN']}
    />
  );
}
