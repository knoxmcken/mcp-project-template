import { config } from '@/config';
import { logger } from '@/utils/logger';
import { MCPServer } from '@/services/mcp-server';
import { createExpressApp } from '@/services/express-app';

async function main(): Promise<void> {
  try {
    logger.info('Starting MCP Server...', { version: config.version });

    // Initialize Express app for health checks and metrics
    const app = createExpressApp();
    
    // Initialize MCP Server
    const mcpServer = new MCPServer(config.mcp);
    
    // Start servers
    const httpServer = app.listen(config.port, () => {
      logger.info(`HTTP server listening on port ${config.port}`);
    });

    await mcpServer.start();
    logger.info('MCP Server started successfully');

    // Graceful shutdown
    const gracefulShutdown = async (signal: string): Promise<void> => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      
      httpServer.close(() => {
        logger.info('HTTP server closed');
      });
      
      await mcpServer.stop();
      logger.info('MCP server stopped');
      
      process.exit(0);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', { error });
  process.exit(1);
});

process.on('unhandledRejection', (reason: unknown) => {
  logger.error('Unhandled Rejection', { reason });
  process.exit(1);
});

// Start the application
main().catch((error: unknown) => {
  logger.error('Failed to start application', { error });
  process.exit(1);
});