type Participant = { user_id: number, full_name: string, email: string, created_at: string }

export default defineEventHandler(async (event) => {
    const { status, data } = await callApi<Participant[]>(event, `/api/events/${idParam(event)}/registrations`)
    if (status !== 200) {
        setResponseStatus(event, status)
        return data
    }
    return data.map(({ user_id, full_name, created_at }) => ({ user_id, full_name, created_at }))
})
