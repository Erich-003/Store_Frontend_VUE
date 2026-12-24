<template>
  <div>
    <h1 class="page-title mb-1">Mi perfil</h1>
    <p class="muted mb-4">Puedes cambiar tu nombre, tu teléfono o tu contraseña.</p>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="saved" type="success" variant="tonal" class="mb-4">Los cambios se guardaron.</v-alert>
    <v-card class="pa-4 mb-4">
      <v-text-field :model-value="auth.user?.email" label="Correo" readonly class="mb-2" />
      <v-text-field v-model="name" label="Nombre" class="mb-2" />
      <v-text-field v-model="phone" label="Teléfono" class="mb-2" />
      <v-text-field v-model="password" label="Nueva contraseña (opcional)" type="password" class="mb-4" />
      <v-btn color="primary" :loading="saving" @click="save">Guardar cambios</v-btn>
    </v-card>
    <v-card class="pa-4">
      <h2 class="text-h6 mb-2">Borrar cuenta</h2>
      <p class="muted">Se borran tu cuenta y tus anuncios.</p>
      <v-btn color="error" variant="tonal" @click="confirm = true">Borrar mi cuenta</v-btn>
    </v-card>

    <v-dialog v-model="confirm" max-width="420">
      <v-card>
        <v-card-title>Borrar cuenta</v-card-title>
        <v-card-text>Esta acción no se puede deshacer.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="confirm = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="remove">Borrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const name = ref(auth.user?.name || '')
const phone = ref(auth.user?.phone || '')
const password = ref('')
const error = ref('')
const saved = ref(false)
const saving = ref(false)
const confirm = ref(false)
const deleting = ref(false)

async function save() {
  error.value = ''
  saved.value = false
  saving.value = true
  try {
    await auth.updateProfile({
      name: name.value.trim(),
      phone: phone.value.trim(),
      password: password.value,
    })
    password.value = ''
    saved.value = true
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function remove() {
  deleting.value = true
  try {
    await auth.deleteAccount()
    confirm.value = false
    await router.push('/entrar')
  } catch (err) {
    error.value = err.message
    confirm.value = false
  } finally {
    deleting.value = false
  }
}
</script>
