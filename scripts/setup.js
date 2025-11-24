#!/usr/bin/env node

/**
 * Development setup script
 * Run this after cloning the repository to set up the development environment
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up MCP Server development environment...\n');

// Check Node.js version
const nodeVersion = process.version;
const requiredVersion = 'v18.0.0';
console.log(`✅ Node.js version: ${nodeVersion}`);

if (nodeVersion < requiredVersion) {
  console.error(`❌ Node.js ${requiredVersion} or higher is required`);
  process.exit(1);
}

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', '.env.example');

if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file from .env.example...');
  fs.copyFileSync(envExamplePath, envPath);
  console.log('✅ .env file created');
} else {
  console.log('✅ .env file already exists');
}

// Create logs directory
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  console.log('📁 Creating logs directory...');
  fs.mkdirSync(logsDir);
  console.log('✅ Logs directory created');
}

// Install git hooks
try {
  console.log('🔧 Installing git hooks...');
  execSync('npx husky install', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  console.log('✅ Git hooks installed');
} catch (error) {
  console.warn('⚠️  Failed to install git hooks:', error.message);
}

// Run initial build
try {
  console.log('🔨 Running initial build...');
  execSync('npm run build', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  console.log('✅ Initial build completed');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

// Run tests
try {
  console.log('🧪 Running tests...');
  execSync('npm test', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  console.log('✅ All tests passed');
} catch (error) {
  console.error('❌ Some tests failed:', error.message);
  console.log('You may need to fix failing tests before continuing development');
}

console.log('\n🎉 Development environment setup complete!');
console.log('\nNext steps:');
console.log('  1. Review and update .env file with your configuration');
console.log('  2. Start development server: npm run dev');
console.log('  3. Open http://localhost:3000 to verify server is running');
console.log('  4. Check http://localhost:3000/health for health status');
console.log('\nHappy coding! 🚀');