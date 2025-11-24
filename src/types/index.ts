// MCP Protocol Types
export interface McpMessage {
  id?: string;
  method: string;
  params?: Record<string, unknown>;
}

export interface McpResponse {
  id: string;
  result?: unknown;
  error?: McpError;
}

export interface McpError {
  code: number;
  message: string;
  data?: unknown;
}

export interface McpNotification {
  method: string;
  params?: Record<string, unknown>;
}

// Server Configuration Types
export interface McpServerConfig {
  name: string;
  version: string;
  description?: string;
  capabilities?: ServerCapabilities;
}

export interface ServerCapabilities {
  resources?: ResourceCapabilities;
  tools?: ToolCapabilities;
  prompts?: PromptCapabilities;
}

export interface ResourceCapabilities {
  subscribe?: boolean;
  listChanged?: boolean;
}

export interface ToolCapabilities {
  list?: boolean;
  call?: boolean;
}

export interface PromptCapabilities {
  list?: boolean;
  get?: boolean;
}

// Resource Types
export interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface ResourceContent {
  uri: string;
  mimeType: string;
  text?: string;
  blob?: string;
}

// Tool Types
export interface Tool {
  name: string;
  description: string;
  inputSchema: JsonSchema;
}

export interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

export interface ToolResult {
  content: ToolContent[];
  isError?: boolean;
}

export interface ToolContent {
  type: 'text' | 'image' | 'resource';
  text?: string;
  data?: string;
  mimeType?: string;
}

// Prompt Types
export interface Prompt {
  name: string;
  description?: string;
  arguments?: PromptArgument[];
}

export interface PromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

export interface PromptMessage {
  role: 'user' | 'assistant';
  content: PromptContent;
}

export interface PromptContent {
  type: 'text' | 'image' | 'resource';
  text?: string;
  data?: string;
  mimeType?: string;
}

// Utility Types
export interface JsonSchema {
  type?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: unknown[];
  description?: string;
}

// Plugin System Types
export interface Plugin {
  name: string;
  version: string;
  initialize: (context: PluginContext) => Promise<void>;
  shutdown?: () => Promise<void>;
}

export interface PluginContext {
  logger: unknown; // Winston logger instance
  config: Record<string, unknown>;
  registerResource: (resource: Resource) => void;
  registerTool: (tool: Tool) => void;
  registerPrompt: (prompt: Prompt) => void;
}

// Authentication Types
export interface AuthContext {
  userId?: string;
  permissions: string[];
  metadata?: Record<string, unknown>;
}

// Error Types
export enum McpErrorCode {
  ParseError = -32700,
  InvalidRequest = -32600,
  MethodNotFound = -32601,
  InvalidParams = -32602,
  InternalError = -32603,
  ServerNotReady = -32000,
  Unauthorized = -32001,
  Forbidden = -32002,
  NotFound = -32003,
  Timeout = -32004,
}

// Health Check Types
export interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  version: string;
  uptime: number;
  timestamp: string;
  checks: HealthCheck[];
}

export interface HealthCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  output?: string;
  time?: string;
}

// Metrics Types
export interface ServerMetrics {
  uptime: number;
  memoryUsage: NodeJS.MemoryUsage;
  requestCount: number;
  errorCount: number;
  averageResponseTime: number;
}

// Event Types
export interface ServerEvent {
  type: string;
  data: unknown;
  timestamp: Date;
}

export type EventHandler<T = unknown> = (event: ServerEvent & { data: T }) => void | Promise<void>;