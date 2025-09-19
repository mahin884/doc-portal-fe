export function methodBadgeClass(method) {
    const base = 'inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold border'
    const map = {
        GET: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:border-emerald-400/30',
        POST: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-400/10 dark:text-sky-300 dark:border-sky-400/30',
        PUT: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/30',
        DELETE: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-400/10 dark:text-rose-300 dark:border-rose-400/30',
        PATCH: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-400/10 dark:text-violet-300 dark:border-violet-400/30',
        HEAD: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        OPTIONS: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        TRACE: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    }
    return `${base} ${map[method] || map.HEAD}`
}

export function sanitizeMarkdown(text) {
    if (!text || typeof text !== 'string') return ''
    return text
        .replace(/<\/(script|style)>/gi, '')
        .replace(/<(script|style)[\s\S]*?>[\s\S]*?<\/(script|style)>/gi, '')
        .replace(/on[a-z]+\s*=\s*"[^"]*"/gi, '')
        .replace(/on[a-z]+\s*=\s*'[^']*'/gi, '')
        .replace(/javascript:/gi, '')
}


