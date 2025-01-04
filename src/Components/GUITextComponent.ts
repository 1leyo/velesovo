import { Component } from "./Component.ts";

export class GUITextComponent implements Component {
    public text: Phaser.GameObjects.Text;

    constructor(textGameObject: Phaser.GameObjects.Text) {
        this.text = textGameObject;
    }
}