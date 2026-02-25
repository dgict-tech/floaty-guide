# FloatyGuide SDK

A lightweight (<100KB), embeddable animated guide widget for websites. Floats on the page with interactive guides triggered by user actions.

## Features

- 🎬 **Animated Guide Steps** - Highlight elements and show contextual help
- 🎯 **Smart Triggers** - Activate guides on scroll, time delay, or element click
- 🌐 **Shadow DOM Isolation** - CSS doesn't conflict with host website
- 📊 **Event Analytics** - Track guide impressions, steps, and completions
- ⚡ **60fps Animations** - Smooth motion with requestAnimationFrame
- 🔒 **No Dependencies** - Vanilla TypeScript, <100KB minified+gzipped
- 📱 **Responsive** - Works on desktop, tablet, and mobile

## Installation

### 1. Add Script Tag

Include the SDK in your website's HTML:

```html
<script src="https://cdn.floatyguide.com/widget.js"></script>
```

### 2. Initialize FloatyGuide

In your page's JavaScript:

```javascript
FloatyGuide.init({
  projectId: 'your-project-id',
  character: '👋',
  debug: false
});
```

## Configuration

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `projectId` | string | required | Your FloatyGuide project ID |
| `apiKey` | string | optional | API key for private guides (if required) |
| `character` | string | '👋' | Emoji or character to display in widget |
| `voiceEnabled` | boolean | false | Enable voice narration (future feature) |
| `debug` | boolean | false | Enable console logging |

### Example

```javascript
FloatyGuide.init({
  projectId: 'proj_abc123def456',
  character: '🤖',
  voiceEnabled: true,
  debug: process.env.NODE_ENV === 'development'
});
```

## Guide Configuration

Guides are configured in the FloatyGuide dashboard. Each guide has:

### Triggers

Activate guides automatically based on:

- **Scroll Percentage** - When user scrolls to a percentage of the page
- **Time Delay** - After a number of milliseconds
- **Element Click** - When user clicks a specific element (via CSS selector)

### Steps

Guide steps have:

- **Title** - Step heading
- **Content** - Descriptive text
- **Target** - CSS selector for element to highlight
- **Highlight** - Padding and shape (rounded, square)
- **Animation** - Entrance and exit animations

Example guide configuration (fetched automatically from API):

```json
{
  "id": "guide_abc123",
  "character": "👋",
  "voiceEnabled": false,
  "steps": [
    {
      "id": "step_1",
      "order": 1,
      "title": "Welcome!",
      "content": "This is where you can manage your projects.",
      "target": {
        "selector": ".sidebar-projects",
        "action": "highlight",
        "highlight": {
          "padding": 10,
          "shape": "rounded"
        }
      },
      "animation": {
        "in": "slideInLeft",
        "out": "slideOutRight"
      }
    }
  ],
  "triggers": [
    {
      "type": "time-delay",
      "value": "5000"
    }
  ]
}
```

## Events Tracked

The SDK automatically tracks these events:

| Event | Payload | Description |
|-------|---------|-------------|
| `guide:impression` | - | Guide widget shown to user |
| `trigger:activated` | `{triggerType, value}` | A guide trigger was activated |
| `step:shown` | `{stepId, step}` | A guide step was displayed |
| `step:completed` | `{stepId, step}` | User completed a step |
| `guide:completed` | - | User finished entire guide |

Events are:
- Batched automatically (sent every 30 seconds or when 50 events accumulate)
- Sent with `projectId`, `sessionId`, `url`, `userAgent`, and `timestamp`
- Resilient to network failures (queued locally and retried)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires support for:
- Shadow DOM
- Fetch API
- ES2020

## Advanced Usage

### Accessing the Widget Instance

The global `FloatyGuide.init()` initializes the widget. To access more advanced features, you can extend the SDK.

### Custom Animations

The SDK includes built-in animations:
- `slideInLeft` / `slideOutRight` - Default guide animations  
- `pulse` - Highlight element pulse

Custom animations can be added by modifying the Shadow DOM styles (though not recommended due to isolation).

### Multiple Guides

Only one guide can be active at a time. If multiple guides are triggered, the system queues them.

```javascript
// Both will work, but second will be queued until first completes
FloatyGuide.init({ projectId: 'proj_abc' });
FloatyGuide.init({ projectId: 'proj_xyz' });
```

## Performance

The SDK is optimized for minimal impact:

- **Bundle Size**: ~45KB minified, ~15KB gzipped
- **Startup Time**: <100ms initialization
- **Animation Frame Rate**: 60fps (requestAnimationFrame)
- **Event Batching**: Automatic (30s intervals or 50 events)
- **Memory**: Cleans up event listeners on guide completion

## CDN

The SDK is hosted on a global CDN for fast delivery:

```
https://cdn.floatyguide.com/widget.js          (latest)
https://cdn.floatyguide.com/widget-v1.0.0.js   (specific version)
https://cdn.floatyguide.com/widget.js.map      (source map)
```

**Always use the versioned URL in production!**

## Development

### Building

```bash
cd packages/sdk

# Build once
pnpm build

# Watch mode
pnpm build:watch

# Analyze bundle size
pnpm build:analyze
```

### Local Testing

```html
<!DOCTYPE html>
<html>
<head>
  <title>FloatyGuide Test</title>
</head>
<body>
  <h1>Welcome to my site</h1>
  <div class="sidebar-projects">Your projects list</div>

  <!-- Local build -->
  <script src="http://localhost:8000/dist/widget.js"></script>
  <script>
    FloatyGuide.init({
      projectId: 'test_project',
      debug: true
    });
  </script>
</body>
</html>
```

## Troubleshooting

### Guide not appearing

1. Check browser console for errors (enable `debug: true`)
2. Verify `projectId` is correct
3. Check if guide is enabled in dashboard
4. Ensure window has scrollable content for scroll triggers

### Highlight not matching element

- CSS selector must be unique and specific
- Element must exist in DOM at initialization time
- Use browser dev tools to test selector: `document.querySelector('.selector')`

### Events not recording

- Check network tab for POST to `/api/analytics/ingest`
- Verify `projectId` and `sessionId` in request payload
- Events are batched - check after 30 seconds or send 50 events

### CSS conflicts

Shadow DOM isolation prevents most conflicts, but:
- Check for `all: initial` overrides
- Verify z-index of widget (set to max: 2147483647)
- Test in incognito mode to rule out extensions

## License

© 2024 FloatyGuide. All rights reserved.

## Support

- 📧 support@floatyguide.com
- 🐛 Report bugs: https://github.com/floatyguide/sdk/issues
- 📖 Full documentation: https://docs.floatyguide.com
