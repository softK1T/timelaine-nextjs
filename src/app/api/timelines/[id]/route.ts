import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/lib/ai";

// GET - Get timeline by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const timelineId = params.id;
    const timeline = aiService.getTimeline(timelineId);

    if (!timeline) {
      return NextResponse.json(
        {
          success: false,
          error: "Timeline not found",
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: { timeline },
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error getting timeline:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get timeline",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// PUT - Update timeline
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const timelineId = params.id;
    const updates = await request.json();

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

    // Update timeline
    const updatedTimeline = {
      ...existingTimeline,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    aiService.saveTimeline(updatedTimeline);

    return NextResponse.json(
      {
        success: true,
        data: updatedTimeline,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating timeline:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update timeline",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete timeline
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const timelineId = params.id;
    const deleted = aiService.deleteTimeline(timelineId);

    if (!deleted) {
      return NextResponse.json(
        {
          success: false,
          error: "Timeline not found",
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Timeline deleted successfully",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting timeline:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete timeline",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
