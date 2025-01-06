import { Component } from "./Component.ts";

/**
 * Represents a component that encapsulates a Phaser text object for GUI purposes.
 *
 * This component is used to associate a Phaser.GameObjects.Text instance
 * with an entity in the ECS framework. It allows managing and rendering
 * text elements as part of the entity's graphical user interface.
 */
export class GUITextComponent implements Component {
    /**
     * The Phaser text object stored in this component.
     */
    public text: Phaser.GameObjects.Text;

    /**
     * Creates a new instance of the `GUITextComponent`.
     *
     * @param {Phaser.GameObjects.Text} textGameObject - The `Phaser.GameObjects.Text` instance to associate
     * with this component.
     */
    constructor(textGameObject: Phaser.GameObjects.Text) {
        this.text = textGameObject;
    }
}