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
import { Terminal } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { cn } from '@/lib/utils'

interface ConfigSnippetProps {
  title: string
  language: string
  code: string
  className?: string
}

export function ConfigSnippet(props: ConfigSnippetProps) {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border backdrop-blur-xs',
        'border-primary/20 bg-card/95 shadow-[0_14px_34px_-24px_rgba(216,70,146,0.28)]',
        'dark:border-pink-200/12 dark:bg-[#23141d]/95 dark:shadow-[0_16px_40px_-24px_rgba(0,0,0,0.65)]',
        props.className
      )}
    >
      <div className='border-border/50 bg-secondary/45 flex items-center justify-between gap-2 border-b px-3.5 py-2 dark:bg-white/[0.03]'>
        <div className='flex min-w-0 items-center gap-2'>
          <Terminal
            aria-hidden='true'
            className='text-primary size-3.5 shrink-0'
          />
          <code className='text-foreground/85 truncate font-mono text-xs'>
            {props.title}
          </code>
          <span className='border-primary/20 bg-primary/10 text-primary hidden rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase sm:inline-flex'>
            {props.language}
          </span>
        </div>
        <CopyButton
          value={props.code}
          size='sm'
          variant='ghost'
          className='text-muted-foreground hover:text-foreground h-7 px-2 text-xs'
          iconClassName='size-3.5'
          tooltip={t('Copy to clipboard')}
          successTooltip={t('Copied!')}
          aria-label={t('Copy {{target}}', { target: props.title })}
        >
          <span>{t('Copy')}</span>
        </CopyButton>
      </div>
      <pre className='max-h-96 overflow-auto px-4 py-3.5 font-mono text-xs leading-6 sm:text-[13px]'>
        <code className='text-foreground/90 whitespace-pre select-text'>
          {props.code}
        </code>
      </pre>
    </div>
  )
}
