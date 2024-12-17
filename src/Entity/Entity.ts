import { Component } from "../Components/Component.ts";

/**
 * Represents an entity in an Entity-Component-System (ECS).
 * An entity is a container for a unique identifier and a collection of components.
 */
export class Entity {
    readonly id: string;
    public components: Map<string, Component>;

    /**
     * Creates a new instance of the `Entity` class.
     *
     * @param {string} id - A unique identifier for the entity.
     */
    constructor(id: string) {
        this.id = id;
        this.components = new Map<string, Component>();
    }
}