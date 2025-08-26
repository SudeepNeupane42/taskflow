import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import StatsCard from './StatsCard';
import { TaskStatusChart } from '../charts/TaskChart';
import { ArrowRight, CheckSquare, Users, BarChart3, Settings, Activity, Shield } from 'lucide-react';
import { getTaskStats, mockUsers, getTopPerformers } from '@/data/mockData';

const AdminDashboard = () => {
  const taskStats = getTaskStats();
  const totalUsers = mockUsers.length;
  const activeUsers = mockUsers.filter(user => user.role !== 'admin').length;
  const managers = mockUsers.filter(user => user.role === 'manager').length;
  const employees = mockUsers.filter(user => user.role === 'employee').length;
  const topPerformers = getTopPerformers().slice(0, 3);

  const systemActivity = [
    { id: 1, action: 'New user registered', user: 'John Doe', time: '2 minutes ago', type: 'user' },
    { id: 2, action: 'Task completed', user: 'Anna Developer', time: '5 minutes ago', type: 'task' },
    { id: 3, action: 'Manager assigned task', user: 'Sarah Manager', time: '15 minutes ago', type: 'task' },
    { id: 4, action: 'System backup completed', user: 'System', time: '1 hour ago', type: 'system' },
    { id: 5, action: 'New project created', user: 'Sarah Manager', time: '2 hours ago', type: 'project' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and management</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <NavLink to="/settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </NavLink>
          </Button>
          <Button className="bg-gradient-primary hover:opacity-90" asChild>
            <NavLink to="/users/new">
              <Users className="w-4 h-4 mr-2" />
              Add User
            </NavLink>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Users"
          value={totalUsers}
          icon={<Users className="w-6 h-6" />}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Active Users"
          value={activeUsers}
          icon={<Activity className="w-6 h-6" />}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Total Tasks"
          value={taskStats.total}
          icon={<CheckSquare className="w-6 h-6" />}
        />
        <StatsCard
          title="System Health"
          value="99.9%"
          icon={<Shield className="w-6 h-6" />}
          trend={{ value: 0.1, isPositive: true }}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Task Overview Chart */}
          <TaskStatusChart 
            data={{
              completed: taskStats.completed,
              inProgress: taskStats.inProgress,
              todo: taskStats.todo,
            }}
            type="bar"
          />

          {/* User Management Overview */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">User Management</CardTitle>
              <Button variant="outline" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-2xl font-bold text-primary">{managers}</p>
                  <p className="text-sm text-muted-foreground">Managers</p>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-2xl font-bold text-success">{employees}</p>
                  <p className="text-sm text-muted-foreground">Employees</p>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-2xl font-bold text-warning">1</p>
                  <p className="text-sm text-muted-foreground">Admins</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-foreground">Recent Users</h4>
                {mockUsers.slice(0, 4).map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-background rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Badge 
                      variant="secondary"
                      className={
                        user.role === 'admin' ? 'bg-destructive text-destructive-foreground' :
                        user.role === 'manager' ? 'bg-primary text-primary-foreground' :
                        'bg-success text-success-foreground'
                      }
                    >
                      {user.role}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Top Performers */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Top Performers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topPerformers.map((performer, index) => (
                <div key={performer.id} className="flex items-center space-x-3 p-3 bg-background rounded-lg">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">{performer.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {performer.completedTasks} tasks completed
                    </p>
                  </div>
                  <Badge variant="secondary" className="bg-success text-success-foreground">
                    {performer.completionRate}%
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* System Activity */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {systemActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 bg-background rounded-lg">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'user' ? 'bg-primary' :
                    activity.type === 'task' ? 'bg-success' :
                    activity.type === 'system' ? 'bg-warning' :
                    'bg-muted'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.user}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;