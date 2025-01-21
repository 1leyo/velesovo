import { Component } from "./Component.ts";

/**
 * The `GUIImageComponent` is used to store an image object for the graphical user interface (GUI).
 * It represents an image in the game UI that can be manipulated or displayed as part of the game interface.
 */
export class GUIImageComponent implements Component {
    /**
     * The Phaser image object that is part of the GUI.
     * @type {Phaser.GameObjects.Image}
     */
    public image: Phaser.GameObjects.Image;

    /**
     * Creates a new instance of the `GUIImageComponent`.
     *
     * @param {Phaser.GameObjects.Image} imageGameObject - The Phaser image object to associate with this component.
     */
    constructor(imageGameObject: Phaser.GameObjects.Image) {
        this.image = imageGameObject;
    }
}