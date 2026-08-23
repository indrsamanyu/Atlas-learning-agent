import { Resource } from '@prisma/client';

/**
 * Contract for AI-powered features.
 *
 * This interface defines the shape future AI providers must implement.
 * Swap in a real implementation (OpenAI, Gemini, Claude, etc.) without
 * touching any routes, controllers, or services.
 */
export interface AIService {
  /** Generate a plain-text summary of a saved resource. */
  summarize(resourceId: string): Promise<string>;

  /** Suggest tag names to apply to a resource based on its content/metadata. */
  suggestTags(resourceId: string): Promise<string[]>;

  /** Suggest workspace names that a resource might belong to. */
  suggestWorkspaces(resourceId: string, userId: string): Promise<string[]>;

  /** Semantic/vector search across a user's resources. */
  semanticSearch(query: string, userId: string): Promise<Resource[]>;
}

/**
 * Stub implementation — returns safe no-ops until a real AI provider is configured.
 * Replace this object with a concrete implementation when adding AI features.
 */
export const aiService: AIService = {
  async summarize(_resourceId: string): Promise<string> {
    throw new Error('AI summarization is not configured. Add an AI provider implementation.');
  },

  async suggestTags(_resourceId: string): Promise<string[]> {
    return [];
  },

  async suggestWorkspaces(_resourceId: string, _userId: string): Promise<string[]> {
    return [];
  },

  async semanticSearch(_query: string, _userId: string): Promise<Resource[]> {
    return [];
  },
};
