import { MCPServer } from '@/services/mcp-server';
import { McpMessage } from '@/types';

describe('MCPServer', () => {
  let server: MCPServer;

  beforeEach(() => {
    server = new MCPServer({
      name: 'test-server',
      version: '1.0.0',
      description: 'Test MCP server',
    });
  });

  afterEach(async () => {
    if (server.running) {
      await server.stop();
    }
  });

  describe('initialization', () => {
    it('should initialize successfully', async () => {
      await expect(server.start()).resolves.not.toThrow();
      expect(server.running).toBe(true);
    });

    it('should throw error if already running', async () => {
      await server.start();
      await expect(server.start()).rejects.toThrow('Server is already running');
    });
  });

  describe('message handling', () => {
    beforeEach(async () => {
      await server.start();
    });

    it('should handle initialize message', async () => {
      const message: McpMessage = {
        id: '1',
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: {
            name: 'test-client',
            version: '1.0.0',
          },
        },
      };

      const response = await server.handleMessage(message);

      expect(response.id).toBe('1');
      expect(response.result).toMatchObject({
        protocolVersion: '2024-11-05',
        serverInfo: {
          name: 'test-server',
          version: '1.0.0',
        },
      });
    });

    it('should handle tools/list message', async () => {
      const message: McpMessage = {
        id: '2',
        method: 'tools/list',
      };

      const response = await server.handleMessage(message);

      expect(response.id).toBe('2');
      expect(response.result).toHaveProperty('tools');
      expect(Array.isArray((response.result as any).tools)).toBe(true);
    });

    it('should handle unknown method', async () => {
      const message: McpMessage = {
        id: '3',
        method: 'unknown/method',
      };

      const response = await server.handleMessage(message);

      expect(response.id).toBe('3');
      expect(response.error).toBeDefined();
      expect(response.error?.code).toBe(-32601); // Method not found
    });
  });

  describe('plugin system', () => {
    it('should register plugin successfully', () => {
      const mockPlugin = {
        name: 'test-plugin',
        version: '1.0.0',
        initialize: jest.fn().mockResolvedValue(undefined),
      };

      expect(() => server.registerPlugin(mockPlugin)).not.toThrow();
    });

    it('should throw error when registering duplicate plugin', () => {
      const mockPlugin = {
        name: 'test-plugin',
        version: '1.0.0',
        initialize: jest.fn().mockResolvedValue(undefined),
      };

      server.registerPlugin(mockPlugin);
      expect(() => server.registerPlugin(mockPlugin)).toThrow('Plugin test-plugin is already registered');
    });
  });

  describe('tool registration', () => {
    it('should register tool successfully', () => {
      const tool = {
        name: 'test-tool',
        description: 'A test tool',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      };

      expect(() => server.registerTool(tool)).not.toThrow();
    });
  });

  describe('shutdown', () => {
    it('should stop successfully', async () => {
      await server.start();
      await expect(server.stop()).resolves.not.toThrow();
      expect(server.running).toBe(false);
    });

    it('should handle multiple stop calls', async () => {
      await server.start();
      await server.stop();
      await expect(server.stop()).resolves.not.toThrow();
    });
  });
});