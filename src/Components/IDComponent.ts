import { Component } from "./Component.ts";

/**
 * The `IDComponent` represents a unique identifier for an entity.
 * It is used in an ECS to assign a unique ID to each entity.
 */
export class IDComponent implements Component {
    /**
     * A unique identifier for the entity.
     * This property is read-only and cannot be modified after initialization.
     * @type {string}
     */
    public readonly id: string;

    /**
     * Creates an instance of the `IDComponent`.
     *
     * @param {string} id - The unique identifier to associate with the entity.
     */
    constructor(id: string) {
        this.id = id;
    }
}