"use client"

import { useMemo, useState } from 'react'

export function useOpenApiExplorer(resolvedSpec) {
    const [selectedTag, setSelectedTag] = useState('All')
    const [search, setSearch] = useState('')
    const [expanded, setExpanded] = useState(() => new Set())
    const [serverIndex, setServerIndex] = useState(0)

    const servers = useMemo(() => resolvedSpec?.servers ?? [], [resolvedSpec])

    const operationsByTag = useMemo(() => {
        if (!resolvedSpec?.paths) return {}
        const groups = {}
        const methods = ['get','post','put','delete','patch','head','options','trace']
        for (const [path, pathItem] of Object.entries(resolvedSpec.paths)) {
            if (!pathItem || typeof pathItem !== 'object') continue
            for (const m of methods) {
                const op = pathItem[m]
                if (!op) continue
                const tags = Array.isArray(op.tags) && op.tags.length ? op.tags : ['_untagged']
                const entry = {
                    method: m.toUpperCase(),
                    path,
                    summary: op.summary || '',
                    description: op.description || '',
                    parameters: op.parameters || pathItem.parameters || [],
                    requestBody: op.requestBody,
                    responses: op.responses || {},
                    operationId: op.operationId || `${m}:${path}`
                }
                for (const t of tags) {
                    if (!groups[t]) groups[t] = []
                    groups[t].push(entry)
                }
            }
        }
        for (const t of Object.keys(groups)) {
            groups[t].sort((a,b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method))
        }
        return groups
    }, [resolvedSpec])

    const allTags = useMemo(() => ['All', ...Object.keys(operationsByTag).sort()], [operationsByTag])

    const filteredOps = useMemo(() => {
        const needle = search.trim().toLowerCase()
        const list = selectedTag === 'All'
            ? Object.values(operationsByTag).flat()
            : (operationsByTag[selectedTag] || [])
        if (!needle) return list
        return list.filter(op => (
            op.path.toLowerCase().includes(needle) ||
            op.summary.toLowerCase().includes(needle) ||
            op.method.toLowerCase().includes(needle)
        ))
    }, [operationsByTag, selectedTag, search])

    const toggle = (key) => {
        setExpanded(prev => {
            const next = new Set(prev)
            if (next.has(key)) next.delete(key)
            else next.add(key)
            return next
        })
    }

    const expandAllVisible = () => {
        const keys = filteredOps.map(op => `${op.method} ${op.path}`)
        setExpanded(new Set(keys))
    }

    const collapseAll = () => setExpanded(new Set())

    return {
        servers,
        operationsByTag,
        allTags,
        filteredOps,
        ui: { selectedTag, setSelectedTag, search, setSearch, expanded, toggle, expandAllVisible, collapseAll, serverIndex, setServerIndex }
    }
}


