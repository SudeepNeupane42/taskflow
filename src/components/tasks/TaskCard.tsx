import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Calendar, MessageSquare, CheckSquare2, Clock } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '@/types/task';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  showAssignee?: boolean;
  onUpdateStatus?: (taskId: string, status: TaskStatus) => void;
  onViewDetails?: (taskId: string) => void;
}

const TaskCard = ({ task, showAssignee = true, onUpdateStatus, onViewDetails }: TaskCardProps) => {
  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high': return 'bg-destructive text-destructive-foreground';
      case 'medium': return 'bg-warning text-warning-foreground';
      case 'low': return 'bg-success text-success-foreground';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-success text-success-foreground';
      case 'in_progress': return 'bg-primary text-primary-foreground';
      case 'todo': return 'bg-muted text-muted-foreground';
    }
  };

  const isOverdue = new Date(task.deadline) < new Date() && task.status !== 'completed';
  const daysUntilDeadline = Math.ceil((new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  return (
    <Card className="premium-card border border-border/50 transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground line-clamp-2">{task.title}</h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
          </div>
          <div className="flex gap-2 ml-4">
            <Badge className={getPriorityColor(task.priority)} variant="secondary">
              {task.priority}
            </Badge>
            <Badge className={getStatusColor(task.status)} variant="secondary">
              {task.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{task.completionPercentage}%</span>
          </div>
          <Progress value={task.completionPercentage} className="h-2" />
        </div>

        {/* Details */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className={cn(
              "flex items-center space-x-1",
              isOverdue ? "text-destructive" : "text-muted-foreground"
            )}>
              <Calendar className="w-4 h-4" />
              <span>
                {isOverdue ? 'Overdue' : `${daysUntilDeadline}d left`}
              </span>
            </div>

            {task.comments.length > 0 && (
              <div className="flex items-center space-x-1 text-muted-foreground">
                <MessageSquare className="w-4 h-4" />
                <span>{task.comments.length}</span>
              </div>
            )}

            {task.subtasks.length > 0 && (
              <div className="flex items-center space-x-1 text-muted-foreground">
                <CheckSquare2 className="w-4 h-4" />
                <span>{task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}</span>
              </div>
            )}
          </div>

          {showAssignee && (
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                {task.assignees && task.assignees.length > 0 ? (
                  <>
                    <Avatar className="w-6 h-6 border-2 border-background">
                      <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                        {task.assignees[0].name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {task.assignees.length > 1 && (
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] border-2 border-background">
                        +{task.assignees.length - 1}
                      </div>
                    )}
                  </>
                ) : (
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs bg-muted text-muted-foreground">
                      ?
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {task.assignees && task.assignees.length > 0 ? task.assignees[0].name : 'Unassigned'}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {onUpdateStatus && task.status !== 'completed' && (
            <Button
              size="sm"
              variant={task.status === 'todo' ? 'default' : 'outline'}
              onClick={() => onUpdateStatus(task.id, task.status === 'todo' ? 'in_progress' : 'completed')}
              className="flex-1"
            >
              {task.status === 'todo' ? (
                <>
                  <Clock className="w-4 h-4 mr-2" />
                  Start
                </>
              ) : (
                <>
                  <CheckSquare2 className="w-4 h-4 mr-2" />
                  Complete
                </>
              )}
            </Button>
          )}

          {onViewDetails && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onViewDetails(task.id)}
              className="px-4"
            >
              View
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskCard;