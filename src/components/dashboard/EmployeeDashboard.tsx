import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import StatsCard from './StatsCard';
import TaskCard from '../tasks/TaskCard';
import { CheckSquare, Clock, AlertTriangle, Calendar, TrendingUp } from 'lucide-react';
import { getTasksByAssignee, mockUsers } from '@/data/mockData';
import { TaskStatus } from '@/types/task';
import { format } from 'date-fns';

const EmployeeDashboard = () => {
  // Simulate current user being employee with ID '3' (Mike Employee)
  const currentUserId = '3';
  const currentUser = mockUsers.find(u => u.id === currentUserId);
  
  const [tasks, setTasks] = useState(getTasksByAssignee(currentUserId));

  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in_progress').length;
  const overdueTasks = tasks.filter(task => 
    new Date(task.deadline) < new Date() && task.status !== 'completed'
  ).length;
  
  const totalProgress = tasks.reduce((acc, task) => acc + task.completionPercentage, 0);
  const averageProgress = tasks.length ? Math.round(totalProgress / tasks.length) : 0;

  const handleUpdateStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { 
              ...task, 
              status: newStatus,
              completionPercentage: newStatus === 'completed' ? 100 : 
                                   newStatus === 'in_progress' ? Math.max(task.completionPercentage, 25) : 
                                   task.completionPercentage,
              updatedAt: new Date()
            }
          : task
      )
    );
  };

  const upcomingDeadlines = tasks
    .filter(task => task.status !== 'completed')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {currentUser?.name}!
        </h1>
        <p className="text-muted-foreground">Here's your task overview and progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="My Tasks"
          value={tasks.length}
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
                  {tasks.length - completedTasks - inProgressTasks}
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
            <div className="flex gap-2">
              <Button variant="outline" size="sm">All</Button>
              <Button variant="outline" size="sm">In Progress</Button>
              <Button variant="outline" size="sm">Pending</Button>
            </div>
          </div>
          
          <div className="space-y-4">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                showAssignee={false}
                onUpdateStatus={handleUpdateStatus}
                onViewDetails={(taskId) => console.log('View task:', taskId)}
              />
            ))}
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
              {upcomingDeadlines.map((task) => {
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
              })}
              
              {upcomingDeadlines.length === 0 && (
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