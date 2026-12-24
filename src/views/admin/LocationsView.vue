<template>
  <div>
    <h1 class="page-title mb-1">Provincias y municipios</h1>
    <p class="muted mb-4">Activa o desactiva los lugares que se usan en los anuncios.</p>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

    <v-row>
      <v-col cols="12" md="5">
        <v-card>
          <v-card-title>Provincias</v-card-title>
          <v-list>
            <v-list-item
              v-for="state in states"
              :key="state.state_id"
              :active="selectedState === state.state_id"
              @click="selectState(state.state_id)"
            >
              <v-list-item-title>{{ cleanName(state.name) }}</v-list-item-title>
              <v-list-item-subtitle>{{ state.active ? 'Activa' : 'Desactivada' }}</v-list-item-subtitle>
              <template #append>
                <v-btn v-if="state.active" size="small" variant="text" @click.stop="setState(state, false)">Desactivar</v-btn>
                <v-btn v-else size="small" variant="text" color="primary" @click.stop="setState(state, true)">Activar</v-btn>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
      <v-col cols="12" md="7">
        <v-card>
          <v-card-title>Municipios</v-card-title>
          <v-card-text v-if="!selectedState" class="muted">Elige una provincia.</v-card-text>
          <v-list v-else>
            <v-list-item v-for="town in towns" :key="town.town_id">
              <v-list-item-title>{{ cleanName(town.name) }}</v-list-item-title>
              <v-list-item-subtitle>{{ town.active ? 'Activo' : 'Desactivado' }}</v-list-item-subtitle>
              <template #append>
                <v-btn v-if="town.active" size="small" variant="text" @click="setTown(town, false)">Desactivar</v-btn>
                <v-btn v-else size="small" variant="text" color="primary" @click="setTown(town, true)">Activar</v-btn>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="pa-4 mt-4">
      <p class="mb-2">La lista solo muestra lugares activos. Si desactivaste uno y ya no aparece, escribe su número para activarlo.</p>
      <v-row density="compact">
        <v-col cols="12" sm="5">
          <v-text-field v-model="stateId" label="Número de provincia" type="number" hide-details />
        </v-col>
        <v-col cols="12" sm="3">
          <v-btn color="primary" block @click="activateStateById">Activar provincia</v-btn>
        </v-col>
        <v-col cols="12" sm="5">
          <v-text-field v-model="townId" label="Número de municipio" type="number" hide-details />
        </v-col>
        <v-col cols="12" sm="3">
          <v-btn color="primary" block @click="activateTownById">Activar municipio</v-btn>
        </v-col>
      </v-row>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../../api/client'
import { useAuthStore } from '../../stores/auth'
import { cleanName } from '../../utils/format'

const auth = useAuthStore()
const states = ref([])
const towns = ref([])
const hiddenStates = ref([])
const hiddenTowns = ref([])
const selectedState = ref(null)
const error = ref('')
const stateId = ref('')
const townId = ref('')

async function loadStates() {
  const payload = await api('/states', { token: auth.token })
  states.value = (payload.data || []).concat(hiddenStates.value)
}

async function selectState(id) {
  selectedState.value = id
  const payload = await api('/towns/state', { token: auth.token, query: { state_id: id } })
  const active = payload.data || []
  towns.value = active.concat(hiddenTowns.value.filter((town) => town.state_id === id))
}

async function setState(state, active) {
  error.value = ''
  try {
    await api(active ? '/states/active' : '/states/desactive', {
      method: 'PATCH',
      token: auth.token,
      body: { state_id: state.state_id },
    })
    if (!active) hiddenStates.value = hiddenStates.value.filter((item) => item.state_id !== state.state_id).concat([{ ...state, active: false }])
    else hiddenStates.value = hiddenStates.value.filter((item) => item.state_id !== state.state_id)
    await loadStates()
  } catch (err) {
    error.value = err.message
  }
}

async function setTown(town, active) {
  error.value = ''
  try {
    await api(active ? '/towns/active' : '/towns/desactive', {
      method: 'PATCH',
      token: auth.token,
      body: { town_id: town.town_id },
    })
    if (!active) hiddenTowns.value = hiddenTowns.value.filter((item) => item.town_id !== town.town_id).concat([{ ...town, active: false }])
    else hiddenTowns.value = hiddenTowns.value.filter((item) => item.town_id !== town.town_id)
    if (selectedState.value) await selectState(selectedState.value)
  } catch (err) {
    error.value = err.message
  }
}

async function activateStateById() {
  await setState({ state_id: Number(stateId.value), name: `Provincia ${stateId.value}`, active: false }, true)
  stateId.value = ''
}

async function activateTownById() {
  await setTown({ town_id: Number(townId.value), state_id: selectedState.value, name: `Municipio ${townId.value}`, active: false }, true)
  townId.value = ''
}

onMounted(() => loadStates().catch((err) => { error.value = err.message }))
</script>
