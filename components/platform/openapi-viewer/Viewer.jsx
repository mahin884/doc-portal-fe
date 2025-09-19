"use client"

import { createContext, useContext } from 'react'

const OpenApiCtx = createContext(null)

export function useOpenApiCtx() {
    const ctx = useContext(OpenApiCtx)
    if (!ctx) throw new Error('OpenApiViewer: missing context. Wrap with <Viewer.Root>.')
    return ctx
}

function Root({ value, children }) {
    return (
        <OpenApiCtx.Provider value={value}>
            <div className="openapi-doc rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                {children}
            </div>
        </OpenApiCtx.Provider>
    )
}

function Header() {
    const { meta } = useOpenApiCtx()
    const { title, versionText, specBadge, tenantBadge, servers, serverIndex, setServerIndex } = meta
    return (
        <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <strong className="text-slate-900 dark:text-slate-100">{title}</strong>
                {versionText && (
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-mono text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/10 dark:text-indigo-300">{versionText}</span>
                )}
                <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs font-mono text-violet-700 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300">{specBadge}</span>
                {tenantBadge && (
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-mono text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300">{tenantBadge}</span>
                )}
            </div>
            <div className="flex items-center gap-2">
                {servers.length > 0 && (
                    <select
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        value={serverIndex}
                        onChange={(e) => setServerIndex(Number(e.target.value))}
                    >
                        {servers.map((s, idx) => (
                            <option key={idx} value={idx}>{s.url}{s.description ? ` — ${s.description}` : ''}</option>
                        ))}
                    </select>
                )}
            </div>
        </div>
    )
}

function Sidebar() {
    const { allTags, operationsByTag, ui } = useOpenApiCtx()
    const { selectedTag, setSelectedTag, search, setSearch } = ui
    const total = Object.values(operationsByTag).reduce((n, arr) => n + arr.length, 0)
    return (
        <aside className="rounded-lg border border-slate-200 p-3 dark:border-slate-700 lg:sticky lg:top-20 lg:h-fit">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Tags</div>
            <ul className="space-y-1">
                {allTags.map((t) => (
                    <li key={t}>
                        <button
                            className={`w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800 ${selectedTag === t ? 'bg-slate-100 font-semibold dark:bg-slate-800/70' : 'text-slate-700 dark:text-slate-300'}`}
                            onClick={() => setSelectedTag(t)}
                        >
                            <span>{t === '_untagged' ? 'Untagged' : t}</span>
                            <span className="float-right text-xs text-slate-500 dark:text-slate-400">
                                {t === 'All' ? total : (operationsByTag[t]?.length || 0)}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            <div className="mt-4">
                <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Search</div>
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter by path, method, or summary…"
                    className="w-full rounded border border-slate-200 px-2 py-1 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500"
                />
            </div>
        </aside>
    )
}

function Content({ children }) {
    return <main className="space-y-3">{children}</main>
}

function Grid({ children }) {
    return <div className="mt-3 grid gap-4 lg:grid-cols-[280px_1fr]">{children}</div>
}

const Viewer = { Root, Header, Sidebar, Content, Grid }
export default Viewer


