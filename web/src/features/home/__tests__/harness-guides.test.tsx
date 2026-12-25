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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { getPricing } from '@/features/pricing/api'
import type { PricingData, PricingModel } from '@/features/pricing/types'
import { STATUS_QUERY_KEY, type StatusData } from '@/lib/status-query'

import { CCSwitchRecommendation, CTA, HarnessGuides, Hero } from '../components'
import {
  buildClaudeCodeSettingsConfig,
  buildCodexTomlConfig,
  buildOpenCodeJsonConfig,
  resolveSiteBaseUrl,
  resolveSiteName,
} from '../lib/harness-configs'

vi.mock('@tanstack/react-router', () => ({
  Link: (
    props: AnchorHTMLAttributes<HTMLAnchorElement> & {
      to?: string
      children?: ReactNode
    }
  ) => (
    <a href={props.to} className={props.className}>
      {props.children}
    </a>
  ),
}))

vi.mock('@/features/pricing/api', () => ({
  getPricing: vi.fn(),
}))

const mockedGetPricing = vi.mocked(getPricing)

function createPricingModel(
  overrides: Partial<PricingModel> & { model_name: string }
): PricingModel {
  return {
    id: 1,
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
    supported_endpoint_types: ['openai'],
    ...overrides,
  }
}

function createPricingResponse(models: PricingModel[]): PricingData {
  return {
    success: true,
    data: models,
    vendors: [],
    group_ratio: {},
    usable_group: {},
    supported_endpoint: {},
    auto_groups: [],
  }
}

let client: QueryClient

beforeEach(() => {
  localStorage.clear()
  mockedGetPricing.mockReset()
  mockedGetPricing.mockResolvedValue(createPricingResponse([]))
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
})

afterEach(() => {
  cleanup()
  client.clear()
  localStorage.clear()
  vi.restoreAllMocks()
})

function renderHomeSections(options: {
  status?: StatusData
  isAuthenticated?: boolean
}) {
  if (options.status) {
    client.setQueryData(STATUS_QUERY_KEY, options.status)
  }

  return render(
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <main>
          <Hero isAuthenticated={options.isAuthenticated} />
          <HarnessGuides isAuthenticated={options.isAuthenticated} />
          <CCSwitchRecommendation isAuthenticated={options.isAuthenticated} />
          <CTA isAuthenticated={options.isAuthenticated} />
        </main>
      </TooltipProvider>
    </QueryClientProvider>
  )
}

