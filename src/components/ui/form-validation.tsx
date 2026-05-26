import { ReactNode } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FormErrorProps {
  message?: string;
  className?: string;
}

export const FormError = ({ message, className }: FormErrorProps) => {
  if (!message) return null;

  return (
    <Alert variant="destructive" className={cn("mt-2", className)}>
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
};

interface FormSuccessProps {
  message?: string;
  className?: string;
}

export const FormSuccess = ({ message, className }: FormSuccessProps) => {
  if (!message) return null;

  return (
    <Alert className={cn("mt-2 border-success text-success", className)}>
      <CheckCircle className="h-4 w-4" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
};

interface FieldWrapperProps {
  children: ReactNode;
  error?: string;
  success?: string;
}

export const FieldWrapper = ({ children, error, success }: FieldWrapperProps) => {
  return (
    <div className="space-y-2">
      {children}
      <FormError message={error} />
      <FormSuccess message={success} />
    </div>
  );
};

// Validation utility functions

/**
 * RFC 5322 compliant email regex with domain validation
 * Rejects numeric-only domains (e.g., 123.com)
 */
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

const isNumericOnlyDomain = (email: string): boolean => {
  const atIndex = email.lastIndexOf('@');
  if (atIndex === -1) return false;
  const domainName = email.substring(atIndex + 1).split('.')[0];
  return /^\d+$/.test(domainName);
};

export const validateEmail = (email: string): string | undefined => {
  const sanitized = email?.trim().toLowerCase();
  if (!sanitized) return 'Email is required';
  if (!EMAIL_REGEX.test(sanitized)) return 'Please enter a valid email';
  if (isNumericOnlyDomain(sanitized)) return 'Please use a valid email provider (e.g., gmail.com, yahoo.com)';
  return undefined;
};

export const validateRequired = (value: string, fieldName: string): string | undefined => {
  if (!value?.trim()) return `${fieldName} is required`;
  return undefined;
};

export const validateMinLength = (value: string, minLength: number, fieldName: string): string | undefined => {
  if (value && value.length < minLength) return `${fieldName} must be at least ${minLength} characters`;
  return undefined;
};

export const validateDate = (date: Date | null, fieldName: string): string | undefined => {
  if (!date) return `${fieldName} is required`;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  if (compareDate < today) return `${fieldName} cannot be in the past`;
  return undefined;
};