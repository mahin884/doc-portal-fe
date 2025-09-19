"use client"

import { useEffect, useMemo, useState } from 'react'
import YAML from 'yaml'
import { fetchOpenApiSpec } from '@/api/docApi'
import { useTenant } from '@/components/admin/TenantProvider'
import Viewer from '@/components/platform/openapi-viewer/Viewer'
import { useOpenApiExplorer } from '@/components/platform/openapi-viewer/useOpenApiExplorer'
import { methodBadgeClass, sanitizeMarkdown } from '@/components/platform/openapi-viewer/utils'

function getCookie(name) {
    if (typeof document === 'undefined') return undefined
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
    return match ? decodeURIComponent(match[2]) : undefined
}

export default function OpenApiViewer({ specName, version, tenantId: tenantIdProp }) {
    const name = specName || 'default-spec'
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [spec, setSpec] = useState(null)
    const [isMounted, setIsMounted] = useState(false)
    const { selectedTenantId } = (() => {
        try { return useTenant() } catch { return { selectedTenantId: '' } }
    })()

    useEffect(() => { setIsMounted(true) }, [])

    // Avoid SSR/CSR mismatch: only use cookie/context after mount unless explicitly passed via props
    const resolvedTenantId = tenantIdProp || (isMounted ? (selectedTenantId || getCookie('tenantId')) : undefined)

    useEffect(() => {
        let isMounted = true
        async function load() {
            if (!resolvedTenantId || !name) {
                if (isMounted) {
                    setError('Missing tenant ID or spec name')
                    setLoading(false)
                }
                return
            }

            try {
                setLoading(true)
                setError('')
                const res = await fetchOpenApiSpec(resolvedTenantId, name, version)
                // API handler returns { data, response } for non-JSON content-types too
                const data = res?.data ?? res
                if (!isMounted) return
                setSpec(data)
            } catch (e) {
                if (!isMounted) return
                setError(e.message || 'Failed to load spec')
            } finally {
                if (isMounted) setLoading(false)
            }
        }
        load()
        return () => { isMounted = false }
    }, [resolvedTenantId, name, version])

    // Tailwind-only UI below

    // Attempt to normalize the received payload into an OpenAPI document
    const resolvedSpec = useMemo(() => {
        if (!spec) return null

        const tryParse = (maybeString) => {
            if (maybeString == null) return null
            if (typeof maybeString === 'object') return maybeString
            if (typeof maybeString !== 'string') return null
            const text = maybeString.trim()
            if (!text) return null
            // Try JSON first
            try {
                return JSON.parse(text)
            } catch {}
            // Try YAML
            try {
                return YAML.parse(text)
            } catch {}
            return null
        }

        try {
            // 1) Already an OpenAPI doc
            if (spec.openapi || spec.swagger) return spec

            // 2) Wrapped fields we commonly use
            const candidates = [
                spec.document,
                spec.spec,
                spec.data,
            ]
            for (const candidate of candidates) {
                const parsed = tryParse(candidate)
                if (parsed?.openapi || parsed?.swagger) return parsed
            }

            // 3) Raw string at top-level
            const parsedTop = tryParse(spec)
            if (parsedTop?.openapi || parsedTop?.swagger) return parsedTop
        } catch {}

        return spec
    }, [spec])

    const explorer = useOpenApiExplorer(resolvedSpec)
    const { servers, operationsByTag, allTags, filteredOps, ui } = explorer
    const { selectedTag, setSelectedTag, search, setSearch, expanded, toggle, expandAllVisible, collapseAll, serverIndex, setServerIndex } = ui

    const value = {
        meta: {
            title: resolvedSpec?.info?.title || 'OpenAPI Spec',
            versionText: resolvedSpec?.info?.version ? `v${resolvedSpec.info.version}` : '',
            specBadge: `${name}${version ? `@${version}` : ''}`,
            tenantBadge: resolvedTenantId || '',
            servers,
            serverIndex,
            setServerIndex,
        },
        servers,
        operationsByTag,
        allTags,
        filteredOps,
        ui: { selectedTag, setSelectedTag, search, setSearch, expanded, toggle }
    }

    return (
        <Viewer.Root value={value}>
            <Viewer.Header />
            {loading ? (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">Loading specification…</div>
            ) : error ? (
                <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300">Error: {error}</div>
            ) : (resolvedSpec && (resolvedSpec.openapi || resolvedSpec.swagger)) ? (
                <Viewer.Grid>
                    <Viewer.Sidebar />
                    <Viewer.Content>
                        <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                                <span className="mr-2">Visible endpoints: {filteredOps.length}</span>
                                {servers?.[serverIndex]?.url && (
                                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-800/50">{servers[serverIndex].url}</span>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                    onClick={expandAllVisible}
                                >
                                    Expand all
                                </button>
                                <button
                                    type="button"
                                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                    onClick={collapseAll}
                                >
                                    Collapse all
                                </button>
                            </div>
                        </div>
                        {filteredOps.length === 0 ? (
                            <div className="text-sm text-slate-500 dark:text-slate-400">No endpoints match your filters.</div>
                        ) : filteredOps.map((op) => {
                            const key = `${op.method} ${op.path}`
                            const isOpen = expanded.has(key)
                            return (
                                <div key={key} className="rounded-lg border border-slate-200 dark:border-slate-700">
                                    <button
                                        className="flex w-full items-center justify-between gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                                        onClick={() => toggle(key)}
                                    >
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span className={methodBadgeClass(op.method)}>{op.method}</span>
                                            <code className="truncate font-mono text-slate-800 dark:text-slate-200">{op.path}</code>
                                        </div>
                                        <div className="ml-3 hidden min-w-0 flex-1 truncate text-right text-sm text-slate-600 dark:text-slate-400 md:block">{op.summary}</div>
                                    </button>
                                    {isOpen && (
                                        <div className="border-t border-slate-200 p-3 dark:border-slate-700">
                                            {op.summary && <div className="mb-1 text-sm font-medium text-slate-900 dark:text-slate-100">{op.summary}</div>}
                                            {op.description && <div className="prose prose-sm max-w-none text-slate-700 dark:prose-invert" dangerouslySetInnerHTML={{ __html: sanitizeMarkdown(op.description) }} />}

                                            {Array.isArray(op.parameters) && op.parameters.length > 0 && (
                                                <section className="mt-3">
                                                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Parameters</div>
                                                    <div className="overflow-x-auto">
                                                        <table className="min-w-full border-separate border-spacing-0 text-sm">
                                                            <thead>
                                                                <tr className="text-left text-slate-600 dark:text-slate-300">
                                                                    <th className="border-b border-slate-200 px-2 py-1 font-medium dark:border-slate-700">Name</th>
                                                                    <th className="border-b border-slate-200 px-2 py-1 font-medium dark:border-slate-700">In</th>
                                                                    <th className="border-b border-slate-200 px-2 py-1 font-medium dark:border-slate-700">Required</th>
                                                                    <th className="border-b border-slate-200 px-2 py-1 font-medium dark:border-slate-700">Type</th>
                                                                    <th className="border-b border-slate-200 px-2 py-1 font-medium dark:border-slate-700">Description</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {op.parameters.map((p, idx) => (
                                                                    <tr key={idx} className="align-top text-slate-700 dark:text-slate-300">
                                                                        <td className="border-b border-slate-100 px-2 py-1 font-mono dark:border-slate-800">{p.name}</td>
                                                                        <td className="border-b border-slate-100 px-2 py-1 dark:border-slate-800">{p.in}</td>
                                                                        <td className="border-b border-slate-100 px-2 py-1 dark:border-slate-800">{p.required ? 'Yes' : 'No'}</td>
                                                                        <td className="border-b border-slate-100 px-2 py-1 font-mono dark:border-slate-800">{p.schema?.type || p.schema?.format || '-'}</td>
                                                                        <td className="border-b border-slate-100 px-2 py-1 dark:border-slate-800">{p.description || '-'}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </section>
                                            )}

                                            {op.requestBody && (
                                                <section className="mt-3">
                                                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Request Body</div>
                                                    <div className="rounded border border-slate-200 bg-slate-50 p-2 text-sm dark:border-slate-700 dark:bg-slate-800/50">
                                                        <div className="text-slate-700 dark:text-slate-300">Content Types: {Object.keys(op.requestBody?.content || {}).join(', ') || 'n/a'}</div>
                                                    </div>
                                                </section>
                                            )}

                                            {op.responses && Object.keys(op.responses).length > 0 && (
                                                <section className="mt-3">
                                                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Responses</div>
                                                    <div className="space-y-2">
                                                        {Object.entries(op.responses).map(([code, resp]) => (
                                                            <div key={code} className="rounded border border-slate-200 p-2 text-sm dark:border-slate-700">
                                                                <div className="mb-1 flex items-center gap-2">
                                                                    <span className="font-mono text-slate-700 dark:text-slate-300">{code}</span>
                                                                    <span className="text-slate-700 dark:text-slate-300">{resp?.description || ''}</span>
                                                                </div>
                                                                {resp?.content && (
                                                                    <div className="text-slate-600 dark:text-slate-400">Content Types: {Object.keys(resp.content).join(', ')}</div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </section>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </Viewer.Content>
                </Viewer.Grid>
            ) : (
                <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">Unsupported or missing OpenAPI document. Ensure it contains an "openapi" or "swagger" field.</div>
            )}
        </Viewer.Root>
    )
}
