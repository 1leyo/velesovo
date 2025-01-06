import { Component } from "./Component.ts";
import Key = Phaser.Input.Keyboard.Key;

/**
 * A component that stores the state of keyboard input keys for an entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class InputComponent implements Component {
    public keys: { [key: string]: Key };

    /**
     * Creates a new instance of the `InputComponent` with a set of keys.
     *
     * @param {Object} keys - An object where the key is a string identifier for the key,
     * and the value is the corresponding `Phaser.Input.Keyboard.Key` object.
     */
    constructor(keys: { [key: string]: Key }) {
        this.keys = keys;
    }
}