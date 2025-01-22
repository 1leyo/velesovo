import { Component } from "./Component.ts";
import Container = Phaser.GameObjects.Container;

/**
 * The `GUIContainerComponent` is used to store a Phaser Container for GUI elements.
 * It is used to group and manage graphical elements like buttons, icons, and other UI components in the game.
 */
export class GUIContainerComponent implements Component {
    /**
     * The Phaser Container that holds and manages the GUI elements.
     * @type {Phaser.GameObjects.Container}
     */
    public container: Container;


    /**
     * Creates a new instance of the `GUIContainerComponent`.
     *
     * @param {Phaser.GameObjects.Container} container - The Phaser container that stores the GUI elements.
     */
    constructor(container: Container) {
        this.container = container;
    }
}