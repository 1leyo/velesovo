import { Component } from "./Component.ts";
import Phaser from "phaser";

/**
 * Represents a component that manages a Phaser sprite for an entity.
 */
export class SpriteComponent implements Component {
    public sprite: Phaser.GameObjects.Sprite | Phaser.Physics.Matter.Sprite;

    public readonly spriteKey: string;

    /**
     * Creates a new instance of the SpriteComponent.
     *
     * @param {Phaser.GameObjects.Sprite | Phaser.Physics.Matter.Sprite} sprite -
     * The Phaser sprite or Matter.js physics sprite to associate with the component.
     */
    constructor(sprite: Phaser.GameObjects.Sprite | Phaser.Physics.Matter.Sprite) {
        this.sprite = sprite;
        this.spriteKey = sprite.texture.key;
    }
}