import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Configuration schemas for validation
const LogLevel = z.enum(['error', 'warn', 'info', 'debug']);
const NodeEnv = z.enum(['development', 'test', 'production']);

const ConfigSchema = z.object({
  // Environment
  nodeEnv: NodeEnv,
  port: z.coerce.number().min(1).max(65535).default(3000),
  
  // Logging
  logLevel: LogLevel.default('info'),
  logFormat: z.enum(['json', 'simple']).default('json'),
  
  // MCP Server
  mcp: z.object({
    name: z.string().min(1),
    version: z.string().min(1),
    description: z.string().optional(),
  }),
  
  // Authentication
  auth: z.object({
    enabled: z.coerce.boolean().default(true),
    secret: z.string().min(32),
    jwtExpiry: z.string().default('24h'),
  }),
  
  // Rate limiting
  rateLimit: z.object({
    windowMs: z.coerce.number().default(15 * 60 * 1000), // 15 minutes
    maxRequests: z.coerce.number().default(100),
  }),
  
  // CORS
  cors: z.object({
    origin: z.string().default('*'),
    credentials: z.coerce.boolean().default(false),
  }),
  
  // Health checks
  healthCheck: z.object({
    enabled: z.coerce.boolean().default(true),
    endpoint: z.string().default('/health'),
  }),
  
  // Metrics
  metrics: z.object({
    enabled: z.coerce.boolean().default(true),
    endpoint: z.string().default('/metrics'),
  }),
  
  // Development
  development: z.object({
    hotReload: z.coerce.boolean().default(false),
    debugMode: z.coerce.boolean().default(false),
  }),
});

// Raw configuration from environment
const rawConfig = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: process.env.PORT ?? 3000,
  
  logLevel: process.env.LOG_LEVEL ?? 'info',
  logFormat: process.env.LOG_FORMAT ?? 'json',
  
  mcp: {
    name: process.env.MCP_SERVER_NAME ?? 'mcp-server',
    version: process.env.MCP_SERVER_VERSION ?? '1.0.0',
    description: process.env.MCP_SERVER_DESCRIPTION,
  },
  
  auth: {
    enabled: process.env.AUTH_ENABLED ?? 'true',
    secret: process.env.AUTH_SECRET ?? 'change-this-secret-in-production',
    jwtExpiry: process.env.JWT_EXPIRY ?? '24h',
  },
  
  rateLimit: {
    windowMs: process.env.RATE_LIMIT_WINDOW_MS ?? 900000,
    maxRequests: process.env.RATE_LIMIT_MAX_REQUESTS ?? 100,
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN ?? '*',
    credentials: process.env.CORS_CREDENTIALS ?? 'false',
  },
  
  healthCheck: {
    enabled: process.env.HEALTH_CHECK_ENABLED ?? 'true',
    endpoint: process.env.HEALTH_CHECK_ENDPOINT ?? '/health',
  },
  
  metrics: {
    enabled: process.env.METRICS_ENABLED ?? 'true',
    endpoint: process.env.METRICS_ENDPOINT ?? '/metrics',
  },
  
  development: {
    hotReload: process.env.HOT_RELOAD ?? 'false',
    debugMode: process.env.DEBUG_MODE ?? 'false',
  },
};

// Validate and parse configuration
export const config = ConfigSchema.parse(rawConfig);

// Helper to check if running in production
export const isProduction = (): boolean => config.nodeEnv === 'production';

// Helper to check if running in development
export const isDevelopment = (): boolean => config.nodeEnv === 'development';

// Helper to check if running in test
export const isTest = (): boolean => config.nodeEnv === 'test';

// Export types
export type Config = z.infer<typeof ConfigSchema>;
export type LogLevel = z.infer<typeof LogLevel>;
export type NodeEnv = z.infer<typeof NodeEnv>;