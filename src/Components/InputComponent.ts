import { Component } from "./Component.ts";
import Key = Phaser.Input.Keyboard.Key;

/**
 * The `InputComponent` stores the state of keyboard input keys for an entity in an Entity-Component-System (ECS).
 * This component maps string identifiers to `Phaser.Input.Keyboard.Key` objects,
 * allowing entities to manage input easily.
 */
export class InputComponent implements Component {
    /**
     * A mapping of string identifiers to `Phaser.Input.Keyboard.Key` objects.
     * This allows the entity to track and handle specific keyboard inputs.
     * @type {{ [key: string]: Phaser.Input.Keyboard.Key }}
     */
    public keys: { [key: string]: Key };

    /**
     * Creates a new instance of the `InputComponent` with a set of keys.
     *
     * @param {{ [key: string]: Phaser.Input.Keyboard.Key }} keys - An object where the keys are string identifiers
     * and the values are the corresponding `Phaser.Input.Keyboard.Key` objects.
     */
    constructor(keys: { [key: string]: Key }) {
        this.keys = keys;
    }
}