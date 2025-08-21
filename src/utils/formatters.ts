import { format, formatDistanceToNow, isToday, isYesterday, differenceInDays } from 'date-fns';

// Date formatting utilities
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MMM dd, yyyy');
};

export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MMM dd, yyyy h:mm a');
};

export const formatTimeAgo = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
};

export const formatDeadline = (deadline: Date | string): { 
  text: string; 
  isOverdue: boolean; 
  isUrgent: boolean; 
} => {
  const deadlineDate = typeof deadline === 'string' ? new Date(deadline) : deadline;
  const now = new Date();
  const daysUntil = differenceInDays(deadlineDate, now);
  
  const isOverdue = deadlineDate < now;
  const isUrgent = daysUntil <= 2 && daysUntil >= 0;

  let text: string;
  
  if (isOverdue) {
    text = `Overdue by ${Math.abs(daysUntil)} day${Math.abs(daysUntil) === 1 ? '' : 's'}`;
  } else if (isToday(deadlineDate)) {
    text = 'Due today';
  } else if (isYesterday(deadlineDate)) {
    text = 'Due yesterday';
  } else if (daysUntil === 1) {
    text = 'Due tomorrow';
  } else {
    text = `Due in ${daysUntil} day${daysUntil === 1 ? '' : 's'}`;
  }

  return { text, isOverdue, isUrgent };
};

// Number formatting utilities
export const formatPercentage = (value: number): string => {
  return `${Math.round(value)}%`;
};

export const formatCount = (count: number): string => {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
};

// Text formatting utilities
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};

export const capitalizeFirst = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const formatUserName = (firstName?: string, lastName?: string): string => {
  if (!firstName && !lastName) return 'Unknown User';
  if (!lastName) return firstName || '';
  if (!firstName) return lastName;
  return `${firstName} ${lastName}`;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};