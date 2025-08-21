import { useState } from 'react';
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
import { mockUsers } from '@/data/mockData';
import { CalendarIcon, Plus, X, Save } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

const CreateTask = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assigneeId: '',
    deadline: new Date(),
  });
  const [subtasks, setSubtasks] = useState<string[]>(['']);

  const employees = mockUsers.filter(user => user.role === 'employee');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically save to your backend
    console.log('Creating task:', { ...formData, subtasks: subtasks.filter(s => s.trim()) });
    navigate('/tasks');
  };

  const addSubtask = () => {
    setSubtasks([...subtasks, '']);
  };

  const updateSubtask = (index: number, value: string) => {
    const updated = [...subtasks];
    updated[index] = value;
    setSubtasks(updated);
  };

  const removeSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'manager']}>
      <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Create New Task</h1>
          <p className="text-muted-foreground">Add a new task and assign it to your team</p>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Priority Level *</Label>
                    <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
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
                    <Select value={formData.assigneeId} onValueChange={(value) => setFormData({ ...formData, assigneeId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select team member" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map((employee) => (
                          <SelectItem key={employee.id} value={employee.id}>
                            {employee.name} ({employee.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder={`Subtask ${index + 1}...`}
                        value={subtask}
                        onChange={(e) => updateSubtask(index, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeSubtask(index)}
                        disabled={subtasks.length === 1}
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
                  <Label className="text-xs uppercase font-medium text-muted-foreground">Title</Label>
                  <p className="text-foreground">{formData.title || 'Untitled Task'}</p>
                </div>

                <div>
                  <Label className="text-xs uppercase font-medium text-muted-foreground">Priority</Label>
                  <Badge 
                    variant="outline" 
                    className={
                      formData.priority === 'high' ? 'border-destructive text-destructive' :
                      formData.priority === 'medium' ? 'border-warning text-warning' :
                      'border-success text-success'
                    }
                  >
                    {formData.priority}
                  </Badge>
                </div>

                <div>
                  <Label className="text-xs uppercase font-medium text-muted-foreground">Assignee</Label>
                  <p className="text-foreground">
                    {formData.assigneeId 
                      ? employees.find(e => e.id === formData.assigneeId)?.name || 'Unknown'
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
                  <p className="text-foreground">{subtasks.filter(s => s.trim()).length} items</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-card shadow-card border-0">
              <CardContent className="p-6">
                <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90">
                  <Save className="w-4 h-4 mr-2" />
                  Create Task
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

export default CreateTask;