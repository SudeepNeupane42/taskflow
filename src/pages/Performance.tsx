import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
    TrendingUp,
    TrendingDown,
    Target,
    Award,
    BarChart3,
    Calendar,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { kpiService } from '@/services/kpi';
import { EmployeeKPI, PerformanceMetrics } from '@/types/performance';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

const Performance = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [kpis, setKpis] = useState<EmployeeKPI[]>([]);
    const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState('Q1-2025');

    useEffect(() => {
        if (user) {
            loadPerformanceData();
        }
    }, [user, selectedPeriod]);

    const loadPerformanceData = async () => {
        if (!user) return;

        try {
            setLoading(true);
            const [kpisData, metricsData] = await Promise.all([
                kpiService.getEmployeeKPIs(user.id, selectedPeriod),
                kpiService.calculatePerformanceMetrics(user.id, selectedPeriod)
            ]);

            setKpis(kpisData);
            setMetrics(metricsData);
        } catch (error) {
            console.error('Error loading performance data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getKPIStatus = (current: number, target: number) => {
        const percentage = (current / target) * 100;
        if (percentage >= 100) return { color: 'bg-green-500', label: 'Exceeds', icon: TrendingUp };
        if (percentage >= 80) return { color: 'bg-blue-500', label: 'On Track', icon: Target };
        if (percentage >= 60) return { color: 'bg-yellow-500', label: 'Needs Attention', icon: Clock };
        return { color: 'bg-red-500', label: 'Below Target', icon: TrendingDown };
    };

    const formatValue = (value: number, type: string) => {
        switch (type) {
            case 'percentage':
                return `${value.toFixed(1)}%`;
            case 'currency':
                return `$${value.toFixed(2)}`;
            case 'time':
                return `${value.toFixed(1)} hrs`;
            default:
                return value.toFixed(1);
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="space-y-10 pb-20 max-w-[1400px] mx-auto">
            {/* Refined Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-border/50 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Performance Analytics</h1>
                    <p className="text-muted-foreground text-sm">Individual growth tracking and institutional milestones.</p>
                </div>
                <div className="flex gap-2">
                    <select
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="h-10 px-4 rounded-xl bg-secondary/50 border border-border/50 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                    >
                        <option value="Q1-2025">Q1 Cycle</option>
                        <option value="Q2-2025">Q2 Cycle</option>
                        <option value="Q3-2025">Q3 Cycle</option>
                        <option value="Q4-2025">Q4 Cycle</option>
                        <option value="2025">Annual View</option>
                    </select>
                </div>
            </div>

            {/* Performance Metrics Overview */}
            {metrics && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="premium-card group">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 rounded-2xl bg-success/10 group-hover:bg-success/20 transition-colors">
                                    <CheckCircle2 className="w-6 h-6 text-success" />
                                </div>
                                <span className="text-2xl font-black text-foreground">{metrics.task_completion_rate.toFixed(1)}%</span>
                            </div>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Initiative Velocity</p>
                            <Progress value={metrics.task_completion_rate} className="h-1.5 bg-secondary" />
                        </CardContent>
                    </Card>

                    <Card className="premium-card group">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 rounded-2xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                                    <Calendar className="w-6 h-6 text-blue-500" />
                                </div>
                                <span className="text-2xl font-black text-foreground">{metrics.on_time_delivery_rate.toFixed(1)}%</span>
                            </div>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Temporal Precision</p>
                            <Progress value={metrics.on_time_delivery_rate} className="h-1.5 bg-secondary" />
                        </CardContent>
                    </Card>

                    <Card className="premium-card group">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 rounded-2xl bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors">
                                    <Clock className="w-6 h-6 text-purple-500" />
                                </div>
                                <span className="text-2xl font-black text-foreground">{metrics.average_task_duration.toFixed(1)}h</span>
                            </div>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Mean Processing Time</p>
                            <div className="w-full bg-secondary h-1.5 rounded-full" />
                        </CardContent>
                    </Card>

                    <Card className="premium-card group">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 rounded-2xl bg-yellow-500/10 group-hover:bg-yellow-500/20 transition-colors">
                                    <Award className="w-6 h-6 text-yellow-500" />
                                </div>
                                <span className="text-2xl font-black text-foreground">{metrics.kpi_achievement_rate.toFixed(1)}%</span>
                            </div>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Strategic Resonance</p>
                            <Progress value={metrics.kpi_achievement_rate} className="h-1.5 bg-secondary" />
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Tactical Tabs */}
            <Tabs defaultValue="kpis" className="space-y-8">
                <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/5 mb-4">
                    <TabsTrigger value="kpis" className="rounded-xl px-8 py-2.5 font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-premium">KPI Hub</TabsTrigger>
                    <TabsTrigger value="goals" className="rounded-xl px-8 py-2.5 font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-premium">Milestones</TabsTrigger>
                    <TabsTrigger value="reviews" className="rounded-xl px-8 py-2.5 font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-premium">Audits</TabsTrigger>
                    <TabsTrigger value="competencies" className="rounded-xl px-8 py-2.5 font-bold text-xs uppercase tracking-wider data-[state=active]:bg-background data-[state=active]:shadow-premium">Skillsets</TabsTrigger>
                </TabsList>

                {/* KPIs Tab */}
                <TabsContent value="kpis" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Card className="glass-card border-none shadow-premium">
                        <CardHeader className="pb-8">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-2xl font-bold mb-2">Objective Synergy</CardTitle>
                                    <CardDescription className="text-base font-medium">
                                        Active vectors for institutional growth in <span className="text-primary font-bold">{selectedPeriod}</span>
                                    </CardDescription>
                                </div>
                                <div className="bg-primary/5 p-4 rounded-3xl">
                                    <BarChart3 className="w-8 h-8 text-primary opacity-30" />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {kpis.length === 0 ? (
                                <div className="text-center py-20 px-6 rounded-[2rem] bg-secondary/20 border-2 border-dashed border-border/10">
                                    <BarChart3 className="w-20 h-20 mx-auto mb-6 text-muted-foreground opacity-20" />
                                    <h3 className="text-xl font-black text-foreground mb-3 uppercase tracking-tight">Sync Offline</h3>
                                    <p className="text-muted-foreground max-w-sm mx-auto font-medium">
                                        No active KPI vectors identified for this temporal sector. Consult leadership for alignment.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {kpis.map((employeeKpi) => {
                                        if (!employeeKpi.kpi) return null;

                                        const status = getKPIStatus(employeeKpi.current_value, employeeKpi.target_value);
                                        const StatusIcon = status.icon;
                                        const progress = Math.min((employeeKpi.current_value / employeeKpi.target_value) * 100, 100);

                                        return (
                                            <div key={employeeKpi.id} className="p-6 rounded-[2rem] bg-secondary/30 border border-border/5 hover:bg-secondary/40 transition-all group">
                                                <div className="flex items-start justify-between mb-6">
                                                    <div className="space-y-1.5">
                                                        <div className="flex items-center gap-3">
                                                            <h4 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{employeeKpi.kpi.name}</h4>
                                                            <Badge className={cn(
                                                                "rounded-full px-3 text-[10px] font-bold border-none",
                                                                status.color,
                                                                "text-white"
                                                            )}>
                                                                {status.label}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground font-medium leading-relaxed">{employeeKpi.kpi.description}</p>
                                                    </div>
                                                    <div className="p-3 rounded-2xl bg-background shadow-premium group-hover:scale-110 transition-transform">
                                                        <StatusIcon className="w-5 h-5 text-primary" />
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-end">
                                                        <div className="space-y-1">
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Status</span>
                                                            <p className="text-xl font-black text-foreground">
                                                                {formatValue(employeeKpi.current_value, employeeKpi.kpi.measurement_type)}
                                                            </p>
                                                        </div>
                                                        <div className="text-right space-y-1">
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Target Vector</span>
                                                            <p className="text-lg font-bold text-foreground/60">
                                                                {formatValue(employeeKpi.target_value, employeeKpi.kpi.measurement_type)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <div className="flex justify-between items-center text-[10px] font-black uppercase mb-1">
                                                            <span className="text-primary">{progress.toFixed(0)}% Synchronized</span>
                                                            <span className="text-muted-foreground">Category: {employeeKpi.kpi.category}</span>
                                                        </div>
                                                        <div className="w-full h-3 bg-secondary rounded-full overflow-hidden p-0.5">
                                                            <div
                                                                className={cn("h-full rounded-full transition-all duration-1000 bg-gradient-to-r",
                                                                    progress >= 100 ? "from-success to-success/80" :
                                                                        progress >= 80 ? "from-primary to-primary-glow" :
                                                                            "from-warning to-warning/80"
                                                                )}
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Goals Tab */}
                <TabsContent value="goals" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Card className="glass-card border-none shadow-premium">
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold">Milestone Horizon</CardTitle>
                            <CardDescription>Strategic objectives and key results roadmap</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-20 bg-secondary/10 rounded-[2.5rem] border border-dashed border-border/20">
                                <Target className="w-20 h-20 mx-auto mb-6 text-primary opacity-20" />
                                <h3 className="text-xl font-black text-foreground mb-3">Initializing Roadmaps</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Strategic OKR modules are being calculated. Horizon scan will be available in the next cycle.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Reviews Tab */}
                <TabsContent value="reviews" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Card className="glass-card border-none shadow-premium">
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold">Audit Intelligence</CardTitle>
                            <CardDescription>Historical performance deconstruction and retrospective analysis</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-20 bg-secondary/10 rounded-[2.5rem] border border-dashed border-border/20">
                                <Award className="w-20 h-20 mx-auto mb-6 text-primary opacity-20" />
                                <h3 className="text-xl font-black text-foreground mb-3">Audit Protocol Pending</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Performance audit buffers are currently aggregating historical data streams.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Competencies Tab */}
                <TabsContent value="competencies" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Card className="glass-card border-none shadow-premium">
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold">Skillset Architecture</CardTitle>
                            <CardDescription>Mapping of core competencies and developmental trajectory</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-20 bg-secondary/10 rounded-[2.5rem] border border-dashed border-border/20">
                                <BarChart3 className="w-20 h-20 mx-auto mb-6 text-primary opacity-20" />
                                <h3 className="text-xl font-black text-foreground mb-3">Competency Mapping</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Skillset matrices are being calibrated against institutional requirements.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default Performance;
