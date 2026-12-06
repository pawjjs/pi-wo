<script setup>
import { onMounted, onUnmounted } from 'vue';

let socket = null;

function sendTest() {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'test', text: 'siema z frontu' }));
  }
}

onMounted(() => {
  /*adres docelowy na frontend to: ws://localhost:5173/ws, dla https będzie to wss aby go uzyskać łaczymy
  to z window.location.host, który zwraca host razem z portem*/
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

  socket.onopen = () => {
    console.log('WS połączony');
  };

  socket.onmessage = (event) => {
    console.log('Odebrano z serwera:', JSON.parse(event.data));
  };

  socket.onerror = (err) => {
    console.error('Błąd WS:', err);
  };
});

onUnmounted(() => {
  socket?.close();
});
</script>

<template>
  <button @click="sendTest">Wyślij test WS</button>
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
</template>

<style scoped></style>
