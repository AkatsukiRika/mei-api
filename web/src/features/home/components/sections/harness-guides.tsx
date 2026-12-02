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
import { ClaudeCode, Codex, OpenCode } from '@lobehub/icons'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { type ReactNode, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { CopyButton } from '@/components/copy-button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getPricing } from '@/features/pricing/api'
import { useStatus } from '@/hooks/use-status'
import { getModuleAccessFromStatus } from '@/lib/nav-modules'
import { requireServerSuccess } from '@/lib/server-error-message'

import {
  buildClaudeCodeSettingsConfig,
  buildClaudeCodeShellSnippet,
  buildCodexShellSnippet,
  buildCodexTomlConfig,
  buildOpenCodeJsonConfig,
  buildOpenCodeShellSnippet,
  extractChatModelIds,
  resolveSiteBaseUrl,
  resolveSiteName,
} from '../../lib/harness-configs'
import { ConfigSnippet } from '../config-snippet'

interface HarnessGuidesProps {
  className?: string
  isAuthenticated?: boolean
}

interface GuideTabItem {
  id: string
  label: string
  filename: string
  language: string
  code: string
}

interface HarnessGuideItem {
  id: string
  stepNumber: string
  name: string
  protocol: string
  endpoint: string
  summary: string
  icon: ReactNode
  steps: { id: string; text: string }[]
  modelGuidance: {
    summary: string
    warning?: string
  }
  note: string
  tabs: GuideTabItem[]
}

export function HarnessGuides(props: HarnessGuidesProps) {
  const { t } = useTranslation()
  const { status } = useStatus()

  const baseUrl = useMemo(() => resolveSiteBaseUrl(status), [status])
  const siteName = useMemo(() => resolveSiteName(status), [status])

  const pricingAccess = useMemo(
    () => getModuleAccessFromStatus(status, 'pricing'),
    [status]
  )
  const canFetchPricing =
    pricingAccess.enabled &&
    (!pricingAccess.requireAuth || Boolean(props.isAuthenticated))

  const { data: pricingData } = useQuery({
    queryKey: ['pricing'],
    queryFn: async () => requireServerSuccess(await getPricing()),
    enabled: canFetchPricing,
    staleTime: 5 * 60 * 1000,
    retry: false,
    meta: { errorToast: false },
  })

  const enabledChatModelIds = useMemo(
    () => extractChatModelIds(pricingData?.data),
    [pricingData?.data]
  )

  const guides = useMemo<HarnessGuideItem[]>(
    () => [
      {
        id: 'opencode',
        stepNumber: '01',
        name: 'OpenCode',
        protocol: t('OpenAI Compatible'),
        endpoint: `${baseUrl}/v1`,
        summary: t(
          'Add this site as a custom OpenAI-compatible provider in opencode.json, then switch models directly inside the OpenCode TUI.'
        ),
        icon: <OpenCode size={22} className='text-foreground shrink-0' />,
        steps: [
          {
            id: 'opencode-step-1',
            text: t(
              'Create or edit ~/.config/opencode/opencode.json (or opencode.json in your project root).'
            ),
          },
          {
            id: 'opencode-step-2',
            text: t(
              'Copy the opencode.json configuration on the right and paste it into your config file (available models are pre-filled for you).'
            ),
          },
          {
            id: 'opencode-step-3',
            text: t(
              'Export NEW_API_KEY in your shell (or run /connect inside OpenCode), then launch opencode.'
            ),
          },
        ],
        modelGuidance: {
          summary: t('Supports all models available on this site.'),
        },
        note: t(
          'Tip: You can add any model ID available on the Pricing page under models and switch anytime with /models.'
        ),
        tabs: [
          {
            id: 'config',
            label: 'opencode.json',
            filename: '~/.config/opencode/opencode.json',
            language: 'json',
            code: buildOpenCodeJsonConfig(
              baseUrl,
              siteName,
              enabledChatModelIds
            ),
          },
          {
            id: 'shell',
            label: t('Shell Env'),
            filename: 'terminal',
            language: 'bash',
            code: buildOpenCodeShellSnippet(),
          },
        ],
      },
      {
        id: 'claude-code',
        stepNumber: '02',
        name: 'Claude Code',
        protocol: t('Anthropic Messages'),
        endpoint: baseUrl,
        summary: t(
          'Point Claude Code to this site via ~/.claude/settings.json or shell environment variables using the Anthropic Messages protocol.'
        ),
        icon: <ClaudeCode.Color size={22} className='shrink-0' />,
        steps: [
          {
            id: 'claude-step-1',
            text: t(
              'Copy the settings.json configuration on the right into ~/.claude/settings.json (or use the Shell Env commands), and replace sk-your-api-key with your actual API key.'
            ),
          },
          {
            id: 'claude-step-2',
            text: t(
              'Run claude in your repository directory to verify the connection and start coding.'
            ),
          },
        ],
        modelGuidance: {
          summary: t('Recommended: Claude series models.'),
          warning: t(
            'Using GPT series models in Claude Code is not recommended due to compatibility issues.'
          ),
        },
        note: t(
          'Important: Do not append /v1 to ANTHROPIC_BASE_URL, and avoid setting ANTHROPIC_API_KEY at the same time as ANTHROPIC_AUTH_TOKEN.'
        ),
        tabs: [
          {
            id: 'config',
            label: 'settings.json',
            filename: '~/.claude/settings.json',
            language: 'json',
            code: buildClaudeCodeSettingsConfig(baseUrl),
          },
          {
            id: 'shell',
            label: t('Shell Env'),
            filename: 'terminal',
            language: 'bash',
            code: buildClaudeCodeShellSnippet(baseUrl),
          },
        ],
      },
      {
        id: 'codex',
        stepNumber: '03',
        name: 'Codex',
        protocol: t('OpenAI Responses'),
        endpoint: `${baseUrl}/v1`,
        summary: t(
          'Configure a custom model_providers entry in ~/.codex/config.toml to route Codex CLI requests through the Responses API.'
        ),
        icon: <Codex.Color size={22} className='shrink-0' />,
        steps: [
          {
            id: 'codex-step-1',
            text: t(
              'Copy the config.toml configuration on the right and save it to ~/.codex/config.toml.'
            ),
          },
          {
            id: 'codex-step-2',
            text: t(
              'Export the environment variable matching env_key (NEW_API_KEY) and launch codex.'
            ),
          },
        ],
        modelGuidance: {
          summary: t('Recommended: GPT series models.'),
        },
        note: t(
          'Tip: env_key specifies the environment variable name rather than the raw API key itself, keeping secrets out of config.toml.'
        ),
        tabs: [
          {
            id: 'config',
            label: 'config.toml',
            filename: '~/.codex/config.toml',
            language: 'toml',
            code: buildCodexTomlConfig(baseUrl, siteName),
          },
          {
            id: 'shell',
            label: t('Shell Env'),
            filename: 'terminal',
            language: 'bash',
            code: buildCodexShellSnippet(),
          },
        ],
      },
    ],
    [baseUrl, enabledChatModelIds, siteName, t]
  )

  return (
    <section
      id='setup-guides'
      className='relative z-10 scroll-mt-20 px-6 py-16 md:py-22'
    >
      <div className='mx-auto max-w-6xl'>
        <AnimateInView className='mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
          <div className='max-w-2xl'>
            <p className='text-primary mb-2.5 text-xs font-semibold tracking-[0.16em] uppercase'>
              {t('Harness Setup Guides')}
            </p>
            <h2 className='text-2xl leading-tight font-bold tracking-tight md:text-3xl'>
              {t('Connect OpenCode, Claude Code & Codex')}
            </h2>
            <p className='text-muted-foreground mt-3 text-sm leading-relaxed md:text-[15px]'>
              {t(
                'Copy the configuration below and replace sk-your-api-key with a key generated in your account.'
              )}
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <Link
              to={props.isAuthenticated ? '/keys' : '/sign-up'}
              className='border-primary/25 bg-secondary/65 text-secondary-foreground hover:bg-secondary inline-flex items-center rounded-full border px-3.5 py-1.5 font-medium transition-colors'
            >
              {props.isAuthenticated
                ? t('Open API Keys')
                : t('Create an API Key')}
            </Link>
            <Link
              to='/pricing'
              className='border-border/60 bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground inline-flex items-center rounded-full border px-3.5 py-1.5 font-medium transition-colors'
            >
              {t('View Available Models')}
            </Link>
          </div>
        </AnimateInView>

        <div className='space-y-8'>
          {guides.map((guide, index) => (
            <AnimateInView
              key={guide.id}
              delay={index * 80}
              animation='fade-up'
            >
              <Card
                id={guide.id}
                className='border-primary/18 bg-card/90 hover:border-primary/35 scroll-mt-24 gap-0 rounded-2xl border py-0 shadow-[0_14px_40px_-28px_rgba(216,70,146,0.22)] ring-0 transition-colors duration-300 dark:shadow-[0_18px_45px_-30px_rgba(0,0,0,0.65)]'
              >
                <CardHeader className='border-border/50 bg-secondary/35 flex flex-col gap-3 border-b px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:bg-white/[0.02]'>
                  <div className='flex items-center gap-3.5'>
                    <span className='border-primary/25 bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-bold tabular-nums'>
                      {guide.stepNumber}
                    </span>
                    <div className='border-primary/15 bg-background flex size-10 shrink-0 items-center justify-center rounded-xl border shadow-2xs'>
                      {guide.icon}
                    </div>
                    <div className='min-w-0'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <h3 className='text-foreground text-lg font-bold tracking-tight'>
                          {guide.name}
                        </h3>
                        <Badge
                          variant='secondary'
                          className='border-primary/20 border text-[11px]'
                        >
                          {guide.protocol}
                        </Badge>
                      </div>
                      <p className='text-muted-foreground mt-0.5 text-xs sm:text-sm'>
                        {guide.summary}
                      </p>
                    </div>
                  </div>

                  <div className='border-border/60 bg-background/80 flex max-w-full items-center gap-1.5 self-start rounded-lg border py-1 pr-1 pl-2.5 sm:self-center'>
                    <code className='text-foreground/80 truncate font-mono text-xs select-text'>
                      {guide.endpoint}
                    </code>
                    <CopyButton
                      value={guide.endpoint}
                      size='icon'
                      variant='ghost'
                      className='size-6'
                      iconClassName='size-3.5'
                      tooltip={t('Copy to clipboard')}
                      successTooltip={t('Copied!')}
                      aria-label={t('Copy {{target}}', {
                        target: `${guide.name} endpoint`,
                      })}
                    />
                  </div>
                </CardHeader>

                <CardContent className='grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:gap-8'>
                  {/* Left: Step-by-step instructions & tip */}
                  <div className='flex flex-col justify-between gap-5 lg:col-span-5'>
                    <ol className='space-y-3.5'>
                      {guide.steps.map((step, stepIndex) => (
                        <li
                          key={step.id}
                          className='flex items-start gap-2.5 text-sm leading-relaxed'
                        >
                          <CheckCircle2
                            aria-hidden='true'
                            className='text-primary mt-0.5 size-4 shrink-0'
                          />
                          <span className='text-foreground/85'>
                            <span className='text-muted-foreground mr-1.5 font-mono text-xs font-semibold'>
                              {`${stepIndex + 1}.`}
                            </span>
                            {step.text}
                          </span>
                        </li>
                      ))}
                    </ol>

                    <div className='space-y-3'>
                      <div className='border-primary/20 bg-primary/5 flex flex-col gap-1.5 rounded-xl border p-3.5 text-xs leading-relaxed'>
                        <div className='text-foreground flex items-center gap-1.5 font-semibold'>
                          <Sparkles
                            aria-hidden='true'
                            className='text-primary size-3.5 shrink-0'
                          />
                          <span>{t('Recommended Models')}</span>
                        </div>
                        <p className='text-foreground/85'>
                          {guide.modelGuidance.summary}
                        </p>
                        {guide.modelGuidance.warning && (
                          <p className='mt-0.5 flex items-start gap-1.5 font-medium text-amber-700 dark:text-amber-300'>
                            <AlertTriangle
                              aria-hidden='true'
                              className='mt-0.5 size-3.5 shrink-0'
                            />
                            <span>{guide.modelGuidance.warning}</span>
                          </p>
                        )}
                      </div>

                      <div className='border-primary/20 bg-secondary/45 text-muted-foreground flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed'>
                        <Info
                          aria-hidden='true'
                          className='text-primary mt-0.5 size-4 shrink-0'
                        />
                        <span>{guide.note}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Tabbed copyable configuration snippets */}
                  <div className='min-w-0 lg:col-span-7'>
                    <Tabs defaultValue={guide.tabs[0].id} className='gap-3'>
                      <TabsList className='bg-secondary/65 border-primary/15 h-9 border p-1'>
                        {guide.tabs.map((tab) => (
                          <TabsTrigger
                            key={tab.id}
                            value={tab.id}
                            className='px-3 text-xs font-medium'
                          >
                            {tab.label}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      {guide.tabs.map((tab) => (
                        <TabsContent key={tab.id} value={tab.id}>
                          <ConfigSnippet
                            title={tab.filename}
                            language={tab.language}
                            code={tab.code}
                          />
                        </TabsContent>
                      ))}
                    </Tabs>
                  </div>
                </CardContent>
              </Card>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  )
}
