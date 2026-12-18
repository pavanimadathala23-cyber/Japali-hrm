import { RolePortalLogin } from '@/components/RolePortalLogin';

export default function AdminPortalPage() {
  return (
    <RolePortalLogin
      portalTitle="Admin Portal"
      portalSubtitle="Sign in to manage operations, employees, reports and HR processes"
      iconType="admin"
      badgeGradient="from-[#E07126] to-[#B5370F]"
      features={[
        'Employee Management',
        'Attendance & Leaves',
        'Tasks & Projects',
        'Payroll & Payslips',
        'Reports & Analytics',
      ]}
      expectedRoles={['SUPER_ADMIN', 'ADMIN']}
    />
  );
}
