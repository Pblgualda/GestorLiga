<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getFirestore, doc, getDoc, addDoc, collection, getDocs, query, where } from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

const activeTab = ref('plantilla')
const route = useRoute()
const router = useRouter()
const db = getFirestore()
const teamId = computed(() => route.params.id)
const team = ref(null)
const notas = ref('')
const auth = getAuth()
const userEmail = ref('')
const temporadaActual = ref('2024-2025')
const estadisticasJugadores = ref([])
const temporadasDisponibles = ref([])
const tieneDataDisponible = ref(false)

async function loadTeam() {
  if (!teamId.value) {
    team.value = null
    return
  }

  const teamRef = doc(db, 'teams', teamId.value)
  const snapshot = await getDoc(teamRef)

  if (snapshot.exists()) {
    team.value = { id: snapshot.id, ...snapshot.data() }
    await cargarTemporadasDisponibles()
    if (temporadasDisponibles.value.length > 0) {
      cargarEstadisticas()
    }
  } else {
    team.value = null
  }
}

async function cargarTemporadasDisponibles() {
  try {
    // Cargar todos los partidos del equipo
    const matchesRef = collection(db, 'matches')
    const snapshot = await getDocs(matchesRef)
    const matches = snapshot.docs.map(doc => doc.data())

    // Filtrar partidos del equipo actual
    const partidosDelEquipo = matches.filter(m => 
      m.equipoLocal.nombre === team.value.nombre || 
      m.equipoVisitante.nombre === team.value.nombre
    )

    if (partidosDelEquipo.length === 0) {
      tieneDataDisponible.value = false
      temporadasDisponibles.value = []
      return
    }

    // Obtener temporadas únicas y ordenarlas
    const temporadas = [...new Set(partidosDelEquipo.map(p => p.temporada))]
      .sort()
      .reverse() // Mostrar las más recientes primero

    temporadasDisponibles.value = temporadas
    tieneDataDisponible.value = true

    // Establecer la temporada más reciente como la actual
    if (temporadas.length > 0) {
      temporadaActual.value = temporadas[0]
    }
  } catch (e) {
    console.error('Error cargando temporadas disponibles:', e)
    tieneDataDisponible.value = false
    temporadasDisponibles.value = []
  }
}

async function cargarEstadisticas() {
  try {
    // Cargar todos los partidos de la temporada actual
    const matchesRef = collection(db, 'matches')
    const q = query(
      matchesRef,
      where('temporada', '==', temporadaActual.value)
    )
    const snapshot = await getDocs(q)
    const matches = snapshot.docs.map(doc => doc.data())

    // Filtrar partidos del equipo actual
    const partidosDelEquipo = matches.filter(m => 
      m.equipoLocal.nombre === team.value.nombre || 
      m.equipoVisitante.nombre === team.value.nombre
    )

    // Calcular estadísticas de cada jugador
    const statsMap = new Map()

    partidosDelEquipo.forEach(partido => {
      const esLocal = partido.equipoLocal.nombre === team.value.nombre
      const equipo = esLocal ? partido.equipoLocal : partido.equipoVisitante
      const estadisticas = partido.estadisticas || { goles: [], cambios: [], tarjetas: [] }

      // Todos los jugadores que participaron
      const todosJugadores = [...equipo.players, ...equipo.suplentes]

      todosJugadores.forEach(jugador => {
        if (!jugador) return

        if (!statsMap.has(jugador)) {
          statsMap.set(jugador, {
            nombre: jugador,
            goles: 0,
            asistencias: 0,
            amarillas: 0,
            rojas: 0,
            minutosJugados: 0,
            partidosJugados: 0
          })
        }

        const stats = statsMap.get(jugador)
        
        // Contar goles
        stats.goles += estadisticas.goles.filter(g => g.goleador === jugador).length
        
        // Contar asistencias
        stats.asistencias += estadisticas.goles.filter(g => g.asistente === jugador).length
        
        // Contar tarjetas
        const tarjetasJugador = estadisticas.tarjetas.filter(t => t.jugador === jugador)
        stats.amarillas += tarjetasJugador.filter(t => t.color === 'amarilla').length
        stats.rojas += tarjetasJugador.filter(t => t.color === 'roja').length
        
        // Calcular minutos jugados
        const estaEnAlineacion = equipo.players.includes(jugador)
        if (estaEnAlineacion) {
          const cambioSalida = estadisticas.cambios.find(c => c.sale === jugador)
          const cambioEntrada = estadisticas.cambios.find(c => c.entra === jugador)
          
          let minutos = 90
          if (cambioSalida) minutos = cambioSalida.minuto
          if (cambioEntrada) minutos -= cambioEntrada.minuto
          
          stats.minutosJugados += minutos
        } else if (estadisticas.cambios.some(c => c.entra === jugador)) {
          const cambioEntrada = estadisticas.cambios.find(c => c.entra === jugador)
          const cambioSalida = estadisticas.cambios.find(c => c.sale === jugador)
          
          const minutoEntrada = cambioEntrada ? cambioEntrada.minuto : 0
          const minutoSalida = cambioSalida ? cambioSalida.minuto : 90
          
          stats.minutosJugados += minutoSalida - minutoEntrada
        }
        
        stats.partidosJugados = 1 // Incremental para cada partido
      })
    })

    // Convertir map a array ordenado por goles
    estadisticasJugadores.value = Array.from(statsMap.values())
      .sort((a, b) => b.goles - a.goles)
  } catch (e) {
    console.error('Error cargando estadísticas:', e)
  }
}

