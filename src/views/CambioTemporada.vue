<template>
  <section class="page-section">
    <button class="back-button" @click="volver">← Volver</button>

    <div class="cambio-temporada-container">
      <h1>Cambio de Temporada</h1>

      <div class="info-box">
        <h2>Temporada Actual</h2>
        <div class="temporada-actual">
          <span class="temporada-label">{{ temporadaActual }}</span>
        </div>
      </div>

      <div class="cambios-info">
        <h2>¿Qué sucederá al cambiar de temporada?</h2>
        <ul class="cambios-list">
          <li>✅ Se incrementarán <strong>+2 puntos en todos los atributos</strong> de los jugadores (máximo 99)</li>
          <li>✅ Todos los jugadores <strong>aumentarán 1 año de edad</strong></li>
          <li>✅ Se guardarán <strong>snapshots de las estadísticas</strong> actuales para consultar histórico</li>
          <li>⚠️ Esta acción <strong>no se puede deshacer</strong></li>
        </ul>
      </div>

      <div class="jugadores-info">
        <h2>Información de Jugadores</h2>
        <div class="jugadores-stats">
          <div class="stat-card">
            <span class="stat-label">Jugadores Totales</span>
            <span class="stat-number">{{ totalJugadores }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Equipos</span>
            <span class="stat-number">{{ totalEquipos }}</span>
          </div>
          <div v-if="estadisticasTemporada" class="stat-card">
            <span class="stat-label">Partidos Registrados</span>
            <span class="stat-number">{{ estadisticasTemporada }}</span>
          </div>
        </div>
      </div>

      <div class="accion-buttons">
        <button @click="confirmarCambio" class="btn-cambiar" :disabled="procesando">
          <span v-if="!procesando">Cambiar de Temporada</span>
          <span v-else>Procesando...</span>
        </button>
        <button @click="volver" class="btn-cancelar" :disabled="procesando">
          Cancelar
        </button>
      </div>

      <div v-if="mensaje" :class="['mensaje', mensajeType]">
        {{ mensaje }}
      </div>

      <div v-if="procesando" class="progreso-container">
        <div class="progreso-text">
          <p>{{ mensajeProgreso }}</p>
          <div class="progreso-bar">
            <div class="progreso-fill" :style="{ width: progreso + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  addDoc,
  getDoc
} from 'firebase/firestore'

const router = useRouter()
const db = getFirestore()

const temporadaActual = ref('2025-2026')
const totalJugadores = ref(0)
const totalEquipos = ref(0)
const estadisticasTemporada = ref(0)
const mensaje = ref('')
const mensajeType = ref('')
const procesando = ref(false)
const mensajeProgreso = ref('')
const progreso = ref(0)

// Función para calcular la siguiente temporada
function siguienteTemporada(temp) {
  const [año1, año2] = temp.split('-')
  const nuevoAño1 = parseInt(año1) + 1
  const nuevoAño2 = parseInt(año2) + 1
  return `${nuevoAño1}-${nuevoAño2}`
}

async function cargarDatos() {
  try {
    // Cargar config para obtener temporada actual
    const configRef = doc(db, 'config', 'temporada')
    const configSnapshot = await getDoc(configRef)
    if (configSnapshot.exists()) {
      temporadaActual.value = configSnapshot.data().temporadaActual
    }

    // Contar jugadores
    const playersSnapshot = await getDocs(collection(db, 'players'))
    totalJugadores.value = playersSnapshot.size

    // Contar equipos
    const teamsSnapshot = await getDocs(collection(db, 'teams'))
    totalEquipos.value = teamsSnapshot.size

    // Contar partidos
    const matchesRef = collection(db, 'matches')
    const q = query(matchesRef, where('temporada', '==', temporadaActual.value))
    const matchesSnapshot = await getDocs(q)
    estadisticasTemporada.value = matchesSnapshot.size
  } catch (e) {
    console.error('Error cargando datos:', e)
    mostrarMensaje('Error cargando datos', 'error')
  }
}

