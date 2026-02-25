# FloatyGuide Integration Guide

A comprehensive guide for integrating FloatyGuide into your website.

## Table of Contents

1. [Installation](#installation)
2. [Basic Setup](#basic-setup)
3. [Configuration](#configuration)
4. [Guide Creation](#guide-creation)
5. [Troubleshooting](#troubleshooting)
6. [Advanced Features](#advanced-features)

## Installation

### Step 1: Get Your Project ID

1. Sign up or log in at [floatyguide.com](https://floatyguide.com)
2. Create a new project
3. Find your Project ID in Settings → API Keys (looks like `proj_abc123`)

### Step 2: Add the Script Tag

Add this single line to your website's HTML, just before the closing `</body>` tag:

```html
<script src="https://cdn.floatyguide.com/widget.js"></script>
```

Or use a specific version (recommended for production):

```html
<script src="https://cdn.floatyguide.com/widget-v1.0.0.js"></script>
```

### Step 3: Initialize FloatyGuide

Add this JavaScript right after the script tag:

```html
<script>
  FloatyGuide.init({
    projectId: 'proj_your_project_id_here',
    character: '👋'
  });
</script>
```

That's it! The widget will now appear on your page and automatically load guides from the FloatyGuide dashboard.

## Basic Setup

### Complete Example

Here's a minimal working example:

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Website</title>
</head>
<body>
  <h1>Welcome</h1>
  <!-- Your website content here -->

  <!-- FloatyGuide -->
  <script src="https://cdn.floatyguide.com/widget.js"></script>
  <script>
    FloatyGuide.init({
      projectId: 'proj_v7x8k9m0p1q2r3s4t5u6',
      character: '🎬'
    });
  </script>
</body>
</html>
```

### Next.js Integration

For Next.js applications, add the script in your root layout:

```typescript
// app/layout.tsx
import { useEffect } from 'react';

export default function RootLayout({ children }) {
  useEffect(() => {
    // Load FloatyGuide script
    const script = document.createElement('script');
    script.src = 'https://cdn.floatyguide.com/widget.js';
    script.async = true;
    document.body.appendChild(script);

    // Initialize when script is loaded
    script.onload = () => {
      window.FloatyGuide.init({
        projectId: process.env.NEXT_PUBLIC_FLOATYGUIDE_PROJECT_ID,
        character: '👋'
      });
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return <html>{children}</html>;
}
```

### React Integration

For React apps:

```typescript
// components/FloatyGuide.tsx
import { useEffect } from 'react';

export function FloatyGuideProvider() {
  useEffect(() => {
    // Only load on client side
    if (typeof window === 'undefined') return;

    // Load script
    const script = document.createElement('script');
    script.src = 'https://cdn.floatyguide.com/widget.js';
    script.async = true;

    script.onload = () => {
      if (window.FloatyGuide) {
        window.FloatyGuide.init({
          projectId: process.env.REACT_APP_FLOATYGUIDE_PROJECT_ID,
          character: '👋'
        });
      }
    };

    document.body.appendChild(script);

    return () => {
      try {
        document.body.removeChild(script);
      } catch (e) {
        // Script might already be removed
      }
    };
  }, []);

  return null;
}

// In your root App component:
// <FloatyGuideProvider />
```

### Vue Integration

For Vue applications:

```typescript
// composables/useFloatyGuide.ts
import { onMounted } from 'vue';

export function useFloatyGuide() {
  onMounted(async () => {
    // Check if script already loaded
    if (window.FloatyGuide) {
      window.FloatyGuide.init({
        projectId: import.meta.env.VITE_FLOATYGUIDE_PROJECT_ID,
        character: '👋'
      });
      return;
    }

    // Load script
    const script = document.createElement('script');
    script.src = 'https://cdn.floatyguide.com/widget.js';
    
    script.onload = () => {
      window.FloatyGuide.init({
        projectId: import.meta.env.VITE_FLOATYGUIDE_PROJECT_ID,
        character: '👋'
      });
    };

    document.body.appendChild(script);
  });
}

// In your root App.vue:
// import { useFloatyGuide } from '@/composables/useFloatyGuide';
// setup() { useFloatyGuide(); }
```

## Configuration

### Initialization Options

```javascript
FloatyGuide.init({
  projectId: 'proj_abc123',              // REQUIRED: Your project ID
  apiKey: 'sk_test_xyz789',              // Optional: For private guides
  character: '👋',                        // Optional: Emoji (default: '👋')
  voiceEnabled: false,                    // Optional: Voice narration (future)
  debug: false                            // Optional: Console logging
});
```

### Configuration by Environment

```javascript
FloatyGuide.init({
  projectId: process.env.FLOATYGUIDE_PROJECT_ID,
  debug: process.env.NODE_ENV === 'development',
  character: process.env.FLOATYGUIDE_CHARACTER || '👋'
});
```

### Using Different Characters

Popular emoji options:

```javascript
'👋' // Wave (default)
'🤖' // Robot
'🎬' // Movie
'💡' // Light bulb
'🎯' // Target
'🚀' // Rocket
'🔧' // Wrench
'📚' // Books
'🎓' // Graduation
'🌟' // Star
```

You can also use any single Unicode character or emoji.

## Guide Creation

### Creating Guides in the Dashboard

1. **Sign in** to [floatyguide.com](https://floatyguide.com)
2. **Select your project**
3. **Click "New Guide"**
4. **Design your guide:**
   - Add a title and description
   - Create steps with titles, content, and element selectors
   - Choose your character and animations
   - Set trigger conditions

### Guide Structure

Each guide consists of:

- **Metadata**
  - `title` - Guide name
  - `description` - Purpose of guide
  - `character` - Emoji to display

- **Steps** (1-10 recommended)
  - `title` - Step heading
  - `content` - Explanatory text
  - `target` - CSS selector for element to highlight
  - `animation` - Animation style

- **Triggers** (1-3 recommended)
  - `scroll-percentage` - Trigger at scroll position
  - `time-delay` - Trigger after X milliseconds
  - `element-click` - Trigger when element is clicked

### CSS Selectors

The `target` selector is a CSS selector that must:

1. **Exist on the page** when the guide starts
2. **Be unique** or specific enough to target one element
3. **Follow CSS selector rules**

Examples:

```javascript
// Class selector
'.button-primary'

// ID selector
'#submit-button'

// Attribute selector
'[data-test="save-button"]'

// Descendant selector
'.form .input-email'

// Multiple classes
'.btn-action.btn-large'
```

**Test your selector in browser console:**

```javascript
// Should return one element
document.querySelector('.your-selector')
```

### Trigger Conditions

#### Scroll Trigger
Activates when user scrolls to X% of the page:

```
Type: scroll-percentage
Value: 50  // Trigger at 50% scroll
```

#### Time Delay
Activates after X milliseconds:

```
Type: time-delay
Value: 3000  // Trigger after 3 seconds
```

#### Click Trigger
Activates when user clicks an element:

```
Type: element-click
Value: .btn-create  // CSS selector
```

## Troubleshooting

### The widget doesn't appear

**Check these things:**

1. **Script is loaded**
   ```javascript
   // In browser console:
   console.log(window.FloatyGuide);  // Should not be undefined
   ```

2. **Project ID is correct**
   - Copy from dashboard exactly
   - Check for typos or spaces

3. **Guide is active**
   - Publish guide in dashboard
   - Check guide status (should be "Active")

4. **Triggers are met**
   - Check trigger conditions
   - Try adding `debug: true` to see logs

### The highlight doesn't match the element

1. **Test the selector:**
   ```javascript
   document.querySelector('.your-selector')  // Should return element
   ```

2. **Check element exists**
   - Element must be in DOM when guide activates
   - Try longer time delay: 5000ms instead of 500ms

3. **Use more specific selector**
   ```javascript
   // Bad: Too generic
   '.button'
   
   // Good: More specific
   '.sidebar .button-create'
   ```

4. **Use DevTools**
   - Right-click element → Copy selector
   - Paste into guide configuration

### CSS is broken on my website

FloatyGuide uses Shadow DOM to prevent conflicts. If you see CSS issues:

1. **Check z-index conflicts**
   - Widget z-index is 2147483647 (maximum)
   - Highlight z-index is 2147483646

2. **Verify no CSS reset overrides**
   - FloatyGuide uses `all: initial` internally
   - Your site's CSS should not affect the widget

3. **Test in incognito mode**
   - Disable browser extensions
   - Check if issue persists

### Events not tracking

1. **Check network tab**
   - Look for POST requests to `/analytics/ingest`
   - Should appear after 30 seconds or 50 events

2. **Enable debug logging**
   ```javascript
   FloatyGuide.init({
     projectId: 'proj_abc123',
     debug: true  // Console logs all events
   });
   ```

3. **Check project ID**
   - Events must match guide's project ID
   - Verify in dashboard → Analytics

## Advanced Features

### Development Mode

Enable debug logging for development:

```javascript
FloatyGuide.init({
  projectId: 'proj_abc123',
  debug: true  // Shows console logs
});
```

Console output:
```
[FloatyGuide] SDK initialized { projectId: 'proj_abc123', ... }
[FloatyGuide] 🚀 FloatyGuide loaded successfully
[FloatyGuide] Guide fetched with 3 steps
[FloatyGuide] Step 1 shown: "Getting Started"
```

### Using Private API Keys

For private guides, provide an API key:

```javascript
FloatyGuide.init({
  projectId: 'proj_abc123',
  apiKey: 'sk_test_xyz789'
});
```

API keys are created in dashboard → Settings → API Keys

### Multiple Guides on One Site

You can set up multiple guides, but only one runs at a time:

```javascript
// Both projects will load, but first triggered guide takes priority
FloatyGuide.init({ projectId: 'proj_getting_started' });
FloatyGuide.init({ projectId: 'proj_advanced_features' });
```

### Analytics Integration

All events are sent with:

- **projectId** - Your project ID
- **sessionId** - Unique per browser session
- **url** - Current page URL
- **userAgent** - Browser info
- **timestamp** - When event occurred

Access analytics in dashboard → Analytics

### Performance Tips

1. **Load script asynchronously** (already done by default)
2. **Use `debug: false` in production**
3. **Lazy load guides** instead of on every page
4. **Monitor guide completion** rates in analytics
5. **Update guides** when UI changes significantly

### Content Localization

Guides are created in the dashboard with text in your language. To support multiple languages:

1. Create separate guides for each language
2. Initialize based on user language:

```javascript
const userLanguage = navigator.language || 'en';
const projectId = {
  'en': 'proj_english',
  'es': 'proj_spanish',
  'fr': 'proj_french'
}[userLanguage] || 'proj_english';

FloatyGuide.init({ projectId });
```

## Support

- 📖 [Full Documentation](https://docs.floatyguide.com)
- 💬 [Discord Community](https://discord.gg/floatyguide)
- 📧 [Email Support](mailto:support@floatyguide.com)
- 🐛 [Report Issues](https://github.com/floatyguide/sdk/issues)

## FAQ

**Q: Will FloatyGuide slow down my website?**
A: No, the SDK is only 15KB gzipped and loads asynchronously. It has no impact on page load performance.

**Q: Does FloatyGuide work on mobile?**
A: Yes, guides work on all devices. Use responsive selectors for mobile.

**Q: Can I customize the colors?**
A: The dashboard provides color customization for the widget and highlights.

**Q: What if users don't want the guide?**
A: Users can close guides anytime. There's no way to force them to view guides.

**Q: Do you track personally identifiable information?**
A: No, we only track guide interactions and page URLs. We never track user identity.

**Q: Is FloatyGuide GDPR compliant?**
A: Yes, we don't use cookies or store personally identifiable data.
