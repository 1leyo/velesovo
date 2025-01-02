import { Component } from "./Component.ts";

/**
 * Represents a component that stores the visibility state of an entity.
 * This component is used in an ECS to control whether an entity is visible or not.
 */
export class VisibilityComponent implements Component {
    /**
     * A boolean indicating whether the entity is visible or not.
     * If true, the entity is visible; if false, the entity is hidden.
     */
    public isVisible: boolean;

    /**
     * Creates an instance of the `VisibilityComponent`.
     *
     * @param {boolean} visible - The initial visibility state of the entity.
     */
    constructor(visible: boolean) {
        this.isVisible = visible;
    }
}