import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { TimelineEvent, EventCategory, EventImpact } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Date formatting utilities
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
}

export function formatRelativeDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  } catch {
    return dateString;
  }
}

// Timeline utilities
export function generateTimelineId(): string {
  return `timeline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function generateEventId(): string {
  return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function sortEventsByDate(events: TimelineEvent[]): TimelineEvent[] {
  return [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

export function getTimelineTimeSpan(events: TimelineEvent[]): string {
  if (events.length === 0) return "No events";

  const sortedEvents = sortEventsByDate(events);
  const firstDate = new Date(sortedEvents[0].date);
  const lastDate = new Date(sortedEvents[sortedEvents.length - 1].date);

  const yearsDiff = lastDate.getFullYear() - firstDate.getFullYear();
  const monthsDiff = lastDate.getMonth() - firstDate.getMonth();

  if (yearsDiff === 0) {
    return `${monthsDiff} months`;
  } else if (yearsDiff === 1 && monthsDiff <= 0) {
    return "1 year";
  } else {
    return `${yearsDiff} years`;
  }
}

// Event categorization utilities
export function getCategoryColor(category: EventCategory): string {
  const colors = {
    [EventCategory.POLITICAL]: "bg-blue-500",
    [EventCategory.MILITARY]: "bg-red-500",
    [EventCategory.SOCIAL]: "bg-green-500",
    [EventCategory.TECHNOLOGICAL]: "bg-purple-500",
    [EventCategory.ECONOMIC]: "bg-yellow-500",
    [EventCategory.ENVIRONMENTAL]: "bg-emerald-500",
    [EventCategory.CULTURAL]: "bg-pink-500",
    [EventCategory.SCIENTIFIC]: "bg-indigo-500",
  };
  return colors[category] || "bg-gray-500";
}

export function getImpactIcon(impact: EventImpact): string {
  const icons = {
    [EventImpact.MINOR]: "⚪",
    [EventImpact.MODERATE]: "🟡",
    [EventImpact.MAJOR]: "🟠",
    [EventImpact.WORLD_CHANGING]: "🔴",
  };
  return icons[impact] || "⚪";
}

// Validation utilities
export function validateTimelineEvent(event: Partial<TimelineEvent>): string[] {
  const errors: string[] = [];

  if (!event.title?.trim()) {
    errors.push("Event title is required");
  }

  if (!event.date) {
    errors.push("Event date is required");
  } else {
    try {
      new Date(event.date);
    } catch {
      errors.push("Invalid date format");
    }
  }

  if (!event.emoji?.trim()) {
    errors.push("Event emoji is required");
  }

  return errors;
}

export function validateTimelineSettings(settings: any): string[] {
  const errors: string[] = [];

  if (!settings.realityLevel) {
    errors.push("Reality level is required");
  }

  if (!settings.brutalityLevel) {
    errors.push("Brutality level is required");
  }

  if (typeof settings.includeDetails !== "boolean") {
    errors.push("Include details must be a boolean");
  }

  if (typeof settings.includePopulation !== "boolean") {
    errors.push("Include population must be a boolean");
  }

  return errors;
}

// Storage utilities
export function saveToLocalStorage(key: string, value: any): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
    }
  }
}

export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  if (typeof window !== "undefined") {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
      return defaultValue;
    }
  }
  return defaultValue;
}

// String utilities
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Array utilities
export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

export function unique<T>(array: T[]): T[] {
  return Array.from(new Set(array));
}

// Debounce utility
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle utility
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
