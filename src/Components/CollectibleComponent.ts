import { Component } from "./Component.ts";

/**
 * A component that represents a collectible entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class CollectibleComponent implements Component {
    /**
     * Indicates whether the collectible item has been picked up.
     * Defaults to `false`.
     *
     * @type {boolean}
     */
    public isPickedUp: boolean;


    /**
     * Creates a new instance of the `CollectibleComponent`.
     *
     * @param {boolean} [isPickedUp=false] - An optional initial state indicating if the item has already been
     * picked up.
     */
    constructor(isPickedUp: boolean = false) {
        this.isPickedUp = isPickedUp;
    }
}