import { Component } from "./Component.ts";

export class ContainerComponent implements Component {
    public container: Phaser.GameObjects.Container;

    constructor(container: Phaser.GameObjects.Container) {
        this.container = container;
    }
}