import { useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  Timeline,
  TimelineEvent,
  TimelineSettings,
  RealityLevel,
  BrutalityLevel,
  GenerateTimelineRequest,
} from "@/types";
import {
  generateTimelineId,
  generateEventId,
  sortEventsByDate,
  getTimelineTimeSpan,
} from "@/lib/utils";
import { useTimelineStore } from "@/lib/store";

export const useTimeline = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const {
    currentTimeline,
    setCurrentTimeline,
    setLoading,
    setError,
    clearError,
    addSavedTimeline,
    updateTimeline,
  } = useTimelineStore();

  // Generate new timeline
  const generateTimeline = useCallback(
    async (
      startingEvent: string,
      settings: TimelineSettings
    ): Promise<Timeline | null> => {
      if (!startingEvent.trim()) {
        toast.error("Please enter a starting event");
        return null;
      }

      setIsGenerating(true);
      setLoading(true);
      clearError();

      try {
        const request: GenerateTimelineRequest = {
          startingEvent: startingEvent.trim(),
          settings,
        };

        const response = await fetch("/api/timelines/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(request),
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to generate timeline");
        }

        const timeline = data.data.timeline;
        setCurrentTimeline(timeline);
        toast.success("Timeline generated successfully!");
        return timeline;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to generate timeline";
        setError(message);
        toast.error(message);
        return null;
      } finally {
        setIsGenerating(false);
        setLoading(false);
      }
    },
    [setCurrentTimeline, setLoading, setError, clearError]
  );

  // Continue existing timeline
  const continueTimeline = useCallback(
    async (
      timelineId: string,
      settings: TimelineSettings
    ): Promise<TimelineEvent[] | null> => {
      if (!currentTimeline || currentTimeline.id !== timelineId) {
        toast.error("No timeline to continue");
        return null;
      }

      setIsGenerating(true);
      setLoading(true);
      clearError();

      try {
        const response = await fetch(`/api/timelines/${timelineId}/continue`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ settings }),
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to continue timeline");
        }

        const updatedTimeline = data.data.timeline;
        const newEvents = data.data.newEvents;

        setCurrentTimeline(updatedTimeline);
        toast.success(`Added ${newEvents.length} new events to timeline`);
        return newEvents;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to continue timeline";
        setError(message);
        toast.error(message);
        return null;
      } finally {
        setIsGenerating(false);
        setLoading(false);
      }
    },
    [currentTimeline, setCurrentTimeline, setLoading, setError, clearError]
  );

  // Save timeline
  const saveTimeline = useCallback(
    async (timeline: Timeline): Promise<boolean> => {
      if (!timeline.events.length) {
        toast.error("Cannot save empty timeline");
        return false;
      }

      setIsSaving(true);
      clearError();

      try {
        const response = await fetch("/api/timelines", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ timeline }),
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to save timeline");
        }

        const savedTimeline = data.data;

        const timelineSummary = {
          id: savedTimeline.id,
          title: savedTimeline.title,
          description: savedTimeline.description,
          eventCount: savedTimeline.events.length,
          createdAt: savedTimeline.createdAt,
          updatedAt: savedTimeline.updatedAt,
        };

        addSavedTimeline(timelineSummary);
        setCurrentTimeline(savedTimeline);
        toast.success("Timeline saved successfully!");
        return true;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to save timeline";
        setError(message);
        toast.error(message);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [addSavedTimeline, setCurrentTimeline, setError, clearError]
  );

  // Load timeline
  const loadTimeline = useCallback(
    async (timelineId: string): Promise<Timeline | null> => {
      setLoading(true);
      clearError();

      try {
        const response = await fetch(`/api/timelines/${timelineId}`);
        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to load timeline");
        }

        const timeline = data.data.timeline;
        setCurrentTimeline(timeline);
        toast.success("Timeline loaded successfully!");
        return timeline;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to load timeline";
        setError(message);
        toast.error(message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setCurrentTimeline, setLoading, setError, clearError]
  );

  // Delete timeline
  const deleteTimeline = useCallback(
    async (timelineId: string): Promise<boolean> => {
      try {
        const response = await fetch(`/api/timelines/${timelineId}`, {
          method: "DELETE",
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to delete timeline");
        }

        if (currentTimeline?.id === timelineId) {
          setCurrentTimeline(null);
        }

        toast.success("Timeline deleted successfully!");
        return true;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to delete timeline";
        toast.error(message);
        return false;
      }
    },
    [currentTimeline, setCurrentTimeline]
  );

  // Update timeline settings
  const updateTimelineSettings = useCallback(
    (settings: Partial<TimelineSettings>) => {
      if (!currentTimeline) return;

      const updatedTimeline = {
        ...currentTimeline,
        settings: { ...currentTimeline.settings, ...settings },
        updatedAt: new Date().toISOString(),
      };

      setCurrentTimeline(updatedTimeline);
    },
    [currentTimeline, setCurrentTimeline]
  );

  // Add custom event
  const addCustomEvent = useCallback(
    (event: Omit<TimelineEvent, "id">) => {
      if (!currentTimeline) return;

      const newEvent: TimelineEvent = {
        ...event,
        id: generateEventId(),
      };

      const updatedEvents = sortEventsByDate([
        ...currentTimeline.events,
        newEvent,
      ]);
      const updatedTimeline = {
        ...currentTimeline,
        events: updatedEvents,
        metadata: {
          ...currentTimeline.metadata,
          totalEvents: updatedEvents.length,
          timeSpan: getTimelineTimeSpan(updatedEvents),
          lastEventDate:
            updatedEvents[updatedEvents.length - 1]?.date ||
            currentTimeline.metadata.lastEventDate,
          updatedAt: new Date().toISOString(),
        },
      };

      setCurrentTimeline(updatedTimeline);
      toast.success("Custom event added to timeline");
    },
    [currentTimeline, setCurrentTimeline]
  );

  // Remove event
  const removeEvent = useCallback(
    (eventId: string) => {
      if (!currentTimeline) return;

      const updatedEvents = currentTimeline.events.filter(
        (event) => event.id !== eventId
      );
      const updatedTimeline = {
        ...currentTimeline,
        events: updatedEvents,
        metadata: {
          ...currentTimeline.metadata,
          totalEvents: updatedEvents.length,
          timeSpan: getTimelineTimeSpan(updatedEvents),
          lastEventDate: updatedEvents[updatedEvents.length - 1]?.date || "",
          updatedAt: new Date().toISOString(),
        },
      };

      setCurrentTimeline(updatedTimeline);
      toast.success("Event removed from timeline");
    },
    [currentTimeline, setCurrentTimeline]
  );

  // Clear current timeline
  const clearTimeline = useCallback(() => {
    setCurrentTimeline(null);
    clearError();
  }, [setCurrentTimeline, clearError]);

  return {
    // State
    isGenerating,
    isSaving,

    // Actions
    generateTimeline,
    continueTimeline,
    saveTimeline,
    loadTimeline,
    deleteTimeline,
    updateTimelineSettings,
    addCustomEvent,
    removeEvent,
    clearTimeline,
  };
};