function volver() {
  router.push({ name: 'Equipos' })
}

async function hacerOferta() {
  const user = auth.currentUser
  const email = user ? user.email : userEmail.value
  if (!email) {
    alert('Debes iniciar sesión para realizar una oferta')
    router.push({ name: 'Auth' })
    return
  }

  const oferta = {
    type: "equipo",
    usuario: email,
    teamId: teamId.value || null,
    teamNombre: team.value ? team.value.nombre : null,
    creadoEn: new Date().toISOString()
  }

  try {
    await addDoc(collection(db, 'ofertas'), oferta)
    alert('Oferta enviada correctamente')
  } catch (e) {
    console.error('Error creando oferta', e)
    alert('Error al enviar la oferta')
  }
}

onAuthStateChanged(auth, (user) => {
  userEmail.value = user ? user.email : ''
})

onMounted(loadTeam)
</script>

<template>
  <section class="team-detail-page">
    <button class="back-button" @click="volver">← Volver a Equipos</button>

    <div class="team-summary" v-if="team">
      <div class="team-header">
        <h1>{{ team.nombre || 'Equipo sin nombre' }}</h1>
        <span>{{ team.nombreCorto || '---' }}</span>
      </div>
      <div class="tabs">
  <button
    :class="{ active: activeTab === 'plantilla' }"
    @click="activeTab = 'plantilla'"
  >
    Plantilla
  </button>

  <button
    :class="{ active: activeTab === 'trofeos' }"
    @click="activeTab = 'trofeos'"
  >
    Trofeos
  </button>

  <button
    :class="{ active: activeTab === 'info' }"
    @click="activeTab = 'info'"
  >
    Info
  </button>

  <button
    :class="{ active: activeTab === 'negociaciones' }"
    @click="activeTab = 'negociaciones'"
  >
    Negociaciones
  </button>
</div>

      <div v-if="activeTab === 'info'">
  <div class="team-grid">
    <div class="card">
      <h2>Estadio</h2>
      <p>{{ team.nombreEstadio || 'No definido' }}</p>
    </div>

    <div class="card">
      <h2>Presidente</h2>
      <p>{{ team.nombrePresidente || 'No definido' }}</p>
    </div>

    <div class="card">
      <h2>Fundación</h2>
      <p>{{ team.anioFundacion || 'No definida' }}</p>
    </div>
  </div>

  <section class="team-info">
    <h2>Descripción</h2>
    <p>{{ team.descripcion || 'No hay descripción disponible.' }}</p>
  </section>

  <section class="team-notes">
    <h2>Notas</h2>
    <textarea
      v-model="notas"
      rows="6"
      placeholder="Agrega notas internas"
    ></textarea>
  </section>
</div>

