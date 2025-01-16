import { Component } from "./Component.ts";

/**
 * A component that stores information for an action prompt entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class ActionPromptComponent implements Component {
    public spriteKey: string;
    public positionX: number;
    public positionY: number;
    public isVisible: boolean;
    public isDisabled: boolean;

    /**
     * Creates a new instance of the `ActionPromptComponent`.
     *
     * @param {string} spriteKey - The key of the sprite to display with this component.
     * @param {number} positionX - The horizontal position of the sprite.
     * @param {number} positionY - The vertical position of the sprite.
     * @param {number} offset - The vertical offset that will be added to the sprite position.
     */
    constructor(spriteKey: string, positionX: number, positionY: number, offset: number) {
        this.spriteKey = spriteKey;
        this.positionX = positionX;
        this.positionY = positionY-offset;
        this.isVisible = false;
        this.isDisabled = false;
    }
}