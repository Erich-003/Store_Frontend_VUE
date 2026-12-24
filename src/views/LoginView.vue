<template>
  <v-row justify="center">
    <v-col cols="12" sm="8" md="5">
      <v-card class="pa-2">
        <v-card-title class="page-title pt-4">Entrar</v-card-title>
        <v-card-subtitle>Usa tu teléfono y tu contraseña.</v-card-subtitle>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-form @submit.prevent="submit">
            <v-text-field v-model="phone" label="Teléfono" autocomplete="tel" class="mb-2" />
            <v-text-field v-model="password" label="Contraseña" type="password" autocomplete="current-password" class="mb-4" />
            <v-btn type="button" color="primary" size="large" block :loading="loading" @click="submit">Entrar</v-btn>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <span class="muted">¿No tienes cuenta?</span>
          <v-btn to="/registro" variant="text" color="primary">Crear cuenta</v-btn>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const phone = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(phone.value.trim(), password.value)
    router.push(route.query.next || '/')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
