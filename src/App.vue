<template>
  <div id="app">
    <Header />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import Header from './components/Header.vue'
</script>

<style>
:root {
  font-family: Inter, system-ui, sans-serif;
  color: #111827;
  background: #f8fafc;
}

#app {
  min-height: 100vh;
}

.main-content {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.page-section {
  padding: 2.5rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 1rem;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

.page-section h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #111827;
}
</style>
