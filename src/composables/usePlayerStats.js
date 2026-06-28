import { reactive, computed } from 'vue'

export function usePlayerStats() {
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
    tecnicaTiro: 0,
    eficaciaTiroLibre: 0,
    efecto: 0,
    cabezazo: 0,
    salto: 0,
    tecnica: 0,
    agresividad: 0,
    fortalezaMental: 0,
    portero: 0,
    juegoEquipo: 0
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
    { key: 'portero', label: 'Habilidad de Portero' }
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
    )
    return Math.round(media)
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
    )
    return Math.round(media)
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
    return Math.round(media)
  })

  const mediaMP = computed(() => {
    const media = (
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
    return Math.round(media)
  })

  const mediaMC = computed(() => {
    const media = (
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
    return Math.round(media)
  })

  const mediaMCD = computed(() => {
    const media = (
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
    return Math.round(media)
  })

  const mediaCT = computed(() => {
    const media = (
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
    return Math.round(media)
  })

  const mediaLAT = computed(() => {
    const media = (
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
      (playerStats.defensa * 0.11)
    )
    return Math.round(media)
  })

  const mediaCAR = computed(() => {
    const media = (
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
    return Math.round(media)
  })

  const mediaPOR = computed(() => {
    const media =
      (playerStats.salto * 0.11) +
      (playerStats.portero * 0.42) +
      (playerStats.precisionPaseLargo * 0.05) +
      (playerStats.defensa * 0.21) +
      (playerStats.capacidadReaccion * 0.21)

    return Math.max(0, Math.round(media - 2))
  })

  const getColorStyle = (media) => {
    if (media <= 0) {
      return { backgroundColor: '#030000', color: '#ffffff' }
    } else if (media >= 1 && media < 65) {
      return { backgroundColor: '#fc1a0a', color: '#ffffff' }
    } else if (media >= 65 && media < 75) {
      return { backgroundColor: '#fc6f17', color: '#030000' }
    } else if (media >= 75 && media < 80) {
      return { backgroundColor: '#fbc02d', color: '#000000' }
    } else if (media >= 80 && media < 85) {
      return { backgroundColor: '#4caf50', color: '#ffffff' }
    } else if (media >= 85 && media < 90) {
      return { backgroundColor: '#2e7d32', color: '#ffffff' }
    } else if (media >= 90 && media < 95) {
      return { backgroundColor: '#0b9fe3', color: '#f7d80c' }
    }
    return { backgroundColor: '#7c3aed', color: '#f7d80c' }
  }

  return {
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
  }
}
