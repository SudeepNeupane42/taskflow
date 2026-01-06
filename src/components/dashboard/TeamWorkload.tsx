import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, AlertCircle } from 'lucide-react';
import { Task } from '@/types/task';
import { cn } from '@/lib/utils';

interface TeamWorkloadProps {
    users: any[];
    tasks: Task[];
}

const TeamWorkload = ({ users, tasks }: TeamWorkloadProps) => {
    const employees = users.filter(u => u.role === 'employee');

    const workloadData = employees.map(user => {
        const activeTasks = tasks.filter(t =>
            t.assignees.some(a => a.id === user.id) &&
            t.status !== 'completed'
        );
        // Calculate load score (assuming 5 tasks is max capacity)
        const loadPercentage = Math.min((activeTasks.length / 5) * 100, 100);

        return {
            ...user,
            activeCount: activeTasks.length,
            loadPercentage,
            tasks: activeTasks
        };
    }).sort((a, b) => b.loadPercentage - a.loadPercentage);

    return (
        <Card className="glass-card h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xl font-bold flex items-center text-foreground">
                    <Users className="w-5 h-5 mr-2 text-primary" />
                    Team Capacity
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pr-2">
                <div className="space-y-4">
                    {workloadData.map((user) => (
                        <div key={user.id} className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2">
                                    <Avatar className="h-6 w-6">
                                        <AvatarImage src={user.avatar} />
                                        <AvatarFallback className="text-[10px]">{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <span className="font-medium">{user.name}</span>
                                    {user.loadPercentage >= 100 && (
                                        <AlertCircle className="w-3 h-3 text-destructive animate-pulse" />
                                    )}
                                </div>
                                <span className={cn(
                                    "font-bold text-xs",
                                    user.loadPercentage >= 80 ? "text-destructive" :
                                        user.loadPercentage >= 50 ? "text-warning" : "text-success"
                                )}>
                                    {user.activeCount} Active
                                </span>
                            </div>
                            <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-1000",
                                        user.loadPercentage >= 80 ? "bg-destructive" :
                                            user.loadPercentage >= 50 ? "bg-warning" : "bg-success"
                                    )}
                                    style={{ width: `${user.loadPercentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                    {workloadData.length === 0 && (
                        <p className="text-center text-muted-foreground text-sm py-8">No active team members found.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default TeamWorkload;
