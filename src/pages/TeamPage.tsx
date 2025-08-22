import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { mockUsers, getTasksByAssignee, getTopPerformers } from '@/data/mockData';
import { Search, Users, TrendingUp, Award, Mail, MessageCircle } from 'lucide-react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

const Team = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const teamMembers = mockUsers.filter(user => user.role === 'employee');
  const topPerformers = getTopPerformers();
  
  const filteredMembers = teamMembers.filter(member => 
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getMemberStats = (userId: string) => {
    const tasks = getTasksByAssignee(userId);
    const completed = tasks.filter(task => task.status === 'completed').length;
    const inProgress = tasks.filter(task => task.status === 'in_progress').length;
    const overdue = tasks.filter(task => 
      new Date(task.deadline) < new Date() && task.status !== 'completed'
    ).length;
    
    return {
      total: tasks.length,
      completed,
      inProgress,
      overdue,
      completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0
    };
  };

  const totalMembers = teamMembers.length;
  const activeMembers = teamMembers.filter(member => {
    const stats = getMemberStats(member.id);
    return stats.total > 0;
  }).length;

  return (
    <ProtectedRoute allowedRoles={['admin', 'manager']}>
      <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Team Members</h1>
        <p className="text-muted-foreground">Manage your team and track individual performance</p>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold text-foreground">{totalMembers}</p>
              </div>
              <Users className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Members</p>
                <p className="text-2xl font-bold text-success">{activeMembers}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Performance</p>
                <p className="text-2xl font-bold text-primary">
                  {Math.round(topPerformers.reduce((acc, p) => acc + p.completionRate, 0) / topPerformers.length) || 0}%
                </p>
              </div>
              <Award className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Top Performer</p>
                <p className="text-lg font-bold text-warning">
                  {topPerformers[0]?.name.split(' ')[0] || 'N/A'}
                </p>
              </div>
              <Award className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Members List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Search */}
          <Card className="bg-gradient-card shadow-card border-0">
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search team members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Members Grid */}
          <div className="space-y-4">
            {filteredMembers.map((member) => {
              const stats = getMemberStats(member.id);
              
              return (
                <Card key={member.id} className="bg-gradient-card shadow-card border-0">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                            {member.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 space-y-3">
                          <div>
                            <h3 className="text-lg font-semibold text-foreground">{member.name}</h3>
                            <p className="text-muted-foreground flex items-center">
                              <Mail className="w-4 h-4 mr-1" />
                              {member.email}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Total Tasks</p>
                              <p className="text-xl font-bold text-foreground">{stats.total}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Completed</p>
                              <p className="text-xl font-bold text-success">{stats.completed}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">In Progress</p>
                              <p className="text-xl font-bold text-primary">{stats.inProgress}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Overdue</p>
                              <p className="text-xl font-bold text-destructive">{stats.overdue}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Completion Rate</span>
                              <span className="font-medium">{stats.completionRate}%</span>
                            </div>
                            <Progress value={stats.completionRate} className="h-2" />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 lg:w-32">
                        <Button variant="outline" size="sm" className="w-full">
                          <MessageCircle className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                        <Button variant="outline" size="sm" className="w-full">
                          View Tasks
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredMembers.length === 0 && (
            <Card className="bg-gradient-card shadow-card border-0">
              <CardContent className="p-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No team members found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search terms' : 'No team members available'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Performance Leaderboard */}
        <div className="space-y-6">
          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="w-5 h-5 mr-2 text-warning" />
                Performance Leaderboard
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
                      {performer.completedTasks} of {performer.totalTasks} completed
                    </p>
                  </div>
                  <Badge variant="secondary" className="bg-success text-success-foreground">
                    {performer.completionRate}%
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-gradient-card shadow-card border-0">
            <CardHeader>
              <CardTitle>Team Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Users className="w-4 h-4 mr-2" />
                Team Meeting
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <MessageCircle className="w-4 h-4 mr-2" />
                Send Announcement
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="w-4 h-4 mr-2" />
                Performance Report
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </ProtectedRoute>
  );
};

export default Team;