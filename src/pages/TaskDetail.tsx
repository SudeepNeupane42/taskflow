import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { mockTasks } from '@/data/mockData';
import { TaskStatus } from '@/types/task';
import { 
  ArrowLeft, 
  Edit, 
  Calendar, 
  User, 
  Clock, 
  MessageCircle, 
  CheckSquare,
  AlertTriangle,
  Send
} from 'lucide-react';
import { format } from 'date-fns';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const task = mockTasks.find(t => t.id === id);
  const [newComment, setNewComment] = useState('');
  const [status, setStatus] = useState<TaskStatus>(task?.status || 'todo');
  const [completedSubtasks, setCompletedSubtasks] = useState(
    task?.subtasks?.map(st => st.completed) || []
  );

  if (!task) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">Task Not Found</h2>
        <Button onClick={() => navigate('/tasks')}>Back to Tasks</Button>
      </div>
    );
  }

  const handleSubtaskToggle = (index: number) => {
    const updated = [...completedSubtasks];
    updated[index] = !updated[index];
    setCompletedSubtasks(updated);
    
    // Calculate progress
    const completedCount = updated.filter(Boolean).length;
    const progress = Math.round((completedCount / updated.length) * 100);
    console.log('Progress updated:', progress);
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    console.log('Status changed to:', newStatus);
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      console.log('Adding comment:', newComment);
      setNewComment('');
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

  const isOverdue = new Date(task.deadline) < new Date() && status !== 'completed';
  const completedCount = completedSubtasks.filter(Boolean).length;
  const progress = task.subtasks?.length ? Math.round((completedCount / task.subtasks.length) * 100) : task.completionPercentage;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/tasks')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{task.title}</h1>
            <p className="text-muted-foreground">Task Details & Progress</p>
          </div>
        </div>
        {(user?.role === 'manager' || user?.role === 'admin' || task.assigneeId === user?.id) && (
          <div className="flex gap-2">
            {(user?.role === 'manager' || user?.role === 'admin') && (
              <Link to={`/tasks/${task.id}/edit`}>
                <Button variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Task
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Task Info */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-xl">{task.title}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={getStatusColor(status)}>
                    {status.replace('_', ' ')}
                  </Badge>
                  <Badge variant="outline" className={getPriorityColor(task.priority)}>
                    {task.priority} priority
                  </Badge>
                  {isOverdue && (
                    <Badge variant="outline" className="border-destructive text-destructive">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Overdue
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground">{task.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Assigned to</p>
                    <p className="font-medium text-foreground">{task.assigneeName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Deadline</p>
                    <p className="font-medium text-foreground">{format(task.deadline, 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-medium text-foreground">{format(task.createdAt, 'MMM dd, yyyy')}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress & Subtasks */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckSquare className="w-5 h-5 mr-2 text-primary" />
                Progress & Subtasks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              {task.subtasks && task.subtasks.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground">Subtasks ({completedCount}/{task.subtasks.length})</h4>
                  {task.subtasks.map((subtask, index) => (
                    <div key={subtask.id} className="flex items-center space-x-3 p-3 bg-background rounded-lg">
                      <Checkbox
                        checked={completedSubtasks[index] || false}
                        onCheckedChange={() => handleSubtaskToggle(index)}
                        disabled={user?.id !== task.assigneeId && user?.role !== 'manager' && user?.role !== 'admin'}
                      />
                      <span className={`flex-1 ${completedSubtasks[index] ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {subtask.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Comments */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageCircle className="w-5 h-5 mr-2 text-primary" />
                Comments & Updates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {task.comments && task.comments.length > 0 ? (
                <div className="space-y-4">
                  {task.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3 p-4 bg-background rounded-lg">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {comment.author.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-foreground text-sm">{comment.author}</p>
                          <span className="text-xs text-muted-foreground">
                            {format(comment.createdAt, 'MMM dd, yyyy h:mm a')}
                          </span>
                        </div>
                        <p className="text-foreground">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">No comments yet</p>
              )}

              <div className="flex gap-2">
                <Textarea
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          {(user?.id === task.assigneeId || user?.role === 'manager' || user?.role === 'admin') && (
            <Card className="bg-gradient-card shadow-card border-0">
              <CardHeader>
                <CardTitle>Update Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant={status === 'todo' ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => handleStatusChange('todo')}
                >
                  To Do
                </Button>
                <Button
                  variant={status === 'in_progress' ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => handleStatusChange('in_progress')}
                >
                  In Progress
                </Button>
                <Button
                  variant={status === 'completed' ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => handleStatusChange('completed')}
                >
                  Completed
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Task Details */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle>Task Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs uppercase font-medium text-muted-foreground">Created By</p>
                <p className="text-foreground">{task.createdBy}</p>
              </div>
              <div>
                <p className="text-xs uppercase font-medium text-muted-foreground">Last Updated</p>
                <p className="text-foreground">{format(task.updatedAt, 'MMM dd, yyyy h:mm a')}</p>
              </div>
              <div>
                <p className="text-xs uppercase font-medium text-muted-foreground">Task ID</p>
                <p className="text-foreground font-mono">#{task.id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;