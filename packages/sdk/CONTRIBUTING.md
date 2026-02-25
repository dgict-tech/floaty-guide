# Contributing to FloatyGuide SDK

Thank you for your interest in contributing to FloatyGuide! This guide will help you get started.

## Code of Conduct

We are committed to providing a welcoming and inclusive environment. Be respectful, inclusive, and supportive.

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm package manager
- Git

### Setup Development Environment

```bash
# Clone the repository
git clone https://github.com/floatyguide/sdk.git
cd sdk

# Install dependencies
pnpm install

# Build the SDK
pnpm build

# Watch for changes
pnpm build:watch

# Analyze bundle size
pnpm build:analyze
```

### Project Structure

```
packages/sdk/
├── src/
│   └── index.ts            # Main SDK entry point
├── types/
│   └── index.d.ts          # TypeScript type definitions
├── dist/                   # Built output (generated)
├── build.js                # esbuild configuration
├── package.json
├── tsconfig.json
├── README.md
├── INTEGRATION_GUIDE.md
├── ARCHITECTURE.md
└── example.html            # Integration example
```

## Development Workflow

### Creating a Feature Branch

```bash
git checkout -b feat/feature-name
```

### Making Changes

1. **Edit source files** in `src/`
2. **Run tests** (when tests are available)
3. **Test locally** with example.html
4. **Build** and analyze bundle size

### Testing Locally

```bash
# Build the SDK
pnpm build

# Start a local HTTP server
python3 -m http.server 8000

# Open example.html in browser
# http://localhost:8000/example.html
```

### Checking Bundle Size

```bash
pnpm build:analyze
```

Output shows bundle size and breakdown:
```
📦 Bundle size: 14.23 KB
✅ Bundle under 100KB target
```

### Committing Changes

Write clear commit messages:

```
feat: Add voice narration support
fix: Handle scroll trigger edge case
docs: Update integration guide
chore: Update dependencies
```

## Code Guidelines

### Style Guide

- **Language**: TypeScript 5.3+
- **Formatting**: 2-space indentation
- **Linting**: No linter (keep code simple and readable)
- **Comments**: Explain WHY, not WHAT

### Type Safety

Use strict TypeScript:

```typescript
// ✅ Good
interface Guide {
  id: string;
  steps: Step[];
}

function renderStep(step: Step): void {
  // ...
}

// ❌ Bad
function renderStep(step: any): void {
  // ...
}
```

### Naming Conventions

```typescript
// Classes: PascalCase
class FloatyGuideWidget { }

// Functions/Methods: camelCase
function fetchGuideConfig() { }

// Constants: UPPER_SNAKE_CASE
const MAX_BATCH_SIZE = 50;

// Private members: _camelCase
private _eventQueue: any[] = [];
```

### Performance

- **Keep bundle small** - <100KB minified+gzipped
- **Avoid dependencies** - No npm packages
- **Use vanilla APIs** - No polyfills needed
- **Optimize animations** - CSS transforms and opacity only

### Accessibility

- Use semantic HTML
- Maintain focus styles
- Ensure keyboard navigation works
- Add ARIA labels where needed

### Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Test in all supported browsers before submitting PR.

## Testing

### Manual Testing Checklist

- [ ] Build completes without errors
- [ ] Bundle size is acceptable (<100KB)
- [ ] Works in Chrome
- [ ] Works in Firefox
- [ ] Works in Safari
- [ ] Works in Edge
- [ ] Mobile responsive
- [ ] Events tracked correctly
- [ ] No console errors

### Testing Edge Cases

```javascript
// Test with no guide
FloatyGuide.init({ projectId: 'nonexistent' });

// Test with missing elements
guide.steps[0].target = '.selector-that-doesnt-exist';

// Test with slow network
// Use Chrome DevTools → Network → Slow 3G

// Test with very long content
// Long titles and content that wrap
```

## Submitting Changes

### Pull Request Process

