-- Initialize database for MCP Server
-- This script is run automatically by Docker Compose

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- Create tables for MCP server (example schema)
CREATE TABLE IF NOT EXISTS mcp_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS mcp_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES mcp_sessions(id) ON DELETE CASCADE,
    method VARCHAR(100) NOT NULL,
    params JSONB,
    response JSONB,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mcp_sessions_client_id ON mcp_sessions(client_id);
CREATE INDEX IF NOT EXISTS idx_mcp_sessions_created_at ON mcp_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_mcp_requests_session_id ON mcp_requests(session_id);
CREATE INDEX IF NOT EXISTS idx_mcp_requests_method ON mcp_requests(method);
CREATE INDEX IF NOT EXISTS idx_mcp_requests_status ON mcp_requests(status);
CREATE INDEX IF NOT EXISTS idx_mcp_requests_created_at ON mcp_requests(created_at);

-- Create a user for the application (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_user WHERE usename = 'mcp_app') THEN
        CREATE USER mcp_app WITH PASSWORD 'secure_password';
    END IF;
END
$$;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO mcp_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO mcp_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO mcp_app;

-- Insert sample data for development (optional)
INSERT INTO mcp_sessions (client_id, metadata) VALUES 
    ('dev-client-1', '{"environment": "development", "version": "1.0.0"}'),
    ('dev-client-2', '{"environment": "development", "version": "1.0.0"}')
ON CONFLICT DO NOTHING;