import { Component } from "./Component.ts";
import Sprite = Phaser.Physics.Matter.Sprite;

/**
 * A component that stores a `Sprite` object for an entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class SpriteComponent implements Component {
    /**
     * The `Sprite` object associated with the entity.
     * This sprite represents the visual representation of the entity in the game world.
     */
    public sprite: Sprite;
    public readonly spriteKey: string;

    /**
     * The key of the sprite texture used by the `Sprite` object.
     * This key identifies the texture used for rendering the sprite.
     */
    public readonly spriteKey: string;

    /**
     * Creates a new instance of the `SpriteComponent`.
     *
     * @param {Sprite} sprite - The `Sprite` object to associate with this component.
     */
    constructor(sprite: Sprite) {
        this.sprite = sprite;
        this.spriteKey = sprite.texture.key;
    }
}