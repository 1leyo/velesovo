import { Component } from "./Component.ts";

/**
 * The `ActionKeyComponent` represents a key that can be associated with an entity
 * for specific actions, such as input or triggering game mechanics.
 */
export class ActionKeyComponent implements Component {
    /**
     * The string-representation of the action key associated with this component.
     * @type {string}
     */
    public readonly key: string;

    /**
     * Creates an instance of `ActionKeyComponent`.
     * @param {string} key - The key associated with the action.
     */
    constructor(key: string) {
        this.key = key;
    }
}