<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api';

const leads = ref([]);
const stats = ref({ total: 0, byStatus: {}, deals: 0 });
const filterStatus = ref('');
const showForm = ref(false);

const form = ref({
  businessName: '',
  ownerName: '',
  phone: '',
  email: '',
  category: '',
  status: 'NEW',
  notes: '',
});
const editingId = ref(null);

const STATUS_LABEL = {
  NEW: '🆕 Baru',
  CONTACTED: '📞 Dihubungi',
  FOLLOW_UP: '🔁 Follow-up',
  DEAL: '✅ Deal',
  REJECTED: '❌ Reject',
};

const filteredLeads = computed(() => {
  if (!filterStatus.value) return leads.value;
  return leads.value.filter((l) => l.status === filterStatus.value);
});

async function load() {
  const [l, s] = await Promise.all([api.get('/leads'), api.get('/leads/stats')]);
  leads.value = l.data;
  stats.value = s.data;
}

function resetForm() {
  form.value = {
    businessName: '', ownerName: '', phone: '', email: '',
    category: '', status: 'NEW', notes: '',
  };
  editingId.value = null;
}

function openCreate() {
  resetForm();
  showForm.value = true;
}

function openEdit(lead) {
  form.value = { ...lead };
  editingId.value = lead.id;
  showForm.value = true;
}

async function submit() {
  if (!form.value.businessName) return;
  if (editingId.value) {
    await api.put(`/leads/${editingId.value}`, form.value);
  } else {
    await api.post('/leads', form.value);
  }
  showForm.value = false;
  resetForm();
  await load();
}

async function remove(id) {
  if (!confirm('Hapus lead ini?')) return;
  await api.delete(`/leads/${id}`);
  await load();
}

async function quickStatus(id, status) {
  await api.put(`/leads/${id}`, { status });
  await load();
}

function logout() {
  localStorage.removeItem('token');
  window.location.href = '/login';
}

onMounted(load);
</script>

<template>
  <div class="container">
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h1>📋 UMKM Leads</h1>
      <button class="btn btn-sm" style="background: #6b7280; color: #fff;" @click="logout">Logout</button>
    </div>

    <!-- Stats -->
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px;">
      <div class="card" style="text-align: center;">
        <div style="font-size: 28px; font-weight: 700;">{{ stats.total }}</div>
        <div style="color: #6b7280; font-size: 13px;">Total Lead</div>
      </div>
      <div class="card" style="text-align: center;">
        <div style="font-size: 28px; font-weight: 700; color: #16a34a;">{{ stats.deals }}</div>
        <div style="color: #6b7280; font-size: 13px;">Deal</div>
      </div>
      <div class="card" style="text-align: center;">
        <div style="font-size: 28px; font-weight: 700; color: #2563eb;">{{ stats.byStatus?.CONTACTED || 0 }}</div>
        <div style="color: #6b7280; font-size: 13px;">Dihubungi</div>
      </div>
      <div class="card" style="text-align: center;">
        <div style="font-size: 28px; font-weight: 700; color: #d97706;">{{ stats.byStatus?.FOLLOW_UP || 0 }}</div>
        <div style="color: #6b7280; font-size: 13px;">Follow-up</div>
      </div>
    </div>

    <!-- Toolbar -->
    <div style="display: flex; gap: 12px; margin-bottom: 16px; align-items: center;">
      <select v-model="filterStatus" style="width: 200px;">
        <option value="">Semua Status</option>
        <option v-for="(label, key) in STATUS_LABEL" :key="key" :value="key">{{ label }}</option>
      </select>
      <button class="btn btn-primary" @click="openCreate">+ Tambah Lead</button>
    </div>

    <!-- Form Modal -->
    <div v-if="showForm" class="card" style="margin-bottom: 20px;">
      <h3 style="margin-bottom: 12px;">{{ editingId ? 'Edit Lead' : 'Lead Baru' }}</h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <input v-model="form.businessName" placeholder="Nama Usaha *" />
        <input v-model="form.ownerName" placeholder="Nama Pemilik" />
        <input v-model="form.phone" placeholder="WhatsApp" />
        <input v-model="form.email" placeholder="Email" />
        <input v-model="form.category" placeholder="Kategori (restaurant, dll)" />
        <select v-model="form.status">
          <option v-for="(label, key) in STATUS_LABEL" :key="key" :value="key">{{ label }}</option>
        </select>
        <textarea v-model="form.notes" placeholder="Catatan" style="grid-column: 1 / -1;"></textarea>
      </div>
      <div style="margin-top: 12px; display: flex; gap: 8px;">
        <button class="btn btn-primary" @click="submit">Simpan</button>
        <button class="btn" style="background: #e5e7eb;" @click="showForm = false">Batal</button>
      </div>
    </div>

    <!-- Table -->
    <div class="card" style="padding: 0; overflow: hidden;">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f9fafb; text-align: left;">
            <th style="padding: 12px;">Usaha</th>
            <th style="padding: 12px;">Kontak</th>
            <th style="padding: 12px;">Kategori</th>
            <th style="padding: 12px;">Status</th>
            <th style="padding: 12px;">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="lead in filteredLeads" :key="lead.id" style="border-top: 1px solid #eee;">
            <td style="padding: 12px;">
              <strong>{{ lead.businessName }}</strong>
              <div style="color: #6b7280; font-size: 12px;">{{ lead.notes }}</div>
            </td>
            <td style="padding: 12px; font-size: 13px;">
              {{ lead.ownerName || '-' }}<br />
              {{ lead.phone || '-' }}
            </td>
            <td style="padding: 12px;">{{ lead.category || '-' }}</td>
            <td style="padding: 12px;">
              <span style="font-size: 13px;">{{ STATUS_LABEL[lead.status] }}</span>
            </td>
            <td style="padding: 12px; white-space: nowrap;">
              <button class="btn btn-sm btn-primary" style="margin-right: 4px;" @click="openEdit(lead)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(lead.id)">Hapus</button>
            </td>
          </tr>
          <tr v-if="filteredLeads.length === 0">
            <td colspan="5" style="padding: 24px; text-align: center; color: #9ca3af;">
              Belum ada lead.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
