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
    Context 2D to interfejs przeglądarki w ramach którego wywołujemy metody rysowania takie jak stroke, strokeRect, clearRect itd.)
    */
    function init(canvasValue) {
        if (!canvasValue) return;
        canvas = canvasValue;
        ctx = canvas.getContext('2d');
    }

    // rysuje linię od (x1, y1) do (x2, y2)
    function drawLine(data) {
        const { x1, y1, x2, y2 } = data;

        ctx.beginPath(); // zaczyna nową, osobną ścieżkę (własny kolor i grubość)
        ctx.moveTo(x1, y1); // puntk startowy linii
        ctx.lineTo(x2, y2); // punkt końcowy linii
        ctx.stroke();
    }

    // rysuje prostokąt o wierzchołkach (x1, y1) i (x2, y2)
    function drawRectangle(data) {
        const { x1, y1, x2, y2 } = data;
        const x = Math.min(x1, x2); // x lewego górnego rogu prostokąta
        const y = Math.min(y1, y2); // y lewego górnego rogu prostokąta
        const width = Math.abs(x2 - x1); // szerokość prostokąta
        const height = Math.abs(y2 - y1); // wysokość prostokąta

        ctx.strokeRect(x, y, width, height); // (lewy górny róg x, lewy górny róg y, szerokość, wysokość)
    }
    // rysuje elipsę o środku w punkcie (centerX, centerY) i promieniach poziom i pionowym (radiusX i radiusY)
    function drawEllipse(data) {
        const { x1, y1, x2, y2 } = data;
        const centerX = (x1 + x2) / 2; // wyciągamy x środka elipsy
        const centerY = (y1 + y2) / 2; // wyciągamy y środka elipsy
        const radiusX = Math.abs(x2 - x1) / 2; // wyciągamy promień poziomy 
        const radiusY = Math.abs(y2 - y1) / 2; // wyciągamy promień pionowy 

        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI); // (środekX, środekY, promieńX, promieńY, rotacja, kątStartowy, kątKońcowy)
        ctx.stroke();
    }

    // słownik mapujący typ elementu na funkcję rysującą draw...
    const shapeDrawers = {
        line: drawLine,
        rectangle: drawRectangle,
        ellipse: drawEllipse,
    };

    /*
    Rysuje pojedynczy element { type, data: { x1, y1, x2, y2, color, strokeWidth } } na aktualnym kontekście ctx.
    Dobiera funkcję rysującą na podstawie element.type ze słownika shapeDrawers.
    Gdy isPreview = true, rysuje element w kolorze podglądu (lightgray).
    if (!ctx) chroni przed błędem, gdyby draw wywołano przed init().
    if (!drawShape) ignoruje nieznany type
    */
    function draw(element, isPreview = false) {
        if (!ctx) return;

        const drawShape = shapeDrawers[element.type];
        if (!drawShape) return;

        const { color, strokeWidth } = element.data;
        ctx.strokeStyle = isPreview ? 'lightgray' : color; // sprawdzenie czy rysujemy podgląd (isPreview) czy normalny element
        ctx.lineWidth = strokeWidth;
        drawShape(element.data);
    }
    /*
    Czyści całe płótno (clearRect) i przerysowuje od zera wszystkie elementy z przekazanej tablicy.
    elements to już zwykła tablica (rozpakowana wcześniej przez watch).
    na końcu (jeśli przekazano) rysuje lokalny previewElement jako podgląd.
    */
    function redrawCanvas(elements, previewElement = null) {
        if (!canvas) return;
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        elements.forEach((element) => {
        draw(element);
        });

        if (previewElement) {
            draw(previewElement, true);
        }
    }
    return { init, draw, redrawCanvas }; // udostępniamy na zewnątrz tylko publiczne metody, funkcje pomocnicze drawLine/drawRectangle/drawEllipse zostają prywatne
}