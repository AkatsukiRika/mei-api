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

const FALLBACK_BASE_URL = 'https://api.example.com'
const FALLBACK_SITE_NAME = 'New API'

export const API_KEY_PLACEHOLDER = 'sk-your-api-key'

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
  siteName: string
): string {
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
          models: {
            'claude-sonnet-4-6': {
              name: 'Claude Sonnet 4.6',
            },
            'gpt-5.4': {
              name: 'GPT-5.4',
            },
          },
        },
      },
      model: 'custom/claude-sonnet-4-6',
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
    'model = "gpt-5.4"',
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
