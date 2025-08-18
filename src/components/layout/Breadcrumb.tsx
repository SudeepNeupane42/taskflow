import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { UserRole } from '@/types/auth';

interface BreadcrumbNavigationProps {
  userRole: UserRole;
}

const BreadcrumbNavigation = ({ userRole }: BreadcrumbNavigationProps) => {
  const location = useLocation();
  
  const getPageTitle = (path: string): string => {
    const routes: Record<string, string> = {
      '/dashboard': 'Dashboard',
      '/tasks': userRole === 'admin' ? 'All Tasks' : userRole === 'manager' ? 'Manage Tasks' : 'Tasks',
      '/tasks/new': 'Create Task',
      '/my-tasks': 'My Tasks',
      '/users': 'User Management',
      '/users/new': 'Create User',
      '/team': 'Team Members',
      '/profile': 'Profile',
      '/reports': 'Reports',
      '/notifications': 'Notifications',
      '/activity': 'Activity Logs',
    };

    // Handle dynamic routes
    if (path.match(/^\/tasks\/\d+$/)) return 'Task Details';
    if (path.match(/^\/tasks\/\d+\/edit$/)) return 'Edit Task';
    if (path.match(/^\/users\/\d+$/)) return 'User Details';

    return routes[path] || 'Page';
  };

  const generateBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs = [];

    // Always start with Dashboard as home
    breadcrumbs.push({
      label: 'Dashboard',
      path: '/dashboard',
      isActive: location.pathname === '/dashboard'
    });

    // Don't add breadcrumbs for dashboard itself
    if (location.pathname === '/dashboard') {
      return breadcrumbs;
    }

    let currentPath = '';
    
    for (let i = 0; i < pathSegments.length; i++) {
      currentPath += `/${pathSegments[i]}`;
      const isLast = i === pathSegments.length - 1;
      
      // Skip certain segments that don't need breadcrumbs
      if (pathSegments[i] === 'new' || pathSegments[i] === 'edit') {
        continue;
      }

      breadcrumbs.push({
        label: getPageTitle(currentPath),
        path: currentPath,
        isActive: isLast
      });
    }

    // Handle special cases for create and edit pages
    if (location.pathname.includes('/new')) {
      breadcrumbs.push({
        label: 'Create',
        path: location.pathname,
        isActive: true
      });
    } else if (location.pathname.includes('/edit')) {
      breadcrumbs.push({
        label: 'Edit',
        path: location.pathname,
        isActive: true
      });
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <Breadcrumb className="mb-6">
      <BreadcrumbList>
        {breadcrumbs.map((crumb, index) => (
          <div key={crumb.path} className="flex items-center">
            <BreadcrumbItem>
              {crumb.isActive ? (
                <BreadcrumbPage className="flex items-center">
                  {index === 0 && <Home className="w-4 h-4 mr-1" />}
                  {crumb.label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link to={crumb.path} className="flex items-center hover:text-primary">
                    {index === 0 && <Home className="w-4 h-4 mr-1" />}
                    {crumb.label}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && (
              <BreadcrumbSeparator>
                <ChevronRight className="w-4 h-4" />
              </BreadcrumbSeparator>
            )}
          </div>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default BreadcrumbNavigation;