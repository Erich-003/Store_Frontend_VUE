<template>
  <div>
    <h1 class="page-title mb-1">Usuarios</h1>
    <p class="muted mb-4">La API no entrega una lista de usuarios. Escribe el número de la cuenta para activarla, desactivarla o borrarla. Ese número aparece en el anuncio, en el contacto.</p>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="message" type="success" variant="tonal" class="mb-4">{{ message }}</v-alert>
    <v-card class="pa-4">
      <v-text-field v-model="userId" label="Número de usuario" type="number" class="mb-4" />
      <div class="d-flex flex-wrap ga-2">
        <v-btn color="primary" @click="activate">Activar</v-btn>
        <v-btn variant="tonal" @click="deactivate">Desactivar</v-btn>
        <v-btn color="error" variant="tonal" @click="confirm = true">Borrar usuario</v-btn>
      </div>
    </v-card>

    <v-dialog v-model="confirm" max-width="420">
      <v-card>
        <v-card-title>Borrar usuario</v-card-title>
        <v-card-text>Se borran la cuenta y sus anuncios.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="confirm = false">Cancelar</v-btn>
          <v-btn color="error" @click="remove">Borrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const route = useRoute()
const userId = ref('')
const error = ref('')
const message = ref('')
const confirm = ref(false)

onMounted(() => {
  if (route.query.user_id) userId.value = String(route.query.user_id)
})

async function activate() {
  await run(() => api('/users/activate', { method: 'PATCH', token: auth.token, body: { user_id: Number(userId.value) } }), 'Usuario activado')
}

async function deactivate() {
  await run(() => api('/users/deactivate', { method: 'PATCH', token: auth.token, body: { user_id: Number(userId.value) } }), 'Usuario desactivado')
}

async function remove() {
  confirm.value = false
  await run(() => api('/users', { method: 'DELETE', token: auth.token, query: { user_id: Number(userId.value) } }), 'Usuario borrado')
}

async function run(action, okMessage) {
  error.value = ''
  message.value = ''
  try {
    await action()
    message.value = okMessage
  } catch (err) {
    error.value = err.message
  }
}
</script>
