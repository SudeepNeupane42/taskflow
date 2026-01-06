import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowRight, Activity } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { Task } from '@/types/task';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface HighRiskTasksProps {
    tasks: Task[];
}

const HighRiskTasks = ({ tasks }: HighRiskTasksProps) => {
    // Filter for high risk (score >= 70) and sort by risk score desc
    const highRiskTasks = tasks
        .filter(t => (t.riskScore || 0) >= 40) // Showing Medium+ risk to populate list if empty
        .sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0))
        .slice(0, 5);

    const getRiskColor = (score: number) => {
        if (score >= 70) return 'text-destructive';
        if (score >= 40) return 'text-warning';
        return 'text-success';
    };

    const getRiskBg = (score: number) => {
        if (score >= 70) return 'bg-destructive/10 border-destructive/20';
        if (score >= 40) return 'bg-warning/10 border-warning/20';
        return 'bg-success/10 border-success/20';
    };

    return (
        <Card className="glass-card h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xl font-bold flex items-center text-foreground">
                    <Activity className="w-5 h-5 mr-2 text-destructive" />
                    High Risk Tasks
                </CardTitle>
                <Badge variant="outline" className="border-destructive/30 text-destructive bg-destructive/5">
                    {highRiskTasks.length} Identified
                </Badge>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pr-2">
                <div className="space-y-3">
                    {highRiskTasks.length > 0 ? (
                        highRiskTasks.map((task) => (
                            <div
                                key={task.id}
                                className={cn(
                                    "p-3 rounded-xl border transition-all hover:translate-x-1 group relative",
                                    getRiskBg(task.riskScore || 0)
                                )}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="font-bold text-sm truncate flex-1 pr-2">{task.title}</h4>
                                    <span className={cn("text-xs font-black", getRiskColor(task.riskScore || 0))}>
                                        {task.riskScore}%
                                    </span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <div className="text-[10px] text-muted-foreground">
                                        <div className="flex items-center gap-1 mb-0.5">
                                            <span className="font-medium text-foreground/80">{task.priority.toUpperCase()}</span>
                                            <span>•</span>
                                            <span>{format(task.deadline, 'MMM dd')}</span>
                                        </div>
                                        <p className="truncate w-40">Assigned to {task.assignees[0]?.name || 'Unassigned'}</p>
                                    </div>
                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0 rounded-full" asChild>
                                        <NavLink to={`/tasks/${task.id}`}>
                                            <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-foreground" />
                                        </NavLink>
                                    </Button>
                                </div>

                                {/* Progress Bar overlay */}
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-background/20 rounded-b-xl overflow-hidden">
                                    <div
                                        className={cn("h-full", getRiskColor(task.riskScore || 0).replace('text-', 'bg-'))}
                                        style={{ width: `${task.riskScore}%` }}
                                    />
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 text-muted-foreground flex flex-col items-center">
                            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mb-2">
                                <Activity className="w-6 h-6 text-success" />
                            </div>
                            <p className="text-sm">Risk levels nominal.</p>
                            <p className="text-xs opacity-60">System monitoring active.</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default HighRiskTasks;
