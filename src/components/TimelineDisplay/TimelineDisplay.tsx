"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Calendar,
  MapPin,
  Users,
  Star,
  Share2,
  Download,
  Edit3,
  Trash2,
  Plus,
  Clock,
} from "lucide-react";
import { TimelineEvent, EventCategory, EventImpact } from "@/types";
import {
  formatDate,
  getCategoryColor,
  getImpactIcon,
  truncateText,
} from "@/lib/utils";
import { useTimeline } from "@/hooks/useTimeline";

interface TimelineDisplayProps {
  events: TimelineEvent[];
  onContinue?: () => void;
  onSave?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onAddEvent?: () => void;
  className?: string;
}

export const TimelineDisplay: React.FC<TimelineDisplayProps> = ({
  events,
  onContinue,
  onSave,
  onEdit,
  onDelete,
  onAddEvent,
  className = "",
}) => {
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const { removeEvent } = useTimeline();

  const handleEventClick = (eventId: string) => {
    setExpandedEvent(expandedEvent === eventId ? null : eventId);
  };

  const handleRemoveEvent = (eventId: string) => {
    removeEvent(eventId);
  };

  if (!events.length) {
    return (
      <Card
        className={`w-full max-w-4xl mx-auto terminal-card terminal-card-hover fade-in ${className}`}
      >
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="terminal-line mb-4">
            <span className="text-green-400">$</span>
            <span className="text-green-400 ml-2">ls events/</span>
          </div>
          <div className="terminal-output text-center">
            <div className="text-green-400">No timeline events found.</div>
            <div className="text-green-400/70">
              Run './generate' to create a timeline
            </div>
          </div>
          {onAddEvent && (
            <Button onClick={onAddEvent} className="btn-terminal mt-4">
              $ ./add-event
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <div className={`w-full max-w-4xl mx-auto space-y-4 ${className}`}>
        {/* Timeline Header */}
        <Card className="terminal-card terminal-card-hover scale-in">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="terminal-line">
                  <span className="text-green-400">$</span>
                  <span className="text-green-400 ml-2">cat timeline.json</span>
                </div>
                <Badge className="terminal-badge">{events.length} events</Badge>
              </div>

              <div className="flex items-center gap-2">
                {onDelete && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onDelete}
                        className="btn-terminal-secondary text-xs text-red-400 hover:text-red-300"
                      >
                        $ ./delete
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-black border-green-500 text-green-400">
                      <p>Delete this timeline</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Timeline Events */}
        <div className="space-y-3">
          {events.map((event, index) => (
            <TimelineEventCard
              key={event.id}
              event={event}
              index={index}
              isExpanded={expandedEvent === event.id}
              onClick={() => handleEventClick(event.id)}
              onRemove={() => handleRemoveEvent(event.id)}
            />
          ))}
        </div>

        {/* Continue Button */}
        {onContinue && (
          <Card className="terminal-card terminal-card-hover scale-in">
            <CardContent className="pt-6">
              <div className="text-center space-y-3">
                <div className="terminal-line">
                  <span className="text-green-400">$</span>
                  <span className="text-green-400 ml-2">
                    ./continue-story --help
                  </span>
                </div>
                <div className="terminal-output text-sm">
                  <div className="text-green-400/70">
                    Continue the timeline with new events
                  </div>
                  <div className="text-green-400/70">
                    Scroll to form and click "Continue" button
                  </div>
                </div>
                <Button
                  onClick={onContinue}
                  className="w-full btn-terminal flex items-center justify-center gap-2"
                  size="lg"
                >
                  <Plus className="h-4 w-4" />$ ./continue-story
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </TooltipProvider>
  );
};

interface TimelineEventCardProps {
  event: TimelineEvent;
  index: number;
  isExpanded: boolean;
  onClick: () => void;
  onRemove: () => void;
}

const TimelineEventCard: React.FC<TimelineEventCardProps> = ({
  event,
  index,
  isExpanded,
  onClick,
  onRemove,
}) => {
  return (
    <Card
      className={`terminal-card terminal-card-hover cursor-pointer transition-all duration-300 ${
        isExpanded ? "ring-2 ring-green-500" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Event Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="terminal-line">
                <span className="text-green-400">$</span>
                <span className="text-green-400 ml-2">event-{index + 1}:</span>
              </div>
              <span className="text-2xl">{event.emoji}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="text-red-400 hover:text-red-300 font-mono text-xs"
            >
              $ rm
            </Button>
          </div>

          {/* Event Title */}
          <div className="terminal-line">
            <span className="text-green-400">title:</span>
            <span className="text-green-400 ml-2 font-mono">{event.title}</span>
          </div>

          {/* Event Date */}
          <div className="terminal-line">
            <span className="text-green-400">date:</span>
            <span className="text-green-400 ml-2 font-mono">
              {formatDate(event.date)}
            </span>
          </div>

          {/* Event Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="terminal-line">
              <span className="text-green-400">category:</span>
              <Badge className="terminal-badge ml-2">{event.category}</Badge>
            </div>
            <div className="terminal-line">
              <span className="text-green-400">impact:</span>
              <Badge className="terminal-badge ml-2">
                {getImpactIcon(event.impact)} {event.impact}
              </Badge>
            </div>
          </div>

          {/* Location and Population */}
          {(event.location || event.population) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {event.location && (
                <div className="terminal-line">
                  <span className="text-green-400">location:</span>
                  <span className="text-green-400 ml-2 font-mono">
                    {event.location}
                  </span>
                </div>
              )}
              {event.population && (
                <div className="terminal-line">
                  <span className="text-green-400">population:</span>
                  <span className="text-green-400 ml-2 font-mono">
                    ~{event.population.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <>
            <Separator className="border-green-500/30" />
            <div className="p-4 space-y-3">
              {event.description && (
                <div>
                  <div className="terminal-line">
                    <span className="text-green-400">description:</span>
                  </div>
                  <div className="ml-4 mt-2">
                    <p className="text-green-400/80 font-mono text-sm leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </div>
              )}

              {event.characters && event.characters.length > 0 && (
                <div>
                  <div className="terminal-line">
                    <span className="text-green-400">characters:</span>
                  </div>
                  <div className="ml-4 mt-2 flex flex-wrap gap-1">
                    {event.characters.map((character, idx) => (
                      <Badge key={idx} className="terminal-badge">
                        {character}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {event.tags && event.tags.length > 0 && (
                <div>
                  <div className="terminal-line">
                    <span className="text-green-400">tags:</span>
                  </div>
                  <div className="ml-4 mt-2 flex flex-wrap gap-1">
                    {event.tags.map((tag, idx) => (
                      <Badge key={idx} className="terminal-badge">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
