# Quick Start Guide

Get up and running with the MCP Server Template in minutes!

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v18.0.0 or higher ([Download](https://nodejs.org/))
- **npm** v8.0.0 or higher (comes with Node.js)
- **Git** v2.30.0 or higher ([Download](https://git-scm.com/))
- **Docker** (optional, for containerized development)

## 🚀 Installation

### 1. Clone or Use Template

**Option A: Clone this repository**
```bash
git clone https://github.com/your-org/mcp-server-template.git
cd mcp-server-template
```

**Option B: Use as GitHub template**
1. Click "Use this template" on GitHub
2. Create your new repository
3. Clone your new repository

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Development Environment

```bash
npm run setup
```

This script will:
- Create `.env` file from `.env.example`
- Create necessary directories
- Install git hooks
- Run initial build
- Execute tests

### 4. Configure Environment

Edit the `.env` file with your settings:

```bash
# Copy and customize environment variables
cp .env.example .env
```

Key variables to configure:
- `PORT`: Server port (default: 3000)
- `AUTH_SECRET`: Change this for production!
- `LOG_LEVEL`: Set to `debug` for development

## 🏃‍♂️ Running the Server

### Development Mode

```bash
# Start with hot reload
npm run dev

# Start with debugger
npm run dev:debug
```

The server will be available at:
- **Main endpoint**: http://localhost:3000
- **Health check**: http://localhost:3000/health
- **Metrics**: http://localhost:3000/metrics

### Production Mode

```bash
# Build the project
npm run build

# Start production server
npm start
```

## 🐳 Using Docker

### Development with Docker

```bash
# Start development environment
docker-compose up

# Or run specific service
docker-compose up mcp-server
```

### Production with Docker

```bash
# Build production image
docker build -t mcp-server .

# Run container
docker run -p 3000:3000 mcp-server
```

## 🧪 Testing Your Setup

### 1. Basic Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 123,
  "timestamp": "2024-11-24T12:00:00Z",
  "checks": [...]
}
```

### 2. Run Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test suites
npm run test:unit
npm run test:integration
```

### 3. Check Code Quality

```bash
# Lint code
npm run lint

# Format code
npm run format

# Type checking
npm run typecheck
```

## 🔌 Testing MCP Protocol

### Using MCP Client

You can test the MCP protocol using any MCP-compatible client. Here's an example of the expected message flow:

1. **Initialize Connection**
```json
{
  "id": "1",
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "test-client",
      "version": "1.0.0"
    }
  }
}
```

2. **List Available Tools**
```json
{
  "id": "2", 
  "method": "tools/list"
}
```

3. **Call a Tool**
```json
{
  "id": "3",
  "method": "tools/call",
  "params": {
    "name": "echo",
    "arguments": {
      "text": "Hello, MCP!"
    }
  }
}
```

## 🛠️ Customizing Your Server

### 1. Add Your Own Plugin

Create a new plugin in `src/plugins/`:

```typescript
// src/plugins/my-plugin.ts
import { Plugin, PluginContext, Tool } from '@/types';

export class MyPlugin implements Plugin {
  public readonly name = 'my-plugin';
  public readonly version = '1.0.0';

  public async initialize(context: PluginContext): Promise<void> {
    // Register your tools, resources, and prompts here
    const myTool: Tool = {
      name: 'my-tool',
      description: 'My custom tool',
      inputSchema: {
        type: 'object',
        properties: {
          input: { type: 'string' }
        },
        required: ['input']
      }
    };

    context.registerTool(myTool);
  }
}
```

### 2. Register Your Plugin

In `src/index.ts`, register your plugin:

```typescript
import { MyPlugin } from '@/plugins/my-plugin';

// After creating the MCP server
const myPlugin = new MyPlugin();
mcpServer.registerPlugin(myPlugin);
```

### 3. Update Configuration

Add any new configuration options to `src/config/index.ts`:

```typescript
// Add to the ConfigSchema
myPlugin: z.object({
  enabled: z.boolean().default(true),
  apiKey: z.string().optional(),
}),
```

## 📚 Next Steps

### Development Workflow

1. **Create a Feature Branch**
   ```bash
   git checkout -b feature/my-new-feature
   ```

2. **Make Your Changes**
   - Add new features or fix bugs
   - Write tests for your changes
   - Update documentation

3. **Test Your Changes**
   ```bash
   npm run lint
   npm run typecheck
   npm test
   ```

4. **Commit and Push**
   ```bash
   git add .
   git commit -m "feat: add my new feature"
   git push origin feature/my-new-feature
   ```

### Learn More

- **Architecture**: Read [docs/architecture.md](./docs/architecture.md) to understand the system design
- **Contributing**: Check [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines
- **MCP Protocol**: Learn about the [Model Context Protocol](https://modelcontextprotocol.io/)

### Common Tasks

- **Add new endpoint**: Edit `src/services/express-app.ts`
- **Add new middleware**: Create in `src/middleware/`
- **Add new utility**: Create in `src/utils/`
- **Update types**: Edit `src/types/index.ts`
- **Configure logging**: Modify `src/utils/logger.ts`

## 🆘 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Change port in .env file
PORT=3001
```

**Permission denied on scripts**
```bash
chmod +x scripts/setup.js
```

**TypeScript errors**
```bash
# Clear and reinstall dependencies
npm run clean
npm install
```

**Docker issues**
```bash
# Rebuild containers
docker-compose down
docker-compose build --no-cache
docker-compose up
```

### Getting Help

- Check the [troubleshooting guide](./docs/troubleshooting.md)
- Search [existing issues](https://github.com/your-org/mcp-server-template/issues)
- Create a [new issue](https://github.com/your-org/mcp-server-template/issues/new)

## 🎉 You're Ready!

Your MCP server template is now set up and running. Start building amazing AI integrations with the Model Context Protocol!

**Happy coding!** 🚀