describe('harness config builders', () => {
  it('prefers the first enabled console api_info URL and falls back to server_address then origin', () => {
    expect(
      resolveSiteBaseUrl({
        api_info_enabled: true,
        api_info: [
          {
            route: 'Primary',
            description: 'Main API route',
            url: ' https://edge.example.com/v1/ ',
            color: 'pink',
          },
          {
            route: 'Backup',
            description: 'Backup API route',
            url: 'https://backup.example.com',
            color: 'blue',
          },
        ],
        server_address: 'https://console.example.com',
      })
    ).toBe('https://edge.example.com')

    expect(
      resolveSiteBaseUrl({
        api_info_enabled: false,
        api_info: [
          {
            route: 'Disabled',
            description: 'Should not be used',
            url: 'https://disabled.example.com',
            color: 'pink',
          },
        ],
        server_address: ' https://mei.example.com/// ',
      })
    ).toBe('https://mei.example.com')

    expect(
      resolveSiteBaseUrl({
        api_info_enabled: true,
        api_info: [],
        data: { server_address: 'https://nested.example.com/' },
      })
    ).toBe('https://nested.example.com')

    expect(
      resolveSiteBaseUrl({
        api_info_enabled: true,
        api_info: [],
        server_address: '',
      })
    ).toBe(window.location.origin)
  })

  it('resolves the configured site name with a sensible fallback', () => {
    expect(resolveSiteName({ system_name: 'Maid Cafe API' })).toBe(
      'Maid Cafe API'
    )
    expect(resolveSiteName(null)).toBe('New API')
  })

  it('builds OpenCode, Claude Code, and Codex configs with exact endpoint formats', () => {
    const baseUrl = 'https://mei.example.com'

    const opencode = JSON.parse(
      buildOpenCodeJsonConfig(baseUrl, 'Mei API')
    ) as {
      provider: {
        custom: { npm: string; name: string; options: { baseURL: string } }
      }
    }
    expect(opencode.provider.custom.npm).toBe('@ai-sdk/openai-compatible')
    expect(opencode.provider.custom.name).toBe('Mei API')
    expect(opencode.provider.custom.options.baseURL).toBe(
      'https://mei.example.com/v1'
    )

    const claude = JSON.parse(buildClaudeCodeSettingsConfig(baseUrl)) as {
      env: { ANTHROPIC_BASE_URL: string; ANTHROPIC_AUTH_TOKEN: string }
    }
    expect(claude.env.ANTHROPIC_BASE_URL).toBe('https://mei.example.com')
    expect(claude.env.ANTHROPIC_AUTH_TOKEN).toBe('sk-your-api-key')

    const codex = buildCodexTomlConfig(baseUrl, 'Mei "Cafe" API')
    expect(codex).not.toContain('model = ')
    expect(codex).toContain('model_provider = "custom"')
    expect(codex).toContain('name = "Mei \\"Cafe\\" API"')
    expect(codex).toContain('base_url = "https://mei.example.com/v1"')
    expect(codex).toContain('wire_api = "responses"')
    expect(codex).toContain('env_key = "NEW_API_KEY"')
  })

  it('filters out non-chat models and populates opencode.json with the first chat model as default', () => {
    const enabledModels = [
      createPricingModel({
        model_name: 'claude-opus-4-6',
        supported_endpoint_types: ['anthropic', 'openai'],
      }),
      createPricingModel({
        model_name: 'gpt-5.4-codex',
        supported_endpoint_types: ['openai-response'],
      }),
      createPricingModel({
        model_name: 'gemini-2.5-pro',
        supported_endpoint_types: ['gemini', 'openai'],
      }),
      createPricingModel({
        model_name: 'gpt-image-1',
        supported_endpoint_types: ['image-generation', 'openai'],
      }),
      createPricingModel({
        model_name: 'text-embedding-3-large',
        supported_endpoint_types: ['openai'],
      }),
      createPricingModel({
        model_name: 'jina-reranker-v2-base-multilingual',
        supported_endpoint_types: ['jina-rerank'],
      }),
      createPricingModel({
        model_name: 'sora-2',
        supported_endpoint_types: ['openai-video'],
      }),
      createPricingModel({
        model_name: 'kling-v2',
        supported_endpoint_types: [],
        billing_plugin_variants: [
          {
            plugin_key: 'kling',
            plugin_name: 'Kling',
            billing_expr: '1',
            billing_usage_schema: {},
          },
        ],
        ordinary_pricing: false,
      }),
      createPricingModel({
        model_name: 'claude-opus-4-6',
        supported_endpoint_types: ['anthropic'],
      }),
    ]

    const opencode = JSON.parse(
      buildOpenCodeJsonConfig(
        'https://mei.example.com',
        'Mei API',
        createPricingResponse(enabledModels)
      )
    )
    expect(opencode.model).toBe('custom-anthropic/claude-opus-4-6')
    expect(opencode.provider['custom-anthropic']).toMatchObject({
      npm: '@ai-sdk/anthropic',
      options: {
        baseURL: 'https://mei.example.com/v1',
        apiKey: '{env:NEW_API_KEY}',
      },
    })
    expect(opencode.provider['custom-google']).toMatchObject({
      npm: '@ai-sdk/google',
      options: {
        baseURL: 'https://mei.example.com/v1beta',
        apiKey: '{env:NEW_API_KEY}',
      },
    })
    expect(Object.keys(opencode.provider['custom-anthropic'].models)).toEqual([
      'claude-opus-4-6',
    ])
    expect(Object.keys(opencode.provider['custom-google'].models)).toEqual([
      'gemini-2.5-pro',
    ])
    expect(Object.keys(opencode.provider.custom.models)).toEqual([
      'gpt-5.4-codex',
    ])
  })

  it('uses catalog limits before presets and preserves the ID of a vendor alias', () => {
    const pricing = createPricingResponse([
      createPricingModel({
        model_name: ' neon-alias ',
        vendor_id: -6,
        context_length: 64000,
        max_output_tokens: 4000,
      }),
      createPricingModel({ model_name: 'neon-alias' }),
      createPricingModel({
        model_name: 'gemini-4-carbon',
        max_output_tokens: 32768,
      }),
      createPricingModel({
        model_name: 'google/gemini-4-neon',
        context_length: -1,
        max_output_tokens: 0,
      }),
    ])
    pricing.vendors = [{ id: -6, name: 'Google' }]
    const config = JSON.parse(
      buildOpenCodeJsonConfig('https://mei.example.com', 'Mei API', pricing)
    )
    expect(config.model).toBe('custom-google/neon-alias')
    expect(Object.keys(config.provider)).toEqual(['custom-google'])
    const models = config.provider['custom-google'].models
    expect(models['neon-alias'].limit).toEqual({
      context: 64000,
      input: 64000,
      output: 4000,
    })
    expect(models['gemini-4-carbon'].limit).toMatchObject({
      context: 1048576,
      output: 32768,
    })
    expect(models['google/gemini-4-neon'].limit).toEqual({
      context: 1048576,
      input: 1048576,
      output: 65536,
    })
  })

  it('keeps third-party models on Chat Completions even when they accept other protocols', () => {
    const pricing = createPricingResponse([
      createPricingModel({
        model_name: 'deepseek-v4.1-flash',
        supported_endpoint_types: ['openai', 'anthropic'],
      }),
      createPricingModel({ model_name: 'kimi-k3.2-flash' }),
      createPricingModel({ model_name: 'gpt-6.3-astra' }),
      createPricingModel({ model_name: 'unknown', context_length: 4096 }),
    ])
    const config = JSON.parse(
      buildOpenCodeJsonConfig('https://mei.example.com', 'Mei API', pricing)
    )
    expect(Object.keys(config.provider)).toEqual(['custom'])
    const models = config.provider.custom.models
    expect(models['deepseek-v4.1-flash'].limit).toMatchObject({
      context: 1000000,
      output: 384000,
    })
    expect(models['kimi-k3.2-flash'].limit).toMatchObject({
      context: 1048576,
      output: 1048576,
    })
    expect(models['gpt-6.3-astra'].limit).toEqual({
      context: 1050000,
      input: 922000,
      output: 128000,
    })
    expect(models.unknown.limit).toEqual({
      context: 4096,
      input: 4096,
      output: 4096,
    })
  })
})

