import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckSquare } from 'lucide-react';
import { UserRole } from '@/types/auth';

interface LoginFormProps {
  onLogin: (email: string, role: UserRole) => void;
}

const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('employee');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      onLogin(email, selectedRole);
    }
  };

  const testUsers = [
    { email: 'admin@taskflow.com', role: 'admin' as UserRole, name: 'Admin User' },
    { email: 'manager@taskflow.com', role: 'manager' as UserRole, name: 'Manager User' },
    { email: 'employee@taskflow.com', role: 'employee' as UserRole, name: 'Employee User' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
      <div className="w-full max-w-md p-6">
        <Card className="shadow-elegant bg-gradient-card border-0">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4">
              <CheckSquare className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold">Welcome to TaskFlow Pro</CardTitle>
            <CardDescription className="text-muted-foreground">
              Professional Task Management System
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Quick Login</Label>
                <div className="grid grid-cols-3 gap-2">
                  {testUsers.map((user) => (
                    <Button
                      key={user.role}
                      type="button"
                      variant={selectedRole === user.role ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setSelectedRole(user.role);
                        setEmail(user.email);
                        setPassword('test123');
                      }}
                      className="text-xs"
                    >
                      {user.role}
                    </Button>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90 transition-opacity">
                Sign In
              </Button>
            </form>

            <div className="text-xs text-muted-foreground text-center">
              <p>Test credentials are pre-filled when selecting role above</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginForm;