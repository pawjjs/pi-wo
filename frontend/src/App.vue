<script setup>
import { onMounted, onUnmounted } from 'vue';

let socket = null;
let startpoint = null;
let ctx = null;
let canvas = null;

function handleMouseDown(event) {
  startpoint = { x: event.offsetX, y: event.offsetY };
  console.log('Mouse down at:', startpoint);
}

function handleMouseUp(event){
  if (!ctx) return;
  if(!startpoint) return; 

  const endpoint = { x: event.offsetX, y: event.offsetY };
  draw({ x1: startpoint.x, y1: startpoint.y, x2: endpoint.x, y2: endpoint.y });
  startpoint = null; 
}

function draw(line) {
  ctx.beginPath();
  ctx.moveTo(line.x1, line.y1);
  ctx.lineTo(line.x2, line.y2);
  ctx.stroke();
}

function sendTest() {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'test', text: 'siema z frontu' }));
  }
}

onMounted(() => {
  canvas = document.getElementById('canvas');
  ctx = canvas.getContext('2d');
  
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'black';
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
  <canvas id="canvas" width="800" height="600" @mousedown="handleMouseDown" @mouseup="handleMouseUp" style="border: 1px solid #ccc;"></canvas>
  <button @click="sendTest">Wyślij test WS</button>
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
</template>

<style scoped></style>
