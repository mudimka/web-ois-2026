<script setup lang="ts">
import type { Club, EventPage } from '~/types/api'

const route = useRoute()
const config = useRuntimeConfig()

const { data: club, error } = await useFetch<Club>(
  () => `/api/clubs/slug/${encodeURIComponent(String(route.params.slug))}`,
)

if (error.value) {
  const notFound = error.value.status === 404 || error.value.status === 422
  throw createError({
    status: notFound ? 404 : 502,
    statusText: notFound ? 'Not Found' : 'Bad Gateway',
    message: notFound ? 'Такого клуба нет' : 'Не удалось загрузить клуб',
    fatal: true,
  })
}

const { data: afisha, error: eventsError } = await useFetch<EventPage>('/api/events', {
  query: { club_id: computed(() => club.value?.id), size: 100 },
})

if (eventsError.value) {
  throw createError({ status: 502, statusText: 'Bad Gateway', message: 'Не удалось загрузить мероприятия', fatal: true })
}

useSeoMeta({
  title: () => club.value?.name,
  description: () => club.value?.description,
  ogTitle: () => club.value?.name,
  ogDescription: () => club.value?.description,
  ogImage: `${config.public.siteUrl}/og-default.png`,
  ogUrl: () => `${config.public.siteUrl}/clubs/${club.value?.slug}`,
  ogType: 'website',
  ogSiteName: 'WEB-ОИС',
  ogLocale: 'ru_RU',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <article v-if="club">
    <NuxtLink to="/" class="back">← Вся афиша</NuxtLink>
    <h1>{{ club.name }}</h1>
    <p>{{ club.description }}</p>

    <p v-if="!afisha?.items.length" class="empty">У клуба пока нет мероприятий</p>

    <div v-else class="grid">
      <EventCard v-for="event in afisha.items" :key="event.id" :event="event" />
    </div>
  </article>
</template>
