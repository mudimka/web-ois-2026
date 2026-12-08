import type { SeatsUpdate } from '~/types/api'

export default defineNuxtPlugin(() => {
    const live = useLiveSeats()
    const state = useLiveState()

    onNuxtReady(() => {
        connectLive({
            url: '/bff/live/seats',
            onState: (value) => { state.value = value },
            listeners: {
                snapshot(message) {
                    const items: SeatsUpdate[] = JSON.parse(message.data)
                    const next = Object.fromEntries(items.map(item => [item.event_id, item]))
                    // Снимок содержит только опубликованные будущие мероприятия. Если мы знали
                    // мероприятие, а в снимке его нет, запись на него закрыта (отменили, отклонили
                    // или оно началось), пока вкладка была без связи.
                    for (const [id, old] of Object.entries(live.value)) {
                        if (!(id in next)) next[Number(id)] = { ...old, free_seats: 0, status: 'closed' }
                    }
                    live.value = next
                },
                seats(message) {
                    const update: SeatsUpdate = JSON.parse(message.data)
                    live.value[update.event_id] = update
                },
            },
        })
    })
})
