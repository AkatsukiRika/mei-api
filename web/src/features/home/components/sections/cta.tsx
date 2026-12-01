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
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { MaidLaceTrim } from '@/components/layout/components/maid-cafe-decor'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface CTAProps {
  className?: string
  isAuthenticated?: boolean
}

export function CTA(props: CTAProps) {
  const { t } = useTranslation()
  const getStartedTo = props.isAuthenticated ? '/keys' : '/sign-up'

  return (
    <section
      className={cn(
        'relative z-10 overflow-hidden px-6 pt-14 pb-20 md:pt-18 md:pb-28',
        props.className
      )}
    >
      <MaidLaceTrim
        position='bottom'
        showCenterBow
        className='mx-auto mb-14 max-w-6xl md:mb-18'
      />

      {/* Gradient mesh background */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10 opacity-25 dark:opacity-[0.14]'
        style={{
          background: [
            'radial-gradient(ellipse 50% 50% at 30% 55%, oklch(0.76 0.155 356 / 75%) 0%, transparent 70%)',
            'radial-gradient(ellipse 40% 40% at 70% 45%, oklch(0.82 0.12 20 / 65%) 0%, transparent 70%)',
          ].join(', '),
        }}
      />

      <AnimateInView
        className='mx-auto max-w-2xl text-center'
        animation='scale-in'
      >
        <h2 className='text-2xl leading-tight font-bold tracking-tight md:text-4xl'>
          {t('Ready to connect')}
          <br />
          <span className='from-primary bg-gradient-to-r via-pink-400 to-rose-400 bg-clip-text text-transparent'>
            {t('your coding harness?')}
          </span>
        </h2>
        <p className='text-muted-foreground/85 mx-auto mt-5 max-w-md text-sm leading-relaxed md:text-base'>
          {t(
            'Create an API key and start coding with OpenCode, Claude Code, or Codex in minutes.'
          )}
        </p>
        <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
          <Button
            className='group h-10 rounded-lg px-5 text-sm font-medium'
            render={<Link to={getStartedTo} />}
          >
            {t('Get Started')}
            <ArrowRight
              aria-hidden='true'
              className='ml-1 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5'
            />
          </Button>
          <Button
            variant='outline'
            className='border-border/60 hover:border-border hover:bg-muted/50 h-10 rounded-lg px-5 text-sm font-medium'
            render={<Link to='/pricing' />}
          >
            {t('View Pricing')}
          </Button>
        </div>
      </AnimateInView>
    </section>
  )
}
