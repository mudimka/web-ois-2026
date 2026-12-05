<script setup lang="ts">
import type { Participant } from '~/types/api'

const props = defineProps<{ eventId: number }>()

const { data: participants, status } = useFetch<Participant[]>(
  () => `/bff/events/${props.eventId}/participants`,
  { server: false },
)
</script>

<template>
  <section v-if="status === 'success' && participants" class="participants">
    <h2>Участники ({{ participants.length }})</h2>
    <p v-if="!participants.length" class="form__hint">Пока никто не записался.</p>
    <ol v-else>
      <li v-for="p in participants" :key="p.user_id">{{ p.full_name }} · {{ formatDateTime(p.created_at) }}</li>
    </ol>
  </section>
  <p v-else-if="status === 'error'" class="form__error">Не удалось загрузить участников.</p>
</template>
