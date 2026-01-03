import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import StatsCard from './StatsCard';
import { TaskStatusChart, PriorityChart } from '../charts/TaskChart';
import { CheckSquare, Clock, Users, AlertTriangle, Plus, TrendingUp, ArrowRight, Check } from 'lucide-react';
import { format } from 'date-fns';
import { tasksService } from '@/services/tasks';
import { usersService } from '@/services/users';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const ManagerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    todo: 0,
    overdue: 0,
  });
  const [priorityStats, setPriorityStats] = useState({
    high: 0,
    medium: 0,
    low: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksData, usersData] = await Promise.all([
        tasksService.getAllTasks(),
        usersService.getAllUsers(),
      ]);

      setTasks(tasksData);
      setUsers(usersData);

      const now = new Date();
      const completed = tasksData.filter(t => t.status === 'completed').length;
      const inProgress = tasksData.filter(t => t.status === 'in_progress').length;
      const todo = tasksData.filter(t => t.status === 'todo').length;
      const overdue = tasksData.filter(t => new Date(t.deadline) < now && t.status !== 'completed').length;

      setStats({
        total: tasksData.length,
        completed,
        inProgress,
        todo,
        overdue,
      });

      setPriorityStats({
        high: tasksData.filter(t => t.priority === 'high').length,
        medium: tasksData.filter(t => t.priority === 'medium').length,
        low: tasksData.filter(t => t.priority === 'low').length,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const recentTasks = tasks
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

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
    .slice(0, 5);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Operational Intelligence</h1>
          <p className="text-muted-foreground text-sm">Team output tracking and resource utilization.</p>
        </div>
        <Button size="sm" className="rounded-xl shadow-sm" asChild>
          <NavLink to="/tasks/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Task
          </NavLink>
        </Button>
      </div>

      {/* Interactive Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Projects"
          value={stats.total}
          icon={<CheckSquare className="w-6 h-6 text-primary" />}
          trend={{ value: 12, isPositive: true }}
          className="premium-card"
        />
        <StatsCard
          title="Success Rate"
          value={stats.completed}
          icon={<CheckSquare className="w-6 h-6 text-success" />}
          trend={{ value: 8, isPositive: true }}
          className="premium-card"
        />
        <StatsCard
          title="In Propagation"
          value={stats.inProgress}
          icon={<Clock className="w-6 h-6 text-warning" />}
          className="premium-card"
        />
        <StatsCard
          title="Critical Alerts"
          value={stats.overdue}
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          trend={{ value: -15, isPositive: false }}
          className="premium-card border-l-4 border-destructive/50"
        />
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 auto-rows-[minmax(350px,auto)]">
        {/* Analytics Hub */}
        <div className="lg:col-span-8 lg:row-span-2">
          <Card className="h-full glass-card overflow-hidden group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl font-bold">Operational Analytics</CardTitle>
              <nav className="flex gap-1 bg-secondary/30 p-1 rounded-xl">
                <Button variant="ghost" size="sm" className="rounded-lg h-7 px-3 text-[10px] uppercase font-bold text-primary bg-background shadow-premium">Status</Button>
                <Button variant="ghost" size="sm" className="rounded-lg h-7 px-3 text-[10px] uppercase font-bold text-muted-foreground">Priority</Button>
              </nav>
            </CardHeader>
            <CardContent className="h-[450px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full py-4">
                <TaskStatusChart
                  data={{
                    completed: stats.completed,
                    inProgress: stats.inProgress,
                    todo: stats.todo,
                  }}
                  type="bar"
                />
                <PriorityChart data={priorityStats} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Talent Leaderboard */}
        <div className="lg:col-span-4 lg:row-span-2">
          <Card className="h-full glass-card flex flex-col">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center">
                <TrendingUp className="w-5 h-5 mr-3 text-primary" />
                Talent Pulse
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              {topPerformers.length > 0 ? (
                topPerformers.map((performer, index) => (
                  <div key={performer.id} className="group p-4 rounded-2xl bg-secondary/30 border border-transparent hover:border-border/50 hover:bg-secondary/50 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          #{index + 1}
                        </div>
                        <p className="font-bold text-sm">{performer.name}</p>
                      </div>
                      <Badge variant="secondary" className="bg-success/10 text-success border-success/20 rounded-full text-[10px]">
                        {performer.completionRate}%
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase opacity-60">
                        <span>Utilization</span>
                        <span>{performer.completedTasks} / {performer.totalTasks} Units</span>
                      </div>
                      <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${performer.completionRate}%` }} />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 text-muted-foreground">Scanning for patterns...</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action stream - Full width integration */}
        <div className="lg:col-span-12">
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold">Recent Initiatives</CardTitle>
              <Button variant="outline" size="sm" className="rounded-full px-5 border-primary/10 hover:bg-primary/5" asChild>
                <NavLink to="/tasks">Exploration Hub</NavLink>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <div key={task.id} className="p-5 rounded-3xl bg-secondary/20 border border-border/50 hover:border-primary/20 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <Badge
                          className={
                            task.status === 'completed' ? 'bg-success/10 text-success border-success/20' :
                              task.status === 'in_progress' ? 'bg-primary/10 text-primary border-primary/20' :
                                'bg-muted/50 text-muted-foreground border-transparent'
                          }
                        >
                          {task.status.replace('_', ' ')}
                        </Badge>
                        <Badge variant="outline" className="border-border/50 text-[10px] uppercase tracking-tighter">
                          {task.priority}
                        </Badge>
                      </div>
                      <h4 className="font-bold text-sm mb-1 truncate group-hover:text-primary transition-colors">{task.title}</h4>
                      <p className="text-xs text-muted-foreground mb-4">Assigned to <span className="text-foreground/80 font-medium">{task.assigneeName}</span></p>

                      <div className="flex items-center justify-between pt-4 border-t border-border/10">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{format(task.deadline, 'MMM dd')}</span>
                        </div>
                        <Button variant="ghost" size="sm" className="h-7 w-7 rounded-full p-0 hover:bg-primary hover:text-white" asChild>
                          <NavLink to={`/tasks/${task.id}`}><Plus className="w-4 h-4 rotate-45" /></NavLink>
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-center text-muted-foreground py-10 italic">Workspace is currently clear.</p>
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
