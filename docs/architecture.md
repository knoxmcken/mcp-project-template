# Architecture Guide

## Overview

The MCP Server Template follows a modular, layered architecture designed for maintainability, testability, and scalability.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Applications                      │
│              (AI Assistants, Tools, etc.)                  │
└─────────────────┬───────────────────────────────────────────┘
                  │ MCP Protocol (JSON-RPC)
┌─────────────────▼───────────────────────────────────────────┐
│                    MCP Server                               │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │   Express   │    MCP      │   Plugin    │    Auth     │  │
│  │     App     │   Server    │   System    │   Manager   │  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                External Services & Data                     │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │  Database   │     API     │    Files    │   Cache     │  │
│  │             │  Services   │   Storage   │   (Redis)   │  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Application Entry Point (`src/index.ts`)

The main application entry point that:
- Initializes configuration
- Sets up logging
- Starts HTTP and MCP servers
- Handles graceful shutdown
- Manages uncaught exceptions

### 2. Configuration Management (`src/config/`)

Centralized configuration using:
- Environment variables with validation
- Zod schemas for type safety
- Default values and environment-specific configs
- Runtime validation of all settings

### 3. MCP Server (`src/services/mcp-server.ts`)

Core MCP protocol implementation:
- Message routing and handling
- Plugin system management
- Protocol-compliant responses
- Error handling and validation

### 4. Express Application (`src/services/express-app.ts`)

HTTP server for health checks and management:
- Health check endpoints
- Metrics collection
- Security middleware
- Rate limiting
- API documentation

### 5. Plugin System (`src/plugins/`)

Extensible plugin architecture:
- Dynamic plugin loading
- Lifecycle management (initialize/shutdown)
- Resource, tool, and prompt registration
- Isolated plugin contexts

### 6. Handlers (`src/handlers/`)

Request handlers for specific functionality:
- Health check logic
- Metrics collection and reporting
- Custom endpoint handlers

### 7. Middleware (`src/middleware/`)

Express middleware for cross-cutting concerns:
- Authentication and authorization
- Request logging
- Error handling
- CORS and security headers

### 8. Utilities (`src/utils/`)

Shared utility functions:
- Logging configuration
- Helper functions
- Common validation logic

## Data Flow

### 1. MCP Request Flow

```
Client Request → MCP Server → Plugin System → External Service → Response
```

1. **Request Reception**: MCP server receives JSON-RPC message
2. **Validation**: Message format and parameters validated
3. **Routing**: Request routed to appropriate handler
4. **Plugin Execution**: Relevant plugins process the request
5. **Response Formation**: Results formatted as MCP response
6. **Response Transmission**: JSON-RPC response sent to client

### 2. HTTP Request Flow

```
HTTP Request → Express → Middleware → Handler → Response
```

1. **Security**: Helmet, CORS, rate limiting applied
2. **Logging**: Request details logged
3. **Routing**: Request routed to appropriate handler
4. **Processing**: Handler logic executed
5. **Response**: JSON response sent

## Plugin Architecture

### Plugin Interface

```typescript
interface Plugin {
  name: string;
  version: string;
  initialize: (context: PluginContext) => Promise<void>;
  shutdown?: () => Promise<void>;
}
```

### Plugin Context

Plugins receive a context object providing:
- Logger instance
- Configuration access
- Registration functions for resources, tools, prompts
- Utility functions

### Plugin Lifecycle

1. **Registration**: Plugin registered with server
2. **Initialization**: Plugin's `initialize()` method called
3. **Runtime**: Plugin responds to MCP requests
4. **Shutdown**: Plugin's `shutdown()` method called (if defined)

## Error Handling

### Error Types

1. **Protocol Errors**: Invalid MCP messages
2. **Validation Errors**: Invalid parameters or data
3. **Runtime Errors**: Unexpected exceptions
4. **External Errors**: Third-party service failures

### Error Response Format

```typescript
interface McpError {
  code: number;    // Standard error codes
  message: string; // Human-readable message
  data?: unknown;  // Additional error context
}
```

### Error Handling Strategy

1. **Validation**: Input validation at boundaries
2. **Logging**: All errors logged with context
3. **Recovery**: Graceful degradation when possible
4. **Monitoring**: Error metrics collected

## Security Architecture

### Authentication Flow

```
Request → Auth Middleware → JWT Validation → Permission Check → Handler
```

### Security Measures

1. **Input Validation**: All inputs validated with Zod schemas
2. **Authentication**: JWT-based authentication
3. **Authorization**: Role-based access control
4. **Rate Limiting**: Prevent abuse and DoS
5. **Security Headers**: Helmet.js for security headers
6. **HTTPS**: TLS encryption in production

## Monitoring and Observability

### Metrics Collection

- Request count and response times
- Error rates and types
- System resource usage
- Custom business metrics

### Health Checks

- Application health status
- Dependency health (database, external APIs)
- Resource utilization checks

### Logging Strategy

- Structured logging with JSON format
- Multiple log levels (error, warn, info, debug)
- Contextual information in logs
- Log aggregation ready

## Scalability Considerations

### Horizontal Scaling

- Stateless server design
- Session data in external store (Redis)
- Load balancer compatibility

### Performance Optimization

- Response caching where appropriate
- Database query optimization
- Resource pooling
- Asynchronous processing

### Resource Management

- Memory usage monitoring
- Connection pool management
- Graceful degradation under load

## Development Patterns

### Code Organization

```
src/
├── config/          # Configuration management
├── handlers/        # Request handlers
├── middleware/      # Express middleware
├── plugins/         # MCP plugins
├── services/        # Core services
├── types/           # TypeScript definitions
└── utils/           # Utility functions
```

### Design Principles

1. **Separation of Concerns**: Clear boundaries between layers
2. **Dependency Injection**: Dependencies injected rather than imported
3. **Interface Segregation**: Small, focused interfaces
4. **Open/Closed Principle**: Open for extension, closed for modification
5. **Single Responsibility**: Each module has one reason to change

### Testing Strategy

- **Unit Tests**: Test individual components in isolation
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test complete workflows
- **Contract Tests**: Test API contracts

## Deployment Architecture

### Container Strategy

- Multi-stage Docker builds
- Production-optimized images
- Health check integration
- Security scanning

### Infrastructure

- Container orchestration (Kubernetes/Docker Compose)
- Load balancing and service discovery
- Database clustering and replication
- Monitoring and alerting

## Extension Points

### Adding New Plugins

1. Implement the `Plugin` interface
2. Register with the server
3. Handle MCP method calls
4. Provide proper error handling

### Adding New Endpoints

1. Create handler function
2. Add route to Express app
3. Add middleware as needed
4. Document API changes

### Adding New Middleware

1. Implement Express middleware function
2. Add to middleware chain
3. Handle errors appropriately
4. Add tests for new functionality

This architecture provides a solid foundation for building robust, scalable MCP servers while maintaining code quality and development velocity.