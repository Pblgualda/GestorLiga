<template>
  <section class="page-section">
    <h1>Bienvenido a Copa Fantasy</h1>
    
    <div class="dashboard-grid">
      <router-link to="/equipos" class="dashboard-card">
        <div class="card-icon">🏆</div>
        <h3>Equipos</h3>
        <p>Gestiona tus equipos y plantillas</p>
      </router-link>

      <router-link to="/jugadores" class="dashboard-card">
        <div class="card-icon">👥</div>
        <h3>Jugadores</h3>
        <p>Consulta y crea jugadores</p>
      </router-link>

      <router-link to="/crear-partido" class="dashboard-card">
        <div class="card-icon">⚽</div>
        <h3>Crear Partido</h3>
        <p>Registra partidos y estadísticas</p>
      </router-link>

      <router-link to="/liga" class="dashboard-card">
        <div class="card-icon">📊</div>
        <h3>Liga</h3>
        <p>Clasificación y resultados</p>
      </router-link>

      <router-link to="/cambio-temporada" class="dashboard-card cambio-temporada-card">
        <div class="card-icon">📅</div>
        <h3>Cambio de Temporada</h3>
        <p>Avanza a la próxima temporada</p>
      </router-link>

      <router-link to="/calculadora" class="dashboard-card">
        <div class="card-icon">🧮</div>
        <h3>Calculadora</h3>
        <p>Calcula valoraciones de posición</p>
      </router-link>
    </div>
  </section>
</template>

<script setup>
import { defineComponent } from 'vue'
</script>

<style scoped>
.page-section {
  min-height: 60vh;
  padding: 32px 24px;
}

h1 {
  text-align: center;
  margin-bottom: 48px;
  font-size: 2.5rem;
  color: #1f2937;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 24px;
  background: white;
  border-radius: 16px;
  border: 2px solid #e5e7eb;
  transition: all 0.3s ease;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
}

.dashboard-card:hover {
  border-color: #2563eb;
  box-shadow: 0 12px 32px rgba(37, 99, 235, 0.15);
  transform: translateY(-4px);
}

.card-icon {
  font-size: 3.5rem;
  margin-bottom: 16px;
  display: block;
}

.dashboard-card h3 {
  margin: 0 0 12px;
  font-size: 1.25rem;
  color: #1f2937;
}

.dashboard-card p {
  margin: 0;
  color: #6b7280;
  font-size: 0.95rem;
}

.cambio-temporada-card {
  border: 2px solid #ef4444;
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(239, 68, 68, 0.02));
}

.cambio-temporada-card:hover {
  border-color: #ef4444;
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.05));
  box-shadow: 0 12px 32px rgba(239, 68, 68, 0.2);
}
</style>
