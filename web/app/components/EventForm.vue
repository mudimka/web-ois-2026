<script setup lang="ts">
import type { Club, EventItem, EventPayload, Room } from '~/types/api'

const props = defineProps<{
  heading: string
  options: { clubs: Club[], rooms: Room[] } | null | undefined
  initial?: EventItem
  hint: string
  submitLabel: string
  pendingLabel: string
  pending: boolean
  error: string
}>()

const emit = defineEmits<{ submit: [payload: EventPayload] }>()

const onlyClub = props.options?.clubs.length === 1 ? props.options.clubs[0]!.id : null
const starts = props.initial ? tomskParts(props.initial.starts_at) : null
const ends = props.initial ? tomskParts(props.initial.ends_at) : null

const form = reactive({
  title: props.initial?.title ?? '',
  description: props.initial?.description ?? '',
  club_id: (props.initial?.club_id ?? onlyClub) as number | null,
  room_id: (props.initial?.room_id ?? null) as number | null,
  date: starts?.date ?? '',
  start: starts?.time ?? '18:00',
  end: ends?.time ?? '20:00',
  capacity: props.initial?.capacity ?? 30,
})
const room = computed(() => props.options?.rooms.find(r => r.id === form.room_id))

const tomsk = (date: string, time: string) => `${date}T${time}:00+07:00`

function submit() {
  emit('submit', {
    title: form.title,
    description: form.description,
    club_id: form.club_id,
    room_id: form.room_id,
    starts_at: tomsk(form.date, form.start),
    ends_at: tomsk(form.date, form.end),
    capacity: form.capacity,
  })
}
</script>

<template>
  <form class="form form--wide" @submit.prevent="submit">
    <h1>{{ heading }}</h1>

    <label class="field">
      <span>Название</span>
      <input v-model.trim="form.title" required minlength="3" maxlength="200">
    </label>

    <label class="field">
      <span>Описание</span>
      <textarea v-model.trim="form.description" rows="4" maxlength="5000" />
    </label>

    <div class="form__row">
      <label class="field">
        <span>Клуб</span>
        <select v-model.number="form.club_id" required :disabled="!!initial">
          <option :value="null" disabled>Выберите клуб</option>
          <option v-for="club in options?.clubs" :key="club.id" :value="club.id">{{ club.name }}</option>
        </select>
      </label>
      <label class="field">
        <span>Аудитория</span>
        <select v-model.number="form.room_id" required>
          <option :value="null" disabled>Выберите аудиторию</option>
          <option v-for="r in options?.rooms" :key="r.id" :value="r.id">{{ r.name }} — до {{ r.capacity }} мест</option>
        </select>
      </label>
    </div>

    <div class="form__row">
      <label class="field">
        <span>Дата</span>
        <input v-model="form.date" type="date" required>
      </label>
      <label class="field">
        <span>Начало</span>
        <input v-model="form.start" type="time" required>
      </label>
      <label class="field">
        <span>Конец</span>
        <input v-model="form.end" type="time" required>
      </label>
      <label class="field">
        <span>Мест</span>
        <input v-model.number="form.capacity" type="number" required min="1" :max="room?.capacity ?? 1000">
      </label>
    </div>

    <p class="form__hint">{{ hint }}</p>
    <p v-if="error" class="form__error" role="alert">{{ error }}</p>
    <button class="button" :disabled="pending">{{ pending ? pendingLabel : submitLabel }}</button>
  </form>
</template>
