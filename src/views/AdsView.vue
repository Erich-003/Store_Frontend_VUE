<template>
  <div>
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="page-title">Anuncios</h1>
        <p class="muted mb-0">Busca por nombre, precio, categoría o lugar.</p>
      </div>
      <v-btn color="secondary" to="/anuncios/nuevo">Publicar anuncio</v-btn>
    </div>

    <v-card class="mb-4 pa-4">
      <v-row density="compact">
        <v-col cols="12" md="4">
          <v-text-field v-model="filters.text" label="Buscar" hide-details clearable @keyup.enter="search" />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-select v-model="filters.status" :items="statusItems" label="Estado del anuncio" hide-details clearable />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-select v-model="filters.category_id" :items="categoryItems" item-title="title" item-value="value" label="Categoría" hide-details clearable />
        </v-col>
        <v-col cols="6" md="3">
          <v-text-field v-model="filters.min_price" label="Precio mínimo" type="number" min="0" hide-details />
        </v-col>
        <v-col cols="6" md="3">
          <v-text-field v-model="filters.max_price" label="Precio máximo" type="number" min="0" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filters.state_id" :items="stateItems" item-title="title" item-value="value" label="Provincia" hide-details clearable />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filters.town_id" :items="townItems" item-title="title" item-value="value" label="Municipio" hide-details clearable :disabled="!filters.state_id" />
        </v-col>
      </v-row>
      <div class="d-flex ga-2 mt-4">
        <v-btn color="primary" :loading="loading" @click="search">Buscar</v-btn>
        <v-btn variant="text" @click="reset">Limpiar</v-btn>
      </div>
    </v-card>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-else-if="!auth.isAdmin" type="info" variant="tonal" class="mb-4">
      Aquí ves tus anuncios. Para encontrar los de otras personas, escribe un nombre y pulsa Buscar.
    </v-alert>

    <div v-if="loading" class="muted">Cargando anuncios...</div>
    <div v-else-if="!ads.length" class="muted">No hay anuncios con esos datos.</div>
    <div v-else class="ad-grid">
      <AdCard v-for="ad in ads" :key="ad.id" :ad="ad" />
    </div>

    <div class="d-flex justify-center ga-2 mt-6">
      <v-btn variant="tonal" :disabled="page <= 1 || loading" @click="changePage(page - 1)">Anterior</v-btn>
      <v-btn variant="tonal" :disabled="!hasNext || loading" @click="changePage(page + 1)">Siguiente</v-btn>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AdCard from '../components/AdCard.vue'
import { api } from '../api/client'
import { useAuthStore } from '../stores/auth'
import { AD_STATUSES, cleanName } from '../utils/format'

const auth = useAuthStore()
const loading = ref(false)
const error = ref('')
const ads = ref([])
const page = ref(1)
const hasNext = ref(false)
const categories = ref([])
const states = ref([])
const towns = ref([])
const perPage = 12

const filters = reactive({
  text: '',
  status: null,
  category_id: null,
  min_price: '',
  max_price: '',
  state_id: null,
  town_id: null,
})

const statusItems = AD_STATUSES
const categoryItems = computed(() => categories.value.map((item) => ({ title: item.name, value: item.category_id })))
const stateItems = computed(() => states.value.map((item) => ({ title: cleanName(item.name), value: item.state_id })))
const townItems = computed(() => towns.value.map((item) => ({ title: cleanName(item.name), value: item.town_id })))

watch(() => filters.state_id, async (stateId) => {
  filters.town_id = null
  towns.value = []
  if (!stateId) return
  const payload = await api('/towns/state', { token: auth.token, query: { state_id: stateId } })
  towns.value = payload.data || []
})

function matchesExtraFilters(ad) {
  if (filters.status && ad.status !== filters.status) return false
  if (filters.min_price !== '' && Number(ad.price) < Number(filters.min_price)) return false
  if (filters.max_price !== '' && Number(ad.price) > Number(filters.max_price)) return false
  const category = categories.value.find((item) => item.category_id === filters.category_id)
  if (category && ad.category_name !== category.name) return false
  const town = towns.value.find((item) => item.town_id === filters.town_id)
  if (town && cleanName(ad.town_name) !== cleanName(town.name)) return false
  return true
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const payload = await api('/ads', {
      token: auth.token,
      query: {
        text: filters.text,
        status: filters.status,
        category_id: filters.category_id,
        town_id: filters.town_id,
        min_price: filters.min_price,
        max_price: filters.max_price,
        page: page.value,
        per_page: perPage,
      },
    })
    let rows = payload.data || []
    hasNext.value = rows.length === perPage

    if (!auth.isAdmin && filters.text) {
      try {
        const found = await api('/ads/search', { token: auth.token, query: { name: filters.text } })
        const seen = new Set(rows.map((ad) => ad.id))
        const extra = (found.data || []).filter((ad) => !seen.has(ad.id) && matchesExtraFilters(ad))
        rows = rows.concat(extra)
      } catch (err) {
        if (err.status !== 404) throw err
      }
    }

    ads.value = rows
  } catch (err) {
    error.value = err.message
    ads.value = []
  } finally {
    loading.value = false
  }
}

function search() {
  page.value = 1
  load()
}

function reset() {
  filters.text = ''
  filters.status = null
  filters.category_id = null
  filters.min_price = ''
  filters.max_price = ''
  filters.state_id = null
  filters.town_id = null
  search()
}

function changePage(next) {
  page.value = next
  load()
}

onMounted(async () => {
  const [categoryPayload, statePayload] = await Promise.all([
    api('/categories/show_all', { token: auth.token }),
    api('/states', { token: auth.token }),
  ])
  const parents = categoryPayload.data || []
  const children = []
  for (const parent of parents) {
    const sub = await api('/categories/sub', { token: auth.token, query: { category_id: parent.category_id } })
    ;(sub.data || []).forEach((child) => children.push({ ...child, name: `${parent.name} / ${child.name}` }))
  }
  categories.value = parents.concat(children)
  states.value = statePayload.data || []
  await load()
})
</script>
