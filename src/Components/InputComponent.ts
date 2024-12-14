import { Component } from "./Component.ts";
import Key = Phaser.Input.Keyboard.Key;

export class InputComponent implements Component {
    keys: { [key: string]: Key };

    constructor(keys: { [key: string]: Key }) {
        this.keys = keys;
    }
}