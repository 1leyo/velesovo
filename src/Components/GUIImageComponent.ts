import { Component } from "./Component.ts";

export class GUIImageComponent implements Component {
    public image: Phaser.GameObjects.Image;

    constructor(imageGameObject: Phaser.GameObjects.Image) {
        this.image = imageGameObject;
    }
}