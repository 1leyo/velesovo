import { Component } from "./Component.ts";
import Image = Phaser.GameObjects.Image;

export class ImageComponent implements Component {
    public image: Image;

    constructor(image: Image) {
        this.image = image;
    }
}