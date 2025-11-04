import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { notificationsService } from '@/services/notifications';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Notifications = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    if (!user) return;
    try {
      const data = await notificationsService.getUserNotifications(user.id);
      setNotifications(data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    if (type.includes('assigned')) return <UserPlus className="w-5 h-5 text-primary" />;
    if (type.includes('deadline') || type.includes('reminder')) return <Clock className="w-5 h-5 text-warning" />;
    if (type.includes('completed')) return <CheckCircle2 className="w-5 h-5 text-success" />;
    if (type.includes('comment')) return <MessageCircle className="w-5 h-5 text-primary" />;
    if (type.includes('team')) return <Calendar className="w-5 h-5 text-primary" />;
    if (type.includes('system')) return <AlertTriangle className="w-5 h-5 text-muted-foreground" />;
    return <Bell className="w-5 h-5 text-muted-foreground" />;
  };

  const getNotificationBadgeColor = (type: string) => {
    if (type.includes('assigned')) return 'bg-primary text-primary-foreground';
    if (type.includes('deadline') || type.includes('reminder')) return 'bg-warning text-warning-foreground';
    if (type.includes('completed')) return 'bg-success text-success-foreground';
    if (type.includes('comment')) return 'bg-primary text-primary-foreground';
    if (type.includes('team')) return 'bg-primary text-primary-foreground';
    return 'bg-muted text-muted-foreground';
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationsService.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAsUnread = async (notificationId: string) => {
    try {
      await notificationsService.markAsUnread(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: false } : n
        )
      );
    } catch (error) {
      console.error('Error marking as unread:', error);
    }
  };

  const handleDelete = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    setSelectedNotifications(prev => prev.filter(id => id !== notificationId));
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;
    try {
      await notificationsService.markAllAsRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleBulkAction = async (action: 'read' | 'unread' | 'delete') => {
    if (action === 'delete') {
      setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.id)));
    } else {
      try {
        const promises = selectedNotifications.map(id =>
          action === 'read'
            ? notificationsService.markAsRead(id)
            : notificationsService.markAsUnread(id)
        );
        await Promise.all(promises);
        
        setNotifications(prev =>
          prev.map(n =>
            selectedNotifications.includes(n.id) ? { ...n, read: action === 'read' } : n
          )
        );
      } catch (error) {
        console.error('Error with bulk action:', error);
      }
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

  if (loading) {
    return <LoadingSpinner />;
  }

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
              !notification.read ? 'border-l-4 border-l-primary' : ''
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
                        <h3 className={`font-semibold ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {notification.title}
                        </h3>
                        <Badge variant="secondary" className={getNotificationBadgeColor(notification.type)}>
                          {notification.type.replace('_', ' ')}
                        </Badge>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full" />
                        )}
                      </div>
                      
                      <p className="text-foreground mb-2">{notification.message}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{format(new Date(notification.created_at), 'MMM dd, yyyy h:mm a')}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      {notification.link && (
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => notification.read 
                          ? handleMarkAsUnread(notification.id)
                          : handleMarkAsRead(notification.id)
                        }
                      >
                        {notification.read ? (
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