import { ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';
import BreadcrumbNavigation from './Breadcrumb';
import QuickActions from './QuickActions';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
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
        <SidebarInset className="flex-1">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="flex-1" />
          </header>
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto">
              <BreadcrumbNavigation userRole={userRole} />
              <QuickActions userRole={userRole} />
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;