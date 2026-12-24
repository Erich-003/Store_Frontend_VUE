<template>
  <div>
    <h1 class="page-title mb-1">{{ isEdit ? 'Editar anuncio' : 'Publicar anuncio' }}</h1>
    <p class="muted mb-4">Completa los datos. Las fotos son opcionales.</p>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <div v-if="loading" class="muted">Cargando datos del anuncio...</div>
    <v-card v-else class="pa-4">
      <v-form @submit.prevent="submit">
        <v-text-field v-model="form.name" label="Título" class="mb-2" />
        <v-text-field v-model="form.price" label="Precio" type="number" min="0" step="0.01" class="mb-2" />
        <v-textarea v-model="form.description" label="Descripción" rows="4" class="mb-2" />
        <v-select v-model="form.status" :items="statuses" label="Estado del anuncio" class="mb-2" />
        <v-select v-model="form.category_id" :items="categoryItems" item-title="title" item-value="value" label="Categoría" class="mb-2" />
        <v-select v-model="stateId" :items="stateItems" item-title="title" item-value="value" label="Provincia" class="mb-2" />
        <v-select v-model="form.town_id" :items="townItems" item-title="title" item-value="value" label="Municipio" class="mb-2" :disabled="!stateId" />

        <p class="mb-2">Fotos (máximo 8)</p>
        <v-file-input
          v-model="files"
          label="Elegir fotos"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          prepend-icon="mdi-camera"
          show-size
          class="mb-2"
        />
        <div v-if="previews.length" class="d-flex flex-wrap ga-2 mb-4">
          <img
            v-for="preview in previews"
            :key="preview"
            :src="preview"
            alt="Vista previa de la foto"
            class="photo-preview"
          />
        </div>
        <v-checkbox v-if="isEdit" v-model="replaceImages" label="Cambiar las fotos actuales por las nuevas" hide-details class="mb-4" />

        <div class="d-flex ga-2">
          <v-btn type="button" color="primary" :loading="saving" :disabled="loading" @click="submit">{{ isEdit ? 'Guardar cambios' : 'Publicar' }}</v-btn>
          <v-btn variant="text" to="/mis-anuncios">Cancelar</v-btn>
        </div>
      </v-form>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api/client'
import { useAuthStore } from '../stores/auth'
import { AD_STATUSES, cleanName } from '../utils/format'
import { fileToApiImage, imageSrc } from '../utils/images'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const isEdit = computed(() => Boolean(route.params.id))
const statuses = AD_STATUSES
const error = ref('')
const loading = ref(true)
const saving = ref(false)
const files = ref([])
const replaceImages = ref(false)
const existingImages = ref([])
const selectedPreviews = ref([])
const categories = ref([])
const states = ref([])
const towns = ref([])
const stateId = ref(null)

const form = reactive({
  name: '',
  price: '',
  description: '',
  status: 'Se vende',
  category_id: null,
  town_id: null,
})

const categoryItems = computed(() => categories.value.map((item) => ({ title: item.name, value: item.category_id })))
const stateItems = computed(() => states.value.map((item) => ({ title: cleanName(item.name), value: item.state_id })))
const townItems = computed(() => towns.value.map((item) => ({ title: cleanName(item.name), value: item.town_id })))
const previews = computed(() => {
  if (selectedPreviews.value.length) return selectedPreviews.value
  return existingImages.value.map((item) => imageSrc(item)).filter(Boolean)
})

function chosenFiles(value) {
  if (!value) return []
  return (Array.isArray(value) ? value : [value]).filter((item) => item instanceof File)
}

function clearSelectedPreviews() {
  selectedPreviews.value.forEach((url) => URL.revokeObjectURL(url))
  selectedPreviews.value = []
}

watch(stateId, async (id) => {
  towns.value = []
  if (!id) return
  const payload = await api('/towns/state', { token: auth.token, query: { state_id: id } })
  towns.value = payload.data || []
  if (!towns.value.some((town) => town.town_id === form.town_id)) form.town_id = null
})

watch(files, (value) => {
  clearSelectedPreviews()
  const chosen = chosenFiles(value)
  selectedPreviews.value = chosen.map((file) => URL.createObjectURL(file))
  if (chosen.length) replaceImages.value = true
})

async function loadCatalog() {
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
}

async function loadAd() {
  const payload = await api(`/ads/${route.params.id}`, { token: auth.token })
  const ad = payload.data
  if (!auth.isAdmin && ad.contact?.id !== auth.user.user_id) {
    throw new Error('Solo puedes editar tus anuncios.')
  }
  form.name = ad.name
  form.price = ad.price
  form.description = ad.description
  form.status = ad.status
  existingImages.value = (ad.pictures || []).map((picture) => picture.base64)

  const category = categories.value.find((item) => item.name === ad.category_name || item.name.endsWith(` / ${ad.category_name}`))
  form.category_id = category?.category_id || null

  const allTowns = await api('/towns', { token: auth.token })
  const town = (allTowns.data || []).find((item) => cleanName(item.name) === cleanName(ad.town_name))
  if (town) {
    stateId.value = town.state_id
    form.town_id = town.town_id
  }
}

async function submit() {
  error.value = ''
  saving.value = true
  try {
    if (!form.name.trim() || form.price === '' || !form.description.trim() || !form.category_id || !form.town_id) {
      throw new Error('Completa el título, el precio, la descripción, la categoría y el municipio.')
    }
    const body = {
      name: form.name.trim(),
      price: Number(form.price),
      description: form.description.trim(),
      status: form.status,
      category_id: form.category_id,
      town_id: form.town_id,
    }
    if (!isEdit.value || replaceImages.value) {
      const chosen = chosenFiles(files.value)
      if (chosen.length > 8) throw new Error('Puedes subir hasta 8 fotos.')
      body.images = []
      for (const file of chosen) body.images.push(await fileToApiImage(file))
    }

    if (isEdit.value) {
      await api(`/ads/${route.params.id}`, { method: 'PATCH', token: auth.token, body })
      router.push(`/anuncios/${route.params.id}`)
    } else {
      const payload = await api('/ads', { method: 'POST', token: auth.token, body })
      const adId = payload?.data?.ad_id
      if (!adId) throw new Error('El anuncio se publicó, pero no se pudo abrir.')
      await router.push(`/anuncios/${adId}`)
    }
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

onBeforeUnmount(() => {
  clearSelectedPreviews()
})

onMounted(async () => {
  try {
    await loadCatalog()
    if (isEdit.value) await loadAd()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.photo-preview {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 8px;
  background: #e7e2da;
}
</style>
