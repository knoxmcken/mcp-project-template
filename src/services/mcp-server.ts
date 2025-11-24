import { EventEmitter } from 'events';

import { 
  McpServerConfig, 
  McpMessage, 
  McpResponse, 
  McpError, 
  McpErrorCode,
  Tool,
  Resource,
  Prompt,
  Plugin,
  PluginContext 
} from '@/types';
import { createModuleLogger } from '@/utils/logger';

const logger = createModuleLogger('mcp-server');

export class MCPServer extends EventEmitter {
  private config: McpServerConfig;
  private isRunning = false;
  private plugins: Map<string, Plugin> = new Map();
  private tools: Map<string, Tool> = new Map();
  private resources: Map<string, Resource> = new Map();
  private prompts: Map<string, Prompt> = new Map();

  constructor(config: McpServerConfig) {
    super();
    this.config = config;
    this.setupDefaultHandlers();
  }

  public async start(): Promise<void> {
    if (this.isRunning) {
      throw new Error('Server is already running');
    }

    logger.info('Starting MCP server', { name: this.config.name });

    try {
      // Initialize plugins
      await this.initializePlugins();
      
      this.isRunning = true;
      this.emit('server:started');
      
      logger.info('MCP server started successfully');
    } catch (error) {
      logger.error('Failed to start MCP server', { error });
      throw error;
    }
  }

  public async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    logger.info('Stopping MCP server');

    try {
      // Shutdown plugins
      await this.shutdownPlugins();
      
      this.isRunning = false;
      this.emit('server:stopped');
      
      logger.info('MCP server stopped');
    } catch (error) {
      logger.error('Error stopping MCP server', { error });
      throw error;
    }
  }

  public async handleMessage(message: McpMessage): Promise<McpResponse> {
    try {
      logger.debug('Handling MCP message', { method: message.method });

      switch (message.method) {
        case 'initialize':
          return this.handleInitialize(message);
        case 'tools/list':
          return this.handleToolsList(message);
        case 'tools/call':
          return this.handleToolCall(message);
        case 'resources/list':
          return this.handleResourcesList(message);
        case 'resources/read':
          return this.handleResourceRead(message);
        case 'prompts/list':
          return this.handlePromptsList(message);
        case 'prompts/get':
          return this.handlePromptGet(message);
        default:
          throw this.createError(McpErrorCode.MethodNotFound, `Unknown method: ${message.method}`);
      }
    } catch (error) {
      logger.error('Error handling message', { error, message });
      
      if (error instanceof Error && 'code' in error) {
        return {
          id: message.id ?? '',
          error: error as McpError,
        };
      }
      
      return {
        id: message.id ?? '',
        error: this.createError(McpErrorCode.InternalError, 'Internal server error'),
      };
    }
  }

  public registerPlugin(plugin: Plugin): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin ${plugin.name} is already registered`);
    }
    
    this.plugins.set(plugin.name, plugin);
    logger.info('Plugin registered', { name: plugin.name, version: plugin.version });
  }

  public registerTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
    logger.debug('Tool registered', { name: tool.name });
  }

  public registerResource(resource: Resource): void {
    this.resources.set(resource.uri, resource);
    logger.debug('Resource registered', { uri: resource.uri });
  }

  public registerPrompt(prompt: Prompt): void {
    this.prompts.set(prompt.name, prompt);
    logger.debug('Prompt registered', { name: prompt.name });
  }

  private setupDefaultHandlers(): void {
    this.on('error', (error: Error) => {
      logger.error('Server error', { error });
    });
  }

  private async initializePlugins(): Promise<void> {
    const pluginContext: PluginContext = {
      logger,
      config: this.config,
      registerTool: this.registerTool.bind(this),
      registerResource: this.registerResource.bind(this),
      registerPrompt: this.registerPrompt.bind(this),
    };

    for (const [name, plugin] of this.plugins) {
      try {
        logger.info('Initializing plugin', { name });
        await plugin.initialize(pluginContext);
        logger.info('Plugin initialized', { name });
      } catch (error) {
        logger.error('Failed to initialize plugin', { name, error });
        throw new Error(`Plugin initialization failed: ${name}`);
      }
    }
  }

  private async shutdownPlugins(): Promise<void> {
    for (const [name, plugin] of this.plugins) {
      if (plugin.shutdown) {
        try {
          logger.info('Shutting down plugin', { name });
          await plugin.shutdown();
          logger.info('Plugin shut down', { name });
        } catch (error) {
          logger.error('Error shutting down plugin', { name, error });
        }
      }
    }
  }

  private handleInitialize(message: McpMessage): McpResponse {
    return {
      id: message.id ?? '',
      result: {
        protocolVersion: '2024-11-05',
        capabilities: this.config.capabilities ?? {},
        serverInfo: {
          name: this.config.name,
          version: this.config.version,
        },
      },
    };
  }

  private handleToolsList(message: McpMessage): McpResponse {
    const tools = Array.from(this.tools.values());
    return {
      id: message.id ?? '',
      result: { tools },
    };
  }

  private async handleToolCall(message: McpMessage): Promise<McpResponse> {
    const { name, arguments: args } = message.params as { name: string; arguments: Record<string, unknown> };
    
    const tool = this.tools.get(name);
    if (!tool) {
      throw this.createError(McpErrorCode.NotFound, `Tool not found: ${name}`);
    }

    // Tool execution would be implemented here
    // This is a placeholder implementation
    const result = {
      content: [
        {
          type: 'text' as const,
          text: `Tool ${name} executed with arguments: ${JSON.stringify(args)}`,
        },
      ],
    };

    return {
      id: message.id ?? '',
      result,
    };
  }

  private handleResourcesList(message: McpMessage): McpResponse {
    const resources = Array.from(this.resources.values());
    return {
      id: message.id ?? '',
      result: { resources },
    };
  }

  private handleResourceRead(message: McpMessage): McpResponse {
    const { uri } = message.params as { uri: string };
    
    const resource = this.resources.get(uri);
    if (!resource) {
      throw this.createError(McpErrorCode.NotFound, `Resource not found: ${uri}`);
    }

    // Resource reading would be implemented here
    const content = {
      uri,
      mimeType: resource.mimeType ?? 'text/plain',
      text: 'Resource content placeholder',
    };

    return {
      id: message.id ?? '',
      result: { content },
    };
  }

  private handlePromptsList(message: McpMessage): McpResponse {
    const prompts = Array.from(this.prompts.values());
    return {
      id: message.id ?? '',
      result: { prompts },
    };
  }

  private handlePromptGet(message: McpMessage): McpResponse {
    const { name } = message.params as { name: string };
    
    const prompt = this.prompts.get(name);
    if (!prompt) {
      throw this.createError(McpErrorCode.NotFound, `Prompt not found: ${name}`);
    }

    // Prompt generation would be implemented here
    const messages = [
      {
        role: 'user' as const,
        content: {
          type: 'text' as const,
          text: `Prompt ${name} content placeholder`,
        },
      },
    ];

    return {
      id: message.id ?? '',
      result: { messages },
    };
  }

  private createError(code: McpErrorCode, message: string, data?: unknown): McpError {
    return { code, message, data };
  }

  // Getters
  public get running(): boolean {
    return this.isRunning;
  }

  public get serverInfo(): { name: string; version: string } {
    return {
      name: this.config.name,
      version: this.config.version,
    };
  }
}