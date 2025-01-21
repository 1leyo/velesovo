import { Component } from "./Component.ts";


/**
 * The `MagicComponent` represents the magical properties of an entity in an Entity-Component-System (ECS).
 * It tracks whether an entity can use magic, its maximum magic capacity, and its current magic level.
 */
export class MagicComponent implements Component {
    /**
     * Indicates whether the entity has magic abilities.
     * @type {boolean}
     */
    public hasMagic: boolean;

    /**
     * The maximum amount of magic the entity can have.
     * @type {number}
     */
    public maxMagic: number;

    /**
     * The current amount of magic the entity has.
     * @type {number}
     */
    public currentMagic: number;

    /**
     * Creates a new instance of the `MagicComponent`.
     *
     * @param {boolean} hasMagic - Indicates if the entity has magic abilities.
     * @param {number} [maxMagic=0] - The maximum magic capacity of the entity (default is 0).
     * @param {number} [currentMagic] - The current magic level of the entity. Defaults to `maxMagic` if not provided.
     */
    constructor(hasMagic: boolean, maxMagic: number = 0, currentMagic?: number) {
        this.hasMagic = hasMagic;
        this.maxMagic = maxMagic;
        this.currentMagic = currentMagic ?? maxMagic;
    }
}