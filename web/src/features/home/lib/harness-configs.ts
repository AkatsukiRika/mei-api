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
import type { SystemStatus } from '@/features/auth/types'
import type { PricingModel } from '@/features/pricing/types'

const FALLBACK_BASE_URL = 'https://api.example.com'
const FALLBACK_SITE_NAME = 'New API'

export const API_KEY_PLACEHOLDER = 'sk-your-api-key'

const FALLBACK_OPENCODE_MODELS: Record<string, { name: string }> = {
  'claude-sonnet-4-6': {
    name: 'Claude Sonnet 4.6',
  },
  'gpt-5.4': {
    name: 'GPT-5.4',
  },
}

const CHAT_ENDPOINT_TYPES = new Set([
  'openai',
  'openai-response',
  'anthropic',
  'gemini',
])

const NON_CHAT_ENDPOINT_TYPES = new Set([
  'image-generation',
  'embeddings',
  'jina-rerank',
  'openai-video',
  'deepseek-tools-search',
  'deepseek-tools-fetch',
])

const NON_CHAT_MODEL_NAME_PATTERN =
  /(^|[-_/.])(embedding|embeddings|text-embed|rerank|reranker|whisper|tts|moderation|transcribe|dall-e|gpt-image|imagen|flux|midjourney|suno|sora|kling|veo|seedream|jimeng|cogvideo|wanx|sdxl|stable-diffusion)([-_/.]|$|\d)/i

export function isChatPricingModel(model: PricingModel): boolean {
  const modelName = model.model_name?.trim()
  if (!modelName) {
    return false
  }

  if (
    Array.isArray(model.billing_plugin_variants) &&
    model.billing_plugin_variants.length > 0 &&
    !model.ordinary_pricing
  ) {
    return false
  }

  const endpoints = model.supported_endpoint_types
  if (Array.isArray(endpoints) && endpoints.length > 0) {
    if (endpoints.some((ep) => NON_CHAT_ENDPOINT_TYPES.has(ep))) {
      return false
    }
    if (!endpoints.some((ep) => CHAT_ENDPOINT_TYPES.has(ep))) {
      return false
    }
  }

  if (NON_CHAT_MODEL_NAME_PATTERN.test(modelName)) {
    return false
  }

  return true
}

export function extractChatModelIds(
  models: PricingModel[] | undefined
): string[] {
  if (!Array.isArray(models) || models.length === 0) {
    return []
  }

  const seen = new Set<string>()
  const result: string[] = []

  for (const model of models) {
    if (!isChatPricingModel(model)) {
      continue
    }
    const id = model.model_name.trim()
    if (!seen.has(id)) {
      seen.add(id)
      result.push(id)
    }
  }

  return result
}

function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/v1$/i, '')
    .replace(/\/+$/, '')
}

function getFirstEnabledApiInfoUrl(status: SystemStatus | null): string | null {
  if (!status) {
    return null
  }

  const enabled = status.api_info_enabled ?? status.data?.api_info_enabled
  if (enabled === false) {
    return null
  }

  const rawList = status.api_info ?? status.data?.api_info
  if (!Array.isArray(rawList)) {
    return null
  }

  for (const item of rawList) {
    if (
      item &&
      typeof item === 'object' &&
      'url' in item &&
      typeof item.url === 'string' &&
      item.url.trim().length > 0
    ) {
      return item.url
    }
  }

  return null
}

export function resolveSiteBaseUrl(status: SystemStatus | null): string {
  const apiInfoUrl = getFirstEnabledApiInfoUrl(status)
  if (apiInfoUrl) {
    return normalizeBaseUrl(apiInfoUrl)
  }

  const candidates = [status?.server_address, status?.data?.server_address]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return normalizeBaseUrl(candidate)
    }
  }

  if (typeof window !== 'undefined' && window.location.origin) {
    return normalizeBaseUrl(window.location.origin)
  }

  return FALLBACK_BASE_URL
}

export function resolveSiteName(status: SystemStatus | null): string {
  const candidates = [status?.system_name, status?.data?.system_name]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim()
    }
  }

  return FALLBACK_SITE_NAME
}

export function buildOpenCodeJsonConfig(
  baseUrl: string,
  siteName: string,
  modelIds?: string[]
): string {
  const validModelIds = (modelIds ?? [])
    .map((id) => id.trim())
    .filter((id) => id.length > 0)

  const modelsMap: Record<string, { name: string }> =
    validModelIds.length > 0
      ? Object.fromEntries(validModelIds.map((id) => [id, { name: id }]))
      : FALLBACK_OPENCODE_MODELS

  const defaultModelId =
    validModelIds[0] ?? Object.keys(FALLBACK_OPENCODE_MODELS)[0]

  return JSON.stringify(
    {
      $schema: 'https://opencode.ai/config.json',
      provider: {
        custom: {
          npm: '@ai-sdk/openai-compatible',
          name: siteName,
          options: {
            baseURL: `${baseUrl}/v1`,
            apiKey: '{env:NEW_API_KEY}',
          },
          models: modelsMap,
        },
      },
      model: `custom/${defaultModelId}`,
    },
    null,
    2
  )
}

export function buildOpenCodeShellSnippet(): string {
  return [`export NEW_API_KEY="${API_KEY_PLACEHOLDER}"`, 'opencode'].join('\n')
}

export function buildClaudeCodeSettingsConfig(baseUrl: string): string {
  return JSON.stringify(
    {
      env: {
        ANTHROPIC_BASE_URL: baseUrl,
        ANTHROPIC_AUTH_TOKEN: API_KEY_PLACEHOLDER,
      },
    },
    null,
    2
  )
}

export function buildClaudeCodeShellSnippet(baseUrl: string): string {
  return [
    `export ANTHROPIC_BASE_URL="${baseUrl}"`,
    `export ANTHROPIC_AUTH_TOKEN="${API_KEY_PLACEHOLDER}"`,
    'claude',
  ].join('\n')
}

function escapeTomlString(value: string): string {
  return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')
}

export function buildCodexTomlConfig(
  baseUrl: string,
  siteName: string
): string {
  return [
    'model_provider = "custom"',
    '',
    '[model_providers.custom]',
    `name = "${escapeTomlString(siteName)}"`,
    `base_url = "${escapeTomlString(`${baseUrl}/v1`)}"`,
    'wire_api = "responses"',
    'env_key = "NEW_API_KEY"',
  ].join('\n')
}

export function buildCodexShellSnippet(): string {
  return [`export NEW_API_KEY="${API_KEY_PLACEHOLDER}"`, 'codex'].join('\n')
}
