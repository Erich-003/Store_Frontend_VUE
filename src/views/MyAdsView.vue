<template>
  <div>
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="page-title">Mis anuncios</h1>
        <p class="muted mb-0">Aquí puedes revisar, cambiar o borrar lo que publicaste.</p>
      </div>
      <v-btn color="secondary" to="/anuncios/nuevo">Publicar anuncio</v-btn>
    </div>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <div v-if="loading" class="muted">Cargando...</div>
    <div v-else-if="!ads.length" class="muted">Todavía no has publicado anuncios.</div>
    <div v-else class="ad-grid">
      <AdCard v-for="ad in ads" :key="ad.id" :ad="ad" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import AdCard from '../components/AdCard.vue'
import { api } from '../api/client'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const ads = ref([])
const loading = ref(false)
const error = ref('')

async function listCatalog() {
  const rows = []
  let page = 1
  while (page <= 20) {
    const payload = await api('/ads', {
      token: auth.token,
      query: { page, per_page: 100 },
    })
    const chunk = payload.data || []
    rows.push(...chunk)
    if (chunk.length < 100) break
    page += 1
  }
  return rows
}

onMounted(async () => {
  loading.value = true
  try {
    if (auth.isAdmin) {
      const payload = await api('/ads', {
        token: auth.token,
        query: { user_id: auth.user.user_id, per_page: 100 },
      })
      ads.value = payload.data || []
      return
    }

    // The public list no longer includes the owner, so each ad is opened to keep only this account's ads.
    const listed = await listCatalog()
    const mine = []
    for (const ad of listed) {
      const detail = await api(`/ads/${ad.id}`, { token: auth.token })
      if (detail.data?.contact?.id === auth.user.user_id) mine.push(ad)
    }
    ads.value = mine
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
})
</script>
