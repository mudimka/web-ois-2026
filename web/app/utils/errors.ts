export function apiErrorMessage(error: unknown): string {
    const detail = (error as { data?: { detail?: unknown } } | null)?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
        return detail
            .map(item => String((item as { msg?: string }).msg ?? '').replace(/^Value error, /, ''))
            .join('; ')
    }
    return 'Не удалось связаться с сервером. Попробуйте ещё раз.'
}

export function apiFieldErrors(error: unknown, messages: Record<string, string>): Record<string, string> {
    const detail = (error as { data?: { detail?: unknown } } | null)?.data?.detail
    const result: Record<string, string> = {}
    if (!Array.isArray(detail)) return result
    for (const item of detail) {
        const loc = (item as { loc?: unknown[] }).loc
        const field = Array.isArray(loc) ? loc[loc.length - 1] : undefined
        if (typeof field === 'string' && messages[field]) result[field] = messages[field]
    }
    return result
}
