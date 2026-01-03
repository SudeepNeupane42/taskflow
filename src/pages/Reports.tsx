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
  AlertTriangle,
  Settings,
  Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import StatsCard from '@/components/dashboard/StatsCard';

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
    <div className="space-y-10 pb-20 max-w-[1400px] mx-auto">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Data Ecosystem</h1>
          <p className="text-muted-foreground text-sm">Institutional insights and performance metrics.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl" onClick={() => exportReport('pdf')}>
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl" onClick={() => exportReport('excel')}>
            <Download className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      {/* Intelligence Configuration */}
      <Card className="glass-card overflow-visible border-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-bold flex items-center gap-3 text-muted-foreground uppercase tracking-widest pl-1">
            <Settings className="w-4 h-4 text-primary" />
            Report Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="h-12 bg-secondary/30 border-none rounded-2xl">
                  <SelectValue placeholder="Time Horizon" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-primary/10 bg-background/95 backdrop-blur-xl">
                  <SelectItem value="last_7_days">Last 7 Cycles</SelectItem>
                  <SelectItem value="last_30_days">Last 30 Cycles</SelectItem>
                  <SelectItem value="last_3_months">Quarterly View</SelectItem>
                  <SelectItem value="last_6_months">Semi-Annual View</SelectItem>
                  <SelectItem value="current_year">Year-to-Date</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="h-12 bg-secondary/30 border-none rounded-2xl">
                  <SelectValue placeholder="Intelligence Type" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-primary/10 bg-background/95 backdrop-blur-xl">
                  <SelectItem value="overview">Executive Overview</SelectItem>
                  <SelectItem value="performance">Velocity Report</SelectItem>
                  <SelectItem value="productivity">Resource Utilization</SelectItem>
                  <SelectItem value="completion">Milestone Registry</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={generateReport} className="h-12 px-8 rounded-2xl bg-gradient-primary shadow-elegant hover:scale-105 transition-all">
              Synchronize Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Initiatives"
          value={taskStats.total}
          icon={<CheckSquare className="w-6 h-6 text-primary" />}
          className="premium-card"
        />
        <StatsCard
          title="Velocity Rate"
          value={`${completionRate}%`}
          icon={<TrendingUp className="w-6 h-6 text-success" />}
          trend={{ value: 5.2, isPositive: true }}
          className="premium-card"
        />
        <StatsCard
          title="Active Flow"
          value={taskStats.inProgress}
          icon={<Clock className="w-6 h-6 text-warning" />}
          className="premium-card"
        />
        <StatsCard
          title="Alert Volume"
          value={`${overdueRate}%`}
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          trend={{ value: 2.1, isPositive: false }}
          className="premium-card"
        />
      </div>

      {/* Primary Analytics Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Status Distribution - Large Bento Cell */}
        <div className="lg:col-span-8">
          <Card className="glass-card h-full shadow-elegant border-none overflow-hidden group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl font-bold">Flow Status Distribution</CardTitle>
              <div className="h-8 w-8 rounded-full bg-primary/5 flex items-center justify-center">
                <Activity className="w-4 h-4 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
            </CardHeader>
            <CardContent className="h-[400px]">
              <TaskStatusChart
                data={{
                  completed: taskStats.completed,
                  inProgress: taskStats.inProgress,
                  todo: taskStats.todo,
                }}
                type="bar"
              />
            </CardContent>
          </Card>
        </div>

        {/* Priority Matrix - Tall Bento Cell */}
        <div className="lg:col-span-4">
          <Card className="glass-card h-full shadow-elegant border-none overflow-hidden group">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-bold">Strategic Priority Matrix</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px]">
              <PriorityChart data={priorityStats} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tactical Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Excellence Leaderboard */}
        <Card className="glass-card border-none shadow-elegant flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center">
              <Users className="w-5 h-5 mr-3 text-warning" />
              Talent Excellence
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            {topPerformers.slice(0, 5).map((performer, index) => (
              <div key={performer.id} className="group p-4 rounded-2xl bg-secondary/30 border border-transparent hover:border-border/50 hover:bg-secondary/50 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold",
                      index === 0 ? "bg-warning/20 text-warning" : "bg-primary/10 text-primary"
                    )}>
                      #{index + 1}
                    </div>
                    <p className="font-bold text-sm">{performer.name}</p>
                  </div>
                  <Badge variant="secondary" className="bg-success/10 text-success border-success/20 rounded-full text-[10px]">
                    {performer.completionRate}%
                  </Badge>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">{performer.completedTasks} Completed Initiatives</p>
                  <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${performer.completionRate}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Success Registry */}
        <Card className="glass-card border-none shadow-premium">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckSquare className="w-5 h-5 mr-3 text-success" />
              Success Registry
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="text-center py-20 text-muted-foreground animate-pulse">Syncing...</div>
            ) : recentCompletions.length > 0 ? (
              recentCompletions.slice(0, 6).map((task) => (
                <div key={task.id} className="p-4 rounded-2xl bg-secondary/30 border border-border/5 hover:bg-secondary/50 transition-all">
                  <p className="font-bold text-sm text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">{task.title}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-medium text-muted-foreground">Log {task.assigneeName}</p>
                    <p className="text-[10px] font-bold text-success uppercase">Terminated {format(task.updatedAt, 'MMM dd')}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 text-muted-foreground italic text-sm">Workspace clear.</div>
            )}
          </CardContent>
        </Card>

        {/* Strategic Deadlines */}
        <Card className="glass-card border-none shadow-premium">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-3 text-primary" />
              Strategic Sprints
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="text-center py-20 text-muted-foreground animate-pulse">Scanning Horizon...</div>
            ) : upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.slice(0, 5).map((task) => {
                const daysLeft = Math.ceil(
                  (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                const isOverdue = daysLeft < 0;
                const isUrgent = daysLeft <= 2 && !isOverdue;

                return (
                  <div key={task.id} className="p-4 rounded-2xl bg-secondary/30 border border-border/10 hover:bg-secondary/50 transition-all">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <p className="font-bold text-sm text-foreground/90 line-clamp-1">{task.title}</p>
                      <Badge
                        className={cn(
                          "rounded-full px-2 text-[10px] font-bold",
                          isOverdue ? 'bg-destructive/10 text-destructive border-transparent' :
                            isUrgent ? 'bg-warning/10 text-warning border-transparent' :
                              'bg-muted/50 text-muted-foreground'
                        )}
                      >
                        {isOverdue ? 'Critical' : `${daysLeft}D`}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase opacity-60">
                      <span>Agent: {task.assigneeName}</span>
                      <span>{format(task.deadline, 'MMM dd')}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-20 text-muted-foreground italic text-sm">No immediate sprints.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reports;