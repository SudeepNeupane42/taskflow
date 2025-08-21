import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Filter, X, Calendar, User, Flag } from 'lucide-react';
import { TaskStatus, TaskPriority } from '@/types/task';
import { mockUsers } from '@/data/mockData';

interface TaskFiltersProps {
  onSearch: (query: string) => void;
  onStatusFilter: (status: TaskStatus | 'all') => void;
  onPriorityFilter: (priority: TaskPriority | 'all') => void;
  onAssigneeFilter: (assigneeId: string | 'all') => void;
  onDateFilter: (filter: 'all' | 'overdue' | 'today' | 'week' | 'month') => void;
  activeFilters: {
    search: string;
    status: TaskStatus | 'all';
    priority: TaskPriority | 'all';
    assignee: string | 'all';
    dateFilter: 'all' | 'overdue' | 'today' | 'week' | 'month';
  };
}

const TaskFilters = ({
  onSearch,
  onStatusFilter,
  onPriorityFilter,
  onAssigneeFilter,
  onDateFilter,
  activeFilters
}: TaskFiltersProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const employees = mockUsers.filter(user => user.role === 'employee');

  const clearAllFilters = () => {
    onSearch('');
    onStatusFilter('all');
    onPriorityFilter('all');
    onAssigneeFilter('all');
    onDateFilter('all');
  };

  const hasActiveFilters = 
    activeFilters.search !== '' ||
    activeFilters.status !== 'all' ||
    activeFilters.priority !== 'all' ||
    activeFilters.assignee !== 'all' ||
    activeFilters.dateFilter !== 'all';

  const getStatusLabel = (status: TaskStatus | 'all') => {
    switch (status) {
      case 'todo': return 'To Do';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'all': return 'All Status';
      default: return status;
    }
  };

  const getPriorityLabel = (priority: TaskPriority | 'all') => {
    switch (priority) {
      case 'high': return 'High Priority';
      case 'medium': return 'Medium Priority';
      case 'low': return 'Low Priority';
      case 'all': return 'All Priorities';
      default: return priority;
    }
  };

  const getDateLabel = (filter: string) => {
    switch (filter) {
      case 'overdue': return 'Overdue';
      case 'today': return 'Due Today';
      case 'week': return 'This Week';
      case 'month': return 'This Month';
      case 'all': return 'All Dates';
      default: return filter;
    }
  };

  const getAssigneeLabel = (assigneeId: string) => {
    if (assigneeId === 'all') return 'All Assignees';
    const assignee = employees.find(emp => emp.id === assigneeId);
    return assignee?.name || 'Unknown';
  };

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardContent className="p-4 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search tasks by title, description, or assignee..."
            value={activeFilters.search}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={showAdvanced ? "default" : "outline"}
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>

          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllFilters}
            >
              <X className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t">
            {/* Status Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Status
              </label>
              <Select 
                value={activeFilters.status} 
                onValueChange={(value: TaskStatus | 'all') => onStatusFilter(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Priority
              </label>
              <Select 
                value={activeFilters.priority} 
                onValueChange={(value: TaskPriority | 'all') => onPriorityFilter(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-destructive rounded-full mr-2" />
                      High Priority
                    </div>
                  </SelectItem>
                  <SelectItem value="medium">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-warning rounded-full mr-2" />
                      Medium Priority
                    </div>
                  </SelectItem>
                  <SelectItem value="low">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-success rounded-full mr-2" />
                      Low Priority
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Assignee Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Assignee
              </label>
              <Select 
                value={activeFilters.assignee} 
                onValueChange={(value: string) => onAssigneeFilter(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignees</SelectItem>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Due Date
              </label>
              <Select 
                value={activeFilters.dateFilter} 
                onValueChange={(value: 'all' | 'overdue' | 'today' | 'week' | 'month') => onDateFilter(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="today">Due Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Active Filter Tags */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 pt-2 border-t">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            
            {activeFilters.search && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Search className="w-3 h-3" />
                "{activeFilters.search}"
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={() => onSearch('')}
                />
              </Badge>
            )}

            {activeFilters.status !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Flag className="w-3 h-3" />
                {getStatusLabel(activeFilters.status)}
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={() => onStatusFilter('all')}
                />
              </Badge>
            )}

            {activeFilters.priority !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Flag className="w-3 h-3" />
                {getPriorityLabel(activeFilters.priority)}
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={() => onPriorityFilter('all')}
                />
              </Badge>
            )}

            {activeFilters.assignee !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {getAssigneeLabel(activeFilters.assignee)}
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={() => onAssigneeFilter('all')}
                />
              </Badge>
            )}

            {activeFilters.dateFilter !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {getDateLabel(activeFilters.dateFilter)}
                <X 
                  className="w-3 h-3 cursor-pointer hover:text-destructive" 
                  onClick={() => onDateFilter('all')}
                />
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TaskFilters;