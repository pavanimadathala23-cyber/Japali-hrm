import { RolePortalLogin } from '@/components/RolePortalLogin';

export default function HrManagementPortalPage() {
  return (
    <RolePortalLogin
      portalTitle="HR Management Portal"
      portalSubtitle="Sign in to manage employee records, leaves, performance, payroll and HR operations"
      iconType="hr"
      badgeGradient="from-[#E5A922] to-[#C96B16]"
      features={[
        'Employee Lifecycle',
        'Attendance & Leaves',
        'Performance & Appraisals',
        'Payroll & Salary Slips',
        'Documents & Compliance',
      ]}
      expectedRoles={['SUPER_ADMIN', 'ADMIN', 'HR_MANAGER']}
    />
  );
}
