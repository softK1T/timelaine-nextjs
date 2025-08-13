"use client";

import React from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { TimelineForm } from "@/components/TimelineForm/TimelineForm";
import { TimelineDisplay } from "@/components/TimelineDisplay/TimelineDisplay";
import { useCurrentTimeline } from "@/lib/store";
import { useTimeline } from "@/hooks/useTimeline";
import toast from "react-hot-toast";

export default function Home() {
  const currentTimeline = useCurrentTimeline();
  const { clearTimeline } = useTimeline();

  const handleTimelineGenerated = () => {
    // Scroll to timeline display
    setTimeout(() => {
      const timelineElement = document.getElementById("timeline-display");
      if (timelineElement) {
        timelineElement.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleClearTimeline = () => {
    if (
      confirm(
        "Are you sure you want to delete this timeline? This action cannot be undone."
      )
    ) {
      clearTimeline();
      toast.success("Timeline deleted successfully!", {
        style: {
          background: "#000",
          color: "#10b981",
          border: "1px solid #10b981",
        },
      });
    }
  };

  const handleContinueTimeline = async () => {
    if (currentTimeline) {
      try {
        // Scroll to form to show the continue button
        const formElement = document.getElementById("timeline-form");
        if (formElement) {
          formElement.scrollIntoView({ behavior: "smooth" });
        }

        toast.success("Scroll to form to continue the story!", {
          style: {
            background: "#000",
            color: "#10b981",
            border: "1px solid #10b981",
          },
        });
      } catch (error) {
        console.error("Failed to continue timeline:", error);
        toast.error("Failed to continue timeline", {
          style: {
            background: "#000",
            color: "#ef4444",
            border: "1px solid #ef4444",
          },
        });
      }
    }
  };

  return (
    <div className="min-h-screen terminal bg-background text-foreground font-mono">
      {/* Terminal Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="container flex h-12 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-foreground">$</span>
              <span className="text-foreground font-bold">TimelAIne</span>
              <span className="text-foreground">_</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-foreground text-sm">[SYSTEM]</span>
            <ModeToggle />
          </div>
        </div>
      </header>

      {/* Terminal Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Terminal Welcome */}
          <section className="space-y-4">
            <div className="terminal-line">
              <span className="text-green-400">$</span>
              <span className="text-green-400 ml-2">./timelaine --init</span>
            </div>
            <div className="terminal-output">
              <div className="text-green-400">
                TimelAIne v1.0.0 - Alternative History Generator
              </div>
              <div className="text-green-400">
                Copyright (c) 2024 TimelAIne Systems
              </div>
              <div className="text-green-400">
                Type 'help' for available commands
              </div>
            </div>
          </section>

          {/* Timeline Form */}
          <section>
            <TimelineForm onTimelineGenerated={handleTimelineGenerated} />
          </section>

          {/* Timeline Display */}
          {currentTimeline && (
            <section id="timeline-display">
              <TimelineDisplay
                events={currentTimeline.events}
                onContinue={handleContinueTimeline}
                onDelete={handleClearTimeline}
              />
            </section>
          )}
        </div>
      </main>

      {/* Terminal Footer */}
      <footer className="border-t border-border py-4 mt-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm text-foreground">
            <span>[READY]</span>
            <span>TimelAIne Terminal v1.0.0</span>
            <span>Press Ctrl+C to exit</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
