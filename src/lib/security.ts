import DOMPurify from 'dompurify';

/**
 * Security utilities for input validation and sanitization
 */

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Basic sanitization for text inputs
export function sanitizeText(input: string): string {
  if (!input) return '';
  
  // Remove potential XSS vectors
  return DOMPurify.sanitize(input, { 
    ALLOWED_TAGS: [], 
    ALLOWED_ATTR: [] 
  }).trim();
}

// Validate email format
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email) && email.length <= 254;
}

// Validate password strength
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Rate limiting state (simple client-side protection)
const rateLimitStore = new Map<string, { count: number; lastAttempt: number }>();

export function isRateLimited(key: string, maxAttempts: number = 5, windowMs: number = 300000): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(key);
  
  if (!record) {
    rateLimitStore.set(key, { count: 1, lastAttempt: now });
    return false;
  }
  
  // Reset if window has passed
  if (now - record.lastAttempt > windowMs) {
    rateLimitStore.set(key, { count: 1, lastAttempt: now });
    return false;
  }
  
  // Increment and check limit
  record.count++;
  record.lastAttempt = now;
  
  return record.count > maxAttempts;
}

// Sanitize JSON data for database operations
export function sanitizeJsonData(data: any): any {
  if (typeof data === 'string') {
    return sanitizeText(data);
  }
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeJsonData(item));
  }
  
  if (data && typeof data === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(data)) {
      const cleanKey = sanitizeText(key);
      sanitized[cleanKey] = sanitizeJsonData(value);
    }
    return sanitized;
  }
  
  return data;
}

// Security headers for API requests
export function getSecurityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
  };
}