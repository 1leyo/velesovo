import { Component } from "./Component.ts";


/**
 * The `GUIShapeComponent` is used to store a graphical shape object for the graphical user interface (GUI).
 * It represents a shape (like a rectangle, circle, etc.) that can be manipulated or displayed as part of the game UI.
 */
export class GUIShapeComponent implements Component {
    /**
     * The Phaser graphics object that represents the shape in the GUI.
     * @type {Phaser.GameObjects.Graphics}
     */
    public shape: Phaser.GameObjects.Graphics;


    /**
     * Creates a new instance of the `GUIShapeComponent`.
     *
     * @param {Phaser.GameObjects.Graphics} graphicsGameObject - The Phaser graphics object to associate with..
     */
    constructor(graphicsGameObject: Phaser.GameObjects.Graphics) {
        this.shape = graphicsGameObject;
    }
}