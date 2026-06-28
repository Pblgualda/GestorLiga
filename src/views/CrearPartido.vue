<template>
  <section class="page-section">
    <h1>Registro de Partido</h1>

    <!-- DATOS DEL PARTIDO -->
    <div class="partido-info">
      <h2>Información del Partido</h2>
      <div class="info-grid">
        <div class="form-group">
          <label>Fecha del Partido</label>
          <input v-model="fechaPartido" type="date" />
        </div>
        <div class="form-group">
          <label>Temporada</label>
          <input v-model="temporada" type="text" placeholder="Ej: 2023-2024" />
        </div>
        <div class="form-group">
          <label>Jornada</label>
          <input v-model="jornada" type="number" placeholder="Nº de jornada" />
        </div>
      </div>
    </div>

    <!-- SELECCIÓN DE EQUIPOS -->
    <div class="equipos-selection">
      <h2>Equipos</h2>
      <div class="equipo-row">
        <div class="form-group">
          <label>Equipo Local</label>
          <select v-model="equipoLocalId" @change="cargarJugadoresLocal">
            <option value="">Seleccionar equipo</option>
            <option v-for="eq in equiposDisponibles" :key="eq.id" :value="eq.id">
              {{ eq.nombre }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Equipo Visitante</label>
          <select v-model="equipoVisitanteId" @change="cargarJugadoresVisitante">
            <option value="">Seleccionar equipo</option>
            <option v-for="eq in equiposDisponibles" :key="eq.id" :value="eq.id">
              {{ eq.nombre }}
            </option>
          </select>
        </div>
      </div>

      <div class="formacion-row">
        <div class="form-group">
          <label>Formación Local</label>
          <select v-model="localTeam.formation">
            <option v-for="(_, formation) in formations" :key="formation" :value="formation">
              {{ formation }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Formación Visitante</label>
          <select v-model="awayTeam.formation">
            <option v-for="(_, formation) in formations" :key="formation" :value="formation">
              {{ formation }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- CAMPO -->
    <div class="field">
      <div class="midline"></div>
      <div class="center-circle"></div>
      <div class="penalty-top"></div>
      <div class="penalty-bottom"></div>

      <!-- VISITANTE -->
      <div v-for="(pos, index) in awayPositions" :key="'away-' + index" class="player away" :style="awayPlayerStyle(pos)">
        <div class="shirt">
          <div class="role">{{ pos.role }}</div>
          <select v-model="awayTeam.players[index]">
            <option value="">Jugador</option>
            <option v-for="p in jugadoresVisitante" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
      </div>

      <!-- LOCAL -->
      <div v-for="(pos, index) in localPositions" :key="'local-' + index" class="player local" :style="localPlayerStyle(pos)">
        <div class="shirt">
          <div class="role">{{ pos.role }}</div>
          <select v-model="localTeam.players[index]">
            <option value="">Jugador</option>
            <option v-for="p in jugadoresLocal" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
      </div>

      <div class="team-name away-name">{{ awayTeam.nombre || "VISITANTE" }}</div>
      <div class="team-name local-name">{{ localTeam.nombre || "LOCAL" }}</div>
    </div>

    <!-- SUPLENTES -->
    <div class="suplentes-section">
      <h2>Suplentes</h2>
      <div class="suplentes-grid">
        <div class="suplentes-local">
          <h3>Suplentes Local</h3>
          <div class="suplentes-list">
            <div v-for="i in 12" :key="`sup-local-${i}`" class="suplente-item">
              <label>Suplente {{ i }}</label>
              <select v-model="localTeam.suplentes[i - 1]">
                <option value="">Seleccionar</option>
                <option v-for="p in jugadoresLocal" :key="p.id" :value="p.nombre">
                  {{ p.nombre }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="suplentes-visitante">
          <h3>Suplentes Visitante</h3>
          <div class="suplentes-list">
            <div v-for="i in 12" :key="`sup-away-${i}`" class="suplente-item">
              <label>Suplente {{ i }}</label>
              <select v-model="awayTeam.suplentes[i - 1]">
                <option value="">Seleccionar</option>
                <option v-for="p in jugadoresVisitante" :key="p.id" :value="p.nombre">
                  {{ p.nombre }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- GOLES -->
    <div class="estadisticas-section">
      <h2>Goles</h2>
      <div class="form-row">
        <div class="form-group">
          <label>Goleador</label>
          <select v-model="nuevoGol.goleador">
            <option value="">Seleccionar</option>
            <option v-for="p in [...jugadoresLocal, ...jugadoresVisitante]" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Asistente (Opcional)</label>
          <select v-model="nuevoGol.asistente">
            <option value="">Sin asistencia</option>
            <option v-for="p in [...jugadoresLocal, ...jugadoresVisitante]" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Minuto</label>
          <input v-model.number="nuevoGol.minuto" type="number" min="0" max="120" placeholder="45" />
        </div>
        <div class="form-group">
          <label>Tipo de Gol</label>
          <select v-model="nuevoGol.tipo">
            <option value="normal">Normal</option>
            <option value="penalti">Penalti</option>
            <option value="falta">Falta</option>
          </select>
        </div>
        <button @click="agregarGol" class="btn-add">+ Agregar Gol</button>
      </div>
      <div v-if="matchStats.goles.length > 0" class="items-list">
        <div v-for="(gol, idx) in matchStats.goles" :key="idx" class="item">
          <span>{{ gol.minuto }}' - {{ gol.goleador }} <strong>GOOOOL</strong></span>
          <span v-if="gol.asistente">(Asist: {{ gol.asistente }})</span>
          <span v-if="gol.tipo !== 'normal'" class="tipo-gol">[{{ gol.tipo }}]</span>
          <button @click="eliminarGol(idx)" class="btn-delete">✕</button>
        </div>
      </div>
    </div>

    <!-- CAMBIOS -->
    <div class="estadisticas-section">
      <h2>Cambios</h2>
      <div class="form-row">
        <div class="form-group">
          <label>Jugador que Entra</label>
          <select v-model="nuevoCambio.entra">
            <option value="">Seleccionar</option>
            <option v-for="p in [...jugadoresLocal, ...jugadoresVisitante]" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Jugador que Sale</label>
          <select v-model="nuevoCambio.sale">
            <option value="">Seleccionar</option>
            <option v-for="p in [...jugadoresLocal, ...jugadoresVisitante]" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Minuto</label>
          <input v-model.number="nuevoCambio.minuto" type="number" min="0" max="120" placeholder="60" />
        </div>
        <button @click="agregarCambio" class="btn-add">+ Agregar Cambio</button>
      </div>
      <div v-if="matchStats.cambios.length > 0" class="items-list">
        <div v-for="(cambio, idx) in matchStats.cambios" :key="idx" class="item">
          <span>{{ cambio.minuto }}' - Sale: {{ cambio.sale }} ↔ Entra: {{ cambio.entra }}</span>
          <button @click="eliminarCambio(idx)" class="btn-delete">✕</button>
        </div>
      </div>
    </div>

    <!-- TARJETAS -->
    <div class="estadisticas-section">
      <h2>Tarjetas</h2>
      <div class="form-row">
        <div class="form-group">
          <label>Jugador</label>
          <select v-model="nuevaTarjeta.jugador">
            <option value="">Seleccionar</option>
            <option v-for="p in [...jugadoresLocal, ...jugadoresVisitante]" :key="p.id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Minuto</label>
          <input v-model.number="nuevaTarjeta.minuto" type="number" min="0" max="120" placeholder="30" />
        </div>
        <div class="form-group">
          <label>Tipo de Tarjeta</label>
          <select v-model="nuevaTarjeta.color">
            <option value="amarilla">Amarilla</option>
            <option value="roja">Roja</option>
          </select>
        </div>
        <button @click="agregarTarjeta" class="btn-add">+ Agregar Tarjeta</button>
      </div>
      <div v-if="matchStats.tarjetas.length > 0" class="items-list">
        <div v-for="(tarjeta, idx) in matchStats.tarjetas" :key="idx" class="item">
          <span>{{ tarjeta.minuto }}' - {{ tarjeta.jugador }}</span>
          <span :class="['tarjeta', tarjeta.color]">{{ tarjeta.color.toUpperCase() }}</span>
          <button @click="eliminarTarjeta(idx)" class="btn-delete">✕</button>
        </div>
      </div>
    </div>

    <!-- BOTONES DE ACCIÓN -->
    <div class="action-buttons">
      <button @click="guardarPartido" class="btn-primary">Guardar Partido</button>
      <button @click="limpiar" class="btn-secondary">Limpiar</button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { getFirestore, collection, getDocs, query, where, addDoc } from "firebase/firestore";
import { useMatchStats } from "../composables/useMatchStats";
import { useRouter } from "vue-router";

const db = getFirestore();
const router = useRouter();
const { matchStats, addGoal, addSubstitution, addCard, removeGoal, removeSubstitution, removeCard } = useMatchStats();

// Datos del partido
const fechaPartido = ref("");
const temporada = ref("");
const jornada = ref("");

// Equipos y jugadores
const equiposDisponibles = ref([]);
const equipoLocalId = ref("");
const equipoVisitanteId = ref("");
const jugadoresLocal = ref([]);
const jugadoresVisitante = ref([]);

// Datos para agregar goles, cambios y tarjetas
const nuevoGol = ref({
  goleador: "",
  asistente: "",
  minuto: "",
  tipo: "normal"
});

const nuevoCambio = ref({
  entra: "",
  sale: "",
  minuto: ""
});

const nuevaTarjeta = ref({
  jugador: "",
  minuto: "",
  color: "amarilla"
});

const formations = {
  "4-4-2": [
    { role: "POR", x: 50, y: 95 },
    { role: "LI", x: 15, y: 80 },
    { role: "DFC", x: 38, y: 80 },
    { role: "DFC", x: 62, y: 80 },
    { role: "LD", x: 85, y: 80 },
    { role: "MI", x: 15, y: 55 },
    { role: "MC", x: 38, y: 55 },
    { role: "MC", x: 62, y: 55 },
    { role: "MD", x: 85, y: 55 },
    { role: "DC", x: 35, y: 20 },
    { role: "DC", x: 65, y: 20 }
  ],
  "4-3-3": [
    { role: "POR", x: 50, y: 95 },
    { role: "LI", x: 15, y: 80 },
    { role: "DFC", x: 38, y: 80 },
    { role: "DFC", x: 62, y: 80 },
    { role: "LD", x: 85, y: 80 },
    { role: "MC", x: 25, y: 55 },
    { role: "MC", x: 50, y: 50 },
    { role: "MC", x: 75, y: 55 },
    { role: "EI", x: 15, y: 20 },
    { role: "DC", x: 50, y: 15 },
    { role: "ED", x: 85, y: 20 }
  ],
  "3-5-2": [
    { role: "POR", x: 50, y: 95 },
    { role: "DFC", x: 25, y: 80 },
    { role: "DFC", x: 50, y: 80 },
    { role: "DFC", x: 75, y: 80 },
    { role: "CAI", x: 10, y: 55 },
    { role: "MC", x: 30, y: 55 },
    { role: "MCO", x: 50, y: 50 },
    { role: "MC", x: 70, y: 55 },
    { role: "CAD", x: 90, y: 55 },
    { role: "DC", x: 35, y: 20 },
    { role: "DC", x: 65, y: 20 }
  ],
  "4-5-1": [
    { role: "POR", x: 50, y: 95 },
    { role: "LI", x: 15, y: 80 },
    { role: "DFC", x: 38, y: 80 },
    { role: "DFC", x: 62, y: 80 },
    { role: "LD", x: 85, y: 80 },
    { role: "MI", x: 10, y: 55 },
    { role: "MC", x: 30, y: 55 },
    { role: "MC", x: 50, y: 50 },
    { role: "MC", x: 70, y: 55 },
    { role: "MD", x: 90, y: 55 },
    { role: "DC", x: 50, y: 18 }
  ],
  "4-2-3-1": [
    { role: "POR", x: 50, y: 95 },
    { role: "LI", x: 15, y: 80 },
    { role: "DFC", x: 38, y: 80 },
    { role: "DFC", x: 62, y: 80 },
    { role: "LD", x: 85, y: 80 },
    { role: "MCD", x: 40, y: 62 },
    { role: "MCD", x: 60, y: 62 },
    { role: "EI", x: 15, y: 38 },
    { role: "MCO", x: 50, y: 32 },
    { role: "ED", x: 85, y: 38 },
    { role: "DC", x: 50, y: 15 }
  ],
  "4-4-2 Rombo": [
    { role: "POR", x: 50, y: 95 },
    { role: "LI", x: 15, y: 80 },
    { role: "DFC", x: 38, y: 80 },
    { role: "DFC", x: 62, y: 80 },
    { role: "LD", x: 85, y: 80 },
    { role: "MCD", x: 50, y: 65 },
    { role: "MI", x: 25, y: 45 },
    { role: "MD", x: 75, y: 45 },
    { role: "MCO", x: 50, y: 30 },
    { role: "DC", x: 35, y: 15 },
    { role: "DC", x: 65, y: 15 }
  ]
};

const localTeam = ref({
  nombre: "",
  formation: "4-4-2",
  players: Array(11).fill(""),
  suplentes: Array(12).fill("")
});

const awayTeam = ref({
  nombre: "",
  formation: "4-4-2",
  players: Array(11).fill(""),
  suplentes: Array(12).fill("")
});

const localPositions = computed(() => formations[localTeam.value.formation]);
const awayPositions = computed(() => formations[awayTeam.value.formation]);

onMounted(() => {
  cargarEquipos();
});

async function cargarEquipos() {
  try {
    const teamsRef = collection(db, "teams");
    const snap = await getDocs(teamsRef);
    equiposDisponibles.value = snap.docs.map(d => ({
      id: d.id,
      nombre: d.data().nombre
    }));
  } catch (e) {
    console.error("Error cargando equipos:", e);
  }
}

async function cargarJugadoresLocal() {
  const equipo = equiposDisponibles.value.find(e => e.id === equipoLocalId.value);
  if (!equipo) return;

  try {
    const playersRef = collection(db, "players");
    const q = query(playersRef, where("equipoActual", "==", equipo.nombre));
    const snap = await getDocs(q);
    jugadoresLocal.value = snap.docs.map(d => ({
      id: d.id,
      nombre: d.data().nombre
    }));
    localTeam.value.nombre = equipo.nombre;
  } catch (e) {
    console.error("Error cargando jugadores locales:", e);
  }
}

async function cargarJugadoresVisitante() {
  const equipo = equiposDisponibles.value.find(e => e.id === equipoVisitanteId.value);
  if (!equipo) return;

  try {
    const playersRef = collection(db, "players");
    const q = query(playersRef, where("equipoActual", "==", equipo.nombre));
    const snap = await getDocs(q);
    jugadoresVisitante.value = snap.docs.map(d => ({
      id: d.id,
      nombre: d.data().nombre
    }));
    awayTeam.value.nombre = equipo.nombre;
  } catch (e) {
    console.error("Error cargando jugadores visitantes:", e);
  }
}

function localPlayerStyle(pos) {
  return {
    left: `${pos.x}%`,
    top: `${55 + pos.y * 0.45}%`
  };
}

function awayPlayerStyle(pos) {
  return {
    left: `${pos.x}%`,
    top: `${45 - pos.y * 0.45}%`
  };
}

// Funciones para goles, cambios y tarjetas
function agregarGol() {
  if (!nuevoGol.value.goleador || nuevoGol.value.minuto === "") {
    alert("Debes seleccionar un goleador y minuto");
    return;
  }
  addGoal(
    nuevoGol.value.goleador,
    nuevoGol.value.asistente || null,
    nuevoGol.value.minuto,
    nuevoGol.value.tipo
  );
  nuevoGol.value = { goleador: "", asistente: "", minuto: "", tipo: "normal" };
}

function eliminarGol(index) {
  removeGoal(index);
}

function agregarCambio() {
  if (!nuevoCambio.value.entra || !nuevoCambio.value.sale || nuevoCambio.value.minuto === "") {
    alert("Debes completar los datos del cambio");
    return;
  }
  addSubstitution(
    nuevoCambio.value.entra,
    nuevoCambio.value.sale,
    nuevoCambio.value.minuto
  );
  nuevoCambio.value = { entra: "", sale: "", minuto: "" };
}

function eliminarCambio(index) {
  removeSubstitution(index);
}

function agregarTarjeta() {
  if (!nuevaTarjeta.value.jugador || nuevaTarjeta.value.minuto === "") {
    alert("Debes seleccionar un jugador y minuto");
    return;
  }
  addCard(
    nuevaTarjeta.value.jugador,
    nuevaTarjeta.value.minuto,
    nuevaTarjeta.value.color
  );
  nuevaTarjeta.value = { jugador: "", minuto: "", color: "amarilla" };
}

function eliminarTarjeta(index) {
  removeCard(index);
}

async function guardarPartido() {
  if (!fechaPartido.value || !temporada.value || !equipoLocalId.value || !equipoVisitanteId.value) {
    alert("Debes completar los datos básicos del partido");
    return;
  }

  try {
    const partidoData = {
      fecha: fechaPartido.value,
      temporada: temporada.value,
      jornada: parseInt(jornada.value),
      equipoLocal: {
        id: equipoLocalId.value,
        nombre: localTeam.value.nombre,
        formation: localTeam.value.formation,
        players: localTeam.value.players.filter(p => p !== ""),
        suplentes: localTeam.value.suplentes.filter(p => p !== "")
      },
      equipoVisitante: {
        id: equipoVisitanteId.value,
        nombre: awayTeam.value.nombre,
        formation: awayTeam.value.formation,
        players: awayTeam.value.players.filter(p => p !== ""),
        suplentes: awayTeam.value.suplentes.filter(p => p !== "")
      },
      estadisticas: {
        goles: matchStats.goles,
        cambios: matchStats.cambios,
        tarjetas: matchStats.tarjetas
      },
      creadoEn: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, "matches"), partidoData);
    alert(`Partido guardado correctamente (ID: ${docRef.id})`);
    limpiar();
  } catch (e) {
    console.error("Error guardando partido:", e);
    alert("Error al guardar el partido");
  }
}

function limpiar() {
  fechaPartido.value = "";
  temporada.value = "";
  jornada.value = "";
  equipoLocalId.value = "";
  equipoVisitanteId.value = "";
  localTeam.value = {
    nombre: "",
    formation: "4-4-2",
    players: Array(11).fill(""),
    suplentes: Array(12).fill("")
  };
  awayTeam.value = {
    nombre: "",
    formation: "4-4-2",
    players: Array(11).fill(""),
    suplentes: Array(12).fill("")
  };
  nuevoGol.value = { goleador: "", asistente: "", minuto: "", tipo: "normal" };
  nuevoCambio.value = { entra: "", sale: "", minuto: "" };
  nuevaTarjeta.value = { jugador: "", minuto: "", color: "amarilla" };
  matchStats.goles = [];
  matchStats.cambios = [];
  matchStats.tarjetas = [];
}
</script>

<style scoped>
.page-section {
  max-width: 1600px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  text-align: center;
  margin-bottom: 24px;
}

h2 {
  margin-top: 24px;
  margin-bottom: 16px;
  color: #1f2937;
}

h3 {
  margin: 12px 0;
  color: #374151;
}

.partido-info {
  background: #f9fafb;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.equipos-selection {
  background: #f9fafb;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.equipo-row,
.formacion-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 12px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
  color: #374151;
  font-size: 0.9rem;
}

input,
select {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
}

input:focus,
select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.field {
  position: relative;
  height: 1000px;
  background: #2e7d32;
  border: 4px solid white;
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 20px;
}

.midline {
  position: absolute;
  top: 50%;
  width: 100%;
  border-top: 3px solid white;
}

.center-circle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 140px;
  height: 140px;
  border: 3px solid white;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.penalty-top {
  position: absolute;
  top: 0;
  left: 25%;
  width: 50%;
  height: 16%;
  border: 3px solid white;
}

.penalty-bottom {
  position: absolute;
  bottom: 0;
  left: 25%;
  width: 50%;
  height: 16%;
  border: 3px solid white;
}

.player {
  position: absolute;
  transform: translate(-50%, -50%);
  transition: all 0.5s ease;
}

.shirt {
  text-align: center;
}

.role {
  color: white;
  font-weight: bold;
  margin-bottom: 4px;
  font-size: 0.75rem;
}

.player select {
  width: 120px;
  font-size: 12px;
}

.local .role {
  color: #ffffff;
}

.away .role {
  color: #ffd54f;
}

.team-name {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 24px;
  font-weight: bold;
}

.away-name {
  top: 10px;
}

.local-name {
  bottom: 10px;
}

.suplentes-section {
  background: #f9fafb;
  padding: 16px;
  border-radius: 12px;
}

.suplentes-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.suplentes-local,
.suplentes-visitante {
  background: white;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.suplentes-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.suplente-item {
  display: flex;
  flex-direction: column;
}

.suplente-item label {
  font-size: 0.85rem;
  margin-bottom: 4px;
}

.suplente-item select {
  font-size: 0.9rem;
}

/* NUEVAS SECCIONES */
.estadisticas-section {
  background: #f9fafb;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  align-items: flex-end;
  margin-bottom: 16px;
}

.btn-add {
  background: #2563eb;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.3s;
}

.btn-add:hover {
  background: #1d4ed8;
}

.items-list {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
}

.item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.9rem;
}

.item:last-child {
  border-bottom: none;
}

.item span {
  flex: 1;
}

.tipo-gol {
  color: #7c3aed;
  font-size: 0.8rem;
  font-weight: 600;
  margin-left: 8px;
}

.tarjeta {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: bold;
  margin: 0 8px;
}

.tarjeta.amarilla {
  background: #fbbf24;
  color: #000;
}

.tarjeta.roja {
  background: #ef4444;
  color: white;
}

.btn-delete {
  background: #ef4444;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.3s;
}

.btn-delete:hover {
  background: #dc2626;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 32px;
}

.btn-primary {
  background: #10b981;
  color: white;
  border: none;
  padding: 12px 32px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: background 0.3s;
}

.btn-primary:hover {
  background: #059669;
}

.btn-secondary {
  background: #6b7280;
  color: white;
  border: none;
  padding: 12px 32px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: background 0.3s;
}

.btn-secondary:hover {
  background: #4b5563;
}
</style>