import { createRouter, createWebHistory } from 'vue-router'
import InicioView from '../views/InicioView.vue'
import JugadoresView from '../views/JugadoresView.vue'
import JugadorDetalleView from '../views/JugadorDetalleView.vue'
import LigaView from '../views/LigaView.vue'
import CopaView from '../views/CopaView.vue'
import CalculadoraView from '../views/CalculadoraView.vue'
import Login from '../views/Login.vue'
import Perfil from '../views/Perfil.vue'
import CrearJugador from '../views/CrearJugador.vue'
import CrearEquipo from '../views/CrearEquipo.vue'
import CrearPartido from '../views/CrearPartido.vue'
import EquiposView from '../views/EquiposView.vue'
import EquipoDetalleView from '../views/EquipoDetalleView.vue'
import CambioTemporada from '../views/CambioTemporada.vue'

const routes = [
  { path: '/', name: 'Inicio', component: InicioView },
  { path: '/jugadores', name: 'Jugadores', component: JugadoresView },
  { path: '/jugadores/:id', name: 'JugadorDetalle', component: JugadorDetalleView, props: true },
  { path: '/liga', name: 'Liga', component: LigaView },
  { path: '/copa', name: 'Copa', component: CopaView },
  { path: '/calculadora', name: 'Calculadora', component: CalculadoraView },
  { path: '/equipos', name: 'Equipos', component: EquiposView },
  { path: '/equipos/:id', name: 'EquipoDetalle', component: EquipoDetalleView, props: true },
  { path: '/crear-jugador', name: 'CrearJugador', component: CrearJugador },
  { path: '/crear-equipo', name: 'CrearEquipo', component: CrearEquipo },
  { path: '/crear-partido', name: 'CrearPartido', component: CrearPartido },
  { path: '/cambio-temporada', name: 'CambioTemporada', component: CambioTemporada },
  { path: '/auth', name: 'Auth', component: Login },
  { path: '/perfil', name: 'Perfil', component: Perfil }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
