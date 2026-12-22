/*
  Funkcja tworząca serwis do rysowania na <canvas>.Zwraca zwykły obiekt z metodami { init, draw, redrawCanvas }.
  Dzięki startowemu null serwis można bezpiecznie utworzyć już w <script setup>,
  a prawdziwy element DOM przekazać dopiero w onMounted przez canvasService.init(canvas.value).
*/
export function createCanvasService() {
    let canvas = null;
    let ctx = null;

    /*
    wywoływane dopiero w onMounted, kiedy <canvas> istnieje już w dokumencie.
    */
    function init(canvasValue) {
        if (!canvasValue) return;
        canvas = canvasValue;
        ctx = canvas.getContext('2d');
    }

    /*
    Rysuje pojedynczy obiekt linii { x1, y1, x2, y2 } na aktualnym kontekście ctx.
    if (!ctx) chroni przed błędem, gdyby draw wywołano przed init().
    Docelowo style (lineWidth, strokeStyle) będą brane z pól obiektu line, a nie ustawiane na sztywno.
    */
    
    function draw(line) {
        if (!ctx) return;
        const {x1,y1, x2, y2, color, strokeWidth} = line.data;
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    /*
    Czyści całe płótno (clearRect) i przerysowuje od zera wszystkie elementy z przekazanej tablicy.
    elements to już zwykła tablica (rozpakowana wcześniej przez watch).
    */
    function redrawCanvas(elements) {
        if (!canvas) return;
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        elements.forEach((element) => {
        draw(element);
        });
    }
    return { init, draw, redrawCanvas };
}