export interface JwtPayload {
  sub: string; // User ID
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export enum UserRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum TriggerType {
  SCROLL_PERCENTAGE = 'scroll-percentage',
  ELEMENT_CLICK = 'element-click',
  ELEMENT_HOVER = 'element-hover',
  TIME_DELAY = 'time-delay',
}

export enum EventType {
  GUIDE_IMPRESSION = 'guide:impression',
  TRIGGER_ACTIVATED = 'trigger:activated',
  STEP_SHOWN = 'step:shown',
  STEP_COMPLETED = 'step:completed',
  GUIDE_COMPLETED = 'guide:completed',
}

export interface AnalyticsEvent {
  projectId: string;
  guideId: string;
  sessionId: string;
  eventType: EventType;
  stepId?: string;
  triggerType?: string;
  url: string;
  userAgent: string;
  timestamp: Date;
}
