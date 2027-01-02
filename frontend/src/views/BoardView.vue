<script setup>
import { useRoute } from 'vue-router';
import { ref, watch, useTemplateRef, onMounted, onUnmounted } from 'vue';
import { createCanvasService } from '../services/canvasService.js';
/*
Opis działania canvasa:
1. Użytkownik naciska myszkę na tablicy (zdarzenie mousedown) -> zapisujemy punkt startowy (x1, y1)
2. Przeciąganie myszką (mousemove) -> aktualizujemy lokalny podgląd previewElement (bez wysyłania na serwer)
3. Użytkownik puszcza myszkę (zdarzenie mouseup) -> bierzemy punkt końcowy (x2, y2), kolor, grubość i wybrane narzędzie
4. Frontend nie dopisuje obiektu od razu do elements, pakuje dane w obiekt (element:add), czyści podgląd i wysyła przez WebSocket na serwer
5. Backend (boardSocket.js) odbiera wiadomość, sprawdza czy jest poprawna, dopisuje kształt do listy elements
6. Backend rozsyła ten kształt (element:added) do WSZYSTKICH podłączonych osób (w tym do autora)
7. Frontend odbiera element:added -> dopisuje go do listy elements (tworząc nową tablicę)
8. Vue (watch) widzi zmianę elements lub previewElement -> wywołuje canvasService.redrawCanvas()
9. canvasService czyści płótno, rysuje wszystkie elementy z listy od nowa i ewentualny podgląd na wierzchu
*/
/* 
Kolejność incjalizacji i mechanizmy canvasu:
1. Inicjalizujemy zawartość w <script setup>: tworzymy zmienne lokalne komponentu oraz pusty serwis,
   rejestrujemy funkcje obsługi myszki, watcha oraz hooki onMounted/onUnmounted (ich wnętrza jeszcze się nie wykonują).
2.  Vue buduje stronę, przechodząc po elementach <template>: powstaje <canvas> i zostaje przypisany do canvas.value.
3. Vue uruchamia onMounted(): mamy już <canvas>, więc wywołujemy inicjalizację kontekstu canvasService.init(canvas.value)
   i dopiero wtedy tworzymy połączenie z WebSocketem, tak by od razu móc odebrać i obsłużyć komunikat board:snapshot (co podmienia tablicę w elements.value i wywołuje watch).
4. Watch dla nowej tablicy (newElements) wywołuje funkcję redrawCanvas z serwisu, która czyści canvas i rysuje elementy z nowej tablicy.
5. Gdy komponent jest usuwany ze strony, Vue wywołuje onUnmounted() i zamyka połączenie WebSocket.
*/
const route = useRoute();  
let socket = null; // zmienna przechowująca połączenie z WebSocketem, które powstaję dopiero w onMounted stąd null.
let startpoint = null; // zmienna tymczasowa, przechowująca punkt startowy 
const canvas = useTemplateRef('canvas'); // referencja do elementu canvas w template
const elements = ref([]); // zmienna przechowująca listę wszystkich elemntów canvasu
const previewElement = ref(null); // zmienna przechowująca element tymczasowy (podglądowy) rysowany na canvasie w trakcie przeciągania myszką
const activeTool = ref('line'); // zmienna przechowująca aktualnie wybrany typ narzędzia (line, rectangle, ellipse)
const lineWidth = ref(5); // zmienna przechowującą grubość linni
const color = ref('#000000'); // zmienna przechowująca aktualny kolor linii
/* canvasService to instancja serwisu rysowania zwrócona przez funkcję fabrykującą (factory function).
Tworzy zwykły, niereaktywny obiekt z publicznymi funkcjami { init, draw, redrawCanvas },
prywatny stan (canvas, ctx) żyje w zakresie funkcji, startuje jako null, a prawdziwe wartości dostaje w init(). */
const canvasService = createCanvasService(); 

/*
Funkcja wywołuję się przy wciśnięciu myszki na <canvas>.
offsetX / offsetY zwracają pozycję kursora względem lewego górnego rogu samego <canvas> (a nie całego okna).
*/
function handleMouseDown(event) {
  startpoint = { x: event.offsetX, y: event.offsetY };
}

// Wywoływane przy puszczeniu myszki na <canvas>, składa dane kształtu i wysyła je na serwer.
function handleMouseUp(event){
  if(!startpoint) return; 
  const endpoint = { x: event.offsetX, y: event.offsetY };

  // Pakujemy kształt w format wiadomości oczekiwany przez backend (boardSocket.js).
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

  // Jeśli punkt startowy i końcowy są takie same (kliknięcie w miejscu), nie wysyłamy wiadomości na serwer.
  if (startpoint.x === endpoint.x && startpoint.y === endpoint.y) {
    startpoint = null;
    previewElement.value = null;
    return; // wychodzimy z funkcji, nie wysyłamy akcji do serwera
  }

  // Wysyłamy obiekt akcji tylko, gdy socket istnieje i połączenie jest otwarte (WebSocket.OPEN).
  if( socket?.readyState === WebSocket.OPEN ) {
    socket.send( JSON.stringify(action) );
  }

  startpoint = null;
  previewElement.value = null; 
};

