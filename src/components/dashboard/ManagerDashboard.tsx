import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import StatsCard from './StatsCard';
import { CheckSquare, Clock, Users, AlertTriangle, Plus } from 'lucide-react';
import { tasksService } from '@/services/tasks';
import { usersService } from '@/services/users';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import HighRiskTasks from './HighRiskTasks';
import TeamWorkload from './TeamWorkload';

const ManagerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    riskCount: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksData, usersData] = await Promise.all([
        tasksService.getAllTasks(),
        usersService.getAllUsers(),
      ]);

      setTasks(tasksData);
      setUsers(usersData);

      const completed = tasksData.filter(t => t.status === 'completed').length;
      const inProgress = tasksData.filter(t => t.status === 'in_progress').length;
      const riskCount = tasksData.filter(t => (t.riskScore || 0) >= 70).length;

      setStats({
        total: tasksData.length,
        completed,
        inProgress,
        riskCount,
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">PulseTrack</h1>
          <p className="text-muted-foreground text-sm font-medium">Risk Intelligence & Operational Command</p>
        </div>
        <Button size="sm" className="rounded-xl shadow-premium bg-primary text-white hover:bg-primary/90" asChild>
          <NavLink to="/tasks/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Task
          </NavLink>
        </Button>
      </div>

      {/* Interactive Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Projects"
          value={stats.total}
          icon={<CheckSquare className="w-6 h-6 text-primary" />}
        />
        <StatsCard
          title="Avg. Velocity"
          value={stats.completed}
          subtitle="Tasks / Sprint"
          icon={<Clock className="w-6 h-6 text-success" />}
        />
        <StatsCard
          title="Workforce Load"
          value={stats.inProgress}
          icon={<Users className="w-6 h-6 text-warning" />}
        />
        <StatsCard
          title="Risk Alerts"
          value={stats.riskCount}
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          className={stats.riskCount > 0 ? "border-destructive/50 bg-destructive/5" : ""}
          trend={stats.riskCount > 0 ? { value: stats.riskCount, isPositive: false } : undefined}
        />
      </div>

      {/* Main Grid: Risk & Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[500px]">
        {/* High Risk Tasks */}
        <div className="lg:col-span-8 h-full">
          <HighRiskTasks tasks={tasks} />
        </div>

        {/* Team Workload */}
        <div className="lg:col-span-4 h-full">
          <TeamWorkload users={users} tasks={tasks} />
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
