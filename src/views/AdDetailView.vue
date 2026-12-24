<template>
  <div>
    <v-btn variant="text" class="mb-2" to="/">Volver a anuncios</v-btn>
    <v-alert v-if="error" type="error" variant="tonal">{{ error }}</v-alert>
    <div v-else-if="loading" class="muted">Cargando anuncio...</div>
    <v-card v-else-if="ad">
      <v-carousel v-if="pictures.length" height="320" hide-delimiter-background show-arrows="hover">
        <v-carousel-item v-for="picture in pictures" :key="picture.picture_id" :src="imageSrc(picture.base64)" cover />
      </v-carousel>
      <v-sheet v-else height="180" color="#e7e1d8" class="d-flex align-center justify-center muted">Sin fotos</v-sheet>
      <v-card-item>
        <v-card-title class="page-title">{{ ad.name }}</v-card-title>
        <v-card-subtitle>{{ cleanName(ad.town_name) }} · {{ ad.category_name }} · {{ ad.status }}</v-card-subtitle>
      </v-card-item>
      <v-card-text>
        <p class="price mb-4">{{ formatPrice(ad.price) }}</p>
        <p>{{ ad.description }}</p>
        <v-divider class="my-4" />
        <p class="mb-1"><strong>Contacto:</strong> {{ ad.contact?.name }}</p>
        <p class="mb-1">Teléfono: {{ ad.contact?.phone }}</p>
        <p class="mb-0">Correo: {{ ad.contact?.email }}</p>
      </v-card-text>
      <v-card-actions v-if="canEdit" class="px-4 pb-4">
        <v-btn color="primary" :to="`/anuncios/${ad.id}/editar`">Editar</v-btn>
        <v-btn color="error" variant="tonal" @click="confirmDelete = true">Borrar</v-btn>
        <v-btn v-if="auth.isAdmin && ad.contact?.id" variant="text" :to="`/admin/usuarios?user_id=${ad.contact.id}`">Ver usuario</v-btn>
      </v-card-actions>
    </v-card>

    <v-dialog v-model="confirmDelete" max-width="420">
      <v-card>
        <v-card-title>Borrar anuncio</v-card-title>
        <v-card-text>Esta acción no se puede deshacer.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="confirmDelete = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="remove">Borrar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, inject, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api/client'
import { useAuthStore } from '../stores/auth'
import { cleanName, formatPrice } from '../utils/format'
import { imageSrc } from '../utils/images'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const showNotice = inject('showNotice')
const ad = ref(null)
const loading = ref(false)
const error = ref('')
const confirmDelete = ref(false)
const deleting = ref(false)

const pictures = computed(() => ad.value?.pictures || [])
const canEdit = computed(() => {
  if (!auth.isLoggedIn || !ad.value) return false
  return auth.isAdmin || ad.value.contact?.id === auth.user?.user_id
})

onMounted(async () => {
  loading.value = true
  try {
    const payload = await api(`/ads/${route.params.id}`, { token: auth.token || undefined })
    ad.value = payload.data
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
})

async function remove() {
  deleting.value = true
  try {
    await api(`/ads/${ad.value.id}`, { method: 'DELETE', token: auth.token })
    showNotice('Anuncio borrado')
    router.push('/mis-anuncios')
  } catch (err) {
    error.value = err.message
    confirmDelete.value = false
  } finally {
    deleting.value = false
  }
}
</script>
