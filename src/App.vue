<template>
  <v-app>
    <v-app-bar color="primary" density="comfortable">
      <v-app-bar-title class="font-weight-bold">
        <router-link to="/" class="text-white text-decoration-none">La Rikera</router-link>
      </v-app-bar-title>
      <template v-if="!mobile">
        <v-btn to="/" variant="text">Anuncios</v-btn>
        <template v-if="auth.isLoggedIn">
          <v-btn to="/mis-anuncios" variant="text">Mis anuncios</v-btn>
          <v-btn to="/anuncios/nuevo" variant="text">Publicar</v-btn>
          <v-btn to="/perfil" variant="text">Mi perfil</v-btn>
          <v-menu v-if="auth.isAdmin">
            <template #activator="{ props }">
              <v-btn v-bind="props" variant="text">Administrar</v-btn>
            </template>
            <v-list>
              <v-list-item to="/admin/categorias" title="Categorías" />
              <v-list-item to="/admin/ubicaciones" title="Provincias y municipios" />
              <v-list-item to="/admin/usuarios" title="Usuarios" />
            </v-list>
          </v-menu>
          <v-btn variant="text" @click="logout">Salir</v-btn>
        </template>
        <template v-else>
          <v-btn to="/entrar" variant="text">Entrar</v-btn>
          <v-btn to="/registro" variant="text">Crear cuenta</v-btn>
        </template>
      </template>
      <v-app-bar-nav-icon v-else @click="drawer = !drawer" />
    </v-app-bar>

    <v-navigation-drawer v-if="mobile" v-model="drawer" temporary>
      <v-list>
        <v-list-item to="/" title="Anuncios" @click="drawer = false" />
        <template v-if="auth.isLoggedIn">
          <v-list-item to="/mis-anuncios" title="Mis anuncios" @click="drawer = false" />
          <v-list-item to="/anuncios/nuevo" title="Publicar" @click="drawer = false" />
          <v-list-item to="/perfil" title="Mi perfil" @click="drawer = false" />
          <template v-if="auth.isAdmin">
            <v-list-item to="/admin/categorias" title="Categorías" @click="drawer = false" />
            <v-list-item to="/admin/ubicaciones" title="Provincias y municipios" @click="drawer = false" />
            <v-list-item to="/admin/usuarios" title="Usuarios" @click="drawer = false" />
          </template>
          <v-list-item title="Salir" @click="logout" />
        </template>
        <template v-else>
          <v-list-item to="/entrar" title="Entrar" @click="drawer = false" />
          <v-list-item to="/registro" title="Crear cuenta" @click="drawer = false" />
        </template>
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <v-container class="py-6" style="max-width: 1100px">
        <router-view />
      </v-container>
    </v-main>

    <v-snackbar v-model="notice.show" :color="notice.color" timeout="3500">
      {{ notice.text }}
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { onMounted, provide, reactive, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const { mobile } = useDisplay()
const drawer = ref(false)
const notice = reactive({ show: false, text: '', color: 'success' })

function showNotice(text, color = 'success') {
  notice.text = text
  notice.color = color
  notice.show = true
}

provide('showNotice', showNotice)

function logout() {
  auth.logout()
  drawer.value = false
  router.push({ name: 'ads' })
}

onMounted(() => {
  auth.ensureSession()
})
</script>