<div v-else-if="activeTab === 'plantilla'" class="tab-content">
  <div v-if="tieneDataDisponible && temporadasDisponibles.length > 0" class="temporada-selector-container">
    <div class="temporada-selector">
      <label for="temporada-select">Selecciona Temporada:</label>
      <select 
        id="temporada-select"
        v-model="temporadaActual" 
        @change="cargarEstadisticas"
        class="temporada-select"
      >
        <option v-for="temp in temporadasDisponibles" :key="temp" :value="temp">
          {{ temp }}
        </option>
      </select>
    </div>
  </div>

  <h2>Plantilla - Temporada {{ temporadaActual }}</h2>
  
  <div v-if="estadisticasJugadores.length > 0" class="stats-table-container">
    <table class="stats-table">
      <thead>
        <tr>
          <th>Jugador</th>
          <th>PJ</th>
          <th>Minutos</th>
          <th>Goles</th>
          <th>Asistencias</th>
          <th>🟨 Amarillas</th>
          <th>🔴 Rojas</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="jugador in estadisticasJugadores" :key="jugador.nombre">
          <td class="player-name">{{ jugador.nombre }}</td>
          <td>{{ jugador.partidosJugados }}</td>
          <td>{{ jugador.minutosJugados }}</td>
          <td class="goles">{{ jugador.goles }}</td>
          <td class="asistencias">{{ jugador.asistencias }}</td>
          <td class="amarilla">{{ jugador.amarillas }}</td>
          <td class="roja">{{ jugador.rojas }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else-if="tieneDataDisponible">No hay estadísticas disponibles para esta temporada.</p>
  <p v-else class="sin-datos-mensaje">
    <strong>No hay partidos registrados</strong><br>
    Registra partidos en "Crear Partido" para ver las estadísticas de temporada aquí.
  </p>
</div>

<div v-else-if="activeTab === 'trofeos'" class="tab-content">
  <h2>Trofeos</h2>
  <p>Aquí aparecerá el palmarés del club.</p>
</div>

<div v-else-if="activeTab === 'negociaciones'" class="tab-content">
  <h2>Negociaciones</h2>
  <p>Aquí aparecerán las negociaciones y fichajes.</p>
  <div class="negociaciones-actions">
    <button class="btn-fichar" @click="hacerOferta">Fichar</button>
  </div>
</div>
    </div>

    <div class="loading" v-else>
      <p>Cargando equipo...</p>
    </div>
  </section>
</template>

<style scoped>
.team-detail-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 12px;
}

.back-button {
  border: none;
  background: none;
  color: #1d4ed8;
  margin-bottom: 24px;
  cursor: pointer;
  font-size: 1rem;
}

.team-summary {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.team-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.team-header h1 {
  margin: 0;
  font-size: 2rem;
}

.team-header span {
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 999px;
  padding: 8px 14px;
  font-weight: 600;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.card {
  background: #ffffff;
  padding: 18px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.card h2 {
  margin: 0 0 8px;
  font-size: 1rem;
  color: #334155;
}

.card p {
  margin: 0;
  color: #475569;
}

.team-info,
.team-notes {
  background: #ffffff;
  padding: 20px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.team-info h2,
.team-notes h2 {
  margin-top: 0;
}

.team-notes textarea {
  width: 100%;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  padding: 14px;
  resize: vertical;
}

.loading {
  padding: 28px;
  text-align: center;
}
.tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin: 20px 0;
}

.tabs button {
  border: none;
  background: #e2e8f0;
  color: #334155;
  padding: 10px 18px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.2s;
}

.negociaciones-actions {
  margin-top: 16px;
}

.btn-fichar {
  padding: 10px 16px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
}

.btn-fichar:hover {
  background: #059669;
}

.tabs button:hover {
  background: #cbd5e1;
}

.tabs button.active {
  background: #2563eb;
  color: white;
}

.tab-content {
  background: white;
  padding: 20px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.stats-table-container {
  overflow-x: auto;
  margin-top: 16px;
}

.stats-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.stats-table thead {
  background: #f3f4f6;
  border-bottom: 2px solid #e5e7eb;
}

.stats-table th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  font-size: 0.9rem;
}

.stats-table tbody tr {
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}

.stats-table tbody tr:hover {
  background-color: #f9fafb;
}

.stats-table td {
  padding: 12px 16px;
  color: #475569;
  font-size: 0.9rem;
}

.player-name {
  font-weight: 600;
  color: #1f2937;
}

.goles {
  color: #dc2626;
  font-weight: 600;
}

.asistencias {
  color: #2563eb;
  font-weight: 600;
}

.amarilla {
  text-align: center;
  color: #b45309;
}

.roja {
  text-align: center;
  color: #dc2626;
  font-weight: 600;
}

.temporada-selector-container {
  background: #f0f9ff;
  border: 1px solid #0284c7;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.temporada-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.temporada-selector label {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.95rem;
}

.temporada-select {
  padding: 8px 12px;
  border: 2px solid #0284c7;
  border-radius: 8px;
  background: white;
  color: #1f2937;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.temporada-select:hover {
  border-color: #0369a1;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.1);
}

.temporada-select:focus {
  outline: none;
  border-color: #0369a1;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.2);
}

.sin-datos-mensaje {
  text-align: center;
  color: #6b7280;
  padding: 32px 16px;
  background: #f3f4f6;
  border-radius: 12px;
  line-height: 1.6;
}

.sin-datos-mensaje strong {
  color: #374151;
  font-size: 1.1rem;
}
</style>