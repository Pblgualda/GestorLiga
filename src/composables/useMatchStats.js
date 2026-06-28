import { reactive, computed } from 'vue'

export function useMatchStats() {
  const matchStats = reactive({
    goles: [],
    cambios: [],
    tarjetas: []
  })

  // Agregar gol
  function addGoal(goleador, asistente, minuto, tipo) {
    matchStats.goles.push({
      goleador,
      asistente,
      minuto: parseInt(minuto),
      tipo // 'normal', 'penalti', 'falta'
    })
  }

  // Agregar cambio
  function addSubstitution(entra, sale, minuto) {
    matchStats.cambios.push({
      entra,
      sale,
      minuto: parseInt(minuto)
    })
  }

  // Agregar tarjeta
  function addCard(jugador, minuto, color) {
    matchStats.tarjetas.push({
      jugador,
      minuto: parseInt(minuto),
      color // 'amarilla', 'roja'
    })
  }

  // Eliminar gol
  function removeGoal(index) {
    matchStats.goles.splice(index, 1)
  }

  // Eliminar cambio
  function removeSubstitution(index) {
    matchStats.cambios.splice(index, 1)
  }

  // Eliminar tarjeta
  function removeCard(index) {
    matchStats.tarjetas.splice(index, 1)
  }

  // Obtener estadísticas de un jugador en este partido
  function getPlayerStats(playerName) {
    const stats = {
      goles: matchStats.goles.filter(g => g.goleador === playerName).length,
      asistencias: matchStats.goles.filter(g => g.asistente === playerName).length,
      amarillas: matchStats.tarjetas.filter(t => t.jugador === playerName && t.color === 'amarilla').length,
      rojas: matchStats.tarjetas.filter(t => t.jugador === playerName && t.color === 'roja').length,
      minutosJugados: calculatePlayingMinutes(playerName),
      entrada: matchStats.cambios.filter(c => c.entra === playerName).length > 0,
      salida: matchStats.cambios.filter(c => c.sale === playerName).length > 0
    }
    return stats
  }

  // Calcular minutos jugados
  function calculatePlayingMinutes(playerName) {
    // Buscar cambios de este jugador
    const salida = matchStats.cambios.find(c => c.sale === playerName)
    const entrada = matchStats.cambios.find(c => c.entra === playerName)

    let minutesPlayed = 0

    // Si jugador fue titular (no aparece en entradas como primer cambio)
    if (!entrada || entrada.minuto > 0) {
      const minutoSalida = salida ? salida.minuto : 90
      const minutoEntrada = entrada ? entrada.minuto : 0
      minutesPlayed = minutoSalida - minutoEntrada
    }

    return minutesPlayed
  }

  // Limpiar estadísticas
  function clearStats() {
    matchStats.goles = []
    matchStats.cambios = []
    matchStats.tarjetas = []
  }

  return {
    matchStats,
    addGoal,
    addSubstitution,
    addCard,
    removeGoal,
    removeSubstitution,
    removeCard,
    getPlayerStats,
    calculatePlayingMinutes,
    clearStats
  }
}
