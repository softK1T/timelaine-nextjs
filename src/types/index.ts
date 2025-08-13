// Core Timeline Types
export interface TimelineEvent {
  id: string;
  emoji: string;
  date: string;
  title: string;
  description?: string;
  population?: number; // Changed from string to number to match population_impact
  category: EventCategory;
  impact: EventImpact;
  location?: string;
  characters?: string[];
  tags?: string[];
}

export interface Timeline {
  id: string;
  title: string;
  description: string;
  startingEvent: string;
  events: TimelineEvent[];
  settings: TimelineSettings;
  metadata: TimelineMetadata;
  createdAt: string;
  updatedAt: string;
}

// Settings and Configuration
export interface TimelineSettings {
  realityLevel: RealityLevel;
  brutalityLevel: BrutalityLevel;
  includeDetails: boolean;
  includePopulation: boolean;
  includeLocations: boolean;
  includeCharacters: boolean;
  language: string;
  maxEventsPerRequest: number;
}

export interface TimelineMetadata {
  totalEvents: number;
  timeSpan: string;
  lastEventDate: string;
  firstEventDate: string;
  isComplete: boolean;
  version: string;
}

// Enums
export enum RealityLevel {
  REALISTIC = "realistic",
  UNREALISTIC = "unrealistic",
  FANTASY = "fantasy",
  SCI_FI = "sci-fi",
}

export enum BrutalityLevel {
  SAFE = "safe",
  LIGHT = "light",
  MODERATE = "moderate",
  BRUTAL = "brutal",
  EXTREME = "extreme",
}

export enum EventCategory {
  POLITICAL = "political",
  MILITARY = "military",
  SOCIAL = "social",
  TECHNOLOGICAL = "technological",
  ECONOMIC = "economic",
  ENVIRONMENTAL = "environmental",
  CULTURAL = "cultural",
  SCIENTIFIC = "scientific",
}

export enum EventImpact {
  MINOR = "minor",
  MODERATE = "moderate",
  MAJOR = "major",
  WORLD_CHANGING = "world-changing",
}

// API Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface GenerateTimelineRequest {
  startingEvent: string;
  settings: TimelineSettings;
  continuation?: {
    timelineId: string;
    lastEventDate: string;
  };
}

export interface GenerateTimelineResponse {
  timeline: Timeline;
  newEvents: TimelineEvent[];
  continuationToken?: string;
}

export interface SaveTimelineRequest {
  timeline: Timeline;
}

export interface GetTimelineResponse {
  timeline: Timeline;
}

export interface ListTimelinesResponse {
  timelines: TimelineSummary[];
  pagination: PaginationInfo;
}

export interface TimelineSummary {
  id: string;
  title: string;
  description: string;
  eventCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// UI State Types
export interface AppState {
  currentTimeline: Timeline | null;
  isLoading: boolean;
  error: string | null;
  theme: "light" | "dark" | "system" | "terminal";
  savedTimelines: TimelineSummary[];
}

export interface FormState {
  startingEvent: string;
  settings: TimelineSettings;
  isValid: boolean;
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
