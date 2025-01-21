import { Component } from "./Component.ts";

/**
 * The `StatusComponent` represents the visibility status of an entity in an Entity-Component-System (ECS).
 * It is used to determine whether an entity is hidden or visible.
 */
export class StatusComponent implements Component {
    /**
     * Indicates whether the entity is hidden.
     * - `true`: The entity is hidden.
     * - `false`: The entity is visible.
     * Defaults to `false`.
     * @type {boolean}
     */
    public isHidden: boolean;

    /**
     * Creates a new instance of the `StatusComponent`.
     * By default, the `isHidden` property is set to `false`.
     */
    constructor() {
        this.isHidden = false;
    }
}