// Wywoływane przy poruszaniu myszką po <canvas>, aktualizuje element podglądowy (previewElement) w trakcie przeciągania myszką.
function handleMouseMove(event) {
  if (!startpoint) return;

  // Pakujemy kształt aktualnie rysowanego elementu w format dla canvasService.draw
  previewElement.value = {
    type: activeTool.value,
    data: {
      x1: startpoint.x,
      y1: startpoint.y,
      x2: event.offsetX,
      y2: event.offsetY,
      color: color.value,
      strokeWidth: lineWidth.value,
    },
  };
}

// Wywoływane przy opuszczeniu kursora z <canvas>, czyści punkt startowy i element podglądowy.
function handleMouseLeave() {
  startpoint = null;
  previewElement.value = null;
}

/*
watch obserwuje jednocześnie ref elements i previewElement, gdy podmieni się referencja tablicy w elements.value (np. elements.value = [...])
lub lokalny podgląd podczas ruchu myszy (previewElement.value = {...}), Vue automatycznie wywołuje poniższą funkcję strzałkową (callback) i uruchamia 
redrawCanvas dla nowej tablicy.
O tym, co trafia do parametru newElements, decyduje:
  1. wskazany jako źródło ref elements,
  2. pozycja parametru w callbacku (po przecinku) (nowaWartość, staraWartość) =>
  Sama nazwa newElements jest całkowicie dowolna (może to być np. list albo x)
*/
watch([elements, previewElement], ([newElements, newPreviewElement]) => {
  canvasService.redrawCanvas(newElements, newPreviewElement);
});

onMounted(() => {
   // 1. Inicjalizacja serwisu rysowania (pobranie kontekstu 2D z gotowego <canvas>).
  canvasService.init(canvas.value);
  // 2. Otwarcie połączenia WebSocket: ws:// dla http i wss:// dla https.
  /* window.location.host zwraca adres z portem (np. localhost:5173), a proxy w vite.config.js
  przekierowuje ścieżkę /ws na backend (localhost:3000/ws).*/
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

  socket.onopen = () => {
    console.log( 'WS połączony' );

    const boardId = route.params.id;
    socket.send(JSON.stringify({ type: 'board:join', data: { boardId } }));
  };

  // 3. Odbieranie wiadomości z serwera (tekst JSON na obiekt JS w try/catch, żeby zły JSON nie wywalił strony).
  socket.onmessage = ( event ) => {
    try{
      const action = JSON.parse( event.data );
      console.log( 'Odebrano z serwera:', action );

      // Błąd logiczny odesłany świadomie przez backend (boardSocket.js), np. 'Invalid JSON' lub 'Invalid action'
      if (action.type === 'error') {
        console.warn('Błąd WS:', action.data?.message);
      }

      // Pełny stan tablicy wysyłany przez serwer od razu po połączeniu, podmiana tablicy uruchamia watch.
      if ( action.type === 'board:snapshot') {
        elements.value = action.data.elements;
      }

      // Nowy kształt od serwera, tworzymy nową tablicę przez spread [...], bo watch reaguje na zmianę referencji.
      if ( action.type === 'element:added' ) {
        elements.value=[...elements.value, action.data.element]
      }

      /* filtr przechodzi po wszystkich elementach zwraca false dla elemntów o niechcianym id (warunk !==)
      ,a następnie zwraca nową tablicę już bez niej, co urchamia watch czyli powoduję redraw.*/
      if (action.type === 'element:deleted') {
        elements.value = elements.value.filter((el) => el.id !== action.data.elementId);
      }

    // Łapie błędy po stronie frontendu przy przetwarzaniu wiadomości (np. gdy JSON.parse dostanie niepoprawny JSON)
    } catch (err){
      console.error('Błąd WS onmessage:', err);
    }
  };
  // Błąd samego połączenia WebSocket (np. wyłączony backend, problem z siecią lub proxy)
  socket.onerror = ( err ) => {
    console.error( 'Błąd WS:', err);
  };
});
// Zamykamy połączenie WebSocket, gdy komponent jest usuwany ze strony, żeby nie wisiało w tle.
onUnmounted(() => {
  socket?.close();
});
</script>
<template>
  <div class="toolbar">
    <!-- 
    1. Tollbar zawiera przyciski wyboru narzędzia, obsługa zdarzenia @click zmienia wartość ref activeTool
    2. Kontrolki dwukierunkowe stanu (color, lineWidth) związane przez v-model.  Modyfikator .number przy suwaku zamienia wartość z inputa (string) na liczbę (number).   
    -->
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

  <!-- 
  3. ref="canvas" łączy ten element DOM z useTemplateRef('canvas') w <script setup> (dostępny od onMounted).
  width/height ustawiają rozdzielczość roboczą płótna w pikselach, a zdarzenia myszy (@mousedown/@mousemove/@mouseup/@mouseleave) obsługują rysowanie i podgląd.
  -->
  <canvas ref="canvas" width="800" height="600" @mousedown="handleMouseDown" @mouseup="handleMouseUp" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave" style="border: 1px solid #ccc;"></canvas>
</template>

<style scoped></style>