async function confirmarCambio() {
  const confirmar = window.confirm(
    `¿Estás seguro de que deseas cambiar de ${temporadaActual.value} a ${siguienteTemporada(temporadaActual.value)}?\n\nEsta acción no se puede deshacer.`
  )
  if (!confirmar) return

  procesando.value = true
  progreso.value = 0
  mensajeProgreso.value = 'Iniciando cambio de temporada...'

  try {
    // Obtener todos los jugadores
    mensajeProgreso.value = 'Cargando jugadores...'
    const playersSnapshot = await getDocs(collection(db, 'players'))
    const totalJugs = playersSnapshot.size
    let procesados = 0

    // Obtener todas las estadísticas de partidos de la temporada actual
    const matchesRef = collection(db, 'matches')
    const q = query(matchesRef, where('temporada', '==', temporadaActual.value))
    const matchesSnapshot = await getDocs(q)
    const partidos = matchesSnapshot.docs.map(doc => doc.data())

    // Procesar cada jugador
    for (const playerDoc of playersSnapshot.docs) {
      const player = playerDoc.data()
      procesados++
      progreso.value = Math.round((procesados / totalJugs) * 80)
      mensajeProgreso.value = `Actualizando jugador ${procesados}/${totalJugs}...`

      // Crear snapshot de estadísticas
      const estadisticasPartidos = extraerEstadisticasJugador(player.nombre, partidos)

      // Preparar actualización de stats
      const statsActualizados = { ...player.stats }
      Object.keys(statsActualizados).forEach(key => {
        let valor = statsActualizados[key] || 0
        // Incrementar +2 sin pasar 99
        valor = Math.min(valor + 2, 99)
        statsActualizados[key] = valor
      })

      // Actualizar jugador
      await updateDoc(doc(db, 'players', playerDoc.id), {
        stats: statsActualizados,
        edad: (player.edad || 0) + 1,
        [`snapshot_${temporadaActual.value}`]: {
          stats: player.stats,
          edad: player.edad,
          estadisticas: estadisticasPartidos,
          fechaSnapshot: new Date().toISOString()
        }
      })
    }

    // Actualizar temporada en config
    progreso.value = 85
    mensajeProgreso.value = 'Actualizando configuración...'
    const nuevaTemporada = siguienteTemporada(temporadaActual.value)

    try {
      await updateDoc(doc(db, 'config', 'temporada'), {
        temporadaActual: nuevaTemporada,
        ultimoCambio: new Date().toISOString()
      })
    } catch (e) {
      // Si no existe, crear el documento
      await addDoc(collection(db, 'config'), {
        id: 'temporada',
        temporadaActual: nuevaTemporada,
        ultimoCambio: new Date().toISOString()
      })
    }

    progreso.value = 100
    mensajeProgreso.value = 'Cambio completado'

    temporadaActual.value = nuevaTemporada
    mostrarMensaje(
      `✅ Temporada cambiada a ${nuevaTemporada}. ${totalJugadores.value} jugadores actualizados.`,
      'success'
    )

    setTimeout(() => {
      cargarDatos()
    }, 2000)
  } catch (e) {
    console.error('Error en cambio de temporada:', e)
    mostrarMensaje('Error al cambiar de temporada. Intenta de nuevo.', 'error')
  } finally {
    procesando.value = false
    progreso.value = 0
    mensajeProgreso.value = ''
  }
}

