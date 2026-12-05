type RegisterBody = { email?: unknown, full_name?: unknown, password?: unknown }

export default defineEventHandler(async (event) => {
    const body = await readBody<RegisterBody | null>(event)
    const credentials = { email: body?.email, password: body?.password }

    const created = await callApi(event, '/api/auth/register', {
        method: 'POST',
        body: { ...credentials, full_name: body?.full_name },
    })
    if (created.status !== 201) {
        setResponseStatus(event, created.status)
        return created.data
    }

    try {
        const login = await callApi(event, '/api/auth/login', { method: 'POST', body: credentials })
        if (login.status === 201) {
            setResponseStatus(event, 201)
            return login.data
        }
    }
    catch {
    }

    setResponseStatus(event, 502)
    return {
        detail: 'Аккаунт создан, но войти автоматически не получилось. Войдите с тем же email и паролем.',
        registered: true,
    }
})
