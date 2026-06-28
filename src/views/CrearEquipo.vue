<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getFirestore, collection, addDoc } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { supabase } from '../supabase.js'

const router = useRouter()
const db = getFirestore()
const auth = getAuth()
const nombre = ref('')
const nombreCorto = ref('')
const nombreEstadio = ref('')
const anioFundacion = ref(null)
const presupuesto = ref(null)
const nombrePresidente = ref('')
const imagenEstadio = ref('')
const imagenEscudo = ref('')
const imagenPresidenteFile = ref(null)
const mensaje = ref('')
const isSaving = ref(false)

function handleImagenPresidenteChange(event) {
  const file = event.target.files[0]
  if (file) {
    imagenPresidenteFile.value = file
  }
}

async function uploadPresidenteImagen() {
  if (!imagenPresidenteFile.value) {
    return null
  }

  const fileName = `${Date.now()}_${imagenPresidenteFile.value.name}`
  const { error } = await supabase.storage.from('players').upload(fileName, imagenPresidenteFile.value)
  if (error) {
    console.warn('Error subiendo imagen de presidente:', error)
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
}

async function guardarEquipo() {
  isSaving.value = true
  mensaje.value = ''

  try {
    const imagenPresidenteUrl = await uploadPresidenteImagen()

    await addDoc(collection(db, 'teams'), {
      nombre: nombre.value,
      nombreCorto: nombreCorto.value,
      nombreEstadio: nombreEstadio.value,
      anioFundacion: anioFundacion.value,
      presupuesto: presupuesto.value,
      nombrePresidente: nombrePresidente.value,
      imagenEstadio: imagenEstadio.value,
      imagenEscudo: imagenEscudo.value,
      imagenPresidenteUrl,
      creador: auth.currentUser ? auth.currentUser.email : null,
      creadoEn: new Date().toISOString()
    })

    mensaje.value = 'Equipo creado correctamente.'
    nombre.value = ''
    nombreCorto.value = ''
    nombreEstadio.value = ''
    anioFundacion.value = null
    presupuesto.value = null
    nombrePresidente.value = ''
    imagenEstadio.value = ''
    imagenEscudo.value = ''
    imagenPresidenteFile.value = null
    router.push({ name: 'Inicio' })
  } catch (error) {
    mensaje.value = 'Error creando equipo. Intenta de nuevo.'
    console.error('crear equipo:', error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <section class="page-section">
    <h1>Crear Equipo</h1>

    <form class="form-crear" @submit.prevent="guardarEquipo">
      <div class="form-row">
        <label for="nombre">Nombre</label>
        <input id="nombre" type="text" v-model="nombre" placeholder="Nombre del equipo" />
      </div>

      <div class="form-row">
        <label for="nombreCorto">Nombre Corto</label>
        <input id="nombreCorto" type="text" v-model="nombreCorto" placeholder="Abreviación de tres letras" maxlength="3" />
      </div>

      <div class="form-row">
        <label for="nombreEstadio">Nombre estadio</label>
        <input id="nombreEstadio" type="text" v-model="nombreEstadio" placeholder="Nombre del estadio" />
      </div>

      <div class="form-row-grid">
        <div class="form-row">
          <label for="anioFundacion">Año de fundación</label>
          <input id="anioFundacion" type="number" min="1800" max="2100" v-model.number="anioFundacion" />
        </div>
        <div class="form-row">
          <label for="presupuesto">Presupuesto</label>
          <input id="presupuesto" type="number" v-model.number="presupuesto" placeholder="Presupuesto" />
        </div>
      </div>

      <div class="form-row">
        <label for="nombrePresidente">Nombre del presidente</label>
        <input id="nombrePresidente" type="text" v-model="nombrePresidente" placeholder="Nombre del presidente" />
      </div>

      <div class="form-row">
        <label for="imagenEstadio">Url de imagen del estadio</label>
        <input id="imagenEstadio" type="text" v-model="imagenEstadio" placeholder="Url de imagen del estadio" />
      </div>

      <div class="form-row">
        <label for="imagenEscudo">Url de imagen del escudo</label>
        <input id="imagenEscudo" type="text" v-model="imagenEscudo" placeholder="Url de imagen del escudo" />
      </div>

      <div class="form-row">
        <label for="imagenPresidente">Imagen del presidente</label>
        <input id="imagenPresidente" type="file" accept="image/*" @change="handleImagenPresidenteChange" />
      </div>

      <button type="submit" :disabled="isSaving">Guardar Equipo</button>
      <p class="mensaje" v-if="mensaje">{{ mensaje }}</p>
    </form>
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

.form-row input {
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
</style>