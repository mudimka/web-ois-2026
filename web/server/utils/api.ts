import type { H3Event } from 'h3'

type ApiOptions = {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT'
    body?: unknown
}

export async function callApi<T = unknown>(event: H3Event, path: string, options: ApiOptions = {}) {
    const { apiInternalUrl } = useRuntimeConfig(event)
    const cookie = getRequestHeader(event, 'cookie')

    const response = await $fetch.raw<T>(path, {
        baseURL: apiInternalUrl,
        method: options.method,
        body: options.body as Record<string, unknown>,
        headers: cookie ? { cookie } : {},
        ignoreResponseError: true
    })

    for (const setCookie of response.headers.getSetCookie()) {
        appendResponseHeader(event, 'set-cookie', setCookie)
    }

    return { status: response.status, data: response._data as T }
}

export async function relayApi(event: H3Event, path: string, options: ApiOptions = {}) {
    const {status, data} = await callApi(event, path, options)
    setResponseStatus(event, status)
    return data ?? null
}

export function idParam(event: H3Event, name = 'id'): string {
    const value = getRouterParam(event, name) ?? ''
    if (!/^\d+$/.test(value)) {
        throw createError({ status: 404, statusText: 'Not Found' })
    }
    return value
}

/**
 * Проксирует SSE-поток API и обрывает его, когда браузер ушёл.
 *
 * Обычный routeRules-прокси Nitro не передаёт API закрытие соединения клиентом: запрос к API
 * остаётся открытым, и счётчик «сейчас смотрят» никогда не уменьшается. Здесь запрос к API
 * отменяется через AbortController, как только закрылось соединение с браузером.
 */
export async function streamApi(event: H3Event, path: string) {
    const { apiInternalUrl } = useRuntimeConfig(event)
    const cookie = getRequestHeader(event, 'cookie')
    const controller = new AbortController()
    event.node.res.on('close', () => controller.abort())

    const response = await fetch(new URL(path, apiInternalUrl), {
        headers: { accept: 'text/event-stream', ...(cookie ? { cookie } : {}) },
        signal: controller.signal,
    })

    setResponseStatus(event, response.status)
    setResponseHeaders(event, {
        'content-type': response.headers.get('content-type') ?? 'text/event-stream',
        'cache-control': 'no-cache',
        'x-accel-buffering': 'no',
    })
    if (!response.body) return null

    const reader = response.body.getReader()
    return new ReadableStream({
        async pull(stream) {
            try {
                const { done, value } = await reader.read()
                if (done) stream.close()
                else stream.enqueue(value)
            }
            catch {
                stream.close()
            }
        },
        cancel() {
            controller.abort()
        },
    })
}

