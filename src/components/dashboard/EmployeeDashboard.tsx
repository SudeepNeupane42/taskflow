import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import StatsCard from './StatsCard';
import TaskCard from '../tasks/TaskCard';
import { Task } from '@/types/task';
import { CheckSquare, Clock, AlertTriangle, Calendar, TrendingUp } from 'lucide-react';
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-muted-foreground">Here's your task overview and progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="My Tasks"
          value={myTasks.length}
          icon={<CheckSquare className="w-6 h-6" />}
        />
        <StatsCard
          title="Completed"
          value={completedTasks}
          icon={<CheckSquare className="w-6 h-6" />}
          trend={{ value: 15, isPositive: true }}
        />
        <StatsCard
          title="In Progress"
          value={inProgressTasks}
          icon={<Clock className="w-6 h-6" />}
        />
        <StatsCard
          title="Overdue"
          value={overdueTasks}
          icon={<AlertTriangle className="w-6 h-6" />}
          className={overdueTasks > 0 ? "border-l-4 border-l-destructive" : ""}
        />
      </div>

      {/* Progress Overview */}
      <Card className="bg-gradient-card shadow-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-primary" />
            Overall Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Average completion</span>
              <span className="font-medium">{averageProgress}%</span>
            </div>
            <Progress value={averageProgress} className="h-3" />
            <div className="grid grid-cols-3 gap-4 text-center text-sm">
              <div>
                <p className="text-2xl font-bold text-success">{completedTasks}</p>
                <p className="text-muted-foreground">Completed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">{inProgressTasks}</p>
                <p className="text-muted-foreground">In Progress</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-muted-foreground">
                  {myTasks.length - completedTasks - inProgressTasks}
                </p>
                <p className="text-muted-foreground">To Do</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">My Tasks</h2>
            <Button variant="outline" size="sm" asChild>
              <NavLink to="/my-tasks">View All</NavLink>
            </Button>
          </div>
          
          <div className="space-y-4">
            {myTasks.length > 0 ? (
              myTasks.slice(0, 5).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  showAssignee={false}
                  onUpdateStatus={handleUpdateStatus}
                  onViewDetails={(taskId) => window.location.href = `/tasks/${taskId}`}
                />
              ))
            ) : (
              <Card className="bg-gradient-card shadow-card border-0">
                <CardContent className="p-12 text-center">
                  <CheckSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No tasks assigned</h3>
                  <p className="text-muted-foreground">
                    You don't have any tasks assigned yet
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center">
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
                    <div key={task.id} className="p-3 rounded-lg bg-background border">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-foreground text-sm line-clamp-2">
                          {task.title}
                        </h4>
                        <Badge 
                          variant="secondary"
                          className={
                            isOverdue ? 'bg-destructive text-destructive-foreground' :
                            isUrgent ? 'bg-warning text-warning-foreground' :
                            'bg-muted text-muted-foreground'
                          }
                        >
                          {isOverdue ? 'Overdue' : `${daysLeft}d left`}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Due {format(task.deadline, 'MMM dd, yyyy')}
                      </p>
                      <div className="mt-2">
                        <Progress value={task.completionPercentage} className="h-1" />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No upcoming deadlines
                </p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Clock className="w-4 h-4 mr-2" />
                Log Time
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <CheckSquare className="w-4 h-4 mr-2" />
                Update Progress
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="w-4 h-4 mr-2" />
                Request Time Off
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
