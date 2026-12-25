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
import type { PricingData, PricingModel } from '@/features/pricing/types'

import { type OpenCodeLimit, resolveOpenCodeLimit } from './opencode-limits'

const FALLBACK_BASE_URL = 'https://api.example.com'
const FALLBACK_SITE_NAME = 'New API'

export const API_KEY_PLACEHOLDER = 'sk-your-api-key'

type OpenCodeModel = Pick<
  PricingModel,
  | 'model_name'
  | 'vendor_name'
  | 'vendor_id'
  | 'context_length'
  | 'max_output_tokens'
>

const FALLBACK_OPENCODE_MODELS: OpenCodeModel[] = [
  { model_name: 'claude-sonnet-4-6' },
  { model_name: 'gpt-5.4' },
]

const OPENCODE_PROVIDERS = {
  'custom-anthropic': {
    npm: '@ai-sdk/anthropic',
    suffix: 'Anthropic',
    path: '/v1',
  },
  'custom-google': { npm: '@ai-sdk/google', suffix: 'Google', path: '/v1beta' },
  custom: { npm: '@ai-sdk/openai-compatible', suffix: '', path: '/v1' },
}

type OpenCodeProvider = keyof typeof OPENCODE_PROVIDERS

interface OpenCodeProviderConfig {
  npm: string
  name: string
  options: { baseURL: string; apiKey: string }
  models: Record<string, { name: string; limit: OpenCodeLimit }>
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
  pricing?: PricingData
): string {
  const models = Array.isArray(pricing?.data)
    ? pricing.data.filter(isChatPricingModel)
    : []
  const vendors = new Map(
    pricing?.vendors?.map((vendor) => [vendor.id, vendor.name])
  )
  const seen = new Set<string>()
  const provider: Partial<Record<OpenCodeProvider, OpenCodeProviderConfig>> = {}
  let defaultModel = ''

  for (const model of models.length ? models : FALLBACK_OPENCODE_MODELS) {
    const id = model.model_name.trim()
    if (seen.has(id)) continue
    seen.add(id)

    const name = id
      .slice(id.lastIndexOf('/') + 1)
      .toLowerCase()
      .replace(/^(anthropic|google)\./, '')
    const vendorName =
      model.vendor_name ||
      (model.vendor_id != null ? vendors.get(model.vendor_id) : undefined)
    const vendor = vendorName?.trim().toLowerCase()
    let key: OpenCodeProvider = 'custom'
    if (vendor === 'anthropic' || name.startsWith('claude-')) {
      key = 'custom-anthropic'
    } else if (vendor === 'google' || name.startsWith('gemini-')) {
      key = 'custom-google'
    }

    const spec = OPENCODE_PROVIDERS[key]
    const group = (provider[key] ??= {
      npm: spec.npm,
      name: spec.suffix ? `${siteName} (${spec.suffix})` : siteName,
      options: {
        baseURL: `${baseUrl}${spec.path}`,
        apiKey: '{env:NEW_API_KEY}',
      },
      models: Object.create(null),
    })
    group.models[id] = { name: id, limit: resolveOpenCodeLimit(model, name) }
    defaultModel ||= `${key}/${id}`
  }

  return JSON.stringify(
    {
      $schema: 'https://opencode.ai/config.json',
      provider,
      model: defaultModel,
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
