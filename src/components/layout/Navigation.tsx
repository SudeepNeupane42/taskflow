import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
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
  Clock,
  Settings,
  FileText,
  Activity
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

  const getNavGroups = () => {
    const baseGroup = {
      label: 'Overview',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
      ]
    };

    const taskGroups = userRole === 'admin' ? {
      label: 'Task Management',
      items: [
        { icon: CheckSquare, label: 'All Tasks', href: '/tasks', badge: '12' },
      ]
    } : userRole === 'manager' ? {
      label: 'Task Management', 
      items: [
        { icon: CheckSquare, label: 'Manage Tasks', href: '/tasks', badge: '8' },
        { icon: Plus, label: 'Create Task', href: '/tasks/new' },
      ]
    } : {
      label: 'My Work',
      items: [
        { icon: CheckSquare, label: 'My Tasks', href: '/my-tasks', badge: '5' },
      ]
    };

    const userGroups = userRole === 'admin' ? {
      label: 'User Management',
      items: [
        { icon: Users, label: 'All Users', href: '/users' },
        { icon: UserPlus, label: 'Create User', href: '/users/new' },
      ]
    } : userRole === 'manager' ? {
      label: 'Team Management',
      items: [
        { icon: Users, label: 'Team Members', href: '/team' },
      ]
    } : null;

    const analyticsGroup = (userRole === 'admin' || userRole === 'manager') ? {
      label: 'Analytics & Reports',
      items: [
        { icon: BarChart3, label: 'Reports', href: '/reports' },
        { icon: Clock, label: 'Activity Logs', href: '/activity' },
      ]
    } : null;

    const personalGroup = {
      label: 'Personal',
      items: [
        { icon: Bell, label: 'Notifications', href: '/notifications', badge: '3' },
        { icon: UserCircle, label: 'Profile', href: '/profile' },
      ]
    };

    return [baseGroup, taskGroups, userGroups, analyticsGroup, personalGroup].filter(Boolean);
  };

  const navGroups = getNavGroups();

  const isActiveRoute = (href: string) => {
    if (href === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(href);
  };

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

          <nav className="space-y-6">
            {navGroups.map((group, groupIndex) => (
              <div key={group.label}>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  {group.label}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item: any) => {
                    const Icon = item.icon;
                    const isActive = isActiveRoute(item.href);
                    
                    return (
                      <Link
                        key={item.href}
                        to={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-200 group",
                          isActive 
                            ? "bg-primary text-primary-foreground shadow-elegant" 
                            : "hover:bg-accent text-foreground hover:translate-x-1"
                        )}
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className={cn(
                            "w-5 h-5 transition-colors",
                            isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                          )} />
                          <span className="font-medium">{item.label}</span>
                        </div>
                        {item.badge && (
                          <Badge 
                            variant={isActive ? "secondary" : "outline"} 
                            className="text-xs h-5 px-1.5"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    );
                  })}
                </div>
                {groupIndex < navGroups.length - 1 && (
                  <Separator className="mt-4" />
                )}
              </div>
            ))}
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