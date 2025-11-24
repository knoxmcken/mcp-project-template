import { Plugin, PluginContext, Tool } from '@/types';

export class ExamplePlugin implements Plugin {
  public readonly name = 'example-plugin';
  public readonly version = '1.0.0';

  public async initialize(context: PluginContext): Promise<void> {
    // Register a simple echo tool
    const echoTool: Tool = {
      name: 'echo',
      description: 'Echo back the provided text',
      inputSchema: {
        type: 'object',
        properties: {
          text: {
            type: 'string',
            description: 'Text to echo back',
          },
        },
        required: ['text'],
      },
    };

    context.registerTool(echoTool);

    // Register a time tool
    const timeTool: Tool = {
      name: 'current_time',
      description: 'Get the current time',
      inputSchema: {
        type: 'object',
        properties: {
          format: {
            type: 'string',
            description: 'Time format (iso, unix, or human)',
            enum: ['iso', 'unix', 'human'],
          },
        },
      },
    };

    context.registerTool(timeTool);

    // Log successful initialization
    if (context.logger && typeof context.logger === 'object' && 'info' in context.logger) {
      (context.logger as any).info('Example plugin initialized successfully');
    }
  }

  public async shutdown(): Promise<void> {
    // Cleanup resources if needed
    console.log('Example plugin shutting down');
  }
}