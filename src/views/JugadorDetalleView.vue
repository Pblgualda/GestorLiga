<script setup>
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getFirestore, doc, getDoc, updateDoc, collection, getDocs, query, where } from 'firebase/firestore'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

const route = useRoute()
const router = useRouter()
const db = getFirestore()
const auth = getAuth()
const playerId = computed(() => route.params.id)
const player = ref(null)
const activeTab = ref('Info')
const tabs = ['Info', 'Stats', 'Histórico', 'Trayectoria', 'Negociaciones']
const snapshotsTemporadas = ref([])

// Estado para usuario entrenador
const usuarioEmail = ref('')
const usuarioEsTrenador = ref(false)
const equipoDelEntrenador = ref(null) // { id, nombre }
const estaCargando = ref(false)

async function loadPlayer() {
  if (!playerId.value) {
    player.value = null
    return
  }
  const refDoc = doc(db, 'players', playerId.value)
  const snap = await getDoc(refDoc)
  if (snap.exists()) {
    player.value = { id: snap.id, ...snap.data() }
    cargarSnapshotsTemporadas()
  } else {
    player.value = null
  }
}

async function cargarSnapshotsTemporadas() {
  if (!player.value) return
  
  const snapshots = []
  // Buscar todos los snapshots en el jugador
  Object.keys(player.value).forEach(key => {
    if (key.startsWith('snapshot_')) {
      const temporada = key.replace('snapshot_', '')
      const data = player.value[key]
      snapshots.push({
        temporada,
        ...data
      })
    }
  })
  
  // Ordenar por temporada descendente (más recientes primero)
  snapshotsTemporadas.value = snapshots.sort((a, b) => {
    return b.temporada.localeCompare(a.temporada)
  })
}

onMounted(() => {
  loadPlayer()
  cargarUsuarioActual()
})

async function cargarUsuarioActual() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        usuarioEmail.value = user.email
        // Buscar si el usuario es entrenador
        try {
          const usuariosRef = collection(db, 'usuarios')
          const q = query(usuariosRef, where('email', '==', user.email))
          const snap = await getDocs(q)
          if (!snap.empty) {
            const userDoc = snap.docs[0].data()
            if (userDoc.role === 'entrenador' && userDoc.entrenadorTeamId) {
              usuarioEsTrenador.value = true
              equipoDelEntrenador.value = {
                id: userDoc.entrenadorTeamId,
                nombre: userDoc.entrenadorTeamNombre
              }
            }
          }
        } catch (e) {
          console.error('Error cargando usuario:', e)
        }
      } else {
        usuarioEmail.value = ''
        usuarioEsTrenador.value = false
        equipoDelEntrenador.value = null
      }
      resolve()
    })
  })
}

async function ficharJugador() {
  if (!usuarioEsTrenador.value || !equipoDelEntrenador.value || !player.value) {
    alert('No puedes fichar este jugador')
    return
  }

  estaCargando.value = true
  try {
    await updateDoc(doc(db, 'players', playerId.value), {
      equipoActual: equipoDelEntrenador.value.nombre || equipoDelEntrenador.value.id,
      equipoActualId: equipoDelEntrenador.value.id,
      fichadoEn: new Date().toISOString()
    })
    alert(`Jugador fichado por ${equipoDelEntrenador.value.nombre}`)
    await loadPlayer()
  } catch (e) {
    console.error('Error al fichar jugador:', e)
    alert('Error al fichar el jugador')
  } finally {
    estaCargando.value = false
  }
}

watch(player, (newPlayer) => {
  if (newPlayer && newPlayer.stats) {
    fields.forEach((field) => {
      playerStats[field.key] = Number(newPlayer.stats[field.key] ?? 0)
    })
  } else {
    fields.forEach((field) => {
      playerStats[field.key] = 0
    })
  }
})

function volver() {
  router.push({ name: 'Jugadores' })
}

function setTab(tab) {
  activeTab.value = tab
}

