<script setup lang="ts">
import type { Club, EventItem, EventPayload, Room } from '~/types/api'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Изменение мероприятия', robots: 'noindex' })

const route = useRoute()
const user = useUser()
const id = String(route.params.id)

const { data: event, error: loadError } = await useFetch<EventItem>(`/api/events/${id}`)

if (loadError.value) {
  const notFound = loadError.value.status === 404 || loadError.value.status === 422
  throw createError({
    status: notFound ? 404 : 502,
    statusText: notFound ? 'Not Found' : 'Bad Gateway',
    message: notFound ? 'Такого мероприятия нет' : 'Не удалось загрузить мероприятие',
    fatal: true,
  })
}

if (!event.value || !canManageEvent(user.value, event.value)) {
  throw createError({
    status: 403,
    statusText: 'Forbidden',
    message: 'Изменять мероприятие могут организаторы его клуба',
    fatal: true,
  })
}

const { data: options } = await useFetch<{ clubs: Club[], rooms: Room[] }>('/bff/event-form')

const error = ref('')
const pending = ref(false)

async function submit({ club_id: _club, ...changes }: EventPayload) {
  error.value = ''
  pending.value = true
  try {
    await $fetch(`/bff/events/${id}`, { method: 'PATCH', body: changes })
    await navigateTo(`/events/${id}`)
  }
  catch (e) {
    error.value = apiErrorMessage(e)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <EventForm
    heading="Изменение мероприятия"
    :options="options"
    :initial="event!"
    hint="Время — по Томску. Клуб у мероприятия изменить нельзя."
    submit-label="Сохранить"
    pending-label="Сохраняем…"
    :pending="pending"
    :error="error"
    @submit="submit"
  />
</template>
