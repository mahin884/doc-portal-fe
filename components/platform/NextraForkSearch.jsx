'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react'
import cn from 'clsx'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { Info, Loader2 } from 'lucide-react'
import { searchDocuments as searchDocumentsApi } from '@/api/docApi'

function getCookie(name) {
  if (typeof document === 'undefined') return undefined
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? decodeURIComponent(match[2]) : undefined
}

const INPUTS = new Set(['INPUT', 'SELECT', 'BUTTON', 'TEXTAREA'])

export default function NextraForkSearch(props) {
  const {
    className,
    emptyResult = 'No results found.',
    errorText = 'Failed to load search index.',
    loading = 'Loading…',
    placeholder = 'Search documentation…',
    searchOptions,
    onSearch,
    ...rest
  } = props

  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState([])
  const [search, setSearch] = useState('')
  const [focused, setFocused] = useState(false)
  const mounted = useMounted()
  const inputRef = useRef(null)

  const tenantId = React.useMemo(() => (
    searchOptions?.filters?.tenant?.[0] ?? getCookie('tenantId') ?? 'default'
  ), [searchOptions])
  const locale = React.useMemo(() => (
    searchOptions?.filters?.locale?.[0] ?? getCookie('NEXT_LOCALE') ?? 'en'
  ), [searchOptions])

  useEffect(() => {
    const handleKeyDown = (event) => {
      const el = document.activeElement
      if (!el || INPUTS.has(el.tagName) || el.isContentEditable) return
      if (
        event.key === '/' ||
        (event.key === 'k' && !event.shiftKey && (navigator.userAgent.includes('Mac') ? event.metaKey : event.ctrlKey))
      ) {
        event.preventDefault()
        inputRef.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (typeof onSearch === 'function') onSearch(search)
  }, [search, onSearch])

  useEffect(() => {
    let cancelled = false
    const trimmed = (search || '').trim()
    if (!trimmed) {
      setResults([])
      setError('')
      setIsLoading(false)
      return
    }
    const timeout = setTimeout(async () => {
      try {
        setIsLoading(true)
        setError('')
        const res = await searchDocumentsApi(tenantId, locale, trimmed, { limit: 20 })
        if (cancelled) return
        const raw = res?.results ?? res?.data?.results ?? []
        const mapped = (Array.isArray(raw) ? raw : []).map((r) => {
          const url = `/${locale}/${r.slug}`
          return {
            meta: { title: r.title || r.slug },
            sub_results: [
              {
                url,
                title: r.title || r.slug,
                excerpt: r.summary || ''
              }
            ]
          }
        })
        setResults(mapped)
      } catch (e) {
        if (!cancelled) setError(errorText)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }, 300)
    return () => { cancelled = true; clearTimeout(timeout) }
  }, [tenantId, locale, search, errorText])

  const shortcut = (
    <kbd
      className={cn(
        'x:absolute x:my-1.5 x:select-none x:pointer-events-none x:end-1.5 x:transition-all',
        'x:h-5 x:rounded x:bg-nextra-bg x:px-1.5 x:font-mono x:text-[11px] x:font-medium x:text-gray-600 x:dark:text-gray-400',
        'x:border nextra-border',
        'x:contrast-more:text-current',
        'x:items-center x:gap-1 x:flex',
        'x:max-sm:hidden not-prose',
        (!mounted || focused) && 'x:invisible x:opacity-0'
      )}
    >
      {mounted && navigator.userAgent.includes('Mac') ? (
        <>
          <span className="x:text-xs">⌘</span>K
        </>
      ) : (
        'CTRL K'
      )}
    </kbd>
  )

  const handleFocus = (event) => {
    const isFocus = event.type === 'focus'
    setFocused(isFocus)
  }

  const handleChange = (event) => {
    const { value } = event.currentTarget
    setSearch(value)
    onSearch?.(value)
  }

  const handleSelect = (searchResult) => {
    if (!searchResult) return
    inputRef.current?.blur()
    const [urlOnly, hash] = searchResult.url.split('#')
    const isSamePathname = location.pathname === urlOnly
    if (isSamePathname) {
      location.href = `#${hash}`
    } else {
      router.push(searchResult.url)
    }
    setSearch('')
  }

  return (
    <Combobox onChange={handleSelect}>
      <div
        className={cn(
          'nextra-search',
          'x:relative x:flex x:items-center',
          'x:text-gray-900 x:dark:text-gray-300',
          'x:contrast-more:text-gray-800 x:contrast-more:dark:text-gray-300',
          className
        )}
      >
        <ComboboxInput
          spellCheck={false}
          autoComplete="off"
          type="search"
          {...rest}
          ref={inputRef}
          className={({ focus }) => cn(
            'x:rounded-lg x:px-3 x:py-2 x:transition-all',
            'x:w-full x:md:w-64',
            'x:text-base x:leading-tight x:md:text-sm',
            focus ? 'x:bg-transparent x:nextra-focus' : 'x:bg-black/[.05] x:dark:bg-gray-50/10',
            'x:placeholder:text-gray-600 x:dark:placeholder:text-gray-400',
            'x:contrast-more:border x:contrast-more:border-current',
            'x:[&::-webkit-search-cancel-button]:appearance-none'
          )}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleFocus}
          value={search}
          placeholder={placeholder}
        />
        {shortcut}
      </div>

      <ComboboxOptions
        transition
        anchor={{ to: 'top end', gap: 10, padding: 16 }}
        className={cn(
          'nextra-search-results',
          'nextra-scrollbar x:max-md:h-full',
          'x:border x:border-gray-200 x:text-gray-100 x:dark:border-neutral-800',
          'x:z-30 x:rounded-xl x:py-2.5 x:shadow-xl',
          'x:contrast-more:border x:contrast-more:border-gray-900 x:contrast-more:dark:border-gray-50',
          'x:backdrop-blur-md x:bg-nextra-bg/70',
          'x:motion-reduce:transition-none',
          'x:origin-top x:transition x:duration-200 x:ease-out x:data-closed:scale-95 x:data-closed:opacity-0 x:empty:invisible',
          error || isLoading || !results.length
            ? ['x:md:min-h-28 x:grow x:flex x:justify-center x:text-sm x:gap-2 x:px-8', error ? 'x:text-red-500 x:items-start' : 'x:text-gray-400 x:items-center']
            : 'x:md:max-h-[min(calc(100vh-5rem),400px)]!',
          'x:w-full x:md:w-[576px]'
        )}
      >
        {error ? (
          <>
            <Info size={20} className="x:shrink-0" />
            <div className="x:grid">
              <b className="x:mb-2">{errorText}</b>
              {error}
            </div>
          </>
        ) : isLoading ? (
          <>
            <Loader2 size={20} className="x:shrink-0 x:animate-spin" />
            {loading}
          </>
        ) : results.length ? (
          results.map((data) => (
            <Result key={data.meta.title} data={data} />
          ))
        ) : (
          search && emptyResult
        )}
      </ComboboxOptions>
    </Combobox>
  )
}

function Result({ data }) {
  return (
    <>
      <div
        className={cn(
          'x:mx-2.5 x:mb-2 x:not-first:mt-6 x:select-none x:border-b x:border-black/10 x:px-2.5 x:pb-1.5 x:text-xs x:font-semibold x:uppercase x:text-gray-600 x:dark:border-white/20 x:dark:text-gray-300',
          'x:contrast-more:border-gray-600 x:contrast-more:text-gray-900 x:contrast-more:dark:border-gray-50 x:contrast-more:dark:text-gray-50'
        )}
      >
        {data.meta.title}
      </div>
      {data.sub_results.map((sub) => (
        <ComboboxOption
          as={NextLink}
          key={sub.url}
          value={sub}
          href={sub.url}
          className={({ focus }) => cn(
            'x:mx-2.5 x:break-words x:rounded-md',
            'x:contrast-more:border',
            focus ? 'x:text-primary-600 x:contrast-more:border-current x:bg-primary-500/10' : 'x:text-gray-800 x:dark:text-gray-300 x:contrast-more:border-transparent',
            'x:block x:scroll-m-12 x:px-2.5 x:py-2'
          )}
        >
          <div className="x:text-base x:font-semibold x:leading-5">{sub.title}</div>
          <div
            className={cn(
              'x:mt-1 x:text-sm x:leading-[1.35rem] x:text-gray-600 x:dark:text-gray-400 x:contrast-more:dark:text-gray-50',
              'x:[&_mark]:bg-primary-600/80 x:[&_mark]:text-white'
            )}
            dangerouslySetInnerHTML={{ __html: escapeHtml(sub.excerpt) }}
          />
        </ComboboxOption>
      ))}
    </>
  )
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function useMounted() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}


