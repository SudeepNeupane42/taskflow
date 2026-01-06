import { ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';
import BreadcrumbNavigation from './Breadcrumb';
import QuickActions from './QuickActions';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { UserRole } from '@/types/auth';

interface DashboardLayoutProps {
  children: ReactNode;
  userRole: UserRole;
  userName: string;
  userAvatar?: string;
  onLogout: () => void;
}

const DashboardLayout = ({ children, userRole, userName, userAvatar, onLogout }: DashboardLayoutProps) => {
  return (
    <SidebarProvider>
      <AppSidebar userRole={userRole} userName={userName} userAvatar={userAvatar} onLogout={onLogout} />
      <SidebarInset className="bg-background/50 backdrop-blur-sm">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b px-6 glass-morphism shadow-sm">
          <BreadcrumbNavigation userRole={userRole} />
          <div className="flex items-center gap-4">
            <QuickActions userRole={userRole} />
          </div>
        </header>
        <main className="flex-1 p-8 lg:p-10 max-w-[1600px] mx-auto w-full">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;