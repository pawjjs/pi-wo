import crypto from "node:crypto"
import { createHttpError } from "../utils/httpError.js"

const BOARD_W = 800;
const BOARD_H = 600;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const strokeWidthMin=1;
const strokeWidthMax=30;
const MAX_POINTS = 2000;
const MIN_POINTS = 1;

const validators={
    line: validateTwoPointShape,
    rectangle: validateTwoPointShape,
    ellipse: validateTwoPointShape,
    freedraw: validateFreedraw,
}

function validateCoordinate(value, max, fieldName){

    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw createHttpError(400, `${fieldName} musi być liczbą`);
    }
    
    const rounded = Math.round(value);

    if (rounded < 0 || rounded > max) {
        throw createHttpError(400, `${fieldName} musi mieścić się w przedziale 0..${max}`);
    }

    return rounded;
}

function validateStyle(data){

    if (typeof data.color !== "string" || !HEX_COLOR.test(data.color)) {
        throw createHttpError(400, "Nieprawidłowy kolor (oczekiwany format #rrggbb)");
    }

    if (
        !Number.isInteger(data.strokeWidth) ||
        data.strokeWidth < strokeWidthMin ||
        data.strokeWidth > strokeWidthMax
    ) {
        throw createHttpError(
            400,
            `strokeWidth musi być liczbą całkowitą z przedziału ${strokeWidthMin}..${strokeWidthMax}`
        );
    }

    return {
        color: data.color,
        strokeWidth: data.strokeWidth,
    };
   
}

function validateTwoPointShape(data){

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw createHttpError(400, "Nieprawidłowe dane elementu");
    }

    const x1 = validateCoordinate(data.x1, BOARD_W, "x1");
    const y1 = validateCoordinate(data.y1, BOARD_H, "y1");
    const x2 = validateCoordinate(data.x2, BOARD_W, "x2");
    const y2 = validateCoordinate(data.y2, BOARD_H, "y2");

    if (x1 === x2 && y1 === y2) {
        throw createHttpError(400, "Element nie może być punktem");
    }

    const style = validateStyle(data);

    return { x1, y1, x2, y2, ...style };
}

function validateFreedraw(data){

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw createHttpError(400, "Nieprawidłowe dane elementu");
    }

    if (!Array.isArray(data.points)) {
        throw createHttpError(400, "element nie posiada punktów");
    }

    if (data.points.length < MIN_POINTS || data.points.length > MAX_POINTS){
        throw createHttpError(400, `Liczba punktów musi mieścić się w przedziale ${MIN_POINTS}..${MAX_POINTS} (otrzymano: ${data.points.length})`);
    }

    const cleanPoints = data.points.map((point, index)=> {
        if (!point || typeof point !== "object" || Array.isArray(point)) {
            throw createHttpError(400, `Punkt o indeksie ${index} nie jest obiektem`);
        }

        return {
            x: validateCoordinate(point.x, BOARD_W, `points[${index}].x`),
            y: validateCoordinate(point.y, BOARD_H, `points[${index}].y`)
        };
    });

    const style = validateStyle(data);

    return { points: cleanPoints, ...style };

}

export function createElementsService({ elementsRepository }){

    function getByBoardId(boardId){
        return elementsRepository.findByBoardId(boardId);
    }

    function create({ boardId, authorId, rawElement }){
        if (!rawElement || typeof rawElement !== 'object' || Array.isArray(rawElement)) {
            throw createHttpError(400, 'Element nie jest obiektem');
        }

        const type = rawElement.type;
        if (typeof type !== 'string' || !Object.hasOwn(validators, type)) {
            throw createHttpError(400, 'Nieobsługiwany lub brakujący typ elementu');
        }

        const validator = validators[type];
        const validatedData = validator(rawElement.data);

        const newElement = {
            id: crypto.randomUUID(),
            boardId,
            authorId,
            type,
            data: validatedData,
        };

        return elementsRepository.create(newElement);
    }

    function remove({ boardId, elementId }){
        if (typeof elementId !== 'string' || elementId.trim().length === 0) {
            throw createHttpError(400, "Niepoprawne id elementu");
        }

        const deleted = elementsRepository.deleteById({ id: elementId, boardId });

        if (!deleted){
            throw createHttpError(404, "Element nie istnieje");
        }

        return elementId;
    }
    
    return { getByBoardId, create, remove }
}