<script setup>
import { ref, watch, useTemplateRef, onMounted, onUnmounted } from 'vue';
import { createCanvasService } from './services/canvasService.js';

let socket = null;
let startpoint = null;
const canvas = useTemplateRef('canvas');
const elements = ref([]);
const activeTool = ref('line'); // zmienna przechowująca aktualnie wybrany typ narzędzia (line, rectangle, ellipse)
const lineWidth = ref(5); // zmienna przechowującą grubość linni
const color = ref('#000000'); // zmienna przechowująca aktualny kolor linii
const canvasService = createCanvasService(); 

function handleMouseDown(event) {
  startpoint = { x: event.offsetX, y: event.offsetY };
}

function handleMouseUp(event){
  if(!startpoint) return; 

  const endpoint = { x: event.offsetX, y: event.offsetY };
  const action= {
    type: 'element:add',
    data: {
      element: {
        type: activeTool.value,
        data: {
          x1: startpoint.x,
          y1: startpoint.y,
          x2: endpoint.x,
          y2: endpoint.y,
          color: color.value,
          strokeWidth: lineWidth.value,
        }
      }
    }
  }

  if( socket?.readyState === WebSocket.OPEN ) {
    socket.send( JSON.stringify(action) );
  }

  startpoint = null; 
};
/*
watch obserwuje ref elements, gdy podmieni się referencja tablicy w elements.value (np. elements.value = [...])
Vue automatycznie wywołuje poniższą funkcję strzałkową (callback) i uruchamia redrawCanvas dla nowej tablicy.
O tym, co trafia do parametru newElements, decyduje:
  1. wskazany jako źródło ref elements,
  2. pozycja parametru w callbacku (po przecinku) (nowaWartość, staraWartość) =>
  Sama nazwa newElements jest całkowicie dowolna (może to być np. list albo x)
*/
watch(elements, (newElements) => {
  canvasService.redrawCanvas(newElements);
});

onMounted(() => {
  canvasService.init(canvas.value);
  /*adres docelowy na frontend to: ws://localhost:5173/ws, dla https będzie to wss aby go uzyskać łaczymy
  to z window.location.host, który zwraca host razem z portem*/
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

  socket.onopen = () => {
    console.log( 'WS połączony' );
  };

  socket.onmessage = ( event ) => {
    try{
      const action = JSON.parse( event.data );
      console.log( 'Odebrano z serwera:', action );

      if (action.type === 'error') {
        console.warn('Błąd WS:', action.data?.message);
      }
      if ( action.type === 'board:snapshot') {
      elements.value = action.data.elements;
      }

      if ( action.type === 'element:added' ) {
        elements.value=[...elements.value, action.data.element]
      } 

    } catch (err){
      console.error('Błąd WS onmessage:', err);
    }
  };

  socket.onerror = ( err ) => {
    console.error( 'Błąd WS:', err);
  };
});

onUnmounted(() => {
  socket?.close();
});
</script>

<template>
  <div class="toolbar">
    <button type="button" @click="activeTool = 'line'">
      Linia
    </button>
    <button type="button" @click="activeTool = 'rectangle'">
      Prostokąt
    </button>
    <button type="button" @click="activeTool = 'ellipse'">
      Elipsa
    </button>
    <input type="color" v-model="color">
    <input type="range" min="1" max="30" v-model.number="lineWidth">
  </div>
  <canvas ref="canvas" width="800" height="600" @mousedown="handleMouseDown" @mouseup="handleMouseUp" style="border: 1px solid #ccc;"></canvas>
</template>

<style scoped></style>
