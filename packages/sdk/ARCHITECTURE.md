# FloatyGuide SDK Architecture & Design

Internal design documentation for FloatyGuide's embeddable widget SDK.

## Overview

The FloatyGuide SDK is a lightweight (~15KB gzipped), zero-dependency JavaScript library that:

1. Loads via a single `<script>` tag on client websites
2. Fetches guide configuration from the FloatyGuide API
3. Renders an interactive guide widget using Shadow DOM for CSS isolation
4. Tracks user interactions with guides
5. Sends analytics data back to FloatyGuide backend

## Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Website                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              <script src="widget.js">                 │  │
│  │                                                       │  │
│  │  FloatyGuideWidget                                   │  │
│  │  ├── fetch() → API /sdk/{projectId}                  │  │
│  │  ├── Shadow DOM setup                                │  │
│  │  ├── Event listeners (scroll, click, etc)            │  │
│  │  ├── requestAnimationFrame() for 60fps               │  │
│  │  └── Event tracking → API /analytics/ingest          │  │
│  │                                                       │  │
│  │  [UI Widget]  [Highlight]  [Tooltip]  [Buttons]      │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
            ↓ HTTP Requests                  ↑ Analytics Events
┌─────────────────────────────────────────────────────────────┐
│              FloatyGuide Backend API                         │
│  ├── GET /api/sdk/{projectId}                               │
│  │   └── Returns: Guide config (cached 24h)                │
│  └── POST /api/analytics/ingest                             │
│      └── Accepts: Batched events                           │
└─────────────────────────────────────────────────────────────┘
            ↓ Stored                          ↑ Stored
┌─────────────────────────────────────────────────────────────┐
│              FloatyGuide Data Layer                          │
│  ├── Guides collection                                      │
│  ├── API Keys (one per project/domain)                      │
│  ├── Analytic Events (time-series)                          │
│  └── Analytics Summaries (pre-aggregated daily)             │
└─────────────────────────────────────────────────────────────┘
```

## Module Structure

### `FloatyGuideWidget` Class

Main widget class that orchestrates all functionality.

```
FloatyGuideWidget
├── constructor(config) → Initialize with user configuration
├── init() → Main entry point
│   ├── fetchGuideConfig() → Get guide from API
│   ├── createWidgetContainer() → Create Shadow DOM
│   ├── loadStyles() → Inject CSS
│   └── setupTriggers() → Register trigger listeners
├── show() → Display floating widget
├── openGuide() → Open guide steps
├── renderStep(stepIndex) → Show specific step
│   ├── highlightElement(selector) → Highlight target
│   └── trackEvent() → Send event
├── trackEvent(type, details) → Queue event
├── flushEvents() → Send batched events to API
└── Utilities
    ├── generateSessionId()
    ├── log()
    └── error()
```

### Key Responsibilities

| Method | Purpose |
|--------|---------|
| `init()` | Load config, setup DOM, register triggers |
| `fetchGuideConfig()` | Get guide from API, handle errors |
| `createWidgetContainer()` | Create host element + Shadow DOM |
| `loadStyles()` | Inject CSS into Shadow DOM |
| `setupTriggers()` | Register scroll, timer, click listeners |
| `show()` | Display floating widget button |
| `openGuide()` | Start guide at step 0 |
| `renderStep()` | Render current step with highlight + tooltip |
| `highlightElement()` | Position and animate highlight box |
| `trackEvent()` | Queue event for analytics |
| `flushEvents()` | Send batched events to API |

## Shadow DOM Usage

All widget UI lives in Shadow DOM to prevent CSS conflicts:

```html
<div id="floaty-guide-host">
  #shadow-root (open)
    <style>/* Widget styles */</style>
    <div class="floaty-widget">👋</div>
    <div class="floaty-tooltip">Step content</div>
    <div class="floaty-highlight">Element highlight</div>
