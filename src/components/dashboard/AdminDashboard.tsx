import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import StatsCard from './StatsCard';
import { TaskStatusChart } from '../charts/TaskChart';
import { ArrowRight, CheckSquare, Users, Activity, Shield } from 'lucide-react';
import { usersService } from '@/services/users';
import { tasksService } from '@/services/tasks';
import { activityLogsService } from '@/services/activityLogs';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    todo: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, tasksData, activitiesData] = await Promise.all([
        usersService.getAllUsers(),
        tasksService.getAllTasks(),
        activityLogsService.getAllActivityLogs(),
      ]);

      setUsers(usersData);
      setTasks(tasksData);
      setActivities(activitiesData.slice(0, 5));

      const completed = tasksData.filter(t => t.status === 'completed').length;
      const inProgress = tasksData.filter(t => t.status === 'in_progress').length;
      const todo = tasksData.filter(t => t.status === 'todo').length;

      setStats({
        total: tasksData.length,
        completed,
        inProgress,
        todo,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalUsers = users.length;
  const activeUsers = users.filter(user => user.role !== 'admin').length;
  const managers = users.filter(user => user.role === 'manager').length;
  const employees = users.filter(user => user.role === 'employee').length;

  const topPerformers = users
    .filter(u => u.role === 'employee')
    .map(user => {
      const userTasks = tasks.filter(t => t.assigneeId === user.id);
      const completed = userTasks.filter(t => t.status === 'completed').length;
      return {
        id: user.id,
        name: user.name,
        completedTasks: completed,
        totalTasks: userTasks.length,
        completionRate: userTasks.length ? Math.round((completed / userTasks.length) * 100) : 0,
      };
    })
    .sort((a, b) => b.completionRate - a.completionRate)
    .slice(0, 3);

  if (loading) {
    return <LoadingSpinner />;
  }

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
          value={stats.total}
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
              completed: stats.completed,
              inProgress: stats.inProgress,
              todo: stats.todo,
            }}
            type="bar"
          />

          {/* User Management Overview */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">User Management</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <NavLink to="/users">View All</NavLink>
              </Button>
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
                  <p className="text-2xl font-bold text-warning">{users.filter(u => u.role === 'admin').length}</p>
                  <p className="text-sm text-muted-foreground">Admins</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-foreground">Recent Users</h4>
                {users.slice(0, 4).map((user) => (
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
              {topPerformers.length > 0 ? (
                topPerformers.map((performer, index) => (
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
                ))
              ) : (
                <p className="text-center text-muted-foreground py-4">No data available</p>
              )}
            </CardContent>
          </Card>

          {/* System Activity */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activities.length > 0 ? (
                activities.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 bg-background rounded-lg">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      activity.entity_type === 'user' ? 'bg-primary' :
                      activity.entity_type === 'task' ? 'bg-success' :
                      'bg-muted'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.userName}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-4">No recent activity</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