function extraerEstadisticasJugador(nombreJugador, partidos) {
  const stats = {
    goles: 0,
    asistencias: 0,
    amarillas: 0,
    rojas: 0,
    minutosJugados: 0,
    partidosJugados: 0
  }

  partidos.forEach(partido => {
    const esLocal = partido.equipoLocal.players.includes(nombreJugador) ||
                   partido.equipoLocal.suplentes.includes(nombreJugador)
    const esVisitante = partido.equipoVisitante.players.includes(nombreJugador) ||
                       partido.equipoVisitante.suplentes.includes(nombreJugador)

    if (!esLocal && !esVisitante) return

    const estadisticas = partido.estadisticas || { goles: [], cambios: [], tarjetas: [] }

    stats.goles += estadisticas.goles.filter(g => g.goleador === nombreJugador).length
    stats.asistencias += estadisticas.goles.filter(g => g.asistente === nombreJugador).length

    const tarjetasJugador = estadisticas.tarjetas.filter(t => t.jugador === nombreJugador)
    stats.amarillas += tarjetasJugador.filter(t => t.color === 'amarilla').length
    stats.rojas += tarjetasJugador.filter(t => t.color === 'roja').length

    stats.partidosJugados += 1

    // Calcular minutos
    const equipo = esLocal ? partido.equipoLocal : partido.equipoVisitante
    const estaEnAlineacion = equipo.players.includes(nombreJugador)

    if (estaEnAlineacion) {
      const cambioSalida = estadisticas.cambios.find(c => c.sale === nombreJugador)
      const cambioEntrada = estadisticas.cambios.find(c => c.entra === nombreJugador)

      let minutos = 90
      if (cambioSalida) minutos = cambioSalida.minuto
      if (cambioEntrada) minutos -= cambioEntrada.minuto

      stats.minutosJugados += minutos
    } else if (estadisticas.cambios.some(c => c.entra === nombreJugador)) {
      const cambioEntrada = estadisticas.cambios.find(c => c.entra === nombreJugador)
      const cambioSalida = estadisticas.cambios.find(c => c.sale === nombreJugador)

      const minutoEntrada = cambioEntrada ? cambioEntrada.minuto : 0
      const minutoSalida = cambioSalida ? cambioSalida.minuto : 90

      stats.minutosJugados += minutoSalida - minutoEntrada
    }
  })

  return stats
}

function mostrarMensaje(msg, tipo) {
  mensaje.value = msg
  mensajeType.value = tipo
  setTimeout(() => {
    mensaje.value = ''
  }, 5000)
}

function volver() {
  router.back()
}

onMounted(cargarDatos)
</script>

<style scoped>
.page-section {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.back-button {
  border: none;
  background: none;
  color: #1d4ed8;
  cursor: pointer;
  font-size: 1rem;
  margin-bottom: 24px;
}

.back-button:hover {
  text-decoration: underline;
}

.cambio-temporada-container {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

h1 {
  text-align: center;
  color: #1f2937;
  margin-bottom: 32px;
  font-size: 2rem;
}

h2 {
  color: #374151;
  margin-bottom: 16px;
  font-size: 1.2rem;
}

.info-box {
  background: #f0fdf4;
  border: 2px solid #86efac;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 32px;
  text-align: center;
}

.temporada-actual {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
}

.temporada-label {
  font-size: 1.8rem;
  font-weight: 700;
  color: #16a34a;
}

.cambios-info {
  background: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 32px;
}

.cambios-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.cambios-list li {
  padding: 12px 0;
  font-size: 1rem;
  color: #92400e;
  border-bottom: 1px solid #fde68a;
}

.cambios-list li:last-child {
  border-bottom: none;
}

.cambios-list strong {
  font-weight: 600;
  color: #78350f;
}

.jugadores-info {
  margin-bottom: 32px;
}

.jugadores-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.stat-card {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(29, 78, 216, 0.2);
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  opacity: 0.9;
  margin-bottom: 8px;
}

.stat-number {
  display: block;
  font-size: 2rem;
  font-weight: 700;
}

.accion-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 24px;
}

.btn-cambiar,
.btn-cancelar {
  padding: 12px 32px;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cambiar {
  background: #ef4444;
  color: white;
}

.btn-cambiar:hover:not(:disabled) {
  background: #dc2626;
  transform: translateY(-2px);
}

.btn-cambiar:disabled {
  background: #fca5a5;
  cursor: not-allowed;
}

.btn-cancelar {
  background: #9ca3af;
  color: white;
}

.btn-cancelar:hover:not(:disabled) {
  background: #6b7280;
  transform: translateY(-2px);
}

.btn-cancelar:disabled {
  background: #d1d5db;
  cursor: not-allowed;
}

.mensaje {
  padding: 16px;
  border-radius: 8px;
  text-align: center;
  font-weight: 600;
  margin-bottom: 16px;
}

.mensaje.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #86efac;
}

.mensaje.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.progreso-container {
  background: #f3f4f6;
  border-radius: 12px;
  padding: 20px;
  margin-top: 24px;
}

.progreso-text {
  text-align: center;
}

.progreso-text p {
  margin: 0 0 16px;
  color: #4b5563;
  font-weight: 600;
}

.progreso-bar {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progreso-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6 0%, #1d4ed8 100%);
  transition: width 0.3s ease;
}
</style>
