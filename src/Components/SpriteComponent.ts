import { Component } from "./Component.ts";
import Sprite = Phaser.Physics.Matter.Sprite;

export class SpriteComponent implements Component {
    sprite: Sprite;

    constructor(sprite: Sprite) {
        this.sprite = sprite;
    }
}