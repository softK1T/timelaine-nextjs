"use client";

import React, { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle, Settings, Sparkles } from "lucide-react";
import {
  TimelineSettings,
  RealityLevel,
  BrutalityLevel,
  EventCategory,
} from "@/types";
import { useTimeline } from "@/hooks/useTimeline";
import { useTimelineStore } from "@/lib/store";
import toast from "react-hot-toast";

interface TimelineFormProps {
  onTimelineGenerated?: () => void;
}

export const TimelineForm: React.FC<TimelineFormProps> = ({
  onTimelineGenerated,
}) => {
  const [startingEvent, setStartingEvent] = useState("");
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [settings, setSettings] = useState<TimelineSettings>({
    realityLevel: RealityLevel.REALISTIC,
    brutalityLevel: BrutalityLevel.LIGHT,
    includeDetails: false,
    includePopulation: false,
    includeLocations: false,
    includeCharacters: false,
    language: "en",
    maxEventsPerRequest: 5,
  });

  const { generateTimeline, continueTimeline, isGenerating } = useTimeline();
  const { currentTimeline } = useTimelineStore();

  const handleSettingChange = useCallback(
    (key: keyof TimelineSettings, value: any) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleGenerate = useCallback(async () => {
    if (!startingEvent.trim()) return;

    const timeline = await generateTimeline(startingEvent, settings);
    if (timeline && onTimelineGenerated) {
      onTimelineGenerated();
    }
  }, [startingEvent, settings, generateTimeline, onTimelineGenerated]);

  const handleContinue = useCallback(async () => {
    if (!currentTimeline) return;

    try {
      await continueTimeline(currentTimeline.id, settings);
      toast.success("Timeline continued successfully!", {
        style: {
          background: "#000",
          color: "#10b981",
          border: "1px solid #10b981",
        },
      });

      // Scroll to timeline display
      setTimeout(() => {
        const timelineElement = document.getElementById("timeline-display");
        if (timelineElement) {
          timelineElement.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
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
  }, [currentTimeline, settings, continueTimeline]);

  const isValid = startingEvent.trim().length > 0;

  return (
    <TooltipProvider>
      <Card
        id="timeline-form"
        className="w-full max-w-4xl mx-auto terminal-card terminal-card-hover fade-in"
      >
        <CardHeader className="pb-6">
          <CardTitle className="text-xl font-mono text-green-400">
            $ ./timelaine --generate
          </CardTitle>
          <CardDescription className="text-green-400/70 text-sm font-mono">
            Enter historical event to generate alternative timeline
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Starting Event Input */}
          <div className="space-y-3">
            <div className="terminal-line">
              <span className="text-green-400">$</span>
              <span className="text-green-400 ml-2">event:</span>
            </div>
            <Textarea
              value={startingEvent}
              onChange={(e) => setStartingEvent(e.target.value)}
              placeholder="Enter historical event (e.g., 'The Roman Empire never fell')..."
              className="min-h-[100px] resize-none text-sm terminal-input"
              disabled={isGenerating}
            />
          </div>

          <Separator />

          {/* Basic Settings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="terminal-line">
                <span className="text-green-400">$</span>
                <span className="text-green-400 ml-2">settings:</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                className="flex items-center gap-2 text-green-400 hover:text-green-300 font-mono"
              >
                <Settings className="h-4 w-4" />
                {showAdvancedSettings ? "hide" : "show"} advanced
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Reality Level */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-mono text-green-400">
                    reality:
                  </label>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-3 w-3 text-green-400/70" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-black border-green-500 text-green-400">
                      <p>How realistic should the timeline be?</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Select
                  value={settings.realityLevel}
                  onValueChange={(value) =>
                    handleSettingChange("realityLevel", value)
                  }
                  disabled={isGenerating}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={RealityLevel.REALISTIC}>
                      Realistic
                    </SelectItem>
                    <SelectItem value={RealityLevel.UNREALISTIC}>
                      Unrealistic
                    </SelectItem>
                    <SelectItem value={RealityLevel.FANTASY}>
                      Fantasy
                    </SelectItem>
                    <SelectItem value={RealityLevel.SCI_FI}>Sci-Fi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Brutality Level */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-mono text-green-400">
                    content:
                  </label>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-3 w-3 text-green-400/70" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-black border-green-500 text-green-400">
                      <p>How intense should the content be?</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Select
                  value={settings.brutalityLevel}
                  onValueChange={(value) =>
                    handleSettingChange("brutalityLevel", value)
                  }
                  disabled={isGenerating}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={BrutalityLevel.SAFE}>
                      Safe for Work
                    </SelectItem>
                    <SelectItem value={BrutalityLevel.LIGHT}>Light</SelectItem>
                    <SelectItem value={BrutalityLevel.MODERATE}>
                      Moderate
                    </SelectItem>
                    <SelectItem value={BrutalityLevel.BRUTAL}>
                      Brutal
                    </SelectItem>
                    <SelectItem value={BrutalityLevel.EXTREME}>
                      Extreme
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Advanced Settings */}
            {showAdvancedSettings && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="text-sm font-medium text-muted-foreground">
                  Advanced Options
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Include Details */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeDetails"
                      checked={settings.includeDetails}
                      onCheckedChange={(checked) =>
                        handleSettingChange("includeDetails", checked)
                      }
                      disabled={isGenerating}
                    />
                    <label htmlFor="includeDetails" className="text-sm">
                      Include detailed descriptions
                    </label>
                  </div>

                  {/* Include Population */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includePopulation"
                      checked={settings.includePopulation}
                      onCheckedChange={(checked) =>
                        handleSettingChange("includePopulation", checked)
                      }
                      disabled={isGenerating}
                    />
                    <label htmlFor="includePopulation" className="text-sm">
                      Include population data
                    </label>
                  </div>

                  {/* Include Locations */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeLocations"
                      checked={settings.includeLocations}
                      onCheckedChange={(checked) =>
                        handleSettingChange("includeLocations", checked)
                      }
                      disabled={isGenerating}
                    />
                    <label htmlFor="includeLocations" className="text-sm">
                      Include location information
                    </label>
                  </div>

                  {/* Include Characters */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeCharacters"
                      checked={settings.includeCharacters}
                      onCheckedChange={(checked) =>
                        handleSettingChange("includeCharacters", checked)
                      }
                      disabled={isGenerating}
                    />
                    <label htmlFor="includeCharacters" className="text-sm">
                      Include character names
                    </label>
                  </div>
                </div>

                {/* Events per Request */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Events per Request
                  </label>
                  <Select
                    value={settings.maxEventsPerRequest.toString()}
                    onValueChange={(value) =>
                      handleSettingChange(
                        "maxEventsPerRequest",
                        parseInt(value)
                      )
                    }
                    disabled={isGenerating}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 events</SelectItem>
                      <SelectItem value="5">5 events</SelectItem>
                      <SelectItem value="7">7 events</SelectItem>
                      <SelectItem value="10">10 events</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleGenerate}
              disabled={!isValid || isGenerating}
              className="flex-1 btn-terminal"
              size="lg"
            >
              {isGenerating ? "[PROCESSING...]" : "$ ./generate"}
            </Button>

            {currentTimeline && (
              <Button
                onClick={handleContinue}
                disabled={isGenerating}
                className="flex-1 btn-terminal"
                size="lg"
              >
                {isGenerating ? "[CONTINUING...]" : "$ ./continue-story"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};
