import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import StatsCard from './StatsCard';
import { Task } from '@/types/task';
import { CheckSquare, Clock, AlertTriangle, Calendar, ArrowRight, ListTodo } from 'lucide-react';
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

  const completedTasks = myTasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = myTasks.filter(task => task.status === 'in_progress').length;
  const todoTasks = myTasks.filter(task => task.status === 'todo').length;
  const overdueTasks = myTasks.filter(task =>
    new Date(task.deadline) < new Date() && task.status !== 'completed'
  ).length;

  const totalProgress = myTasks.reduce((acc, task) => acc + task.completionPercentage, 0);
  const averageProgress = myTasks.length ? Math.round(totalProgress / myTasks.length) : 0;

  const upcomingDeadlines = myTasks
    .filter(task => task.status !== 'completed')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome, <span className="text-primary">{user?.name}</span>
          </h1>
          <p className="text-muted-foreground text-sm">Here's an overview of your work progress.</p>
        </div>
        <Button className="rounded-xl shadow-sm" asChild>
          <NavLink to="/my-tasks" className="flex items-center gap-2">
            <ListTodo className="w-4 h-4" />
            View All My Tasks
            <ArrowRight className="w-4 h-4" />
          </NavLink>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Assigned"
          value={myTasks.length}
          icon={<CheckSquare className="w-6 h-6 text-primary" />}
          className="premium-card"
        />
        <StatsCard
          title="Completed"
          value={completedTasks}
          icon={<CheckSquare className="w-6 h-6 text-success" />}
          className="premium-card"
        />
        <StatsCard
          title="In Progress"
          value={inProgressTasks}
          icon={<Clock className="w-6 h-6 text-warning" />}
          className="premium-card"
        />
        <StatsCard
          title="Overdue"
          value={overdueTasks}
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          className={`premium-card ${overdueTasks > 0 ? "ring-2 ring-destructive/20 bg-destructive/5" : ""}`}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Progress */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center py-4">
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-secondary"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${averageProgress * 3.52} 352`}
                    className="text-primary transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">{averageProgress}%</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">Average task completion</p>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center pt-4 border-t border-border/50">
              <div>
                <p className="text-2xl font-bold text-muted-foreground">{todoTasks}</p>
                <p className="text-xs text-muted-foreground">To Do</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-warning">{inProgressTasks}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{completedTasks}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-primary" />
              Upcoming Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map((task) => {
                const daysLeft = Math.ceil(
                  (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                const isOverdue = daysLeft < 0;
                const isUrgent = daysLeft <= 2 && !isOverdue;

                return (
                  <NavLink
                    key={task.id}
                    to={`/tasks/${task.id}`}
                    className="block p-3 rounded-xl bg-secondary/30 border border-border/10 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h4 className="font-semibold text-sm leading-tight text-foreground/90 line-clamp-1">
                        {task.title}
                      </h4>
                      <Badge
                        variant="outline"
                        className={
                          isOverdue ? 'bg-destructive/10 text-destructive border-destructive/20' :
                            isUrgent ? 'bg-warning/10 text-warning border-warning/20' :
                              'bg-muted/50 text-muted-foreground border-transparent'
                        }
                      >
                        {isOverdue ? 'Overdue' : `${daysLeft}d left`}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{task.completionPercentage}% complete</span>
                        <span>{format(task.deadline, 'MMM dd, yyyy')}</span>
                      </div>
                      <Progress value={task.completionPercentage} className="h-1.5 bg-secondary" />
                    </div>
                  </NavLink>
                );
              })
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No upcoming deadlines</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Action */}
      {myTasks.length === 0 && (
        <Card className="glass-card">
          <CardContent className="p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-secondary/30 rounded-full flex items-center justify-center mx-auto">
              <CheckSquare className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No Tasks Assigned</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              You don't have any tasks assigned to you yet. Check back later or contact your manager.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EmployeeDashboard;
