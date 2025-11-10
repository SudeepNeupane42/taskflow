import { 
  LayoutDashboard, 
  CheckSquare, 
  Plus, 
  Users, 
  Bell,
  BarChart3,
  UserCircle,
  UserPlus,
  Clock,
  Activity,
  Settings
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { UserRole } from '@/types/auth';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { reportsService } from '@/services/reports';
import { notificationsService } from '@/services/notifications';
import { supabase } from '@/integrations/supabase/client';

interface AppSidebarProps {
  userRole: UserRole;
  userName: string;
  onLogout: () => void;
}

export function AppSidebar({ userRole, userName, onLogout }: AppSidebarProps) {
  const { state } = useSidebar();
  const location = useLocation();
  const isCollapsed = state === 'collapsed';
  const [taskCount, setTaskCount] = useState<number>(0);
  const [notificationCount, setNotificationCount] = useState<number>(0);

  useEffect(() => {
    loadCounts();
  }, [userRole]);

  const loadCounts = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Load task count based on role
      if (userRole === 'admin' || userRole === 'manager') {
        const count = await reportsService.getAllTasksCount();
        setTaskCount(count);
      } else {
        const count = await reportsService.getUserTaskCount(session.user.id);
        setTaskCount(count);
      }

      // Load notification count
      const notifCount = await notificationsService.getUnreadCount(session.user.id);
      setNotificationCount(notifCount);
    } catch (error) {
      console.error('Error loading counts:', error);
    }
  };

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
        { icon: CheckSquare, label: 'All Tasks', href: '/tasks', badge: taskCount > 0 ? taskCount.toString() : undefined },
      ]
    } : userRole === 'manager' ? {
      label: 'Task Management', 
      items: [
        { icon: CheckSquare, label: 'Manage Tasks', href: '/tasks', badge: taskCount > 0 ? taskCount.toString() : undefined },
        { icon: Plus, label: 'Create Task', href: '/tasks/new' },
      ]
    } : {
      label: 'My Work',
      items: [
        { icon: CheckSquare, label: 'My Tasks', href: '/my-tasks', badge: taskCount > 0 ? taskCount.toString() : undefined },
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
        { icon: Bell, label: 'Notifications', href: '/notifications', badge: notificationCount > 0 ? notificationCount.toString() : undefined },
        { icon: UserCircle, label: 'Profile', href: '/profile' },
        { icon: Settings, label: 'Settings', href: '/settings' },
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
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-primary">
            <CheckSquare className="size-4 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">TaskFlow</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        {navGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item: any) => {
                  const Icon = item.icon;
                  const isActive = isActiveRoute(item.href);
                  
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={isActive}>
                        <NavLink to={item.href}>
                          <Icon className="size-4" />
                          <span>{item.label}</span>
                          {item.badge && !isCollapsed && (
                            <Badge 
                              variant={isActive ? "secondary" : "outline"} 
                              className="ml-auto text-xs h-5 px-1.5"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
            {groupIndex < navGroups.length - 1 && <Separator className="mx-2" />}
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2 px-2 py-2">
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
                  {userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{userName}</span>
                  <span className="truncate text-xs text-muted-foreground capitalize">{userRole}</span>
                </div>
              )}
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onLogout}
              className={cn(
                "w-full justify-start h-8",
                isCollapsed && "justify-center px-2"
              )}
            >
              <Activity className="size-4" />
              {!isCollapsed && <span className="ml-2">Logout</span>}
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}