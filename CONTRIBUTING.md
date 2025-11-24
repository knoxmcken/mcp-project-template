# Contributing to MCP Server Template

We welcome contributions to the MCP Server Template! This document provides guidelines for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contribution Workflow](#contribution-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)
- [Pull Request Process](#pull-request-process)
- [Release Process](#release-process)

## 🤝 Code of Conduct

This project adheres to a code of conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

### Our Standards

- Use welcoming and inclusive language
- Be respectful of differing viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

## 🚀 Getting Started

### Prerequisites

- Node.js v18.0.0 or higher
- npm v8.0.0 or higher
- Git v2.30.0 or higher

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/mcp-server-template.git
   cd mcp-server-template
   ```

3. Add the upstream repository:
   ```bash
   git remote add upstream https://github.com/original-org/mcp-server-template.git
   ```

## 🛠️ Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Run tests to ensure everything works**:
   ```bash
   npm test
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

## 🔄 Contribution Workflow

### Creating a Branch

Always create a new branch for your work:

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
# or
git checkout -b docs/your-documentation-change
```

### Branch Naming Convention

- `feature/feature-name` - for new features
- `fix/issue-description` - for bug fixes
- `docs/documentation-update` - for documentation changes
- `refactor/component-name` - for refactoring
- `test/test-description` - for test improvements

### Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

[optional body]

[optional footer(s)]
```

#### Types

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools

#### Examples

```
feat(auth): add JWT token validation
fix(server): resolve memory leak in request handler
docs(readme): update installation instructions
test(integration): add tests for health check endpoint
```

## 📝 Coding Standards

### TypeScript Guidelines

- Use TypeScript strict mode
- Prefer interfaces over types for object shapes
- Use explicit return types for functions
- Avoid `any` type - use proper typing
- Use meaningful variable and function names

### ESLint and Prettier

- Code must pass ESLint checks: `npm run lint`
- Code must be formatted with Prettier: `npm run format`
- These checks run automatically in pre-commit hooks

### File Organization

```
src/
├── config/          # Configuration management
├── handlers/        # Request handlers
├── middleware/      # Express middleware
├── plugins/         # MCP plugins
├── services/        # Business logic services
├── types/          # TypeScript type definitions
└── utils/          # Utility functions
```

### Import Guidelines

- Use absolute imports with path mapping (`@/...`)
- Group imports: external libraries first, then internal modules
- Use named imports where possible

## 🧪 Testing Guidelines

### Test Structure

- **Unit tests**: `tests/unit/` - Test individual components
- **Integration tests**: `tests/integration/` - Test component interactions
- **E2E tests**: `tests/e2e/` - Test complete workflows

### Writing Tests

- Write tests for all new features
- Maintain test coverage above 80%
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

### Running Tests

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📚 Documentation

### Code Documentation

- Use JSDoc comments for functions and classes
- Document complex logic with inline comments
- Keep documentation up to date with code changes

### README Updates

- Update README.md for new features
- Include examples and usage instructions
- Update configuration documentation

### API Documentation

- Document all MCP methods and parameters
- Include request/response examples
- Update OpenAPI specification if applicable

## 🔍 Pull Request Process

### Before Submitting

1. **Sync with upstream**:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run quality checks**:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

3. **Update documentation** if needed

### PR Description

Include in your PR description:

- **Summary**: Brief description of changes
- **Motivation**: Why the change is needed
- **Testing**: How the change was tested
- **Breaking Changes**: Any breaking changes
- **Screenshots**: For UI changes

### PR Template

```markdown
## Summary
Brief description of changes

## Motivation
Why these changes are needed

## Changes
- List of changes made

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project standards
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process

1. **Automated checks** must pass
2. **Code review** by maintainer(s)
3. **Address feedback** promptly
4. **Final approval** and merge

## 🚢 Release Process

### Versioning

We use [Semantic Versioning](https://semver.org/):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Release Steps

1. **Update version** in `package.json`
2. **Update CHANGELOG.md** with release notes
3. **Create release PR** to main branch
4. **Tag release** after merge:
   ```bash
   git tag -a v1.0.0 -m "Release v1.0.0"
   git push origin v1.0.0
   ```

5. **GitHub Actions** will handle publishing

## 🐛 Bug Reports

### Before Submitting

- Check existing issues for duplicates
- Try to reproduce with latest version
- Gather relevant information

### Bug Report Template

```markdown
**Describe the bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce the behavior

**Expected behavior**
What you expected to happen

**Environment**
- OS: [e.g. Ubuntu 20.04]
- Node.js version: [e.g. 18.17.0]
- Package version: [e.g. 1.0.0]

**Additional context**
Any other context about the problem
```

## 💡 Feature Requests

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
Clear description of what you want to happen

**Describe alternatives you've considered**
Other solutions you've considered

**Additional context**
Any other context or screenshots
```

## 📞 Getting Help

- **Documentation**: Check the docs/ directory
- **Issues**: Search existing GitHub issues
- **Discussions**: Use GitHub Discussions for questions
- **Contact**: Reach out to maintainers

## 🙏 Recognition

Contributors will be recognized in:

- GitHub contributors list
- CHANGELOG.md for significant contributions
- Special mentions for major features

Thank you for contributing to the MCP Server Template! 🎉