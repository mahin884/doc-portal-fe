'use client'

import { jsx, jsxs } from 'react/jsx-runtime'
import cn from 'clsx'
import { Button, Select } from 'nextra/components'
import { useCopy } from 'nextra/hooks'
import { ArrowRightIcon, ChatGPTIcon, ClaudeIcon, CopyIcon, LinkArrowIcon } from 'nextra/icons'

const Item = ({ icon: Icon, title, description, isExternal }) => (
  jsxs('div', { className: 'x:flex x:gap-3 x:items-center', children: [
    jsx(Icon, { width: '16' }),
    jsxs('div', { className: 'x:flex x:flex-col', children: [
      jsxs('span', { className: 'x:font-medium x:flex x:gap-1', children: [
        title,
        isExternal && jsx(LinkArrowIcon, { height: '1em' })
      ]}),
      jsx('span', { className: 'x:text-xs', children: description })
    ]})
  ]})
)

export function CopyPage({ sourceCode }) {
  const { copy, isCopied } = useCopy()

  const handleCopy = () => copy(sourceCode)

  const buttonClass = ({ hover }) => cn(
    'x:ps-2 x:pe-1 x:flex x:gap-2 x:text-sm x:font-medium x:items-center',
    isCopied && 'x:opacity-70',
    hover && 'x:bg-gray-200 x:text-gray-900 x:dark:bg-primary-100/5 x:dark:text-gray-50'
  )

  const anchor = { to: 'bottom end', gap: 10 }
  const selectedOption = jsx(ArrowRightIcon, { width: '12', className: 'x:rotate-90' })

  const options = [
    { id: 'copy', name: jsx(Item, { icon: CopyIcon, title: 'Copy page', description: 'Copy page as Markdown for LLMs' }) },
    { id: 'chatgpt', name: jsx(Item, { icon: ChatGPTIcon, title: 'Open in ChatGPT', description: 'Ask questions about this page', isExternal: true }) },
    { id: 'claude', name: jsx(Item, { icon: ClaudeIcon, title: 'Open in Claude', description: 'Ask questions about this page', isExternal: true }) },
    { id: 'llms', name: jsx(Item, { icon: LinkArrowIcon, title: 'LLMs.txt', description: 'Info to help LLMs use this site', isExternal: true }) }
  ]

  return jsxs('div', { className: 'x:border x:inline-flex x:rounded-md x:items-stretch nextra-border x:float-end x:overflow-hidden', children: [
    jsxs(Button, { className: buttonClass, onClick: handleCopy, children: [
      jsx(CopyIcon, { width: '16' }),
      isCopied ? 'Copied' : 'Copy page'
    ]}),
    jsx(Select, { anchor, className: 'x:rounded-none', options, value: '', selectedOption, onChange: (value) => {
      if (value === 'copy') return handleCopy()
      if (value === 'llms') { window.open('/llms.txt', '_blank'); return }
      const url = value === 'chatgpt' ? 'chatgpt.com/?hints=search&prompt' : 'claude.ai/new?q'
      const query = `Read from ${location.href} so I can ask questions about it.`
      window.open(`https://${url}=${encodeURIComponent(query)}`, '_blank')
    }})
  ]})
}

export default CopyPage