///////
//Estadisticas
/////


const playerStats = reactive({
  ataque: 0,
  defensa: 0,
  corpulencia: 0,
  resistencia: 0,
  velocidad: 0,
  aceleracion: 0,
  capacidadReaccion: 0,
  agilidad: 0,
  habilidadRegate: 0,
  velocidadRegate: 0,
  precisionPaseCorto: 0,
  velocidadPaseCorto: 0,
  precisionPaseLargo: 0,
  velocidadPaseLargo: 0,
  precisionTiro: 0,
  potenciaTiro: 0,
  tecnicaTiro:0,
  eficaciaTiroLibre: 0,
  efecto: 0,
  cabezazo: 0,
  salto: 0,
  tecnica:0,
  agresividad: 0,
  fortalezaMental: 0,
  portero:0,
  juegoEquipo: 0
})

const positions = reactive({
  di: 0,
  dc: 0,
  dd: 0,

  ei: 0,
  sdi: 0,
  sd: 0,
  sdd: 0,
  ed: 0,

  moi: 0,
  mco: 0,
  mod: 0,

  mi: 0,
  mci: 0,
  mc: 0,
  mcd: 0,
  md: 0,

  cai: 0,
  mdi: 0,
  mcd2: 0,
  mdd: 0,
  cad: 0,

  li: 0,
  dci: 0,
  dfc: 0,
  dcd: 0,
  ld: 0,

  por: 0
})