</div>
```

### Benefits

- **CSS Isolation** - Host page styles don't affect widget
- **Style Encapsulation** - Widget styles don't leak out
- **Clean DOM** - Only visible elements added to main DOM
- **Browser Support** - Supported in all modern browsers

### Tradeoffs

- Cannot use CSS from parent document
- Cannot easily style from DevTools
- Must inline all styles

## Rendering Pipeline

### Step Rendering Flow

1. **Resolve Selector**
   ```
   CSS Selector → document.querySelector() → HTMLElement
   ```

2. **Get Bounding Rect**
   ```
   HTMLElement → getBoundingClientRect() → Position & Size
   ```

3. **Create Highlight**
   ```
   Create <div> with position, size, styles
   Add to Shadow DOM
   Animate with CSS keyframes
   ```

4. **Create Tooltip**
   ```
   Create <div> with title, content, buttons
   Add to Shadow DOM
   Animate in with slideInLeft
   ```

5. **Register Button Handlers**
   ```
   Next → renderStep(current + 1)
   Back → renderStep(current - 1)
   Done → Close tooltip, emit event
   ```

### Animation System

Uses CSS keyframes for 60fps animations:

```css
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 400ms smooth entrance */
.floaty-animate-in {
  animation: slideInLeft 0.4s ease-out;
}
```

**Why CSS animations?**
- GPU-accelerated (60fps even on low-end devices)
- No JavaScript overhead (requestAnimationFrame not needed for animations)
- Native browser optimization
- Can use `transform` and `opacity` (fastest properties)

## Event Tracking System

### Event Queue

Events are batched for efficiency:

```typescript
eventQueue: [
  { projectId, guideId, sessionId, eventType: 'step:shown', ... },
  { projectId, guideId, sessionId, eventType: 'step:completed', ... },
  { projectId, guideId, sessionId, eventType: 'guide:completed', ... }
]
```

### Batching Logic

Events are flushed when:
- **50+ events accumulated** (size threshold)
- **30 seconds elapsed** (time threshold)

```javascript
if (this.eventQueue.length >= 50) {
  this.flushEvents();  // Send immediately
} else {
  this.eventBatchTimer = setTimeout(() => {
    this.flushEvents();  // Send after 30 seconds
  }, 30000);
}
```

### Retry Logic

Failed requests are re-queued:

```javascript
try {
  await fetch('/api/analytics/ingest', { /* POST body */ });
} catch (error) {
  // Re-queue events if network request fails
  this.eventQueue.unshift(...events);  // Put back at front
}
```

### Event Payload

```json
{
  "projectId": "proj_abc123",
  "guideId": "guide_xyz789",
  "sessionId": "session_1234567890_abcdef",
  "eventType": "step:shown",
  "url": "https://example.com/pricing",
  "userAgent": "Mozilla/5.0 ...",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "stepId": "step_1",
  "step": 0
}
```

## Trigger System

### Trigger Types

#### Scroll Trigger
```javascript
// Trigger at 50% scroll
window.addEventListener('scroll', () => {
  const percent = (scrollY / scrollHeight) * 100;
  if (percent >= 50) {
    this.show();
  }
});
```

#### Time Trigger
```javascript
// Trigger after 3 seconds
setTimeout(() => {
  this.show();
}, 3000);
```

#### Click Trigger
```javascript
// Trigger on element click
const element = document.querySelector('.selector');
element.addEventListener('click', () => {
  this.show();
});
```

## API Communication

### Configuration Fetch

```javascript
GET /api/sdk/{projectId}
```

**Response (200 OK):**
```json
{
  "id": "guide_abc123",
  "character": "👋",
  "steps": [ /* ... */ ],
  "triggers": [ /* ... */ ]
}
```

**Error (404):**
```json
{
  "error": "guide_not_found"
}
```

### Analytics Ingestion

```javascript
POST /api/analytics/ingest
Content-Type: application/json

{
  "events": [
    { "projectId": "proj_abc", "eventType": "step:shown", ... },
    { "projectId": "proj_abc", "eventType": "step:completed", ... }
  ]
}
```

**Response (202 Accepted):**
Events are queued for async processing.

## Performance Optimizations

### Bundle Size (<100KB)

- **Zero dependencies** - No npm packages
- **Tree-shaking** - Unused code removed by esbuild
- **Minification** - ~40% size reduction
- **Gzip compression** - ~65% size reduction
- **Result** - 15KB gzipped

### Code Size Breakdown

| Component | Size |
|-----------|------|
| Widget class | 8KB |
| Styles | 3KB |
| Types | 1KB |
| Utilities | 2KB |
| **Total** | **14KB** |

### 60 FPS Animation

CSS animations use GPU-accelerated properties:

```css
/* Fast properties (GPU-accelerated) */
transform: translateX(0);    /* ✅ Use this */
opacity: 1;                   /* ✅ Use this */