describe('home page harness guides layout and interactions', () => {
  it('renders OpenCode, Claude Code, Codex, CC Switch, and bottom CTA in order', () => {
    const { container } = renderHomeSections({
      status: {
        server_address: 'https://mei.example.com',
        system_name: 'Mei API',
      },
      isAuthenticated: false,
    })

    const opencodeEl = container.querySelector('#opencode')
    const claudeEl = container.querySelector('#claude-code')
    const codexEl = container.querySelector('#codex')
    const ccSwitchEl = container.querySelector('#cc-switch')

    expect(opencodeEl).toBeInTheDocument()
    expect(claudeEl).toBeInTheDocument()
    expect(codexEl).toBeInTheDocument()
    expect(ccSwitchEl).toBeInTheDocument()

    if (!opencodeEl || !claudeEl || !codexEl || !ccSwitchEl) {
      throw new Error('Expected all harness sections to be present')
    }

    expect(
      opencodeEl.compareDocumentPosition(claudeEl) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      claudeEl.compareDocumentPosition(codexEl) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      codexEl.compareDocumentPosition(ccSwitchEl) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('shows two setup steps for Claude Code and Codex and displays model guidance per tool', () => {
    const { container } = renderHomeSections({
      status: {
        server_address: 'https://mei.example.com',
        system_name: 'Mei API',
      },
      isAuthenticated: false,
    })

    const opencodeEl = container.querySelector('#opencode') as HTMLElement
    const claudeEl = container.querySelector('#claude-code') as HTMLElement
    const codexEl = container.querySelector('#codex') as HTMLElement

    expect(
      within(opencodeEl).getByText(
        'Supports all models available on this site.'
      )
    ).toBeVisible()

    expect(within(claudeEl).getAllByRole('listitem')).toHaveLength(2)
    expect(
      within(claudeEl).queryByText(/npm install -g @anthropic-ai\/claude-code/)
    ).not.toBeInTheDocument()
    expect(
      within(claudeEl).getByText('Recommended: Claude series models.')
    ).toBeVisible()
    expect(
      within(claudeEl).getByText(
        'Using GPT series models in Claude Code is not recommended due to compatibility issues.'
      )
    ).toBeVisible()

    expect(within(codexEl).getAllByRole('listitem')).toHaveLength(2)
    expect(
      within(codexEl).queryByText(/npm install -g @openai\/codex/)
    ).not.toBeInTheDocument()
    expect(
      within(codexEl).getByText('Recommended: GPT series models.')
    ).toBeVisible()
  })

  it('switches to shell env tab in Claude Code guide and copies the snippet', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText')

    const { container } = renderHomeSections({
      status: {
        api_info_enabled: true,
        api_info: [
          {
            route: 'Main',
            description: 'Primary endpoint',
            url: 'https://api.mei.example.com',
            color: 'pink',
          },
        ],
        server_address: 'https://console.mei.example.com',
        system_name: 'Mei API',
      },
      isAuthenticated: false,
    })

    const claudeSection = container.querySelector('#claude-code') as HTMLElement
    expect(claudeSection).toBeInTheDocument()

    await user.click(
      within(claudeSection).getByRole('tab', { name: 'Shell Env' })
    )

    expect(
      within(claudeSection).getByText(
        /export ANTHROPIC_BASE_URL="https:\/\/api\.mei\.example\.com"/
      )
    ).toBeVisible()

    await user.click(
      within(claudeSection).getByRole('button', { name: 'Copy terminal' })
    )

    expect(writeText).toHaveBeenCalledWith(
      [
        'export ANTHROPIC_BASE_URL="https://api.mei.example.com"',
        'export ANTHROPIC_AUTH_TOKEN="sk-your-api-key"',
        'claude',
      ].join('\n')
    )
  })

  it('keeps both Get Started and View Pricing buttons in the bottom CTA regardless of auth state', () => {
    const { rerender } = render(
      <QueryClientProvider client={client}>
        <TooltipProvider>
          <CTA isAuthenticated={false} />
        </TooltipProvider>
      </QueryClientProvider>
    )

    expect(screen.getByRole('link', { name: 'Get Started' })).toHaveAttribute(
      'href',
      '/sign-up'
    )
    expect(screen.getByRole('link', { name: 'View Pricing' })).toHaveAttribute(
      'href',
      '/pricing'
    )

    rerender(
      <QueryClientProvider client={client}>
        <TooltipProvider>
          <CTA isAuthenticated />
        </TooltipProvider>
      </QueryClientProvider>
    )

    expect(screen.getByRole('link', { name: 'Get Started' })).toHaveAttribute(
      'href',
      '/keys'
    )
    expect(screen.getByRole('link', { name: 'View Pricing' })).toHaveAttribute(
      'href',
      '/pricing'
    )
  })

  it('loads enabled chat models from /api/pricing into the scrollable OpenCode snippet', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText')
    mockedGetPricing.mockResolvedValue(
      createPricingResponse([
        createPricingModel({
          model_name: 'deepseek-r1',
          context_length: 131072,
          max_output_tokens: 16384,
          supported_endpoint_types: ['openai'],
        }),
        createPricingModel({
          model_name: 'claude-sonnet-4-5',
          supported_endpoint_types: ['anthropic', 'openai'],
        }),
        createPricingModel({
          model_name: 'dall-e-3',
          supported_endpoint_types: ['image-generation', 'openai'],
        }),
      ])
    )

    const { container } = renderHomeSections({
      status: {
        server_address: 'https://mei.example.com',
        system_name: 'Mei API',
      },
      isAuthenticated: false,
    })

    const opencodeSection = container.querySelector('#opencode') as HTMLElement
    await waitFor(() => {
      expect(opencodeSection).toHaveTextContent('"model": "custom/deepseek-r1"')
    })
    expect(opencodeSection).toHaveTextContent('"claude-sonnet-4-5"')
    expect(opencodeSection).toHaveTextContent('@ai-sdk/anthropic')
    expect(opencodeSection).toHaveTextContent('"context": 131072')
    expect(opencodeSection).toHaveTextContent('"output": 16384')
    expect(opencodeSection).not.toHaveTextContent('"dall-e-3"')

    const pre = opencodeSection.querySelector('pre')
    expect(pre).toHaveClass('max-h-96', 'overflow-auto')
    await user.click(
      within(opencodeSection).getByRole('button', {
        name: /Copy .*opencode\.json$/,
      })
    )
    expect(writeText).toHaveBeenCalledWith(pre?.textContent)
  })

  it('falls back to placeholder models without requesting /api/pricing when pricing requires auth for guests', () => {
    const { container } = renderHomeSections({
      status: {
        server_address: 'https://mei.example.com',
        system_name: 'Mei API',
        HeaderNavModules: JSON.stringify({
          pricing: { enabled: true, requireAuth: true },
        }),
      },
      isAuthenticated: false,
    })

    expect(mockedGetPricing).not.toHaveBeenCalled()
    const opencodeSection = container.querySelector('#opencode') as HTMLElement
    expect(opencodeSection).toHaveTextContent(
      '"model": "custom-anthropic/claude-sonnet-4-6"'
    )
  })
})
