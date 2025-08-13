import { NextResponse } from "next/server";

export async function GET() {
  try {
    return NextResponse.json(
      {
        success: true,
        data: {
          status: "healthy",
          version: "1.0.0",
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Service unhealthy",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
