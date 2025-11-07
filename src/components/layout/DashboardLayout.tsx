import { ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';
import BreadcrumbNavigation from './Breadcrumb';
import QuickActions from './QuickActions';
import { SidebarProvider } from '@/components/ui/sidebar';
import { UserRole } from '@/types/auth';

interface DashboardLayoutProps {
  children: ReactNode;
  userRole: UserRole;
  userName: string;
  onLogout: () => void;
}

const DashboardLayout = ({ children, userRole, userName, onLogout }: DashboardLayoutProps) => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar userRole={userRole} userName={userName} onLogout={onLogout} />
        <div className="flex-1 flex flex-col w-full">
          <header className="flex h-14 items-center border-b px-4 bg-background">
            <BreadcrumbNavigation userRole={userRole} />
          </header>
          <main className="flex-1 p-6 w-full max-w-full">
            <QuickActions userRole={userRole} />
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;