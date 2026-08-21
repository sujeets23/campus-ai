import { aiService, type ToolExecutionResult } from '@/services/aiService'
import type { AuthUser } from '@/types'

export type { ToolExecutionResult }

/**
 * Executes a verified, parameter-safe tool using authenticated Supabase queries.
 */
export async function executeCampusAITool(query: string, user: AuthUser | null): Promise<ToolExecutionResult | null> {
  return aiService.executeAITool(query, user)
}
