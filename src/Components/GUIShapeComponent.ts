import { Component } from "./Component.ts";

export class GUIShapeComponent implements Component {
    public shape: Phaser.GameObjects.Graphics;

    constructor(graphicsGameObject: Phaser.GameObjects.Graphics) {
        this.shape = graphicsGameObject;
    }
}