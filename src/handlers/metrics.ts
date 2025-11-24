import { Request, Response } from 'express';

import { ServerMetrics } from '@/types';
import { config } from '@/config';
import { createModuleLogger } from '@/utils/logger';

const logger = createModuleLogger('metrics');

// Simple in-memory metrics store
// In production, consider using a proper metrics library like prom-client
class MetricsCollector {
  private startTime = Date.now();
  private requestCount = 0;
  private errorCount = 0;
  private responseTimes: number[] = [];

  public incrementRequestCount(): void {
    this.requestCount++;
  }

  public incrementErrorCount(): void {
    this.errorCount++;
  }

  public recordResponseTime(time: number): void {
    this.responseTimes.push(time);
    
    // Keep only last 1000 response times
    if (this.responseTimes.length > 1000) {
      this.responseTimes = this.responseTimes.slice(-1000);
    }
  }

  public getMetrics(): ServerMetrics {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);
    const memoryUsage = process.memoryUsage();
    const averageResponseTime = this.responseTimes.length > 0
      ? this.responseTimes.reduce((sum, time) => sum + time, 0) / this.responseTimes.length
      : 0;

    return {
      uptime,
      memoryUsage,
      requestCount: this.requestCount,
      errorCount: this.errorCount,
      averageResponseTime: Math.round(averageResponseTime * 100) / 100, // Round to 2 decimal places
    };
  }

  public reset(): void {
    this.requestCount = 0;
    this.errorCount = 0;
    this.responseTimes = [];
  }
}

// Global metrics collector instance
export const metricsCollector = new MetricsCollector();

export async function metricsHandler(req: Request, res: Response): Promise<void> {
  try {
    const metrics = metricsCollector.getMetrics();
    
    // Add additional system metrics
    const enhancedMetrics = {
      ...metrics,
      server: {
        name: config.mcp.name,
        version: config.mcp.version,
        environment: config.nodeEnv,
        timestamp: new Date().toISOString(),
      },
      system: {
        platform: process.platform,
        nodeVersion: process.version,
        cpuUsage: process.cpuUsage(),
        loadAverage: process.platform !== 'win32' ? require('os').loadavg() : [0, 0, 0],
      },
    };

    logger.debug('Metrics requested', { 
      requestCount: metrics.requestCount,
      uptime: metrics.uptime,
    });

    res.json(enhancedMetrics);
  } catch (error) {
    logger.error('Error generating metrics', { error });
    
    res.status(500).json({
      error: 'Failed to generate metrics',
      timestamp: new Date().toISOString(),
    });
  }
}

// Middleware to track request metrics
export function requestMetricsMiddleware() {
  return (req: Request, res: Response, next: Function) => {
    const startTime = Date.now();
    
    metricsCollector.incrementRequestCount();
    
    res.on('finish', () => {
      const responseTime = Date.now() - startTime;
      metricsCollector.recordResponseTime(responseTime);
      
      if (res.statusCode >= 400) {
        metricsCollector.incrementErrorCount();
      }
    });
    
    next();
  };
}

// Function to export metrics in Prometheus format
export function getPrometheusMetrics(): string {
  const metrics = metricsCollector.getMetrics();
  const lines: string[] = [];
  
  // Helper function to add metric
  const addMetric = (name: string, value: number, help: string, type = 'gauge') => {
    lines.push(`# HELP ${name} ${help}`);
    lines.push(`# TYPE ${name} ${type}`);
    lines.push(`${name} ${value}`);
    lines.push('');
  };
  
  addMetric('mcp_server_uptime_seconds', metrics.uptime, 'Server uptime in seconds');
  addMetric('mcp_server_requests_total', metrics.requestCount, 'Total number of HTTP requests', 'counter');
  addMetric('mcp_server_errors_total', metrics.errorCount, 'Total number of HTTP errors', 'counter');
  addMetric('mcp_server_response_time_avg_ms', metrics.averageResponseTime, 'Average response time in milliseconds');
  
  // Memory metrics
  addMetric('mcp_server_memory_rss_bytes', metrics.memoryUsage.rss, 'Resident Set Size memory');
  addMetric('mcp_server_memory_heap_total_bytes', metrics.memoryUsage.heapTotal, 'Total heap memory');
  addMetric('mcp_server_memory_heap_used_bytes', metrics.memoryUsage.heapUsed, 'Used heap memory');
  addMetric('mcp_server_memory_external_bytes', metrics.memoryUsage.external, 'External memory');
  
  return lines.join('\n');
}