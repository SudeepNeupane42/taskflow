import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import StatsCard from './StatsCard';
import { TaskStatusChart } from '../charts/TaskChart';
import { CheckSquare, Users, Activity, AlertTriangle, Plus } from 'lucide-react';
import { usersService } from '@/services/users';
import { tasksService } from '@/services/tasks';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const ManagerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    todo: 0,
    riskCount: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, tasksData] = await Promise.all([
        usersService.getAllUsers(),
        tasksService.getAllTasks(),
      ]);

      setUsers(usersData);
      setTasks(tasksData);

      const completed = tasksData.filter(t => t.status === 'completed').length;
      const inProgress = tasksData.filter(t => t.status === 'in_progress').length;
      const todo = tasksData.filter(t => t.status === 'todo').length;
      const riskCount = tasksData.filter(t => (t.riskScore || 0) >= 70).length;

      setStats({
        total: tasksData.length,
        completed,
        inProgress,
        todo,
        riskCount,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalUsers = users.length;
  const activeUsers = users.filter(user => user.role !== 'admin').length;

  const topPerformers = users
    .filter(u => u.role === 'employee')
    .map(user => {
      // Check if user is in the assignees array for each task
      const userTasks = tasks.filter(t =>
        t.assignees && t.assignees.some((assignee: any) => assignee.id === user.id)
      );
      const completed = userTasks.filter(t => t.status === 'completed').length;
      return {
        id: user.id,
        name: user.name,
        completedTasks: completed,
        totalTasks: userTasks.length,
        completionRate: userTasks.length ? Math.round((completed / userTasks.length) * 100) : 0,
      };
    })
    .filter(p => p.totalTasks > 0) // Only show users who have tasks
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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Manager Dashboard</h1>
          <p className="text-muted-foreground text-sm">Team metrics and task management.</p>
        </div>
        <Button size="sm" className="rounded-xl shadow-sm" asChild>
          <NavLink to="/tasks/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Task
          </NavLink>
        </Button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value={totalUsers}
          icon={<Users className="w-6 h-6 text-primary" />}
          className="premium-card"
        />
        <StatsCard
          title="Active Team"
          value={activeUsers}
          icon={<Activity className="w-6 h-6 text-success" />}
          className="premium-card"
        />
        <StatsCard
          title="Total Tasks"
          value={stats.total}
          icon={<CheckSquare className="w-6 h-6 text-warning" />}
          className="premium-card"
        />
        <StatsCard
          title="Risk Alerts"
          value={stats.riskCount}
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          className={stats.riskCount > 0 ? "premium-card border-destructive/50 bg-destructive/5" : "premium-card"}
          trend={stats.riskCount > 0 ? { value: stats.riskCount, isPositive: false } : undefined}
        />
      </div>

      {/* Bento Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 auto-rows-[minmax(300px,auto)]">
        {/* Task Analytics - Full Width */}
        <div className="lg:col-span-12">
          <Card className="h-full glass-card overflow-hidden group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl font-bold">Task Analytics</CardTitle>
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

        {/* Top Performers Grid Unit */}
        <div className="lg:col-span-12">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Top Performance Units</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                          <p className="text-xs text-muted-foreground">{performer.completedTasks} tasks completed</p>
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
                  <div className="col-span-2 text-center py-10 text-muted-foreground">No performance data yet...</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default ManagerDashboard;
