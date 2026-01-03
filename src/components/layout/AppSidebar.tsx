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
  Settings,
  Award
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
        { icon: Award, label: 'Performance', href: '/performance' },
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
    <Sidebar collapsible="icon" className="border-r border-border/50 bg-background/50 backdrop-blur-xl">
      <SidebarHeader className="border-b border-border/10 p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-gradient-primary shadow-elegant">
            <CheckSquare className="size-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="grid flex-1 text-left leading-tight">
              <span className="truncate text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">TaskFlow</span>
              <span className="truncate text-[10px] uppercase tracking-widest font-bold text-primary/60">Intelligence Hub</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-2 py-4">
        {navGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label} className="px-3">
            {!isCollapsed && (
              <SidebarGroupLabel className="px-2 text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/50 mb-2">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item: any) => {
                  const Icon = item.icon;
                  const isActive = isActiveRoute(item.href);

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={cn(
                          "h-10 px-3 rounded-xl transition-all duration-200",
                          isActive
                            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                            : "hover:bg-secondary/50 hover:translate-x-1"
                        )}
                      >
                        <NavLink to={item.href}>
                          <Icon className={cn("size-4", isActive ? "text-primary" : "text-muted-foreground")} />
                          <span className={cn("font-medium", isActive ? "text-primary" : "text-foreground/80")}>{item.label}</span>
                          {item.badge && !isCollapsed && (
                            <Badge
                              className={cn(
                                "ml-auto text-[10px] h-4.5 px-1.5 rounded-full font-bold",
                                isActive
                                  ? "bg-primary text-white"
                                  : "bg-secondary text-muted-foreground border-none"
                              )}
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
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-border/10 bg-secondary/10 p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className={cn(
              "flex items-center gap-3 p-2 rounded-2xl transition-all",
              !isCollapsed && "bg-white/50 dark:bg-black/50 backdrop-blur-sm border border-white/20 dark:border-white/5 shadow-premium"
            )}>
              <Avatar className="h-9 w-9 rounded-xl shadow-elegant ring-2 ring-background">
                <AvatarFallback className="rounded-xl bg-gradient-to-br from-primary to-primary-glow text-white font-bold text-xs">
                  {userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <p className="truncate font-bold text-foreground">{userName}</p>
                  <p className="truncate text-[10px] font-bold text-muted-foreground/60 uppercase tracking-tighter">{userRole}</p>
                </div>
              )}
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem className="mt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className={cn(
                "w-full justify-start h-10 rounded-xl hover:bg-destructive/10 hover:text-destructive group transition-all",
                isCollapsed && "justify-center px-0"
              )}
            >
              <Activity className="size-4 text-muted-foreground group-hover:text-destructive" />
              {!isCollapsed && <span className="ml-3 font-bold text-xs uppercase tracking-wider">Sign Out</span>}
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}