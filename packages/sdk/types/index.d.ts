/**
 * FloatyGuide SDK Type Definitions
 *
 * Provides TypeScript support for the FloatyGuide embedding SDK.
 * Include this file in your project for better IDE autocomplete.
 */

declare namespace FloatyGuide {
  /**
   * Configuration options for FloatyGuide initialization
   */
  interface InitConfig {
    /**
     * Your FloatyGuide project ID (required)
     * Find this in: FloatyGuide Dashboard → Settings → API Keys
     * Format: uuid like "proj_abc123def456"
     */
    projectId: string;

    /**
     * Optional API key for accessing private guides
     * Format: "sk_test_..." or "sk_live_..."
     */
    apiKey?: string;

    /**
     * Character emoji or symbol displayed in the widget
     * Examples: '👋', '🤖', '🎬', '💡', '🚀'
     * Default: '👋'
     */
    character?: string;

    /**
     * Enable voice narration of guide steps
     * Note: Requires additional configuration in dashboard
     * Default: false
     */
    voiceEnabled?: boolean;

    /**
     * Enable debug logging to browser console
     * Shows initialization steps, guide loading, and event tracking
     * Default: false
     */
    debug?: boolean;
  }

  /**
   * Guide configuration (fetched from API)
   */
  interface Guide {
    id: string;
    title?: string;
    description?: string;
    character: string;
    voiceEnabled: boolean;
    steps: Step[];
    triggers: Trigger[];
  }

  /**
   * A single step in a guide showing information about a page element
   */
  interface Step {
    id: string;
    order: number;
    title: string;
    content: string;
    target: {
      selector: string;
      action: string;
      highlight: {
        padding: number;
        shape: "rounded" | "square";
      };
    };
    animation: {
      in: string;
      out: string;
    };
  }

  /**
   * Condition that triggers a guide to start
   */
  interface Trigger {
    /**
     * Type of trigger
     * - 'scroll-percentage': Trigger when user scrolls to X% of page
     * - 'time-delay': Trigger after X milliseconds
     * - 'element-click': Trigger when user clicks element with selector
     */
    type: "scroll-percentage" | "time-delay" | "element-click";

    /**
     * Value for the trigger
     * - scroll-percentage: Number 0-100 (e.g., "50")
     * - time-delay: Milliseconds (e.g., "5000")
     * - element-click: CSS selector (e.g., ".button-create")
     */
    value: string;
  }

  /**
   * Event tracked by the SDK
   */
  interface TrackingEvent {
    projectId: string;
    guideId?: string;
    sessionId: string;
    eventType: EventType;
    url: string;
    userAgent: string;
    timestamp: string;
    [key: string]: any;
  }

  /**
   * Types of events tracked by the SDK
   */
  type EventType =
    | "guide:impression"
    | "trigger:activated"
    | "step:shown"
    | "step:completed"
    | "guide:completed";

  /**
   * Main initialization function
   * Call this once when your page loads to start FloatyGuide
   *
   * @example
   * ```javascript
   * FloatyGuide.init({
   *   projectId: 'proj_abc123',
   *   character: '👋',
   *   debug: true
   * });
   * ```
   */
  function init(config: InitConfig): Promise<void>;
}

/**
 * Global FloatyGuide object
 * Automatically injected when widget.js loads
 */
declare const FloatyGuide: {
  init: typeof FloatyGuide.init;
};

/**
 * Extend window interface to include FloatyGuide
 */
declare global {
  interface Window {
    FloatyGuide: typeof FloatyGuide;
  }
}

export {};
