import { RolePortalLogin } from '@/components/RolePortalLogin';

export default function HrManagementPortalPage() {
  return (
    <RolePortalLogin
      portalTitle="HR Management Portal"
      portalSubtitle="Onboarding, attendance corrections, leaves, documents, appraisals & payroll"
      expectedRoles={['SUPER_ADMIN', 'ADMIN', 'HR_MANAGER']}
    />
  );
}
