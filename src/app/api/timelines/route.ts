import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/lib/ai";
import {
  SaveTimelineRequest,
  ListTimelinesResponse,
  TimelineSummary,
} from "@/types";

// GET - List all timelines
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const allTimelines = aiService.getAllTimelines();

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedTimelines = allTimelines.slice(startIndex, endIndex);

    // Convert to summary format
    const timelines: TimelineSummary[] = paginatedTimelines.map((timeline: any) => ({
      id: timeline.id || "unknown",
      title: timeline.title || "Untitled Timeline",
      description: timeline.description || "No description",
      eventCount: timeline.events?.length || 0,
      createdAt: timeline.createdAt || new Date().toISOString(),
      updatedAt: timeline.updatedAt || new Date().toISOString(),
    }));

    const response: ListTimelinesResponse = {
      timelines,
      pagination: {
        page,
        limit,
        total: allTimelines.length,
        totalPages: Math.ceil(allTimelines.length / limit),
        hasNext: endIndex < allTimelines.length,
        hasPrev: page > 1,
      },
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
    console.error("Error listing timelines:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to list timelines",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// POST - Save timeline
export async function POST(request: NextRequest) {
  try {
    const body: SaveTimelineRequest = await request.json();

    // Validate request
    if (!body.timeline) {
      return NextResponse.json(
        {
          success: false,
          error: "Timeline is required",
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    // Save timeline
    aiService.saveTimeline(body.timeline);

    return NextResponse.json(
      {
        success: true,
        data: body.timeline,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error saving timeline:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to save timeline",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