1. **Fork the repository**
2. **Create a feature branch** - `git checkout -b feat/your-feature`
3. **Make your changes** - commit with clear messages
4. **Push to your fork** - `git push origin feat/your-feature`
5. **Open a pull request** - describe what and why

### PR Template

```markdown
## Description
Brief description of changes

## Changes
- Change 1
- Change 2

## Testing
How was this tested?

## Bundle Impact
Size before: XXX KB
Size after: XXX KB
Change: +/- X KB
```

### Code Review

Your PR will be reviewed by maintainers:
- Code quality
- Test coverage
- Performance impact
- Documentation
- Browser compatibility

## Documentation

### Adding Documentation

- Update README.md for user-facing changes
- Update INTEGRATION_GUIDE.md for integration changes
- Update ARCHITECTURE.md for technical changes
- Add code comments for complex logic

### Documentation Style

```markdown
## Heading

Brief description here.

### Subheading

More detailed explanation with examples.

\`\`\`javascript
// Code examples should be runnable
FloatyGuide.init({ projectId: 'example' });
\`\`\`
```

## Performance Considerations

### Before Making Changes

Check current bundle size:
```bash
pnpm build:analyze
```

### After Making Changes

Rebuild and compare:
```bash
pnpm build:analyze
```

**Guidelines:**
- Each feature should add <2KB to bundle
- Use tree-shaking to remove unused code
- Prefer native APIs over helper functions
- Avoid circular dependencies

### Optimization Tips

```typescript
// ❌ Creates helper function overhead
const utils = {
  addClass(el, cls) { el.classList.add(cls); }
};
utils.addClass(element, 'active');

// ✅ Use native API directly
element.classList.add('active');
```

## Common Issues

### Bundle Size Increased

- Check for new dependencies
- Look for duplicate code
- Remove unused imports
- Inline small functions

### Events Not Tracking

- Verify payload structure
- Check API endpoint
- Test with debug: true
- Look at network tab

### Selector Not Matching

- Use document.querySelector() to test
- Ensure element exists at trigger time
- Check for dynamic content

## Getting Help

- **Documentation**: Read README.md and ARCHITECTURE.md
- **Examples**: Check example.html
- **Issues**: Search existing GitHub issues
- **Discussions**: Start a GitHub discussion

## Reporting Bugs

When reporting bugs, include:

1. **Description** - What happened
2. **Steps** - How to reproduce
3. **Environment** - Browser, OS, SDK version
4. **Expected** - What should happen
5. **Actual** - What actually happened
6. **Screenshots** - If applicable

Example:

```markdown
## Bug: Highlight appears in wrong position

### Steps to reproduce
1. Open example.html
2. Scroll 50%
3. Click "Next" button
4. Observe highlight position

### Expected
Highlight should be around the selected element

### Actual
Highlight is 100px to the right

### Environment
- Browser: Chrome 120
- OS: macOS 14
- SDK Version: 1.0.0
```

## Suggesting Enhancements

Feature requests should include:

1. **Description** - What feature
2. **Motivation** - Why needed
3. **Example** - How it would be used
4. **Impact** - Bundle size, performance

Example:

```markdown
## Feature: Support for lazy-loaded elements

### Description
Add ability to target elements that are loaded dynamically

### Motivation
Many SPAs load content after initial page load

### Example
\`\`\`javascript
guide.steps[0].target = '.lazy-loaded-element';
\`\`\`

### Impact
+1KB to bundle, no performance impact
```

## Release Process

1. Update version in package.json
2. Update CHANGELOG.md
3. Build and test
4. Tag release: `git tag v1.0.0`
5. Push to GitHub
6. Upload to CDN
7. Update documentation

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- GitHub releases
- Website credits

## License

By contributing, you agree that your contributions will be licensed under the same license as FloatyGuide (see LICENSE file).

## Questions?

- 📧 Email: dev@floatyguide.com
- 💬 Discord: https://discord.gg/floatyguide
- 📖 Docs: https://docs.floatyguide.com

Thank you for contributing to FloatyGuide! 🚀
