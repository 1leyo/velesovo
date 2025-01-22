import { Component } from "./Component.ts";

/**
 * Represents a component that stores the key for a background image.
 * This component is used in an ECS to associate entities with a background image.
 */
export class BgImageComponent implements Component {
    /**
     * The key of the background image associated with the entity.
     * @type {string}
     */
    public imageKey: string;

    /**
     * Creates an instance of the `BgImageComponent`.
     *
     * @param {string} imageKey - The key of the background image to associate with the entity.
     */
    constructor(imageKey: string) {
        this.imageKey = imageKey;
    }
}