const fields = [
  { key: 'ataque', label: 'Ataque' },
  { key: 'defensa', label: 'Defensa' },
  { key: 'corpulencia', label: 'Corpulencia' },
  { key: 'resistencia', label: 'Resistencia' },
  { key: 'velocidad', label: 'Velocidad' },
  { key: 'aceleracion', label: 'Aceleración' },
  { key: 'capacidadReaccion', label: 'Capacidad de Reacción' },
  { key: 'agilidad', label: 'Agilidad' },
  { key: 'habilidadRegate', label: 'Habilidad de Regate' },
  { key: 'velocidadRegate', label: 'Velocidad de Regate' },
  { key: 'precisionPaseCorto', label: 'Precisión pase corto' },
  { key: 'velocidadPaseCorto', label: 'Velocidad pase corto' },
  { key: 'precisionPaseLargo', label: 'Precisión pase largo' },
  { key: 'velocidadPaseLargo', label: 'Velocidad pase largo' },
  { key: 'precisionTiro', label: 'Precisión tiro' },
  { key: 'potenciaTiro', label: 'Potencia tiro' },
  { key: 'tecnicaTiro', label: 'Técnica tiro' },
  { key: 'eficaciaTiroLibre', label: 'Eficacia tiro libre' },
  { key: 'efecto', label: 'Efecto' },
  { key: 'cabezazo', label: 'Cabezazo' },
  { key: 'salto', label: 'Salto' },
  { key: 'tecnica', label: 'Técnica' },
  { key: 'agresividad', label: 'Agresividad' },
  { key: 'fortalezaMental', label: 'Fortaleza Mental' },
  { key: 'juegoEquipo', label: 'Juego en equipo' },
  { key: 'portero', label: 'Habilidad de Portero'}
]

    const mediaDC = computed(() => {
        const media = (
        (playerStats.aceleracion * 0.04) +
        (playerStats.velocidad * 0.05) +
        (playerStats.corpulencia * 0.05) +
        (playerStats.capacidadReaccion * 0.08) +
        (playerStats.ataque * 0.13) +
        (playerStats.tecnica * 0.10) +
        (playerStats.habilidadRegate * 0.07) +
        (playerStats.precisionTiro * 0.18) +
        (playerStats.cabezazo * 0.10) +
        (playerStats.precisionPaseCorto * 0.05) +
        (playerStats.potenciaTiro * 0.10) +
        (playerStats.precisionTiro * 0.03) +
        (playerStats.tecnicaTiro * 0.02)
    
    );
      return Math.round(media);
    })
    const mediaSD = computed(() => {
        const media = (
        (playerStats.aceleracion * 0.05) +
        (playerStats.velocidad * 0.05) +
        (playerStats.capacidadReaccion * 0.09) +
        (playerStats.ataque * 0.13) +
        (playerStats.juegoEquipo * 0.08) +
        (playerStats.tecnica * 0.15) +
        (playerStats.habilidadRegate * 0.14) +
        (playerStats.precisionTiro * 0.11) +
        (playerStats.cabezazo * 0.02) +
        (playerStats.precisionPaseCorto * 0.09) +
        (playerStats.potenciaTiro * 0.07) +
        (playerStats.precisionTiro * 0.02)
        );
        return Math.round(media);
      



    })
    const mediaEX = computed(() => {
      const media = (
        (playerStats.aceleracion * 0.07) +
        (playerStats.velocidad * 0.06) +
        (playerStats.agilidad * 0.03) +
        (playerStats.capacidadReaccion * 0.07) +
        (playerStats.ataque * 0.09) +
        (playerStats.juegoEquipo * 0.06) +
        (playerStats.tecnica * 0.14) +
        (playerStats.precisionPaseLargo * 0.09) +
        (playerStats.habilidadRegate * 0.16) +
        (playerStats.precisionTiro * 0.10) +
        (playerStats.precisionPaseCorto * 0.09) +
        (playerStats.potenciaTiro * 0.04)
        )
      return Math.round(media)
    })
    const mediaINT = computed(() => {

        const media = (
        (playerStats.aceleracion * 0.07) +
        (playerStats.velocidad * 0.06) +
        (playerStats.resistencia * 0.05) +
        (playerStats.capacidadReaccion * 0.07) +
        (playerStats.ataque * 0.08) +
        (playerStats.juegoEquipo * 0.07) +
        (playerStats.tecnica * 0.13) +
        (playerStats.precisionPaseLargo * 0.10) +
        (playerStats.habilidadRegate * 0.15) +
        (playerStats.precisionTiro * 0.06) +
        (playerStats.precisionPaseLargo * 0.05) +
        (playerStats.precisionPaseCorto * 0.11)
    )
        return Math.round(media);
    })

    const mediaMP = computed(() => {
       const media = 
       (
            (playerStats.aceleracion * 0.04) +
            (playerStats.velocidad * 0.03) +
            (playerStats.agilidad * 0.03) +
            (playerStats.capacidadReaccion * 0.07) +
            (playerStats.ataque * 0.09) +
            (playerStats.juegoEquipo * 0.14) +
            (playerStats.tecnica * 0.15) +
            (playerStats.habilidadRegate * 0.13) +
            (playerStats.precisionTiro * 0.07) +
            (playerStats.precisionPaseLargo * 0.04) +
            (playerStats.precisionPaseCorto * 0.16) +
            (playerStats.potenciaTiro * 0.05)
        )
        return Math.round(media);
    })
    const mediaMC = computed(() => {
      const media = 
       (
        (playerStats.resistencia * 0.06) +
        (playerStats.capacidadReaccion * 0.08) +
        (playerStats.defensa * 0.05) +
        (playerStats.ataque * 0.06) +
        (playerStats.juegoEquipo * 0.13) +
        (playerStats.tecnica * 0.14) +
        (playerStats.habilidadRegate * 0.07) +
        (playerStats.precisionTiro * 0.02) +
        (playerStats.precisionPaseLargo * 0.13) +
        (playerStats.precisionPaseCorto * 0.17) +
        (playerStats.potenciaTiro * 0.04) +
        (playerStats.defensa * 0.05)  

        )
        return Math.round(media);
    })
    const mediaMCD = computed(() => {
      const media = 
       (
        (playerStats.resistencia * 0.06) +
        (playerStats.corpulencia * 0.04) +
        (playerStats.capacidadReaccion * 0.07) +
        (playerStats.corpulencia * 0.05) +
        (playerStats.defensa * 0.14) +
        (playerStats.juegoEquipo * 0.04) +
        (playerStats.tecnica * 0.10) +
        (playerStats.precisionPaseLargo * 0.10) +
        (playerStats.precisionPaseCorto * 0.14) +
        (playerStats.defensa * 0.09) +
        (playerStats.defensa * 0.12) +
        (playerStats.defensa * 0.05)

        )
        return Math.round(media);
    })
    const mediaCT = computed(() => {
      const media = 
       (
            (playerStats.velocidad * 0.02) +
            (playerStats.salto * 0.03) +
            (playerStats.corpulencia * 0.10) +
            (playerStats.capacidadReaccion * 0.05) +
            (playerStats.corpulencia * 0.07) +
            (playerStats.defensa * 0.13) +
            (playerStats.tecnica * 0.04) +
            (playerStats.cabezazo * 0.10) +
            (playerStats.precisionPaseCorto * 0.05) +
            (playerStats.defensa * 0.14) +
            (playerStats.defensa * 0.17) +
            (playerStats.defensa * 0.10)
        )
        return Math.round(media);
    })
    const mediaLAT = computed(() => {
      const media = 
       (
            (playerStats.aceleracion * 0.05) +
            (playerStats.velocidad * 0.07) +
            (playerStats.resistencia * 0.08) +
            (playerStats.capacidadReaccion * 0.08) +
            (playerStats.defensa * 0.12) +
            (playerStats.tecnica * 0.07) +
            (playerStats.precisionPaseLargo * 0.13) +
            (playerStats.cabezazo * 0.04) +
            (playerStats.precisionPaseCorto * 0.07) +
            (playerStats.ataque * 0.08) +
            (playerStats.defensa * 0.11) +
            (playerStats.defensa * 0.10)
        )
        return Math.round(media);
    })
    const mediaCAR = computed(() => {
        const media = 
        (
            (playerStats.aceleracion * 0.04) +
            (playerStats.velocidad * 0.06) +
            (playerStats.resistencia * 0.10) +
            (playerStats.capacidadReaccion * 0.08) +
            (playerStats.ataque * 0.12) +
            (playerStats.tecnica * 0.08) +
            (playerStats.precisionPaseLargo * 0.16) +
            (playerStats.habilidadRegate * 0.04) +
            (playerStats.precisionPaseCorto * 0.10) +
            (playerStats.defensa * 0.07) +
            (playerStats.defensa * 0.04) +
            (playerStats.defensa * 0.11)
        )
        return Math.round(media);
    })
    const mediaPOR = computed(() => {
    const media =
        (playerStats.salto * 0.11) +
        (playerStats.portero * 0.42) +
        (playerStats.precisionPaseLargo * 0.05) +
        (playerStats.defensa * 0.21) +
        (playerStats.capacidadReaccion * 0.21);

    return Math.max(0, Math.round(media - 2));
});

    // Función para determinar colores según la media
    const getColorStyle = (media) => {
      if (media <=0){
        return { backgroundColor: '#030000', color: '#ffffff' }
      }  else if(media >= 1 && media < 65) {
        return { backgroundColor: '#fc1a0a', color: '#ffffff' } // Rojo
      } else if (media >= 65 && media < 75) {
        return { backgroundColor: '#fc6f17', color: '#030000' } // Naranja
      } else if (media >= 75 && media < 80) {
        return { backgroundColor: '#fbc02d', color: '#000000' } // Amarillo
      } else if (media >= 80 && media < 85) {
        return { backgroundColor: '#4caf50', color: '#ffffff' } // Verde Claro
      } else if (media >= 85 && media < 90) {
        return { backgroundColor: '#2e7d32', color: '#ffffff' } // Verde Oscuro
      } else if (media >= 90 && media < 95) {
        return { backgroundColor: '#0b9fe3', color: '#f7d80c' } // Verde oscuro
      } else {
        return { backgroundColor: '#7c3aed', color: '#f7d80c' } // Púrpura (95+)
      }
    }


