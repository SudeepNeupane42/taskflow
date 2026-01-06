import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AlertTriangle, Clock, Target, Users, TrendingUp, TrendingDown, Zap, Calendar } from 'lucide-react';
import { Task } from '@/types/task';
import { cn } from '@/lib/utils';
import { differenceInDays, differenceInHours } from 'date-fns';

interface RiskBadgeProps {
    task: Task;
    size?: 'sm' | 'md';
}

interface RiskReason {
    icon: typeof Clock;
    text: string;
    category: 'deadline' | 'progress' | 'priority' | 'workload' | 'compound';
}

const RiskBadge = ({ task, size = 'sm' }: RiskBadgeProps) => {
    const [open, setOpen] = useState(false);
    const riskScore = task.riskScore || 0;

    // Calculate factors matching the database algorithm
    const now = new Date();
    const deadline = new Date(task.deadline);
    const daysRemaining = differenceInDays(deadline, now);
    const hoursRemaining = differenceInHours(deadline, now);
    const estimatedHours = task.estimatedHours || 8;
    const progress = task.completionPercentage || 0;

    // Calculate deadline pressure (matches DB: effort_days / real_days * 100)
    const effortDays = estimatedHours / 8;
    const deadlinePressure = daysRemaining <= 0 ? 100 :
        Math.min((effortDays / Math.max(daysRemaining, 0.1)) * 100, 100);

    // Calculate expected progress based on time elapsed
    // If task was created and deadline is set, we can estimate expected progress
    const taskAge = differenceInDays(now, new Date(task.createdAt));
    const totalDuration = differenceInDays(deadline, new Date(task.createdAt));
    const expectedProgress = totalDuration > 0 ? Math.min((taskAge / totalDuration) * 100, 100) : 0;
    const progressGap = expectedProgress - progress;

    // Priority weight (matches DB algorithm)
    const priorityWeight = task.priority === 'critical' ? 100 :
        task.priority === 'high' ? 75 :
            task.priority === 'medium' ? 50 : 25;

    // Determine risk level
    const getRiskLevel = (score: number) => {
        if (score >= 70) return { label: 'HIGH', color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/30' };
        if (score >= 40) return { label: 'MEDIUM', color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' };
        return { label: 'LOW', color: 'text-success', bg: 'bg-success/10', border: 'border-success/30' };
    };

    const level = getRiskLevel(riskScore);

    // Generate algorithm-aligned reasons - each factor independently decides
    const generateReasons = (): RiskReason[] => {
        const reasons: RiskReason[] = [];

        // 1️⃣ Deadline Pressure Reasons (trigger when pressure > 60%)
        if (deadlinePressure >= 90) {
            reasons.push({
                icon: Clock,
                text: 'Remaining time is insufficient relative to estimated effort',
                category: 'deadline'
            });
        } else if (deadlinePressure >= 70) {
            reasons.push({
                icon: Clock,
                text: 'Task is nearing deadline with high remaining workload',
                category: 'deadline'
            });
        } else if (daysRemaining <= 0) {
            reasons.push({
                icon: Clock,
                text: 'Deadline has passed - immediate attention required',
                category: 'deadline'
            });
        } else if (daysRemaining <= 2 && progress < 80) {
            reasons.push({
                icon: Clock,
                text: 'Schedule buffer has significantly reduced',
                category: 'deadline'
            });
        }

        // 2️⃣ Progress Velocity Reasons (trigger when progress gap > 20%)
        if (progressGap >= 40) {
            reasons.push({
                icon: TrendingDown,
                text: 'Actual progress is significantly below expected progress',
                category: 'progress'
            });
        } else if (progressGap >= 25) {
            reasons.push({
                icon: TrendingDown,
                text: 'Work completion velocity is not aligned with planned timeline',
                category: 'progress'
            });
        } else if (progressGap >= 15 && daysRemaining <= 7) {
            reasons.push({
                icon: TrendingDown,
                text: 'Current progress rate indicates likelihood of delay',
                category: 'progress'
            });
        }

        // 3️⃣ Priority Impact Reasons (trigger for high/critical)
        if (task.priority === 'critical') {
            reasons.push({
                icon: Target,
                text: 'Critical task allows minimal tolerance for schedule deviation',
                category: 'priority'
            });
        } else if (task.priority === 'high' && riskScore >= 50) {
            reasons.push({
                icon: Target,
                text: 'High-priority task amplifies overall execution risk',
                category: 'priority'
            });
        }

        // 4️⃣ Task Lifecycle Reasons (trigger when task age vs progress is abnormal)
        if (taskAge > 7 && progress < 20) {
            reasons.push({
                icon: Calendar,
                text: 'Elapsed task duration exceeds expected progress milestones',
                category: 'workload'
            });
        } else if (totalDuration > 0 && taskAge >= totalDuration * 0.5 && progress < 30) {
            reasons.push({
                icon: Calendar,
                text: 'Task initiation occurred late in the planned schedule',
                category: 'workload'
            });
        }

        // 5️⃣ Compound Risk Reasons (ONLY when multiple factors trigger)
        const hasDeadlineIssue = deadlinePressure >= 60 || daysRemaining <= 3;
        const hasProgressIssue = progressGap >= 20;
        const hasPriorityIssue = task.priority === 'high' || task.priority === 'critical';

        if (hasDeadlineIssue && hasProgressIssue) {
            reasons.push({
                icon: Zap,
                text: 'Combined effect of deadline pressure and slow progress increases risk',
                category: 'compound'
            });
        }

        if (hasPriorityIssue && daysRemaining <= 5 && progress < 70) {
            reasons.push({
                icon: Zap,
                text: 'High priority combined with limited remaining time elevates risk',
                category: 'compound'
            });
        }

        return reasons;
    };

    // Generate positive status indicators for low-risk tasks (10-39%)
    const generateLowRiskStatus = (): RiskReason[] => {
        const status: RiskReason[] = [];

        // Only for low-risk tasks with score 10-39%
        if (riskScore >= 10 && riskScore < 40) {
            if (daysRemaining >= 7) {
                status.push({
                    icon: Clock,
                    text: 'Adequate time buffer remains for completion',
                    category: 'deadline'
                });
            }

            if (progress >= expectedProgress) {
                status.push({
                    icon: TrendingUp,
                    text: 'Progress is ahead of or meeting schedule',
                    category: 'progress'
                });
            } else if (progressGap < 15) {
                status.push({
                    icon: TrendingUp,
                    text: 'Progress is within acceptable variance',
                    category: 'progress'
                });
            }

            if (task.priority === 'low' || task.priority === 'medium') {
                status.push({
                    icon: Target,
                    text: 'Priority level allows schedule flexibility',
                    category: 'priority'
                });
            }

            if (deadlinePressure < 40) {
                status.push({
                    icon: Calendar,
                    text: 'Workload is balanced with available time',
                    category: 'workload'
                });
            }
        }

        return status.slice(0, 3); // Max 3 positive indicators
    };

    const reasons = generateReasons();
    const lowRiskStatus = reasons.length === 0 ? generateLowRiskStatus() : [];

    // Quick recommendation based on highest risk factor
    const getRecommendation = () => {
        if (riskScore >= 70) {
            if (reasons.some(r => r.category === 'deadline')) {
                return 'Consider extending deadline or reassigning';
            }
            if (reasons.some(r => r.category === 'progress')) {
                return 'Escalate for additional resources';
            }
            return 'Requires immediate management attention';
        }
        if (riskScore >= 40) {
            return 'Monitor closely this week';
        }
        if (riskScore >= 10) {
            return 'Proceeding within normal parameters';
        }
        return 'Execution on optimal track';
    };

    const getCategoryColor = (category: RiskReason['category']) => {
        switch (category) {
            case 'deadline': return 'text-blue-500';
            case 'progress': return 'text-orange-500';
            case 'priority': return 'text-red-500';
            case 'workload': return 'text-purple-500';
            case 'compound': return 'text-destructive';
            default: return 'text-muted-foreground';
        }
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    className={cn(
                        "cursor-pointer flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all hover:scale-105",
                        level.bg, level.border
                    )}
                    onClick={(e) => e.stopPropagation()}
                >
                    <AlertTriangle className={cn("w-3 h-3", level.color)} />
                    <span className={cn("text-xs font-bold", level.color)}>
                        {riskScore}%
                    </span>
                </button>
            </PopoverTrigger>
            <PopoverContent
                className="w-80 p-4 bg-background/95 backdrop-blur-xl border-border/50"
                align="end"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className={cn("w-4 h-4", level.color)} />
                        <span className={cn("font-bold text-sm", level.color)}>{level.label} RISK</span>
                    </div>
                    <span className={cn("text-2xl font-black", level.color)}>{riskScore}%</span>
                </div>

                {/* Risk Factors */}
                {reasons.length > 0 ? (
                    <div className="space-y-2 mb-3">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                            Risk Factors ({reasons.length})
                        </p>
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                            {reasons.map((reason, i) => (
                                <div key={i} className="flex items-start gap-2 text-xs">
                                    <reason.icon className={cn("w-3.5 h-3.5 mt-0.5 flex-shrink-0", getCategoryColor(reason.category))} />
                                    <span className="text-foreground/90 leading-tight">{reason.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : lowRiskStatus.length > 0 ? (
                    <div className="space-y-2 mb-3">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                            Status Indicators
                        </p>
                        <div className="space-y-1.5">
                            {lowRiskStatus.map((status, i) => (
                                <div key={i} className="flex items-start gap-2 text-xs">
                                    <status.icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-success" />
                                    <span className="text-foreground/90 leading-tight">{status.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="mb-3 py-2">
                        <p className="text-xs text-success flex items-center gap-2">
                            <TrendingUp className="w-3.5 h-3.5" />
                            All parameters within optimal thresholds
                        </p>
                    </div>
                )}

                {/* Recommendation */}
                <div className={cn("text-xs p-2.5 rounded-lg", level.bg)}>
                    <span className="font-medium">💡 {getRecommendation()}</span>
                </div>
            </PopoverContent>
        </Popover>
    );
};

export default RiskBadge;
