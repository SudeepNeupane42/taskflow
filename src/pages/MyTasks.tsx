import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { TaskStatus, Task } from '@/types/task';
import { Search, Eye, Clock, Calendar, CheckSquare, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { tasksService } from '@/services/tasks';
import { toast } from '@/hooks/use-toast';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import RiskBadge from '@/components/tasks/RiskBadge';

const MyTasks = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMyTasks();
    }
  }, [user]);

  const loadMyTasks = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const data = await tasksService.getTasksByAssignee(user.id);
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast({
        title: 'Error',
        description: 'Failed to load your tasks',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await tasksService.updateTask(taskId, { status: newStatus });
      await loadMyTasks();
      toast({
        title: 'Success',
        description: 'Task status updated',
      });
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error',
        description: 'Failed to update task status',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-success text-success-foreground';
      case 'in_progress': return 'bg-primary text-primary-foreground';
      case 'todo': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-destructive text-destructive';
      case 'medium': return 'border-warning text-warning';
      case 'low': return 'border-success text-success';
      default: return 'border-muted text-muted-foreground';
    }
  };

  if (!user || isLoading) {
    return <LoadingSpinner />;
  }

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    overdue: tasks.filter(t => new Date(t.deadline) < new Date() && t.status !== 'completed').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Tasks</h1>
        <p className="text-muted-foreground">Manage your assigned tasks and track progress</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <CheckSquare className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-success">{stats.completed}</p>
              </div>
              <CheckSquare className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-primary">{stats.inProgress}</p>
              </div>
              <Clock className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-destructive">{stats.overdue}</p>
              </div>
              <Clock className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gradient-card shadow-card border-0">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search your tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6">
        {filteredTasks.map((task) => {
          const isOverdue = new Date(task.deadline) < new Date() && task.status !== 'completed';
          const riskScore = task.riskScore || 0;
          const riskColor = riskScore >= 70 ? 'text-destructive' : riskScore >= 40 ? 'text-warning' : 'text-success';

          return (
            <div key={task.id} className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-transparent rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
              <Card className={`relative glass-card border-none hover:shadow-premium transition-all duration-500 rounded-[2rem] overflow-hidden`}>
                <CardContent className="p-8">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{task.title}</h3>
                          <p className="text-muted-foreground line-clamp-2 mt-1">{task.description}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <RiskBadge task={task} />
                          <div className="flex gap-2">
                            <Badge className={`${getStatusColor(task.status)} rounded-full px-3 py-0.5 text-[10px] font-bold uppercase`}>
                              {task.status.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline" className={`${getPriorityColor(task.priority)} rounded-xl px-3 py-0.5 text-[10px] uppercase font-bold`}>
                              {task.priority}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                          <span>Flow Progress</span>
                          <span>{task.completionPercentage}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-secondary/50 rounded-full overflow-hidden">
                          <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${task.completionPercentage}%` }} />
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-sm text-foreground/80 font-medium pt-2">
                        <div className="flex items-center gap-2">
                          <Calendar className={`w-4 h-4 ${isOverdue ? 'text-destructive' : 'text-primary'}`} />
                          <span className={isOverdue ? 'text-destructive' : ''}>
                            Due {format(task.deadline, 'MMM dd')}
                            {isOverdue && " (Overdue)"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 lg:w-40 justify-center border-l border-border/10 pl-6">
                      <Button variant="outline" size="sm" className="w-full rounded-xl" asChild>
                        <Link to={`/tasks/${task.id}`}>
                          <Eye className="w-4 h-4 mr-2" /> View
                        </Link>
                      </Button>

                      {task.status !== 'completed' && (
                        <>
                          {task.status === 'todo' && (
                            <Button
                              size="sm"
                              className="w-full rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white border-0"
                              onClick={() => handleStatusUpdate(task.id, 'in_progress')}
                            >
                              Start
                            </Button>
                          )}
                          {task.status === 'in_progress' && (
                            <Button
                              size="sm"
                              className="w-full rounded-xl bg-success/10 text-success hover:bg-success hover:text-white border-0"
                              onClick={() => handleStatusUpdate(task.id, 'completed')}
                            >
                              Complete
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-12 text-center">
            <CheckSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No tasks found</h3>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your filters or search terms'
                : 'You have no assigned tasks at the moment'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MyTasks;
