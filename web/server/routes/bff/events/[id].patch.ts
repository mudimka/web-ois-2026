export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    return relayApi(event, `/api/events/${idParam(event)}`, { method: 'PATCH', body })
})
