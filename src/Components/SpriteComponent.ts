import { Component } from "./Component.ts";
import Phaser from "phaser";

/**
 * Updated the `SpriteComponent` class to support both `Phaser.GameObjects.Sprite`
 * and `Phaser.Physics.Matter.Sprite`. This change was made to allow flexibility
 * in handling entities that may or may not require physics in the game world.
 *
 * By supporting both types of sprites, we can now reuse this component for
 * entities that use physics (e.g., player, enemies) and for static or visual-only
 * entities (e.g., background elements, UI components).
 *
 * This ensures better code reuse and avoids creating separate components
 * for different sprite types.
 */


/**
 * A component that stores a `Sprite` object for an entity in an Entity-Component-System (ECS).
 * Implements the `Component` interface.
 */
export class SpriteComponent implements Component {
    /**
     * The `Sprite` object associated with the entity.
     * This sprite represents the visual representation of the entity in the game world.
     */
    public sprite: Phaser.GameObjects.Sprite | Phaser.Physics.Matter.Sprite;

    /**
     * The key of the sprite texture used by the `Sprite` object.
     * This key identifies the texture used for rendering the sprite.
     */
    public readonly spriteKey: string;

    /**
     * Creates a new instance of the `SpriteComponent`.
     *
     * @param {Phaser.GameObjects.Sprite | Phaser.Physics.Matter.Sprite} sprite -
     * The sprite to associate with this component.
     */
    constructor(sprite: Phaser.GameObjects.Sprite | Phaser.Physics.Matter.Sprite) {
        this.sprite = sprite;
        this.spriteKey = sprite.texture.key;
    }
}