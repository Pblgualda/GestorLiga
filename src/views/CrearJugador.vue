<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getFirestore, collection, addDoc } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { supabase } from '../supabase.js'
import { usePlayerStats } from '../composables/usePlayerStats.js'

const router = useRouter()
const db = getFirestore()
const auth = getAuth()
const nombreJugador = ref('')
const apodo = ref('')
const edad = ref(null)
const altura = ref('')
const nacionalidad = ref('España')
const piePreferido = ref('Derecha')
const habilidadPiernaMala = ref(1)
const usoPiernaMala = ref(1)
const resistenciaLesiones = ref('A')
const posicionPrincipal = ref('DC')
const posicionesAlternativas = ref([])
const bandaPreferida = ref('Derecha')
const imagenArchivo = ref(null)
const mensaje = ref('')
const isSaving = ref(false)

const posicionesDisponibles = [
  'DC', 'SD', 'EX', 'INT', 'MP', 'MC', 'MCD', 'CT', 'LAT', 'CAR', 'POR'
]

const posicionesAlternativasDisponibles = computed(() =>
  posicionesDisponibles.filter((pos) => pos !== posicionPrincipal.value)
)

const paises = [
  // Europa
  { code: 'AL', label: '🇦🇱 Albania' },
  { code: 'DE', label: '🇩🇪 Alemania' },
  { code: 'AM', label: '🇦🇲 Armenia' },
  { code: 'AT', label: '🇦🇹 Austria' },
  { code: 'AZ', label: '🇦🇿 Azerbaiyán' },
  { code: 'BE', label: '🇧🇪 Bélgica' },
  { code: 'BY', label: '🇧🇾 Bielorrusia' },
  { code: 'BA', label: '🇧🇦 Bosnia-Herzegovina' },
  { code: 'BG', label: '🇧🇬 Bulgaria' },
  { code: 'CY', label: '🇨🇾 Chipre' },
  { code: 'HR', label: '🇭🇷 Croacia' },
  { code: 'DK', label: '🇩🇰 Dinamarca' },
  { code: 'ES-CT', label: '🏴 Escocia' },
  { code: 'SK', label: '🇸🇰 Eslovaquia' },
  { code: 'SI', label: '🇸🇮 Eslovenia' },
  { code: 'ES', label: '🇪🇸 España' },
  { code: 'EE', label: '🇪🇪 Estonia' },
  { code: 'FI', label: '🇫🇮 Finlandia' },
  { code: 'FR', label: '🇫🇷 Francia' },
  { code: 'GB-WLS', label: '🏴 Gales' },
  { code: 'GE', label: '🇬🇪 Georgia' },
  { code: 'GR', label: '🇬🇷 Grecia' },
  { code: 'HU', label: '🇭🇺 Hungría' },
  { code: 'GB-ENG', label: '🏴 Inglaterra' },
  { code: 'IE', label: '🇮🇪 Irlanda' },
  { code: 'GB-NIR', label: '🏴 Irlanda del Norte' },
  { code: 'IS', label: '🇮🇸 Islandia' },
  { code: 'FO', label: '🇫🇴 Islas Feroe' },
  { code: 'IL', label: '🇮🇱 Israel' },
  { code: 'IT', label: '🇮🇹 Italia' },
  { code: 'KZ', label: '🇰🇿 Kazajistán' },
  { code: 'LV', label: '🇱🇻 Letonia' },
  { code: 'LI', label: '🇱🇮 Liechtenstein' },
  { code: 'LT', label: '🇱🇹 Lituania' },
  { code: 'LU', label: '🇱🇺 Luxemburgo' },
  { code: 'MK', label: '🇲🇰 Macedonia' },
  { code: 'MT', label: '🇲🇹 Malta' },
  { code: 'MD', label: '🇲🇩 Moldavia' },
  { code: 'ME', label: '🇲🇪 Montenegro' },
  { code: 'NO', label: '🇳🇴 Noruega' },
  { code: 'NL', label: '🇳🇱 Países Bajos' },
  { code: 'PL', label: '🇵🇱 Polonia' },
  { code: 'PT', label: '🇵🇹 Portugal' },
  { code: 'CZ', label: '🇨🇿 República Checa' },
  { code: 'RO', label: '🇷🇴 Rumania' },
  { code: 'RU', label: '🇷🇺 Rusia' },
  { code: 'SM', label: '🇸🇲 San Marino' },
  { code: 'RS', label: '🇷🇸 Serbia' },
  { code: 'SE', label: '🇸🇪 Suecia' },
  { code: 'CH', label: '🇨🇭 Suiza' },
  { code: 'TR', label: '🇹🇷 Turquía' },
  { code: 'UA', label: '🇺🇦 Ucrania' },
  
  // África
  { code: 'AO', label: '🇦🇴 Angola' },
  { code: 'DZ', label: '🇩🇿 Argelia' },
  { code: 'BF', label: '🇧🇫 Burkina Faso' },
  { code: 'CM', label: '🇨🇲 Camerún' },
  { code: 'CI', label: '🇨🇮 Costa de Marfil' },
  { code: 'EG', label: '🇪🇬 Egipto' },
  { code: 'GA', label: '🇬🇦 Gabón' },
  { code: 'GH', label: '🇬🇭 Ghana' },
  { code: 'GN', label: '🇬🇳 Guinea' },
  { code: 'GQ', label: '🇬🇶 Guinea Ecuatorial' },
  { code: 'LY', label: '🇱🇾 Libia' },
  { code: 'ML', label: '🇲🇱 Malí' },
  { code: 'MA', label: '🇲🇦 Marruecos' },
  { code: 'NG', label: '🇳🇬 Nigeria' },
  { code: 'CD', label: '🇨🇩 República Democrática del Congo' },
  { code: 'SN', label: '🇸🇳 Senegal' },
  { code: 'ZA', label: '🇿🇦 Sudáfrica' },
  { code: 'TN', label: '🇹🇳 Túnez' },
  { code: 'ZM', label: '🇿🇲 Zambia' },
  { code: 'ZW', label: '🇿🇼 Zimbabue' },

  // Norteamérica
  { code: 'CA', label: '🇨🇦 Canadá' },
  { code: 'CR', label: '🇨🇷 Costa Rica' },
  { code: 'SV', label: '🇸🇻 El Salvador' },
  { code: 'US', label: '🇺🇸 Estados Unidos' },
  { code: 'GT', label: '🇬🇹 Guatemala' },
  { code: 'HN', label: '🇭🇳 Honduras' },
  { code: 'JM', label: '🇯🇲 Jamaica' },
  { code: 'MX', label: '🇲🇽 México' },
  { code: 'PA', label: '🇵🇦 Panamá' },
  { code: 'TT', label: '🇹🇹 Trinidad y Tobago' },

  // Sudamérica
  { code: 'AR', label: '🇦🇷 Argentina' },
  { code: 'BO', label: '🇧🇴 Bolivia' },
  { code: 'BR', label: '🇧🇷 Brasil' },
  { code: 'CL', label: '🇨🇱 Chile' },
  { code: 'CO', label: '🇨🇴 Colombia' },
  { code: 'EC', label: '🇪🇨 Ecuador' },
  { code: 'PY', label: '🇵🇾 Paraguay' },
  { code: 'PE', label: '🇵🇪 Perú' },
  { code: 'UY', label: '🇺🇾 Uruguay' },
  { code: 'VE', label: '🇻🇪 Venezuela' },

  // Asia / Oceanía / Medio Oriente
  { code: 'SA', label: '🇸🇦 Arabia Saudí' },
  { code: 'AU', label: '🇦🇺 Australia' },
  { code: 'BH', label: '🇧🇭 Bahréin' },
  { code: 'CN', label: '🇨🇳 China' },
  { code: 'KP', label: '🇰🇵 Corea del Norte' },
  { code: 'KR', label: '🇰🇷 Corea del Sur' },
  { code: 'AE', label: '🇦🇪 Emiratos Árabes Unidos' },
  { code: 'HK', label: '🇭🇰 Hong Kong' },
  { code: 'IN', label: '🇮🇳 India' },
  { code: 'ID', label: '🇮🇩 Indonesia' },
  { code: 'IQ', label: '🇮🇶 Irak' },
  { code: 'IR', label: '🇮🇷 Irán' },
  { code: 'JP', label: '🇯🇵 Japón' },
  { code: 'JO', label: '🇯🇴 Jordania' },
  { code: 'KW', label: '🇰🇼 Kuwait' },
  { code: 'LB', label: '🇱🇧 Líbano' },
  { code: 'MY', label: '🇲🇾 Malasia' },
  { code: 'NZ', label: '🇳🇿 Nueva Zelanda' },
  { code: 'OM', label: '🇴🇲 Omán' },
  { code: 'QA', label: '🇶🇦 Qatar' },
  { code: 'SG', label: '🇸🇬 Singapur' },
  { code: 'SY', label: '🇸🇾 Siria' },
  { code: 'TH', label: '🇹🇭 Tailandia' },
  { code: 'TJ', label: '🇹🇯 Tayikistán' },
  { code: 'UZ', label: '🇺🇿 Uzbekistán' },
  { code: 'VN', label: '🇻🇳 Vietnam' }
]

