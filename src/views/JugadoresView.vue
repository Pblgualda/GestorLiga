<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getFirestore, collection } from 'firebase/firestore'
import { useCollection } from 'vuefire'

const router = useRouter()
const db = getFirestore()
const search = ref('')
const playersCollection = collection(db, 'players')
const players = useCollection(playersCollection)

const filteredPlayers = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return players.value || []
  return (players.value || []).filter((p) => {
    const hay = [
      p.nombre,
      p.posicionPrincipal,
      Array.isArray(p.posicionesAlternativas) ? p.posicionesAlternativas.join(' ') : null,
      p.apodo
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))

    return hay
  })
})

function abrirJugador(id) {
  router.push({ name: 'JugadorDetalle', params: { id } })
}
</script>

<template>
  <section class="jugadores-page">
    <aside class="jugadores-sidebar">
      <h2>Buscar jugadores</h2>
      <input type="search" v-model="search" placeholder="Nombre, posición, equipo, país" />
      <div class="filtros-placeholder">
        <h3>Filtros</h3>
        <p>Filtros por posición y precio próximamente.</p>
      </div>
    </aside>

    <div class="jugadores-listado">
      <h1>Jugadores</h1>
      <div v-if="filteredPlayers.length === 0" class="sin-resultados">
        <p>No se encontraron jugadores.</p>
      </div>

      <div class="player-card" v-for="player in filteredPlayers" :key="player.id">
        <div class="player-main">
          <button class="player-name" @click="abrirJugador(player.id)">{{ player.nombre || 'Sin nombre' }}</button>
          <span class="player-pos">{{ player.posicionPrincipal || '—' }}</span>
          <span class="player-team">{{ player.equipoActual || '—' }}</span>
        </div>
        <p class="player-detail">Precio: {{ player.precio || 'N/A' }}</p>
        <p class="player-detail">Nacionalidad: {{ player.nacionalidad || 'N/A' }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.jugadores-page { display: flex; gap: 24px; min-height: 70vh; }
.jugadores-sidebar { width: min(280px,20vw); min-width:220px; background:#f8fafc; border-radius:20px; padding:20px; box-shadow:0 8px 24px rgba(15,23,42,0.08); }
.jugadores-sidebar h2 { margin:0 0 16px }
.jugadores-sidebar input { width:100%; padding:10px 12px; border-radius:12px; border:1px solid #d1d5db; margin-bottom:24px }
.filtros-placeholder { border-top:1px solid #e5e7eb; padding-top:16px; color:#475569 }
.jugadores-listado { flex:1; display:grid; gap:16px }
.player-card { background:#fff; border-radius:20px; padding:18px; box-shadow:0 8px 24px rgba(15,23,42,0.06) }
.player-main { display:flex; align-items:center; gap:12px; flex-wrap:wrap }
.player-name { background:none; border:none; color:#1d4ed8; font-size:1.05rem; font-weight:700; cursor:pointer; padding:0 }
.player-name:hover { text-decoration:underline }
.player-pos { background:#e0f2fe; color:#0369a1; border-radius:999px; padding:6px 10px; font-size:0.9rem }
.player-team { color:#475569 }
.player-detail { margin:8px 0 0; color:#475569 }
.sin-resultados { padding:24px; background:#f1f5f9; border-radius:20px; color:#334155 }
</style>