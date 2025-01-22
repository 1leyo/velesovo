import { Component } from "./Component.ts";

/**
 * A component that stores the velocity (in the X and Y directions) of an entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class VelocityComponent implements Component {
    /**
     * The velocity of the entity along the X-axis.
     * @type {number}
     */
    public velocityX: number;

    /**
     * The velocity of the entity along the Y-axis.
     * @type {number}
     */
    public velocityY: number;

    /**
     * Creates a new instance of the `VelocityComponent`.
     *
     * @param {number} velocityX - The velocity of the entity along the X-axis.
     * @param {number} velocityY - The velocity of the entity along the Y-axis.
     */
    constructor(velocityX: number, velocityY: number) {
        this.velocityX = velocityX;
        this.velocityY = velocityY;
    }
}