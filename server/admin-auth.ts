import { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'crypto';

/**
 * Enhanced API key based authentication middleware for admin routes
 * Uses constant-time comparison to prevent timing attacks 
 * and implements additional security measures for production.
 */
export function adminAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  // Rate limiting - simple in-memory implementation
  // In production, consider using a more robust solution like rate-limiter-flexible
  const MAX_REQUESTS = 50; // Increased for admin operations that need frequent data refreshes
  const WINDOW_MS = 60 * 1000; // 1 minute
  
  // Get client IP for rate limiting
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  
  // Initialize or get rate limiting data
  const rateLimitMap = (global as any).adminRateLimitMap = (global as any).adminRateLimitMap || new Map();
  const now = Date.now();
  
  // Get or initialize rate limit data for this IP
  const rateLimitData = rateLimitMap.get(clientIp) || { count: 0, resetAt: now + WINDOW_MS };
  
  // Reset counter if window has passed
  if (now > rateLimitData.resetAt) {
    rateLimitData.count = 0;
    rateLimitData.resetAt = now + WINDOW_MS;
  }
  
  // Increment request count
  rateLimitData.count++;
  rateLimitMap.set(clientIp, rateLimitData);
  
  // Check rate limit
  if (rateLimitData.count > MAX_REQUESTS) {
    return res.status(429).json({
      message: 'Too many requests, please try again later',
      retryAfter: Math.ceil((rateLimitData.resetAt - now) / 1000)
    });
  }
  
  // Get the API key from the request headers
  const apiKey = req.headers['x-admin-api-key'] as string;
  
  // Debug logging
  console.log('Admin auth debug:', {
    providedKey: apiKey,
    keyLength: apiKey?.length,
    headers: Object.keys(req.headers)
  });
  
  // Check if there's an API key in the environment
  const adminApiKey = process.env.ADMIN_API_KEY;
  
  // Use a hard-coded admin key during alpha testing
  // This will work in both development and production for now
  const alphaTestingKey = 'BorrowerFirst';
  
  // Check if the provided key matches our alpha testing key
  if (apiKey === alphaTestingKey) {
    console.log('Alpha testing key matched successfully');
    return next();
  }
  
  // For backward compatibility, still support the development key in dev mode
  if (process.env.NODE_ENV === 'development' && apiKey === 'dev-admin-key') {
    console.warn(`Using default development admin API key: dev-admin-key`);
    return next();
  }
  
  // If environment variable is set, still allow that to work too
  if (adminApiKey) {
    // Continue to the validation code below
  } else {
    // If no key matches and we're in dev mode, provide a hint
    if (process.env.NODE_ENV === 'development') {
      return res.status(401).json({ 
        message: 'Unauthorized: Invalid or missing API key'
      });
    }
    // In production, use a different error message
    return res.status(401).json({ 
      message: 'Unauthorized: Invalid or missing API key'
    });
  }
  
  // Validate the API key using constant-time comparison to prevent timing attacks
  if (!apiKey) {
    return res.status(401).json({ 
      message: 'Unauthorized: Missing API key' 
    });
  }
  
  try {
    // Use timing-safe comparison to prevent timing attacks
    const isValid = adminApiKey && 
                    apiKey.length === adminApiKey.length && 
                    timingSafeEqual(Buffer.from(apiKey), Buffer.from(adminApiKey));
    
    if (!isValid) {
      throw new Error('Invalid API key');
    }
    
    // API key is valid, proceed to the route handler
    next();
  } catch (error) {
    // Log unauthorized access attempts in production
    if (process.env.NODE_ENV === 'production') {
      console.warn(`Unauthorized admin access attempt from ${clientIp}`);
    }
    
    return res.status(401).json({ 
      message: 'Unauthorized: Invalid API key' 
    });
  }
}