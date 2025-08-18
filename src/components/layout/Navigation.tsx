import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Plus, 
  Users, 
  LogOut,
  Menu,
  X,
  Bell,
  BarChart3,
  UserCircle,
  UserPlus,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types/auth';

interface NavigationProps {
  userRole: UserRole;
  userName: string;
  onLogout: () => void;
}

const Navigation = ({ userRole, userName, onLogout }: NavigationProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const getNavItems = () => {
    const baseItems = [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    ];

    const commonItems = [
      { icon: Bell, label: 'Notifications', href: '/notifications' },
      { icon: UserCircle, label: 'Profile', href: '/profile' },
    ];

    if (userRole === 'admin') {
      return [
        ...baseItems,
        { icon: Users, label: 'User Management', href: '/users' },
        { icon: UserPlus, label: 'Create User', href: '/users/new' },
        { icon: CheckSquare, label: 'All Tasks', href: '/tasks' },
        { icon: BarChart3, label: 'Reports', href: '/reports' },
        { icon: Clock, label: 'Activity Logs', href: '/activity' },
        ...commonItems,
      ];
    }

    if (userRole === 'manager') {
      return [
        ...baseItems,
        { icon: CheckSquare, label: 'Manage Tasks', href: '/tasks' },
        { icon: Plus, label: 'Create Task', href: '/tasks/new' },
        { icon: Users, label: 'Team Members', href: '/team' },
        { icon: BarChart3, label: 'Reports', href: '/reports' },
        { icon: Clock, label: 'Activity Logs', href: '/activity' },
        ...commonItems,
      ];
    }

    return [
      ...baseItems,
      { icon: CheckSquare, label: 'My Tasks', href: '/my-tasks' },
      ...commonItems,
    ];
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X /> : <Menu />}
      </Button>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full w-64 bg-gradient-card border-r shadow-card transform transition-transform duration-300 z-50",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">TaskFlow</h1>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                    isActive 
                      ? "bg-primary text-primary-foreground shadow-elegant" 
                      : "hover:bg-accent text-foreground"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User section */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t">
          <div className="flex items-center space-x-3 mb-4">
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {userName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{userName}</p>
              <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onLogout}
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </>
  );
};

export default Navigation;