import { Component } from "./Component.ts";
import Container = Phaser.GameObjects.Container;

export class GUIContainerComponent implements Component {
    public container: Container;

    constructor(container: Container) {
        this.container = container;
    }
}