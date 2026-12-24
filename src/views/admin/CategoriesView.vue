<template>
  <div>
    <h1 class="page-title mb-1">Categorías</h1>
    <p class="muted mb-4">Crea categorías, apágalas o bórralas si ya no se usan.</p>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

    <v-card class="pa-4 mb-4">
      <v-text-field v-model="name" label="Nombre de la categoría" class="mb-2" />
      <v-select v-model="parentId" :items="parentItems" item-title="title" item-value="value" label="Categoría principal" class="mb-4" />
      <v-btn color="primary" :loading="saving" @click="create">Crear categoría</v-btn>
    </v-card>

    <v-card>
      <v-list>
        <template v-for="category in visible" :key="category.category_id">
          <v-list-item>
            <v-list-item-title>{{ category.label }}</v-list-item-title>
            <v-list-item-subtitle>{{ category.active ? 'Activa' : 'Desactivada' }}</v-list-item-subtitle>
            <template #append>
              <v-btn v-if="category.active" size="small" variant="text" @click="setActive(category, false)">Desactivar</v-btn>
              <v-btn v-else size="small" variant="text" color="primary" @click="setActive(category, true)">Activar</v-btn>
              <v-btn size="small" variant="text" color="error" @click="remove(category)">Borrar</v-btn>
            </template>
          </v-list-item>
        </template>
      </v-list>
    </v-card>

    <v-card class="pa-4 mt-4">
      <p class="mb-2">Si una categoría desactivada ya no aparece, escribe su número para volver a activarla.</p>
      <div class="d-flex ga-2">
        <v-text-field v-model="reactivateId" label="Número de categoría" type="number" hide-details />
        <v-btn color="primary" @click="reactivateById">Activar</v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const categories = ref([])
const hidden = ref([])
const name = ref('')
const parentId = ref(0)
const error = ref('')
const saving = ref(false)
const reactivateId = ref('')

const parentItems = computed(() => [
  { title: 'Ninguna, es principal', value: 0 },
  ...categories.value.filter((item) => item.parent_id === 0).map((item) => ({ title: item.name, value: item.category_id })),
])

const visible = computed(() => {
  const rows = categories.value.map((item) => ({
    ...item,
    label: item.parent_id ? `Subcategoría: ${item.name}` : item.name,
  }))
  return rows.concat(hidden.value.map((item) => ({ ...item, label: item.name, active: false })))
})

async function load() {
  error.value = ''
  const payload = await api('/categories/show_all', { token: auth.token })
  const parents = payload.data || []
  const rows = []
  for (const parent of parents) {
    rows.push(parent)
    const sub = await api('/categories/sub', { token: auth.token, query: { category_id: parent.category_id } })
    rows.push(...(sub.data || []))
  }
  categories.value = rows
}

async function create() {
  error.value = ''
  saving.value = true
  try {
    await api('/categories', {
      method: 'POST',
      token: auth.token,
      body: { name: name.value.trim(), parent_id: parentId.value || 0 },
    })
    name.value = ''
    parentId.value = 0
    await load()
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function setActive(category, active) {
  error.value = ''
  try {
    await api(active ? '/categories/active' : '/categories/desactive', {
      method: 'PATCH',
      token: auth.token,
      body: { category_id: category.category_id },
    })
    if (!active) hidden.value = hidden.value.filter((item) => item.category_id !== category.category_id).concat([{ ...category, active: false }])
    else hidden.value = hidden.value.filter((item) => item.category_id !== category.category_id)
    await load()
  } catch (err) {
    error.value = err.message
  }
}

async function reactivateById() {
  await setActive({ category_id: Number(reactivateId.value), name: `Categoría ${reactivateId.value}` }, true)
  reactivateId.value = ''
}

async function remove(category) {
  error.value = ''
  try {
    await api('/categories', {
      method: 'DELETE',
      token: auth.token,
      query: { category_id: category.category_id },
    })
    hidden.value = hidden.value.filter((item) => item.category_id !== category.category_id)
    await load()
  } catch (err) {
    error.value = err.message
  }
}

onMounted(() => load().catch((err) => { error.value = err.message }))
</script>
