<template>
  <section class="page-section">
    <h2>Liga</h2>

    <div class="tabs">
      <button
        :class="{ active: activeTab === 'clasificacion' }"
        @click="activeTab = 'clasificacion'"
      >
        Clasificación
      </button>

      <button
        :class="{ active: activeTab === 'partidos' }"
        @click="activeTab = 'partidos'"
      >
        Partidos
      </button>
    </div>

    <div class="tab-content">
      <div v-if="activeTab === 'clasificacion'">
        <h3>Clasificación</h3>
        <!-- Contenido de clasificación -->
      </div>

      <div v-else>
        <div class="partidos-header">
          <h3>Partidos</h3>
          <router-link v-if="admin" class="btn-registrar" to="/crear-partido">Registrar partido</router-link>
        </div>
        <!-- Contenido de partidos -->
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

const activeTab = ref('clasificacion')
const admin = ref(false)
const auth = getAuth()

const adminEmails = ['paguparra@gmail.com', 'jogetractorlina@gmail.com']

onAuthStateChanged(auth, (user) => {
  admin.value = !!user && adminEmails.includes(user.email)
})
</script>

<style scoped>
.page-section {
  min-height: 60vh;
}

.tabs {
  display: flex;
  gap: 10px;
  margin: 20px 0;
}

.tabs button {
  padding: 10px 20px;
  border: 1px solid #ccc;
  background: #f5f5f5;
  cursor: pointer;
  border-radius: 6px;
}

.tabs button.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.tab-content {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
}

.partidos-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.btn-registrar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border-radius: 999px;
  background: #2563eb;
  color: white;
  text-decoration: none;
  font-weight: 600;
}

.btn-registrar:hover {
  background: #1d4ed8;
}
</style>
