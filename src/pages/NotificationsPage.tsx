import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Bell, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  MessageCircle, 
  UserPlus,
  Calendar,
  Trash2,
  Mail
} from 'lucide-react';
import { format } from 'date-fns';

interface Notification {
  id: string;
  type: 'task_assigned' | 'deadline_reminder' | 'task_completed' | 'comment' | 'system' | 'team_update';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  sender?: string;
  actionUrl?: string;
}

const Notifications = () => {
  const { user } = useAuth();
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  
  // Mock notifications data
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'task_assigned',
      title: 'New Task Assigned',
      message: 'You have been assigned a new task: "Implement User Authentication"',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      isRead: false,
      sender: 'Sarah Manager',
      actionUrl: '/tasks/1'
    },
    {
      id: '2',
      type: 'deadline_reminder',
      title: 'Deadline Approaching',
      message: 'Task "API Documentation" is due in 2 days',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      isRead: false,
      actionUrl: '/tasks/4'
    },
    {
      id: '3',
      type: 'comment',
      title: 'New Comment',
      message: 'Sarah Manager commented on "Implement User Authentication"',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      isRead: true,
      sender: 'Sarah Manager',
      actionUrl: '/tasks/1'
    },
    {
      id: '4',
      type: 'task_completed',
      title: 'Task Completed',
      message: 'Anna Developer marked "Performance Optimization" as completed',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
      isRead: true,
      sender: 'Anna Developer'
    },
    {
      id: '5',
      type: 'team_update',
      title: 'Team Meeting Scheduled',
      message: 'Weekly team meeting scheduled for tomorrow at 2:00 PM',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      isRead: true,
      sender: 'Sarah Manager'
    },
    {
      id: '6',
      type: 'system',
      title: 'System Maintenance',
      message: 'Scheduled maintenance will occur this weekend from 2-4 AM',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      isRead: true
    }
  ]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'task_assigned': return <UserPlus className="w-5 h-5 text-primary" />;
      case 'deadline_reminder': return <Clock className="w-5 h-5 text-warning" />;
      case 'task_completed': return <CheckCircle2 className="w-5 h-5 text-success" />;
      case 'comment': return <MessageCircle className="w-5 h-5 text-primary" />;
      case 'team_update': return <Calendar className="w-5 h-5 text-primary" />;
      case 'system': return <AlertTriangle className="w-5 h-5 text-muted-foreground" />;
      default: return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getNotificationBadgeColor = (type: Notification['type']) => {
    switch (type) {
      case 'task_assigned': return 'bg-primary text-primary-foreground';
      case 'deadline_reminder': return 'bg-warning text-warning-foreground';
      case 'task_completed': return 'bg-success text-success-foreground';
      case 'comment': return 'bg-primary text-primary-foreground';
      case 'team_update': return 'bg-primary text-primary-foreground';
      case 'system': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === notificationId ? { ...n, isRead: true } : n
      )
    );
  };

  const handleMarkAsUnread = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === notificationId ? { ...n, isRead: false } : n
      )
    );
  };

  const handleDelete = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    setSelectedNotifications(prev => prev.filter(id => id !== notificationId));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleBulkAction = (action: 'read' | 'unread' | 'delete') => {
    if (action === 'delete') {
      setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.id)));
    } else {
      const isRead = action === 'read';
      setNotifications(prev =>
        prev.map(n =>
          selectedNotifications.includes(n.id) ? { ...n, isRead } : n
        )
      );
    }
    setSelectedNotifications([]);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedNotifications(notifications.map(n => n.id));
    } else {
      setSelectedNotifications([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center">
            <Bell className="w-8 h-8 mr-3 text-primary" />
            Notifications
            {unreadCount > 0 && (
              <Badge className="ml-2 bg-destructive text-destructive-foreground">
                {unreadCount}
              </Badge>
            )}
          </h1>
          <p className="text-muted-foreground">Stay updated with your tasks and team activities</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleMarkAllAsRead} disabled={unreadCount === 0}>
            Mark All Read
          </Button>
          {selectedNotifications.length > 0 && (
            <>
              <Button variant="outline" onClick={() => handleBulkAction('read')}>
                Mark Read
              </Button>
              <Button variant="outline" onClick={() => handleBulkAction('delete')}>
                Delete
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Bulk Actions */}
      {notifications.length > 0 && (
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Checkbox
                checked={selectedNotifications.length === notifications.length}
                onCheckedChange={handleSelectAll}
              />
              <span className="text-sm text-muted-foreground">
                {selectedNotifications.length > 0 
                  ? `${selectedNotifications.length} selected`
                  : 'Select all notifications'
                }
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <Card 
            key={notification.id} 
            className={`bg-gradient-card shadow-card border-0 transition-all hover:shadow-lg ${
              !notification.isRead ? 'border-l-4 border-l-primary' : ''
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Checkbox
                  checked={selectedNotifications.includes(notification.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedNotifications(prev => [...prev, notification.id]);
                    } else {
                      setSelectedNotifications(prev => prev.filter(id => id !== notification.id));
                    }
                  }}
                />

                <div className="flex-shrink-0">
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-semibold ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {notification.title}
                        </h3>
                        <Badge variant="secondary" className={getNotificationBadgeColor(notification.type)}>
                          {notification.type.replace('_', ' ')}
                        </Badge>
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-primary rounded-full" />
                        )}
                      </div>
                      
                      <p className="text-foreground mb-2">{notification.message}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{format(notification.timestamp, 'MMM dd, yyyy h:mm a')}</span>
                        {notification.sender && (
                          <div className="flex items-center gap-1">
                            <Avatar className="w-4 h-4">
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                {notification.sender.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span>{notification.sender}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      {notification.actionUrl && (
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => notification.isRead 
                          ? handleMarkAsUnread(notification.id)
                          : handleMarkAsRead(notification.id)
                        }
                      >
                        {notification.isRead ? (
                          <Mail className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(notification.id)}
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {notifications.length === 0 && (
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-12 text-center">
            <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No notifications</h3>
            <p className="text-muted-foreground">
              You're all caught up! New notifications will appear here.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Notifications;