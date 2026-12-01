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
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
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

let client: QueryClient

beforeEach(() => {
  localStorage.clear()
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
    expect(codex).toContain('name = "Mei \\"Cafe\\" API"')
    expect(codex).toContain('base_url = "https://mei.example.com/v1"')
    expect(codex).toContain('wire_api = "responses"')
    expect(codex).toContain('env_key = "NEW_API_KEY"')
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
})
