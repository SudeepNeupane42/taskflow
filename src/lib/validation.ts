import { z } from 'zod';

/**
 * RFC 5322 compliant email regex with additional security checks
 * - Validates proper email format
 * - Rejects numeric-only domain names (e.g., 123.com)
 * - Ensures valid TLD format
 */
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

/**
 * Check if a domain name is numeric-only (e.g., 123.com)
 * These are typically spam/invalid domains
 */
const isNumericOnlyDomain = (email: string): boolean => {
  const atIndex = email.lastIndexOf('@');
  if (atIndex === -1) return false;
  
  const domainPart = email.substring(atIndex + 1);
  const domainName = domainPart.split('.')[0]; // Get part before TLD
  
  // Check if domain name consists only of numbers
  return /^\d+$/.test(domainName);
};

/**
 * Sanitize email input by trimming whitespace and converting to lowercase
 */
export const sanitizeEmail = (email: string): string => {
  return email.trim().toLowerCase();
};

/**
 * Zod schema for email validation with security checks
 */
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .transform(sanitizeEmail)
  .refine((email) => EMAIL_REGEX.test(email), {
    message: 'Please enter a valid email address',
  })
  .refine((email) => !isNumericOnlyDomain(email), {
    message: 'Please use a valid email provider (e.g., gmail.com, yahoo.com)',
  });

/**
 * Validate email and return error message or undefined
 * @param email - Email string to validate
 * @returns Error message string if invalid, undefined if valid
 */
export const validateEmail = (email: string): string | undefined => {
  const sanitized = sanitizeEmail(email);
  
  if (!sanitized) {
    return 'Email is required';
  }
  
  if (!EMAIL_REGEX.test(sanitized)) {
    return 'Please enter a valid email address';
  }
  
  if (isNumericOnlyDomain(sanitized)) {
    return 'Please use a valid email provider (e.g., gmail.com, yahoo.com)';
  }
  
  return undefined;
};

/**
 * Password validation schema with security requirements
 */
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

/**
 * Validate password and return error message or undefined
 */
export const validatePassword = (password: string): string | undefined => {
  if (!password) {
    return 'Password is required';
  }
  
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  
  return undefined;
};
