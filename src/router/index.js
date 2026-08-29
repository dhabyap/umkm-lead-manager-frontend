import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import LeadsView from '../views/LeadsView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/leads' },
    { path: '/login', component: LoginView },
    { path: '/leads', component: LeadsView, meta: { requiresAuth: true } },
  ],
});

router.beforeEach((to) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) {
    return '/login';
  }
  if (to.path === '/login' && token) {
    return '/leads';
  }
});

export default router;
