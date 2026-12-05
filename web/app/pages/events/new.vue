<script setup lang="ts">
import type { Club, EventItem, EventPayload, Room } from '~/types/api'

definePageMeta({ middleware: 'organizer' })
useSeoMeta({ title: 'Новое мероприятие', robots: 'noindex' })

const { data: options } = await useFetch<{ clubs: Club[], rooms: Room[] }>('/bff/event-form')

const error = ref('')
const pending = ref(false)

async function submit(payload: EventPayload) {
  error.value = ''
  pending.value = true
  try {
    const created = await $fetch<EventItem>('/bff/events', { method: 'POST', body: payload })
    await navigateTo(`/events/${created.id}`)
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
    heading="Новое мероприятие"
    :options="options"
    hint="Время — по Томску. После создания мероприятие уходит на модерацию."
    submit-label="Создать"
    pending-label="Создаём…"
    :pending="pending"
    :error="error"
    @submit="submit"
  />
</template>
