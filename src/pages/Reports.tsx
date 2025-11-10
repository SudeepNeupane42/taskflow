import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TaskStatusChart, PriorityChart } from '@/components/charts/TaskChart';
import { reportsService } from '@/services/reports';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  TrendingUp, 
  Users, 
  CheckSquare,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { toast } from 'sonner';

const Reports = () => {
  const [dateRange, setDateRange] = useState('last_30_days');
  const [reportType, setReportType] = useState('overview');
  const [taskStats, setTaskStats] = useState({ total: 0, completed: 0, inProgress: 0, todo: 0, overdue: 0 });
  const [priorityStats, setPriorityStats] = useState({ high: 0, medium: 0, low: 0 });
  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [recentCompletions, setRecentCompletions] = useState<any[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    try {
      setLoading(true);
      const [stats, priority, performers, completions, deadlines] = await Promise.all([
        reportsService.getTaskStats(),
        reportsService.getPriorityStats(),
        reportsService.getTopPerformers(),
        reportsService.getRecentCompletedTasks(),
        reportsService.getUpcomingDeadlines(),
      ]);

      setTaskStats(stats);
      setPriorityStats(priority);
      setTopPerformers(performers);
      setRecentCompletions(completions);
      setUpcomingDeadlines(deadlines);
    } catch (error) {
      console.error('Error loading report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = () => {
    loadReportData();
    toast.success('Report generated successfully');
  };

  const exportReport = (format: string) => {
    toast.info(`Export as ${format} - Feature coming soon`);
  };

  const completionRate = taskStats.total > 0 
    ? Math.round((taskStats.completed / taskStats.total) * 100) 
    : 0;

  const overdueRate = taskStats.total > 0 
    ? Math.round((taskStats.overdue / taskStats.total) * 100) 
    : 0;

  return (
    <ProtectedRoute allowedRoles={['admin', 'manager']}>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive insights into team performance and task management</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportReport('pdf')}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={() => exportReport('excel')}>
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Report Controls */}
      <Card className="bg-gradient-card shadow-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-primary" />
            Report Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                  <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                  <SelectItem value="last_3_months">Last 3 Months</SelectItem>
                  <SelectItem value="last_6_months">Last 6 Months</SelectItem>
                  <SelectItem value="current_year">Current Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview">Overview Report</SelectItem>
                  <SelectItem value="performance">Performance Report</SelectItem>
                  <SelectItem value="productivity">Productivity Report</SelectItem>
                  <SelectItem value="completion">Completion Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={generateReport} className="bg-gradient-primary hover:opacity-90">
              Generate Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold text-foreground">{taskStats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">All time</p>
              </div>
              <CheckSquare className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold text-success">{completionRate}%</p>
                <p className="text-xs text-success mt-1">+5.2% from last month</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Tasks</p>
                <p className="text-2xl font-bold text-primary">{taskStats.inProgress}</p>
                <p className="text-xs text-muted-foreground mt-1">Currently in progress</p>
              </div>
              <Clock className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue Rate</p>
                <p className="text-2xl font-bold text-destructive">{overdueRate}%</p>
                <p className="text-xs text-destructive mt-1">-2.1% from last month</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskStatusChart 
          data={{
            completed: taskStats.completed,
            inProgress: taskStats.inProgress,
            todo: taskStats.todo,
          }}
          type="bar"
        />
        <PriorityChart data={priorityStats} />
      </div>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Leaderboard */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-warning" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topPerformers.slice(0, 5).map((performer, index) => (
              <div key={performer.id} className="flex items-center gap-3 p-3 bg-background rounded-lg">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  index === 0 ? 'bg-warning text-warning-foreground' :
                  index === 1 ? 'bg-muted text-muted-foreground' :
                  index === 2 ? 'bg-orange-500 text-orange-50' :
                  'bg-primary text-primary-foreground'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground text-sm">{performer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {performer.completedTasks} completed
                  </p>
                </div>
                <Badge variant="secondary" className="bg-success text-success-foreground">
                  {performer.completionRate}%
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader>
            <CardTitle>Recent Completions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : recentCompletions.length > 0 ? (
              recentCompletions.map((task) => (
                <div key={task.id} className="p-3 bg-background rounded-lg">
                  <p className="font-medium text-foreground text-sm line-clamp-1">{task.title}</p>
                  <p className="text-xs text-muted-foreground">{task.assigneeName}</p>
                  <p className="text-xs text-success">Completed {format(task.updatedAt, 'MMM dd')}</p>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No completed tasks</div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-primary" />
              Upcoming Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map((task) => {
                const daysLeft = Math.ceil(
                  (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                const isOverdue = daysLeft < 0;
                const isUrgent = daysLeft <= 2 && !isOverdue;

                return (
                  <div key={task.id} className="p-3 bg-background rounded-lg">
                    <p className="font-medium text-foreground text-sm line-clamp-1">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.assigneeName}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground">
                        {format(task.deadline, 'MMM dd, yyyy')}
                      </p>
                      <Badge 
                        variant="secondary"
                        className={
                          isOverdue ? 'bg-destructive text-destructive-foreground' :
                          isUrgent ? 'bg-warning text-warning-foreground' :
                          'bg-muted text-muted-foreground'
                        }
                      >
                        {isOverdue ? 'Overdue' : `${daysLeft}d left`}
                      </Badge>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-sm text-muted-foreground">No upcoming deadlines</div>
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </ProtectedRoute>
  );
};

export default Reports;