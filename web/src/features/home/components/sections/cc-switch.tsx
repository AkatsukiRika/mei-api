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
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  ExternalLink,
  KeyRound,
  Layers,
  RefreshCw,
  Wand2,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { MaidBowIcon } from '@/components/layout/components/maid-cafe-decor'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface CCSwitchRecommendationProps {
  className?: string
  isAuthenticated?: boolean
}

function CCSwitchLogo() {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div
        aria-hidden='true'
        className='border-primary/25 bg-primary/12 text-primary flex size-14 shrink-0 items-center justify-center rounded-2xl border text-base font-bold'
      >
        CC
      </div>
    )
  }

  return (
    <div className='border-primary/25 bg-card flex size-14 shrink-0 items-center justify-center rounded-2xl border p-2.5 shadow-xs'>
      <img
        src='https://ccswitch.io/favicon.png'
        alt='CC Switch'
        className='size-full rounded-lg object-contain'
        onError={() => setHasError(true)}
      />
    </div>
  )
}

export function CCSwitchRecommendation(props: CCSwitchRecommendationProps) {
  const { t } = useTranslation()

  const highlights = [
    {
      id: 'unified',
      icon: <Layers aria-hidden='true' className='text-primary size-4' />,
      title: t('Unified Harness Config'),
      desc: t(
        'Manage OpenCode, Claude Code, and Codex providers together without hand-editing JSON or TOML files.'
      ),
    },
    {
      id: 'import',
      icon: <Wand2 aria-hidden='true' className='text-primary size-4' />,
      title: t('One-Click Import from Console'),
      desc: t(
        'On the API Keys page, trigger CC Switch import on any key to fill your endpoint and credentials automatically.'
      ),
    },
    {
      id: 'switch',
      icon: <RefreshCw aria-hidden='true' className='text-primary size-4' />,
      title: t('Instant Profile Switching'),
      desc: t(
        'Switch between different API keys, model presets, or official accounts in a single click.'
      ),
    },
  ]

  return (
    <section
      id='cc-switch'
      className='relative z-10 scroll-mt-24 px-6 py-10 md:py-16'
    >
      <div className='mx-auto max-w-6xl'>
        <AnimateInView animation='scale-in'>
          <Card className='border-primary/25 from-secondary/75 via-card to-card dark:from-secondary/35 dark:via-card dark:to-card relative overflow-hidden rounded-3xl border bg-gradient-to-br py-0 shadow-[0_20px_55px_-30px_rgba(216,70,146,0.28)] ring-0'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -top-24 -right-24 size-64 rounded-full opacity-35 blur-3xl dark:opacity-20'
              style={{
                background:
                  'radial-gradient(circle, oklch(0.76 0.155 356) 0%, transparent 70%)',
              }}
            />

            <CardContent className='relative p-7 md:p-10'>
              <div className='flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between'>
                <div className='max-w-2xl'>
                  <Badge
                    variant='secondary'
                    className='border-primary/25 bg-card/85 text-secondary-foreground mb-4 gap-1.5 border px-3 py-1 text-xs font-medium'
                  >
                    <MaidBowIcon className='size-3.5' />
                    <span>{t('Recommended Manager')}</span>
                  </Badge>

                  <div className='flex items-start gap-4'>
                    <CCSwitchLogo />
                    <div>
                      <h2 className='text-foreground text-2xl leading-tight font-bold tracking-tight md:text-3xl'>
                        {t('Manage Effortlessly with CC Switch')}
                      </h2>
                      <p className='text-muted-foreground mt-2 text-sm leading-relaxed md:text-[15px]'>
                        {t(
                          'Prefer not to edit config files by hand? CC Switch is a cross-platform desktop manager for OpenCode, Claude Code, and Codex that keeps your endpoints, keys, and model presets organized in one place.'
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className='flex shrink-0 flex-wrap items-center gap-3'>
                  <Button
                    className='group h-10 rounded-lg px-4 text-sm font-medium'
                    render={
                      <a
                        href='https://ccswitch.io'
                        target='_blank'
                        rel='noopener noreferrer'
                      />
                    }
                  >
                    <span>{t('Get CC Switch')}</span>
                    <ExternalLink
                      aria-hidden='true'
                      className='ml-1.5 size-3.5'
                    />
                  </Button>
                  <Button
                    variant='outline'
                    className='border-primary/25 bg-card/80 hover:bg-secondary/60 h-10 rounded-lg px-4 text-sm font-medium'
                    render={
                      <a
                        href='https://github.com/farion1231/cc-switch'
                        target='_blank'
                        rel='noopener noreferrer'
                      />
                    }
                  >
                    <span>GitHub</span>
                    <ExternalLink
                      aria-hidden='true'
                      className='ml-1.5 size-3.5'
                    />
                  </Button>
                  {props.isAuthenticated && (
                    <Button
                      variant='secondary'
                      className='group h-10 rounded-lg px-4 text-sm font-medium'
                      render={<Link to='/keys' />}
                    >
                      <KeyRound
                        aria-hidden='true'
                        className='mr-1.5 size-3.5'
                      />
                      <span>{t('Import from API Keys')}</span>
                      <ArrowRight
                        aria-hidden='true'
                        className='ml-1 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5'
                      />
                    </Button>
                  )}
                </div>
              </div>

              <div className='mt-8 grid grid-cols-1 gap-4 md:grid-cols-3'>
                {highlights.map((item) => (
                  <div
                    key={item.id}
                    className='border-primary/15 bg-card/80 dark:bg-background/55 rounded-2xl border p-4 backdrop-blur-xs'
                  >
                    <div className='bg-primary/10 border-primary/15 mb-3 flex size-8 items-center justify-center rounded-xl border'>
                      {item.icon}
                    </div>
                    <h3 className='text-foreground text-sm font-semibold'>
                      {item.title}
                    </h3>
                    <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimateInView>
      </div>
    </section>
  )
}
