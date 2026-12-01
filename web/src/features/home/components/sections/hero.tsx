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
import { Link } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  KeyRound,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import {
  MaidBowIcon,
  MaidLaceTrim,
  MaidWelcomeBadge,
} from '@/components/layout/components/maid-cafe-decor'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'
import { cn } from '@/lib/utils'

import { resolveSiteBaseUrl } from '../../lib/harness-configs'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

function CCSwitchAvatar() {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <span
        aria-hidden='true'
        className='bg-primary/12 text-primary flex size-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold'
      >
        CC
      </span>
    )
  }

  return (
    <img
      src='https://ccswitch.io/favicon.png'
      alt=''
      aria-hidden='true'
      className='size-5 shrink-0 rounded-md object-contain'
      onError={() => setHasError(true)}
    />
  )
}

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()

  const baseUrl = useMemo(() => resolveSiteBaseUrl(status), [status])
  const configuredDocsUrl =
    typeof status?.docs_link === 'string' && status.docs_link.trim().length > 0
      ? status.docs_link.trim()
      : ''

  const endpointRows = [
    {
      id: 'opencode',
      name: 'OpenCode',
      protocol: t('OpenAI Compatible'),
      endpoint: `${baseUrl}/v1`,
      icon: <OpenCode size={20} className='text-foreground shrink-0' />,
      href: '#opencode',
    },
    {
      id: 'claude-code',
      name: 'Claude Code',
      protocol: t('Anthropic Messages'),
      endpoint: baseUrl,
      icon: <ClaudeCode.Color size={20} className='shrink-0' />,
      href: '#claude-code',
    },
    {
      id: 'codex',
      name: 'Codex',
      protocol: t('OpenAI Responses'),
      endpoint: `${baseUrl}/v1`,
      icon: <Codex.Color size={20} className='shrink-0' />,
      href: '#codex',
    },
  ]

  const renderDocsButton = () => {
    if (!configuredDocsUrl) {
      return null
    }
    const isExternal = configuredDocsUrl.startsWith('http')
    if (isExternal) {
      return (
        <Button
          variant='outline'
          className='group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
          render={
            <a
              href={configuredDocsUrl}
              target='_blank'
              rel='noopener noreferrer'
            />
          }
        >
          <BookOpen
            aria-hidden='true'
            className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200'
          />
          <span>{t('Docs')}</span>
        </Button>
      )
    }
    return (
      <Button
        variant='outline'
        className='group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
        render={<Link to={configuredDocsUrl} />}
      >
        <BookOpen
          aria-hidden='true'
          className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200'
        />
        <span>{t('Docs')}</span>
      </Button>
    )
  }

  return (
    <section
      className={cn(
        'relative z-10 overflow-hidden px-6 pt-24 pb-12 md:pt-30 md:pb-16 lg:pt-32 lg:pb-20',
        props.className
      )}
    >
      {/* Radial gradient background */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10 opacity-30 dark:opacity-[0.16]'
        style={{
          background: [
            'radial-gradient(ellipse 60% 50% at 20% 20%, oklch(0.76 0.155 356 / 80%) 0%, transparent 70%)',
            'radial-gradient(ellipse 50% 40% at 80% 15%, oklch(0.82 0.12 20 / 70%) 0%, transparent 70%)',
            'radial-gradient(ellipse 40% 35% at 40% 80%, oklch(0.84 0.11 346 / 55%) 0%, transparent 70%)',
          ].join(', '),
        }}
      />
      {/* Grid pattern */}
      <div
        aria-hidden='true'
        className='absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black_20%,transparent_100%)] bg-[size:4rem_4rem] opacity-[0.14]'
      />

      <div className='mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10'>
        {/* Left Column: Title, description, primary actions & harness quick jumps */}
        <div className='flex flex-col items-start text-left lg:col-span-6'>
          <div
            className='landing-animate-fade-up mb-5 opacity-0'
            style={{ animationDelay: '0ms' }}
          >
            <MaidWelcomeBadge />
          </div>

          <h1
            className='landing-animate-fade-up text-[clamp(2.15rem,4.3vw,3.15rem)] leading-[1.15] font-bold tracking-tight'
            style={{ animationDelay: '60ms' }}
          >
            {t('Connect Your AI Coding')}
            <br />
            <span className='from-primary bg-gradient-to-r via-pink-400 to-rose-400 bg-clip-text text-transparent'>
              {t('Harness in Minutes')}
            </span>
          </h1>

          <p
            className='landing-animate-fade-up text-muted-foreground/85 mt-5 max-w-xl text-base leading-relaxed opacity-0 md:text-[15px]'
            style={{ animationDelay: '120ms' }}
          >
            {t(
              'Use one API key across OpenCode, Claude Code, and Codex with native support for OpenAI Responses, Anthropic Messages, and Chat Completions.'
            )}
          </p>

          <div
            className='landing-animate-fade-up mt-7 flex flex-wrap items-center gap-3 opacity-0'
            style={{ animationDelay: '180ms' }}
          >
            {props.isAuthenticated ? (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/keys' />}
                >
                  <KeyRound aria-hidden='true' className='mr-1.5 size-4' />
                  {t('Manage API Keys')}
                  <ArrowRight
                    aria-hidden='true'
                    className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5'
                  />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/50 hover:border-border hover:bg-muted/50 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/dashboard' />}
                >
                  {t('Go to Dashboard')}
                </Button>
                {renderDocsButton()}
              </>
            ) : (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/sign-up' />}
                >
                  {t('Get Started')}
                  <ArrowRight
                    aria-hidden='true'
                    className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5'
                  />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/50 hover:border-border hover:bg-muted/50 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<a href='#setup-guides' />}
                >
                  {t('Setup Guides')}
                  <ArrowDown aria-hidden='true' className='ml-1.5 size-4' />
                </Button>
                {renderDocsButton()}
              </>
            )}
          </div>

          {/* Quick-jump pills for harnesses & CC Switch */}
          <div
            className='landing-animate-fade-up mt-9 w-full max-w-xl opacity-0'
            style={{ animationDelay: '240ms' }}
          >
            <div className='mb-3 flex items-center gap-2'>
              <span className='text-muted-foreground/70 text-[11px] font-semibold tracking-[0.14em] uppercase'>
                {t('Jump to Guide')}
              </span>
            </div>
            <div className='flex flex-wrap items-center gap-2.5'>
              {endpointRows.map((tool, index) => (
                <a
                  key={tool.id}
                  href={tool.href}
                  className='group border-primary/20 bg-card/75 text-foreground/85 hover:border-primary/45 hover:bg-secondary/65 hover:text-foreground inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5'
                >
                  <span className='text-primary/80 font-mono text-[11px] font-semibold tabular-nums'>
                    {`0${index + 1}`}
                  </span>
                  {tool.icon}
                  <span>{tool.name}</span>
                </a>
              ))}
              <a
                href='#cc-switch'
                className='group border-primary/25 bg-secondary/55 text-secondary-foreground hover:border-primary/50 hover:bg-secondary/85 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5'
              >
                <CCSwitchAvatar />
                <span>CC Switch</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Live API Endpoint Quick-Reference Card */}
        <div
          className='landing-animate-fade-up w-full opacity-0 lg:col-span-6'
          style={{ animationDelay: '280ms' }}
        >
          <div
            className={cn(
              'overflow-hidden rounded-2xl border backdrop-blur-sm',
              'border-primary/20 bg-card/95 shadow-[0_20px_50px_-25px_rgba(216,70,146,0.22)]',
              'dark:border-pink-200/12 dark:bg-[#23141d]/95 dark:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.7)]'
            )}
          >
            {/* Card header */}
            <div className='border-border/50 bg-secondary/45 flex items-center justify-between gap-2 border-b px-5 py-3.5 dark:bg-white/[0.03]'>
              <div className='flex items-center gap-2'>
                <MaidBowIcon className='size-4' />
                <span className='text-foreground text-sm font-semibold'>
                  {t('API Endpoints')}
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <span
                  aria-hidden='true'
                  className='inline-block size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                />
                <span className='text-muted-foreground font-mono text-[11px] uppercase'>
                  {t('Ready')}
                </span>
              </div>
            </div>

            {/* Endpoint rows */}
            <div className='divide-border/45 divide-y px-5'>
              {endpointRows.map((row) => (
                <div
                  key={row.id}
                  className='flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between'
                >
                  <div className='flex items-center gap-2.5'>
                    <div className='border-primary/15 bg-secondary/50 flex size-8 shrink-0 items-center justify-center rounded-xl border'>
                      {row.icon}
                    </div>
                    <div className='min-w-0'>
                      <div className='flex items-center gap-2'>
                        <span className='text-foreground text-sm font-semibold'>
                          {row.name}
                        </span>
                        <Badge
                          variant='secondary'
                          className='border-primary/15 border text-[10px]'
                        >
                          {row.protocol}
                        </Badge>
                      </div>
                      <code className='text-muted-foreground mt-0.5 block truncate font-mono text-xs select-text'>
                        {row.endpoint}
                      </code>
                    </div>
                  </div>
                  <CopyButton
                    value={row.endpoint}
                    size='sm'
                    variant='outline'
                    className='border-primary/20 hover:border-primary/40 h-8 self-start px-2.5 text-xs sm:self-center'
                    iconClassName='size-3.5'
                    tooltip={t('Copy to clipboard')}
                    successTooltip={t('Copied!')}
                    aria-label={t('Copy {{target}}', {
                      target: `${row.name} Base URL`,
                    })}
                  >
                    <span>{t('Copy')}</span>
                  </CopyButton>
                </div>
              ))}
            </div>

            {/* Prerequisites footer */}
            <div className='border-border/50 bg-muted/35 flex flex-col gap-2 border-t px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between dark:bg-white/[0.02]'>
              <div className='text-muted-foreground flex items-center gap-1.5'>
                <Sparkles
                  aria-hidden='true'
                  className='text-primary size-3.5 shrink-0'
                />
                <span>
                  {t(
                    'Create an API key first, then paste it into any guide below.'
                  )}
                </span>
              </div>
              <Link
                to='/pricing'
                className='text-primary hover:text-primary/80 shrink-0 font-medium underline-offset-4 hover:underline'
              >
                {t('Browse Models')} →
              </Link>
            </div>
          </div>
        </div>
      </div>

      <MaidLaceTrim position='top' showCenterBow className='mt-14 md:mt-18' />
    </section>
  )
}
