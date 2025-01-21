import { Component } from "./Component.ts";

/**
 * The `ActiveComponent` represents the active state of an entity.
 * It is used to determine whether an entity is currently active in the game logic.
 */
export class ActiveComponent implements Component {
    /**
     * Indicates whether the entity is active.
     * @type {boolean}
     */
    public active: boolean;

    /**
     * Creates an instance of `ActiveComponent`.
     * @param {boolean} active - The initial active state of the entity.
     */
    constructor(active: boolean) {
        this.active = active;
    }
}