# UMKM Lead Manager — Frontend

> Vue 3 + Vite dashboard untuk [UMKM Lead Manager API](https://github.com/dhabyap/umkm-lead-manager)

## Stack
- Vue 3 (Composition API)
- Vue Router
- Axios
- Vite

## Setup

```bash
npm install
# pastikan backend jalan di :3000
npm run dev
```

Buka http://localhost:5173
Login: `dhaby` / `admin123`

## Fitur
- Login (JWT, token di localStorage)
- Dashboard stats (total, deal, contacted, follow-up)
- List lead + filter by status
- Tambah / edit / hapus lead
- Quick status update

## Struktur
```
src/
  api.js              # axios + interceptor token
  router/index.js     # route guard
  views/
    LoginView.vue
    LeadsView.vue     # main dashboard
  style.css
```
