<script setup>
import { reactive,computed } from 'vue'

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
  <section class="page-section">
    <div class="field">
        <!-- Delanteros -->
        <div class="row row-1">
        <div class="position">
            <label>DI</label>
            <input v-model="mediaDC" type="number" readonly :style="getColorStyle(mediaDC)" />
        </div>

        <div class="position">
            <label>DC</label>
            <input v-model.number="mediaDC" type="number" readonly :style="getColorStyle(mediaDC)" />
        </div>

        <div class="position">
            <label>DD</label>
            <input v-model.number="mediaDC" type="number" readonly :style="getColorStyle(mediaDC)" />
        </div>
        </div>

        <!-- Mediapuntas -->
        <div class="row row-2">
        <div class="position">
            <label>EI</label>
            <input v-model.number="mediaEX" type="number" readonly :style="getColorStyle(mediaEX)" />
        </div>

        <div class="position">
            <label>SDI</label>
            <input v-model.number="mediaSD" type="number" readonly :style="getColorStyle(mediaSD)" />
        </div>

        <div class="position">
            <label>SD</label>
            <input v-model.number="mediaSD" type="number" readonly :style="getColorStyle(mediaSD)" />
        </div>

        <div class="position">
            <label>SDD</label>
            <input v-model.number="mediaSD" type="number" readonly :style="getColorStyle(mediaSD)" />
        </div>

        <div class="position">
            <label>ED</label>
            <input v-model.number="mediaEX" type="number" readonly :style="getColorStyle(mediaEX)" />
        </div>
        </div>

        <!-- Mediocampo ofensivo -->
        <div class="row row-3">
        <div class="position">
            <label>MPI</label>
            <input v-model.number="mediaMP" type="number" readonly :style="getColorStyle(mediaMP)" />
        </div>

        <div class="position">
            <label>MP</label>
            <input v-model.number="mediaMP" type="number" readonly :style="getColorStyle(mediaMP)" />
        </div>

        <div class="position">
            <label>MPD</label>
            <input v-model.number="mediaMP" type="number" readonly :style="getColorStyle(mediaMP)" />
        </div>
        </div>

        <!-- Mediocampo -->
        <div class="row row-4">
        <div class="position">
            <label>II</label>
            <input v-model.number="mediaINT" type="number" readonly :style="getColorStyle(mediaINT)" />
        </div>

        <div class="position">
            <label>MCI</label>
            <input v-model.number="mediaMC" type="number" readonly :style="getColorStyle(mediaMC)" />
        </div>

        <div class="position">
            <label>MC</label>
            <input v-model.number="mediaMC" type="number" readonly :style="getColorStyle(mediaMC)" />
        </div>

        <div class="position">
            <label>MCD</label>
            <input v-model.number="mediaMC" type="number" readonly :style="getColorStyle(mediaMC)" />
        </div>

        <div class="position">
            <label>ID</label>
            <input v-model.number="mediaINT" type="number" readonly :style="getColorStyle(mediaINT)" />
        </div>
        </div>

        <!-- Carrileros -->
        <div class="row row-5">
        <div class="position">
            <label>CAI</label>
            <input v-model.number="mediaCAR" type="number" readonly :style="getColorStyle(mediaCAR)" />
        </div>

        <div class="position">
            <label>MDI</label>
            <input v-model.number="mediaMCD" type="number" readonly :style="getColorStyle(mediaMCD)" />
        </div>

        <div class="position">
            <label>MCD</label>
            <input v-model.number="mediaMCD" type="number" readonly :style="getColorStyle(mediaMCD)" />
        </div>

        <div class="position">
            <label>MDD</label>
            <input v-model.number="mediaMCD" type="number" readonly :style="getColorStyle(mediaMCD)" />
        </div>

        <div class="position">
            <label>CAD</label>
            <input v-model.number="mediaCAR" type="number" readonly :style="getColorStyle(mediaCAR)" />
        </div>
        </div>

        <!-- Defensa -->
        <div class="row row-6">
        <div class="position">
            <label>LI</label>
            <input v-model.number="mediaLAT" type="number" readonly :style="getColorStyle(mediaLAT)" />
        </div>

        <div class="position">
            <label>CTI</label>
            <input v-model.number="mediaCT" type="number" readonly :style="getColorStyle(mediaCT)" />
        </div>

        <div class="position">
            <label>CT</label>
            <input v-model.number="mediaCT" type="number" readonly :style="getColorStyle(mediaCT)" />
        </div>

        <div class="position">
            <label>CTD</label>
            <input v-model.number="mediaCT" type="number" readonly :style="getColorStyle(mediaCT)" />
        </div>

        <div class="position">
            <label>LD</label>
            <input v-model.number="mediaLAT" type="number" readonly :style="getColorStyle(mediaLAT)" />
        </div>
        </div>

        <!-- Portero -->
        <div class="row row-7">
        <div class="position">
            <label>POR</label>
            <input v-model.number="mediaPOR" type="number" readonly :style="getColorStyle(mediaPOR)" />
        </div>
        </div>
    </div>  
    <form class="player-stats-form">
        <div
        v-for="field in fields"
        :key="field.key"
        class="form-group"
        >

        <input
            :id="field.key"
            v-model.number="playerStats[field.key]"
            type="number"
            min="1"
            max="99"
            class="form-control"
            :style="getColorStyle(playerStats[field.key])"
        />
        <label :for="field.key">{{ field.label }}</label>
        </div>
    </form>
  </section>
</template>

<style scoped>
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
</style>
