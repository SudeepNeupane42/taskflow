import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import StatsCard from './StatsCard';
import { TaskStatusChart, PriorityChart } from '../charts/TaskChart';
import { CheckSquare, Clock, Users, AlertTriangle, Plus, TrendingUp } from 'lucide-react';
import { getTaskStats, getPriorityStats, getTopPerformers, mockTasks } from '@/data/mockData';
import { format } from 'date-fns';

const ManagerDashboard = () => {
  const taskStats = getTaskStats();
  const priorityStats = getPriorityStats();
  const topPerformers = getTopPerformers().slice(0, 5);
  const recentTasks = mockTasks.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manager Dashboard</h1>
          <p className="text-muted-foreground">Track team progress and manage tasks</p>
        </div>
        <Button className="bg-gradient-primary hover:opacity-90">
          <Plus className="w-4 h-4 mr-2" />
          Create Task
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={taskStats.total}
          icon={<CheckSquare className="w-6 h-6" />}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Completed"
          value={taskStats.completed}
          icon={<CheckSquare className="w-6 h-6" />}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="In Progress"
          value={taskStats.inProgress}
          icon={<Clock className="w-6 h-6" />}
        />
        <StatsCard
          title="Overdue"
          value={taskStats.overdue}
          icon={<AlertTriangle className="w-6 h-6" />}
          trend={{ value: -15, isPositive: false }}
          className="border-l-4 border-l-destructive"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskStatusChart 
          data={{
            completed: taskStats.completed,
            inProgress: taskStats.inProgress,
            todo: taskStats.todo,
          }}
          type="bar"
        />
        <PriorityChart data={priorityStats} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-primary" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPerformers.map((performer, index) => (
                <div key={performer.id} className="flex items-center justify-between p-3 rounded-lg bg-background">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{performer.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {performer.completedTasks} of {performer.totalTasks} tasks completed
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-success text-success-foreground">
                    {performer.completionRate}%
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Tasks */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Recent Tasks</CardTitle>
            <Button variant="outline" size="sm">See More</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-background border">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{task.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Assigned to {task.assigneeName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Due {format(task.deadline, 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <Badge 
                      variant="secondary" 
                      className={
                        task.status === 'completed' ? 'bg-success text-success-foreground' :
                        task.status === 'in_progress' ? 'bg-primary text-primary-foreground' :
                        'bg-muted text-muted-foreground'
                      }
                    >
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Badge 
                      variant="outline"
                      className={
                        task.priority === 'high' ? 'border-destructive text-destructive' :
                        task.priority === 'medium' ? 'border-warning text-warning' :
                        'border-success text-success'
                      }
                    >
                      {task.priority}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ManagerDashboard;