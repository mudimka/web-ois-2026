<script setup lang="ts">
import type { User } from '~/types/api'

const route = useRoute()
const user = useUser()

const form = reactive({ full_name: '', email: '', password: '' })
const fieldErrors = ref<Record<string, string>>({})
const error = ref('')
const pending = ref(false)
const needLogin = ref(false)

const next = computed(() => safeNext(route.query.next))
const loginLink = computed(() => ({ path: '/login', query: route.query.next ? { next: next.value } : {} }))

const FIELD_MESSAGES: Record<string, string> = {
  email: 'Проверьте адрес почты',
  password: 'Пароль — не короче 15 символов',
  full_name: 'Имя — от 2 до 200 символов',
}

async function submit() {
  error.value = ''
  fieldErrors.value = {}
  pending.value = true
  try {
    user.value = await $fetch<User>('/bff/register', { method: 'POST', body: form })
    await navigateTo(next.value)
  }
  catch (e) {
    const failure = e as { status?: number, data?: { registered?: boolean } }
    if (failure.data?.registered) {
      needLogin.value = true
      error.value = apiErrorMessage(e)
    }
    else if (failure.status === 409) {
      fieldErrors.value = { email: 'Этот email уже зарегистрирован' }
    }
    else {
      const fields = failure.status === 422 ? apiFieldErrors(e, FIELD_MESSAGES) : {}
      if (Object.keys(fields).length) fieldErrors.value = fields
      else error.value = apiErrorMessage(e)
    }
  }
  finally {
    pending.value = false
  }
}

useSeoMeta({ title: 'Регистрация', robots: 'noindex' })
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <h1>Регистрация</h1>
    <label class="field">
      <span>Имя</span>
      <input v-model.trim="form.full_name" autocomplete="name" required minlength="2" maxlength="200" :aria-invalid="!!fieldErrors.full_name">
      <span v-if="fieldErrors.full_name" class="form__error" role="alert">{{ fieldErrors.full_name }}</span>
    </label>
    <label class="field">
      <span>Email</span>
      <input v-model="form.email" type="email" autocomplete="username" required :aria-invalid="!!fieldErrors.email">
      <span v-if="fieldErrors.email" class="form__error" role="alert">{{ fieldErrors.email }}</span>
    </label>
    <label class="field">
      <span>Пароль</span>
      <input v-model="form.password" type="password" autocomplete="new-password" required minlength="15" :aria-invalid="!!fieldErrors.password">
      <span v-if="fieldErrors.password" class="form__error" role="alert">{{ fieldErrors.password }}</span>
    </label>
    <p v-if="error" class="form__error" role="alert">{{ error }}</p>
    <p v-if="needLogin"><NuxtLink :to="loginLink">Перейти ко входу</NuxtLink></p>
    <button v-else class="button" :disabled="pending">{{ pending ? 'Регистрируем…' : 'Зарегистрироваться' }}</button>
    <p class="form__hint">Уже есть аккаунт? <NuxtLink :to="loginLink">Войти</NuxtLink></p>
  </form>
</template>
