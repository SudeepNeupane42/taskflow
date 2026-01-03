import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Users,
  TrendingUp,
  Shield,
  Zap,
  CheckCircle2,
  BarChart3,
  Target,
  ArrowRight,
  LayoutDashboard,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

const Index = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      title: "Employee Lifecycle",
      description: "Manage your entire talent pipeline from onboarding to growth with intuitive organizational tools.",
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    },
    {
      title: "Performance Intelligence",
      description: "Data-driven evaluations and real-time KPI tracking to stay aligned with startup velocity.",
      icon: TrendingUp,
      color: "text-success",
      bg: "bg-success/10"
    },
    {
      title: "Strategic Alignment",
      description: "Connect individual tasks to high-level company goals using our advanced OKR framework.",
      icon: Target,
      color: "text-purple-500",
      bg: "bg-purple-500/10"
    }
  ];

  return (
    <div className="min-h-screen bg-background selection:bg-primary/10">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">TaskFlow</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</a>
              <a href="#solutions" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Solutions</a>
              {isAuthenticated ? (
                <Button size="sm" className="rounded-full px-6" onClick={() => navigate('/dashboard')}>
                  Go to App
                </Button>
              ) : (
                <div className="flex items-center gap-4">
                  <NavLink to="/auth" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Log in</NavLink>
                  <Button size="sm" className="rounded-full px-6 shadow-sm" onClick={() => navigate('/auth')}>
                    Get Started
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,hsl(var(--primary)/0.07),transparent)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="outline" className="mb-6 rounded-full px-4 py-1.5 border-primary/20 bg-primary/5 text-primary text-xs font-bold uppercase tracking-widest animate-in fade-in slide-in-from-bottom-4 duration-700">
            For Scaling Startups
          </Badge>
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-foreground mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            Manage Talent with <br />
            <span className="text-primary italic">Precision & Clarity</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg lg:text-xl text-muted-foreground mb-10 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-200">
            The all-in-one operating system for employee management and performance evaluation.
            Built for founders who value their team.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-16 duration-700 delay-300">
            <Button size="lg" className="h-14 px-8 rounded-full text-lg font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all group" onClick={() => navigate('/auth')}>
              Start for Free
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 rounded-full text-lg font-bold hover:bg-secondary/50" onClick={() => navigate('/auth')}>
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Stats/Social Proof */}
      <section className="py-12 border-y border-border/40 bg-secondary/20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: "Active Users", val: "2,500+" },
              { label: "Tasks Optimized", val: "1.2M" },
              { label: "Startup Teams", val: "450+" },
              { label: "Satisfaction", val: "99.9%" }
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-3xl font-bold text-foreground">{stat.val}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Everything your startup needs to thrive</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We've replaced manual spreadsheets with automated intelligence so you can focus on building what matters.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card key={feature.title} className="premium-card group">
                <CardContent className="p-8">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110", feature.bg)}>
                    <feature.icon className={cn("w-6 h-6", feature.color)} />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative p-12 lg:p-20 rounded-[3rem] bg-gradient-to-br from-primary to-primary-glow overflow-hidden text-center text-primary-foreground group">
            <div className="absolute top-0 right-0 p-10 opacity-10">
              <Sparkles className="w-48 h-48 rotate-12" />
            </div>
            <div className="relative z-10">
              <h2 className="text-4xl lg:text-5xl font-bold mb-6">Ready to empower your team?</h2>
              <p className="text-primary-foreground/80 text-lg mb-10 max-w-xl mx-auto">
                Join hundreds of successful startups that have optimized their performance culture with TaskFlow.
              </p>
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 h-14 px-10 rounded-full font-bold text-lg shadow-xl" onClick={() => navigate('/auth')}>
                Assemble Your Team Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <LayoutDashboard className="w-5 h-5 text-primary" />
            <span className="font-bold">TaskFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 TaskFlow IA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
