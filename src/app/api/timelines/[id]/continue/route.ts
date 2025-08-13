import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/lib/ai";
import { GenerateTimelineResponse, TimelineSettings } from "@/types";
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
    const updatedTimeline = {
      id: timelineId, // Add the missing id property
      ...existingTimeline,
      events: [...existingTimeline.events, ...newEvents],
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
        updatedAt: new Date().toISOString(),
      },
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
