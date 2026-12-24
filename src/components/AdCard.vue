<template>
  <v-card :to="`/anuncios/${ad.id}`" class="h-100">
    <v-img v-if="src" :src="src" height="160" cover color="#e7e1d8" />
    <div v-else class="d-flex align-center justify-center muted" style="height: 160px; background: #e7e1d8">Sin foto</div>
    <v-card-item>
      <v-card-title>{{ ad.name }}</v-card-title>
      <v-card-subtitle>{{ cleanName(ad.town_name) }} · {{ ad.category_name }}</v-card-subtitle>
    </v-card-item>
    <v-card-text class="d-flex justify-space-between align-center">
      <span class="price">{{ formatPrice(ad.price) }}</span>
      <v-chip size="small" variant="tonal">{{ ad.status }}</v-chip>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'
import { imageSrc } from '../utils/images'
import { cleanName, formatPrice } from '../utils/format'

const props = defineProps({
  ad: { type: Object, required: true },
})

const src = computed(() => imageSrc(props.ad.miniature))
</script>
