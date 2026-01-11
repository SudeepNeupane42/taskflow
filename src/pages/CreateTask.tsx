import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { TaskPriority } from '@/types/task';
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
import { CalendarIcon, Save, ArrowLeft, X, Plus, Check, ChevronsUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { FieldWrapper, validateRequired, validateDate } from '@/components/ui/form-validation';
import { useToastNotifications } from '@/hooks/useToastNotifications';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

const CreateTask = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToastNotifications();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    assigneeIds: [] as string[],
    deadline: undefined as Date | undefined,
  });
  const [openAssignee, setOpenAssignee] = useState(false);

  const [subtasks, setSubtasks] = useState<Array<{ id: string; title: string; completed: boolean }>>([]);
  const [employees, setEmployees] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setIsLoading(true);
      // Fetch employees by joining profiles with user_roles
      // The role is stored in user_roles table, not profiles
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id, 
          name,
          user_roles!inner(role)
        `)
        .eq('user_roles.role', 'employee')
        .order('name');

      if (error) throw error;
      // Map to only include id and name
      setEmployees((data || []).map((emp: any) => ({ id: emp.id, name: emp.name })));
    } catch (error) {
      console.error('Error loading employees:', error);
      showError('Failed to load employees');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    const titleError = validateRequired(formData.title, 'Title');
    if (titleError) newErrors.title = titleError;

    if (formData.assigneeIds.length === 0) newErrors.assigneeId = 'At least one assignee is required';

    const deadlineError = validateDate(formData.deadline || null, 'Deadline');
    if (deadlineError) newErrors.deadline = deadlineError;

    // Validate subtasks have titles if any exist
    subtasks.forEach((subtask, index) => {
      if (!subtask.title.trim()) {
        newErrors[`subtask-${index}`] = 'Subtask title is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showError('Please fix the errors below');
      return;
    }

    if (!formData.deadline) {
      showError('Please select a deadline');
      return;
    }

    setIsSubmitting(true);

    try {
      // Create the task
      const task = await tasksService.createTask({
        title: formData.title,
        description: formData.description,
        status: 'todo',
        priority: formData.priority,
        assigneeIds: formData.assigneeIds,
        deadline: formData.deadline,
      });

      // Create subtasks
      for (const subtask of subtasks.filter(st => st.title.trim())) {
        await tasksService.createSubtask(task.id, subtask.title);
      }

      showSuccess('Task created successfully!');
      navigate('/tasks');
    } catch (error: any) {
      console.error('Error creating task:', error);
      showError(error.message || 'Failed to create task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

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

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/tasks')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Create New Task</h1>
            <p className="text-muted-foreground">Add a new task and assign it to your team</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate('/tasks')}>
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
                <FieldWrapper error={errors.title}>
                  <Label htmlFor="title">Task Title *</Label>
                  <Input
                    id="title"
                    required
                    placeholder="Enter task title..."
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (errors.title) setErrors({ ...errors, title: '' });
                    }}
                    className={errors.title ? 'border-destructive' : ''}
                  />
                </FieldWrapper>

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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                  <FieldWrapper error={errors.assigneeId}>
                    <Label>Assign to *</Label>
                    <Label>Assign to *</Label>
                    <Popover open={openAssignee} onOpenChange={setOpenAssignee}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openAssignee}
                          className={cn(
                            "w-full justify-between",
                            errors.assigneeId && "border-destructive"
                          )}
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

                                      if (errors.assigneeId && ids.length > 0) {
                                        const newErrors = { ...errors };
                                        delete newErrors.assigneeId;
                                        setErrors(newErrors);
                                      }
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
                  </FieldWrapper>
                </div>

                <FieldWrapper error={errors.deadline}>
                  <Label>Deadline *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.deadline && "text-muted-foreground",
                          errors.deadline && "border-destructive"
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
                        onSelect={(date) => {
                          setFormData({ ...formData, deadline: date });
                          if (errors.deadline) setErrors({ ...errors, deadline: '' });
                        }}
                        initialFocus
                        disabled={(date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                </FieldWrapper>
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
                    <FieldWrapper key={subtask.id} error={errors[`subtask-${index}`]}>
                      <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                        <Checkbox
                          checked={subtask.completed}
                          onCheckedChange={(checked) => updateSubtask(index, 'completed', checked as boolean)}
                        />
                        <Input
                          placeholder={`Subtask ${index + 1}...`}
                          value={subtask.title}
                          onChange={(e) => {
                            updateSubtask(index, 'title', e.target.value);
                            if (errors[`subtask-${index}`]) {
                              const newErrors = { ...errors };
                              delete newErrors[`subtask-${index}`];
                              setErrors(newErrors);
                            }
                          }}
                          className={cn("flex-1", errors[`subtask-${index}`] && "border-destructive")}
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
                    </FieldWrapper>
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
                  <Label className="text-xs uppercase font-medium text-muted-foreground">Title</Label>
                  <p className="text-foreground">{formData.title || 'Untitled Task'}</p>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-xs uppercase font-medium text-muted-foreground">Priority</Label>
                  <Badge
                    variant="outline"
                    className={cn(
                      "capitalize",
                      formData.priority === 'high' ? 'border-destructive text-destructive' :
                        formData.priority === 'medium' ? 'border-warning text-warning' :
                          'border-success text-success'
                    )}
                  >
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
                  <p className="text-foreground">
                    {formData.deadline ? format(formData.deadline, 'MMM dd, yyyy') : 'Not set'}
                  </p>
                </div>

                <div>
                  <Label className="text-xs uppercase font-medium text-muted-foreground">Subtasks</Label>
                  <p className="text-foreground">{subtasks.length} items</p>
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
                  {isSubmitting ? 'Creating Task...' : 'Create Task'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;