import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

const LoadingSpinner = ({ size = 'md', className, text }: LoadingSpinnerProps) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <Loader2 className={cn("animate-spin text-primary", sizeClasses[size])} />
      {text && <span className="text-muted-foreground">{text}</span>}
    </div>  
  );
};

interface LoadingPageProps {
  text?: string;
}

export const LoadingPage = ({ text = "Loading..." }: LoadingPageProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" text={text} />
    </div>
  );
};

interface LoadingCardProps {
  text?: string;
  className?: string;
}

export const LoadingCard = ({ text, className }: LoadingCardProps) => {
  return (
    <div className={cn("p-8 text-center", className)}>
      <LoadingSpinner size="md" text={text} />
    </div>
  );
};

export default LoadingSpinner;