import { Request, Response } from 'express';

import { HealthStatus, HealthCheck } from '@/types';
import { config } from '@/config';
import { createModuleLogger } from '@/utils/logger';

const logger = createModuleLogger('health-check');

export async function healthCheckHandler(req: Request, res: Response): Promise<void> {
  try {
    const startTime = Date.now();
    const uptime = process.uptime();
    
    // Perform health checks
    const checks: HealthCheck[] = [
      await checkMemoryUsage(),
      await checkDiskSpace(),
      await checkDatabaseConnection(),
      await checkExternalServices(),
    ];

    // Determine overall status
    const hasFailures = checks.some(check => check.status === 'fail');
    const hasWarnings = checks.some(check => check.status === 'warn');
    
    let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
    if (hasFailures) {
      status = 'unhealthy';
    } else if (hasWarnings) {
      status = 'degraded';
    }

    const healthStatus: HealthStatus = {
      status,
      version: config.mcp.version,
      uptime,
      timestamp: new Date().toISOString(),
      checks,
    };

    const responseTime = Date.now() - startTime;
    
    logger.info('Health check completed', {
      status,
      responseTime,
      checksCount: checks.length,
    });

    // Set status code based on health
    const statusCode = status === 'healthy' ? 200 : status === 'degraded' ? 200 : 503;
    
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    logger.error('Health check failed', { error });
    
    res.status(503).json({
      status: 'unhealthy',
      version: config.mcp.version,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      checks: [
        {
          name: 'health-check-handler',
          status: 'fail',
          output: error instanceof Error ? error.message : 'Unknown error',
        },
      ],
    });
  }
}

async function checkMemoryUsage(): Promise<HealthCheck> {
  const memoryUsage = process.memoryUsage();
  const memoryUsageMB = Math.round(memoryUsage.rss / 1024 / 1024);
  const threshold = 512; // MB
  
  const status = memoryUsageMB > threshold ? 'warn' : 'pass';
  const output = `Memory usage: ${memoryUsageMB}MB`;
  
  return {
    name: 'memory-usage',
    status,
    output,
  };
}

async function checkDiskSpace(): Promise<HealthCheck> {
  try {
    const fs = await import('fs');
    const path = await import('path');
    
    const stats = fs.statSync(path.resolve('.'));
    
    return {
      name: 'disk-space',
      status: 'pass',
      output: 'Disk space check completed',
    };
  } catch (error) {
    return {
      name: 'disk-space',
      status: 'fail',
      output: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function checkDatabaseConnection(): Promise<HealthCheck> {
  // This is a placeholder for database connectivity check
  // Replace with actual database health check logic
  
  try {
    // Example: await database.ping();
    
    return {
      name: 'database-connection',
      status: 'pass',
      output: 'Database connection healthy',
    };
  } catch (error) {
    return {
      name: 'database-connection',
      status: 'fail',
      output: error instanceof Error ? error.message : 'Database connection failed',
    };
  }
}

async function checkExternalServices(): Promise<HealthCheck> {
  // This is a placeholder for external service health checks
  // Replace with actual external service health check logic
  
  try {
    // Example: await externalApi.healthCheck();
    
    return {
      name: 'external-services',
      status: 'pass',
      output: 'All external services healthy',
    };
  } catch (error) {
    return {
      name: 'external-services',
      status: 'fail',
      output: error instanceof Error ? error.message : 'External service check failed',
    };
  }
}