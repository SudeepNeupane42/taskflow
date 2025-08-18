import { ReactNode } from 'react';
import Navigation from './Navigation';
import BreadcrumbNavigation from './Breadcrumb';
import QuickActions from './QuickActions';
import { UserRole } from '@/types/auth';

interface DashboardLayoutProps {
  children: ReactNode;
  userRole: UserRole;
  userName: string;
  onLogout: () => void;
}

const DashboardLayout = ({ children, userRole, userName, onLogout }: DashboardLayoutProps) => {
  return (
    <div className="flex min-h-screen bg-background">
      <Navigation userRole={userRole} userName={userName} onLogout={onLogout} />
      <main className="flex-1 md:ml-64 p-6">
        <div className="pt-16 md:pt-0 max-w-7xl mx-auto">
          <BreadcrumbNavigation userRole={userRole} />
          <QuickActions userRole={userRole} />
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;