import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import StatsCard from './StatsCard';
import TaskCard from '../tasks/TaskCard';
import { Task } from '@/types/task';
import { CheckSquare, Clock, AlertTriangle, Calendar, TrendingUp, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { tasksService } from '@/services/tasks';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [myTasks, setMyTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  const loadTasks = async () => {
    if (!user) return;
    try {
      const tasks = await tasksService.getTasksByAssignee(user.id);
      setMyTasks(tasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (taskId: string, status: Task['status']) => {
    try {
      await tasksService.updateTask(taskId, {
        status,
        completion_percentage: status === 'completed' ? 100 : undefined,
      });
      setMyTasks(prev =>
        prev.map(task =>
          task.id === taskId
            ? {
              ...task,
              status,
              completionPercentage: status === 'completed' ? 100 : task.completionPercentage
            }
            : task
        )
      );
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const completedTasks = myTasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = myTasks.filter(task => task.status === 'in_progress').length;
  const overdueTasks = myTasks.filter(task =>
    new Date(task.deadline) < new Date() && task.status !== 'completed'
  ).length;

  const totalProgress = myTasks.reduce((acc, task) => acc + task.completionPercentage, 0);
  const averageProgress = myTasks.length ? Math.round(totalProgress / myTasks.length) : 0;

  const upcomingDeadlines = myTasks
    .filter(task => task.status !== 'completed')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome, <span className="text-primary">{user?.name}</span>
          </h1>
          <p className="text-muted-foreground text-sm">Track your progress and individual work streams.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-secondary/30 rounded-2xl border border-border/50">
          <div className="text-right">
            <p className="text-[10px] uppercase font-bold text-muted-foreground/60 leading-none">Global Flow</p>
            <p className="text-lg font-bold text-primary">{averageProgress}%</p>
          </div>
          <TrendingUp className="w-5 h-5 text-primary/60" />
        </div>
      </div>

      {/* Core Stats Card Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Assigned Initiatives"
          value={myTasks.length}
          icon={<CheckSquare className="w-6 h-6 text-primary" />}
          className="premium-card"
        />
        <StatsCard
          title="Victory Achievements"
          value={completedTasks}
          icon={<CheckSquare className="w-6 h-6 text-success" />}
          trend={{ value: 15, isPositive: true }}
          className="premium-card"
        />
        <StatsCard
          title="Current Flow"
          value={inProgressTasks}
          icon={<Clock className="w-6 h-6 text-warning" />}
          className="premium-card"
        />
        <StatsCard
          title="Pending Attention"
          value={overdueTasks}
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          className={`premium-card ${overdueTasks > 0 ? "ring-2 ring-destructive/20 bg-destructive/5" : ""}`}
        />
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Task Ecosystem - Large Space */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Task Ecosystem</h2>
              <p className="text-sm text-muted-foreground">Manage your prioritized work stream</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-full px-5 border-primary/20 hover:bg-primary/5 group" asChild>
              <NavLink to="/my-tasks" className="flex items-center gap-2">
                <span>Full Catalog</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </NavLink>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {myTasks.length > 0 ? (
              myTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="relative group overflow-hidden">
                  <div className="absolute inset-y-0 left-0 w-1.5 bg-primary/0 group-hover:bg-primary transition-all duration-300 rounded-full" />
                  <TaskCard
                    task={task}
                    showAssignee={false}
                    onUpdateStatus={handleUpdateStatus}
                    onViewDetails={(taskId) => window.location.href = `/tasks/${taskId}`}
                  />
                </div>
              ))
            ) : (
              <Card className="glass-card">
                <CardContent className="p-20 text-center space-y-4">
                  <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center mx-auto">
                    <CheckSquare className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Clear Workspace</h3>
                  <p className="text-muted-foreground max-w-xs mx-auto">
                    Excellent! You've navigated through all your assigned tasks. Take a moment to sync.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          {/* Deadline Watch */}
          <Card className="glass-card shadow-elegant">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold flex items-center">
                <Calendar className="w-5 h-5 mr-3 text-primary" />
                Time Sprints
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingDeadlines.length > 0 ? (
                upcomingDeadlines.map((task) => {
                  const daysLeft = Math.ceil(
                    (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                  );
                  const isOverdue = daysLeft < 0;
                  const isUrgent = daysLeft <= 2 && !isOverdue;

                  return (
                    <div key={task.id} className="p-4 rounded-[1.5rem] bg-secondary/30 border border-border/10 hover:bg-secondary/50 transition-colors">
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <h4 className="font-bold text-sm leading-tight text-foreground/90 line-clamp-2">
                          {task.title}
                        </h4>
                        <Badge
                          className={
                            isOverdue ? 'bg-destructive/10 text-destructive border-destructive/20' :
                              isUrgent ? 'bg-warning/10 text-warning border-warning/20' :
                                'bg-muted/50 text-muted-foreground border-transparent'
                          }
                        >
                          {isOverdue ? 'Overdue' : `${daysLeft}d`}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                          <span>{task.completionPercentage}% Flow</span>
                          <span>{format(task.deadline, 'MMM dd')}</span>
                        </div>
                        <Progress value={task.completionPercentage} className="h-1.5 bg-secondary" />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground py-10 italic">No immediate deadlines.</p>
              )}
            </CardContent>
          </Card>

          {/* Strategic Actions */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Strategic Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'Optimize Flow', icon: Clock, desc: 'Log your activity' },
                { label: 'Sync Progress', icon: CheckSquare, desc: 'Update latest status' },
                { label: 'Schedule Break', icon: Calendar, desc: 'Request time off' }
              ].map(action => (
                <Button key={action.label} variant="outline" className="w-full h-auto p-4 flex flex-col items-start gap-1 rounded-2xl border-primary/5 hover:border-primary/20 hover:bg-primary/5 transition-all text-left">
                  <div className="flex items-center gap-2">
                    <action.icon className="w-4 h-4 text-primary" />
                    <span className="font-bold text-sm">{action.label}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground ml-6 leading-none opacity-60">{action.desc}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