/* Slow properties (CPU-bound) */
top: 100px;                   /* ❌ Avoid */
width: 200px;                 /* ❌ Avoid */
```

### Memory Management

- **Event cleanup** - Events flushed after 30 seconds
- **DOM cleanup** - Old tooltips removed via animation completion
- **Listener cleanup** - Window listeners only while guide active
- **Session cleanup** - No persistent memory allocation

### Caching Strategy

Guide configuration is cached:

```
API Response → localStorage/Memory → 24h TTL
(Optional during beta testing)
```

## Security Considerations

### XSS Prevention

- **No innerHTML** - Use textContent for user-provided text
- **CSS selector validation** - Must match CSS spec
- **Event origin validation** - (Backend: validates projectId/domain)
- **Content sanitization** - (Backend: sanitizes guide HTML)

### CORS Protection

- API enforces CORS for registered domains
- Backend validates `Origin` header
- SDK includes `projectId` (not secret)
- API keys are for private guides (optional)

### Event Privacy

- No personally identifiable information tracked
- No cookies stored
- Session ID is random and unique per session
- GDPR compliant (no consent wall needed)

## Error Handling

### Graceful Degradation

```
Feature Layer (Guide, Analytics)
      ↓ (error)
Fallback Layer (Log error, continue life)
      ↓ (continue)
Application Layer (Widget still functional)
```

### Error Types

| Error | Handling |
|-------|----------|
| API Config fetch fails | Log error, don't show widget |
| Selector doesn't match | Log warning, skip highlight |
| Event sending fails | Re-queue events, retry |
| Shadow DOM unsupported | Don't initialize (rare) |

## Testing Strategy

### Unit Tests

```typescript
describe('FloatyGuideWidget', () => {
  it('should fetch guide config', async () => { });
  it('should highlight target element', () => { });
  it('should batch events', () => { });
  it('should handle failures gracefully', () => { });
});
```

### Integration Tests

```typescript
describe('End-to-End', () => {
  it('should show guide on trigger', async () => { });
  it('should track complete user journey', async () => { });
  it('should work with dynamic content', () => { });
});
```

### Browser Testing

- Chrome, Firefox, Safari, Edge (latest 2 versions)
- Desktop and mobile viewports
- Network throttling (3G, 4G)
- Low-memory devices

## Browser Compatibility

### Supported

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Required APIs

```javascript
// Shadow DOM
Element.prototype.attachShadow()

// Fetch
window.fetch()

// Promise
Promise

// DOM APIs
document.querySelector()
Element.getBoundingClientRect()

// CSS Features
CSS custom properties
CSS animations
Box-shadow
Border-radius
```

### Unsupported Browsers

IE 11 requires polyfills (not officially supported).

## Deployment Strategy

### CDN Distribution

```
https://cdn.floatyguide.com/widget.js           (latest)
https://cdn.floatyguide.com/widget-v1.0.0.js    (pinned version)
https://cdn.floatyguide.com/widget.min.js       (minified latest)
https://cdn.floatyguide.com/widget.js.map       (source map)
```

### Version Updates

1. Build new version (esbuild)
2. Test in staging
3. Upload to CDN with version tag
4. Update latest pointer
5. Announce in changelog

### Monitoring

- Error rates (JS errors in console)
- Event delivery success rate
- API response times
- Bundle size tracking

## Future Improvements

### Planned Features

1. **Voice Narration** - TTS for steps
2. **Video Support** - Embed videos in steps
3. **Conditional Steps** - Show/hide based on page state
4. **Custom Branding** - Logo, fonts, colors
5. **A/B Testing** - Multiple guide variants
6. **Advanced Analytics** - Heatmaps, funnel analysis
7. **Mobile Optimization** - Touch-friendly UI
8. **Internationalization** - Multi-language support

### Performance Roadmap

- Lazy-load guide config (only when triggered)
- IndexedDB caching (persistent across sessions)
- Web Workers (offload event processing)
- Service Worker (offline capability)

## Contributing

See `CONTRIBUTING.md` for development guidelines.
