import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { Task } from '@/types/task';
import { cn } from '@/lib/utils';
import { differenceInDays, differenceInHours } from 'date-fns';

interface RiskExplanationProps {
    task: Task;
}

const RiskExplanation = ({ task }: RiskExplanationProps) => {
    const riskScore = task.riskScore || 0;

    // Calculate factors for display (mimicking backend logic for explanation)
    const now = new Date();
    const deadline = new Date(task.deadline);
    const daysRemaining = differenceInDays(deadline, now);
    const hoursRemaining = differenceInHours(deadline, now);

    // 1. Deadline Pressure (Visualization)
    const estimatedHours = task.estimatedHours || 8; // Default to 8 if missing
    const pressureScore = daysRemaining <= 0 ? 100 : Math.min((estimatedHours / 8 / Math.max(daysRemaining, 0.1)) * 100, 100);

    // 2. Priority Impact
    const priorityScore = task.priority === 'critical' ? 100 : task.priority === 'high' ? 75 : task.priority === 'medium' ? 50 : 25;

    const getRiskLevel = (score: number) => {
        if (score >= 70) return { label: 'HIGH RISK', color: 'text-destructive', bg: 'bg-destructive/10' };
        if (score >= 40) return { label: 'MEDIUM RISK', color: 'text-warning', bg: 'bg-warning/10' };
        return { label: 'LOW RISK', color: 'text-success', bg: 'bg-success/10' };
    };

    const level = getRiskLevel(riskScore);

    return (
        <Card className="bg-gradient-to-br from-background to-secondary/30 border-l-4 border-l-primary shadow-sm mb-6">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Risk Intelligence
                    </CardTitle>
                    <Badge variant="outline" className={cn("font-bold border-0", level.bg, level.color)}>
                        {level.label}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                    <div className="text-center">
                        <div className={cn("text-3xl font-black", level.color)}>{riskScore}%</div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Risk Score</div>
                    </div>
                    <div className="flex-1 ml-6 text-sm text-muted-foreground border-l pl-4 border-border/50">
                        {riskScore >= 70
                            ? "Immediate management attention required. High probability of deadline slippage or resource potential bottleneck."
                            : riskScore >= 40
                                ? "Monitor closely. Specific factors are elevating risk but remain manageable."
                                : "Task execution is proceeding within safe parameters."
                        }
                    </div>
                </div>

                <div className="space-y-3">
                    {/* Factor 1 */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <span className="flex items-center gap-1.5 font-medium text-foreground">
                                <Clock className="w-3.5 h-3.5 text-blue-500" /> Deadline Pressure
                            </span>
                            <span className="text-muted-foreground">{daysRemaining} days left</span>
                        </div>
                        <Progress value={pressureScore} className="h-1.5" indicatorClassName={pressureScore > 80 ? "bg-destructive" : "bg-blue-500"} />
                    </div>

                    {/* Factor 2 */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <span className="flex items-center gap-1.5 font-medium text-foreground">
                                <AlertCircle className="w-3.5 h-3.5 text-orange-500" /> Priority Weight
                            </span>
                            <span className="text-muted-foreground capitalize">{task.priority}</span>
                        </div>
                        <Progress value={priorityScore} className="h-1.5" indicatorClassName={priorityScore > 80 ? "bg-destructive" : "bg-orange-500"} />
                    </div>

                    {/* Factor 3 - Placeholder for specific skill/load */}
                    <div className="pt-2">
                        <div className="bg-secondary/50 rounded-lg p-2 flex items-center gap-2 text-xs text-muted-foreground">
                            <AlertTriangle className="w-3.5 h-3.5 opacity-70" />
                            <span>Corrective Action: {riskScore > 60 ? "Consider reassigning or extending deadline." : "None required."}</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default RiskExplanation;
