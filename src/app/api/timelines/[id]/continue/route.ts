import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/lib/ai";
import { GenerateTimelineResponse, TimelineSettings, Timeline } from "@/types";
import { getTimelineTimeSpan } from "@/lib/utils";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const timelineId = params.id;
    const body = await request.json();
    const settings: TimelineSettings = body.settings;

    // Validate request
    if (!settings) {
      return NextResponse.json(
        {
          success: false,
          error: "Settings are required",
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    // Get existing timeline
    const existingTimeline = aiService.getTimeline(timelineId);
    if (!existingTimeline) {
      return NextResponse.json(
        {
          success: false,
          error: "Timeline not found",
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      );
    }

    // Generate new events using AI
    const newEvents = await aiService.continueTimeline(timelineId, settings);

    // Update timeline with new events
    const updatedTimeline: Timeline = {
      id: timelineId,
      title: existingTimeline.title || "Timeline",
      description: existingTimeline.description || "",
      startingEvent: existingTimeline.startingEvent,
      events: [...existingTimeline.events, ...newEvents],
      settings: existingTimeline.settings ?? settings,
      metadata: {
        ...existingTimeline.metadata,
        totalEvents: existingTimeline.events.length + newEvents.length,
        timeSpan: getTimelineTimeSpan([
          ...existingTimeline.events,
          ...newEvents,
        ]),
        lastEventDate:
          newEvents[newEvents.length - 1]?.date ||
          existingTimeline.metadata?.lastEventDate ||
          "",
        firstEventDate:
          existingTimeline.metadata?.firstEventDate ||
          existingTimeline.events[0]?.date ||
          new Date().toISOString(),
        isComplete: existingTimeline.metadata?.isComplete || false,
        version: existingTimeline.metadata?.version || "1.0.0",
      },
      createdAt: existingTimeline.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save updated timeline
    aiService.saveTimeline(updatedTimeline);

    const response: GenerateTimelineResponse = {
      timeline: updatedTimeline,
      newEvents,
      continuationToken: `cont_${timelineId}`,
    };

    return NextResponse.json(
      {
        success: true,
        data: response,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error continuing timeline:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to continue timeline",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
