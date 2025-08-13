import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/lib/ai";
import {
  GenerateTimelineRequest,
  GenerateTimelineResponse,
  Timeline,
  TimelineSettings,
  RealityLevel,
  BrutalityLevel,
} from "@/types";
import { generateTimelineId, getTimelineTimeSpan } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body: GenerateTimelineRequest = await request.json();

    // Validate request
    if (!body.startingEvent?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Starting event is required",
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    if (!body.settings) {
      return NextResponse.json(
        {
          success: false,
          error: "Settings are required",
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    // Generate timeline events using AI
    const events = await aiService.generateTimeline(
      body.startingEvent.trim(),
      body.settings
    );

    // Create timeline object
    const timeline: Timeline = {
      id: generateTimelineId(),
      title: `Timeline: ${body.startingEvent}`,
      description: `Alternative history timeline starting with: ${body.startingEvent}`,
      startingEvent: body.startingEvent.trim(),
      events,
      settings: body.settings,
      metadata: {
        totalEvents: events.length,
        timeSpan: getTimelineTimeSpan(events),
        lastEventDate: events[events.length - 1]?.date || "",
        firstEventDate: events[0]?.date || "",
        isComplete: false,
        version: "1.0.0",
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save timeline to storage
    aiService.saveTimeline(timeline);

    const response: GenerateTimelineResponse = {
      timeline,
      newEvents: events,
      continuationToken: `cont_${timeline.id}`,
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
    console.error("Error generating timeline:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate timeline",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
