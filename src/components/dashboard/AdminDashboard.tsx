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
    <div className="space-y-8 pb-20">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Admin Overview</h1>
          <p className="text-muted-foreground text-sm">System metrics and organizational management.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" className="rounded-xl" asChild>
            <NavLink to="/settings">
              Settings
            </NavLink>
          </Button>
          <Button size="sm" className="rounded-xl shadow-sm" asChild>
            <NavLink to="/users/new">
              <Users className="w-4 h-4 mr-2" />
              Add User
            </NavLink>
          </Button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Global Reach"
          value={totalUsers}
          icon={<Users className="w-6 h-6 text-primary" />}
          trend={{ value: 8, isPositive: true }}
          className="premium-card"
        />
        <StatsCard
          title="Active Energy"
          value={activeUsers}
          icon={<Activity className="w-6 h-6 text-success" />}
          trend={{ value: 12, isPositive: true }}
          className="premium-card"
        />
        <StatsCard
          title="Total Initiatives"
          value={stats.total}
          icon={<CheckSquare className="w-6 h-6 text-warning" />}
          className="premium-card"
        />
        <StatsCard
          title="System Integrity"
          value="99.9%"
          icon={<Shield className="w-6 h-6 text-primary" />}
          trend={{ value: 0.1, isPositive: true }}
          className="premium-card"
        />
      </div>

      {/* Bento Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 auto-rows-[minmax(300px,auto)]">
        {/* Task Analytics - Large Bento Unit */}
        <div className="lg:col-span-8 lg:row-span-2">
          <Card className="h-full glass-card overflow-hidden group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl font-bold">In-depth Task Analytics</CardTitle>
              <Activity className="w-5 h-5 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
            </CardHeader>
            <CardContent className="h-[400px]">
              <TaskStatusChart
                data={{
                  completed: stats.completed,
                  inProgress: stats.inProgress,
                  todo: stats.todo,
                }}
                type="bar"
              />
            </CardContent>
          </Card>
        </div>

        {/* User Distribution - Tall Bento Unit */}
        <div className="lg:col-span-4 lg:row-span-2">
          <Card className="h-full glass-card flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold">User Landscape</CardTitle>
              <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0" asChild>
                <NavLink to="/users"><ArrowRight className="w-4 h-4" /></NavLink>
              </Button>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="grid grid-cols-3 gap-2 mb-8">
                {[
                  { label: 'Managers', val: managers, color: 'primary' },
                  { label: 'Employees', val: employees, color: 'success' },
                  { label: 'Admins', val: users.filter(u => u.role === 'admin').length, color: 'warning' }
                ].map(item => (
                  <div key={item.label} className="text-center p-3 rounded-2xl bg-secondary/50 border border-border/50">
                    <p className={`text-xl font-bold text-${item.color === 'primary' ? 'primary' : item.color}`}>{item.val}</p>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground/60">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 flex-1">
                <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest pl-1">Recent Onboarding</p>
                {users.slice(0, 5).map((user) => (
                  <div key={user.id} className="group flex items-center justify-between p-3 rounded-2xl hover:bg-secondary/50 transition-colors border border-transparent hover:border-border/50">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10 border-2 border-background shadow-sm">
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="overflow-hidden">
                        <p className="font-semibold text-sm truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Performers Grid Unit */}
        <div className="lg:col-span-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Top Performance units</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topPerformers.length > 0 ? (
                  topPerformers.map((performer, index) => (
                    <div key={performer.id} className="relative overflow-hidden p-4 rounded-2xl bg-secondary/30 border border-border/50 group">
                      <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Activity className="w-12 h-12" />
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{performer.name}</p>
                          <p className="text-xs text-muted-foreground">{performer.completedTasks} units completed</p>
                        </div>
                      </div>
                      <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-primary h-full transition-all duration-1000"
                          style={{ width: `${performer.completionRate}%` }}
                        />
                      </div>
                      <p className="text-[10px] font-bold text-right mt-1 text-primary">{performer.completionRate}% Efficiency</p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-10 text-muted-foreground">Pulse check in progress...</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Stream Section */}
        <div className="lg:col-span-6">
          <Card className="glass-card h-full">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Live System Stream</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activities.length > 0 ? (
                activities.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-4 p-3 rounded-2xl bg-secondary/20 border border-border/50">
                    <div className={`w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)] ${activity.entity_type === 'user' ? 'bg-primary animate-pulse' :
                      activity.entity_type === 'task' ? 'bg-success' :
                        'bg-muted'
                      }`} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.userName}</p>
                    </div>
                    <div className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-tighter">
                      {activity.entity_type}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-10 italic">Quiet at the moment...</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
