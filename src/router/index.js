import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/entrar', name: 'login', component: () => import('../views/LoginView.vue'), meta: { guest: true } },
  { path: '/registro', name: 'register', component: () => import('../views/RegisterView.vue'), meta: { guest: true } },
  { path: '/', name: 'ads', component: () => import('../views/AdsView.vue'), meta: { auth: true } },
  { path: '/anuncios/nuevo', name: 'ad-new', component: () => import('../views/AdFormView.vue'), meta: { auth: true } },
  { path: '/anuncios/:id', name: 'ad-detail', component: () => import('../views/AdDetailView.vue'), meta: { auth: true } },
  { path: '/anuncios/:id/editar', name: 'ad-edit', component: () => import('../views/AdFormView.vue'), meta: { auth: true } },
  { path: '/mis-anuncios', name: 'my-ads', component: () => import('../views/MyAdsView.vue'), meta: { auth: true } },
  { path: '/perfil', name: 'profile', component: () => import('../views/ProfileView.vue'), meta: { auth: true } },
  { path: '/admin/categorias', name: 'admin-categories', component: () => import('../views/admin/CategoriesView.vue'), meta: { auth: true, admin: true } },
  { path: '/admin/ubicaciones', name: 'admin-locations', component: () => import('../views/admin/LocationsView.vue'), meta: { auth: true, admin: true } },
  { path: '/admin/usuarios', name: 'admin-users', component: () => import('../views/admin/UsersView.vue'), meta: { auth: true, admin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (auth.token && !auth.user) auth.logout()
  if (to.meta.auth && !auth.isLoggedIn) {
    return { name: 'login', query: { next: to.fullPath } }
  }
  if (to.meta.admin && !auth.isAdmin) return { name: 'ads' }
  if (to.meta.guest && auth.isLoggedIn) return { name: 'ads' }
  return true
})

export default router
