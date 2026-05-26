import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { TaskStatus, TaskPriority, Task } from '@/types/task';
import { Search, Filter, Plus, Eye, Edit, Trash2, Calendar, User, CheckSquare } from 'lucide-react';
import { format } from 'date-fns';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { tasksService } from '@/services/tasks';
import { toast } from '@/hooks/use-toast';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import RiskBadge from '@/components/tasks/RiskBadge';
import { cn } from '@/lib/utils';

const Tasks = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const data = await tasksService.getAllTasks();
      setTasks(data);
    } catch (error: any) {
      console.error('Error loading tasks:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load tasks',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTask = async (taskId: string, taskTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete the task "${taskTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await tasksService.deleteTask(taskId);
      toast({
        title: 'Success',
        description: 'Task deleted successfully',
      });
      // Reload tasks to reflect the deletion
      loadTasks();
    } catch (error: any) {
      console.error('Error deleting task:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete task',
        variant: 'destructive',
      });
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;

    const score = task.riskScore || 0;
    const matchesRisk = riskFilter === 'all' ||
      (riskFilter === 'high' && score >= 70) ||
      (riskFilter === 'medium' && score >= 40 && score < 70) ||
      (riskFilter === 'low' && score < 40);

    return matchesSearch && matchesStatus && matchesPriority && matchesRisk;
  }).sort((a, b) => {
    // Sort completed tasks to the bottom
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return 0;
  });

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-success text-success-foreground';
      case 'in_progress': return 'bg-primary text-primary-foreground';
      case 'todo': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high': return 'border-destructive text-destructive font-bold';
      case 'medium': return 'border-warning text-warning';
      case 'low': return 'border-success text-success';
      default: return 'border-muted text-muted-foreground';
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 70) return 'text-destructive';
    if (score >= 40) return 'text-warning';
    return 'text-success';
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-10 pb-20 max-w-[1400px] mx-auto">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">All Tasks</h1>
          <p className="text-muted-foreground text-sm">Overview and tracking of organizational tasks.</p>
        </div>
        {(user?.role === 'manager' || user?.role === 'admin') && (
          <Button size="sm" className="rounded-xl shadow-sm" asChild>
            <Link to="/tasks/new">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Link>
          </Button>
        )}
      </div>

      {/* Advanced Filters */}
      <Card className="glass-card overflow-visible border-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-bold flex items-center gap-3 text-muted-foreground uppercase tracking-widest pl-1">
            <Filter className="w-4 h-4 text-primary" />
            Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input
                placeholder="Search by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 bg-secondary/30 border-none rounded-2xl focus-visible:ring-primary/30"
              />
            </div>
            <div className="flex flex-wrap gap-4 lg:flex-nowrap">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px] h-12 bg-secondary/30 border-none rounded-2xl">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-primary/10 bg-background/95 backdrop-blur-xl">
                  <SelectItem value="all">Global Status</SelectItem>
                  <SelectItem value="todo">Pending</SelectItem>
                  <SelectItem value="in_progress">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[160px] h-12 bg-secondary/30 border-none rounded-2xl">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-primary/10 bg-background/95 backdrop-blur-xl">
                  <SelectItem value="all">Global Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-[160px] h-12 bg-secondary/30 border-none rounded-2xl">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-primary/10 bg-background/95 backdrop-blur-xl">
                  <SelectItem value="all">All Risks</SelectItem>
                  <SelectItem value="high">High Risk (70+)</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Structured Task Feed */}
      <div className="grid grid-cols-1 gap-6">
        {filteredTasks.map((task) => (
          <div key={task.id} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-transparent rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
            <Card className="relative glass-card border-none hover:shadow-premium transition-all duration-500 rounded-[2.5rem] overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row items-stretch">
                  <div className="flex-1 p-8 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{task.title}</h3>
                          <Badge className={`${getStatusColor(task.status)} rounded-full px-3 text-[10px] font-bold uppercase`}>
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground leading-relaxed max-w-2xl line-clamp-2">
                          {task.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <RiskBadge task={task} />
                        <Badge variant="outline" className={`${getPriorityColor(task.priority)} rounded-xl px-3 border-opacity-20 bg-opacity-5`}>
                          {task.priority} Priority
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-8 pt-4 border-t border-border/10">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="flex -space-x-2 overflow-hidden">
                          {task.assignees && task.assignees.length > 0 ? (
                            task.assignees.map((assignee) => (
                              <Avatar key={assignee.id} className="w-10 h-10 border-2 border-background shadow-premium inline-block ring-2 ring-background">
                                <AvatarImage src={assignee.avatar || undefined} alt={assignee.name} />
                                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs uppercase">
                                  {assignee.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                            ))
                          ) : (
                            <Avatar className="w-10 h-10 border-2 border-background shadow-premium">
                              <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                                ?
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase pl-0.5 mb-0.5">Assigned Agents</p>
                          <p className="font-semibold text-foreground">
                            {task.assignees && task.assignees.length > 0
                              ? task.assignees.length > 1
                                ? `${task.assignees[0].name} +${task.assignees.length - 1}`
                                : task.assignees[0].name
                              : 'Unassigned'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase pl-0.5 mb-0.5">Deadline</p>
                        <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                          <Calendar className="w-4 h-4 text-primary" />
                          {format(task.deadline, 'MMM dd, yyyy')}
                        </div>
                      </div>
                      <div className="flex-1 min-w-[150px] space-y-1.5 pt-2">
                        <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase px-1">
                          <span>Flow Completion</span>
                          <span>{task.completionPercentage}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-secondary/50 rounded-full overflow-hidden">
                          <div className="h-full bg-primary transition-all duration-1000 ease-out" style={{ width: `${task.completionPercentage}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-secondary/20 p-8 flex flex-row lg:flex-col justify-center gap-3 border-l border-border/5">
                    <Button variant="ghost" size="lg" className="rounded-2xl h-11 w-11 lg:w-full lg:h-auto lg:p-4 bg-background border border-border/10 shadow-premium hover:bg-primary hover:text-white transition-all group/btn" asChild>
                      <Link to={`/tasks/${task.id}`}>
                        <Eye className="w-5 h-5 lg:mr-3" />
                        <span className="hidden lg:inline font-bold">Details</span>
                      </Link>
                    </Button>
                    {(user?.role === 'manager' || user?.role === 'admin') && (
                      <>
                        <Button variant="ghost" size="lg" className="rounded-2xl h-11 w-11 lg:w-full lg:h-auto lg:p-4 bg-background border border-border/10 shadow-premium hover:bg-warning hover:text-white transition-all" asChild>
                          <Link to={`/tasks/${task.id}/edit`}>
                            <Edit className="w-5 h-5 lg:mr-3" />
                            <span className="hidden lg:inline font-bold">Modify</span>
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="lg"
                          className="rounded-2xl h-11 w-11 lg:w-full lg:h-auto lg:p-4 bg-background border border-border/10 shadow-premium hover:bg-destructive hover:text-white transition-all"
                          onClick={() => handleDeleteTask(task.id, task.title)}
                        >
                          <Trash2 className="w-5 h-5 lg:mr-3" />
                          <span className="hidden lg:inline font-bold">Delete</span>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <Card className="glass-card mt-10">
          <CardContent className="p-24 text-center space-y-6">
            <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mx-auto border border-primary/10">
              <CheckSquare className="w-12 h-12 text-primary/40" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-foreground">No Tasks Found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                  ? 'The current refinement criteria yielded zero results. Try resetting the filters.'
                  : 'Start by creating your first task.'
                }
              </p>
            </div>
            {(user?.role === 'manager' || user?.role === 'admin') && (
              <Button size="lg" className="rounded-2xl bg-gradient-primary shadow-elegant" asChild>
                <Link to="/tasks/new">
                  <Plus className="w-5 h-5 mr-3" />
                  Create First Task
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Tasks;
