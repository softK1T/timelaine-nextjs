import OpenAI from "openai";
import {
  TimelineEvent,
  TimelineSettings,
  RealityLevel,
  BrutalityLevel,
  EventCategory,
  EventImpact,
} from "@/types";
import { generateEventId } from "@/lib/utils";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Check if API key is available
if (!process.env.OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY is not set in environment variables");
}

// In-memory storage for timelines (in production, use a database)
const timelines = new Map<string, unknown>();

export class AIService {
  private static instance: AIService;

  private constructor() {}

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  async generateTimeline(
    startingEvent: string,
    settings: TimelineSettings
  ): Promise<TimelineEvent[]> {
    try {
      console.log("Starting timeline generation with GPT-4.1 nano...");
      console.log("API Key available:", !!process.env.OPENAI_API_KEY);

      const prompt = this.buildPrompt(startingEvent, settings, false);
      console.log("Prompt built, length:", prompt.length);

      // Calculate max_tokens based on settings
      const maxTokens = this.calculateMaxTokens(settings);
      console.log(
        `Calculated max_tokens: ${maxTokens} (events: ${settings.maxEventsPerRequest}, details: ${settings.includeDetails})`
      );

      console.log("Making API call to OpenAI...");
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-nano",
        messages: [
          {
            role: "system",
            content:
              "You are a geopolitical analyst specializing in realistic future event prediction. Base all predictions on current geopolitical, economic, and military realities. Think like a real analyst: forecast what would most likely occur next. CRITICAL LANGUAGE REQUIREMENT: Always respond in the exact same language as the user's query. Use precise dates, specific locations, and detailed descriptions. FOLLOW THE BRUTALITY LEVEL SETTING EXACTLY.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: maxTokens,
      });
      console.log("GPT-4.1 nano call successful");

      console.log("API call completed, response received");
      console.log("Response structure:", {
        choices: completion.choices?.length,
        firstChoice: completion.choices?.[0]?.message?.content?.substring(
          0,
          100
        ),
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        console.error("No content in response:", completion);
        throw new Error("No response from AI service");
      }

      console.log("Parsing timeline response...");
      return this.parseTimelineResponse(response, settings);
    } catch (error) {
      console.error("Error generating timeline:", error);
      console.error("Error details:", {
        name: (error as Error)?.name,
        message: (error as Error)?.message,
        status: (error as { status?: unknown })?.status,
        code: (error as { code?: unknown })?.code,
      });
      if (error instanceof Error) {
        throw new Error(`Failed to generate timeline: ${error.message}`);
      }
      throw new Error("Failed to generate timeline");
    }
  }

  async continueTimeline(
    timelineId: string,
    settings: TimelineSettings
  ): Promise<TimelineEvent[]> {
    try {
      const existingTimeline = timelines.get(timelineId) as
        | {
            events: TimelineEvent[];
            startingEvent: string;
            title?: string;
            description?: string;
            settings?: TimelineSettings;
            metadata?: {
              totalEvents: number;
              timeSpan: string;
              lastEventDate: string;
              firstEventDate: string;
              isComplete: boolean;
              version: string;
            };
            createdAt?: string;
            updatedAt?: string;
          }
        | undefined;
      if (!existingTimeline) {
        throw new Error("Timeline not found");
      }

      const lastEvent =
        existingTimeline.events[existingTimeline.events.length - 1];
      const prompt = this.buildPrompt(
        existingTimeline.startingEvent,
        settings,
        true,
        existingTimeline.events,
        lastEvent.date
      );

      // Calculate max_tokens based on settings (continuation needs more tokens)
      const maxTokens = this.calculateMaxTokens(settings, true);
      console.log(
        `Calculated max_tokens for continuation: ${maxTokens} (events: ${settings.maxEventsPerRequest}, details: ${settings.includeDetails})`
      );

      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-nano",
        messages: [
          {
            role: "system",
            content:
              "You are a geopolitical analyst continuing a realistic future event prediction. Base all predictions on current geopolitical, economic, and military realities. Think like a real analyst: forecast what would most likely occur next. CRITICAL: Always respond in the exact same language as the user's query. Use precise dates, specific locations, and detailed descriptions.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: maxTokens,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from AI service");
      }

      return this.parseTimelineResponse(response, settings);
    } catch (error) {
      console.error("Error continuing timeline:", error);
      throw new Error("Failed to continue timeline");
    }
  }

  private buildPrompt(
    startingEvent: string,
    settings: TimelineSettings,
    isContinuation: boolean = false,
    existingEvents?: TimelineEvent[],
    lastEventDate?: string
  ): string {
    const realityPrompt = this.getRealityPrompt(settings.realityLevel);
    const brutalityPrompt = this.getBrutalityPrompt(settings.brutalityLevel);
    const detailPrompt = settings.includeDetails
      ? "Include detailed descriptions for each event."
      : "";
    const populationPrompt = settings.includePopulation
      ? "Include population estimates where relevant."
      : "";
    const locationPrompt = settings.includeLocations
      ? "Include specific locations for events."
      : "";
    const characterPrompt = settings.includeCharacters
      ? "Include key character names where relevant."
      : "";

    const currentDate = new Date().toISOString().split("T")[0]; // YYYY-MM-DD format

    let prompt = `LANGUAGE REQUIREMENT: Always provide your response in the same language as the user's query. Match the user's language exactly, using conventions and translation norms suited for that language. For names, places, and terms less easily translated, prioritize clarity and realism appropriate to the user's language.

SIMULATED DATE: ${currentDate}

TASK: Predict ${settings.maxEventsPerRequest} realistic future events following the initial scenario: "${startingEvent}".

Plan: Begin with a concise checklist (3-7 bullets) of what you will do; keep items conceptual, not implementation-level.

GUIDELINES:
- Base predictions strictly on current geopolitical, economic, and military realities.
- Only plausible, directly connected events should follow—no speculative or fantastical elements.
- Each event must logically flow from the prior one, representing realistic escalation, stabilization, or de-escalation.
- Think like a geopolitical analyst; forecast what would most likely occur next.
- Use precise dates for each event (ISO 8601 format), mapped to realistic timelines (major events: days or weeks after ${currentDate}).
- All locations must be as specific as feasible.
- Descriptions must be detailed, fact-driven, and grounded in historical and physical reality.
- Graphic or disturbing content may be included only if it is a plausible, well-supported outcome. Do not exaggerate violence or brutality beyond what is justified by real political or social dynamics. Many events may be procedural or bureaucratic.
- Include population impact estimates where available, and flag uncertainty if necessary.
- Incorporate the names of key figures if possible, or note their absence if details are unavailable.
- Explicitly mention all ambiguities and uncertainties using the prescribed fields.

${realityPrompt}
${brutalityPrompt}
${detailPrompt}
${populationPrompt}
${locationPrompt}
${characterPrompt}

OUTPUT:
Return a JSON array of exactly ${settings.maxEventsPerRequest} event objects using the schema:
- "date": ISO 8601 formatted date
- "location": string (detailed, specific)
- "description": string (clear, realistic narrative of the event)
- "population_impact": integer estimate, or null if unavailable
- "character_names": array of strings (notable individuals involved), or empty if unknown
- "uncertainties": array of strings describing ambiguities or missing details

Checklist:
1. Analyze the initial scenario and geopolitical context.
2. Identify logical immediate consequences.
3. Forecast sequential, interconnected events.
4. Assign dates, locations, and describe each event factually.
5. Specify population impact, character names, and uncertainties.

Provide output only as a JSON array of ${settings.maxEventsPerRequest} event objects. Omit all other content such as internal reasoning or metadata.`;

    if (isContinuation && existingEvents && lastEventDate) {
      prompt += `\n\nThis is a continuation. Previous events:\n${existingEvents.map((e) => `${e.date}: ${e.title}`).join("\n")}\n\nContinue from ${lastEventDate} with ${settings.maxEventsPerRequest} new events, making them even darker and more disturbing.`;
    }

    prompt += `

CRITICAL: Format the response as a VALID JSON array with this EXACT structure. Do not include any text before or after the JSON:

[
  {
    "emoji": "🏛️",
    "date": "YYYY-MM-DD",
    "title": "Event title",
    "description": "Detailed description",
    "category": "political",
    "impact": "moderate",
    "location": "Specific location",
    "population_impact": 1000000,
    "character_names": ["Character", "names"],
    "uncertainties": ["uncertainty1", "uncertainty2"],
    "tags": ["tag1", "tag2"]
  }
]

IMPORTANT: 
- Start with [ and end with ]
- Use double quotes for all strings
- No trailing commas
- No text before or after the JSON array
- Ensure all JSON is properly escaped
- Use ISO 8601 date format (YYYY-MM-DD)
- Include all required fields: emoji, date, title, description, category, impact, location, population_impact, character_names, uncertainties, tags
- Use population_impact (integer) for population data
- Use character_names (array) for character data`;

    return prompt;
  }

  private getRealityPrompt(realityLevel: RealityLevel): string {
    switch (realityLevel) {
      case RealityLevel.REALISTIC:
        return "Create events that are historically plausible and grounded in real-world physics and social dynamics.";
      case RealityLevel.UNREALISTIC:
        return "Create events that are interesting but not bound by strict historical accuracy.";
      case RealityLevel.FANTASY:
        return "Create events involving magical elements, mythical creatures, and supernatural phenomena.";
      case RealityLevel.SCI_FI:
        return "Create events involving advanced technology, space exploration, and futuristic concepts.";
      default:
        return "Create realistic alternative history events.";
    }
  }

  private getBrutalityPrompt(brutalityLevel: BrutalityLevel): string {
    switch (brutalityLevel) {
      case BrutalityLevel.SAFE:
        return "Keep all content family-friendly and appropriate for all audiences.";
      case BrutalityLevel.LIGHT:
        return "Include mild conflict and drama but avoid graphic violence.";
      case BrutalityLevel.MODERATE:
        return "Include realistic conflict and consequences but avoid excessive gore.";
      case BrutalityLevel.BRUTAL:
        return "CRITICAL: Include realistic violence, harsh consequences, and disturbing psychological elements. Show the dark side of human nature.";
      case BrutalityLevel.EXTREME:
        return "CRITICAL: Include graphic violence, extreme psychological horror, mass casualties, torture, genocide, and the most disturbing content possible. Make each event more horrifying and brutal than the last. Show the absolute worst of human nature and technology gone wrong.";
      default:
        return "Keep content appropriate for general audiences.";
    }
  }

  private calculateMaxTokens(
    settings: TimelineSettings,
    isContinuation: boolean = false
  ): number {
    // Base tokens per event
    let baseTokensPerEvent = 200; // Basic event structure (date, title, category, impact, location, characters, tags)

    // Add tokens for description if enabled
    if (settings.includeDetails) {
      baseTokensPerEvent += 300; // Detailed description adds significant tokens
    }

    // Add tokens for population if enabled
    if (settings.includePopulation) {
      baseTokensPerEvent += 50; // Population estimate
    }

    // Add tokens for locations if enabled
    if (settings.includeLocations) {
      baseTokensPerEvent += 100; // Detailed location
    }

    // Add tokens for characters if enabled
    if (settings.includeCharacters) {
      baseTokensPerEvent += 100; // Character names array
    }

    // Calculate total tokens needed for all events
    let totalTokens = baseTokensPerEvent * settings.maxEventsPerRequest;

    // Add buffer for JSON structure and formatting
    totalTokens += 500; // JSON array brackets, commas, quotes, etc.

    // Add extra tokens for continuation (more context to process)
    if (isContinuation) {
      totalTokens += 1000; // Additional context from previous events
    }

    // Add safety buffer (20% extra)
    totalTokens = Math.ceil(totalTokens * 1.2);

    // Ensure minimum and maximum limits
    const minTokens = 1000;
    const maxTokens = 12000; // Increased limit for better reliability

    return Math.max(minTokens, Math.min(maxTokens, totalTokens));
  }

  private parseTimelineResponse(
    response: string,
    settings: TimelineSettings
  ): TimelineEvent[] {
    try {
      console.log("Raw AI response:", response.substring(0, 500));

      // Clean the response to extract JSON - be more flexible
      let jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        // Try to find JSON without brackets
        jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          // Wrap single object in array
          jsonMatch[0] = `[${jsonMatch[0]}]`;
        } else {
          throw new Error("No JSON found in response");
        }
      }

      // Clean up common JSON issues
      let jsonString = jsonMatch[0]
        .replace(/,\s*}/g, "}") // Remove trailing commas
        .replace(/,\s*]/g, "]") // Remove trailing commas in arrays
        .replace(/\n/g, " ") // Remove newlines
        .replace(/\r/g, " ") // Remove carriage returns
        .replace(/\t/g, " ") // Remove tabs
        .replace(/\s+/g, " ") // Normalize whitespace
        .trim();

      console.log("Cleaned JSON string:", jsonString.substring(0, 300));

      // Enhanced truncation detection and fixing
      if (
        jsonString.endsWith('"') ||
        jsonString.endsWith(",") ||
        jsonString.endsWith("{") ||
        jsonString.endsWith('"') ||
        !jsonString.endsWith("]")
      ) {
        console.log("Detected truncated JSON, attempting to fix...");

        // Find the last complete object
        const lastCompleteObject = jsonString.lastIndexOf("},");
        if (lastCompleteObject !== -1) {
          jsonString = jsonString.substring(0, lastCompleteObject + 1) + "]";
          console.log("Fixed truncated JSON by removing incomplete object");
        } else {
          // Try to find any complete object and close it properly
          const lastBrace = jsonString.lastIndexOf("}");
          if (lastBrace !== -1) {
            jsonString = jsonString.substring(0, lastBrace + 1) + "]";
            console.log("Fixed truncated JSON by closing last object");
          } else {
            // If no complete objects found, try to close the current object
            jsonString = jsonString.replace(/,\s*$/, "") + "}]";
            console.log("Attempted to close incomplete JSON");
          }
        }
      }

      console.log("Final JSON string:", jsonString.substring(0, 500));

      const eventsData = JSON.parse(jsonString) as Array<{
        emoji?: string;
        date: string;
        title: string;
        description?: string;
        population_impact?: number;
        population?: number;
        category?: string;
        impact?: string;
        location?: string;
        character_names?: string[];
        characters?: string[];
        tags?: string[];
      }>;

      return eventsData.map((eventData) => ({
        id: generateEventId(),
        emoji: eventData.emoji || "📅",
        date: eventData.date,
        title: eventData.title,
        description: eventData.description,
        population: settings.includePopulation
          ? eventData.population_impact || eventData.population
          : undefined,
        category: this.validateCategory(eventData.category || "political"),
        impact: this.validateImpact(eventData.impact || "moderate"),
        location: settings.includeLocations ? eventData.location : undefined,
        characters: settings.includeCharacters
          ? eventData.character_names || eventData.characters
          : undefined,
        tags: eventData.tags || [],
      }));
    } catch (error) {
      console.error("Error parsing timeline response:", error);
      console.error(
        "Response that failed to parse:",
        response.substring(0, 1000)
      );
      // Return fallback events if parsing fails
      return this.generateFallbackEvents(settings.maxEventsPerRequest);
    }
  }

  private validateCategory(category: string): EventCategory {
    const validCategories = Object.values(EventCategory);
    return validCategories.includes(category as EventCategory)
      ? (category as EventCategory)
      : EventCategory.POLITICAL;
  }

  private validateImpact(impact: string): EventImpact {
    const validImpacts = Object.values(EventImpact);
    return validImpacts.includes(impact as EventImpact)
      ? (impact as EventImpact)
      : EventImpact.MODERATE;
  }

  private generateFallbackEvents(count: number): TimelineEvent[] {
    const events: TimelineEvent[] = [];
    const baseDate = new Date();

    for (let i = 0; i < count; i++) {
      const eventDate = new Date(baseDate);
      eventDate.setFullYear(baseDate.getFullYear() + i + 1);

      events.push({
        id: generateEventId(),
        emoji: "📅",
        date: eventDate.toISOString().split("T")[0],
        title: `Alternative History Event ${i + 1}`,
        category: EventCategory.POLITICAL,
        impact: EventImpact.MODERATE,
        tags: [],
      });
    }

    return events;
  }

  // Storage methods (in production, use a database)
  saveTimeline(timeline: {
    id: string;
    events: TimelineEvent[];
    startingEvent: string;
    title?: string;
    description?: string;
    settings?: TimelineSettings;
    metadata?: {
      totalEvents: number;
      timeSpan: string;
      lastEventDate: string;
      firstEventDate: string;
      isComplete: boolean;
      version: string;
    };
    createdAt?: string;
    updatedAt?: string;
  }): void {
    timelines.set(timeline.id, timeline);
  }

  getTimeline(timelineId: string):
    | {
        events: TimelineEvent[];
        startingEvent: string;
        title?: string;
        description?: string;
        settings?: TimelineSettings;
        metadata?: {
          totalEvents: number;
          timeSpan: string;
          lastEventDate: string;
          firstEventDate: string;
          isComplete: boolean;
          version: string;
        };
        createdAt?: string;
        updatedAt?: string;
      }
    | undefined {
    return timelines.get(timelineId) as
      | {
          events: TimelineEvent[];
          startingEvent: string;
          title?: string;
          description?: string;
          settings?: TimelineSettings;
          metadata?: {
            totalEvents: number;
            timeSpan: string;
            lastEventDate: string;
            firstEventDate: string;
            isComplete: boolean;
            version: string;
          };
          createdAt?: string;
          updatedAt?: string;
        }
      | undefined;
  }

  getAllTimelines(): unknown[] {
    return Array.from(timelines.values());
  }

  deleteTimeline(timelineId: string): boolean {
    return timelines.delete(timelineId);
  }
}

export const aiService = AIService.getInstance();
