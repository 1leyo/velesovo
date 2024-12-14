import { Component } from "./Component.ts";

/**
 * A component that stores positional data (x, y) for an entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class PositionComponent implements Component {
    public x: number;
    public y: number;

    /**
     * Creates a new instance of the `PositionComponent`.
     *
     * @param {number} x - The x-coordinate of the position.
     * @param {number} y - The y-coordinate of the position.
     */
    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }
}