import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search, Bell, BarChart3 } from 'lucide-react';
import { UserRole } from '@/types/auth';

interface QuickActionsProps {
  userRole: UserRole;
}

const QuickActions = ({ userRole }: QuickActionsProps) => {
  const getQuickActions = () => {
    const baseActions = [
      { icon: Bell, label: 'Notifications', href: '/notifications', variant: 'outline' as const },
      { icon: BarChart3, label: 'Reports', href: '/reports', variant: 'outline' as const },
    ];

    if (userRole === 'admin') {
      return [
        { icon: Plus, label: 'Create User', href: '/users/new', variant: 'default' as const },
        { icon: Search, label: 'All Tasks', href: '/tasks', variant: 'outline' as const },
        ...baseActions,
      ];
    }

    if (userRole === 'manager') {
      return [
        { icon: Plus, label: 'Create Task', href: '/tasks/new', variant: 'default' as const },
        { icon: Search, label: 'Manage Tasks', href: '/tasks', variant: 'outline' as const },
        ...baseActions,
      ];
    }

    return [
      { icon: Search, label: 'My Tasks', href: '/my-tasks', variant: 'outline' as const },
      ...baseActions,
    ];
  };

  const actions = getQuickActions();

  return (
    <div className="flex items-center gap-2">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.href}
            variant={action.variant}
            size="sm"
            asChild
            className="hidden md:flex items-center gap-2 h-9 px-4 rounded-full transition-all hover:scale-105"
          >
            <Link to={action.href}>
              <Icon className="w-4 h-4" />
              <span>{action.label}</span>
            </Link>
          </Button>
        );
      })}
    </div>
  );
};

export default QuickActions;