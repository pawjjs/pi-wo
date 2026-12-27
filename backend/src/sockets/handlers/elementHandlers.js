export function createElementHandlers({ elements, broadcast }) {
    function add(ws, data) {
        if (!data.element) {
            ws.send(JSON.stringify({ type: "error", data: { message: "Brak elementu" } }));
            return;
        }

        elements.push(data.element);
        broadcast({ type: "element:added", data: { element: data.element } });
    }

    return { "element:add": add };
}