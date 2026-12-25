/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import type { PricingModel } from '@/features/pricing/types'

export interface OpenCodeLimit {
  context: number
  input?: number
  output: number
}

// Local snapshot of https://models.dev/api.json. Prefer the model author's
// limits, then OpenCode / OpenCode Go when there is no first-party entry.
const claude = { context: 1_000_000, output: 128_000 }
const gemini = { context: 1_048_576, output: 65_536 }
const gpt = { context: 1_050_000, input: 922_000, output: 128_000 }
const kimi = { context: 1_048_576, output: 1_048_576 }
const MODEL_LIMITS = new Map<string, OpenCodeLimit>([
  ['claude-fable-5-2', claude],
  ['claude-haiku-5-5', claude],
  ['claude-opus-4-6', claude],
  ['claude-opus-5-5', claude],
  ['claude-opus-5-6', claude],
  ['claude-sonnet-4-5', { context: 1_000_000, output: 64_000 }],
  ['claude-sonnet-4-6', claude],
  ['claude-sonnet-5-5', claude],
  ['claude-sonnet-5-6', claude],
  ['deepseek-v4.1-flash', { context: 1_000_000, output: 384_000 }],
  ['gemini-2.5-flash', gemini],
  ['gemini-2.5-pro', gemini],
  ['gemini-4-carbon', gemini],
  ['gemini-4-hydrogen', gemini],
  ['gemini-4-neon', gemini],
  ['gemini-helium', gemini],
  ['glm-5.4', { context: 1_000_000, output: 131_072 }],
  ['gpt-5.4', gpt],
  ['gpt-6.1-terra', gpt],
  ['gpt-6.2-astra', gpt],
  ['gpt-6.2-sol', gpt],
  ['gpt-6.3-astra', gpt],
  ['grok-4.6', { context: 500_000, output: 500_000 }],
  ['grok-4.7', { context: 500_000, output: 500_000 }],
  ['kimi-k3.1-pro', kimi],
  ['kimi-k3.2-flash', kimi],
  ['minimax-m4', { context: 1_000_000, output: 262_144 }],
  ['qwen4-max', { context: 1_000_000, output: 262_144 }],
])

export function resolveOpenCodeLimit(
  model: Pick<PricingModel, 'context_length' | 'max_output_tokens'>,
  name: string
): OpenCodeLimit {
  const preset = MODEL_LIMITS.get(name)
  const context = model.context_length
  const output = model.max_output_tokens
  // Unknown models still need an explicit budget for OpenCode compaction.
  const contextLimit =
    context && Number.isSafeInteger(context) && context > 0
      ? context
      : (preset?.context ?? 128_000)
  const maxOutput =
    output && Number.isSafeInteger(output) && output > 0
      ? output
      : (preset?.output ?? 8192)
  return {
    context: contextLimit,
    input: Math.min(contextLimit, preset?.input ?? contextLimit),
    output: Math.min(contextLimit, maxOutput),
  }
}
