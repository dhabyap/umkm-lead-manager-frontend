<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const username = ref('');
const password = ref('');
const error = ref('');

async function login() {
  error.value = '';
  try {
    const { data } = await api.post('/auth/login', {
      username: username.value,
      password: password.value,
    });
    localStorage.setItem('token', data.access_token);
    window.location.href = '/leads';
  } catch (e) {
    error.value = 'Login gagal. Cek username/password.';
  }
}

onMounted(() => {
  if (localStorage.getItem('token')) window.location.href = '/leads';
});
</script>

<template>
  <div class="container" style="max-width: 400px; margin-top: 80px;">
    <div class="card">
      <h2 style="margin-bottom: 16px;">🔐 Login</h2>
      <p style="color: #6b7280; margin-bottom: 16px; font-size: 14px;">
        UMKM Lead Manager
      </p>
      <input v-model="username" placeholder="username" style="margin-bottom: 12px;" />
      <input v-model="password" type="password" placeholder="password" style="margin-bottom: 12px;"
        @keyup.enter="login" />
      <button class="btn btn-primary" style="width: 100%;" @click="login">Masuk</button>
      <p v-if="error" style="color: #dc2626; margin-top: 12px; font-size: 13px;">{{ error }}</p>
    </div>
  </div>
</template>
