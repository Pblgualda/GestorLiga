<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getFirestore, collection } from 'firebase/firestore'
import { useCollection } from 'vuefire'

const router = useRouter()
const db = getFirestore()
const search = ref('')
const teamsCollection = collection(db, 'teams')
const teams = useCollection(teamsCollection)

const filteredTeams = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) {
    return teams.value || []
  }
  return (teams.value || []).filter((team) => {
    return [
      team.nombre,
      team.nombreCorto,
      team.nombreEstadio,
      team.nombrePresidente
    ]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(query))
  })
})

function abrirEquipo(id) {
  router.push({ name: 'EquipoDetalle', params: { id } })
}
</script>

<template>
  <section class="equipos-page">
    <aside class="equipos-sidebar">
      <h2>Buscar equipos</h2>
      <input
        type="search"
        v-model="search"
        placeholder="Buscar por nombre, estadio o presidente"
      />
      <div class="filtros-placeholder">
        <h3>Filtros</h3>
        <p>Próximamente aparecerán más filtros aquí.</p>
      </div>
    </aside>

    <div class="equipos-listado">
      <h1>Equipos</h1>
      <div v-if="filteredTeams.length === 0" class="sin-resultados">
        <p>No se encontraron equipos.</p>
      </div>

      <div class="team-card" v-for="team in filteredTeams" :key="team.id">
        <div class="team-card-main">
          <button class="team-name" @click="abrirEquipo(team.id)">{{ team.nombre || 'Sin nombre' }}</button>
          <span class="team-short">{{ team.nombreCorto || '---' }}</span>
        </div>
        <p class="team-detail">Estadio: {{ team.nombreEstadio || 'N/A' }}</p>
        <p class="team-detail">Presidente: {{ team.nombrePresidente || 'N/A' }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.equipos-page {
  display: flex;
  gap: 24px;
  min-height: 70vh;
}

.equipos-sidebar {
  width: min(280px, 20vw);
  min-width: 220px;
  background: #f8fafc;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
}

.equipos-sidebar h2 {
  margin: 0 0 16px;
}

.equipos-sidebar input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  margin-bottom: 24px;
}

.filtros-placeholder {
  border-top: 1px solid #e5e7eb;
  padding-top: 16px;
  color: #475569;
}

.equipos-listado {
  flex: 1;
  display: grid;
  gap: 16px;
}

.equipos-listado h1 {
  margin: 0;
}

.team-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.team-card-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.team-name {
  background: none;
  border: none;
  color: #1d4ed8;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}

.team-name:hover {
  text-decoration: underline;
}

.team-short {
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 0.9rem;
}

.team-detail {
  margin: 8px 0 0;
  color: #475569;
}

.sin-resultados {
  padding: 24px;
  background: #f1f5f9;
  border-radius: 20px;
  color: #334155;
}
</style>