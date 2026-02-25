/**
 * FloatyGuide SDK - Main Entry Point
 *
 * This SDK is embedded on client websites and provides the animated guide widget.
 * Uses Shadow DOM for CSS isolation and requestAnimationFrame for animations.
 */

declare global {
  interface Window {
    FloatyGuide: typeof FloatyGuide;
  }
}

interface FloatyGuideConfig {
  projectId: string;
  apiKey?: string;
  character?: string;
  voiceEnabled?: boolean;
  debug?: boolean;
}

interface Guide {
  id: string;
  character: string;
  voiceEnabled: boolean;
  steps: Step[];
  triggers: Trigger[];
}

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
      shape: string;
    };
  };
  animation: {
    in: string;
    out: string;
  };
}

interface Trigger {
  type: string;
  value: string;
}

class FloatyGuideWidget {
  private config: FloatyGuideConfig;
  private guide: Guide | null = null;
  private shadowRoot: ShadowRoot | null = null;
  private container: HTMLElement | null = null;
  private isInitialized = false;
  private currentStep = 0;
  private sessionId: string;
  private apiUrl = "https://api.floatyguide.com/api";
  private eventQueue: any[] = [];
  private eventBatchTimer: number | null = null;

  constructor(config: FloatyGuideConfig) {
    this.config = config;
    this.sessionId = this.generateSessionId();
    this.log("FloatyGuide SDK initialized", config);
  }

  async init(): Promise<void> {
    if (this.isInitialized) {
      this.log("Already initialized");
      return;
    }

    try {
      // Fetch guide configuration from API
      await this.fetchGuideConfig();

      // Create Shadow DOM container
      this.createWidgetContainer();

      // Load CSS
      this.loadStyles();

      // Setup triggers
      this.setupTriggers();

      // Track impression event
      this.trackEvent("guide:impression", {});

      this.isInitialized = true;
      this.log("🚀 FloatyGuide loaded successfully");
    } catch (error) {
      this.error("Failed to initialize FloatyGuide", error);
    }
  }

