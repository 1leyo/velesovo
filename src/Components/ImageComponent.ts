import { Component } from "./Component.ts";
import Image = Phaser.GameObjects.Image;

/**
 * Represents a component that encapsulates a Phaser image object.
 *
 * This component is used to associate a Phaser.GameObjects.Image instance
 * with an entity in the ECS framework.
 * It allows storing an image for e.g. GUI purposes.
 */
export class ImageComponent implements Component {
    /**
     * The Phaser image object stored in this component.
     */
    public image: Image;

    /**
     * Creates a new instance of the `ImageComponent`.
     *
     * @param {Phaser.GameObjects.Image} image - The Phaser.GameObjects.Image instance to associate with this component.
     */
    constructor(image: Image) {
        this.image = image;
    }
}