import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Task, TaskStatus, TaskPriority } from '@/types/task';
import { tasksService } from '@/services/tasks';
import { supabase } from '@/integrations/supabase/client';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { toast } from '@/hooks/use-toast';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { CalendarIcon, Save, ArrowLeft, X, Plus, Check, ChevronsUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const EditTask = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [employees, setEmployees] = useState<Array<{ id: string; name: string }>>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    status: 'todo' as TaskStatus,
    assigneeIds: [] as string[],
    deadline: new Date(),
  });
  const [openAssignee, setOpenAssignee] = useState(false);

  const [subtasks, setSubtasks] = useState<Array<{ id: string; title: string; completed: boolean }>>([]);

  useEffect(() => {
    if (id) {
      Promise.all([loadTask(), loadEmployees()]);
    }
  }, [id]);

  const loadTask = async () => {
    try {
      setIsLoading(true);
      const data = await tasksService.getTaskById(id!);
      if (data) {
        setTask(data);
        setFormData({
          title: data.title,
          description: data.description,
          priority: data.priority,
          status: data.status,
          assigneeIds: data.assignees?.map(a => a.id) || [],
          deadline: data.deadline,
        });
        setSubtasks(data.subtasks || []);
      }
    } catch (error) {
      console.error('Error loading task:', error);
      toast({
        title: 'Error',
        description: 'Failed to load task',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      // Only fetch employees (not admins or managers) for task assignment
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('id, name')
        .eq('role', 'employee')
        .order('name');

      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;

    setIsSubmitting(true);

    try {
      // Update the task
      await tasksService.updateTask(task.id, {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        priority: formData.priority,
        assigneeIds: formData.assigneeIds,
        deadline: formData.deadline,
      });

      // Handle subtask updates
      const existingSubtaskIds = new Set(task.subtasks?.map(st => st.id) || []);
      const currentSubtaskIds = new Set(subtasks.map(st => st.id));

      // Delete removed subtasks
      for (const existingId of existingSubtaskIds) {
        if (!currentSubtaskIds.has(existingId)) {
          await tasksService.deleteSubtask(existingId);
        }
      }

      // Update or create subtasks
      for (const subtask of subtasks) {
        if (existingSubtaskIds.has(subtask.id)) {
          // Update existing
          await tasksService.updateSubtask(subtask.id, subtask.completed);
        } else if (subtask.title.trim()) {
          // Create new
          await tasksService.createSubtask(task.id, subtask.title);
        }
      }

      toast({
        title: 'Success',
        description: 'Task updated successfully',
      });
      navigate(`/tasks/${id}`);
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error',
        description: 'Failed to update task',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['admin', 'manager']}>
        <LoadingSpinner />
      </ProtectedRoute>
    );
  }

  if (!task) {
    return (
      <ProtectedRoute allowedRoles={['admin', 'manager']}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">Task Not Found</h2>
          <Button onClick={() => navigate('/tasks')}>Back to Tasks</Button>
        </div>
      </ProtectedRoute>
    );
  }

  const addSubtask = () => {
    const newSubtask = {
      id: `${Date.now()}`,
      title: '',
      completed: false
    };
    setSubtasks([...subtasks, newSubtask]);
  };

  const updateSubtask = (index: number, field: 'title' | 'completed', value: string | boolean) => {
    const updated = [...subtasks];
    updated[index] = { ...updated[index], [field]: value };
    setSubtasks(updated);
  };

  const removeSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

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
      case 'high': return 'border-destructive text-destructive';
      case 'medium': return 'border-warning text-warning';
      case 'low': return 'border-success text-success';
      default: return 'border-muted text-muted-foreground';
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'manager']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => navigate(`/tasks/${id}`)}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Edit Task</h1>
              <p className="text-muted-foreground">Update task details and settings</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate(`/tasks/${id}`)}>
            Cancel
          </Button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-gradient-card shadow-card border-0">
                <CardHeader>
                  <CardTitle>Task Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title">Task Title *</Label>
                    <Input
                      id="title"
                      required
                      placeholder="Enter task title..."
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe the task in detail..."
                      rows={4}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label>Status</Label>
                      <Select value={formData.status} onValueChange={(value: TaskStatus) => setFormData({ ...formData, status: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">To Do</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Priority Level *</Label>
                      <Select value={formData.priority} onValueChange={(value: TaskPriority) => setFormData({ ...formData, priority: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-success rounded-full mr-2" />
                              Low Priority
                            </div>
                          </SelectItem>
                          <SelectItem value="medium">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-warning rounded-full mr-2" />
                              Medium Priority
                            </div>
                          </SelectItem>
                          <SelectItem value="high">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-destructive rounded-full mr-2" />
                              High Priority
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Assign to *</Label>
                      <Popover open={openAssignee} onOpenChange={setOpenAssignee}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openAssignee}
                            className="w-full justify-between"
                          >
                            {formData.assigneeIds.length > 0
                              ? `${formData.assigneeIds.length} selected`
                              : "Select team members..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                          <Command>
                            <CommandInput placeholder="Search team..." />
                            <CommandList>
                              <CommandEmpty>No team member found.</CommandEmpty>
                              <CommandGroup>
                                {employees.map((employee) => (
                                  <CommandItem
                                    key={employee.id}
                                    value={employee.name}
                                    onSelect={() => {
                                      setFormData(prev => {
                                        const ids = prev.assigneeIds.includes(employee.id)
                                          ? prev.assigneeIds.filter(id => id !== employee.id)
                                          : [...prev.assigneeIds, employee.id];
                                        return { ...prev, assigneeIds: ids };
                                      });
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formData.assigneeIds.includes(employee.id)
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    {employee.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div>
                    <Label>Deadline *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.deadline && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.deadline ? format(formData.deadline, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.deadline}
                          onSelect={(date) => date && setFormData({ ...formData, deadline: date })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </CardContent>
              </Card>

              {/* Subtasks */}
              <Card className="bg-gradient-card shadow-card border-0">
                <CardHeader>
                  <CardTitle>Subtasks & Checklist</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {subtasks.map((subtask, index) => (
                      <div key={subtask.id} className="flex items-center gap-3 p-3 bg-background rounded-lg">
                        <Checkbox
                          checked={subtask.completed}
                          onCheckedChange={(checked) => updateSubtask(index, 'completed', checked as boolean)}
                        />
                        <Input
                          placeholder={`Subtask ${index + 1}...`}
                          value={subtask.title}
                          onChange={(e) => updateSubtask(index, 'title', e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeSubtask(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button type="button" variant="outline" onClick={addSubtask} className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Subtask
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Summary Sidebar */}
            <div className="space-y-6">
              <Card className="bg-gradient-card shadow-card border-0">
                <CardHeader>
                  <CardTitle>Task Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Status</Label>
                    <Badge className={getStatusColor(formData.status)}>
                      {formData.status.replace('_', ' ')}
                    </Badge>
                  </div>

                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Priority</Label>
                    <Badge variant="outline" className={getPriorityColor(formData.priority)}>
                      {formData.priority}
                    </Badge>
                  </div>

                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Assignee</Label>
                    <p className="text-foreground">
                      {formData.assigneeIds.length > 0
                        ? `${formData.assigneeIds.length} members`
                        : 'Not assigned'
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Deadline</Label>
                    <p className="text-foreground">{format(formData.deadline, 'MMM dd, yyyy')}</p>
                  </div>

                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Subtasks</Label>
                    <p className="text-foreground">
                      {subtasks.filter(s => s.completed).length} of {subtasks.length} completed
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card shadow-card border-0">
                <CardHeader>
                  <CardTitle>Task Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Created By</Label>
                    <p className="text-foreground">{task.createdBy}</p>
                  </div>
                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Created</Label>
                    <p className="text-foreground">{format(task.createdAt, 'MMM dd, yyyy')}</p>
                  </div>
                  <div>
                    <Label className="text-xs uppercase font-medium text-muted-foreground">Last Updated</Label>
                    <p className="text-foreground">{format(task.updatedAt, 'MMM dd, yyyy')}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card shadow-card border-0">
                <CardContent className="p-6">
                  <Button
                    type="submit"
                    className="w-full bg-gradient-primary hover:opacity-90"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <LoadingSpinner size="sm" className="mr-2" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
};

export default EditTask;