  private async fetchGuideConfig(): Promise<void> {
    try {
      const response = await fetch(
        `${this.apiUrl}/sdk/${this.config.projectId}`,
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      this.guide = await response.json();
    } catch (error) {
      throw new Error(`Failed to fetch guide config: ${error}`);
    }
  }

  private createWidgetContainer(): void {
    // Create host element
    const host = document.createElement("div");
    host.id = "floaty-guide-host";
    host.style.cssText = `
      position: fixed;
      z-index: 2147483647;
      bottom: 24px;
      right: 24px;
      width: auto;
      height: auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      all: initial;
    `;
    document.body.appendChild(host);

    // Create Shadow DOM
    this.shadowRoot = host.attachShadow({ mode: "open" });
    this.container = host;
  }

  private loadStyles(): void {
    if (!this.shadowRoot) return;

    const styles = document.createElement("style");
    styles.textContent = `
      :host {
        all: initial;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      .floaty-widget {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: linear-gradient(135deg, #0066FF 0%, #667EEA 100%);
        box-shadow: 0 10px 40px rgba(0, 102, 255, 0.3);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2147483647;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }

      .floaty-widget:hover {
        transform: scale(1.1);
        box-shadow: 0 15px 50px rgba(0, 102, 255, 0.4);
      }

      .floaty-character {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 40px;
      }

      .floaty-tooltip {
        position: absolute;
        bottom: 100px;
        right: 0;
        background: white;
        border-radius: 12px;
        padding: 16px;
        width: 320px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
        opacity: 0;
        visibility: hidden;
        transform: translateY(10px);
        transition: all 0.3s ease;
      }

      .floaty-tooltip.active {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }

      .floaty-tooltip-title {
        font-size: 14px;
        font-weight: 600;
        color: #1F2937;
        margin-bottom: 8px;
      }

      .floaty-tooltip-content {
        font-size: 13px;
        color: #6B7280;
        line-height: 1.5;
        margin-bottom: 12px;
      }

      .floaty-tooltip-actions {
        display: flex;
        gap: 8px;
      }

      .floaty-button {
        padding: 6px 12px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        font-weight: 500;
        transition: all 0.2s ease;
      }

      .floaty-button-primary {
        background: #0066FF;
        color: white;
        flex: 1;
      }

      .floaty-button-primary:hover {
        background: #0052CC;
      }

      .floaty-button-secondary {
        background: #E5E7EB;
        color: #1F2937;
        flex: 1;
      }

      .floaty-button-secondary:hover {
        background: #D1D5DB;
      }

      .floaty-highlight {
        position: absolute;
        border: 3px solid #0066FF;
        border-radius: 8px;
        background: rgba(0, 102, 255, 0.1);
        pointer-events: none;
        animation: pulse 2s ease-in-out infinite;
        z-index: 2147483646;
      }

      @keyframes pulse {
        0%, 100% {
          box-shadow: 0 0 0 0 rgba(0, 102, 255, 0.4);
        }
        50% {
          box-shadow: 0 0 0 8px rgba(0, 102, 255, 0);
        }
      }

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

      @keyframes slideOutRight {
        to {
          opacity: 0;
          transform: translateX(20px);
        }
      }

      .floaty-animate-in {
        animation: slideInLeft 0.4s ease-out;
      }

      .floaty-animate-out {
        animation: slideOutRight 0.3s ease-in;
      }
    `;

    this.shadowRoot.appendChild(styles);
  }

  private setupTriggers(): void {
    if (!this.guide) return;

    this.guide.triggers.forEach((trigger) => {
      if (trigger.type === "scroll-percentage") {
        this.setupScrollTrigger(parseInt(trigger.value));
      } else if (trigger.type === "time-delay") {
        this.setupTimerTrigger(parseInt(trigger.value));
      } else if (trigger.type === "element-click") {
        this.setupClickTrigger(trigger.value);
      }
    });
  }

  private setupScrollTrigger(percentage: number): void {
    let hasTriggered = false;

    window.addEventListener("scroll", () => {
      if (hasTriggered) return;

      const scrollPercentage =
        (window.scrollY /
          (document.documentElement.scrollHeight - window.innerHeight)) *
        100;

      if (scrollPercentage >= percentage) {
        this.show();
        hasTriggered = true;
        this.trackEvent("trigger:activated", {
          triggerType: "scroll-percentage",
          value: percentage,
        });
      }
    });
  }

  private setupTimerTrigger(delayMs: number): void {
    setTimeout(() => {
      this.show();
      this.trackEvent("trigger:activated", {
        triggerType: "time-delay",
        value: delayMs,
      });
    }, delayMs);
  }

  private setupClickTrigger(selector: string): void {
    const element = document.querySelector(selector);
    if (element) {
      element.addEventListener("click", () => {
        this.show();
        this.trackEvent("trigger:activated", {
          triggerType: "element-click",
          selector,
        });
      });
    }
  }

  private show(): void {
    if (!this.shadowRoot) return;

    const widget = document.createElement("div");
    widget.className = "floaty-widget floaty-animate-in";
    widget.innerHTML = `
      <div class="floaty-character">👋</div>
    `;

    widget.addEventListener("click", () => this.openGuide());
    this.shadowRoot.appendChild(widget);
  }

  private openGuide(): void {
    if (!this.guide) return;

    this.currentStep = 0;
    this.renderStep(0);
  }

  private renderStep(stepIndex: number): void {
    if (!this.guide || !this.shadowRoot) return;

    const step = this.guide.steps[stepIndex];
    if (!step) return;

    // Remove previous tooltip
    const existing = this.shadowRoot.querySelector(".floaty-tooltip");
    if (existing) {
      existing.classList.remove("active");
      setTimeout(() => existing.remove(), 300);
    }

    // Highlight target element
    this.highlightElement(step.target.selector);

    // Create tooltip
    const tooltip = document.createElement("div");
    tooltip.className = "floaty-tooltip floaty-animate-in";
    tooltip.innerHTML = `
      <div class="floaty-tooltip-title">${step.title}</div>
      <div class="floaty-tooltip-content">${step.content}</div>
      <div class="floaty-tooltip-actions">
        ${stepIndex > 0 ? '<button class="floaty-button floaty-button-secondary" id="prev">← Back</button>' : ""}
        ${stepIndex < this.guide.steps.length - 1 ? '<button class="floaty-button floaty-button-primary" id="next">Next →</button>' : '<button class="floaty-button floaty-button-primary" id="done">Done</button>'}
      </div>
    `;

    setTimeout(() => tooltip.classList.add("active"), 10);

    const nextBtn = tooltip.querySelector("#next");
    const prevBtn = tooltip.querySelector("#prev");
    const doneBtn = tooltip.querySelector("#done");

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        this.trackEvent("step:completed", { stepId: step.id, step: stepIndex });
        this.renderStep(stepIndex + 1);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        this.renderStep(stepIndex - 1);
      });
    }

    if (doneBtn) {
      doneBtn.addEventListener("click", () => {
        this.trackEvent("guide:completed", {});
        tooltip.classList.remove("active");
        setTimeout(() => tooltip.remove(), 300);
      });
    }

    this.shadowRoot.appendChild(tooltip);
    this.trackEvent("step:shown", { stepId: step.id, step: stepIndex });
  }

  private highlightElement(selector: string): void {
    const element = document.querySelector(selector);
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const highlight = document.createElement("div");
    highlight.className = "floaty-highlight";
    highlight.style.cssText = `
      top: ${window.scrollY + rect.top - 10}px;
      left: ${rect.left - 10}px;
      width: ${rect.width + 20}px;
      height: ${rect.height + 20}px;
    `;

    if (this.shadowRoot) {
      this.shadowRoot.appendChild(highlight);
    }

    // Update highlight on window resize
    const updatePosition = () => {
      const newRect = element.getBoundingClientRect();
      highlight.style.top = `${window.scrollY + newRect.top - 10}px`;
      highlight.style.left = `${newRect.left - 10}px`;
      highlight.style.width = `${newRect.width + 20}px`;
      highlight.style.height = `${newRect.height + 20}px`;
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition);
  }

  private trackEvent(eventType: string, details: any): void {
    const event = {
      projectId: this.config.projectId,
      guideId: this.guide?.id,
      sessionId: this.sessionId,
      eventType,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      ...details,
    };

    this.eventQueue.push(event);

    // Batch events - send every 30 seconds or when queue reaches 50 events
    if (!this.eventBatchTimer) {
      {
        if (this.eventQueue.length >= 50) {
          this.flushEvents();
        } else {
          this.eventBatchTimer = window.setTimeout(() => {
            this.flushEvents();
            this.eventBatchTimer = null;
          }, 30000);
        }
      }
    }
  }

  private async flushEvents(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    const events = [...this.eventQueue];
    this.eventQueue = [];

    try {
      await fetch(`${this.apiUrl}/analytics/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
      });
    } catch (error) {
      this.error("Failed to send analytics events", error);
      // Re-queue events on failure
      this.eventQueue.unshift(...events);
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private log(...args: any[]): void {
    if (this.config.debug) {
      console.log("[FloatyGuide]", ...args);
    }
  }

  private error(...args: any[]): void {
    console.error("[FloatyGuide]", ...args);
  }
}

// Global API
const FloatyGuide = {
  init: async (config: FloatyGuideConfig) => {
    const widget = new FloatyGuideWidget(config);
    await widget.init();
  },
};

// Inject into window
if (typeof window !== "undefined") {
  window.FloatyGuide = FloatyGuide;
  console.log("FloatyGuide SDK loaded. Use FloatyGuide.init() to start.");
}

export { FloatyGuide };
