<script setup>
    import { ref,computed } from "vue";
    import { useCollection } from "vuefire"
    import { addDoc, collection, getFirestore, doc, deleteDoc, setDoc, query, where} from 'firebase/firestore'
    import { signOut, getAuth, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword ,signInWithEmailAndPassword,
    onAuthStateChanged,browserSessionPersistence, setPersistence} from "firebase/auth";
    import { useRouter } from "vue-router";
    
    var email = ref("");
    var password = ref("");
    var logueado = ref(false);
    var nombreUsuario = ref("");
    var imgusuario = ref("");
    var emailUsuario = ref("");
    var password = ref("");
    var idUsuario = ref("");
    const auth = getAuth();
    var admin = ref(false);
    const provider = new GoogleAuthProvider();

    onAuthStateChanged(auth, (user) => {
    if(user){
        logueado.value = true;
        nombreUsuario.value = user.displayName || user.email || "Usuario";
        imgusuario.value = user.photoURL || "";
        idUsuario.value = user.uid;
        emailUsuario.value = user.email;
        //arrayRecordatorios = useCollection(q);     
    }else{
        logueado.value = false;
        nombreUsuario.value = "";
        imgusuario.value = "";
    }
    console.log(logueado.value);
    });

</script>

<template>
  <header class="app-header">
    <div class="brand">Copa Fantasy</div>
    <nav>
      <ul>
        <li><router-link to="/">Inicio</router-link></li>
        <li><router-link to="/jugadores">Jugadores</router-link></li>
        <li><router-link to="/equipos">Equipos</router-link></li>
        <li><router-link to="/liga">Liga</router-link></li>
        <li><router-link to="/copa">Copa</router-link></li>
        <li><router-link to="/calculadora">Calculadora</router-link></li>
        <li v-if="logueado!=true"><router-link to="/auth">Iniciar Sesion</router-link></li>
        <li v-else><router-link to="/perfil">Perfil</router-link></li>
      </ul>
    </nav>
  </header>
</template>



<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  background: #111827;
  color: #ffffff;
  box-shadow: 0 5px 20px rgba(15, 23, 42, 0.2);
}

.brand {
  font-size: 1.1rem;
  font-weight: 700;
}

nav ul {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

nav a {
  color: #e5e7eb;
  text-decoration: none;
  font-weight: 500;
}

nav a:hover {
  color: #f8fafc;
}
</style>
