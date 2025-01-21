import { Component } from "./Component.ts";

/**
 * The `NameComponent` is used to store the name of an entity in an Entity-Component-System (ECS).
 * This component associates a string name with an entity, which can be used for identification or display purposes.
 */
export class NameComponent implements Component {
    /**
     * The name associated with the entity.
     * @type {string}
     */
    public name: string;

    /**
     * Creates a new instance of the `NameComponent`.
     *
     * @param {string} name - The name to associate with the entity.
     */
    constructor(name: string) {
        this.name = name;
    }
}