import { Component } from "./Component.ts";

/**
 * The `PositionComponent` stores positional data (x, y) for an entity in an Entity-Component-System (ECS).
 * It is used to define the location of an entity in a 2D space.
 */
export class PositionComponent implements Component {
    /**
     * The x-coordinate of the entity's position.
     * @type {number}
     */
    public x: number;

    /**
     * The y-coordinate of the entity's position.
     * @type {number}
     */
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