</script>

<template>
  <section class="player-detail-page">
    <button class="back-button" @click="volver">← Volver a Jugadores</button>

    <div class="player-summary" v-if="player">
      <div class="player-header">
        <h1>{{ player.nombre || 'Sin nombre' }}</h1>
        <span>{{ player.posicionPrincipal || '—' }}</span>
      </div>

      <nav class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab"
          :class="['tab-btn', { active: activeTab === tab || activeTab.value === tab }]"
          @click="setTab(tab)"
        >
          {{ tab }}
        </button>
      </nav>

      <div class="tab-content">
        <section v-if="activeTab === 'Info' || activeTab.value === 'Info'">
          <div class="player-grid">
            <div class="card">
              <h2>Equipo actual</h2>
              <p>{{ player.equipoActual || 'No definido' }}</p>
            </div>
            <div class="card">
              <h2>Precio</h2>
              <p>{{ player.precio || 'No definido' }}</p>
            </div>
            <div class="card">
              <h2>Nacionalidad</h2>
              <p>{{ player.nacionalidad || 'No definida' }}</p>
            </div>
          </div>

          <section class="player-info">
            <h2>Descripción</h2>
            <p>{{ player.descripcion || 'No hay descripción disponible.' }}</p>
          </section>
        </section>

        <section v-if="activeTab === 'Stats' || activeTab.value === 'Stats'">
          <h2>Stats</h2>
          <div v-if="player.stats && Object.keys(player.stats).length">
            <form class="player-stats-form">
              <div v-for="field in fields" :key="field.key" class="form-group">
                <input
                  :id="field.key"
                  :value="playerStats[field.key]"
                  type="number"
                  readonly
                  class="form-control"
                  :style="getColorStyle(playerStats[field.key])"
                />
                <label :for="field.key">{{ field.label }}</label>
              </div>
            </form>
            <section class="page-section">
                <div class="field">
                    <!-- Delanteros -->
                    <div class="row row-1">
                    <div class="position">
                        <label>DI</label>
                        <input :value="mediaDC" type="number" readonly :style="getColorStyle(mediaDC)" />
                    </div>

                    <div class="position">
                        <label>DC</label>
                        <input :value="mediaDC" type="number" readonly :style="getColorStyle(mediaDC)" />
                    </div>

                    <div class="position">
                        <label>DD</label>
                        <input :value="mediaDC" type="number" readonly :style="getColorStyle(mediaDC)" />
                    </div>
                    </div>

                    <!-- Mediapuntas -->
                    <div class="row row-2">
                    <div class="position">
                        <label>EI</label>
                        <input :value="mediaEX" type="number" readonly :style="getColorStyle(mediaEX)" />
                    </div>

                    <div class="position">
                        <label>SDI</label>
                        <input :value="mediaSD" type="number" readonly :style="getColorStyle(mediaSD)" />
                    </div>

                    <div class="position">
                        <label>SD</label>
                        <input :value="mediaSD" type="number" readonly :style="getColorStyle(mediaSD)" />
                    </div>

                    <div class="position">
                        <label>SDD</label>
                        <input :value="mediaSD" type="number" readonly :style="getColorStyle(mediaSD)" />
                    </div>

                    <div class="position">
                        <label>ED</label>
                        <input :value="mediaEX" type="number" readonly :style="getColorStyle(mediaEX)" />
                    </div>
                    </div>

                    <!-- Mediocampo ofensivo -->
                    <div class="row row-3">
                    <div class="position">
                        <label>MPI</label>
                        <input :value="mediaMP" type="number" readonly :style="getColorStyle(mediaMP)" />
                    </div>

                    <div class="position">
                        <label>MP</label>
                        <input :value="mediaMP" type="number" readonly :style="getColorStyle(mediaMP)" />
                    </div>

                    <div class="position">
                        <label>MPD</label>
                        <input :value="mediaMP" type="number" readonly :style="getColorStyle(mediaMP)" />
                    </div>
                    </div>

                    <!-- Mediocampo -->
                    <div class="row row-4">
                    <div class="position">
                        <label>II</label>
                        <input :value="mediaINT" type="number" readonly :style="getColorStyle(mediaINT)" />
                    </div>

                    <div class="position">
                        <label>MCI</label>
                        <input :value="mediaMC" type="number" readonly :style="getColorStyle(mediaMC)" />
                    </div>

                    <div class="position">
                        <label>MC</label>
                        <input :value="mediaMC" type="number" readonly :style="getColorStyle(mediaMC)" />
                    </div>

                    <div class="position">
                        <label>MCD</label>
                        <input :value="mediaMC" type="number" readonly :style="getColorStyle(mediaMC)" />
                    </div>

                    <div class="position">
                        <label>ID</label>
                        <input :value="mediaINT" type="number" readonly :style="getColorStyle(mediaINT)" />
                    </div>
                    </div>

                    <!-- Carrileros -->
                    <div class="row row-5">
                    <div class="position">
                        <label>CAI</label>
                        <input :value="mediaCAR" type="number" readonly :style="getColorStyle(mediaCAR)" />
                    </div>

                    <div class="position">
                        <label>MDI</label>
                        <input :value="mediaMCD" type="number" readonly :style="getColorStyle(mediaMCD)" />
                    </div>

                    <div class="position">
                        <label>MCD</label>
                        <input :value="mediaMCD" type="number" readonly :style="getColorStyle(mediaMCD)" />
                    </div>

                    <div class="position">
                        <label>MDD</label>
                        <input :value="mediaMCD" type="number" readonly :style="getColorStyle(mediaMCD)" />
                    </div>

                    <div class="position">
                        <label>CAD</label>
                        <input :value="mediaCAR" type="number" readonly :style="getColorStyle(mediaCAR)" />
                    </div>
                    </div>

                    <!-- Defensa -->
                    <div class="row row-6">
                    <div class="position">
                        <label>LI</label>
                        <input :value="mediaLAT" type="number" readonly :style="getColorStyle(mediaLAT)" />
                    </div>

                    <div class="position">
                        <label>CTI</label>
                        <input :value="mediaCT" type="number" readonly :style="getColorStyle(mediaCT)" />
                    </div>

                    <div class="position">
                        <label>CT</label>
                        <input :value="mediaCT" type="number" readonly :style="getColorStyle(mediaCT)" />
                    </div>

                    <div class="position">
                        <label>CTD</label>
                        <input :value="mediaCT" type="number" readonly :style="getColorStyle(mediaCT)" />
                    </div>

                    <div class="position">
                        <label>LD</label>
                        <input :value="mediaLAT" type="number" readonly :style="getColorStyle(mediaLAT)" />
                    </div>
                    </div>

                    <!-- Portero -->
                    <div class="row row-7">
                    <div class="position">
                        <label>POR</label>
                        <input :value="mediaPOR" type="number" readonly :style="getColorStyle(mediaPOR)" />
                    </div>
                    </div>
                </div>
                Hola
            </section>
          </div>
          <div v-else class="sin-resultados"><p>No hay stats disponibles.</p></div>
        </section>

        <section v-if="activeTab === 'Histórico' || activeTab.value === 'Histórico'">
          <h2>Histórico de Temporadas</h2>
          <div v-if="snapshotsTemporadas.length > 0" class="historico-container">
            <div v-for="snapshot in snapshotsTemporadas" :key="snapshot.temporada" class="snapshot-card">
              <h3>Temporada {{ snapshot.temporada }}</h3>
              
              <div class="snapshot-info">
                <div class="info-item">
                  <span class="label">Edad:</span>
                  <span class="value">{{ snapshot.edad }} años</span>
                </div>
                <div class="info-item">
                  <span class="label">Fecha:</span>
                  <span class="value">{{ new Date(snapshot.fechaSnapshot).toLocaleDateString() }}</span>
                </div>
              </div>
              
              <div v-if="snapshot.estadisticas" class="estadisticas-snapshot">
                <h4>Estadísticas de Partidos</h4>
                <div class="stats-grid-small">
                  <div class="stat">
                    <span class="stat-label">Goles</span>
                    <span class="stat-value">{{ snapshot.estadisticas.goles }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">Asistencias</span>
                    <span class="stat-value">{{ snapshot.estadisticas.asistencias }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">PJ</span>
                    <span class="stat-value">{{ snapshot.estadisticas.partidosJugados }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">Minutos</span>
                    <span class="stat-value">{{ snapshot.estadisticas.minutosJugados }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">🟨</span>
                    <span class="stat-value">{{ snapshot.estadisticas.amarillas }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">🔴</span>
                    <span class="stat-value">{{ snapshot.estadisticas.rojas }}</span>
                  </div>
                </div>
              </div>
              
              <div v-if="snapshot.stats" class="stats-snapshot">
                <details>
                  <summary>Ver Atributos</summary>
                  <div class="attributes-grid">
                    <div v-for="(value, key) in snapshot.stats" :key="key" class="attribute-item">
                      <span class="attr-label">{{ key }}</span>
                      <span class="attr-value" :style="getColorStyle(value)">{{ value }}</span>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
          <div v-else class="sin-resultados">
            <p>No hay histórico de temporadas disponible.</p>
          </div>
        </section>

        <section v-if="activeTab === 'Trayectoria' || activeTab.value === 'Trayectoria'">
          <h2>Trayectoria</h2>
          <div v-if="player.trayectoria && player.trayectoria.length">
            <ul>
              <li v-for="(item, idx) in player.trayectoria" :key="idx">{{ item }}</li>
            </ul>
          </div>
          <div v-else class="sin-resultados"><p>No hay trayectoria registrada.</p></div>
        </section>

        <section v-if="activeTab === 'Negociaciones' || activeTab.value === 'Negociaciones'">
          <h2>Negociaciones</h2>

          <div v-if="usuarioEsTrenador && (!player.equipoActual || player.equipoActual === '')" class="fichaje-section">
            <div class="fichaje-info">
              <p>Este jugador está libre. Puedes ficharlo para <strong>{{ equipoDelEntrenador.nombre }}</strong></p>
              <button 
                class="btn-fichar-jugador" 
                @click="ficharJugador" 
                :disabled="estaCargando"
              >
                {{ estaCargando ? 'Fichando...' : 'Fichar Jugador' }}
              </button>
            </div>
          </div>

          <div v-else-if="usuarioEsTrenador && player.equipoActual" class="info-equipo-actual">
            <p>Este jugador ya pertenece a <strong>{{ player.equipoActual }}</strong></p>
          </div>

          <div v-if="player.negociaciones && player.negociaciones.length">
            <h3>Historial de negociaciones</h3>
            <ul>
              <li v-for="(n, i) in player.negociaciones" :key="i">{{ n }}</li>
            </ul>
          </div>
          <div v-else class="sin-resultados"><p>No hay negociaciones registradas.</p></div>
        </section>
      </div>
    </div>

    <div class="loading" v-else>
      <p>Cargando jugador...</p>
    </div>
  </section>
</template>

<style scoped>
.player-detail-page { max-width:960px; margin:0 auto; padding:24px 12px }
.back-button { border:none; background:none; color:#1d4ed8; margin-bottom:24px; cursor:pointer; font-size:1rem }
.player-header { display:flex; align-items:center; justify-content:space-between }
.player-header h1 { margin:0; font-size:2rem }
.player-header span { background:#e0f2fe; color:#0369a1; border-radius:999px; padding:8px 14px; font-weight:600 }
.player-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px }
.card { background:#fff; padding:18px; border-radius:20px; box-shadow:0 10px 30px rgba(15,23,42,0.05) }
.player-info { background:#fff; padding:20px; border-radius:20px; box-shadow:0 10px 30px rgba(15,23,42,0.05) }
.loading { padding:28px; text-align:center }
.tabs { display:flex; gap:8px; margin:16px 0 }
.tab-btn { padding:8px 12px; border-radius:10px; border:1px solid #e2e8f0; background:#fff; cursor:pointer }
.tab-btn.active { background:#1d4ed8; color:#fff; border-color:#1d4ed8 }
.tab-content { margin-top:12px }
.stats-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:12px }
.stat-item { background:#fff; padding:12px; border-radius:12px; box-shadow:0 6px 18px rgba(2,6,23,0.06); text-align:center }
.sin-resultados { padding:18px; background:#f8fafc; border-radius:12px; color:#334155 }


.page-section {
  min-height: 60vh;
  display: flex;

}
.field {
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: #3d6f00;
  padding: 20px;
  width: 50%;
}

.row {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.position {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.position label {
  color: #ffffff;
  font-weight: bold;
  margin-bottom: 4px;
}

.position input {
  width: 55px;
  text-align: center;
  background: #272626;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 4px;
}
.player-stats-form {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 5px 5px;
  padding: 0.1rem;
}

.form-group {
  display: flex;
  flex-direction: row;
  gap: 0.01rem;
  font-size: smaller;
}

.form-group input{
  width: 35px;
  height: 35px;
}

.form-control {
  padding: 0.5rem;
  width: 100%;
  box-sizing: border-box;
}

.form-control::-webkit-outer-spin-button,
.form-control::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.form-control[type=number] {
  -moz-appearance: textfield;
}

.fichaje-section {
  background: #e8f5e9;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  border-left: 4px solid #10b981;
}

.fichaje-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.btn-fichar-jugador {
  padding: 10px 18px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s;
}

.btn-fichar-jugador:hover:not(:disabled) {
  background: #059669;
}

.btn-fichar-jugador:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.info-equipo-actual {
  background: #fef3c7;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  border-left: 4px solid #f59e0b;
  color: #78350f;
}

/* Histórico de Temporadas */
.historico-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.snapshot-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  transition: all 0.3s ease;
}

.snapshot-card:hover {
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
  transform: translateY(-2px);
}

.snapshot-card h3 {
  margin: 0 0 12px;
  font-size: 1.1rem;
  color: #1f2937;
  border-bottom: 2px solid #2563eb;
  padding-bottom: 8px;
}

.snapshot-info {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f3f4f6;
  border-radius: 8px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 0.85rem;
  color: #6b7280;
  font-weight: 600;
}

.value {
  font-size: 1rem;
  color: #1f2937;
  font-weight: 600;
}

.estadisticas-snapshot h4 {
  margin: 0 0 12px;
  font-size: 0.95rem;
  color: #374151;
}

.stats-grid-small {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  background: #f9fafb;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 600;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 1rem;
  color: #1f2937;
  font-weight: 700;
}

.stats-snapshot {
  margin-top: 12px;
}

.stats-snapshot details {
  cursor: pointer;
}

.stats-snapshot summary {
  padding: 8px;
  background: #f3f4f6;
  border-radius: 6px;
  font-weight: 600;
  color: #374151;
  user-select: none;
}

.stats-snapshot summary:hover {
  background: #e5e7eb;
}

.attributes-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-top: 12px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 6px;
}

.attribute-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  padding: 6px;
  border-bottom: 1px solid #e5e7eb;
}

.attribute-item:last-child {
  border-bottom: none;
}

.attr-label {
  color: #6b7280;
  font-weight: 500;
}

.attr-value {
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}
</style>