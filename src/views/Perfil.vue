<script setup>
import { ref } from 'vue'
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth'
import { getFirestore, collection, onSnapshot, updateDoc, doc, setDoc, deleteDoc } from 'firebase/firestore'

const nombreTuEquipo = 'Nombre del Equipo'
const presupuesto = 1000000
const auth = getAuth()
const db = getFirestore()
const logueado = ref(false)
const nombreUsuario = ref('')
const imgusuario = ref('')
const idUsuario = ref('')
const emailUsuario = ref('')
const admin = ref(false)

const adminEmails = ['paguparra@gmail.com', 'jogetractorlina@gmail.com']

// ofertas
const ofertas = ref([])
let unsubscribeOfertas = null

function escucharOfertas() {
  const ofertasCol = collection(db, 'ofertas')
  return onSnapshot(ofertasCol, (snap) => {
    ofertas.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  })
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    logueado.value = true
    nombreUsuario.value = user.displayName || user.email || 'Usuario'
    imgusuario.value = user.photoURL || ''
    idUsuario.value = user.uid
    emailUsuario.value = user.email
    admin.value = adminEmails.includes(user.email)

    if (admin.value && !unsubscribeOfertas) {
      unsubscribeOfertas = escucharOfertas()
    }
  } else {
    logueado.value = false
    nombreUsuario.value = ''
    imgusuario.value = ''
    idUsuario.value = ''
    emailUsuario.value = ''
    admin.value = false

    if (unsubscribeOfertas) {
      unsubscribeOfertas()
      unsubscribeOfertas = null
      ofertas.value = []
    }
  }
})

function cerrarSesion() {
  signOut(auth).catch((error) => {
    console.error('Cerrar sesión:', error)
  })
}

async function aceptarOferta(oferta) {
  try {
    // Crear o actualizar el usuario en la colección 'usuarios' marcándolo como entrenador
    await setDoc(doc(db, 'usuarios', oferta.usuario), {
      email: oferta.usuario,
      entrenadorTeamId: oferta.teamId || null,
      entrenadorTeamNombre: oferta.teamNombre || null,
      role: 'entrenador',
      assignedAt: new Date().toISOString()
    }, { merge: true })

    // Actualizar el documento del equipo para indicar su entrenador (si existe teamId)
    if (oferta.teamId) {
      try {
        await updateDoc(doc(db, 'teams', oferta.teamId), {
          entrenador: oferta.usuario
        })
      } catch (e) {
        console.warn('No se pudo actualizar el equipo (puede que no exista):', e)
      }
    }

    // Borrar la oferta tras aceptar
    await deleteDoc(doc(db, 'ofertas', oferta.id))

    alert('Oferta aceptada y usuario asignado como entrenador')
  } catch (e) {
    console.error(e)
    alert('Error al aceptar la oferta')
  }
}

async function rechazarOferta(oferta) {
  try {
    await updateDoc(doc(db, 'ofertas', oferta.id), {
      status: 'rejected',
      respondedBy: emailUsuario.value || '',
      respondedAt: new Date().toISOString()
    })
    alert('Oferta rechazada')
  } catch (e) {
    console.error(e)
    alert('Error al rechazar la oferta')
  }
}
</script>

<template>
  <h1>Perfil</h1>
  <div class="panel-equipo">
    <h2>Tu Equipo: {{ nombreTuEquipo }}</h2>
    <h3>Presupuesto: {{ presupuesto }}</h3>
    <button>Cambiar Equipo</button>
  </div>

  <div class="panel-admin" v-if="admin">
    <h2>Administrador</h2>
    <p>Bienvenido, {{ nombreUsuario }}. Puedes crear jugadores o equipos desde aquí.</p>
    <div class="admin-actions">
      <router-link class="btn-crear" to="/crear-jugador">Crear Jugador</router-link>
      <router-link class="btn-crear" to="/crear-equipo">Crear Equipo</router-link>
    </div>

    <section class="admin-ofertas">
      <h3>Ofertas de fichaje</h3>
      <div v-if="ofertas.length">
        <ul class="lista-ofertas">
          <li v-for="o in ofertas" :key="o.id" class="oferta-item">
            <div class="oferta-info">
              <strong>{{ o.usuario }}</strong> → <em>{{ o.teamNombre || o.teamId }}</em>
              <div class="oferta-meta">{{ o.creadoEn || o.createdAt || '' }} • <span class="estado">{{ o.status || 'pending' }}</span></div>
            </div>
            <div class="oferta-actions">
              <button v-if="(o.status || 'pending') === 'pending'" class="btn-accept" @click="aceptarOferta(o)">Aceptar</button>
              <button v-if="(o.status || 'pending') === 'pending'" class="btn-reject" @click="rechazarOferta(o)">Rechazar</button>
            </div>
          </li>
        </ul>
      </div>
      <div v-else>
        <p>No hay ofertas registradas.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.panel-equipo {
  border-radius: 20px;
  box-shadow: 10px 10px 10px 10px;
  padding: 20px;
}

.panel-admin {
  margin-top: 24px;
  padding: 20px;
  border-radius: 20px;
  background: #f3f4f6;
  box-shadow: 0 0 0 1px #e5e7eb;
}

.btn-crear {
  display: inline-block;
  margin-top: 12px;
  padding: 10px 18px;
  border-radius: 10px;
  background: #2563eb;
  color: white;
  text-decoration: none;
}

.admin-ofertas {
  margin-top: 20px;
  background: #fff;
  padding: 16px;
  border-radius: 12px;
}

.lista-ofertas {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.oferta-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 10px;
  background: #f8fafc;
}

.oferta-actions button {
  margin-left: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}

.btn-accept { background: #10b981; color: white }
.btn-reject { background: #ef4444; color: white }

.oferta-meta { font-size: 12px; color: #6b7280 }
.estado { font-weight: 700; text-transform: capitalize }
</style>