const {
  playerStats,
  fields,
  mediaDC,
  mediaSD,
  mediaEX,
  mediaINT,
  mediaMP,
  mediaMC,
  mediaMCD,
  mediaCT,
  mediaLAT,
  mediaCAR,
  mediaPOR,
  getColorStyle
} = usePlayerStats()

function handleImagenChange(event) {
  const file = event.target.files[0]
  if (file) {
    imagenArchivo.value = file
  }
}

async function uploadImagen() {
  if (!imagenArchivo.value) {
    return null
  }

  try {
    const fileName = `${Date.now()}_${imagenArchivo.value.name}`
    const { error } = await supabase.storage.from('players').upload(fileName, imagenArchivo.value)
    if (error) {
      console.warn('Error subiendo imagen:', error)
      return null
    }

    const { data: publicUrlData, error: publicUrlError } = supabase.storage
      .from('players')
      .getPublicUrl(fileName)

    if (publicUrlError) {
      console.warn('Error obteniendo URL pública:', publicUrlError)
      return null
    }

    return publicUrlData.publicUrl
  } catch (error) {
    console.warn('Error en uploadImagen:', error)
    return null
  }
}

async function guardarJugador() {
  if (!nombreJugador.value.trim()) {
    mensaje.value = 'Debes ingresar un nombre de jugador.'
    return
  }

  isSaving.value = true
  mensaje.value = ''

  try {
    const imagenUrl = await uploadImagen()

    await addDoc(collection(db, 'players'), {
      nombre: nombreJugador.value,
      apodo: apodo.value,
      nacionalidad: nacionalidad.value,
      edad: edad.value,
      altura: altura.value,
      piePreferido: piePreferido.value,
      habilidadPiernaMala: habilidadPiernaMala.value,
      usoPiernaMala: usoPiernaMala.value,
      resistenciaLesiones: resistenciaLesiones.value,
      posicionPrincipal: posicionPrincipal.value,
      posicionesAlternativas: posicionesAlternativas.value,
      bandaPreferida: bandaPreferida.value,
      imagenUrl,
      stats: { ...playerStats },
      creador: auth.currentUser ? auth.currentUser.email : null,
      creadoEn: new Date().toISOString()
    })

    mensaje.value = 'Jugador creado correctamente.'
    nombreJugador.value = ''
    apodo.value = ''
    nacionalidad.value = 'España'
    edad.value = null
    altura.value = ''
    piePreferido.value = 'Derecha'
    habilidadPiernaMala.value = 1
    usoPiernaMala.value = 1
    resistenciaLesiones.value = 'A'
    posicionPrincipal.value = posicionesDisponibles[0]
    posicionesAlternativas.value = []
    bandaPreferida.value = 'Derecha'
    imagenArchivo.value = null
    Object.keys(playerStats).forEach((key) => {
      playerStats[key] = 0
    })
    router.push({ name: 'Jugadores' })
  } catch (error) {
    mensaje.value = 'Error creando jugador. Intenta de nuevo.'
    console.error('crear jugador:', error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <section class="page-section">
    <h1>Crear Jugador</h1>

    <form class="form-crear" @submit.prevent="guardarJugador">
      <div class="form-row">
        <label for="nombreJugador">Nombre</label>
        <input id="nombreJugador" type="text" v-model="nombreJugador" placeholder="Nombre del jugador" />
      </div>

      <div class="form-row">
        <label for="apodo">Apodo</label>
        <input id="apodo" type="text" v-model="apodo" placeholder="Apodo" />
      </div>

      <div class="form-row">
        <label for="nacionalidad">Nacionalidad</label>
        <select id="nacionalidad" v-model="nacionalidad">
          <option v-for="p in paises" :key="p.code" :value="p.label">{{ p.label }}</option>
        </select>
      </div>

      <div class="form-row-grid">
        <div class="form-row">
          <label for="edad">Edad</label>
          <input id="edad" type="number" min="15" max="50" v-model.number="edad" />
        </div>
        <div class="form-row">
          <label for="altura">Altura</label>
          <input id="altura" type="text" v-model="altura" placeholder="Ej. 180 cm" />
        </div>
      </div>

      <div class="form-row-grid">
        <div class="form-row">
          <label for="piePreferido">Pie Preferido</label>
          <select id="piePreferido" v-model="piePreferido">
            <option>Derecha</option>
            <option>Izquierda</option>
            <option>Ambas</option>
          </select>
        </div>
        <div class="form-row">
          <label for="bandaPreferida">Banda Preferida</label>
          <select id="bandaPreferida" v-model="bandaPreferida">
            <option>Derecha</option>
            <option>Izquierda</option>
            <option>Ambas</option>
          </select>
        </div>
      </div>

      <div class="form-row-grid">
        <div class="form-row">
          <label for="habilidadPiernaMala">Habilidad Pierna Mala (1-8)</label>
          <input id="habilidadPiernaMala" type="number" min="1" max="8" v-model.number="habilidadPiernaMala" />
        </div>
        <div class="form-row">
          <label for="usoPiernaMala">Uso Pierna Mala (1-8)</label>
          <input id="usoPiernaMala" type="number" min="1" max="8" v-model.number="usoPiernaMala" />
        </div>
      </div>

      <div class="form-row-grid">
        <div class="form-row">
          <label for="resistenciaLesiones">Resistencia a Lesiones</label>
          <select id="resistenciaLesiones" v-model="resistenciaLesiones">
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>
        </div>
        <div class="form-row">
          <label for="posicionPrincipal">Posición Principal</label>
          <select id="posicionPrincipal" v-model="posicionPrincipal">
            <option v-for="pos in posicionesDisponibles" :key="pos" :value="pos">{{ pos }}</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <label>Posiciones Alternativas</label>
        <div class="alternativas-grid">
          <label v-for="pos in posicionesAlternativasDisponibles" :key="pos" class="checkbox-item">
            <input type="checkbox" :value="pos" v-model="posicionesAlternativas" />
            {{ pos }}
          </label>
        </div>
      </div>

      <div class="form-row">
        <label for="imagenArchivo">Imagen</label>
        <input id="imagenArchivo" type="file" accept="image/*" @change="handleImagenChange" />
      </div>

      <div class="stats-grid">
        <div v-for="field in fields" :key="field.key" class="stat-item">
          <label :for="field.key">{{ field.label }}</label>
          <input
            :id="field.key"
            v-model.number="playerStats[field.key]"
            type="number"
            min="1"
            max="99"
            :style="getColorStyle(playerStats[field.key])"
          />
        </div>
      </div>

      <button type="submit" :disabled="isSaving">Guardar Jugador</button>
      <p class="mensaje" v-if="mensaje">{{ mensaje }}</p>
    </form>

    <div class="position-results">
      <div class="result-card" :style="getColorStyle(mediaDC)">
        <span>DC</span>
        <strong>{{ mediaDC }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaSD)">
        <span>SD</span>
        <strong>{{ mediaSD }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaEX)">
        <span>EX</span>
        <strong>{{ mediaEX }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaINT)">
        <span>INT</span>
        <strong>{{ mediaINT }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaMP)">
        <span>MP</span>
        <strong>{{ mediaMP }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaMC)">
        <span>MC</span>
        <strong>{{ mediaMC }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaMCD)">
        <span>MCD</span>
        <strong>{{ mediaMCD }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaCT)">
        <span>CT</span>
        <strong>{{ mediaCT }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaLAT)">
        <span>LAT</span>
        <strong>{{ mediaLAT }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaCAR)">
        <span>CAR</span>
        <strong>{{ mediaCAR }}</strong>
      </div>
      <div class="result-card" :style="getColorStyle(mediaPOR)">
        <span>POR</span>
        <strong>{{ mediaPOR }}</strong>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-section {
  display: grid;
  gap: 24px;
  padding: 20px;
}

.form-crear {
  display: grid;
  gap: 16px;
}

.form-row,
.form-row-grid {
  display: grid;
  gap: 8px;
}

.form-row-grid {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}

.form-row input,
.form-row select {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.stat-item {
  display: grid;
  gap: 6px;
}

.stat-item input {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
}

button {
  padding: 12px 18px;
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}

button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.mensaje {
  color: #1f2937;
}

.position-results {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.result-card {
  padding: 16px;
  border-radius: 16px;
  color: white;
  text-align: center;
}

.result-card span {
  display: block;
  font-size: 14px;
}

.result-card strong {
  display: block;
  margin-top: 6px;
  font-size: 24px;
}
</style>