<template>
  <v-row justify="center">
    <v-col cols="12" sm="8" md="5">
      <v-card class="pa-2">
        <v-card-title class="page-title pt-4">Crear cuenta</v-card-title>
        <v-card-subtitle>La cuenta nueva es de usuario normal.</v-card-subtitle>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-form @submit.prevent="submit">
            <v-text-field v-model="name" label="Nombre" autocomplete="name" class="mb-2" />
            <v-text-field v-model="phone" label="Teléfono" autocomplete="tel" class="mb-2" />
            <v-text-field v-model="email" label="Correo" type="email" autocomplete="email" class="mb-2" />
            <v-text-field v-model="password" label="Contraseña" type="password" autocomplete="new-password" hint="Mínimo 4 caracteres" persistent-hint class="mb-4" />
            <v-btn type="button" color="primary" size="large" block :loading="loading" @click="submit">Crear cuenta</v-btn>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <span class="muted">¿Ya tienes cuenta?</span>
          <v-btn to="/entrar" variant="text" color="primary">Entrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const name = ref('')
const phone = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

function validate() {
  const cleanName = name.value.trim()
  const cleanPhone = phone.value.trim()
  const cleanEmail = email.value.trim()
  if (!cleanName || !cleanPhone || !cleanEmail || !password.value) {
    return 'Completa el nombre, el teléfono, el correo y la contraseña.'
  }
  if (cleanName.length < 2) return 'El nombre debe tener al menos 2 caracteres.'
  if (!/^[\d\s\-+()]{8,20}$/.test(cleanPhone)) return 'El teléfono no tiene un formato válido.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return 'El correo no tiene un formato válido.'
  if (password.value.length < 4) return 'La contraseña debe tener al menos 4 caracteres.'
  return ''
}

async function submit() {
  error.value = ''
  const problem = validate()
  if (problem) {
    error.value = problem
    return
  }
  loading.value = true
  try {
    await auth.register({
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: email.value.trim(),
      password: password.value,
    })
    router.push('/')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
